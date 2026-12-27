(function() {
  'use strict';
  const navReview=['自分が伝えたいことが明確に書けた','理由や具体例・描写を必要に応じて加えた','提案された表現を自分の文脈に合わせた','音読して、意味の流れやリズムを確認した'];
  const navLessons=window.PicScribeNavigatorTopics.map(t=>({id:'nav-'+t.id,group:'navigator',title:t.title,prompt:t.prompt,format:t.ja+' · 自由記述（語数制限なし）',level:'Writing Navigator',topicId:t.id,parts:[],review:navReview}));
  navLessons.push({id:'nav-custom',group:'navigator',title:'Your own topic',prompt:'What would you like to write about?',format:'自分でお題を設定して自由に書く',level:'Writing Navigator',topicId:'',parts:[],review:navReview});
  const lessons=window.PicScribeLessons.concat(navLessons);
  const $=id=>document.getElementById(id);
  const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
  const btn=(text,fn,cls)=>{const b=el('button',text,cls);b.type='button';b.addEventListener('click',fn);return b;};
  const norm=s=>s.trim().replace(/\s+/g,' ');
  const words=s=>s.match(/[A-Za-z0-9]+(?:['’.-][A-Za-z0-9]+)*/g)||[];
  const stages=['learn','copy','write','review'];
  const groupLabels={photo:'写真描写',email:'英検Eメール',opinion:'英検英作文',essay:'5段落エッセイ',navigator:'Writing Navigator（自由記述）'};
  const storageKey='picscribe.writing.v1.';
  const cache=new Map();
  let lesson, draft, stage='learn', hiddenCopy=false, reviewModel=false;
  const fresh=l=>({guided:l.parts.map(()=>''),copy:l.parts.map(()=>''),free:'',mode:l.group==='navigator'?'free':'guided',checks:l.review.map(()=>false),navLevel:'A2',customTopic:''});
  function load(l){
    if(cache.has(l.id))return cache.get(l.id);
    const d=fresh(l);
    try{
      const raw=JSON.parse(localStorage.getItem(storageKey+l.id)||'null');
      if(raw&&typeof raw==='object'){
        for(const k of ['guided','copy'])d[k]=d[k].map((_,i)=>typeof raw[k]?.[i]==='string'?raw[k][i].slice(0,3000):'');
        if(typeof raw.free==='string')d.free=raw.free.slice(0,12000);
        if(raw.mode==='free')d.mode='free';
        if(['A1','A2','B1','B2','C1'].includes(raw.navLevel))d.navLevel=raw.navLevel;
        if(typeof raw.customTopic==='string')d.customTopic=raw.customTopic.slice(0,250);
        d.checks=d.checks.map((_,i)=>raw.checks?.[i]===true);
      }
    }catch(_){}
    cache.set(l.id,d);return d;
  }
  const answer=()=>draft.mode==='free'?draft.free:draft.guided.map(s=>s.trim()).filter(Boolean).join(lesson.group==='essay'||lesson.group==='opinion'?'\n\n':' ');
  function countUpdate(){
    const count=words(answer()).length; $('ws-word-count').textContent=count;$('ws-notebook-word-count').textContent=count+' words';if($('wn-editor-word-count'))$('wn-editor-word-count').textContent=count+' words';
    const meter=$('ws-writing-meter');if(meter){meter.value=Math.min(count,lesson.min);$('ws-writing-meter-label').textContent=count+' / '+lesson.min+'語';}
    $('ws-range').textContent=lesson.group==='navigator'?'自由記述':'目安 '+lesson.min+'–'+lesson.max+'語';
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
    host.append(el('small','Copeak Beat Guide · 山が高いほど強く・長めに。低い語は軽く。点線は推定。音声の採点ではありません。'));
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
    const isNav=lesson.group==='navigator';
    const headings={
      learn:['まず、型を学ぼう','それぞれの役割・キー表現・例文を理解しよう。音読してリズムも確認できます。'],
      copy:['見て、聞いて、まねて書く','モデルの一文をキーボードで再現。慣れたらモデルを隠して思い出そう。'],
      write:['自分の英語を組み立てる','例文とは違う内容を考えてみましょう。短くても、質問に合う文を目指そう。'],
      review:['書いた英文を振り返る','語数と自己チェックを確認し、声に出して改善しよう。自動採点ではありません。']
    };
    const notebook=isNav&&stage==='write';
    $('writing-studio').classList.toggle('ws-live-notebook',notebook);
    $('ws-notebook-top').hidden=!notebook;$('ws-notebook-word-count').hidden=!notebook;
    const draftPanel=$('ws-draft-panel');
    (notebook?$('ws-notebook-actions'):document.querySelector('.ws-prompt-col')).append(draftPanel);
    const box=$('ws-notebook-topic');box.replaceChildren();
    if(notebook){
      if(lesson.id==='nav-custom'){
        const label=el('label','何について書きたい？','ws-notebook-label');label.htmlFor='ws-custom-topic';
        const input=el('input');input.type='text';input.maxLength=250;input.id='ws-custom-topic';input.className='wn-custom-topic';input.value=draft.customTopic;input.placeholder='例：My Future Dream';input.setAttribute('aria-label','自分のお題');input.autocomplete='off';
        input.addEventListener('input',()=>{draft.customTopic=input.value;draft.checks.fill(false);document.querySelector('.wn-work')?.dispatchEvent(new CustomEvent('wn-topic',{detail:draft.customTopic}));});
        box.append(label,input);
      }else{
        box.append(el('span','今日のテーマ','ws-notebook-label'),el('h2',lesson.title,'ws-notebook-fixed-title'),el('p',lesson.prompt,'ws-notebook-prompt'));
      }
    }
    $('ws-stage-title').textContent=notebook?'My Notebook':headings[stage][0];$('ws-stage-desc').textContent=notebook?'下書きを書きながら、必要なヒントを選びましょう。':headings[stage][1];
    document.querySelectorAll('[data-ws-step]').forEach(b=>{if(b.dataset.wsStep===stage)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');b.classList.toggle('ws-step-done',b.dataset.wsStep==='copy'&&lesson.parts.length>0&&lesson.parts.every((p,i)=>norm(draft.copy[i])===norm(p.model))||b.dataset.wsStep==='review'&&window.PicScribeJourney.completedToday(lesson.id));});
    if(stage==='learn'){
      lesson.parts.forEach((p,i)=>{const card=partCard(p,i);showModel(card,p,i===0);main.append(card);});
    }else if(stage==='copy'){
      const modes=el('div',undefined,'ws-modes');
      const toggle=btn(hiddenCopy?'モデルを表示':'モデルを隠す',()=>{hiddenCopy=!hiddenCopy;renderStage();});modes.append(toggle);main.append(modes);
      lesson.parts.forEach((p,i)=>{
        const card=partCard(p,i,!hiddenCopy);if(!hiddenCopy)showModel(card,p,i===0);
        const progress=el('small',undefined,'ws-copy-progress'),meter=el('progress',undefined,'ws-copy-meter');meter.max=norm(p.model).length;meter.setAttribute('aria-label',p.label+' のコピー進捗');
        const update=()=>{const a=norm(draft.copy[i]),b=norm(p.model);let prefix=0;while(prefix<Math.min(a.length,b.length)&&a[prefix]===b[prefix])prefix++;progress.textContent=a===b?'一致しました！':prefix+' / '+b.length+' 文字（先頭から一致）';progress.classList.toggle('ok',a===b);meter.value=prefix;card.classList.toggle('copy-done',a===b);};
        field(card,draft.copy[i],v=>{draft.copy[i]=v;update();},p.label+' の例文を入力');
        card.append(meter,progress);update();main.append(card);
      });
    }else if(stage==='write'){
      const modes=el('div',undefined,'ws-modes');
      for(const mode of ['guided','free']){
        const b=btn(mode==='guided'?'骨組みガイド':'本番練習（ヒントなし）',()=>{if(mode===draft.mode)return;if(mode==='free'&&!draft.free)draft.free=answer();draft.mode=mode;draft.checks.fill(false);renderStage();});
        b.setAttribute('aria-pressed',String(mode===draft.mode));modes.append(b);
      }
      if(!isNav){main.append(modes);const progress=el('div',undefined,'ws-writing-progress'),label=el('span','0 / '+lesson.min+'語'),meter=el('progress');label.id='ws-writing-meter-label';meter.id='ws-writing-meter';meter.max=lesson.min;meter.value=Math.min(words(answer()).length,lesson.min);meter.setAttribute('aria-label','目安語数までの進捗');progress.append(el('span','目安まで'),meter,label);main.append(progress);}
      if(lesson.group==='email')main.append(el('div','挨拶と結びは記入済み。返信本文のみ入力してください。','ws-notice'));
      const layout=el('div',undefined,'wn-work');const editor=el('div',undefined,'wn-editor');layout.append(editor);main.append(layout);
      if(notebook){const heading=el('div',undefined,'wn-notebook-heading');const name=el('span','My Notebook');name.lang='en';const count=el('small','0 words');count.id='wn-editor-word-count';heading.append(name,count);editor.append(heading);}
      const editors=[];
      if(draft.mode==='guided')lesson.parts.forEach((p,i)=>{
        const card=partCard(p,i);
        editors.push(field(card,draft.guided[i],v=>{draft.guided[i]=v;draft.checks.fill(false);countUpdate();},p.label+' — 自分の英文を入力'));editor.append(card);
      });
      else{const input=field(editor,draft.free,v=>{draft.free=v;draft.checks.fill(false);countUpdate();},'解答を英語で書いてください',12000);input.classList.add('ws-free');if(notebook)input.classList.add('wn-lined-paper');editors.push(input);}
      window.PicScribeNavigator.mount({host:layout,editors,topicId:lesson.topicId||(lesson.group==='photo'?'picture-writing':lesson.group==='email'?'email-event':''),context:lesson.id==='nav-custom'?draft.customTopic:lesson.title+' '+lesson.prompt,title:lesson.id==='nav-custom'?draft.customTopic:lesson.title,custom:lesson.id==='nav-custom',liveDefault:notebook,level:draft.navLevel,onLevel:v=>{draft.navLevel=v;}});
    }else{
      const response=answer(),n=words(response).length;if(lesson.id==='nav-custom'&&draft.customTopic.trim())main.append(el('h3',draft.customTopic.trim(),'ws-review-topic'));
      const h=el('h3','Your answer');main.append(h,el('div',response||'まだ英文がありません。自分で書くステップに戻って入力しましょう。','ws-review-answer'));
      const notice=el('div',isNav?'書いた英文を声に出して、伝わり方を確認しましょう。':n<lesson.min?'語数が目安より少なめです。情報や理由を足せないか確認しましょう。':n>lesson.max?'語数が目安を超えています。重複を減らしてみましょう。':'語数は目安の範囲内です。内容・文法・構成は次の項目で確認しましょう。','ws-notice');
      main.append(notice);
      if(response){audioTools(main,response,true);const controls=el('div',undefined,'ws-actions');
        controls.append(btn('英文をコピー',async()=>{try{await navigator.clipboard.writeText(response);copyStatus.textContent='コピーしました。';}catch(_){copyStatus.textContent='コピーに失敗しました。英文を選択してコピーしてください。';}}),btn('テキストを保存',()=>{const url=URL.createObjectURL(new Blob([response],{type:'text/plain;charset=utf-8'}));const a=el('a');a.href=url;a.download='picscribe-'+lesson.id+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}));
        const copyStatus=el('small');copyStatus.setAttribute('role','status');controls.append(copyStatus);main.append(controls);
        const copeak=el('a','Copeakで音読教材を作る ↗');
        copeak.href='https://copeak.pic-speak-story.com/';copeak.target='_blank';copeak.rel='noopener noreferrer';
        main.append(el('p','Copeakの「Target Text（学習テキスト）」に、コピーした英文を貼り付けて練習できます。英文は自動送信されません。'),copeak);
      }
      if(response&&n>0){
        const completed=el('section',undefined,'ws-completion');const message=el('div'),heading=el('h3'),info=el('p');
        const finish=btn('作品を完成させる',()=>{
          const result=window.PicScribeJourney.record(lesson.id,n);
          if(!result.ok)return;
          completed.classList.add('is-complete');heading.textContent='✓ 作品完成！';info.textContent=result.saved?'今日の作品に記録しました。あなたの一文が、次の一歩につながります。':'作品完成！この端末には記録できませんでした。';
          finish.textContent='作品記録を更新';if(result.new)window.PicScribeJourney.celebrate();window.PicScribeJourney.render();
        },'ws-main-btn');
        const done=window.PicScribeJourney.completedToday(lesson.id);heading.textContent=done?'✓ 今日の作品を完成済み':'自分の言葉で書けた！';info.textContent=done?'さらに推敲したら作品記録を更新できます。':'自己チェックと音読を終えたら、作品を完成させましょう。';
        completed.classList.toggle('is-complete',done);if(done)finish.textContent='作品記録を更新';message.append(heading,info);completed.append(message,finish);
        // Placed after the review checklist below.
        completed.dataset.completion='true';
        main.append(completed);
      }
      const list=el('div',undefined,'ws-checklist');list.append(el('strong','Self-check'));
      lesson.review.forEach((q,i)=>{const label=el('label'),cb=el('input');cb.type='checkbox';cb.checked=draft.checks[i];cb.addEventListener('change',()=>{draft.checks[i]=cb.checked;});label.append(cb,el('span',q));list.append(label);});const completion=main.querySelector('[data-completion]');if(completion)main.insertBefore(list,completion);else main.append(list);
      if(!isNav&&!reviewModel)main.append(btn('モデル解答と比較',()=>{reviewModel=true;renderStage();}));
      else if(!isNav){main.append(btn('モデル解答を閉じる',()=>{reviewModel=false;renderStage();}));lesson.parts.forEach((p,i)=>{const card=partCard(p,i);showModel(card,p);main.append(card);});}
    }
    $('ws-prev').disabled=stage===(isNav?'write':'learn');$('ws-prev').textContent=isNav?'← 書く':'← 戻る';
    $('ws-next').textContent=isNav?(stage==='review'?'次のお題 →':'音読・振り返り →'):({learn:'まねて書く →',copy:'自分で書く →',write:'音読・振り返り →',review:'次の問題 →'}[stage]);
    $('ws-next').disabled=stage==='review'&&(lessons.indexOf(lesson)===lessons.length-1||lessons[lessons.indexOf(lesson)+1]?.group==='navigator'&&!isNav);
    countUpdate();
    if(focus){$('ws-stage-title').setAttribute('tabindex','-1');$('ws-stage-title').focus({preventScroll:true});}
  }
  function selectLesson(l){
    stopSpeech();lesson=l;draft=load(l);stage=l.group==='navigator'?'write':'learn';hiddenCopy=false;reviewModel=false;
    $('writing-studio').classList.toggle('ws-navigator',l.group==='navigator');
    document.querySelectorAll('[data-ws-step]').forEach((b,i)=>{b.hidden=l.group==='navigator'&&i<2;b.querySelector('b').textContent=String(l.group==='navigator'&&i>=2?i-1:i+1);});
    $('ws-structure-list').parentElement.hidden=l.group==='navigator';
    $('ws-lesson-select').value=l.id;$('ws-level').textContent=l.level;$('ws-title').textContent=l.title;
    const prompt=$('ws-prompt');prompt.replaceChildren();
    if(l.focus&&l.prompt.includes(l.focus)){const i=l.prompt.indexOf(l.focus);prompt.append(document.createTextNode('Hi!\n'+l.prompt.slice(0,i)),el('u',l.focus),document.createTextNode(l.prompt.slice(i+l.focus.length)));}
    else prompt.textContent=l.group==='email'?'Hi!\n'+l.prompt:l.prompt;
    $('ws-format').textContent=l.format;
    $('ws-questions').replaceChildren(...(l.questions||[]).map(q=>el('li',q)));$('ws-questions').hidden=!l.questions;
    const photo=$('ws-photo');photo.hidden=!l.image;if(l.image){photo.src=l.image;photo.alt=l.title;}else photo.removeAttribute('src');
    const art=$('ws-section-art'), trackArt={email:'academic',opinion:'academic',essay:'academic',navigator:['nav-story-adventure','nav-experience','nav-future-goals'].includes(l.id)?'story':'free-writing'};
    const illustration=trackArt[l.group];art.hidden=!!l.image||!illustration;
    if(!art.hidden)art.src='images/brand/'+illustration+'.webp';else art.removeAttribute('src');
    const source=$('ws-source');source.hidden=!l.source;if(l.source)source.href=l.source;else source.removeAttribute('href');
    $('ws-structure-list').replaceChildren(...l.parts.map(p=>el('li',p.label)));
    $('ws-save-status').textContent='';renderStage();
  }
  function openLesson(id){
    const selected=lessons.find(l=>l.id===id);if(!selected)return;
    document.getElementById('app-header').classList.add('hidden');document.getElementById('selection-screen').classList.add('hidden');document.getElementById('game-container').classList.add('hidden');
    $('writing-studio').classList.remove('hidden');selectLesson(selected);window.scrollTo(0,0);
  }
  function open(group){openLesson((lessons.find(l=>l.group===group)||lessons[0]).id);}
  for(const [group,label] of Object.entries(groupLabels)){
    const optgroup=el('optgroup');optgroup.label=label;
    for(const l of lessons.filter(x=>x.group===group)){const option=el('option',l.title+' — '+l.level);option.value=l.id;optgroup.append(option);} $('ws-lesson-select').append(optgroup);
  }
  document.querySelectorAll('[data-studio-group]').forEach(b=>b.addEventListener('click',()=>open(b.dataset.studioGroup)));
  document.querySelectorAll('[data-studio-lesson]').forEach(b=>b.addEventListener('click',()=>openLesson(b.dataset.studioLesson)));
  document.querySelectorAll('[data-navigator-tool]').forEach(b=>b.addEventListener('click',()=>{
    openLesson('nav-custom');
    const tool=Array.from(document.querySelectorAll('[data-wn-tool]')).find(t=>t.dataset.wnTool===b.dataset.navigatorTool);
    if(tool){tool.click();tool.focus({preventScroll:true});if(matchMedia('(max-width: 760px)').matches)tool.scrollIntoView({block:'nearest'});}
  }));
  window.PicScribeJourney.init(lessons,openLesson);
  $('ws-lesson-select').addEventListener('change',e=>{const l=lessons.find(x=>x.id===e.target.value);if(l){selectLesson(l);window.scrollTo(0,0);}});
  document.querySelectorAll('[data-ws-step]').forEach(b=>b.addEventListener('click',()=>{stage=b.dataset.wsStep;renderStage(true);}));
  $('ws-home-btn').addEventListener('click',()=>{stopSpeech();$('writing-studio').classList.add('hidden');showSelectionScreen();window.PicScribeJourney.render();window.scrollTo(0,0);});
  $('ws-prev').addEventListener('click',()=>{const i=stages.indexOf(stage);if(lesson.group==='navigator'){if(stage==='review'){stage='write';renderStage(true);}return;}if(i>0){stage=stages[i-1];renderStage(true);}});
  $('ws-next').addEventListener('click',()=>{const i=stages.indexOf(stage);if(i<3){stage=stages[i+1];renderStage(true);}else{const l=lessons[lessons.indexOf(lesson)+1];if(l)selectLesson(l);}window.scrollTo(0,0);});
  $('ws-save').addEventListener('click',()=>{try{localStorage.setItem(storageKey+lesson.id,JSON.stringify(draft));$('ws-save-status').textContent='この端末に保存しました。共有端末では授業後に消去してください。';}catch(_){$('ws-save-status').textContent='保存できませんでした。英文は振り返り画面からテキスト保存できます。';}});
  $('ws-clear').addEventListener('click',()=>{if(!confirm('この問題の入力と保存済み下書きを消去しますか？'))return;try{localStorage.removeItem(storageKey+lesson.id);}catch(_){$('ws-save-status').textContent='保存済みデータを消去できませんでした。';return;}draft=fresh(lesson);cache.set(lesson.id,draft);const custom=document.querySelector('.wn-custom-topic');if(custom)custom.value='';renderStage();$('ws-save-status').textContent='消去しました。';});
  window.addEventListener('pagehide',stopSpeech);
})();
