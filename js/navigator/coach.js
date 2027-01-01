(function(root){
'use strict';
const topics=root.PicScribeNavigatorTopics, L=root.PicScribeNavigatorLanguage;
const levels=['A1','A2','B1','B2','C1'];
const levelNames={'A1':'A1 · はじめの一文','A2':'A2 · 基本','B1':'B1 · 意見・理由','B2':'B2 · 論理的な説明','C1':'C1 · 高度な表現','all':'全レベル'};
const text=(tag,value,cls)=>{const e=document.createElement(tag);if(value!==undefined)e.textContent=value;if(cls)e.className=cls;return e;};
const button=(label,fn,cls)=>{const e=text('button',label,cls);e.type='button';e.addEventListener('click',fn);return e;};
const normalize=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").trim();
const includes=(query,...fields)=>{const q=normalize(query);return !q||q.split(/\s+/).every(term=>normalize(fields.flat(Infinity).join(' ')).includes(term));};
const hasPhrase=(value,phrase)=>{
 const str=normalize(value), target=normalize(phrase);let i=str.indexOf(target);
 while(i!==-1){if(!/[a-z0-9']/i.test(str[i-1]||'')&&!/[a-z0-9']/i.test(str[i+target.length]||''))return true;i=str.indexOf(target,i+1);}return false;
};
const detectTopic=s=>{
 const q=normalize(s);return topics.map(t=>({t,score:t.tags.reduce((n,tag)=>n+(hasPhrase(q,tag)||(/[\u3000-\u9fff]/.test(tag)&&q.includes(normalize(tag)))?1:0),0)})).sort((a,b)=>b.score-a.score).find(x=>x.score>0)?.t.id||'';
};
const select=(label,options,value,fn)=>{const wrap=text('label',undefined,'wn-label');wrap.append(text('span',label));const input=text('select');for(const [v,n] of options){let o=text('option',n);o.value=v;input.append(o);}input.value=value;input.addEventListener('change',()=>fn(input.value));wrap.append(input);return wrap;};
const tools=[['live','ライブ','入力に合わせて'],['ideas','アイデア','何を書く？'],['frames','表現の型','どう組み立てる？'],['rephrase','言い換え','別の言い方'],['words','類義語・対義語','語彙を広げる'],['natural','自然な英語','表現を見直す']];
function mountSplitter(host,editor,area){
 const key='picscribe:notebook-split-v1',fallback=57;
 const bar=text('div',undefined,'wn-splitter');bar.tabIndex=0;bar.setAttribute('role','separator');bar.setAttribute('aria-label','ノートとナビゲーターの幅を調整');bar.setAttribute('aria-orientation','vertical');bar.title='ドラッグまたは左右キーで横幅を調整。ダブルクリックで初期幅。';
 const grip=text('span',undefined,'wn-splitter-grip');grip.setAttribute('aria-hidden','true');bar.append(grip);host.append(bar);host.classList.add('wn-resizable');
 let desired=fallback;try{const saved=Number(localStorage.getItem(key));if(saved>=25&&saved<=75)desired=saved;}catch(e){}
 let drag=null,current=desired;
 function bounds(){const w=host.clientWidth;return {w,min:w?Math.max(25,340/w*100):25,max:w?Math.min(75,(w-370-16)/w*100):75};}
 function apply(v,save=false){const b=bounds();desired=Math.min(75,Math.max(25,v));current=b.max>=b.min?Math.min(b.max,Math.max(b.min,desired)):50;host.style.setProperty('--wn-editor-percent',current+'%');bar.setAttribute('aria-valuemin',String(Math.round(b.min)));bar.setAttribute('aria-valuemax',String(Math.round(Math.max(b.min,b.max))));bar.setAttribute('aria-valuenow',String(Math.round(current)));bar.setAttribute('aria-valuetext','ノート '+Math.round(current)+'%、ナビゲーター '+Math.round(100-current)+'%');if(save)try{localStorage.setItem(key,String(desired));}catch(e){}}
 function update(){if(host.isConnected&&host.clientWidth>720)apply(desired);}
 bar.addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType==='mouse')return;e.preventDefault();bar.focus({preventScroll:true});drag=e.pointerId;bar.setPointerCapture(e.pointerId);host.classList.add('wn-is-resizing');});
 bar.addEventListener('pointermove',e=>{if(drag!==e.pointerId)return;const r=host.getBoundingClientRect();if(r.width)apply((e.clientX-r.left-8)/r.width*100);});
 const end=e=>{if(drag!==e.pointerId)return;drag=null;host.classList.remove('wn-is-resizing');apply(desired,true);};
 bar.addEventListener('pointerup',end);bar.addEventListener('pointercancel',end);bar.addEventListener('lostpointercapture',end);
 bar.addEventListener('dblclick',()=>apply(fallback,true));
 bar.addEventListener('keydown',e=>{let v=current;if(e.key==='ArrowLeft')v-=e.shiftKey?10:3;else if(e.key==='ArrowRight')v+=e.shiftKey?10:3;else if(e.key==='Home')v=bounds().min;else if(e.key==='End')v=bounds().max;else return;e.preventDefault();apply(v,true);});
 const ro=new ResizeObserver(update);ro.observe(host);const cleanup=new MutationObserver(()=>{if(!host.isConnected){ro.disconnect();cleanup.disconnect();}});cleanup.observe(document.body,{childList:true,subtree:true});update();
}
function mount({host,editors,topicId,context,title='',custom=false,liveDefault=false,level='A2',onLevel=()=>{}}){
 if(!editors.length)return;
 const engine=root.PicScribeLive, assist=root.PicScribeAssist, sounds=root.PicScribeSounds;
 let active=editors[0],start=active.selectionStart,end=active.selectionEnd,tool=liveDefault?'live':'',currentTopic=topicId||engine.identify(title||context,'')?.id||'',scope='all',levelFilter=levels.includes(level)?level:'A2',query='',category='all',limit=8,scan=false;
 const inlineControllers=new Map();
 let acceptedHistory=[],lastAdopt=null;
 let currentTitle=title||'',liveEnabled=true,proofFinal=false,prediction=null,lastKey='',liveDetailsOpen=false,liveFrame=null,liveMore=false,issueMore=false;
 const allDraft=()=>editors.map(e=>e.value).join('\n');
 const compute=()=>engine.predict({title:currentTitle,topicId:custom?'':topicId,context:custom?'':context,text:allDraft(),before:active.value.slice(0,start),after:active.value.slice(end),selected:active.value.slice(start,end),level:levelFilter==='all'?level:levelFilter});
 const remember=e=>{active=e;start=e.selectionStart;end=e.selectionEnd;};
 const area=text('section',undefined,'wn-panel');area.setAttribute('aria-label','Writing Navigator');
 const header=text('div',undefined,'wn-head');const label=text('div');label.append(text('h3','Writing Navigator'),text('p','緑の下線から、修正候補・表現の提案を確認できます。'));header.append(label);
 const toggle=text('label',undefined,'wn-live-switch');const check=text('input');check.type='checkbox';check.checked=true;check.setAttribute('aria-label','リアルタイム提案');check.title='ライブ候補と入力チェックを切り替える';toggle.append(check,text('span','LIVE'));header.append(toggle);area.append(header);sounds?.mountSettings(header);
 const contextBox=text('div',undefined,'wn-context-status');area.append(contextBox);
 const proofSummary=text('div',undefined,'wn-proof-summary');
 const proofCount=text('strong','英文チェック');
 const proofButton=button('文章を確認',()=>{proofFinal=true;inlineControllers.get(active)?.refresh(true);runLive(true);},'wn-proof-check');
 proofSummary.append(proofCount,proofButton);area.append(proofSummary);
 const proofDetail=text('div',undefined,'wn-proof-detail');proofDetail.hidden=true;area.append(proofDetail);
 const advancedPanel=root.PicScribeAdvancedUI?.mount(area,{
  snapshot:()=>({value:active.value,start,end,editor:active}),
  apply:(snap,a,b,v,note)=>{if(active!==snap.editor||active.value!==snap.value||active.readOnly||active.disabled)return false;const ed=active,before=ed.value;ed.setRangeText(v,a,b,'end');remember(ed);recordAdopt(ed,before,a,b,v,note||'書き換え・語彙候補');sounds?.accepted(ed);ed.dispatchEvent(new Event('input',{bubbles:true}));ed.focus({preventScroll:true});return true;}
 });
 const rewriteButton=button('文を書き換え',()=>advancedPanel?.openRewrite(),'wn-proof-check wn-rewrite-shortcut');
 if(advancedPanel)proofButton.before(rewriteButton);
 const tabs=text('div',undefined,'wn-tools');const body=text('div',undefined,'wn-body');body.hidden=true;
 const status=text('p','','wn-status');status.setAttribute('role','status');
 const quick=text('div',undefined,'wn-quick');quick.hidden=true;
 const editorBox=host.querySelector('.wn-editor');
 if(liveDefault)editorBox?.insertBefore(quick,editors[0]);else editorBox?.append(quick);
 const notice=text('div',undefined,'wn-issue-strip');notice.hidden=true;
 proofSummary.after(notice);
 const adviceBox=text('section',undefined,'wn-live-advice');adviceBox.hidden=true;notice.after(adviceBox);
 const learningLog=text('details',undefined,'wn-learning-log');learningLog.hidden=true;
 const logSummary=text('summary','修正の記録'),logBody=text('div',undefined,'wn-learning-log-body');learningLog.append(logSummary,logBody);adviceBox.after(learningLog);
 function recordAdopt(ed,before,a,b,replacement,note){
  const original=before.slice(a,b),after=ed.value;if(before===after)return;
  const entry={original,replacement,note:String(note||'').slice(0,240)};
  acceptedHistory=[entry,...acceptedHistory].slice(0,12);
  lastAdopt={editor:ed,before,after,caret:b,entry};renderLearningLog();
 }
 function renderLearningLog(){
  learningLog.hidden=!acceptedHistory.length;logSummary.textContent='修正の記録（'+acceptedHistory.length+'）';logBody.replaceChildren();
  if(!acceptedHistory.length)return;
  const canUndo=!!lastAdopt&&lastAdopt.editor===active&&active.value===lastAdopt.after&&!active.readOnly&&!active.disabled;
  const undo=button('直前の修正を戻す',()=>{
   const last=lastAdopt;if(!last||last.editor!==active||active.value!==last.after||active.disabled||active.readOnly)return;
   lastAdopt=null;acceptedHistory=acceptedHistory.filter(x=>x!==last.entry);
   active.value=last.before;active.setSelectionRange(last.caret,last.caret);remember(active);active.dispatchEvent(new Event('input',{bubbles:true}));active.focus({preventScroll:true});
   status.textContent='直前の修正を元に戻しました。';renderLearningLog();
  },'wn-log-undo');undo.disabled=!canUndo;logBody.append(undo);
  for(const entry of acceptedHistory){const row=text('div',undefined,'wn-log-entry');row.append(text('span',entry.original),text('span','→'),text('strong',entry.replacement));if(entry.note)row.append(text('small',entry.note));logBody.append(row);}
 }

 const ask=text('section',undefined,'wn-ask');ask.setAttribute('aria-label','ことばを尋ねる');
 const askLabel=text('label','ことばを尋ねる','wn-ask-label');const askInput=text('input',undefined,'wn-ask-input');askInput.type='search';askInput.maxLength=150;askInput.placeholder='例：歌手って英語で何だっけ？';askLabel.append(askInput);
 const askRow=text('form',undefined,'wn-ask-row');const searchBtn=button('検索',()=>{},'wn-ask-search');searchBtn.type='submit';
 const mic=button('',()=>startSpeech(),'wn-ask-mic');mic.setAttribute('aria-label','日本語で音声検索');mic.setAttribute('aria-pressed','false');mic.title='日本語でことばを尋ねる（オンの間は連続認識）';
 const micIcon=document.createElementNS('http://www.w3.org/2000/svg','svg');micIcon.setAttribute('viewBox','0 0 24 24');micIcon.setAttribute('aria-hidden','true');for(const d of ['M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z','M5 11v1a7 7 0 0 0 14 0v-1M12 19v3m-3 0h6']){const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',d);micIcon.append(path);}
 const micLabel=text('span','マイク');mic.append(micIcon,micLabel);
 askRow.append(askLabel,searchBtn,mic);askRow.addEventListener('submit',ev=>{ev.preventDefault();submitQuery(askInput.value);});
 const voiceStatus=text('div','','wn-voice-status');voiceStatus.setAttribute('role','status');voiceStatus.hidden=true;
 const askMessage=text('div','','wn-ask-message');askMessage.setAttribute('role','status');
 const recentBox=text('div',undefined,'wn-ask-recent');recentBox.hidden=true;
 const askResults=text('div',undefined,'wn-ask-results');askResults.hidden=true;askResults.setAttribute('aria-label','ことばの候補');
 ask.append(askRow,voiceStatus,askMessage,recentBox,askResults);area.append(ask);
 const liveDock=text('div',undefined,'wn-live-dock');
 let askSeq=0,askAbort=null,recognition=null,voiceConsent=false,voiceOn=false,restartTimer=null,rapidEnds=0,voiceError='',recent=[],shownQuery='',lastSpoken='',lastSpokenAt=0;
 const wordCache=new Map();
 const studio=host.closest('#writing-studio');
 const mounted=()=>host.isConnected&&!studio?.classList.contains('hidden');
 function renderRecent(){
  recentBox.replaceChildren();recentBox.hidden=!recent.length;
  if(recent.length){
   recentBox.append(text('span','最近の検索','wn-recent-label'));
   for(const q of recent){const b=button(q,()=>lookupWord(q),'wn-recent-chip');b.setAttribute('aria-pressed',String(q===shownQuery));recentBox.append(b);}
  }
 }
 function closeWords(){
  askSeq++;askAbort?.abort();askResults.hidden=true;area.classList.remove('wn-search-active');shownQuery='';askMessage.textContent='';renderRecent();area.scrollTop=0;
 }
 function showWords(q,items,waiting=false){
  askResults.replaceChildren();askResults.hidden=false;area.classList.add('wn-search-active');shownQuery=q;renderRecent();area.scrollTop=0;
  const top=text('div',undefined,'wn-ask-result-head');
  const title=text('div',undefined,'wn-ask-result-title');title.append(text('strong',q),text('small',waiting?'検索中…':items.length+' 件の候補'));top.append(title,button('閉じる',closeWords,'wn-ask-close'));askResults.append(top);
  if(waiting&&!items.length)askResults.append(text('p','辞書から検索中…','wn-ask-message'));
  if(!waiting&&!items.length)askResults.append(text('p','候補が見つかりません。短い単語や別の言い方で探してみましょう。','wn-ask-message'));
  const list=text('div',undefined,'wn-ask-list');list.tabIndex=0;list.setAttribute('aria-label','英語の候補一覧');
  for(const item of items.slice(0,24)){
   const row=text('div',undefined,'wn-word-choice');const details=text('div');const word=text('strong',item.word);word.lang='en';details.append(word,text('small',item.meaning));if(item.example){const ex=text('small',item.example,'wn-word-example');ex.lang='en';details.append(ex);}
   row.append(details,button('＋',()=>{insert(item.word);},'wn-word-insert'));row.lastChild.setAttribute('aria-label',item.word+' を挿入');list.append(row);
  }
  askResults.append(list);
 }
 function submitQuery(raw,fromVoice=false){
  const queries=assist.extractQueries(raw).filter(q=>!fromVoice||q.length<=24);
  if(!queries.length){if(!fromVoice)askMessage.textContent='日本語または英語の単語を入力してください。';return;}
  // Record every extracted keyword; the newest result is shown, previous words remain one click away.
  for(const q of queries)recent=[q,...recent.filter(x=>x!==q)].slice(0,8);
  lookupWord(queries.at(-1));
 }
 async function lookupWord(raw){
  const q=assist.cleanQuery(raw);if(!q){askMessage.textContent='日本語または英語の単語を入力してください。';return;}
  askInput.value=q;recent=[q,...recent.filter(x=>x!==q)].slice(0,8);
  const id=++askSeq;askAbort?.abort();askAbort=new AbortController();
  if(wordCache.has(q)){askMessage.textContent='';showWords(q,wordCache.get(q));return;}
  const local=assist.lookup(q);askMessage.textContent=local.length?'':'辞書で検索します（検索語のみ送信）';showWords(q,local,!local.length);
  if(local.length>=5){wordCache.set(q,local);return;}
  try{
   const res=await fetch('/api/search?q='+encodeURIComponent(q),{signal:askAbort.signal,credentials:'same-origin',cache:'no-store'});
   if(!res.ok)throw Error('lookup');
   const rows=await res.json();if(id!==askSeq||!mounted())return;
   const found=new Set(local.map(x=>x.word.toLowerCase()));const all=local.slice();
   for(const entry of Array.isArray(rows)?rows:[]){
    for(const word of [entry.word,...(Array.isArray(entry.alternatives)?entry.alternatives:[])]){
     if(typeof word!=='string'||!word.trim()||word.length>90||found.has(word.toLowerCase()))continue;
     found.add(word.toLowerCase());all.push({word,meaning:String(entry.meaning||'辞書の候補：文脈に合わせて選択').slice(0,150)});
    }
   }
   if(wordCache.size>=32)wordCache.delete(wordCache.keys().next().value);wordCache.set(q,all);
   askMessage.textContent='';showWords(q,all);
  }catch(e){if(id!==askSeq||e.name==='AbortError'||!mounted())return;askMessage.textContent='辞書に接続できません。時間をおいて再検索してください。';showWords(q,local);}
 }
 function voiceUI(message=''){
  mic.setAttribute('aria-pressed',String(voiceOn));micLabel.textContent=voiceOn?'停止':'マイク';
  mic.setAttribute('aria-label',voiceOn?'音声検索を停止':'日本語で音声検索');voiceStatus.hidden=!message&&!voiceOn;
  voiceStatus.textContent=message||(voiceOn?'聞き取り中 · 次のことばを話してください':'');
 }
 function stopVoice(message='音声検索を終了しました。'){
  voiceOn=false;clearTimeout(restartTimer);restartTimer=null;const rec=recognition;recognition=null;
  try{rec?.abort();}catch(e){}voiceUI(message);
 }
 function launchSpeech(){
  if(!voiceOn||!mounted()||document.hidden){stopVoice('');return;}
  const Speech=root.SpeechRecognition||root.webkitSpeechRecognition;
  const began=Date.now();let rec;
  try{
   rec=new Speech();rec.lang='ja-JP';rec.continuous=true;rec.interimResults=true;rec.maxAlternatives=1;recognition=rec;voiceError='';
   const seen=new Set();
   rec.onstart=()=>{if(voiceOn&&recognition===rec)voiceUI();};
   rec.onresult=ev=>{
    if(!voiceOn||recognition!==rec||!mounted())return;
    let interim='',finals=[];
    for(let i=ev.resultIndex||0;i<ev.results.length;i++){
     const result=ev.results[i];const spoken=result[0]?.transcript||'';
     if(result.isFinal){if(!seen.has(i)){seen.add(i);finals.push(spoken);}}else interim+=spoken;
    }
    if(finals.length){
     rapidEnds=0;const combined=finals.join('。');const queries=assist.extractQueries(combined).filter(q=>q.length<=24),signature=queries.join('、');
     if(signature&&(signature!==lastSpoken||Date.now()-lastSpokenAt>1800)){lastSpoken=signature;lastSpokenAt=Date.now();submitQuery(combined,true);voiceUI('聞き取り中 · 「'+queries.at(-1)+'」を検索しました');}else if(!signature){voiceUI('聞き取り中 · 調べたいことばを短く話してください');}
    }else if(interim.trim())voiceUI('聞き取り中… '+interim.slice(0,100));
   };
   rec.onerror=ev=>{
    if(recognition!==rec||!voiceOn)return;voiceError=ev.error;
    if(ev.error==='no-speech'){voiceUI('聞き取り中 · ことばを話してください');return;}
    if(ev.error==='aborted')return;
    stopVoice(ev.error==='not-allowed'||ev.error==='service-not-allowed'?'マイクが許可されていません。文字検索を使えます。':'音声認識を続けられませんでした。マイクを再開するか文字検索を使ってください。');
   };
   rec.onend=()=>{
    if(recognition!==rec)return;recognition=null;
    if(!voiceOn||!mounted()||document.hidden){stopVoice('');return;}
    rapidEnds=Date.now()-began<1200?rapidEnds+1:0;
    if(rapidEnds>=4){stopVoice('音声認識が連続して終了しました。マイクを押して再開できます。');return;}
    voiceUI('聞き取りを再開しています…');restartTimer=setTimeout(launchSpeech,voiceError==='no-speech'?900:450);
   };
   voiceUI();rec.start();
  }catch(e){stopVoice('マイクを開始できませんでした。文字検索を使ってください。');}
 }
 function startSpeech(){
  if(voiceOn){stopVoice();return;}
  const Speech=root.SpeechRecognition||root.webkitSpeechRecognition;
  if(!Speech){voiceUI('このブラウザは音声認識に対応していません。日本語をキーボードで入力できます。');askInput.focus();return;}
  if(!voiceConsent&&!root.confirm('マイクをオンにしている間、日本語のことばを連続認識します。端末・ブラウザの音声認識サービスに音声が送られることがあります。下書きは送信しません。停止ボタンでいつでも終了できます。開始しますか？'))return;
  voiceConsent=true;voiceOn=true;rapidEnds=0;lastSpoken='';lastSpokenAt=0;launchSpeech();
 }
 const onVisibility=()=>{if(document.hidden&&voiceOn)stopVoice('画面を離れたため音声検索を停止しました。');};
 const onPageHide=()=>stopVoice('');
 document.addEventListener('visibilitychange',onVisibility);root.addEventListener('pagehide',onPageHide);
 const observer=new MutationObserver(()=>{
  if(!mounted()){if(voiceOn)stopVoice('');askAbort?.abort();}
  if(!host.isConnected){observer.disconnect();document.removeEventListener('visibilitychange',onVisibility);root.removeEventListener('pagehide',onPageHide);}
 });
 observer.observe(document.body,{childList:true,subtree:true});if(studio)observer.observe(studio,{attributes:true,attributeFilter:['class']});
 let buttons={};
 tools.forEach(([id,name,desc])=>{const b=button('',()=>{if(!askResults.hidden)closeWords();tool=tool===id?'':id;query='';category='all';scope='all';limit=8;scan=false;update();},'wn-tool');b.dataset.wnTool=id;b.append(text('strong',name),text('small',desc));buttons[id]=b;tabs.append(b);});
 area.append(tabs,liveDock,body,status);
 if(liveDefault)mountSplitter(host,editorBox,area);
 host.append(area);
 function insertLive(item,snapshot){
  if(item.insert===null||!liveEnabled)return;
  if(active!==snapshot.editor||active.value!==snapshot.value||start!==snapshot.start||end!==snapshot.end||start!==end){status.textContent='入力位置が変わりました。最新の候補を選んでください。';runLive(true);return;}
  let addition=item.insert;
  if(/\s$/.test(addition)&&/^\s/.test(active.value.slice(end)))addition=addition.replace(/\s+$/,'');
  if(active.value.length+addition.length>active.maxLength){status.textContent='入力の上限を超えるため挿入できません。';return;}
  active.setRangeText(addition,start,end,'end');remember(active);sounds?.accepted(active);
  active.dispatchEvent(new Event('input',{bubbles:true}));active.focus({preventScroll:true});status.textContent='候補を追加しました。続きは自分の言葉で書いてみましょう。';
 }
 function liveCard(item,snapshot,compact=false){
  if(compact)return button(item.display.trimEnd(),()=>insertLive(item,snapshot));
  const main=text('span');main.append(text('small',item.label),text('strong',item.display.trimEnd()));
  if(item.insert===null){const hint=text('div',undefined,'wn-live-candidate wn-hint-only');hint.append(main);return hint;}
  const b=button('',()=>insertLive(item,snapshot),'wn-live-candidate');b.append(main,text('span','＋','wn-candidate-arrow'));b.setAttribute('aria-label',item.display.trimEnd()+' を続けて入力');return b;
 }
 function applyIssue(issue,snapshot){
  const ed=snapshot.editor;if(!host.isConnected||ed.disabled||ed.readOnly||ed.value!==snapshot.value||ed.value.slice(issue.start,issue.end)!==issue.original){status.textContent='下書きが変更されました。最新の候補を確認してください。';runLive(true);return false;}
  const caret=active===ed?start:ed.selectionStart;
  const pos=caret<=issue.start?caret:caret>=issue.end?caret+issue.replacement.length-issue.original.length:issue.start+issue.replacement.length;
  const before=ed.value;ed.setRangeText(issue.replacement,issue.start,issue.end,'preserve');ed.setSelectionRange(pos,pos);remember(ed);recordAdopt(ed,before,issue.start,issue.end,issue.replacement,issue.note);sounds?.accepted(ed);ed.dispatchEvent(new Event('input',{bubbles:true}));ed.focus({preventScroll:true});status.textContent='修正しました：'+issue.original+' → '+issue.replacement;return true;
 }
 function renderIssues(){
  rewriteButton.textContent=start<end?'選択範囲を書き換え':'文を書き換え';rewriteButton.disabled=!active.value.trim();
  notice.replaceChildren();const issues=liveEnabled||proofFinal?(inlineControllers.get(active)?.get(proofFinal)||assist.findIssues(active.value,start,{final:proofFinal,limit:100})).sort((a,b)=>Math.abs(start-a.end)-Math.abs(start-b.end)||a.start-b.start):[];notice.hidden=!issues.length;
  const errors=issues.filter(x=>x.confidence!=='advice').length;
  proofCount.textContent=(liveEnabled||proofFinal)?'英文チェック '+errors+' 件 · 提案 '+(issues.length-errors)+' 件':'英文チェック · OFF';
  const tips=root.PicScribeAdvancedUI?.renderTips(adviceBox,allDraft(),{topic:currentTitle,enabled:liveEnabled||proofFinal})||[];
  sounds?.observe(active,issues,tips,{enabled:liveEnabled||proofFinal});renderLearningLog();
  proofDetail.hidden=!proofFinal;proofDetail.replaceChildren();
  if(proofFinal){
   const caption=text('small','登録ルールの確認結果です。文法の完全な正しさは保証しません。');
   proofDetail.append(caption);
   if(!issues.length)proofDetail.append(text('p',active.value.trim()?'該当する候補はありません。':'英文を書いてから確認しましょう。','wn-empty'));
   else for(const issue of issues){
    const snap={editor:active,value:active.value};
    const row=text('div',undefined,'wn-proof-card'), diff=text('div',undefined,'wn-proof-diff');
    diff.append(text('del',issue.original),text('span',' → '),text('strong',issue.replacement));
    row.append(text('small',(issue.adviceType||issue.category||'文法')+(issue.confidence==='advice'?' · 任意の提案':' · 修正候補')+' · '+issue.note),diff,button('この候補を採用',()=>applyIssue(issue,snap),'wn-proof-apply'));
    proofDetail.append(row);
   }
   proofDetail.append(button('確認結果を閉じる',()=>{proofFinal=false;inlineControllers.get(active)?.refresh(false);runLive(true);},'wn-proof-check'));
  }
  if(!issues.length)return;
  const top=text('div',undefined,'wn-issue-header');top.append(text('strong','修正候補・表現の提案'),text('small','緑の下線または候補を選択'));notice.append(top);
  const snap={editor:active,value:active.value};
  for(const issue of issues.slice(0,issueMore?12:2)){
   const b=button('',()=>applyIssue(issue,snap),'wn-issue-fix');b.append(text('span',issue.original,issue.confidence==='advice'?'':'wn-issue-wrong'),text('span','→'),text('strong',issue.replacement),text('small', (issue.adviceType||issue.category||'文法')+(issue.confidence==='advice'?' · 任意の提案':' · 修正候補')+' · '+issue.note));b.setAttribute('aria-label',issue.original+' を '+issue.replacement+' に修正');notice.append(b);
  }
  if(issues.length>2)notice.append(button(issueMore?'候補を折りたたむ':'他 '+(issues.length-2)+' 件',()=>{issueMore=!issueMore;renderIssues();},'wn-issue-more'));
 }
 function renderQuick(){
  quick.replaceChildren();const possible=prediction?.suggestions.filter(x=>x.insert!==null)||[];const specific=possible.find(x=>x.label.includes('関連する表現例'));const options=specific&&possible[0]!==specific?[possible[0],specific]:possible.slice(0,2);
  quick.hidden=!liveEnabled||!options.length||!liveDefault;
  if(quick.hidden)return;
  const snap={editor:active,value:active.value,start,end};quick.append(text('span','次の表現','wn-quick-label'),...options.map(x=>liveCard(x,snap,true)));
 }
 function renderLiveView(){
  if(!liveFrame)return;
  const old=liveFrame.querySelector('details');if(old)liveDetailsOpen=old.open;
  liveFrame.replaceChildren();
  if(!liveEnabled){liveFrame.append(text('p','ライブ提案はオフです。必要なときに右上のLIVEをオンにしてください。','wn-live-off'));return;}
  const p=prediction||compute();const snap={editor:active,value:active.value,start,end};
  const section=text('div',undefined,'wn-live-section-title');section.append(text('strong','いま書くヒント'),text('span',p.stageLabel,'wn-live-stage'));liveFrame.append(section,text('p',p.question,'wn-live-prompt'));
  const issue=(inlineControllers.get(active)?.get(proofFinal)||assist.findIssues(active.value,start,{final:proofFinal}))[0];if(issue)liveFrame.append(text('p','入力の気づき：'+issue.original+' → '+issue.replacement+'。ノート上の候補で直せます。','wn-live-issue-note'));
  if(p.fragment&&tool==='live')liveFrame.append(text('p','入力中：'+p.fragment,'wn-live-source'));
  const choices=text('div',undefined,'wn-live-suggestions');
  const initial=tool==='live'?3:2;const ordered=p.suggestions.slice();
  const relevant=ordered.findIndex(x=>x.label.includes('関連する表現例'));
  if(relevant>=initial){const item=ordered.splice(relevant,1)[0];ordered.splice(initial-1,0,item);}
  ordered.slice(0,liveMore?12:initial).forEach(x=>choices.append(liveCard(x,snap)));liveFrame.append(choices);
  if(ordered.length>initial)liveFrame.append(button(liveMore?'候補を折りたたむ':'さらに候補を見る（'+(ordered.length-initial)+'）',()=>{liveMore=!liveMore;renderLiveView();},'wn-live-more'));
  if(tool!=='live')return;
  if(p.matchedNatural.length||p.matchedRephrase.length||p.matchedVocab.length){
   const m=text('div',undefined,'wn-live-match');
   const n=p.matchedNatural[0],r=p.matchedRephrase[0],v=p.matchedVocab[0];
   if(n){m.append(text('strong','自然な英語の候補'),text('span',n.source+' → '+n.suggestion),button('詳しく見る',()=>{tool='natural';scan=true;query='';update();}));}
   else if(r){m.append(text('strong','今の表現を言い換える'),text('span',r.source+' → '+r.alternatives.slice(0,3).join(' / ')),button('言い換えを見る',()=>{tool='rephrase';scan=true;query='';update();}));}
   else if(v){m.append(text('strong','関連語彙'),text('span',v.word+' → '+v.synonyms.slice(0,3).join(' / ')),button('語彙を見る',()=>{tool='words';scan=true;query='';update();}));}
   liveFrame.append(m);
  }
  if(p.examples.length||p.concepts.length){
   const detail=text('details',undefined,'wn-live-examples');detail.open=liveDetailsOpen;detail.append(text('summary','このテーマのアイデア・例文'));
   for(const concept of p.concepts.slice(0,3))detail.append(text('p',concept.lens+'：'+concept.concept));
   for(const example of p.examples.slice(0,2)){const en=text('p',example.text,'wn-en');en.lang='en';detail.append(en);}
   detail.append(text('small','例文は参考です。自分の考えや経験に合わせて書きましょう。'));liveFrame.append(detail);
  }
 }
 function runLive(force=false){
  if(!host.isConnected)return;
  const key=[currentTitle,active.value,start,end,allDraft(),levelFilter,liveEnabled,proofFinal].join('\u0001');
  if(!force&&key===lastKey)return;lastKey=key;
  prediction=compute();
  contextBox.replaceChildren();
  if(liveEnabled){contextBox.append(text('span',undefined,'wn-live-dot'),document.createTextNode((prediction.contextual?'テーマ：'+prediction.topicLabel:currentTitle.trim()?'テーマ：'+currentTitle.trim().slice(0,55):'題名を入力して始めよう')+' · '+prediction.stageLabel));}
  else contextBox.textContent='ライブ提案はオフ';
  renderIssues();renderQuick();renderLiveView();
 }
 function changed(){runLive();}
 editors.forEach(e=>{
  sounds?.track(e);
  const controller=root.PicScribeInlineProof?.mount(e,{
   enabled:()=>liveEnabled,
   apply:(issue,value)=>applyIssue(issue,{editor:e,value}),
   onUpdate:()=>{if(host.isConnected&&active===e){renderIssues();renderLiveView();}}
  });if(controller)inlineControllers.set(e,controller);
  e.addEventListener('input',ev=>{remember(e);proofFinal=false;if(!ev.isComposing){changed();if(askResults.hidden)area.scrollTop=0;if(tool==='frames'&&!query&&liveEnabled)refreshResults();}});
  e.addEventListener('compositionend',()=>{remember(e);changed();});
  ['focus','click','select','keyup'].forEach(ev=>e.addEventListener(ev,()=>{remember(e);changed();}));
 });
 check.addEventListener('change',()=>{liveEnabled=check.checked;proofFinal=false;for(const c of inlineControllers.values())c.refresh(false);runLive(true);});
 host.addEventListener('wn-topic',e=>{
  currentTitle=String(e.detail||'').slice(0,250);currentTopic=engine.identify(currentTitle,'')?.id||'';scope='all';category='all';limit=8;
  runLive(true);if(tool==='ideas'||tool==='frames')update();
 });
 function selection(){return active.value.slice(start,end);}
 function insert(value,source=''){
  const original=active.value;let a=start,b=end;const exact=source&&normalize(original.slice(a,b))===normalize(source);
  if(!exact){a=b;const left=original.slice(0,a),right=original.slice(b);if(left&&!/\s$/.test(left)&&!/^\s|^[,.;!?]/.test(value))value=' '+value;if(right&&!/^\s|^[,.;!?]/.test(right)&&!/\s$/.test(value))value+=' ';}
  if(original.length-(b-a)+value.length>active.maxLength){status.textContent='入力の上限を超えるため挿入できません。';return;}
  active.setRangeText(value,a,b,'end');sounds?.accepted(active);active.dispatchEvent(new Event('input',{bubbles:true}));remember(active);
  status.textContent=exact?'選択した表現を書き換えました。':'カーソル位置に追加しました。自分の文脈に合わせて整えましょう。';
  active.focus({preventScroll:true});
  // Update action labels without moving the editor or rebuilding the search.
  if(tool&&tool!=='live')refreshResults();
 }
 function action(v,source){return button(source&&normalize(selection())===normalize(source)?'選択箇所を置換':'カーソルに挿入',()=>insert(v,source),'wn-insert');}
 const card=()=>text('article',undefined,'wn-card');
 function example(c,v,lev,source){const row=text('div',undefined,'wn-example');if(lev)row.append(text('small',lev,'wn-level'));const p=text('div',v,'wn-en');p.lang='en';row.append(p,action(v,source));c.append(row);}
 let results,resultStatus,searchInput;
 function update(){
  Object.entries(buttons).forEach(([id,b])=>b.setAttribute('aria-pressed',String(tool===id)));
  body.hidden=!tool;host.classList.toggle('wn-open',!!tool);body.replaceChildren();status.textContent='';
  liveDock.replaceChildren();liveFrame=text('div',undefined,'wn-live-view');liveDock.append(liveFrame);
  liveMore=false;liveDock.classList.toggle('wn-dock-compact',tool!=='live');
  if(!tool){runLive(true);return;}
  if(tool==='live'){
   const levelControl=select('英語レベル',levels.map(v=>[v,levelNames[v]]),levelFilter==='all'?level:levelFilter,v=>{levelFilter=v;onLevel(v);runLive(true);});
   levelControl.className='wn-label wn-level-control';body.append(levelControl);
   runLive(true);return;
  }
  const top=text('div',undefined,'wn-panel-top');top.append(text('strong',tools.find(t=>t[0]===tool)[1]));const topActions=text('div',undefined,'wn-lookup-actions');topActions.append(button('下書きへ',()=>{active.focus({preventScroll:true});active.scrollIntoView({block:'center'});}),button('閉じる',()=>{tool='';update();}));top.append(topActions);body.append(top);
  if(tool==='ideas'){
   body.append(select('参考にするテーマ',[['','テーマを選択'],...topics.map(t=>[t.id,t.ja])],currentTopic,v=>{currentTopic=v;scope='all';limit=8;update();}));
   const t=topics.find(t=>t.id===currentTopic);
   if(t)body.append(select('考え方',[['all','すべての考え方'],...['a','b','balance'].map((s,i)=>[s,t.positions[i]])],scope,v=>{scope=v;limit=8;refreshResults();}));
  }
  if(tool==='frames'){const p=prediction||compute();const roles=engine.framesFor(p,'all').map(f=>f.category).concat(L.frames.map(f=>f.category));body.append(select('文の役割',[['all','すべての役割'],...Array.from(new Set(roles)).map(s=>[s,s])],category,v=>{category=v;limit=8;refreshResults();}));}
  if(tool==='ideas'||tool==='frames')body.append(select('英語レベル',levels.concat('all').map(v=>[v,levelNames[v]]),levelFilter,v=>{levelFilter=v;if(v!=='all')onLevel(v);limit=8;runLive(true);refreshResults();}));
  if(['rephrase','words','natural'].includes(tool)){
   body.append(text('p','英文中の語句を選択して検索できます。候補は文脈に合わせて調整しましょう。','wn-hint'));
   const controls=text('div',undefined,'wn-lookup-actions');
   controls.append(button('選択した語句を検索',()=>{const s=selection().trim();if(!s){status.textContent='まず下書きの語句を選択してください。';return;}scan=false;query=s.slice(0,150);searchInput.value=query;limit=8;refreshResults();}),button('下書きの表現を探す',()=>{scan=true;query='';searchInput.value='';limit=8;refreshResults();}));
   body.append(controls);
  }
  const search=text('label',undefined,'wn-label');search.append(text('span','キーワード検索（日本語・英語）'));searchInput=text('input',undefined,'wn-search');searchInput.type='search';searchInput.maxLength=150;searchInput.value=query;searchInput.placeholder=tool==='ideas'?'例：集中、価格、環境':tool==='words'?'例：important、便利':'例：because、理由';searchInput.addEventListener('input',()=>{query=searchInput.value;limit=8;scan=false;refreshResults();});search.append(searchInput);body.append(search);
  resultStatus=text('p','','wn-result-count');resultStatus.setAttribute('role','status');results=text('div',undefined,'wn-results');body.append(resultStatus,results);refreshResults();runLive(true);
 }
 function refreshResults(){
  if(!tool||tool==='live'||!results)return;
  results.replaceChildren();
  let list=[], render, noun='項目', note='';
  const match=(...fields)=>includes(query,...fields);
  const draftText=editors.map(e=>e.value).join('\n');
  if(tool==='ideas'){
   const t=topics.find(t=>t.id===currentTopic);
   if(!t){resultStatus.textContent='参考テーマを選択してください。登録外のお題では、近いテーマや表現の型を使えます。';return;}
   list=t.ideas.filter(v=>(scope==='all'||v.side===scope)&&match(v.lens,v.concept,v.variants.map(x=>x.text)));
   noun='論点';note=t.ja+' · '+t.ideas.reduce((n,x)=>n+x.variants.length,0)+'英文収録';
   render=v=>{const c=card();c.append(text('small',t.positions[['a','b','balance'].indexOf(v.side)]+' / '+v.lens,'wn-kicker'),text('strong',v.concept));v.variants.filter(x=>levelFilter==='all'||x.level===levelFilter).forEach(x=>example(c,x.text,x.level));return c;};
  }else if(tool==='frames'){
   const p=prediction||compute();
   const contextual=engine.framesFor(p,levelFilter);
   const common=L.frames.filter(v=>levelFilter==='all'||v.level===levelFilter).map(v=>({...v,insert:v.frame.startsWith('...')?null:v.frame.split('...')[0].trimEnd()+' ',example:''}));
   list=contextual.concat(common).filter(v=>(category==='all'||v.category===category)&&match(v.category,v.frame));
   noun='文型';note=p.topicLabel+' · 文の役割に合わせた型（例文はライブ/アイデアで確認）';
   render=v=>{const c=card();c.append(text('small',v.category+' · '+v.level,'wn-kicker'),text('strong',v.frame,'wn-en'));if(v.insert)c.append(action(v.insert));return c;};
  }else if(tool==='rephrase'){
   list=L.rephrases.filter(v=>scan?hasPhrase(draftText,v.source):match(v.source,v.ja,v.alternatives)||(query&&hasPhrase(query,v.source)));
   noun='言い換え項目';note=scan?'下書きと一致する登録表現を表示':'文型が変わる候補は、後ろの語句も調整してください。';
   render=v=>{const c=card();c.append(text('strong',v.source+' — '+v.ja,'wn-en'),text('small',v.note));v.alternatives.forEach(x=>example(c,x,'',v.source));return c;};
  }else if(tool==='words'){
   list=L.vocab.filter(v=>scan?hasPhrase(draftText,v.word):match(v.word,v.meaning,v.synonyms,v.antonyms)||(query&&hasPhrase(query,v.word)));
   noun='語彙項目';note='近い意味の語・反対の意味の語。品詞と意味を確認して選びましょう。';
   render=v=>{const c=card();c.append(text('strong',v.word+' — '+v.meaning,'wn-en'));for(const [heading,items] of [['類義語',v.synonyms],['対義語',v.antonyms]])if(items.length){c.append(text('small',heading,'wn-kicker'));items.forEach(x=>example(c,x,'',v.word));}return c;};
  }else{
   list=L.natural.filter(v=>scan?hasPhrase(draftText,v.source):match(v.source,v.suggestion,v.note,v.example)||(query&&hasPhrase(query,v.source)));
   noun='表現改善項目';note='登録表現と照合します。自動添削・正誤判定ではありません。';
   render=v=>{const c=card();c.append(text('small','元の表現（文脈を確認）','wn-kicker'),text('div',v.source,'wn-en'),text('small',v.note));example(c,v.suggestion,'言い方',v.source);const p=text('div',v.example,'wn-natural-example');p.lang='en';c.append(p);return c;};
  }
  if(query&&!scan)list.sort((a,b)=>{const key=x=>normalize(x.word||x.source||x.frame||x.concept);const q=normalize(query);return Number(key(b)===q)-Number(key(a)===q)||Number(key(b).startsWith(q))-Number(key(a).startsWith(q));});
  resultStatus.textContent=list.length+ ' '+noun+(note?' · '+note:'');
  if(!list.length){results.append(text('p',scan?'登録項目との一致はありません。これは文法が正しいことを保証するものではありません。':'候補が見つかりませんでした。別のキーワード、文型、テーマで探してみましょう。','wn-empty'));return;}
  list.slice(0,limit).forEach(v=>results.append(render(v)));
  if(list.length>limit)results.append(button('さらに表示（残り '+(list.length-limit)+'項目）',()=>{limit+=8;refreshResults();},'wn-more'));
 }
 update();runLive(true);
}
root.PicScribeNavigator={mount,detectTopic,hasPhrase};
})(globalThis);
