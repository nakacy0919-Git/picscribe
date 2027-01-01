/* PicScribe Proof: local, bounded, token-indexed checks. No network, no user-data logging. */
(function(root){
'use strict';
const D=root.PicScribeProofData||(typeof require==='function'&&require('./proof-data.js'));
if(!D) return;
const advanced=root.PicScribeAdvanced||(typeof require==='function'&&require('./advanced-engine.js'));
const learner=root.PicScribeLearner||(typeof require==='function'&&require('./learner-engine.js'));
const contextGrammar=root.PicScribeContextGrammar||(typeof require==='function'&&require('./context-grammar.js'));
const nominalGrammar=root.PicScribeNominalGrammar||(typeof require==='function'&&require('./nominal-grammar.js'));
const writingAdvice=root.PicScribeWritingAdvice||(typeof require==='function'&&require('./writing-advice.js'));
const lower=s=>s.toLowerCase().replace(/’/g,"'");
const wordRE=/[A-Za-z]+(?:['’][A-Za-z]+)*|[0-9]+/g;
const tokenize=s=>Array.from(s.matchAll(wordRE),m=>({raw:m[0],word:lower(m[0]),start:m.index,end:m.index+m[0].length}));
const makeMap=(ix)=>new Map(D.verbs.map(v=>[v[ix],v]));
const byBase=makeMap(0),byThird=makeMap(1),byPast=makeMap(2);
const spell=new Map(D.spelling.map(([correct,wrong])=>[lower(wrong),correct]));
const phraseIndex=new Map();
for(const r of D.phrases){
 const words=tokenize(r.source).map(t=>t.word);
 const list=phraseIndex.get(words[0])||[];
 list.push({...r,words});phraseIndex.set(words[0],list);
}
for(const list of phraseIndex.values())list.sort((a,b)=>b.words.length-a.words.length);
const modal=new Set(['can','could','will','would','should','must','may','might',"can't","couldn't","won't","wouldn't","shouldn't","mustn't"]);
const doAux=new Set(['do','does','did',"don't","doesn't","didn't"]);
const perfect=new Set(['has','have','had',"hasn't","haven't","hadn't"]);
const beFix={i:{is:'am',are:'am',were:null},he:{am:'is',are:'is',were:null},she:{am:'is',are:'is',were:null},it:{am:'is',are:'is',were:null},we:{am:'are',is:'are',was:'were'},they:{am:'are',is:'are',was:'were'},you:{am:'are',is:'are',was:'were'}};
const nounSubjects=new Set(['woman','man','boy','girl','child','student','teacher','person','dog','cat']);
const subjectStarts=new Set(['he','she','it','i','we','you','they']);
const progressive=new Set(['drink','eat','read','write','run','walk','sit','stand','talk','speak','play','study','cook','dance','swim','wait','wear','hold','draw','listen','watch','carry','ride']);
function recase(original,replacement){
 if(original.length>1&&original===original.toUpperCase())return replacement.toUpperCase();
 return replacement&&/^[A-Z]/.test(original)?replacement[0].toUpperCase()+replacement.slice(1):replacement;
}
function check(value,{final=false,limit=100,includeStyle=true}={}){
 const text=String(value||'').slice(0,12000), tokens=tokenize(text),found=[];
 const adjacent=(a,b)=>a&&b&&/^\s+$/.test(text.slice(a.end,b.start));
 const clauseStart=t=>!text.slice(0,t.start).trim()||/[.!?\n]\s*["“']?\s*$/.test(text.slice(0,t.start));
 const complete=t=>final||t.end<text.length;
 const skipCompound=t=>/[-’']/.test(text[t.start-1]||'')||/[-’']/.test(text[t.end]||'');
 function add(a,b,rep,ruleId,category,note,level='A2',confidence='check'){
  if(!a||!b||!complete(b)||skipCompound(a)||skipCompound(b)||(!includeStyle&&category==='表現'))return;
  const original=text.slice(a.start,b.end),replacement=recase(original,rep);
  if(original===replacement)return;
  if(found.some(x=>a.start<x.end&&b.end>x.start))return;
  found.push({id:ruleId,start:a.start,end:b.end,original,replacement,note,category,level,confidence});
 }
 for(let i=0;i<tokens.length;i++){
  const t=tokens[i],next=tokens[i+1],prev=tokens[i-1];
  // Explicit phrases, longest first; don't cross punctuation or modify compounds.
  for(const r of phraseIndex.get(t.word)||[]){
   const end=tokens[i+r.words.length-1];
   if(end&&r.words.every((w,j)=>tokens[i+j]?.word===w&&(!j||adjacent(tokens[i+j-1],tokens[i+j]))))
    add(t,end,r.replacement,r.id,r.category,r.note,r.level,r.confidence);
  }
  if(spell.has(t.word)&&t.raw!==t.raw.toUpperCase())add(t,t,spell.get(t.word),'spelling-'+t.word,'スペル','スペルを確認しましょう。','A1');
  if(t.raw==='i')add(t,t,'I','capital-i','表記','主語の I は大文字にします。','A1');
  if(next&&adjacent(t,next)&&t.word===next.word&&!['had','that','very','so','bye','no','yes','can','do','is','will','long','better','really'].includes(t.word))
   add(t,next,t.raw,'repeated-word','表記','同じ語が続いています。意図した繰り返しか確認しましょう。','A1','advice');
  if(!next||!adjacent(t,next))continue;
  // Context-specific rules use clause-initial subjects to avoid embedded subjunctives.
  let subject=null;
  if(subjectStarts.has(t.word)&&clauseStart(t))subject=t.word;
  if(nounSubjects.has(t.word)&&prev&&['a','an','the','this','that','my','his','her','our','their'].includes(prev.word)&&adjacent(prev,t)&&clauseStart(prev))subject='she';
  if(subject){
   const fix=beFix[subject]?.[next.word];if(fix)add(next,next,fix,'be-agreement','文法','主語に合った be 動詞を選びましょう。','A1');
   const singular=['he','she','it'].includes(subject);
   if(singular&&next.word==="don't")add(next,next,"doesn't",'do-agreement','文法','三人称単数の否定文は does not / doesn’t を使います。','A1');
   if(!singular&&next.word==="doesn't")add(next,next,"don't",'do-agreement','文法','この主語の否定文は do not / don’t を使います。','A1');
   const v=singular?byBase.get(next.word):byThird.get(next.word);
   if(v&&(!singular||v[0]!==v[2]))add(next,next,v[singular?1:0],'present-agreement-'+v[0],'文法','現在形では主語と動詞の形を一致させます。時制も確認しましょう。','A1');
   if(['am','is','are','was','were'].includes(next.word)){
    const third=tokens[i+2],v=third&&byBase.get(third.word);
    if(v&&progressive.has(v[0])&&adjacent(next,third)&&!['read','stand','wear'].includes(v[0]))add(third,third,v[4],'progressive-'+v[0],'文法','動作が進行中なら be 動詞 + -ing を使います。','A1');
   }
  }
  // Auxiliary morphology, restricted to direct adjacency and explicit known inflections.
  if((modal.has(t.word)||/n't$/.test(t.word)&&doAux.has(t.word)||['did','does'].includes(t.word))&&prev&&adjacent(prev,t)&&subjectStarts.has(prev.word)){
   const v=byThird.get(next.word)||byPast.get(next.word);
   if(v&&next.word!==v[0]&&(!doAux.has(t.word)||/n't$/.test(t.word)||v[2]!==v[0]&&next.word===v[2]&&v[2]!==v[3]||['goes','does','has'].includes(next.word))&&!['found','left','saw','felt','paid','sold','wound','bound'].includes(next.word))
    add(next,next,v[0],'aux-base-'+v[0],'文法','助動詞や do/does/did の直後は動詞の原形を使います。','A1');
   if(modal.has(t.word)&&next.word==='to')add(t,next,t.raw,'modal-to','文法','助動詞の直後に to は不要です。','A1');
  }
  if(perfect.has(t.word)&&prev&&adjacent(prev,t)&&subjectStarts.has(prev.word)){
   const v=byPast.get(next.word);
   // Only unambiguous irregular verb forms; avoid have + adjective/noun (e.g. have left).
   if(v&&next.word!==v[3]&&['went','saw','ate','drank','wrote','took','spoke','broke','chose','drove','flew','sang','swam','began','forgot','gave','knew','drew','fell'].includes(next.word))
    add(next,next,v[3],'perfect-'+v[0],'文法','完了形では have / has / had の後に過去分詞を使います。','A2');
  }
 }
 if(advanced)for(const x of advanced.grammar(text,{final,limit:250}))if((includeStyle||x.category!=='表現')&&!found.some(y=>x.start<y.end&&x.end>y.start))found.push(x);
 if(contextGrammar)for(const x of contextGrammar.check(text,{final,limit:250}))if(!found.some(y=>x.start<y.end&&x.end>y.start))found.push(x);
 if(learner)for(const x of learner.check(text,{final,includeStyle,limit:250}))if(!found.some(y=>x.start<y.end&&x.end>y.start))found.push(x);
 if(nominalGrammar)for(const x of nominalGrammar.check(text,{final,limit:250}))if(!found.some(y=>x.start<y.end&&x.end>y.start))found.push(x);
 if(writingAdvice&&includeStyle)for(const x of writingAdvice.check(text,{final,limit:12}))if(!found.some(y=>x.start<y.end&&x.end>y.start))found.push(x);
 return found.sort((a,b)=>a.start-b.start).slice(0,Math.max(0,Math.min(250,limit)));
}
root.PicScribeProof=Object.freeze({check,version:D.version,stats:{verbs:D.verbs.length,phrases:D.phrases.length,spelling:D.spelling.length}});
if(typeof module!=='undefined')module.exports=root.PicScribeProof;
})(globalThis);
