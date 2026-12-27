(function(root){
'use strict';
const storageKey='picscribe.journey.v1', limit=500;
const $=id=>document.getElementById(id);
const allowedId=/^[a-z0-9-]{1,100}$/;
const dateKey=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const valid=x=>x&&typeof x.id==='string'&&allowedId.test(x.id)&&typeof x.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&Number.isInteger(x.words)&&x.words>0&&x.words<=12000;
let state=[], persisted=true, lessonMap=new Map(), daily=null;
try{
 const raw=JSON.parse(localStorage.getItem(storageKey)||'[]');
 if(Array.isArray(raw)){const seen=new Set();state=raw.filter(valid).filter(x=>{const k=x.date+'/'+x.id;if(seen.has(k))return false;seen.add(k);return true;}).slice(-limit).map(({id,date,words})=>({id,date,words}));}
}catch(_){persisted=false;}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(state));persisted=true;return true;}catch(_){persisted=false;return false;}}
function record(id,words){
 if(!lessonMap.has(id)||!valid({id,date:dateKey(),words}))return {ok:false,saved:false};
 const key=dateKey(), prior=state.find(x=>x.date===key&&x.id===id);
 if(prior){prior.words=words;return {ok:true,new:false,saved:save()};}
 state.push({id,date:key,words});if(state.length>limit)state=state.slice(-limit);
 return {ok:true,new:true,saved:save()};
}
const completedToday=id=>state.some(r=>r.id===id&&r.date===dateKey());
const dailyOptions=[
 {id:'nav-books',image:'images/006.webp',prompt:'電子書籍と紙の本、あなたならどちらを選ぶ？'},
 {id:'nav-culture',image:'images/035.webp',prompt:'世界の友達と交流する魅力を書こう。'},
 {id:'nav-story-adventure',image:'images/027.webp',prompt:'思いがけない冒険の続きを想像しよう。'},
 {id:'nav-experience',image:'images/029.webp',prompt:'心に残る出来事を英語で伝えよう。'},
 {id:'nav-hobbies',image:'images/011.webp',prompt:'夢中になれるものについて書こう。'},
 {id:'nav-phones',image:'images/030.webp',prompt:'スマートフォンとの付き合い方を考えよう。'},
 {id:'nav-future-goals',image:'images/004.webp',prompt:'あなたの夢と、そこへの一歩を書こう。'},
 {id:'nav-school-festival',image:'images/029.webp',prompt:'学校行事の楽しさを伝えよう。'},
 {id:'nav-environment',image:'images/028.webp',prompt:'身近な環境のためにできることは？'},
 {id:'photo-cafe',image:'images/cafe_woman.webp',prompt:'カフェの写真を見て、英語で描写しよう。'},
 {id:'nav-travel',image:'images/024.webp',prompt:'旅の魅力をあなたの言葉で書こう。'},
 {id:'nav-food',image:'images/015.webp',prompt:'食事で大切にしていることを考えよう。'}
];
function getDaily(){const [y,m,d]=dateKey().split('-').map(Number);const n=Math.floor(Date.UTC(y,m-1,d)/86400000);return dailyOptions[((n%dailyOptions.length)+dailyOptions.length)%dailyOptions.length];}
const node=(tag,text,cls)=>{const v=document.createElement(tag);if(text!==undefined)v.textContent=text;if(cls)v.className=cls;return v;};
function render(){
 const available=state.filter(r=>lessonMap.has(r.id));
 const total=available.reduce((n,r)=>n+r.words,0), unique=new Set(available.map(r=>r.id)), groups=new Set(available.map(r=>lessonMap.get(r.id)?.group));
 $('journey-count').textContent=available.length.toLocaleString();$('journey-words').textContent=total.toLocaleString();$('journey-topic-count').textContent=unique.size.toLocaleString();
 const goals=[1,3,5,10,20,50,100,250,500];const goal=goals.find(g=>g>available.length)||500;
 $('journey-goal-meter').max=goal;$('journey-goal-meter').value=Math.min(available.length,goal);
 $('journey-goal-label').textContent=available.length>=500?'500作品の目標達成！':'次の目標：'+goal+'作品';
 $('journey-goal-count').textContent=available.length+' / '+goal+' 作品';
 daily=getDaily();$('journey-daily-title').textContent=lessonMap.get(daily.id)?.title||'今日のテーマ';
 $('journey-daily-image').src=daily.image;$('journey-daily-prompt').textContent=daily.prompt;
 $('journey-daily-status').textContent=completedToday(daily.id)?'✓ 今日のクエストをクリア！ もう一度書いてもOK。':'1文からでもOK。自分らしく表現してみよう。';
 $('journey-daily-start').setAttribute('aria-label',completedToday(daily.id)?'今日のクエストをもう一度':'今日のクエストに挑戦');
 const badgeBox=$('journey-badges');badgeBox.replaceChildren();
 for(const [symbol,label,earned] of [['✦','はじめの一歩',available.length>=1],['✧','3作品クリア',available.length>=3],['◈','100 words',total>=100],['✿','5テーマ探検',unique.size>=5],['♢','10作品クリア',available.length>=10],['◎','3学習モード',groups.size>=3]]){
  const badge=node('div',undefined,'journey-badge'+(earned?' earned':''));badge.append(node('span',earned?'✓':symbol),node('span',label+(earned?' 獲得':' 未獲得')));badgeBox.append(badge);
 }
 const history=$('journey-history');history.replaceChildren();
 if(!available.length)history.append(node('p','最初の作品を書いて、振り返り画面で「作品を完成させる」を押そう。'));
 for(const r of available.slice(-8).reverse()){
  const row=node('div',undefined,'journey-history-row');row.append(node('span',lessonMap.get(r.id).title),node('small',r.date+' · '+r.words+' words'));history.append(row);
 }
 if(!persisted)history.append(node('p','端末への保存が利用できません。記録は画面を閉じると消える場合があります。'));
}
function init(lessons,openLesson){
 lessonMap=new Map(lessons.map(l=>[l.id,l]));
 $('journey-daily-start').addEventListener('click',()=>openLesson(getDaily().id));
 const library=()=>{const el=$('ws-library-toggle');el.open=true;el.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});el.querySelector('summary').focus({preventScroll:true});};
 document.querySelectorAll('[data-open-photo-library]').forEach(b=>b.addEventListener('click',library));$('journey-library-link').addEventListener('click',library);
 function detail(open,scroll=false){$('journey-record-detail').hidden=!open;$('journey-record-toggle').setAttribute('aria-expanded',String(open));$('journey-record-toggle').textContent=open?'記録を閉じる ↑':'記録を見る ↓';if(scroll)$('journey-record').scrollIntoView({block:'start'});}
 $('journey-record-link').addEventListener('click',()=>detail(true,true));
 document.querySelectorAll('[data-journey-record]').forEach(b=>b.addEventListener('click',()=>detail(true,true)));
 const scrollHome=()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 $('journey-home-link').addEventListener('click',event=>{event.preventDefault();scrollHome();});
 document.querySelectorAll('[data-journey-home]').forEach(b=>b.addEventListener('click',scrollHome));$('journey-record-toggle').addEventListener('click',()=>detail($('journey-record-detail').hidden));
 $('journey-clear-record').addEventListener('click',()=>{if(!confirm('この端末の作品記録を消去しますか？ 下書きは消去されません。'))return;try{localStorage.removeItem(storageKey);state=[];persisted=true;render();}catch(_){alert('記録を消去できませんでした。');}});
 const pictureButton=$('journey-picture-complete'),pictureStatus=$('journey-picture-status');
 const pictureId=()=>{const s=root.currentSceneId;return s==='cafe'?'photo-cafe':s==='library_boy'?'photo-library':s==='scene_003'?'photo-morning':/^scene_\d{3}$/.test(s||'')?'photo-'+s.slice(6):'';};
 const pictureWords=()=>($('user-input').innerText.match(/[A-Za-z0-9]+(?:['’.-][A-Za-z0-9]+)*/g)||[]).length;
 $('submit-btn').addEventListener('click',()=>{pictureStatus.textContent='';pictureButton.disabled=!pictureWords();pictureButton.textContent=completedToday(pictureId())?'作品記録を更新':'作品を完成させる';});
 pictureButton.addEventListener('click',()=>{if($('finish-modal').classList.contains('hidden'))return;const r=record(pictureId(),pictureWords());if(!r.ok)return;pictureButton.textContent='作品記録を更新';pictureStatus.textContent=r.saved?'✓ 作品完成！ 今日の記録に追加しました。':'✓ 作品完成！ 端末には記録できませんでした。';if(r.new)celebrate();render();});
 render();
}
let fire;
function celebrate(){if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&typeof root.confetti?.create==='function'){fire??=root.confetti.create(null,{resize:true,useWorker:false,disableForReducedMotion:true});fire({particleCount:65,spread:65,origin:{y:.72},colors:['#d7b36a','#739b80','#e4a9a2','#f4e2a9'],disableForReducedMotion:true,zIndex:10005});}}
root.PicScribeJourney={init,render,record,completedToday,celebrate};
})(window);
