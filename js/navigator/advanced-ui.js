/* Shared local assistant panel, independent of editor type. */
(function(root){
'use strict';
const A=root.PicScribeAdvanced,L=root.PicScribeLexicon,W=root.PicScribeWritingAdvice,R=root.PicScribeRewrite;
if(!A||!L)return;
const el=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e;};
const btn=(txt,fn)=>{const b=el('button',txt);b.type='button';b.addEventListener('click',fn);return b;};
const names={n:'名詞',v:'動詞',a:'形容詞',s:'形容詞',r:'副詞'};
const casing=(word,replacement)=>word===word.toUpperCase()&&word.length>1?replacement.toUpperCase():/^[A-Z]/.test(word)?replacement[0].toUpperCase()+replacement.slice(1):replacement;
function sentence(snap){
 const {value,start,end}=snap;
 if(start<end)return {start,end,text:value.slice(start,end)};
 let a=start,b=end;
 while(a>0&&!/[.!?\n]/.test(value[a-1]))a--;
 while(b<value.length&&!/[.!?\n]/.test(value[b]))b++;
 if(/[.!?]/.test(value[b]||''))b++;
 if(a===b&&a>0){b=a;while(a>0&&/\s/.test(value[a-1]))a--;if(/[.!?]/.test(value[a-1]))a--;while(a>0&&!/[.!?\n]/.test(value[a-1]))a--;}
 while(a<b&&/\s/.test(value[a]))a++;while(b>a&&/\s/.test(value[b-1]))b--;
 return {start:a,end:b,text:value.slice(a,b)};
}
function targetWord(snap){
 const {value,start,end}=snap;
 if(start<end&&/^[A-Za-z][A-Za-z'-]*$/.test(value.slice(start,end)))return {start,end,text:value.slice(start,end)};
 const t=A.tokens(value).find(t=>t.start<=start&&t.end>=start);
 return t?{start:t.start,end:t.end,text:t.raw}:null;
}
function mount(host,adapter){
 const details=el('details',null,'wn-advanced');details.append(el('summary','高度なライティング支援'));
 const tabs=el('div',null,'wn-advanced-tabs'),box=el('div',null,'wn-advanced-body'),status=el('p',null,'wn-advanced-status'),result=el('div',null,'wn-advanced-results');
 status.setAttribute('role','status');details.append(tabs,box,status,result);
 const source=el('div',null,'wn-advanced-source');for(const [label,file] of [['WordNet 3.1','WORDNET-LICENSE.txt'],['米語辞書','SPELLING-LICENSE.txt'],['英語辞書（英国）','SPELLING-GB-LICENSE.txt'],['その他ライセンス','THIRD-PARTY.txt']]){const a=el('a',label);a.href=L.license(file);a.target='_blank';a.rel='noopener';source.append(a);}details.append(source);host.append(details);
 let mode='語彙',seq=0,rewriteGenerate=null;
 const modes=['語彙','文構造','書き換え','スペル'];
 const message=t=>status.textContent=t;
 const card=(label,body)=>{const c=el('div',null,'wn-advanced-card');c.append(el('strong',label));if(body)c.append(el('p',body));result.append(c);return c;};
 function adopt(snap,a,b,v){if(adapter.apply(snap,a,b,v)){seq++;result.replaceChildren();message('採用しました。必要なら、もう一度確認してください。');}else message('英文が変わったため、もう一度検索・分析してください。');}
 function chips(c,words,snap,t,canApply=true){const line=el('div',null,'wn-advanced-chips');for(const w of words.slice(0,12)){if(!w||w.toLowerCase()===t?.text.toLowerCase())continue;line.append(t&&canApply?btn(w,()=>adopt(snap,t.start,t.end,casing(t.text,w))):el('span',w));}if(line.childNodes.length)c.append(line);}
 function switchTo(next){
  mode=next;seq++;rewriteGenerate=null;details.classList.toggle('wn-rewrite-open',next==='書き換え');tabs.replaceChildren();box.replaceChildren();result.replaceChildren();message('');
  for(const k of modes){const b=btn(k,()=>{switchTo(k);if(k==='書き換え'&&adapter.snapshot().start<adapter.snapshot().end)rewriteGenerate?.();});b.setAttribute('aria-pressed',String(k===mode));tabs.append(b);}
  if(mode==='語彙'){
   const form=el('form',null,'wn-advanced-search'),q=el('input');q.type='search';q.placeholder='英単語（例：good）';q.maxLength=80;q.setAttribute('aria-label','英単語検索');
   const go=btn('検索',()=>{});go.type='submit';form.append(q,go);box.append(form,btn('選択した単語を調べる',()=>{const t=targetWord(adapter.snapshot());q.value=t?.text||'';search();}));
   async function search(){
    const id=++seq,snap=adapter.snapshot(),t=targetWord(snap),word=q.value.trim();
    result.replaceChildren();if(!word){message('英文の単語を選択するか、英単語を入力してください。');return;}
    const matching=t&&t.text.toLowerCase()===word.toLowerCase()?t:null,context=sentence(snap).text;
    const senses=A.contextual(word,context);if(senses.length){
     const exact=senses.some(x=>x.score>0);
     for(const x of senses){const c=card((x.score>0?'文脈ヒント · ':'')+x.meaning+' · '+(names[x.pos]||x.pos),x.example);chips(c,x.alternatives,snap,matching);}
     if(!exact)message('文脈が十分でないため、意味に合う候補を選んでください。');
    }
    message('WordNet 辞書を検索中…');
    try{
     const data=await L.lookup(word);if(id!==seq||!details.isConnected)return;
     if(!data.senses.length){message(senses.length?'登録された文脈候補を表示しています。':'該当する見出し語が見つかりません。原形も試してください。');return;}
     const heading=el('p',data.word+' · '+data.senses.length+' 語義（WordNet 3.1）','wn-advanced-subhead');result.append(heading);
     const list=el('div');result.append(list);
     function render(max){list.replaceChildren();for(const [p,meaning,syn,ant] of data.senses.slice(0,max)){const c=el('div',null,'wn-advanced-card');c.append(el('strong',names[p]||p),el('p',meaning));chips(c,syn,snap,matching,!!matching&&data.word===word.toLowerCase());if(ant.length)c.append(el('small','対義語：'+ant.join(' · ')));list.append(c);}if(data.senses.length>max)list.append(btn('すべての語義を見る',()=>render(data.senses.length)));}
     render(8);message('語義と品詞を確認して選びましょう。置換後は文法・意味も再確認してください。');
    }catch(e){if(id===seq)message('大規模辞書を読み込めません。登録済みの候補は利用できます。');}
   }
   form.addEventListener('submit',e=>{e.preventDefault();search();});
   const t=targetWord(adapter.snapshot());if(t)q.value=t.text;
  }else if(mode==='文構造'){
   box.append(el('p','選択範囲、またはカーソル位置の文を分析します。'),btn('文構造を分析',async()=>{
    const id=++seq,snap=adapter.snapshot(),range=sentence(snap);result.replaceChildren();
    if(!range.text.trim()){message('先に英文を書いてください。');return;}
    if(range.text.length>1500){message('1,500文字以内の文を選択してください。');return;}
    message('品詞辞書を読み込み中…');let mask={};try{mask=await L.pos();}catch(e){}
    if(id!==seq)return;const a=A.analyze(range.text,mask);
    for(const clause of a.clauses){const c=card('文の構造（推定）');for(const [k,v] of [['主語 S',clause.subject],['動詞 V',clause.verb],['残りの語句',clause.remainder]])if(v)c.append(el('p',k+'：'+v));}
    const row=el('div',null,'wn-advanced-pos');for(const t of a.tokens){const b=el('div');b.append(el('strong',t.raw),el('small',t.pos),el('small',t.lemma!==t.word?'原形 '+t.lemma:''));row.append(b);}result.append(row);
    message('品詞・主語・動詞の推定です。複雑な構文は未判定になることがあります。');
   }));
  }else if(mode==='書き換え'){
   box.append(el('p','選択した語句・文・段落を比較して、意味に合う候補を選べます。'));
   const select=el('select');select.setAttribute('aria-label','書き換えの種類');for(const k of R?.modes||['パラフレーズ','自然な表現','簡潔','やさしく','フォーマル','構文変換']){const o=el('option',k);o.value=k;select.append(o);}
   let current=null;
   const fresh=()=>{const snap=adapter.snapshot(),r=sentence(snap);render({snap,r,text:r.text,trail:[]});};
   rewriteGenerate=fresh;
   box.append(select,btn('書き換え候補を作る',fresh));
   select.addEventListener('change',()=>{if(current&&current.snap.value===adapter.snapshot().value)render(current);else fresh();});
   async function render(state){
    current=state;const id=++seq,{snap,r,text,trail}=state;result.replaceChildren();details.classList.add('wn-rewrite-open');
    if(!text.trim()){message('先に英文を書いてください。');return;}
    if(text.length>1500){message('1,500文字以内で選択してください。');return;}
    const original=card('元の選択範囲',r.text);original.classList.add('wn-rewrite-source');
    if(trail.length){const c=card('比較中の候補',text);c.append(el('small','元の英文は採用するまで変わりません。'),btn('一つ前の候補へ戻る',()=>render({...state,text:trail.at(-1).text,trail:trail.slice(0,-1)})));}
    const seen=new Set([text,...trail.map(x=>x.text)]);
    const out=(R?.rewrite(text,select.value)||[]).filter(x=>!seen.has(x.text));
    function renderCandidate(x){
     const c=card(x.label||x.mode||'書き換え候補');c.classList.add('wn-rewrite-card');
     if(x.mode&&x.mode!==x.label)c.append(el('small',x.mode,'wn-rewrite-type'));
     c.append(el('p',x.text,'wn-rewrite-sentence'));
     if(x.note)c.append(el('p',x.note,'wn-rewrite-explain'));
     if(x.nuance&&x.nuance!==x.note)c.append(el('p','ニュアンス：'+x.nuance,'wn-rewrite-nuance'));
     if(trail.length)c.append(el('small','比較中の候補からの変化です。採用すると元の選択範囲全体が置き換わります。'));
     const actions=el('div',null,'wn-rewrite-actions');
     const use=btn('この候補を採用',()=>{
      const note=[...trail.map(t=>t.note),x.note,x.nuance].filter(Boolean).join(' ');
      if(adapter.apply(snap,r.start,r.end,x.text,note)){seq++;current=null;result.replaceChildren();message('書き換えました。必要に応じて元に戻せます。');
       const next=adapter.snapshot(),range={start:r.start,end:r.start+x.text.length,text:x.text};
       result.append(btn('今の表現からさらに書き換える',()=>{if(adapter.snapshot().value!==next.value){fresh();return;}render({snap:next,r:range,text:x.text,trail:[]});}));
      }else{current=null;result.replaceChildren();message('英文が変わったため、もう一度選択して候補を作ってください。');}
     });use.classList.add('wn-rewrite-apply');
     actions.append(use,btn('さらに言い換える',()=>render({...state,text:x.text,trail:[...trail,{text,note:x.note+' '+(x.nuance||'')}]})));c.append(actions);
    }
    out.slice(0,5).forEach(renderCandidate);
    if(out.length>5){const more=btn('他の候補も見る（'+(out.length-5)+'件）',()=>{more.remove();out.slice(5).forEach(renderCandidate);});result.append(more);}
    // Contextual dictionary alternatives for a selected whole word. Do not blindly substitute inside a sentence.
    if(/^[A-Za-z][A-Za-z'-]*$/.test(text.trim())){
     const word=text.trim(),lead=text.match(/^\s*/)[0],tail=text.match(/\s*$/)[0];
     const context=state.snap.value.slice(Math.max(0,r.start-180),Math.min(state.snap.value.length,r.end+180));
     const senses=A.contextual(word,context),used=new Set([word.toLowerCase(),...out.map(x=>x.text.trim().toLowerCase())]);
     for(const sense of senses.slice(0,3))for(const alternative of sense.alternatives.slice(0,3)){
      if(used.has(alternative.toLowerCase()))continue;used.add(alternative.toLowerCase());renderCandidate({text:lead+casing(word,alternative)+tail,label:sense.meaning,mode:'文脈語彙',note:'意味：'+sense.meaning+'。用例：'+sense.example,nuance:'品詞・語義・語形が元の文に合う場合に使えます。'});
     }
     if(!used.size||used.size<=1){
      message('辞書から語義別の候補を検索しています…');
      try{const data=await L.lookup(word);if(id!==seq||!details.isConnected)return;
       if(data.word===word.toLowerCase())for(const [pos,meaning,syn] of data.senses.slice(0,4))for(const alternative of syn.slice(0,2)){
        if(used.has(alternative.toLowerCase()))continue;used.add(alternative.toLowerCase());renderCandidate({text:lead+casing(word,alternative)+tail,label:names[pos]||pos,mode:'辞書の類義語',note:'語義（英語）：'+meaning,nuance:'この語義で使う場合の候補です。日本語の詳しいニュアンスは未登録なので、意味と文法を確認してください。'});
       }
      }catch(e){}
     }
    }
    if(id!==seq)return;
    if(!result.querySelector('.wn-rewrite-card'))message('この範囲について、意味を保てる書き換え候補は見つかりませんでした。一部の語句を選ぶか、別の書き換え種類を試してください。');
    else message('意味・ニュアンスを比較して選択してください。書き換えは採用時のみ反映されます。');
   }
  }else{
   box.append(el('p','米語・英国英語の辞書で確認します。固有名詞や専門語は誤検出することがあります。'),btn('スペルを確認',async()=>{
    const id=++seq,snap=adapter.snapshot(),range=snap.start<snap.end?{start:snap.start,end:snap.end}:{start:0,end:snap.value.length};result.replaceChildren();
    const tokens=A.tokens(snap.value.slice(range.start,range.end)).filter(t=>/^[a-z]{3,35}$/i.test(t.raw));
    if(!tokens.length){message('先に英文を書いてください。');return;}
    message('スペル辞書を読み込み中…');
    try{const list=await L.spell(tokens.map(t=>t.raw));if(id!==seq)return;
     for(const x of list){const t=tokens.find(t=>t.raw===x.word);if(!t)continue;const c=card(x.word,'スペル候補');chips(c,x.candidates,snap,{start:range.start+t.start,end:range.start+t.end,text:t.raw});}
     message(list.length?list.length+' 種類の候補（最大10種類）':'確認範囲でスペル候補は見つかりませんでした。');
    }catch(e){if(id===seq)message('スペル辞書を読み込めません。少し待って再試行してください。');}
   }));
  }
 }
 if(W){
  const custom=el('details',null,'wn-custom-advice');custom.append(el('summary','自分のアドバイスを登録'));
  const explanation=el('p','英文に含まれる語句を登録すると、入力中に助言を表示します。この端末のみに保存されます。');
  const form=el('form',null,'wn-custom-advice-form'),source=el('input'),replacement=el('input'),note=el('textarea');
  source.placeholder='反応する英語（例：I think that）';source.required=true;source.maxLength=120;source.setAttribute('aria-label','反応する英語');
  replacement.placeholder='書き換え候補（任意）';replacement.maxLength=160;replacement.setAttribute('aria-label','書き換え候補');
  note.placeholder='表示するアドバイス（日本語でも可）';note.required=true;note.maxLength=300;note.rows=2;note.setAttribute('aria-label','表示するアドバイス');
  const save=btn('登録',()=>{});save.type='submit';form.append(source,replacement,note,save);
  const msg=el('small');msg.setAttribute('role','status');const list=el('div',null,'wn-custom-advice-list');
  function show(){list.replaceChildren();W.custom().forEach((r,i)=>{const item=el('div');item.append(el('strong',r.source+(r.replacement?' → '+r.replacement:'')),el('p',r.note),btn('削除',()=>{if(W.saveCustom(W.custom().filter((_,j)=>j!==i))){show();msg.textContent='削除しました。';}else msg.textContent='保存できませんでした。';}));list.append(item);});}
  form.addEventListener('submit',e=>{e.preventDefault();const a=source.value.trim(),b=replacement.value.trim(),n=note.value.trim();if(!/[A-Za-z]/.test(a)||!n||a===b){msg.textContent='英語の語句とアドバイスを入力してください。';return;}const current=W.custom();if(current.length>=50){msg.textContent='登録できるのは50件までです。';return;}if(W.saveCustom([...current,{source:a,replacement:b,note:n}])){form.reset();show();msg.textContent='登録しました。入力中に自動で表示します。';}else msg.textContent='保存できませんでした。';});
  custom.append(explanation,form,msg,list);details.append(custom);custom.addEventListener('toggle',()=>{if(custom.open)show();});
 }
 details.openRewrite=()=>{details.open=true;if(mode!=='書き換え'||!rewriteGenerate)switchTo('書き換え');rewriteGenerate?.();details.scrollIntoView({block:'nearest',behavior:'smooth'});};
 details.addEventListener('toggle',()=>{if(details.open&&!tabs.childNodes.length)switchTo(mode);});return details;
}
function renderTips(host,value,options={}){
 const tips=options.enabled===false?[]:W?.tips(value,options)||[];
 const signature=JSON.stringify(tips);if(host.dataset.signature===signature)return tips;host.dataset.signature=signature;
 host.replaceChildren();host.hidden=!tips.length;if(!tips.length)return tips;
 host.append(el('strong','今の文章へのアドバイス','wn-advice-heading'));
 for(const t of tips){const c=el('div',null,'wn-advice-card');c.append(el('strong',t.title),el('p',t.note));if(t.example)c.append(el('small',t.example));host.append(c);}
 return tips;
}
root.PicScribeAdvancedUI={mount,renderTips};
})(window);
