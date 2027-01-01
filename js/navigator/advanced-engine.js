/* Local grammar, syntax and rewrite engine. Inference is conservative and advisory. */
(function(root){
'use strict';
const D=root.PicScribeAdvancedData||(typeof require==='function'&&require('./advanced-data'));
const V=root.PicScribeProofData||(typeof require==='function'&&require('./proof-data'));
const morphology=root.PicScribeVerbMorphology||(typeof require==='function'&&require('./verb-morphology'));
const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/’/g,"'");
const tokens=s=>Array.from(String(s||'').matchAll(/[A-Za-z]+(?:[-'’][A-Za-z]+)*|\d+/g),m=>({raw:m[0],word:norm(m[0]),start:m.index,end:m.index+m[0].length}));
const base=new Map(V.verbs.map(v=>[v[0],v])), third=new Map(V.verbs.map(v=>[v[1],v])), past=new Map(V.verbs.map(v=>[v[2],v])), part=new Map(V.verbs.map(v=>[v[3],v])), ing=new Map(V.verbs.map(v=>[v[4],v]));
const nSing=new Map(D.nouns),nPlural=new Map(D.nouns.map(([s,p])=>[p,s]));
const adjectives=new Set(D.adjectives),adverbs=new Set(D.adverbs);
const pronouns=new Set(['i','you','he','she','it','we','they','who']);
const objPronouns=new Set(['me','you','him','her','it','us','them']);
const determiners=new Set(['a','an','the','this','that','these','those','my','your','his','her','its','our','their','some','many','several','each','every','both','all']);
const collective=new Set(['family','team','group','class']);
const be=new Set(['am','is','are','was','were','be','been','being']);
const modal=new Set(['can','could','will','would','shall','should','must','may','might',"can't","couldn't","won't","wouldn't","shouldn't"]);
const aux=new Set(['do','does','did','have','has','had',"don't","doesn't","didn't","haven't","hasn't","hadn't"]);
const prep=new Set('in on at under above below near beside behind between across through by for from to with without of about during before after into over around beyond against'.split(' '));
const conjunction=new Set('and but or nor so yet because although if while when since unless until whereas that'.split(' '));
const capital=(a,b)=>/^[A-Z]/.test(a)?b[0]?.toUpperCase()+b.slice(1):b;
const sentenceStart=(s,t)=>!s.slice(0,t.start).trim()||/[.!?\n]\s*["“']?\s*$/.test(s.slice(0,t.start));
const adjacent=(s,a,b)=>a&&b&&/^\s+$/.test(s.slice(a.end,b.start));
const intact=(s,t)=>t&&!/[-'’]/.test(s[t.start-1]||'')&&!/[-'’]/.test(s[t.end]||'');
const articleV=new Set(D.vowelArticle.map(norm)),articleC=new Set(D.consonantArticle.map(norm));
const countWords=new Set(['many','several','both','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','hundred','few']);
const countAnchor=new Set(['am','is','are','was','were','be','have','has','had','can','could','will','would','should','must','may','might','in','on','at','near','with','from','for','and','or','but','who','that','which','to','of','around','under','behind','beside','above']);
const countContext=(s,t,next,final)=>!next?final||t.end<s.length:/^[.!?,;:\n]/.test(s.slice(t.end,next.start).trimStart())||countAnchor.has(next.word);
const phraseIndex=new Map();
for(const r of D.phrases){const ws=tokens(r.source).map(t=>t.word),arr=phraseIndex.get(ws[0])||[];arr.push({...r,ws});phraseIndex.set(ws[0],arr);}
for(const arr of phraseIndex.values())arr.sort((a,b)=>b.ws.length-a.ws.length);
function subjectAt(s,ts,i){
 const t=ts[i];if(!t||!sentenceStart(s,t))return null;
 if(pronouns.has(t.word)&&t.word!=='who')return {start:i,end:i,number:['he','she','it'].includes(t.word)?'sg':'pl',pronoun:t.word};
 if(!determiners.has(t.word)&&!/^\d+$/.test(t.word))return null;
 let j=i+1;while(j<ts.length&&j<=i+3&&adjectives.has(ts[j].word)&&adjacent(s,ts[j-1],ts[j]))j++;
 const noun=ts[j];if(!noun||!adjacent(s,ts[j-1],noun))return null;
 if(nSing.has(noun.word)&&!collective.has(noun.word))return {start:i,end:j,number:'sg',pronoun:'it'};
 if(nPlural.has(noun.word)&&!collective.has(nPlural.get(noun.word)))return {start:i,end:j,number:'pl',pronoun:'they'};
 return null;
}
function grammar(value,{final=false,limit=100}={}){
 const s=String(value||'').slice(0,12000),ts=tokens(s),out=[];
 function add(a,b,replacement,id,category,note,confidence='check',level='A2',preserveCase=true){
  if(!a||!b||(!final&&b.end===s.length)||!intact(s,a)||!intact(s,b))return;
  const original=s.slice(a.start,b.end),rep=preserveCase?capital(original,replacement):replacement;
  if(original===rep||out.some(x=>a.start<x.end&&b.end>x.start))return;
  out.push({id:'v2-'+id,start:a.start,end:b.end,original,replacement:rep,category,note,level,confidence});
 }
 for(let i=0;i<ts.length;i++){
  const t=ts[i],n=ts[i+1],n2=ts[i+2],p=ts[i-1],w=t.word;
  for(const r of phraseIndex.get(w)||[]){
   const end=ts[i+r.ws.length-1];
   if(end&&r.ws.every((v,k)=>ts[i+k]?.word===v&&(!k||adjacent(s,ts[i+k-1],ts[i+k]))))
    add(t,end,r.replacement,r.id,r.category,r.note,'check',r.level);
  }
  if(!n||!adjacent(s,t,n))continue;
  if((w==='a'&&articleV.has(n.word))||(w==='an'&&articleC.has(n.word)))
   add(t,t,w==='a'?'an':'a','article-sound','文法','a / an はつづりではなく、後ろの語の最初の音で選びます。','check','A1');
  if((countWords.has(w)||/^\d+$/.test(w)&&Number(w)>1)&&nSing.has(n.word)&&countContext(s,n,n2,final))
   add(n,n,nSing.get(n.word),'quantity-plural-'+n.word,'文法','複数の数量を表す場合は名詞の複数形を使います。','check','A1');
  if(['this','that','each','every'].includes(w)&&nPlural.has(n.word)&&countContext(s,n,n2,final)){
   const replacement=w==='this'?'these':w==='that'?'those':null;
   if(replacement)add(t,t,replacement,'demonstrative-plural','文法','複数名詞には these / those が対応します。','check','A1');
   else add(n,n,nPlural.get(n.word),'each-singular','文法','each / every の直後には単数名詞が来ます。','check','A1');
  }
  if(['these','those'].includes(w)&&nSing.has(n.word)&&countContext(s,n,n2,final))
   add(n,n,nSing.get(n.word),'demonstrative-noun','文法','these / those の後ろは複数名詞にします。','check','A1');
  if(['a','an'].includes(w)&&D.massNouns.includes(n.word)&&countContext(s,n,n2,final))
   add(t,n,'some '+n.raw,'mass-article','語法','一般に数えない名詞です。この文脈では some を使う候補があります。','advice','A2');
  if(w==='many'&&D.massNouns.includes(n.word)&&countContext(s,n,n2,final))
   add(t,t,'a lot of','mass-many','文法','一般に数えない名詞の量は a lot of などで表します。','check');
  if((w==='much'||w==='less')&&nPlural.has(n.word)&&countContext(s,n,n2,final))
   add(t,t,w==='much'?'many':'fewer','count-quantity','語法','可算名詞の複数形と組み合わせる数量語を確認します。',w==='less'?'advice':'check');
  const sv=base.get(w)||third.get(w)||past.get(w);
  if(sv&&D.gerundVerbs.includes(sv[0])&&n.word==='to'&&n2&&adjacent(s,n,n2)&&base.has(n2.word)){
   add(n,n2,base.get(n2.word)[4],'gerund-complement-'+sv[0],'文法','この動詞の目的語には動名詞を使う形が一般的です。','check','A2');
  }
  if(sv&&D.infinitiveVerbs.includes(sv[0])&&n.word==='to'&&n2&&adjacent(s,n,n2)){
   const vv=third.get(n2.word)||past.get(n2.word);
   if(vv&&n2.word!==vv[0]&&!['found','left','saw','felt','paid'].includes(n2.word))add(n2,n2,vv[0],'infinitive-base-'+sv[0],'文法','to 不定詞の後は動詞の原形にします。','check','A1');
  }
  if(w==='used'&&p&&pronouns.has(p.word)&&n.word==='to'&&n2&&adjacent(s,n,n2)){
   const vv=past.get(n2.word)||third.get(n2.word);
   if(vv&&vv[0]!==n2.word)add(n2,n2,vv[0],'used-to-base','文法','過去の習慣 used to の後は動詞の原形です。');
  }
  if(w==='there'&&['is','are','was','were'].includes(n.word)&&n2&&adjacent(s,n,n2)){
   const after=ts[i+3],plural=(nPlural.has(n2.word)||(['many','several','two','three','four','five','both'].includes(n2.word)||/^\d+$/.test(n2.word)&&Number(n2.word)>1)&&after&&nPlural.has(after.word)&&adjacent(s,n2,after));
   const singular=['a','an','one'].includes(n2.word)&&after&&nSing.has(after.word)&&adjacent(s,n2,after);
   if(plural&&['is','was'].includes(n.word))add(n,n,n.word==='is'?'are':'were','there-agreement','文法','there 構文では後ろの名詞に be 動詞を合わせます。','check','A1');
   if(singular&&['are','were'].includes(n.word))add(n,n,n.word==='are'?'is':'was','there-agreement','文法','there 構文では後ろの名詞に be 動詞を合わせます。','check','A1');
  }
  const sub=subjectAt(s,ts,i);
  if(sub){
   let j=sub.end+1;while(j<ts.length&&j<=sub.end+3&&adverbs.has(ts[j].word)&&adjacent(s,ts[j-1],ts[j]))j++;
   const v=ts[j];if(!v||!adjacent(s,ts[j-1],v))continue;
   if(sub.pronoun==='i'&&['is','are'].includes(v.word))add(v,v,'am','subject-be-i','文法','I に対応する現在の be 動詞は am です。','check','A1');
   else if(sub.number==='sg'&&['am','are'].includes(v.word))add(v,v,'is','subject-be-sg','文法','単数主語には is を使います。','check','A1');
   else if(sub.number==='pl'&&sub.pronoun!=='i'&&['am','is'].includes(v.word))add(v,v,'are','subject-be-pl','文法','複数主語には are を使います。','check','A1');
   if(sub.number==='sg'&&v.word==="don't")add(v,v,"doesn't",'subject-do-sg','文法','三人称単数では doesn’t を使います。','check','A1');
   if(sub.number==='pl'&&v.word==="doesn't")add(v,v,"don't",'subject-do-pl','文法','この主語には don’t を使います。','check','A1');
   const bv=sub.number==='sg'?base.get(v.word):third.get(v.word);
   if(bv&&(sub.number==='pl'||bv[0]!==bv[2]))add(v,v,bv[sub.number==='sg'?1:0],'subject-verb-'+bv[0],'文法','現在形では主語と動詞の形を一致させます。','check','A1');
  }
 }
 if(morphology)for(const x of morphology.check(s,{final,limit:250}))if(!out.some(y=>x.start<y.end&&x.end>y.start))out.push(x);
 return out.sort((a,b)=>a.start-b.start).slice(0,limit);
}
// Sentence analysis uses exact form and a supplied lexical POS mask; uncertainty remains explicit.
function analyze(value,mask={}){
 const s=String(value||'').slice(0,12000),ts=tokens(s),result=[];
 const possible=w=>{const bits=mask[w]||0;return [['名詞',1],['動詞',2],['形容詞',4],['副詞',8]].filter(([,b])=>bits&b).map(([n])=>n);};
 for(let i=0;i<ts.length;i++){
  const t=ts[i],w=t.word,p=ts[i-1]?.word,n=ts[i+1]?.word;
  let pos='未判定',lemma=w,certainty='推定';
  if(pronouns.has(w)||objPronouns.has(w)){pos='代名詞';certainty='明示';}
  else if(determiners.has(w)){pos='限定詞';certainty='明示';}
  else if(modal.has(w)||be.has(w)||aux.has(w)){pos=be.has(w)?'be動詞':'助動詞候補';certainty='候補';}
  else if(prep.has(w)){pos=w==='to'&&n&&base.has(n)?'不定詞マーカー':'前置詞候補';}
  else if(conjunction.has(w))pos='接続詞候補';
  else if(/^\d+$/.test(w))pos='数詞';
  else if(adverbs.has(w))pos='副詞';
  else if(adjectives.has(w)&&(!n||nSing.has(n)||nPlural.has(n)||be.has(p)))pos='形容詞候補';
  else if((base.get(w)||third.get(w)||past.get(w)||ing.get(w)||part.get(w))&&(pronouns.has(p)||be.has(p)||modal.has(p)||aux.has(p)||p==='to'||adverbs.has(p)||nSing.has(p)||nPlural.has(p))){const v=base.get(w)||third.get(w)||past.get(w)||ing.get(w)||part.get(w);pos='動詞候補';lemma=v[0];}
  else if(nSing.has(w)||nPlural.has(w)){pos='名詞候補';lemma=nPlural.get(w)||w;}
  else {const ps=possible(w);if(ps.length===1)pos=ps[0]+'候補';else if(ps.length)pos=ps.join(' / ');}
  result.push({...t,pos,lemma,certainty});
 }
 // Identify only a clause-initial subject and a nearby known verb or auxiliary.
 const clauses=[];
 for(let i=0;i<ts.length;i++){
  const sub=subjectAt(s,ts,i);if(!sub)continue;
  let j=sub.end+1;while(j<ts.length&&adverbs.has(ts[j].word)&&adjacent(s,ts[j-1],ts[j]))j++;
  const v=ts[j];if(!v||!adjacent(s,ts[j-1],v))continue;
  if(!(be.has(v.word)||modal.has(v.word)||aux.has(v.word)||base.has(v.word)||third.has(v.word)||past.has(v.word)))continue;
  let ve=j;
  if((be.has(v.word)||modal.has(v.word)||aux.has(v.word))&&ts[j+1]&&adjacent(s,v,ts[j+1])&&(base.has(ts[j+1].word)||ing.has(ts[j+1].word)||part.has(ts[j+1].word)))ve=j+1;
  // Object/complement is intentionally labelled only as remainder, not a definitive syntactic parse.
  let end=ve;
  while(ts[end+1]&&!/[.!?;\n]/.test(s.slice(ts[end].end,ts[end+1].start))&&!conjunction.has(ts[end+1].word))end++;
  const clause={subject:s.slice(ts[sub.start].start,ts[sub.end].end),verb:s.slice(v.start,ts[ve].end),remainder:end>ve?s.slice(ts[ve+1].start,ts[end].end):'',number:sub.number};
  clauses.push(clause);
 }
 return {tokens:result,clauses};
}
function contextual(word,context=''){
 const w=norm(word),ct=new Set(tokens(context).map(t=>t.word));
 return D.senses.filter(x=>x.word===w).map(x=>({...x,score:x.signals.reduce((n,s)=>n+Number(ct.has(s.toLowerCase())),0)})).sort((a,b)=>b.score-a.score);
}
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const anchored=(s,phrase)=>new RegExp('(?<![A-Za-z0-9\'-])'+esc(phrase)+'(?![A-Za-z0-9\'-])','ig');
function rewrite(value,mode='簡潔'){
 const s=String(value||'').trim().slice(0,1500),out=[];
 if(!s)return out;
 function add(x,note){if(x!==s&&!out.some(r=>r.text===x))out.push({text:x,note,mode});}
 if(mode==='構文変換'){
  // Reorder only two short clauses with simple pronoun subjects, keeping the conjunction and punctuation.
  const m=s.match(/^(Because|Although|If)\s+((?:I|you|he|she|it|we|they)\s+[^,!?\.]+),\s+((?:I|you|he|she|it|we|they)\s+[^,!?\.]+)([.!?])$/i);
  if(m){const low=x=>x.startsWith('I ')?x:x.charAt(0).toLowerCase()+x.slice(1);const tail=m[1].toLowerCase()==='although'?', ': ' ';add(m[3].charAt(0).toUpperCase()+m[3].slice(1)+tail+m[1].toLowerCase()+' '+low(m[2])+m[4],'従属節を後ろに移す構文候補です。意味・強調が合うか確認してください。');}
  const passive=s.match(/^(The|A|An|This|These|Those) ([a-z]+) (was|were) ([a-z]+) by (me|him|her|us|them|you|it)\.$/i);
  const transitive=new Set(['write','build','paint','draw','clean','close','open','buy','sell','repair','create','design','finish','choose','make','send','read','watch','wash','prepare','organize','invite','visit','teach','call','help','carry','deliver']);
  if(passive){const v=part.get(norm(passive[4]));const agent={me:'I',him:'He',her:'She',us:'We',them:'They',you:'You',it:'It'}[norm(passive[5])];if(v&&transitive.has(v[0])&&agent)add(agent+' '+v[2]+' '+passive[1].toLowerCase()+' '+passive[2]+'.','過去の受動態から能動態に変える例です。焦点が変わります。');}
  const active=s.match(/^(I|You|He|She|We|They|It) ([a-z]+) (the|a|an|this|these|those) ([a-z]+)\.$/i);
  if(active){const v=past.get(norm(active[2]));const noun=norm(active[4]),agent={i:'me',you:'you',he:'him',she:'her',we:'us',they:'them',it:'it'}[norm(active[1])];if(v&&v[2]!==v[0]&&transitive.has(v[0])&&agent&&(nSing.has(noun)||nPlural.has(noun)))add(capital('A',active[3])+' '+active[4]+' '+(nPlural.has(noun)?'were':'was')+' '+v[3]+' by '+agent+'.','過去の能動態から受動態にする候補です。主題が変わることを確認してください。');}
 }else{
  for(const r of D.rewrites.filter(r=>r.mode===mode)){
   const m=anchored(s,r.source).exec(s);if(!m)continue;
   // Standalone polysemous verbs and intensifying substitutions are offered as alternatives only.
   const replacement=capital(m[0],r.replacement);
   add(s.slice(0,m.index)+replacement+s.slice(m.index+m[0].length),r.note+'。文脈に合う場合だけ採用してください。');
  }
 }
 return out.slice(0,8);
}
root.PicScribeAdvanced={grammar,analyze,contextual,rewrite,tokens,stats:{nouns:D.nouns.length,phrases:D.phrases.length,senses:D.senses.length,rewrites:D.rewrites.length}};
if(typeof module!=='undefined')module.exports=root.PicScribeAdvanced;
})(globalThis);
