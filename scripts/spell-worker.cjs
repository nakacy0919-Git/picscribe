'use strict';
const nspell=require('nspell');
let loading;
const load=()=>loading||(loading=Promise.all(['index.aff','index.dic'].map(f=>fetch('./'+f).then(r=>{if(!r.ok)throw Error('dictionary missing');return r.text();}))).then(([aff,dic])=>nspell(aff,dic)).catch(e=>{loading=null;throw e;}));
self.onmessage=async e=>{
 const {id,words}=e.data||{};
 try{
  const spell=await load(),items=[];
  for(const word of [...new Set(Array.isArray(words)?words:[])].slice(0,250)){
   if(typeof word!=='string'||!/^[a-z]{3,35}$/i.test(word))continue;
   if(spell.correct(word)||spell.correct(word.toLowerCase()))continue;
   const candidates=spell.suggest(word).filter(w=>/^[a-z][a-z '-]{1,50}$/i.test(w)).slice(0,3);
   if(candidates.length)items.push({word,candidates});
   if(items.length>=10)break;
  }
  self.postMessage({id,items});
 }catch(e){self.postMessage({id,error:'辞書の読み込みに失敗しました。'});}
};
