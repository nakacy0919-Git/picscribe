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
function mount({host,editors,topicId,context,title='',custom=false,liveDefault=false,level='A2',onLevel=()=>{}}){
 if(!editors.length)return;
 const engine=root.PicScribeLive;
 let active=editors[0],start=active.selectionStart,end=active.selectionEnd,tool=liveDefault?'live':'',currentTopic=topicId||engine.identify(title||context,'')?.id||'',scope='all',levelFilter=levels.includes(level)?level:'A2',query='',category='all',limit=8,scan=false;
 let currentTitle=title||'',liveEnabled=true,prediction=null,lastKey='',liveDetailsOpen=false,liveFrame=null,toolNotice='';
 const allDraft=()=>editors.map(e=>e.value).join('\n');
 const compute=()=>engine.predict({title:currentTitle,topicId:custom?'':topicId,context:custom?'':context,text:allDraft(),before:active.value.slice(0,start),after:active.value.slice(end),selected:active.value.slice(start,end),level:levelFilter==='all'?level:levelFilter});
 const remember=e=>{active=e;start=e.selectionStart;end=e.selectionEnd;};
 const area=text('section',undefined,'wn-panel');area.setAttribute('aria-label','Writing Navigator');
 const header=text('div',undefined,'wn-head');const label=text('div');label.append(text('h3','Writing Navigator'),text('p','書く内容に合わせて、今使える表現を提案します。'));header.append(label);
 const toggle=text('label',undefined,'wn-live-switch');const check=text('input');check.type='checkbox';check.checked=true;check.setAttribute('aria-label','リアルタイム提案');toggle.append(check,text('span','LIVE'));header.append(toggle);area.append(header);
 const contextBox=text('div',undefined,'wn-context-status');area.append(contextBox);
 const tabs=text('div',undefined,'wn-tools');const body=text('div',undefined,'wn-body');body.hidden=true;
 const status=text('p','','wn-status');status.setAttribute('role','status');
 const quick=text('div',undefined,'wn-quick');quick.hidden=true;host.querySelector('.wn-editor')?.append(quick);
 let buttons={};
 tools.forEach(([id,name,desc])=>{const b=button('',()=>{tool=tool===id?'':id;query='';category='all';scope='all';limit=8;scan=false;update();},'wn-tool');b.dataset.wnTool=id;b.append(text('strong',name),text('small',desc));buttons[id]=b;tabs.append(b);});
 area.append(tabs,body,status);host.append(area);
 function insertLive(item,snapshot){
  if(item.insert===null||!liveEnabled)return;
  if(active!==snapshot.editor||active.value!==snapshot.value||start!==snapshot.start||end!==snapshot.end||start!==end){status.textContent='入力位置が変わりました。最新の候補を選んでください。';runLive(true);return;}
  let addition=item.insert;
  if(/\s$/.test(addition)&&/^\s/.test(active.value.slice(end)))addition=addition.replace(/\s+$/,'');
  if(active.value.length+addition.length>active.maxLength){status.textContent='入力の上限を超えるため挿入できません。';return;}
  active.setRangeText(addition,start,end,'end');remember(active);
  active.dispatchEvent(new Event('input',{bubbles:true}));active.focus({preventScroll:true});status.textContent='候補を追加しました。続きは自分の言葉で書いてみましょう。';
 }
 function liveCard(item,snapshot,compact=false){
  if(compact)return button(item.display.trimEnd(),()=>insertLive(item,snapshot));
  const main=text('span');main.append(text('small',item.label),text('strong',item.display.trimEnd()));
  if(item.insert===null){const hint=text('div',undefined,'wn-live-candidate wn-hint-only');hint.append(main);return hint;}
  const b=button('',()=>insertLive(item,snapshot),'wn-live-candidate');b.append(main,text('span','＋','wn-candidate-arrow'));b.setAttribute('aria-label',item.display.trimEnd()+' を続けて入力');return b;
 }
 function renderQuick(){
  quick.replaceChildren();const possible=prediction?.suggestions.filter(x=>x.insert!==null)||[];const specific=possible.find(x=>x.label.includes('関連する表現例'));const options=specific&&possible[0]!==specific?[possible[0],specific]:possible.slice(0,2);
  quick.hidden=!liveEnabled||!options.length||!liveDefault;
  if(quick.hidden)return;
  const snap={editor:active,value:active.value,start,end};quick.append(text('span','次の表現','wn-quick-label'),...options.map(x=>liveCard(x,snap,true)));
 }
 function renderLiveView(){
  if(tool!=='live'||!liveFrame)return;
  const old=liveFrame.querySelector('details');if(old)liveDetailsOpen=old.open;
  liveFrame.replaceChildren();
  if(!liveEnabled){liveFrame.append(text('p','ライブ提案はオフです。必要なときに右上のLIVEをオンにしてください。','wn-live-off'));return;}
  const p=prediction||compute();const snap={editor:active,value:active.value,start,end};
  const section=text('div',undefined,'wn-live-section-title');section.append(text('strong','いま書くヒント'),text('span',p.stageLabel,'wn-live-stage'));liveFrame.append(section,text('p',p.question,'wn-live-prompt'));
  if(p.fragment)liveFrame.append(text('p','入力中：'+p.fragment,'wn-live-source'));
  const choices=text('div',undefined,'wn-live-suggestions');p.suggestions.slice(0,4).forEach(x=>choices.append(liveCard(x,snap)));liveFrame.append(choices);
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
  const key=[currentTitle,active.value,start,end,allDraft(),levelFilter,liveEnabled].join('\u0001');
  if(!force&&key===lastKey)return;lastKey=key;
  prediction=compute();
  contextBox.replaceChildren();
  if(liveEnabled){contextBox.append(text('span',undefined,'wn-live-dot'),document.createTextNode((prediction.contextual?'テーマ：'+prediction.topicLabel:currentTitle.trim()?'テーマ：'+currentTitle.trim().slice(0,55):'題名を入力して始めよう')+' · '+prediction.stageLabel));}
  else contextBox.textContent='ライブ提案はオフ';
  renderQuick();renderLiveView();
 }
 function changed(){runLive();}
 editors.forEach(e=>{
  e.addEventListener('input',ev=>{remember(e);if(!ev.isComposing){changed();if(tool==='frames'&&!query&&liveEnabled)refreshResults();}});
  e.addEventListener('compositionend',()=>{remember(e);changed();});
  ['focus','click','select','keyup'].forEach(ev=>e.addEventListener(ev,()=>{remember(e);changed();}));
 });
 check.addEventListener('change',()=>{liveEnabled=check.checked;runLive(true);});
 host.addEventListener('wn-topic',e=>{
  currentTitle=String(e.detail||'').slice(0,250);currentTopic=engine.identify(currentTitle,'')?.id||'';scope='all';category='all';limit=8;
  runLive(true);if(tool==='ideas'||tool==='frames')update();
 });
 function selection(){return active.value.slice(start,end);}
 function insert(value,source=''){
  const original=active.value;let a=start,b=end;const exact=source&&normalize(original.slice(a,b))===normalize(source);
  if(!exact){a=b;const left=original.slice(0,a),right=original.slice(b);if(left&&!/\s$/.test(left)&&!/^\s|^[,.;!?]/.test(value))value=' '+value;if(right&&!/^\s|^[,.;!?]/.test(right)&&!/\s$/.test(value))value+=' ';}
  if(original.length-(b-a)+value.length>active.maxLength){status.textContent='入力の上限を超えるため挿入できません。';return;}
  active.setRangeText(value,a,b,'end');active.dispatchEvent(new Event('input',{bubbles:true}));remember(active);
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
  liveFrame=null;
  if(!tool){runLive(true);return;}
  if(tool==='live'){
   const levelControl=select('英語レベル',levels.map(v=>[v,levelNames[v]]),levelFilter==='all'?level:levelFilter,v=>{levelFilter=v;onLevel(v);runLive(true);});
   levelControl.className='wn-label wn-level-control';body.append(levelControl);
   liveFrame=text('div',undefined,'wn-live-view');body.append(liveFrame);runLive(true);return;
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
