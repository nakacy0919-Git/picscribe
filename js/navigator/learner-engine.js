/* Context guarded pattern expansion. Original instructional rules, not a learned error model. */
(function(root){
'use strict';
const D=root.PicScribeLearnerData||(typeof require==='function'&&require('./learner-data'));
const V=root.PicScribeProofData||(typeof require==='function'&&require('./proof-data'));
const A=root.PicScribeAdvanced||(typeof require==='function'&&require('./advanced-engine'));
const nounData=root.PicScribeAdvancedData||(typeof require==='function'&&require('./advanced-data'));
const words=A.tokens;
const norm=s=>String(s).toLowerCase().replace(/’/g,"'");
const inflections=new Map([...V.verbs,...D.verbExtra].map(v=>[v[0],v]));
for(const [v,forms] of Object.entries({ask:['asks','asked','asked','asking'],say:['says','said','said','saying'],explain:['explains','explained','explained','explaining'],visit:['visits','visited','visited','visiting'],wait:['waits','waited','waited','waiting'],prepare:['prepares','prepared','prepared','preparing'],practice:['practices','practiced','practiced','practicing'],take:['takes','took','taken','taking'],do:['does','did','done','doing'],make:['makes','made','made','making'],pay:['pays','paid','paid','paying'],have:['has','had','had','having'],give:['gives','gave','given','giving']}))if(!inflections.has(v))inflections.set(v,[v,...forms]);
const index=new Map(),rules=[],seen=new Set();
function register(r){
 const ws=words(r.source).map(x=>x.word);
 if(!ws.length||r.source===r.replacement)return;
 const key=ws.join(' ')+'\u0001'+r.replacement;
 if(seen.has(key))return;seen.add(key);r={...r,ws,id:'jp-'+r.kind+'-'+rules.length};rules.push(r);
 const arr=index.get(ws[0])||[];arr.push(r);index.set(ws[0],arr);
}
const categoryNote='この意味では、動詞と目的語・前置詞の組み合わせを見直しましょう。';
for(const x of D.raw)register({...x,tailGuard:/^(?:a (?:pants|glasses|jeans|scissors)|this scissors)$/.test(x.source)});
const switchVerb={do:new Set(['make','have','ask']),make:new Set(['do']),take:new Set(['do'])};
for(const [base,bad,good] of D.collocations){
 const forms=inflections.get(base);if(!forms)continue;
 const next=good.split(' ')[0],target=switchVerb[base]?.has(next)?inflections.get(next):null;
 for(let k=0;k<forms.length;k++){
  // If a replacement verb has a different past/participle form, a duplicated source may
  // be ambiguous (made vs did/done); use past for finite past and skip the ambiguity.
  const ambiguous=!!target&&forms[2]===forms[3]&&target[2]!==target[3]&&(k===2||k===3);
  const corrected=target?target[k]+' '+good.slice(next.length+1):forms[k]+' '+good;
  register({kind:'collocation',source:forms[k]+' '+bad,replacement:corrected,category:'語法',level:'A2',note:categoryNote,confidence:base==='make'&&/homework|laundry/.test(bad)||base==='do'&&bad==='a conversation'?'advice':'check',verbForm:['base','third','past','part','ing'][k],properTail:/[A-Z]/.test(bad),perfectForm:ambiguous?k===3:null,tailGuard:/^(?:to (?:shopping|swimming|fishing|camping|skiing|home))$/.test(bad)});
 }
}
const occupationArticle=x=>/^[aeiou]/i.test(x)?'an':'a';
for(const [subject,be] of [['I','am'],['he','is'],['she','is'],['I','was'],['he','was'],['she','was']]){
 for(const job of D.jobs)register({kind:'occupation',source:subject+' '+be+' '+job,replacement:subject+' '+be+' '+occupationArticle(job)+' '+job,category:'文法',level:'A1',note:'職業を表す単数の可算名詞には通常 a / an が必要です。',confidence:'check',startOnly:true,tailGuard:true});
}
for(const head of D.toHeads)for(const phrase of D.missingTo)register({kind:'missing-to',source:head+' '+phrase,replacement:head+' to '+phrase,category:'文法',level:'A2',note:'この動詞の後ろで「〜する」を表すときは to + 動詞の原形を使います。',confidence:'check',finiteHead:true});
for(const day of ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']){
 for(const [p,q] of [['in','on'],['at','on']])register({kind:'date',source:p+' '+day,replacement:q+' '+day,category:'語法',level:'A1',note:'曜日の前では通常 on を使います。',confidence:'check',properTail:true});
}
for(const [a,b,c,note] of D.contextExpressions)register({kind:'intent',source:(a+' '+b).trim(),replacement:(c+' '+b).trim(),category:'表現',level:'B1',note:note+'。意味に合う場合のみ採用してください。',confidence:'advice',completedOnly:true});
for(const list of index.values())list.sort((a,b)=>b.ws.length-a.ws.length||Number(a.confidence==='advice')-Number(b.confidence==='advice'));
const subjects=new Set(['i','you','he','she','it','we','they','who']);
const auxiliaries=new Set(['can','could','will','would','shall','should','must','may','might','do','does','did','to','not',"don't","doesn't","didn't","can't","won't","shouldn't","couldn't"]);
const adv=new Set(['always','usually','often','sometimes','never','really','also','just','already','still','then','probably']);
const subjectNouns=new Set([...nounData.nouns.flat(),'mother','father','sister','brother','parents','parent','reader','readers','customer','customers','manager','managers','boss','bosses','neighbor','neighbors','neighbour','neighbours','coach','coaches','principal','principals','member','members','player','players','tourist','tourists']);
const noVerbObject=new Set(['the','a','an','my','your','his','her','its','our','their','this','that','these','those','each','every','no','another','some','many','any']);
const sentenceStart=(s,t)=>!s.slice(0,t.start).trim()||/[.!?\n]\s*["“']?\s*$/.test(s.slice(0,t.start));
const adjacent=(s,a,b)=>a&&b&&/^\s+$/.test(s.slice(a.end,b.start));
const intact=(s,t)=>t&&!/[-'’]/.test(s[t.start-1]||'')&&!/[-'’]/.test(s[t.end]||'');
const boundary=(s,n,t)=>!n||/[.!?,;:\n]/.test(s.slice(t.end,n.start));
function verbContext(s,ts,i,finite=false){
 const t=ts[i],p=ts[i-1];if(sentenceStart(s,t))return !finite;
 if(!adjacent(s,p,t))return false;
 let j=i-1;while(j>=0&&adv.has(ts[j].word)&&adjacent(s,ts[j],ts[j+1]))j--;
 const prev=ts[j];if(!prev)return false;
 if(subjects.has(prev.word)||(!finite&&(auxiliaries.has(prev.word)||prev.word==='please')))return true;
 // Only be/aux or a singular/plural noun with a determiner immediately before it.
 if(!finite&&['have','has','had','having','am','is','are','was','were','been','being','and','or'].includes(prev.word))return true;
 if(j>0&&noVerbObject.has(ts[j-1].word)&&adjacent(s,ts[j-1],prev)&&subjectNouns.has(prev.word))return true;
 if(/^[A-Z][a-z]+$/.test(prev.raw)&&sentenceStart(s,prev)&&!noVerbObject.has(prev.word))return true;
 return false;
}
const adapt=(original,replacement)=>{
 if(original===original.toUpperCase()&&original.length>1)return replacement.toUpperCase();
 if(/^[A-Z]/.test(original))return replacement[0].toUpperCase()+replacement.slice(1);
 // authored "I" remains capitalized
 return replacement;
};
function check(value,{final=false,limit=250,includeStyle=true}={}){
 const s=String(value||'').slice(0,12000),ts=words(s),out=[];let advice=0;
 for(let i=0;i<ts.length;i++){
  const t=ts[i];if(!intact(s,t))continue;
  for(const r of index.get(t.word)||[]){
   const e=ts[i+r.ws.length-1],n=ts[i+r.ws.length];
   if(!e||!intact(s,e)||!final&&e.end===s.length||!r.ws.every((v,k)=>ts[i+k]?.word===v&&(!k||adjacent(s,ts[i+k-1],ts[i+k]))))continue;
   const original=s.slice(t.start,e.end);
   if(r.startOnly&&!sentenceStart(s,t))continue;
   if(r.properTail&&n&&adjacent(s,e,n)&&/^[A-Z]/.test(n.raw))continue;
   if(r.tailGuard&&!boundary(s,n,e)&&n&& !['at','in','on','of','for','with','from','and','or','but','who','that','which','now','today','yesterday','tomorrow','here','there','too','also','before','after'].includes(n.word))continue;
   if(r.verbForm){
    if(r.verbForm==='third'&&!verbContext(s,ts,i,true))continue;
    if(r.verbForm!=='third'&&!verbContext(s,ts,i))continue;
    if(r.verbForm==='base'&&sentenceStart(s,t)&&['is','are','was','were','has','have'].includes(n?.word))continue;
   }
   if(r.perfectForm!==null&&r.perfectForm!==undefined){let j=i-1;while(j>=0&&adv.has(ts[j].word))j--;const perfect=['have','has','had',"haven't","hasn't","hadn't"].includes(ts[j]?.word);if(perfect!==r.perfectForm)continue;}
   if(r.finiteHead&&!verbContext(s,ts,i,true))continue;
   if(r.confidence==='advice'){
    if(!includeStyle||advice>=3)continue;
    if(r.completedOnly&&!/[.!?]/.test(s.slice(e.end).split(/\n/)[0]))continue;
   }
   if(r.kind==='date'&&n?.word==='night'&&t.word==='at')continue;
   if(r.kind==='preposition'&&['since','during'].includes(t.word)&&n?.word==='ago')continue;
   const replacement=adapt(original,r.replacement);
   if(original===replacement||out.some(x=>t.start<x.end&&e.end>x.start))continue;
   out.push({id:r.id,start:t.start,end:e.end,original,replacement,category:r.category,confidence:r.confidence,level:r.level,note:r.note});
   if(r.confidence==='advice')advice++;
   break;
  }
  if(out.length>=limit)break;
 }
 return out;
}
root.PicScribeLearner={check,rules,stats:{authored:D.raw.length,collocationFamilies:D.collocations.length,expanded:rules.length,occupations:D.jobs.length,missingToHeads:D.toHeads.length,missingToComplements:D.missingTo.length,contextExpressions:D.contextExpressions.length}};
if(typeof module!=='undefined')module.exports=root.PicScribeLearner;
})(globalThis);
