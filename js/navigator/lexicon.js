/* Same-origin static WordNet shards and an on-demand spelling worker. */
(function(root){
'use strict';
const directory=new URL('lexicon/v1/',document.baseURI);
const norm=w=>String(w||'').normalize('NFKC').toLowerCase().trim().replace(/_/g,' ');
const prefix=w=>/^[a-z]{2}/.test(w)?w.slice(0,2):/^[a-z]/.test(w)?w[0]:'other';
const get=async f=>{const r=await fetch(new URL(f,directory));if(!r.ok)throw Error('辞書データを読み込めません');return r.json();};
let manifestPromise,posPromise,worker,serial=0;
const cache=new Map(),pending=new Map();
const manifest=()=>manifestPromise||(manifestPromise=get('manifest.json').catch(e=>{manifestPromise=null;throw e;}));
const pos=()=>posPromise||(posPromise=get('pos-index.json').catch(e=>{posPromise=null;throw e;}));
async function shard(p){
 const m=await manifest();if(!m.shards.includes(p))return {};
 if(cache.has(p)){const v=cache.get(p);cache.delete(p);cache.set(p,v);return v;}
 const v=get(p+'.json').catch(e=>{cache.delete(p);throw e;});cache.set(p,v);
 while(cache.size>8)cache.delete(cache.keys().next().value);return v;
}
async function lookup(input){
 const w=norm(input);if(!/^[a-z][a-z '-]{0,79}$/.test(w))return {word:w,senses:[]};
 const forms=[w];
 for(const v of root.PicScribeProofData?.verbs||[])if(v.includes(w)&&v[0]!==w)forms.push(v[0]);
 for(const [sing,pl] of root.PicScribeAdvancedData?.nouns||[])if(pl===w)forms.push(sing);
 for(const v of [...new Set(forms)]){
  const data=await shard(prefix(v));if(Object.hasOwn(data,v))return {word:v,senses:data[v]};
 }
 return {word:w,senses:[]};
}
function spell(words){
 if(!worker){
  worker=new Worker(new URL('spell-worker.js',directory));
  worker.onmessage=({data})=>{const p=pending.get(data.id);if(!p)return;pending.delete(data.id);clearTimeout(p.timer);data.error?p.reject(Error(data.error)):p.resolve(data.items);};
  worker.onerror=()=>{for(const p of pending.values()){clearTimeout(p.timer);p.reject(Error('スペル辞書を起動できません'));}pending.clear();worker.terminate();worker=null;};
 }
 return new Promise((resolve,reject)=>{const id=++serial;const timer=setTimeout(()=>{pending.delete(id);reject(Error('スペル辞書の処理がタイムアウトしました'));},30000);pending.set(id,{resolve,reject,timer});worker.postMessage({id,words});});
}
root.PicScribeLexicon={manifest,pos,lookup,spell,license:f=>new URL(f,directory).href};
})(window);
