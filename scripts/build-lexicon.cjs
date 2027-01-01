/* Build the original PicScribe web workspace plus licensed, static lexical packs.
 * WordNet 3.1: Princeton University, via wordnet-db; preserve license below.
 * No learner text, external API keys or database service required.
 */
const fs=require('node:fs'), path=require('node:path'), esbuild=require('esbuild');
const root=path.resolve(__dirname,'..'), out=path.join(root,'public'), target=path.join(out,'lexicon','v1');
const json=(file,x)=>fs.writeFileSync(file,JSON.stringify(x));
const wordnet=require('wordnet-db');
const kinds=['noun','verb','adj','adv'];
const norm=w=>w.replace(/\([ap]\)$/,'').replace(/_/g,' ').toLowerCase();
const prefix=w=>/^[a-z]{2}/.test(w)?w.slice(0,2):/^[a-z]/.test(w)?w[0]:'other';
const code=p=>p==='s'?'a':p;
const synsets=new Map(), byLemma=new Map(), masks=Object.create(null);
const dataDir=wordnet.path;
let wnLicense='';
for(const kind of kinds){
 const source=fs.readFileSync(path.join(dataDir,'data.'+kind),'utf8');
 if(!wnLicense)wnLicense=source.split(/\r?\n/).slice(0,29).map(x=>x.replace(/^\s*\d+\s?/, '').trimEnd()).join('\n');
 for(const line of source.split(/\r?\n/)){
  if(!/^\d{8} /.test(line))continue;
  const sep=line.indexOf('|');if(sep<0)continue;
  const f=line.slice(0,sep).trim().split(/\s+/),id=code(f[2])+f[0],pos=code(f[2]),n=parseInt(f[3],16);
  const words=Array.from({length:n},(_,i)=>norm(f[4+i*2]));
  const ptrStart=4+n*2, ptrCount=Number(f[ptrStart]),ant=[];
  for(let i=0;i<ptrCount;i++){const idx=ptrStart+1+i*4;if(f[idx]==='!')ant.push([code(f[idx+2])+f[idx+1],parseInt(f[idx+3].slice(0,2),16),parseInt(f[idx+3].slice(2,4),16)]);}
  const gloss=line.slice(sep+1).trim();
  synsets.set(id,{pos,words,gloss,ant});
 }
}
const posCodes={n:1,v:2,a:4,r:8};
for(const kind of kinds){
 for(const line of fs.readFileSync(path.join(dataDir,'index.'+kind),'utf8').split(/\r?\n/)){
  if(!line||/^\s/.test(line))continue;
  const a=line.trim().split(/\s+/),lemma=norm(a[0]),pos=code(a[1]),count=Number(a[2]);
  if(!lemma||!Number.isInteger(count)||!posCodes[pos])continue;
  const ids=a.slice(-count).map(x=>pos+x).filter(x=>synsets.has(x));
  if(!ids.length)continue;
  const rows=byLemma.get(lemma)||[];
  for(const id of ids){const s=synsets.get(id),ants=[];
   for(const [other,src,dst] of s.ant){if(src&&s.words[src-1]!==lemma)continue;const related=synsets.get(other);if(related)ants.push(...(dst?[related.words[dst-1]]:related.words));}
   rows.push([s.pos,s.gloss,[...new Set(s.words.filter(w=>w!==lemma))],[...new Set(ants.filter(Boolean))]]);
  }
  byLemma.set(lemma,rows);masks[lemma]=(masks[lemma]||0)|posCodes[pos];
 }
}
if(synsets.size<110000||byLemma.size<140000)throw Error('Incomplete WordNet dataset: '+synsets.size+' / '+byLemma.size);
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(target,{recursive:true});
for(const name of ['index.html','css','js','images','fonts','data']){
 const p=path.join(root,name);if(fs.existsSync(p))fs.cpSync(p,path.join(out,name),{recursive:true,filter:src=>!src.endsWith('jmdict_light.json')});
}
const shards=new Map();
for(const [word,senses] of byLemma){const k=prefix(word);if(!shards.has(k))shards.set(k,Object.create(null));shards.get(k)[word]=senses;}
for(const [k,v] of shards)json(path.join(target,k+'.json'),v);
json(path.join(target,'pos-index.json'),masks);
const dictionaryPath=path.dirname(require.resolve('dictionary-en'));
for(const file of ['index.aff','index.dic'])fs.copyFileSync(path.join(dictionaryPath,file),path.join(target,file));
const britishPath=path.dirname(require.resolve('dictionary-en-gb'));
for(const ext of ['aff','dic'])fs.copyFileSync(path.join(britishPath,'index.'+ext),path.join(target,'gb.'+ext));
fs.copyFileSync(path.join(britishPath,'license'),path.join(target,'SPELLING-GB-LICENSE.txt'));
fs.writeFileSync(path.join(target,'WORDNET-LICENSE.txt'),wnLicense+'\n\nReference: Princeton University, WordNet 3.1, https://wordnet.princeton.edu/\n');
fs.copyFileSync(path.join(dictionaryPath,'license'),path.join(target,'SPELLING-LICENSE.txt'));
const nspellPath=path.dirname(require.resolve('nspell/package.json'));
const licenses=['nspell','is-buffer','wordnet-db'].map(pkg=>{
 const dir=path.dirname(require.resolve(pkg+'/package.json'));
 const file=fs.readdirSync(dir).find(x=>/^licen[sc]e(?:\.md|\.txt)?$/i.test(x));return file?pkg+'\n'+fs.readFileSync(path.join(dir,file),'utf8'):'';
});
fs.writeFileSync(path.join(target,'THIRD-PARTY.txt'),licenses.join('\n\n'));
esbuild.buildSync({entryPoints:[path.join(root,'scripts/spell-worker.cjs')],bundle:true,platform:'browser',format:'iife',minify:true,outfile:path.join(target,'spell-worker.js'),legalComments:'inline'});
const manifest={version:1,wordnetVersion:'3.1',wordnetPackage:wordnet.libVersion,synsets:synsets.size,lemmas:byLemma.size,wordSensePairs:[...byLemma.values()].reduce((n,x)=>n+x.length,0),spellingEntries:Number(fs.readFileSync(path.join(target,'index.dic'),'utf8').split(/\r?\n/,1)[0]),shards:[...shards.keys()].sort(),britishSpellingEntries:Number(fs.readFileSync(path.join(target,'gb.dic'),'utf8').split(/\r?\n/,1)[0]),licenses:['WORDNET-LICENSE.txt','SPELLING-LICENSE.txt','SPELLING-GB-LICENSE.txt','THIRD-PARTY.txt']};
json(path.join(target,'manifest.json'),manifest);
console.log('PicScribe lexicon:',JSON.stringify({...manifest,shards:manifest.shards.length},null,2));
