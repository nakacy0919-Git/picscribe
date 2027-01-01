/* Picture mode uses the same proofing engine as the notebook. */
(function(root){
'use strict';
const $=id=>document.getElementById(id);
const editor=$('user-input'),results=$('picture-proof-results'),filters=$('picture-proof-filters'),live=$('picture-proof-live'),undo=$('picture-proof-undo'),count=$('picture-proof-count'),wordCount=$('picture-word-count');
if(!editor||!results||!root.PicScribeAssist)return;
const sounds=root.PicScribeSounds;sounds?.track(editor);sounds?.mountSettings(results.closest('.picture-proof')?.querySelector('.picture-proof-heading'));
const create=(tag,value,cls)=>{const e=document.createElement(tag);if(value!==undefined)e.textContent=value;if(cls)e.className=cls;return e;};
const button=(label,fn)=>{const b=create('button',label);b.type='button';b.addEventListener('click',fn);return b;};
const read=()=>editor.innerText||'';
const issueKey=x=>[x.id||x.note,x.start,x.original,x.replacement].join('|');
const categories=['すべて','文法','スペル','語法','表記','表現'];
let inlineProof=null;
const adviceBox=create('section',undefined,'wn-live-advice');adviceBox.hidden=true;filters.before(adviceBox);
let current='すべて',ignored=new Set(),last=null,timer=null,composing=false,internal=false,manual=false;
function updateWords(){wordCount.textContent=(read().match(/[A-Za-z0-9]+(?:['’.-][A-Za-z0-9]+)*/g)||[]).length+' words';}
function write(next,caret){
 internal=true;
 try{
  editor.textContent=next;
  editor.focus({preventScroll:true});
  if(typeof restoreCaretPosition==='function')restoreCaretPosition(editor,Math.min(caret,next.length));
  editor.dispatchEvent(new Event('input',{bubbles:true}));
 }finally{internal=false;}
 updateWords();
}
function adoptIssue(issue,snapshot){
 if(editor.contentEditable==='false'||read()!==snapshot||snapshot.slice(issue.start,issue.end)!==issue.original)return false;
 const next=snapshot.slice(0,issue.start)+issue.replacement+snapshot.slice(issue.end);
 last={before:snapshot,after:next,caret:issue.start+issue.original.length};
 sounds?.accepted(editor);write(next,issue.start+issue.replacement.length);refresh(true);return true;
}
function refresh(final=manual){
 clearTimeout(timer);
 if(composing)return;
 const snapshot=read();
 updateWords();
 const enabled=live.checked||final;
 const all=enabled?(inlineProof?.get(final)||root.PicScribeAssist.findIssues(snapshot,snapshot.length,{final,limit:100})).filter(x=>!ignored.has(issueKey(x))).sort((a,b)=>a.start-b.start):[];
 const errors=all.filter(x=>x.confidence!=='advice').length;
 count.textContent=enabled?'校正 '+errors+' 件 · 提案 '+(all.length-errors)+' 件':'ライブ校正 OFF';
 const tips=root.PicScribeAdvancedUI?.renderTips(adviceBox,snapshot,{picture:true,enabled})||[];sounds?.observe(editor,all,tips,{enabled});
 filters.replaceChildren();
 for(const c of categories){
  const n=c==='すべて'?all.length:all.filter(x=>(x.category||'文法')===c).length;
  const b=button(c+' '+n,()=>{current=c;refresh(final);});
  b.setAttribute('aria-pressed',String(c===current));filters.append(b);
 }
 const shown=current==='すべて'?all:all.filter(x=>(x.category||'文法')===current);
 results.replaceChildren();
 if(!enabled)results.append(create('p','ライブ校正をオンにするか、「文章を確認」を押してください。','picture-proof-empty'));
 else if(!snapshot.trim())results.append(create('p','英文を書くと、登録ルールと照合して修正候補を表示します。','picture-proof-empty'));
 else if(!shown.length)results.append(create('p',all.length?'このカテゴリの候補はありません。':'現在の登録ルールでは候補が見つかりませんでした。文法が完全に正しいことを保証するものではありません。','picture-proof-empty'));
 for(const x of shown){
  const card=create('article',undefined,'picture-proof-card');card.dataset.category=x.category||'文法';
  card.append(create('small',(x.adviceType||x.category||'文法')+(x.level?' · '+x.level:'')+(x.confidence==='advice'?' · 任意の提案':' · 修正候補')));
  const diff=create('div',undefined,'picture-proof-diff');diff.append(create(x.confidence==='advice'?'span':'del',x.original),create('span','→'),create('strong',x.replacement));card.append(diff,create('small',x.note));
  const actions=create('footer');
  const accept=button(x.confidence==='advice'?'採用する':'修正する',()=>{
    if(!adoptIssue(x,snapshot)){refresh();return;}
  });accept.setAttribute('aria-label',x.original+' を '+x.replacement+' に修正');
  actions.append(accept,button('今回は無視',()=>{if(read()!==snapshot){refresh();return;}ignored.add(issueKey(x));inlineProof?.refresh(final);refresh(final);}));
  card.append(actions);results.append(card);
 }
 undo.disabled=!last||snapshot!==last.after||editor.contentEditable==='false';
}
editor.addEventListener('compositionstart',()=>{composing=true;clearTimeout(timer);});
editor.addEventListener('compositionend',()=>{composing=false;refresh();});
editor.addEventListener('input',()=>{
 updateWords();if(!internal){last=null;ignored.clear();manual=false;}
 clearTimeout(timer);if(composing)return;timer=setTimeout(()=>refresh(),180);
});
live.addEventListener('change',()=>{manual=false;inlineProof?.refresh(false);refresh(false);});
$('picture-proof-check').addEventListener('click',()=>{manual=true;inlineProof?.refresh(true);refresh(true);});
undo.addEventListener('click',()=>{if(last&&read()===last.after){const a=last;last=null;write(a.before,a.caret);refresh(true);}});
$('submit-btn').addEventListener('click',()=>{manual=true;inlineProof?.refresh(true);refresh(true);});
$('close-finish-modal-btn')?.addEventListener('click',()=>setTimeout(()=>refresh(true),0));
root.PicScribePhotoProof={reset(){
 clearTimeout(timer);current='すべて';ignored.clear();last=null;manual=false;composing=false;
 const card=Array.from(document.querySelectorAll('[data-scene]')).find(c=>c.dataset.scene===root.currentSceneId);
 $('picture-scene-title').textContent=card?.querySelector('.image-card-title')?.textContent||'写真描写';
 $('target-image').alt=$('picture-scene-title').textContent;
 sounds?.reset(editor);inlineProof?.reset();refresh(false);
}};
let selection={start:0,end:0};
document.addEventListener('selectionchange',()=>{
 const sel=window.getSelection();if(!sel?.rangeCount||!editor.contains(sel.anchorNode)||!editor.contains(sel.focusNode))return;
 const range=sel.getRangeAt(0),before=range.cloneRange();before.selectNodeContents(editor);before.setEnd(range.startContainer,range.startOffset);
 const value=read(),a=before.toString().length,b=a+range.toString().length;
 // Range offsets may differ from innerText in a multiline contenteditable; never apply unverified ranges.
 selection=editor.textContent===value&&value.slice(a,b)===range.toString()&&a<=value.length?{start:a,end:b}:{start:value.length,end:value.length};
});
const advancedPanel=root.PicScribeAdvancedUI?.mount(editor.closest('.play-area')?.querySelector('.picture-proof')||results.parentElement,{
 snapshot:()=>{const value=read();return {value,start:Math.min(selection.start,value.length),end:Math.min(selection.end,value.length)};},
 apply:(snap,a,b,v)=>{if(editor.contentEditable==='false'||read()!==snap.value)return false;const next=snap.value.slice(0,a)+v+snap.value.slice(b);last={before:snap.value,after:next,caret:b};sounds?.accepted(editor);write(next,a+v.length);refresh(true);return true;}
});
if(advancedPanel){const quick=button('選択範囲・文を書き換え',()=>advancedPanel.openRewrite());quick.className='wn-rewrite-shortcut';filters.before(quick,advancedPanel);}
inlineProof=root.PicScribeInlineProof?.mount(editor,{
 read,enabled:()=>live.checked,
 apply:adoptIssue,
 filter:x=>!ignored.has(issueKey(x)),
 onIgnore:x=>ignored.add(issueKey(x)),
 onUpdate:()=>{if(!editor.closest('#game-container')?.classList.contains('hidden'))refresh(manual);}
});
refresh(false);
})(window);
