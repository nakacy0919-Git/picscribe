/* Inline proofing without modifying the editable DOM or replacing native textareas.
 * Underline geometry is calculated from DOM ranges or a hidden typographic mirror.
 * All candidates and spelling lookups are local; nothing is auto-replaced. */
(function(root){
'use strict';
const A=root.PicScribeAssist,L=root.PicScribeLexicon;
if(!A)return;
const cache=new Map(),maxCache=800;
const memo=(word,candidates)=>{cache.delete(word);cache.set(word,candidates);while(cache.size>maxCache)cache.delete(cache.keys().next().value);};
const key=x=>[x.id||x.note,x.start,x.end,x.original,x.replacement].join('|');
const overlap=(a,b)=>a.start<b.end&&a.end>b.start;
const el=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e;};
const button=(label,fn,cls)=>{const b=el('button',label,cls);b.type='button';b.addEventListener('click',fn);return b;};
const rect=(l,t,r,b)=>({left:l,top:t,right:r,bottom:b,width:Math.max(0,r-l),height:Math.max(0,b-t)});
const clip=(a,b)=>rect(Math.max(a.left,b.left),Math.max(a.top,b.top),Math.min(a.right,b.right),Math.min(a.bottom,b.bottom));
const nativeBritish=new Set('colour colours coloured colouring colourful favourite favourites centre centres centred centring theatre theatres metre metres litre litres neighbour neighbours neighbouring neighbourhood humour honour honours honoured behaviour behaviours labour labourer organise organises organised organising organisation organisations realise realises realised realising recognise recognises recognised recognising travelling travelled traveller travellers cancelled cancelling counsellor counselling fulfil fulfils fulfilled fulfilling programme programmes grey jewellery defence offence licence licences practise practises practised practising analyse analyses analysed analysing apologise apologises apologised apologising emphasise emphasises emphasised emphasising characterise characterises characterised characterising whilst amongst learnt dreamt spelt burnt leant knelt leapt'.split(' '));
const wordPattern=/[A-Za-z]+(?:['’-][A-Za-z]+)*/g;
function completedWords(value,final=false){
 return Array.from(value.matchAll(wordPattern),m=>({raw:m[0],word:m[0].toLowerCase(),start:m.index,end:m.index+m[0].length})).filter(t=>(final||t.end<value.length)&&/^[a-z]{3,35}$/.test(t.raw)&&!nativeBritish.has(t.word));
}
function rangesForContent(editor,value,start,end){
 const walk=document.createTreeWalker(editor,NodeFilter.SHOW_TEXT),nodes=[];let node,cursor=0;
 while((node=walk.nextNode())){
  if(!node.data)continue;
  const at=value.indexOf(node.data,cursor);
  // innerText includes block/BR newlines. Never map across non-whitespace that
  // cannot be accounted for by DOM text nodes.
  if(at<0||/[^\r\n]/.test(value.slice(cursor,at)))return [];
  nodes.push({node,start:at,end:at+node.length});cursor=at+node.length;
 }
 if(/[^\r\n]/.test(value.slice(cursor)))return [];
 const a=nodes.find(n=>n.start<=start&&start<n.end),b=nodes.find(n=>n.start<end&&end<=n.end);
 if(!a||!b)return [];
 try{const r=document.createRange();r.setStart(a.node,start-a.start);r.setEnd(b.node,end-b.start);return [...r.getClientRects()];}catch(_){return [];}
}
const mirrorProps=['fontFamily','fontSize','fontWeight','fontStyle','fontVariant','fontStretch','fontKerning','fontFeatureSettings','fontVariationSettings','lineHeight','letterSpacing','wordSpacing','textAlign','textIndent','textTransform','direction','tabSize','wordBreak','overflowWrap','whiteSpace','paddingTop','paddingRight','paddingBottom','paddingLeft','writingMode','textOrientation'];
function mount(editor,options={}){
 const isTextarea=editor.tagName==='TEXTAREA',getText=()=>String(options.read?options.read():isTextarea?editor.value:editor.innerText||'');
 const enabled=()=>options.enabled?options.enabled():true;
 let drawnSignature='',destroyed=false,composing=false,ruleTimer=0,idleTimer=0,spellTimer=0,frame=0,epoch=0,ruleCache=null,issues=[],snapshot='',idleValue=null,manual=false,ignored=new Set(),openKey=null,hoverTimer=0,priorSpell=editor.spellcheck;
 const portal=el('div',null,'ps-inline-portal'),markers=el('div',null,'ps-inline-markers'),popup=el('div',null,'ps-inline-popup');
 popup.hidden=true;popup.setAttribute('role','dialog');popup.setAttribute('aria-label','英文修正候補');portal.append(markers,popup);document.body.append(portal);
 const mirror=isTextarea?el('div',null,'ps-inline-mirror'):null;if(mirror){mirror.setAttribute('aria-hidden','true');document.body.append(mirror);}
 // Avoid competing browser spellcheck underlines; restore when controller is destroyed or disabled.
 editor.spellcheck=!enabled()&&priorSpell;
 function clearPopup(returnFocus=false){clearTimeout(hoverTimer);popup.hidden=true;popup.replaceChildren();openKey=null;if(returnFocus&&editor.isConnected)editor.focus({preventScroll:true});}
 function clearVisual(){drawnSignature='';markers.replaceChildren();clearPopup();}
 function get(final=false){
  const value=getText();if(!enabled()&&!final)return [];
  const paused=!final&&idleValue===value;
  if(!ruleCache||ruleCache.value!==value||ruleCache.final!==final||ruleCache.paused!==paused){
   let found=A.findIssues(value,value.length,{final:final||paused,limit:100});
   if(paused&&!final){
    // Idle grammar can check a known last token. Unfinished spelling and style
    // never use final mode automatically.
    found=found.filter(x=>x.end<value.length||/[.!?]$/.test(x.original)||x.category!=='スペル'&&x.category!=='表現');
   }
   ruleCache={value,final,paused,found};
  }
  const found=ruleCache.found.slice();
  const spellTokens=completedWords(value,final).slice(0,250);
  for(const t of spellTokens){const candidates=cache.get(t.word);if(!candidates?.length||found.some(x=>overlap(x,t)))continue;
   found.push({id:'dictionary-'+t.word,start:t.start,end:t.end,original:t.raw,replacement:candidates[0],alternatives:candidates,category:'スペル',level:'A2',confidence:'advice',note:'辞書で確認できませんでした。固有名詞や専門語の場合はそのままで構いません。'});
   if(found.length>=100)break;
  }
  return found.filter(x=>!ignored.has(key(x))&&(!options.filter||options.filter(x))&&value.slice(x.start,x.end)===x.original).sort((a,b)=>a.start-b.start);
 }
 function visibleRect(){
  const r=editor.getBoundingClientRect(),l=r.left+editor.clientLeft,t=r.top+editor.clientTop;
  let v=clip(rect(l,t,l+editor.clientWidth,t+editor.clientHeight),rect(0,0,window.innerWidth,window.innerHeight));
  for(let p=editor.parentElement;p&&p!==document.body;p=p.parentElement){
   const c=getComputedStyle(p),b=p.getBoundingClientRect();
   const x=/hidden|auto|scroll|clip/.test(c.overflowX),y=/hidden|auto|scroll|clip/.test(c.overflowY);
   if(x||y)v=clip(v,rect(x?b.left+p.clientLeft:-Infinity,y?b.top+p.clientTop:-Infinity,x?b.left+p.clientLeft+p.clientWidth:Infinity,y?b.top+p.clientTop+p.clientHeight:Infinity));
  }
  return v;
 }
 function prepareMirror(value){
  const r=editor.getBoundingClientRect(),c=getComputedStyle(editor);
  for(const k of mirrorProps)mirror.style[k]=c[k];
  Object.assign(mirror.style,{left:(r.left+editor.clientLeft-editor.scrollLeft)+'px',top:(r.top+editor.clientTop-editor.scrollTop)+'px',width:editor.clientWidth+'px',height:'auto',boxSizing:'border-box',whiteSpace:editor.wrap==='off'?'pre':'pre-wrap',overflowWrap:c.overflowWrap==='normal'?'break-word':c.overflowWrap});
  mirror.textContent=value+'\u200b';
 }
 function issueRects(value,x){
  if(!isTextarea)return rangesForContent(editor,value,x.start,x.end);
  const n=mirror.firstChild;if(!n||x.end>n.length)return [];
  const r=document.createRange();r.setStart(n,x.start);r.setEnd(n,x.end);return [...r.getClientRects()];
 }
 function apply(x,replacement){
  if(getText()!==snapshot||snapshot.slice(x.start,x.end)!==x.original||editor.disabled||editor.readOnly||!isTextarea&&editor.contentEditable==='false'){clearPopup();refresh(manual);return;}
  if(options.apply({...x,replacement},snapshot)===false){clearPopup();refresh(manual);return;}
  clearPopup();refresh(manual);
 }
 function ignore(x){ignored.add(key(x));options.onIgnore?.(x);clearPopup();refresh(manual);}
 function open(x,anchor,focus=false){
  if(destroyed||composing||getText()!==snapshot||!issues.some(v=>key(v)===key(x)))return;
  clearTimeout(hoverTimer);openKey=key(x);popup.replaceChildren();popup.hidden=false;
  const type=x.category||'文法',top=el('div',null,'ps-inline-top');top.append(el('strong',x.adviceType?'表現の提案（任意）':x.confidence==='advice'?'こう書きたいですか？':'英文の修正候補'),button('×',()=>clearPopup(focus),'ps-inline-close'));
  const diff=el('div',null,'ps-inline-diff');diff.append(el(x.confidence==='advice'?'span':'del',x.original),el('span','→'),el('strong',x.replacement));
  popup.append(top,el('small',type+(x.adviceType?' · '+x.adviceType:'')+(x.level?' · '+x.level:''),'ps-inline-kind'),diff,el('p',x.note,'ps-inline-note'));
  const actions=el('div',null,'ps-inline-actions');const accept=button('この候補を採用',()=>apply(x,x.replacement),'ps-inline-accept');actions.append(accept,button('今回は無視',()=>ignore(x),'ps-inline-ignore'));popup.append(actions);
  const extras=(x.alternatives||[]).filter(v=>v!==x.replacement);if(extras.length){const other=el('div',null,'ps-inline-other');other.append(el('small','別の候補'));for(const v of extras)other.append(button(v,()=>apply(x,v)));popup.append(other);}
  popup.style.left='0px';popup.style.top='0px';const p=popup.getBoundingClientRect(),left=Math.max(8,Math.min(anchor.left,window.innerWidth-p.width-8)),below=anchor.bottom+10,topPos=below+p.height<window.innerHeight-8?below:Math.max(8,anchor.top-p.height-9);
  popup.style.left=left+'px';popup.style.top=topPos+'px';if(focus)accept.focus({preventScroll:true});
 }
 function draw(){
  cancelAnimationFrame(frame);frame=0;
  if(destroyed||composing||!editor.isConnected||!editor.getClientRects().length||getText()!==snapshot||!issues.length){clearVisual();return;}
  const visible=visibleRect();if(visible.width<1||visible.height<1){clearVisual();return;}
  if(mirror)prepareMirror(snapshot);
  const specs=[];
  for(const x of issues){
   let first=true;
   for(const r of issueRects(snapshot,x)){
    const clipped=clip(r,visible);if(clipped.width<2||clipped.height<2||r.bottom>visible.bottom+2||r.bottom<visible.top)continue;
    specs.push({x,clipped,top:Math.max(visible.top,r.bottom-5),first});first=false;
   }
  }
  const signature=specs.map(({x,clipped,top})=>[key(x),clipped.left.toFixed(1),clipped.width.toFixed(1),top.toFixed(1)].join(':')).join('|');
  if(signature===drawnSignature&&markers.childElementCount===specs.length)return;
  if(openKey&&!specs.some(({x})=>key(x)===openKey))clearPopup();drawnSignature=signature;markers.replaceChildren();
  for(const {x,clipped,top,first} of specs){
   const b=button('',()=>open(x,clipped,true),'ps-inline-mark');b.dataset.kind=x.confidence==='advice'?'advice':'check';if(!first)b.tabIndex=-1;
   b.setAttribute('aria-label',x.original+'：'+x.replacement+' の提案');b.title=x.original+' → '+x.replacement;
   Object.assign(b.style,{left:clipped.left+'px',top:top+'px',width:clipped.width+'px'});
   b._issue=x;b._anchor=clipped;
   b.addEventListener('pointerdown',e=>e.preventDefault());
   b.addEventListener('pointerenter',()=>{clearTimeout(hoverTimer);hoverTimer=setTimeout(()=>open(x,clipped),220);});
   b.addEventListener('pointerleave',()=>clearTimeout(hoverTimer));markers.append(b);
  }
 }
 function scheduleDraw(){if(!frame)frame=requestAnimationFrame(draw);}
 function refresh(final=false,notify=true){
  if(destroyed||composing)return [];
  manual=final;editor.spellcheck=!(enabled()||final)&&priorSpell;
  snapshot=getText();issues=get(final);scheduleDraw();
  if(notify)options.onUpdate?.(issues,snapshot);
  return issues;
 }
 async function spellPass(id,final=false){
  const canSpell=()=>enabled()||final&&manual;
  if(!L||destroyed||composing||!canSpell()||id!==epoch)return;
  const value=getText(),todo=[...new Set(completedWords(value,final).slice(0,250).map(t=>t.word))].filter(w=>!cache.has(w));
  // 10 per worker call because the underlying suggestion engine caps unknown words at 10.
  for(let i=0;i<todo.length;i+=10){
   if(id!==epoch||destroyed||!canSpell())return;
   const batch=todo.slice(i,i+10);
   try{const response=await L.spell(batch);const found=new Map(response.map(x=>[x.word,x.candidates]));for(const w of batch)memo(w,found.get(w)||[]);}catch(_){return;}
   if(id!==epoch||destroyed||getText()!==value||!canSpell())return;
   ruleCache=null;refresh(manual);
  }
 }
 function schedule(reset=false){
  epoch++;const id=epoch;clearTimeout(ruleTimer);clearTimeout(idleTimer);clearTimeout(spellTimer);ruleCache=null;idleValue=null;manual=false;
  if(reset)ignored.clear();clearVisual();
  if(composing||!enabled()){refresh(false);return;}
  ruleTimer=setTimeout(()=>refresh(false),120);
  idleTimer=setTimeout(()=>{idleValue=getText();ruleCache=null;refresh(false);},650);
  spellTimer=setTimeout(()=>spellPass(id),750);
 }
 function selectAt(e){
  if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  if(isTextarea&&editor.selectionStart!==editor.selectionEnd)return;
  if(!isTextarea&&!window.getSelection()?.isCollapsed)return;
  for(const b of markers.children){const a=b._anchor;if(e.clientX>=a.left&&e.clientX<=a.right&&e.clientY>=a.top&&e.clientY<=a.bottom){open(b._issue,a);return;}}
  clearPopup();
 }
 function hotkey(e){
  if(e.key==='Escape'&&!popup.hidden){e.preventDefault();clearPopup(true);return;}
  if(e.altKey&&e.key==='Enter'&&issues.length){
   e.preventDefault();const pos=isTextarea?editor.selectionStart:getText().length;
   const nearest=[...markers.children].sort((a,b)=>Math.abs(a._issue.end-pos)-Math.abs(b._issue.end-pos))[0];
   if(nearest)open(nearest._issue,nearest._anchor,true);
  }
 }
 const onAdvice=()=>{ruleCache=null;refresh(manual);};
 const onInput=()=>schedule(true),onCompStart=()=>{composing=true;epoch++;clearTimeout(ruleTimer);clearTimeout(idleTimer);clearTimeout(spellTimer);clearVisual();},onCompEnd=()=>{composing=false;schedule(true);};
 const onScroll=e=>{if(e?.target instanceof Node&&popup.contains(e.target))return;clearPopup();scheduleDraw();},onOutside=e=>{if(!portal.contains(e.target)&&e.target!==editor&&!editor.contains(e.target))clearPopup();};
 const onEscape=e=>{if(e.key==='Escape'&&!popup.hidden){e.preventDefault();clearPopup(true);}};
 editor.addEventListener('input',onInput);editor.addEventListener('compositionstart',onCompStart);editor.addEventListener('compositionend',onCompEnd);editor.addEventListener('click',selectAt);editor.addEventListener('keydown',hotkey);
 window.addEventListener('picscribe-advice-update',onAdvice);window.addEventListener('scroll',onScroll,true);window.addEventListener('resize',onScroll);document.addEventListener('pointerdown',onOutside,true);popup.addEventListener('keydown',onEscape);
 const ro=new ResizeObserver(scheduleDraw);ro.observe(editor);
 const observer=new MutationObserver(()=>{if(!editor.isConnected)destroy();else if(!isTextarea&&getText()!==snapshot)scheduleDraw();});
 observer.observe(document.body,{subtree:true,childList:true});
 function destroy(){if(destroyed)return;destroyed=true;epoch++;clearTimeout(ruleTimer);clearTimeout(idleTimer);clearTimeout(spellTimer);clearTimeout(hoverTimer);cancelAnimationFrame(frame);ro.disconnect();observer.disconnect();portal.remove();mirror?.remove();editor.spellcheck=priorSpell;editor.removeEventListener('input',onInput);editor.removeEventListener('compositionstart',onCompStart);editor.removeEventListener('compositionend',onCompEnd);editor.removeEventListener('click',selectAt);editor.removeEventListener('keydown',hotkey);window.removeEventListener('picscribe-advice-update',onAdvice);window.removeEventListener('scroll',onScroll,true);window.removeEventListener('resize',onScroll);document.removeEventListener('pointerdown',onOutside,true);}
 schedule();
 return {get,refresh:(final=false)=>{epoch++;clearTimeout(ruleTimer);clearTimeout(idleTimer);clearTimeout(spellTimer);ruleCache=null;refresh(final,false);if(enabled()||final){const id=epoch;spellTimer=setTimeout(()=>spellPass(id,final),50);}},reset:()=>schedule(true),ignore,destroy};
}
root.PicScribeInlineProof={mount};
})(window);
