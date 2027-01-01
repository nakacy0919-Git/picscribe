'use strict';
const assert=require('node:assert/strict');
const M=require('../js/navigator/verb-morphology'),P=require('../js/navigator/proof-engine');
require('../js/navigator/assist');
const A=global.PicScribeAssist;
let n=0;
function pass(ok,msg){assert(ok,msg);n++;}
const check=(s,final=true)=>A.findIssues(s,s.length,{final,limit:250,includeStyle:false});
function hit(s,original,replacement,final=true){
 const hits=check(s,final);pass(hits.some(h=>h.original===original&&h.replacement===replacement),JSON.stringify({s,original,replacement,hits}));
 for(const h of hits)assert.equal(s.slice(h.start,h.end),h.original,'range mapping');
 const h=hits.find(h=>h.original===original&&h.replacement===replacement);
 pass(s.slice(0,h.start)+h.replacement+s.slice(h.end)===s.replace(original,replacement),'exact single range replacement');
}
// The exact real-world missed sentence, in both LIVE and explicit review modes.
hit('My dream is to became a doctor.','became','become',false);
hit('My dream is to became a doctor.','became','become',true);
hit('My dream is to became a doctor','became','become',false);
hit('My dream is to became ','became','become',false);
pass(!check('My dream is to beca',false).some(x=>x.category==='文法'),'unfinished token');
pass(!check('My dream is to became',false).length,'trailing word still being typed');
hit('My dream is to became','became','become',true);
const positives=[
 ['My goal is to becoming a doctor.','becoming','become'],
 ['My ambition is to works abroad.','works','work'],
 ['Our next step is to started the project.','started','start'],
 ['My job is to teaches English.','teaches','teach'],
 ['Her hope was to travelled abroad.','travelled','travel'],
 ['I tried to went home.','went','go'],
 ['I am planning to studied English.','studied','study'],
 ['I would like to became a doctor.','became','become'],
 ['I really want to becoming a teacher.','becoming','become'],
 ['I hope to becomes a doctor.','becomes','become'],
 ['I forgot to brought my book.','brought','bring'],
 ['She wants to broke the record.','broke','break'],
 ['I was able to spoke English.','spoke','speak'],
 ['It is important to studies English.','studies','study'],
 ['I am happy to met you.','met','meet'],
 ['She asked him to went home.','went','go'],
 ['He wants me to studied English.','studied','study'],
 ['I encouraged my friend to joining the club.','joining','join'],
 ['I am going to studying English.','studying','study'],
 ['I am going to became a teacher.','became','become'],
 ['She decided to not went there.','went','go'],
 ['They went there in order to helped the students.','helped','help'],
 ['I know how to solved the problem.','solved','solve'],
 ['I have to did my homework.','did','do'],
 ['I need to been there.','been','be'],
 ['I want to had a dog.','had','have'],
 ['My aim is to practise English and to learnt new words.','learnt','learn'],
 ['My friend can plays soccer.','plays','play'],
 ['The teacher will explained the rule.','explained','explain'],
 ['The students should studying harder.','studying','study'],
 ['My friend did went to school.','went','go'],
 ['He needs to organized the files.','organized','organize'],
 ['She wants to really understood English.','understood','understand'],
 ['My dream is to forgiven people.','forgiven','forgive']
];
for(const a of positives)hit(...a,false);
const good=[
 'My dream is to become a doctor.','She became a doctor last year.','My goal is to study abroad.',
 'My plan is to be studying English by next month.','I want to have studied all the material by tomorrow.',
 'I hope to be able to speak English.','My friend can play soccer.','The teacher will explain the rule.',
 'I look forward to studying English.','I am looking forward to meeting my friends.',
 'I am used to living in Japan.','I am very used to studying English.','I grew used to living alone.','I got used to working at night.','He became used to waking up early.',
 'They are accustomed to using this system.','I am committed to improving my English.',
 'She is dedicated to supporting working families.','We are opposed to spending more money.',
 'I object to paying extra.','I contribute to protecting the environment.','I admit to making a mistake.',
 'I prefer reading to watching television.','They went from studying to working.',
 'I gave my plan to working families.','She knows the way to parking.','We offer a service to paying members.',
 'I went to meetings.','I am going to swimming practice.','I am going to training.',
 'I went to paid events.','Please go to sent messages.','They returned to broken equipment.','This applies to retired teachers.',
 'The book is related to cooking.','This is the key to solving the problem.',
 'My goal is to found a company.','I want to saw wood.','He wants to fell a tree.','She wants to wound nobody.',
 'I will read the book.','She could have gone.','I did studies of nature.','She did painting last weekend.',
 'The can contained water.','The metal can broke.','His will was written yesterday.',
 'In May studies begin.','Can you play tennis?','I know what to do.','It is important to learn.',
 'We used to go there.','They plan to travel to Japan.','I am happy to help.',
 'I went to left field.','He came to Rose Street.','I need to take a test.','My dream is to become a singer.'
];
for(const s of good)pass(!M.check(s,{final:true}).length,JSON.stringify({s,hits:M.check(s,{final:true})}));
// Enumerate the unambiguous conjugated variants in a known infinitive slot.
// Exclude homographs intentionally rather than treating all generated forms as incorrect.
const validBase=new Set(M.paradigms.map(v=>v[0]));
const variants=new Map();
for(const [lemma,...fs] of M.paradigms)for(const f of fs){
 if(f===lemma||validBase.has(f))continue;
 if(!variants.has(f))variants.set(f,new Set());variants.get(f).add(lemma);
}
const ambiguous=new Set('found saw fell lay wound bound ground rose shed spread bid cast hurt hit cut set put let read run beat cost burst fit shut broadcast forecast upset slit split'.split(' '));
for(const [form,lemmas] of variants){
 if(lemmas.size!==1||ambiguous.has(form))continue;
 const lemma=[...lemmas][0],s='My dream is to '+form+' someday.';
 const hits=M.check(s,{final:false});pass(hits.some(x=>x.original===form&&x.replacement===lemma),JSON.stringify({s,lemma,hits}));
 for(const h of hits)assert.equal(s.slice(h.start,h.end),h.original);
}
pass(P.check('My dream is to became a doctor.',{final:false}).some(x=>x.id.startsWith('morph-')),'shared engine wiring');
console.log('PASS',n,'morphology checks',M.stats);
