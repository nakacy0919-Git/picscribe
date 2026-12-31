/* Context-aware local morphology, original instructional rules.
 * Distinguish infinitival to from prepositional to and preserve ambiguous valid forms.
 * An exact conjugation table is not a syntactic parser. */
(function(root){
'use strict';
const D=root.PicScribeProofData||(typeof require==='function'&&require('./proof-data'));
const lex=D.verbs;
const extra=`
be|is|was|been|being
allow|allows|allowed|allowed|allowing
apologize|apologizes|apologized|apologized|apologizing
appear|appears|appeared|appeared|appearing
apply|applies|applied|applied|applying
attempt|attempts|attempted|attempted|attempting
avoid|avoids|avoided|avoided|avoiding
beat|beats|beat|beaten|beating
bite|bites|bit|bitten|biting
blow|blows|blew|blown|blowing
break|breaks|broke|broken|breaking
burn|burns|burned|burned|burning
burst|bursts|burst|burst|bursting
celebrate|celebrates|celebrated|celebrated|celebrating
collect|collects|collected|collected|collecting
compare|compares|compared|compared|comparing
complete|completes|completed|completed|completing
consider|considers|considered|considered|considering
continue|continues|continued|continued|continuing
cost|costs|cost|cost|costing
cut|cuts|cut|cut|cutting
dare|dares|dared|dared|daring
dream|dreams|dreamed|dreamed|dreaming
deal|deals|dealt|dealt|dealing
deliver|delivers|delivered|delivered|delivering
design|designs|designed|designed|designing
destroy|destroys|destroyed|destroyed|destroying
discuss|discusses|discussed|discussed|discussing
divide|divides|divided|divided|dividing
encourage|encourages|encouraged|encouraged|encouraging
enter|enters|entered|entered|entering
escape|escapes|escaped|escaped|escaping
examine|examines|examined|examined|examining
expect|expects|expected|expected|expecting
fail|fails|failed|failed|failing
feed|feeds|fed|fed|feeding
fight|fights|fought|fought|fighting
fill|fills|filled|filled|filling
fit|fits|fit|fit|fitting
fix|fixes|fixed|fixed|fixing
focus|focuses|focused|focused|focusing
freeze|freezes|froze|frozen|freezing
forgive|forgives|forgave|forgiven|forgiving
gather|gathers|gathered|gathered|gathering
graduate|graduates|graduated|graduated|graduating
happen|happens|happened|happened|happening
hide|hides|hid|hidden|hiding
hit|hits|hit|hit|hitting
hold|holds|held|held|holding
hunt|hunts|hunted|hunted|hunting
hurt|hurts|hurt|hurt|hurting
identify|identifies|identified|identified|identifying
imagine|imagines|imagined|imagined|imagining
increase|increases|increased|increased|increasing
introduce|introduces|introduced|introduced|introducing
intend|intends|intended|intended|intending
invent|invents|invented|invented|inventing
kick|kicks|kicked|kicked|kicking
kill|kills|killed|killed|killing
lead|leads|led|led|leading
lend|lends|lent|lent|lending
let|lets|let|let|letting
lift|lifts|lifted|lifted|lifting
lock|locks|locked|locked|locking
manage|manages|managed|managed|managing
marry|marries|married|married|marrying
measure|measures|measured|measured|measuring
mention|mentions|mentioned|mentioned|mentioning
mind|minds|minded|minded|minding
miss|misses|missed|missed|missing
notice|notices|noticed|noticed|noticing
offer|offers|offered|offered|offering
organise|organises|organised|organised|organising
order|orders|ordered|ordered|ordering
pack|packs|packed|packed|packing
paint|paints|painted|painted|painting
park|parks|parked|parked|parking
participate|participates|participated|participated|participating
perform|performs|performed|performed|performing
pick|picks|picked|picked|picking
prefer|prefers|preferred|preferred|preferring
practise|practises|practised|practised|practising
press|presses|pressed|pressed|pressing
prevent|prevents|prevented|prevented|preventing
produce|produces|produced|produced|producing
promise|promises|promised|promised|promising
provide|provides|provided|provided|providing
pull|pulls|pulled|pulled|pulling
push|pushes|pushed|pushed|pushing
put|puts|put|put|putting
raise|raises|raised|raised|raising
reach|reaches|reached|reached|reaching
receive|receives|received|received|receiving
recommend|recommends|recommended|recommended|recommending
reduce|reduces|reduced|reduced|reducing
refuse|refuses|refused|refused|refusing
repair|repairs|repaired|repaired|repairing
repeat|repeats|repeated|repeated|repeating
replace|replaces|replaced|replaced|replacing
request|requests|requested|requested|requesting
require|requires|required|required|requiring
rest|rests|rested|rested|resting
rise|rises|rose|risen|rising
save|saves|saved|saved|saving
seem|seems|seemed|seemed|seeming
serve|serves|served|served|serving
set|sets|set|set|setting
shake|shakes|shook|shaken|shaking
shine|shines|shone|shone|shining
shoot|shoots|shot|shot|shooting
shut|shuts|shut|shut|shutting
solve|solves|solved|solved|solving
steal|steals|stole|stolen|stealing
stick|sticks|stuck|stuck|sticking
succeed|succeeds|succeeded|succeeded|succeeding
suggest|suggests|suggested|suggested|suggesting
survive|survives|survived|survived|surviving
taste|tastes|tasted|tasted|tasting
throw|throws|threw|thrown|throwing
touch|touches|touched|touched|touching
train|trains|trained|trained|training
treat|treats|treated|treated|treating
trust|trusts|trusted|trusted|trusting
turn|turns|turned|turned|turning
wake|wakes|woke|woken|waking
warn|warns|warned|warned|warning
welcome|welcomes|welcomed|welcomed|welcoming
wonder|wonders|wondered|wondered|wondering
worry|worries|worried|worried|worrying
`.trim().split('\n').map(x=>x.split('|'));
const paradigms=[...new Map([...lex,...extra].map(v=>[v[0],v])).values()];
const base=new Set(paradigms.map(v=>v[0]));
// Independent valid base verbs can be homographs of different verbs' inflections.
// Never automatically convert these without actual word-sense resolution.
const independent=new Set('found saw fell lay wound bound ground rose shed spread bid cast hurt hit cut set put let read run beat cost burst fit shut broadcast forecast upset slit split'.split(' '));
const forms=new Map();
function register(form,lemma,kind){
 if(form===lemma)return;
 if(!forms.has(form))forms.set(form,new Map());
 const m=forms.get(form),k=m.get(lemma)||new Set();k.add(kind);m.set(lemma,k);
}
for(const [lemma,third,past,part,ing] of paradigms){register(third,lemma,'third');register(past,lemma,'past');register(part,lemma,'part');register(ing,lemma,'ing');}
for(const f of ['am','are','were'])register(f,'be','finite');
for(const [word,lemma,kind] of [['learnt','learn','past'],['learnt','learn','part'],['travelled','travel','past'],['travelled','travel','part'],['travelling','travel','ing'],['dreamt','dream','past'],['dreamt','dream','part'],['gotten','get','part'],['burnt','burn','past'],['burnt','burn','part'],['shined','shine','past'],['shined','shine','part'],['waked','wake','past'],['waked','wake','part']])register(word,lemma,kind);
// These are selected lower-case irregular past forms with no ordinary nominal/
// adjective use in learner English. Broader fallback never touches -ing or -ed words.
const isolatedPast=new Set('became began blew came chose did drank drove ate flew forgot forgave froze gave got grew hid knew ran rode sang shook spoke stole swam took threw went wore woke wrote'.split(' '));
// To-infinitive selecting heads (verb lemma, adjective and purpose noun).
const heads=new Set('want hope plan decide try attempt promise agree refuse expect learn need choose intend manage offer fail seem appear wish ask arrange afford dare begin start continue like love hate prefer prepare pretend happen tend deserve seek aim struggle volunteer remember forget decide'.split(' '));
const adjectives=new Set('able unable willing unwilling ready eager happy glad pleased delighted sad sorry fortunate lucky unlikely likely certain sure anxious reluctant hesitant afraid easy difficult hard simple impossible possible important necessary essential useful helpful safe dangerous free welcome determined prepared entitled permitted obliged required supposed expected'.split(' '));
const purposeNouns=new Set('dream dreams goal goals aim aims objective objectives purpose purposes ambition ambitions aspiration aspirations hope hopes plan plans intention intentions decision decisions desire desires mission missions step steps job jobs role roles duty duties assignment assignments activity activities way ways thing things challenge challenges opportunity opportunities chance chances ability abilities effort efforts task tasks wish wishes option options strategy strategies promise promises attempt attempts time courage permission potential responsibility responsibilities'.split(' '));
const directPurposeNouns=new Set('dream dreams goal goals aim aims objective objectives ambition ambitions aspiration aspirations hope hopes plan plans intention intentions decision decisions desire desires opportunity opportunities chance chances ability abilities effort efforts wish wishes option options promise promises attempt attempts'.split(' '));
const controlHeads=new Set('ask tell want expect need invite allow encourage advise persuade remind teach order require force help enable permit warn convince instruct urge'.split(' '));
const be=new Set(['am','is','are','was','were','be','been','being',"'m","'s","'re"]);
const have=new Set(['have','has','had','having',"haven't","hasn't","hadn't"]);
const pronouns=new Set(['i','you','he','she','it','we','they','me','him','her','us','them']);
const modifiers=new Set('not never always really very quickly slowly carefully fully completely properly directly clearly simply just finally easily better actually truly seriously immediately eventually also even successfully naturally correctly soon deliberately actively confidently'.split(' '));
const det=new Set(['a','an','the','my','your','his','her','its','our','their','this','that','these','those','some','many']);
const modal=new Set(['can','could','will','would','shall','should','must','may','might',"can't","couldn't","won't","wouldn't","shouldn't","mustn't"]);
const doAux=new Set(['do','does','did',"don't","doesn't","didn't"]);
const lower=s=>String(s||'').toLowerCase().replace(/’/g,"'");
const tokenize=s=>Array.from(s.matchAll(/[A-Za-z]+(?:['’\-][A-Za-z]+)*|\d+/g),m=>({word:lower(m[0]),raw:m[0],start:m.index,end:m.index+m[0].length}));
const adjacent=(s,a,b)=>a&&b&&/^[ \t]+$/.test(s.slice(a.end,b.start)); // don't cross sentence/newline/clause boundaries
const lemmaOf=w=>base.has(w)?w:forms.get(w)?.size===1?forms.get(w).keys().next().value:w;
const normalizeBe=w=>be.has(w)||/^(?:i'm|he's|she's|it's|we're|they're|you're)$/.test(w);
function before(s,ts,i){
 let j=i-1;while(j>=0&&modifiers.has(ts[j].word)&&adjacent(s,ts[j],ts[j+1])&&i-j<=4)j--;
 return j>=0&&adjacent(s,ts[j],ts[j+1])?j:-1;
}
function after(s,ts,i){
 let j=i+1;while(j<ts.length&&modifiers.has(ts[j].word)&&adjacent(s,ts[j-1],ts[j])&&j-i<=4)j++;
 return j<ts.length&&adjacent(s,ts[j-1],ts[j])?j:-1;
}
function previousClauseHasPurpose(s,ts,j){
 for(let k=j-1;k>=0&&j-k<=5;k--){
  if(!adjacent(s,ts[k],ts[k+1]))break;
  if(purposeNouns.has(ts[k].word))return true;
  if(['and','or','but','of','in','for','with','that','who'].includes(ts[k].word))break;
 }
 return false;
}
function infinitiveContext(s,ts,i,depth=0){
 const j=before(s,ts,i);if(j<0)return 'weak';
 const w=ts[j].word,prev=j>0&&adjacent(s,ts[j-1],ts[j])?ts[j-1].word:'';
 if(depth===0&&['and','or'].includes(w)){
  for(let k=j-1;k>=0&&j-k<=10;k--){
   if(!adjacent(s,ts[k],ts[k+1]))break;
   if(ts[k].word==='to'){const first=infinitiveContext(s,ts,k,1);if(first==='strong')return 'strong';break;}
   if(['and','or','but','because','although','while','which','who','that'].includes(ts[k].word))break;
  }
 }
 // prepositional to is not an infinitive marker, including common -ing complements
 if(['forward','accustomed','committed','dedicated','devoted','opposed','addicted','close','similar','contrary','according','due','prior','thanks','attention','access','response','solution','answer','key','approach','reaction','objection','alternative','contribution','reference','related','relevant','equivalent','equal','subject','opposite','next','back','return','toward','towards','object','objects','objected','objecting','admit','admits','admitted','admitting','contribute','contributes','contributed','contributing','belong','belongs','belonged','belonging','listen','listens','listened','listening'].includes(w))return 'preposition';
 if(w==='used'){
  const k=before(s,ts,j),anchor=k>=0?ts[k].word:prev;
  if(normalizeBe(anchor)||['get','gets','got','getting','become','became','becoming','grow','grows','grew','grown','growing'].includes(anchor))return 'preposition';
  if(pronouns.has(prev)||prev&&prev!=='be')return 'strong'; // past habit, not be/get used to
  return 'weak';
 }
 if(w==='order'&&prev==='in'||w==='as'&&prev==='so'||['how','what','where','when','whether','which','who'].includes(w))return 'strong';
 if(normalizeBe(w))return previousClauseHasPurpose(s,ts,j)?'strong':'be-to';
 if(heads.has(lemmaOf(w))||adjectives.has(w)||directPurposeNouns.has(w)||have.has(w)){
  // Parallel 'from ... to ...' or 'prefer X to Y' uses prepositional to.
  for(let k=j-1;k>=0&&j-k<=3;k--){if(!adjacent(s,ts[k],ts[k+1]))break;if(['from','prefer','prefers','preferred'].includes(ts[k].word))return 'preposition';}
  if(directPurposeNouns.has(w)&&(det.has(prev)||!heads.has(lemmaOf(w))))return 'noun-to';
  return 'strong';
 }
 if(w==='going'&&(normalizeBe(prev)||prev==='not'))return 'going-to';
 // Object control: I asked him to / I wanted my friend to.
 if(pronouns.has(w)&&prev&&controlHeads.has(lemmaOf(prev)))return 'strong';
 if(j>=2&&det.has(prev)&&adjacent(s,ts[j-2],ts[j-1])&&controlHeads.has(lemmaOf(ts[j-2].word)))return 'strong';
 return 'weak';
}
function possible(form){
 if(base.has(form)||independent.has(form))return null;
 const m=forms.get(form);if(!m||m.size!==1)return null;
 const [lemma,kinds]=m.entries().next().value;return {lemma,kinds};
}
function check(value,{final=false,limit=100}={}){
 const s=String(value||'').slice(0,12000),ts=tokenize(s),out=[];
 const intact=t=>!/[\-'’]/.test(s[t.start-1]||'')&&!/[\-'’]/.test(s[t.end]||'');
 function add(t,rep,id,note){
  if(!t||(!final&&t.end===s.length)||!intact(t)||t.raw!==t.raw.toLowerCase()||out.some(x=>t.start<x.end&&t.end>x.start))return;
  out.push({id:'morph-'+id,start:t.start,end:t.end,original:t.raw,replacement:rep,category:'文法',level:'A1',confidence:'check',note});
 }
 for(let i=0;i<ts.length&&out.length<limit;i++){
  const marker=ts[i],w=marker.word;
  if(w==='to'){
   const j=after(s,ts,i);if(j<0)continue;
   const v=ts[j],p=possible(v.word);if(!p)continue;
   const context=infinitiveContext(s,ts,i);
   if(context==='preposition')continue;
   // Destination and other prepositions can be followed by nouns, adjectives
   // or gerunds. Only broad fallback for a distinctive irregular past form.
   const next=ts[j+1],actionObject=next&&adjacent(s,v,next)&&
     (det.has(next.word)||pronouns.has(next.word)||['english','japanese','french','spanish','chinese','korean','german','math','mathematics'].includes(next.word));
   if(context!=='strong'&&!isolatedPast.has(v.word)&&!(['going-to','noun-to'].includes(context)&&actionObject))continue;
   add(v,p.lemma,'to-base-'+p.lemma,'to 不定詞の後ろには動詞の原形を使います。時制は文の中心となる動詞で表します。');
  }else if((modal.has(w)||doAux.has(w))&&marker.raw===marker.raw.toLowerCase()){
   const j=after(s,ts,i);if(j<0)continue;
   const p=possible(ts[j].word);if(!p)continue;
   // Don't mistake lexical do/did + plural nouns for auxiliary do.
   if(doAux.has(w)&&!isolatedPast.has(ts[j].word)&&!w.includes("n't")&&!['does','did'].includes(w))continue;
   if(doAux.has(w)&&!isolatedPast.has(ts[j].word)){
    const v=ts[j];if(p.kinds.has('third')&&!['does','goes','has','is'].includes(v.word))continue;
    // did/does + noun (did studies, did painting) can be perfectly grammatical;
    // other irregular cases are covered by previous rules / distinctive list.
    if(!w.includes("n't")&&(!p.kinds.has('finite')&&!['was','were','been'].includes(v.word))&&!['goes','does','has','is'].includes(v.word))continue;
   }
   // Modal words may also be nouns/names: require preceding subject or inversion.
   const prev=before(s,ts,i),following=ts[j+1];
   if(modal.has(w)&&prev<0)continue;
   if(modal.has(w)&&prev>=0&&det.has(ts[prev].word))continue;
   if(w==='can'&&prev>=0&&['metal','plastic','tin','empty','full','aluminum','aluminium','soda','beer','food','oil','paint'].includes(ts[prev].word))continue;
   if(following&&adjacent(s,ts[j],following)&&['is','are','was','were'].includes(following.word)&&p.kinds.has('third'))continue;
   add(ts[j],p.lemma,'aux-base-'+p.lemma,'助動詞の後ろには動詞の原形を使います。');
  }
 }
 return out;
}
root.PicScribeVerbMorphology={check,paradigms,stats:{verbs:paradigms.length,forms:forms.size,heads:heads.size,adjectives:adjectives.size,purposeNouns:purposeNouns.size,controlHeads:controlHeads.size}};
if(typeof module!=='undefined')module.exports=root.PicScribeVerbMorphology;
})(globalThis);
