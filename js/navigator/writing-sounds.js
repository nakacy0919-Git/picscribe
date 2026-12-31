/* PicScribe's optional, local UI sound cues. No speech or background music.
   Audio is unlocked only by user interaction and does not send writing data. */
(function(root){
'use strict';
const DEFAULTS=Object.freeze({enabled:true,typing:true,correction:true,advice:true,accept:true,volume:35});
const KEY='picscribe-writing-sounds-v1',types=['type','correction','advice','accept'];
const groups={type:'typing',correction:'correction',advice:'advice',accept:'accept'};
function normalize(value={}){
 value=value&&typeof value==='object'?value:{};
 const prefs={...DEFAULTS};for(const k of Object.keys(DEFAULTS))if(k!=='volume'&&typeof value[k]==='boolean')prefs[k]=value[k];
 if(typeof value.volume==='number'&&Number.isFinite(value.volume))prefs.volume=Math.max(0,Math.min(100,Math.round(value.volume)));
 return prefs;
}
const issueIdentity=x=>JSON.stringify([x?.id||x?.category||'issue',String(x?.original||'').toLowerCase(),String(x?.replacement||'').toLowerCase()]);
const tipIdentity=x=>JSON.stringify(['tip',x?.id||x?.title||'tip']);
function createTracker(){
 let initialized=false,armedUntil=-Infinity,suppressUntil=-Infinity,active=new Map(),recent=new Map();
 function observe(issues=[],tips=[],now=0,{allow=true,correction=true,advice=true}={}){
  const next=new Map(),fresh=[];
  const register=(key,kind)=>{const old=next.get(key);next.set(key,{kind,count:(old?.count||0)+1});};
  for(const x of issues)register(issueIdentity(x),x.confidence==='advice'?'advice':'correction');
  for(const x of tips)register(tipIdentity(x),'advice');
  for(const [key,v] of next){
   if(initialized&&v.count>(active.get(key)?.count||0)&&now-(recent.get(key)??-Infinity)>=20000)fresh.push({key,kind:v.kind});
   // Track even when muted or not visible; reopening a panel must not replay old alerts.
   if(v.count>(active.get(key)?.count||0))recent.set(key,now);
  }
  active=next;initialized=true;
  for(const [k,t] of recent)if(now-t>120000&&!next.has(k))recent.delete(k);
  if(recent.size>350)for(const k of recent.keys()){if(!next.has(k)){recent.delete(k);if(recent.size<=350)break;}}
  if(!allow||now>armedUntil||now<suppressUntil)return null;
  return correction&&fresh.some(v=>v.kind==='correction')?'correction':advice&&fresh.some(v=>v.kind==='advice')?'advice':null;
 }
 return {
  observe,input(now){armedUntil=now+15000;},accepted(now){suppressUntil=now+1100;},
  reset(){initialized=false;armedUntil=-Infinity;suppressUntil=-Infinity;active=new Map();recent=new Map();}
 };
}
if(typeof module!=='undefined')module.exports={normalize,createTracker,DEFAULTS,issueIdentity,tipIdentity};
if(!root.document)return;
const doc=root.document,trackers=new WeakMap(),settingsControls=new Set();
let settings=readSettings(),ctx=null,master=null,loading=null,buffers={},typingVoice=null,notificationVoice=null,lastType=-Infinity,lastNotice=-Infinity,noticeUntil=-Infinity,nextId=0;
function readSettings(){try{return normalize(JSON.parse(root.localStorage.getItem(KEY)||'{}'));}catch(_){return normalize();}}
const now=()=>root.performance.now();
const available=()=>!!(root.AudioContext||root.webkitAudioContext);
const volume=()=>settings.enabled?settings.volume/100:0;
function updateGain(){if(!master||!ctx)return;try{master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setValueAtTime(volume(),ctx.currentTime);}catch(_){}}
function stopVoice(v){try{v?.stop();}catch(_){}}
function applySettings(next){
 settings=normalize({...settings,...next});try{root.localStorage.setItem(KEY,JSON.stringify(settings));}catch(_){}
 updateGain();if(!settings.enabled||!settings.volume){stopVoice(typingVoice);stopVoice(notificationVoice);typingVoice=null;notificationVoice=null;}
 for(const update of settingsControls){if(!update.panel.isConnected){settingsControls.delete(update);continue;}update.sync();}
}
function prime(force=false){
 if((!settings.enabled&&!force)||!available())return Promise.resolve(false);
 try{
  if(!ctx){const Audio=root.AudioContext||root.webkitAudioContext;ctx=new Audio();master=ctx.createGain();master.connect(ctx.destination);updateGain();}
  if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{});
  if(!loading){
   loading=Promise.all(types.map(async kind=>{
    try{const res=await root.fetch(new URL('data/sounds/'+kind+'.wav',doc.baseURI),{cache:'force-cache'});if(!res.ok)return;const data=await res.arrayBuffer();buffers[kind]=await ctx.decodeAudioData(data);}
    catch(_){}
   })).then(()=>types.some(k=>!!buffers[k]));
  }
  return loading;
 }catch(_){return Promise.resolve(false);}
}
function canPlay(kind){return available()&&settings.enabled&&settings.volume>0&&!!settings[groups[kind]]&&!doc.hidden&&!doc.querySelector('.wn-ask-mic[aria-pressed="true"]');}
function play(kind,{preview=false}={}){
 if(!types.includes(kind)||!settings.enabled||!settings.volume||!available()||doc.hidden)return false;
 if(!preview&&!canPlay(kind))return false;
 if(!ctx||ctx.state!=='running'||!buffers[kind])return false;
 const t=now(),isType=kind==='type';
 if(!preview){
  if(isType&&(t<noticeUntil||t-lastType<100||typingVoice))return false;
  if(!isType&&kind!=='accept'&&t-lastNotice<2000)return false;
 }
 try{
  if(!isType){stopVoice(typingVoice);typingVoice=null;stopVoice(notificationVoice);notificationVoice=null;}
  else if(preview){stopVoice(typingVoice);typingVoice=null;}
  const source=ctx.createBufferSource(),gain=ctx.createGain();
  source.buffer=buffers[kind];gain.gain.value=isType ? .56 : kind==='correction' ? .84 : kind==='advice' ? .86 : .93;
  source.connect(gain);gain.connect(master);
  if(isType){lastType=t;typingVoice=source;}else{lastNotice=t;noticeUntil=t+380;notificationVoice=source;}
  source.onended=()=>{if(typingVoice===source)typingVoice=null;if(notificationVoice===source)notificationVoice=null;try{source.disconnect();gain.disconnect();}catch(_){}};
  source.start();return true;
 }catch(_){return false;}
}
async function preview(kind){
 if(!settings.enabled||!settings.volume)return false;
 await prime(true);return play(kind,{preview:true});
}
function visible(editor){return editor?.isConnected&&editor.getClientRects().length>0&&!doc.hidden;}
function track(editor){
 if(!editor||trackers.has(editor))return;
 const tracker=createTracker();trackers.set(editor,tracker);
 editor.addEventListener('input',e=>{
  if(!e.isTrusted||e.isComposing)return;
  tracker.input(now());
  if(visible(editor)&&(!e.inputType||e.inputType.startsWith('insert')||e.inputType==='deleteContentBackward'))play('type');
 });
 editor.addEventListener('compositionend',e=>{if(e.isTrusted){tracker.input(now());if(visible(editor))play('type');}});
}
function observe(editor,issues,tips,{enabled=true}={}){
 const tracker=trackers.get(editor);if(!tracker)return;
 const kind=tracker.observe(issues,tips,now(),{allow:enabled&&visible(editor),correction:settings.correction,advice:settings.advice});
 if(kind)play(kind);
}
function accepted(editor){trackers.get(editor)?.accepted(now());if(visible(editor))play('accept');}
function reset(editor){trackers.get(editor)?.reset();}
function create(tag,txt,cls){const e=doc.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e;}
function btn(label,fn,cls){const b=create('button',label,cls);b.type='button';b.addEventListener('click',fn);return b;}
function mountSettings(header){
 if(!header)return;
 for(const update of settingsControls)if(!update.panel.isConnected)settingsControls.delete(update);
 const controls=create('div',undefined,'wn-sound-controls');
 const live=header.querySelector('.wn-live-switch,.picture-live');if(live)controls.append(live);header.append(controls);
 const panel=create('section',undefined,'wn-sound-settings');panel.id='wn-sound-settings-'+(++nextId);panel.hidden=true;
 panel.setAttribute('aria-label','効果音設定');
 const toggle=btn('',()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)sync();},'wn-sound-toggle');
 toggle.setAttribute('aria-controls',panel.id);toggle.setAttribute('aria-expanded','false');controls.prepend(toggle);header.after(panel);
 const top=create('div',undefined,'wn-sound-settings-head');top.append(create('strong','効果音設定'),btn('閉じる',()=>{panel.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.focus();},'wn-sound-close'));panel.append(top);
 const inputs={};
 const check=(k,label)=>{const l=create('label',undefined,'wn-sound-option'),input=create('input');input.type='checkbox';input.addEventListener('change',()=>{applySettings({[k]:input.checked});if(input.checked)prime();});inputs[k]=input;l.append(input,create('span',label));return l;};
 panel.append(check('enabled','効果音を有効にする'));
 const volumeRow=create('label',undefined,'wn-sound-volume'),valueLabel=create('span',''),range=create('input');range.type='range';range.min='0';range.max='100';range.step='5';
 range.addEventListener('input',()=>applySettings({volume:Number(range.value)}));range.addEventListener('change',()=>{prime();});
 volumeRow.append(create('span','音量'),range,valueLabel);panel.append(volumeRow);
 const options=create('div',undefined,'wn-sound-options');
 options.append(check('typing','入力音'),check('correction','修正候補'),check('advice','アドバイス'),check('accept','候補を採用'));panel.append(options);
 const presets=create('div',undefined,'wn-sound-presets');
 presets.append(btn('すべて',()=>{applySettings({enabled:true,typing:true,correction:true,advice:true,accept:true});prime();}),btn('通知のみ',()=>{applySettings({enabled:true,typing:false,correction:true,advice:true,accept:false});prime();}),btn('消音',()=>applySettings({enabled:false})));panel.append(presets);
 const samples=create('div',undefined,'wn-sound-samples'),sampleButtons=[];
 for(const [kind,label] of [['type','入力音'],['correction','修正音'],['advice','提案音'],['accept','採用音']]){
  const b=btn(label,async()=>{status.textContent='';if(!await preview(kind))status.textContent='効果音を再生できませんでした。端末の音量もご確認ください。';});sampleButtons.push(b);samples.append(b);
 }
 panel.append(create('small','試聴'),samples);
 const status=create('small','');status.setAttribute('role','status');panel.append(status);
 panel.append(create('small','設定はこの端末に保存されます。','wn-sound-note'));
 function sync(){
  const enabled=settings.enabled&&settings.volume>0;
  toggle.textContent=enabled?'音 ON':'音 OFF';toggle.title='効果音設定';toggle.setAttribute('aria-label',enabled?'効果音設定（オン）':'効果音設定（オフ）');toggle.dataset.on=String(enabled);
  for(const k in inputs){inputs[k].checked=settings[k];inputs[k].disabled=k!=='enabled'&&!settings.enabled;}
  range.value=String(settings.volume);range.disabled=!settings.enabled;valueLabel.textContent=settings.volume+'%';
  for(const b of sampleButtons)b.disabled=!enabled||!available();
  if(!available())status.textContent='このブラウザは効果音の再生に対応していません。';
 }
 settingsControls.add({panel,sync});sync();
 // The audio settings panel is non-modal and keeps the writing area interactive.
 panel.addEventListener('keydown',e=>{if(e.key==='Escape'){panel.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.focus();}});
 return panel;
}
root.addEventListener('pointerdown',()=>{prime();},{capture:true,passive:true});
root.addEventListener('keydown',()=>{prime();},{capture:true,passive:true});
root.addEventListener('touchend',()=>{prime();},{capture:true,passive:true});
root.addEventListener('storage',e=>{if(e.key===KEY){settings=readSettings();updateGain();if(!settings.enabled){stopVoice(typingVoice);stopVoice(notificationVoice);typingVoice=null;notificationVoice=null;}for(const item of settingsControls)item.sync();}});
root.PicScribeSounds={track,observe,accepted,reset,mountSettings,settings:()=>({...settings})};
})(globalThis);
