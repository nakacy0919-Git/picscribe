const assert=require('node:assert/strict');
const fs=require('node:fs');
const {resolve,extname}=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright');
const root=resolve(__dirname,'..');
require('../js/photo-lessons.js');
require('../js/writing-lessons.js');
const lessons=global.PicScribeLessons;
const count=s=>(s.match(/[A-Za-z0-9]+(?:['’.-][A-Za-z0-9]+)*/g)||[]).length;
const beat=require('../js/vendor/copeak-prosody-beat.js');
for(const lesson of lessons){
  const n=count(lesson.parts.map(p=>p.model).join(' '));
  assert(n>=lesson.min&&n<=lesson.max,lesson.id+' model word count');
  if(lesson.group==='email')assert.equal(lesson.questions.length,lesson.focus?1:2);
  if(lesson.group==='essay')assert.equal(lesson.parts.length,5);
  if(lesson.image)assert(fs.existsSync(resolve(root,lesson.image)));
  for(const p of lesson.parts){const words=p.model.split(/\s+/);const plan=beat.plan({words});assert.equal(plan[0].items.map(x=>x.text).join(' '),p.model);}
}
assert.equal(new Set(lessons.map(l=>l.id)).size,lessons.length);
(async()=>{
  const {default:api}=await import('../api/search.js');
  const fake=(method,q)=>{let body,code;const res={setHeader(){},status(n){code=n;return this;},json(v){body=v;return this;}};api({method,query:{q}},res);return {body,code};};
  assert.equal(fake('POST','test').code,405);
  assert.equal(fake('GET',['a','b']).code,400);
  assert.equal(fake('GET','x'.repeat(65)).code,400);
  assert.equal(fake('GET','').code,200);
  assert(fake('GET','coffee').body.length<=10);
  assert(fake('GET','coffee').body.length>0);
  const cfg=require('../vercel.json');
  const server=http.createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost');
    cfg.headers[0].headers.forEach(x=>res.setHeader(x.key,x.value));
    if(url.pathname==='/api/search'){
      const q=url.searchParams.getAll('q');const out=fake(req.method,q.length>1?q:q[0]);res.statusCode=out.code;res.setHeader('Content-Type','application/json');res.end(JSON.stringify(out.body));return;
    }
    const f=resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));
    if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.statusCode=404;return res.end();}
    res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'})[extname(f)]||'application/octet-stream');
    fs.createReadStream(f).pipe(res);
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
  try{
    const url='http://127.0.0.1:'+server.address().port;
    const page=await browser.newPage({viewport:{width:1440,height:900}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&m.text().includes('Content Security Policy'))errors.push(m.text());});
    await page.goto(url);await page.locator('#splash-screen').waitFor({state:'detached'});
    await page.screenshot({path:'/tmp/picscribe-home.png'});
    await page.locator('[data-studio-group="email"]').click();
    assert.equal(await page.locator('#ws-title').innerText(),'After-school sports');
    assert.equal(await page.locator('.ws-questions li').count(),2);
    assert(await page.locator('.ws-beat-word').count()>0);
    await page.screenshot({path:'/tmp/picscribe-desktop.png'});
    await page.locator('[data-ws-step="copy"]').click();
    await page.locator('#ws-stage textarea').first().fill(lessons.find(x=>x.id==='email-sports').parts[0].model);
    assert.match(await page.locator('.ws-copy-progress').first().innerText(),/一致しました/);
    await page.getByRole('button',{name:'モデルを隠す'}).click();
    assert.equal(await page.locator('.ws-model').count(),0);
    await page.locator('[data-ws-step="write"]').click();
    await page.locator('#ws-stage textarea').nth(0).fill('I play tennis after school with my friends.');
    await page.locator('#ws-stage textarea').nth(1).fill('I practice twice a week in the afternoon.');
    assert.equal(await page.locator('#ws-word-count').innerText(),'16');
    await page.locator('#ws-save').click();
    await page.locator('[data-ws-step="review"]').click();
    assert.match(await page.locator('.ws-review-answer').innerText(),/tennis/);
    assert.equal(await page.locator('.ws-checklist input').count(),3);
    await page.locator('.ws-checklist input').first().check();
    await page.getByRole('button',{name:'モデル解答と比較'}).click();assert.equal(await page.locator('.ws-model').count(),2);
    // Untrusted text must remain text in student answer and rhythm guide.
    await page.locator('[data-ws-step="write"]').click();
    await page.locator('#ws-stage textarea').first().fill('<img src=x onerror=window.pwned=1>');
    await page.locator('[data-ws-step="review"]').click();
    assert.equal(await page.locator('.ws-review-answer img').count(),0);
    assert.equal(await page.evaluate(()=>window.pwned),undefined);
    await page.reload();await page.locator('#splash-screen').waitFor({state:'detached'});
    await page.locator('[data-studio-group="email"]').click();await page.locator('[data-ws-step="write"]').click();
    assert.match(await page.locator('#ws-stage textarea').first().inputValue(),/tennis/);
    page.on('dialog',d=>d.accept());await page.locator('#ws-clear').click();
    assert.equal(await page.locator('#ws-stage textarea').first().inputValue(),'');
    // Legacy picture mode: all existing scenes, focus, safe text and dictionary.
    await page.locator('#ws-home-btn').click();await page.locator('#ws-library-toggle summary').click();
    assert.equal(await page.locator('[data-scene]').count(),35);
    await page.locator('[data-scene="cafe"]').click();
    await page.locator('.gist-btn').click();await page.locator('#hint-content .f-tag-wrapper').first().waitFor();
    await page.locator('#user-input').fill('<img src=x onerror=window.pwned=1> A woman is drinking coffee.');
    assert.equal(await page.locator('#user-input img').count(),0);assert.equal(await page.evaluate(()=>window.pwned),undefined);
    await page.locator('#dict-search-input').fill('coffee');await page.locator('#dict-suggestions li').first().waitFor();
    await page.locator('#dict-suggestions li').first().click();assert(await page.locator('#dict-modal').isVisible());
    await page.locator('#close-dict-btn').click();await page.locator('#submit-btn').click();
    assert(await page.locator('#finish-modal').isVisible());
    await page.locator('#close-finish-modal-btn').click();await page.locator('#back-to-home-btn').click();
    await page.locator('[data-studio-group="essay"]').click();await page.locator('[data-ws-step="write"]').click();
    assert.equal(await page.locator('#ws-stage textarea').count(),5);
    await page.locator('#ws-stage textarea').first().fill('My introduction.');
    await page.getByRole('button',{name:'本番練習（ヒントなし）'}).click();
    assert.equal(await page.locator('#ws-stage textarea').count(),1);
    assert.equal(await page.locator('#ws-stage textarea').inputValue(),'My introduction.');
    const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,deviceScaleFactor:1,hasTouch:true});
    mobile.on('pageerror',e=>errors.push(e.message));
    await mobile.goto(url);await mobile.locator('#splash-screen').waitFor({state:'detached'});
    await mobile.screenshot({path:'/tmp/picscribe-mobile-home.png'});
    await mobile.locator('[data-studio-group="photo"]').first().click();
    await mobile.locator('[data-ws-step="write"]').click();
    await mobile.screenshot({path:'/tmp/picscribe-mobile.png'});
    assert(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'mobile horizontal overflow');
    assert.deepEqual(errors,[]);
    console.log('PASS: lesson validation, CoPeak beat engine, dictionary API, desktop and mobile browser flows, XSS text handling, persistence and legacy photo review.');
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1);});
