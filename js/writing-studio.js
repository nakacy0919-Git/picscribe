(function() {
  'use strict';
  const lessons=window.PicScribeLessons;
  const $=id=>document.getElementById(id);
  const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
  const btn=(text,fn,cls)=>{const b=el('button',text,cls);b.type='button';b.addEventListener('click',fn);return b;};
  const norm=s=>s.trim().replace(/\s+/g,' ');
  const words=s=>s.match(/[A-Za-z0-9]+(?:['’.-][A-Za-z0-9]+)*/g)||[];
  const stages=['learn','copy','write','review'];
  const groupLabels={photo:'写真描写',email:'英検Eメール',opinion:'英検英作文',essay:'5段落エッセイ'};
  const storageKey='picscribe.writing.v1.';
  const cache=new Map();
  let lesson, draft, stage='learn', hiddenCopy=false, reviewModel=false;
  const fresh=l=>({guided:l.parts.map(()=>''),copy:l.parts.map(()=>''),free:'',mode:'guided',checks:l.review.map(()=>false)});
  function load(l){
    if(cache.has(l.id))return cache.get(l.id);
    const d=fresh(l);
    try{
      const raw=JSON.parse(localStorage.getItem(storageKey+l.id)||'null');
      if(raw&&typeof raw==='object'){
        for(const k of ['guided','copy'])d[k]=d[k].map((_,i)=>typeof raw[k]?.[i]==='string'?raw[k][i].slice(0,3000):'');
        if(typeof raw.free==='string')d.free=raw.free.slice(0,12000);
        if(raw.mode==='free')d.mode='free';
        d.checks=d.checks.map((_,i)=>raw.checks?.[i]===true);
      }
    }catch(_){}
    cache.set(l.id,d);return d;
  }
  const answer=()=>draft.mode==='free'?draft.free:draft.guided.map(s=>s.trim()).filter(Boolean).join(lesson.group==='essay'||lesson.group==='opinion'?'\n\n':' ');
  function countUpdate(){
    const count=words(answer()).length; $('ws-word-count').textContent=count;
    $('ws-range').textContent='目安 '+lesson.min+'–'+lesson.max+'語';
    $('ws-word-count').parentElement.classList.toggle('in-range',count>=lesson.min&&count<=lesson.max);
    [...$('ws-structure-list').children].forEach((n,i)=>n.classList.toggle('filled',draft.mode==='guided'&&!!draft.guided[i].trim()));
  }
  function stopSpeech(){if('speechSynthesis' in window)window.speechSynthesis.cancel();}
  function speak(text,out){
    if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window)){out.textContent='この端末では音声読み上げを利用できません。';return;}
    const voice=speechSynthesis.getVoices().find(v=>v.localService&&/^en[-_]/i.test(v.lang));
    if(!voice){out.textContent='端末内の英語音声が見つかりません。OSの英語音声設定をご確認ください。';return;}
    stopSpeech(); const utterance=new SpeechSynthesisUtterance(text);utterance.voice=voice;utterance.lang=voice.lang;utterance.rate=.8;
    utterance.onend=()=>{out.textContent='';};utterance.onerror=()=>{out.textContent='読み上げを終了しました。';};
    out.textContent='読み上げ中…';speechSynthesis.speak(utterance);
  }
  function rhythm(text){
    const host=el('div',undefined,'ws-beat');
    const engine=window.CopeakBeat;
    if(!engine){host.textContent='Rhythm Guideを読み込めませんでした。';return host;}
    host.append(el('small','CoPeak Beat Guide · 山が高いほど強く・長めに。低い語は軽く。点線は推定。音声の採点ではありません。'));
    const line=el('div',undefined,'ws-beat-words');line.lang='en';host.append(line);
    const tokens=text.trim().split(/\s+/).filter(Boolean).slice(0,180);
    const groups=[];let start=0;
    tokens.forEach((t,i)=>{if(/[.!?]["'’”)]*$/.test(t)||i===tokens.length-1){const ws=tokens.slice(start,i+1);let focus=-1;ws.forEach((w,k)=>{if(engine.roles(ws,k)==='content')focus=k;});groups.push({start,end:i+1,words:ws,em:focus<0?[]:[focus],breaks:[]});start=i+1;}});
    const ns='http://www.w3.org/2000/svg';
    for(const row of engine.plan({words:tokens,rows:groups},{imported:true}))for(const item of row.items){
      const word=el('span',undefined,'ws-beat-word'), label=el('span');
      for(const segment of item.segments){
        const seg=el('span',undefined,'ws-seg');
        const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 100 30');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
        const path=document.createElementNS(ns,'path');path.setAttribute('d',engine.geometry(segment));path.setAttribute('fill','none');path.setAttribute('stroke','#bd5978');path.setAttribute('stroke-width','2');path.setAttribute('vector-effect','non-scaling-stroke');if(segment.estimated||!item.known)path.setAttribute('stroke-dasharray','4 3');
        svg.append(path);seg.append(svg,el('span',segment.text,segment.level?'ws-stress':''));label.append(seg);
      }
      word.append(label);line.append(word);
    }
    if(text.trim().split(/\s+/).length>180)host.append(el('small','先頭180語を表示しています。'));
    return host;
  }
  function audioTools(parent,text,initialBeat=false){
    const tools=el('div',undefined,'ws-actions'), status=el('small');status.setAttribute('role','status');
    const beat=btn('Rhythm Guide',()=>{if(box){box.remove();box=null;beat.setAttribute('aria-pressed','false');}else{box=rhythm(text);tools.after(box);beat.setAttribute('aria-pressed','true');}});
    tools.append(btn('▶ 読み上げ',()=>speak(text,status)),btn('停止',()=>{stopSpeech();status.textContent='';}),beat,status);
    parent.append(tools);let box=null;beat.setAttribute('aria-pressed','false');if(initialBeat)beat.click();
  }
  function partCard(part,i,showHint=true){
    const card=el('section',undefined,'ws-part');card.append(el('h3',String(i+1)+'. '+part.label));
    if(showHint){card.append(el('p',part.hint),el('div',part.frame,'ws-frame'));}
    return card;
  }
  function showModel(card,part,initialBeat=false){const model=el('div',part.model,'ws-model');model.lang='en';card.append(model,el('div',part.ja,'ws-translation'));audioTools(card,part.model,initialBeat);}
  function field(card,initial,onInput,placeholder,max=3000){
    const input=el('textarea');input.value=initial;input.maxLength=max;input.lang='en';input.spellcheck=true;input.placeholder=placeholder;input.setAttribute('aria-label',placeholder);input.addEventListener('input',()=>onInput(input.value));card.append(input);return input;
  }
  function renderStage(focus=false){
    stopSpeech();const main=$('ws-stage');main.replaceChildren();
    const headings={
      learn:['まず、型を学ぼう','それぞれの役割・キー表現・例文を理解しよう。音読してリズムも確認できます。'],
      copy:['見て、聞いて、まねて書く','モデルの一文をキーボードで再現。慣れたらモデルを隠して思い出そう。'],
      write:['自分の英語を組み立てる','例文とは違う内容を考えてみましょう。短くても、質問に合う文を目指そう。'],
      review:['書いた英文を振り返る','語数と自己チェックを確認し、声に出して改善しよう。自動採点ではありません。']
    };
    $('ws-stage-title').textContent=headings[stage][0];$('ws-stage-desc').textContent=headings[stage][1];
    document.querySelectorAll('[data-ws-step]').forEach(b=>{if(b.dataset.wsStep===stage)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
    if(stage==='learn'){
      lesson.parts.forEach((p,i)=>{const card=partCard(p,i);showModel(card,p,i===0);main.append(card);});
    }else if(stage==='copy'){
      const modes=el('div',undefined,'ws-modes');
      const toggle=btn(hiddenCopy?'モデルを表示':'モデルを隠す',()=>{hiddenCopy=!hiddenCopy;renderStage();});modes.append(toggle);main.append(modes);
      lesson.parts.forEach((p,i)=>{
        const card=partCard(p,i,!hiddenCopy);if(!hiddenCopy)showModel(card,p,i===0);
        const progress=el('small',undefined,'ws-copy-progress');
        const update=()=>{const a=norm(draft.copy[i]),b=norm(p.model);let prefix=0;while(prefix<Math.min(a.length,b.length)&&a[prefix]===b[prefix])prefix++;progress.textContent=a===b?'一致しました！':prefix+' / '+b.length+' 文字（先頭から一致）';progress.classList.toggle('ok',a===b);};
        field(card,draft.copy[i],v=>{draft.copy[i]=v;update();},p.label+' の例文を入力');
        card.append(progress);update();main.append(card);
      });
    }else if(stage==='write'){
      const modes=el('div',undefined,'ws-modes');
      for(const mode of ['guided','free']){
        const b=btn(mode==='guided'?'骨組みガイド':'本番練習（ヒントなし）',()=>{if(mode===draft.mode)return;if(mode==='free'&&!draft.free)draft.free=answer();draft.mode=mode;draft.checks.fill(false);renderStage();});
        b.setAttribute('aria-pressed',String(mode===draft.mode));modes.append(b);
      }
      main.append(modes);
      if(lesson.group==='email')main.append(el('div','挨拶と結びは記入済み。返信本文のみ入力してください。','ws-notice'));
      if(draft.mode==='guided')lesson.parts.forEach((p,i)=>{
        const card=partCard(p,i);
        field(card,draft.guided[i],v=>{draft.guided[i]=v;draft.checks.fill(false);countUpdate();},p.label+' — 自分の英文を入力');main.append(card);
      });
      else{const input=field(main,draft.free,v=>{draft.free=v;draft.checks.fill(false);countUpdate();},'解答を英語で書いてください',12000);input.classList.add('ws-free');}
    }else{
      const response=answer(),n=words(response).length;
      const h=el('h3','Your answer');main.append(h,el('div',response||'まだ英文がありません。自分で書くステップに戻って入力しましょう。','ws-review-answer'));
      const notice=el('div',n<lesson.min?'語数が目安より少なめです。情報や理由を足せないか確認しましょう。':n>lesson.max?'語数が目安を超えています。重複を減らしてみましょう。':'語数は目安の範囲内です。内容・文法・構成は次の項目で確認しましょう。','ws-notice');
      main.append(notice);
      if(response){audioTools(main,response,true);const controls=el('div',undefined,'ws-actions');
        controls.append(btn('英文をコピー',async()=>{try{await navigator.clipboard.writeText(response);copyStatus.textContent='コピーしました。';}catch(_){copyStatus.textContent='コピーに失敗しました。英文を選択してコピーしてください。';}}),btn('テキストを保存',()=>{const url=URL.createObjectURL(new Blob([response],{type:'text/plain;charset=utf-8'}));const a=el('a');a.href=url;a.download='picscribe-'+lesson.id+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}));
        const copyStatus=el('small');copyStatus.setAttribute('role','status');controls.append(copyStatus);main.append(controls);
        const copeak=el('a','CoPeakで音読教材を作る ↗');
        copeak.href='https://copeak.pic-speak-story.com/';copeak.target='_blank';copeak.rel='noopener noreferrer';
        main.append(el('p','CoPeakの「Target Text（学習テキスト）」に、コピーした英文を貼り付けて練習できます。英文は自動送信されません。'),copeak);
      }
      const list=el('div',undefined,'ws-checklist');list.append(el('strong','Self-check'));
      lesson.review.forEach((q,i)=>{const label=el('label'),cb=el('input');cb.type='checkbox';cb.checked=draft.checks[i];cb.addEventListener('change',()=>{draft.checks[i]=cb.checked;});label.append(cb,el('span',q));list.append(label);});main.append(list);
      if(!reviewModel)main.append(btn('モデル解答と比較',()=>{reviewModel=true;renderStage();}));
      else{main.append(btn('モデル解答を閉じる',()=>{reviewModel=false;renderStage();}));lesson.parts.forEach((p,i)=>{const card=partCard(p,i);showModel(card,p);main.append(card);});}
    }
    $('ws-prev').disabled=stage==='learn';$('ws-next').textContent=stage==='review'?'次の問題 →':'次へ →';
    $('ws-next').disabled=stage==='review'&&lessons.indexOf(lesson)===lessons.length-1;
    countUpdate();
    if(focus){$('ws-stage-title').setAttribute('tabindex','-1');$('ws-stage-title').focus({preventScroll:true});}
  }
  function selectLesson(l){
    stopSpeech();lesson=l;draft=load(l);stage='learn';hiddenCopy=false;reviewModel=false;
    $('ws-lesson-select').value=l.id;$('ws-level').textContent=l.level;$('ws-title').textContent=l.title;
    const prompt=$('ws-prompt');prompt.replaceChildren();
    if(l.focus&&l.prompt.includes(l.focus)){const i=l.prompt.indexOf(l.focus);prompt.append(document.createTextNode('Hi!\n'+l.prompt.slice(0,i)),el('u',l.focus),document.createTextNode(l.prompt.slice(i+l.focus.length)));}
    else prompt.textContent=l.group==='email'?'Hi!\n'+l.prompt:l.prompt;
    $('ws-format').textContent=l.format;
    $('ws-questions').replaceChildren(...(l.questions||[]).map(q=>el('li',q)));$('ws-questions').hidden=!l.questions;
    const photo=$('ws-photo');photo.hidden=!l.image;if(l.image){photo.src=l.image;photo.alt=l.title;}else photo.removeAttribute('src');
    const source=$('ws-source');source.hidden=!l.source;if(l.source)source.href=l.source;else source.removeAttribute('href');
    $('ws-structure-list').replaceChildren(...l.parts.map(p=>el('li',p.label)));
    $('ws-save-status').textContent='';renderStage();
  }
  function open(group){
    document.getElementById('app-header').classList.add('hidden');document.getElementById('selection-screen').classList.add('hidden');document.getElementById('game-container').classList.add('hidden');
    $('writing-studio').classList.remove('hidden');selectLesson(lessons.find(l=>l.group===group)||lessons[0]);window.scrollTo(0,0);
  }
  for(const [group,label] of Object.entries(groupLabels)){
    const optgroup=el('optgroup');optgroup.label=label;
    for(const l of lessons.filter(x=>x.group===group)){const option=el('option',l.title+' — '+l.level);option.value=l.id;optgroup.append(option);} $('ws-lesson-select').append(optgroup);
  }
  document.querySelectorAll('[data-studio-group]').forEach(b=>b.addEventListener('click',()=>open(b.dataset.studioGroup)));
  $('ws-lesson-select').addEventListener('change',e=>{const l=lessons.find(x=>x.id===e.target.value);if(l){selectLesson(l);window.scrollTo(0,0);}});
  document.querySelectorAll('[data-ws-step]').forEach(b=>b.addEventListener('click',()=>{stage=b.dataset.wsStep;renderStage(true);}));
  $('ws-home-btn').addEventListener('click',()=>{stopSpeech();$('writing-studio').classList.add('hidden');showSelectionScreen();window.scrollTo(0,0);});
  $('ws-prev').addEventListener('click',()=>{const i=stages.indexOf(stage);if(i>0){stage=stages[i-1];renderStage(true);}});
  $('ws-next').addEventListener('click',()=>{const i=stages.indexOf(stage);if(i<3){stage=stages[i+1];renderStage(true);}else{const l=lessons[lessons.indexOf(lesson)+1];if(l)selectLesson(l);}window.scrollTo(0,0);});
  $('ws-save').addEventListener('click',()=>{try{localStorage.setItem(storageKey+lesson.id,JSON.stringify(draft));$('ws-save-status').textContent='この端末に保存しました。共有端末では授業後に消去してください。';}catch(_){$('ws-save-status').textContent='保存できませんでした。英文は振り返り画面からテキスト保存できます。';}});
  $('ws-clear').addEventListener('click',()=>{if(!confirm('この問題の入力と保存済み下書きを消去しますか？'))return;try{localStorage.removeItem(storageKey+lesson.id);}catch(_){$('ws-save-status').textContent='保存済みデータを消去できませんでした。';return;}draft=fresh(lesson);cache.set(lesson.id,draft);renderStage();$('ws-save-status').textContent='消去しました。';});
  window.addEventListener('pagehide',stopSpeech);
})();
