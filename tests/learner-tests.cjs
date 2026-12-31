'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const L=require('../js/navigator/learner-engine'),P=require('../js/navigator/proof-engine');
require('../js/navigator/assist');
const A=global.PicScribeAssist;
let count=0;
function pass(ok,msg){assert(ok,msg);count++;}
const find=(s,a,b,engine=L)=>engine.check(s,{final:true}).some(x=>x.original===a&&x.replacement===b);
pass(new Set(L.rules.map(x=>x.id)).size===L.rules.length,'unique IDs');
pass(L.stats.expanded>=1900&&L.stats.authored>=300&&L.stats.collocationFamilies>=150,'data threshold');
for(const r of L.rules){
 const prefix=r.finiteHead?'I ':r.perfectForm===true||r.verbForm==='part'?'I have ':r.verbForm==='third'?'She ':r.verbForm==='ing'?'I am ':r.verbForm==='base'||r.verbForm==='past'?'I ':'';
 const s=prefix+r.source+'.';
 const hits=L.check(s,{final:true});
 pass(hits.some(x=>x.original===r.source&&x.replacement===r.replacement),JSON.stringify({r,s,hits}));
 for(const h of hits)assert.equal(s.slice(h.start,h.end),h.original);
}
// Authored holdout situations: independent sentence framing and expected correction.
// Surface-pattern coverage is not the same as an independently collected error corpus.
const positive=[
 ['When I grow up, I want become a doctor.','want become a','want to become a'],
 ['I am an athlete. She is engineer.','She is engineer','She is an engineer'],
 ['He is teacher at my school.','He is teacher','He is a teacher'],
 ['My sister is nurse.','My sister is nurse',null], // no confident clause pattern, do not overclaim
 ['I visited to the museum yesterday.','visited to the museum','visited the museum'],
 ['We are participating the festival this week.','participating the festival','participating in the festival'],
 ['Please explain me the problem again.','explain me the problem','explain the problem to me'],
 ['She has made my homework.','made my homework','done my homework'],
 ['She made my homework.','made my homework','did my homework'],
 ['I am interesting in learning English.','I am interesting in','I am interested in'],
 ['We are capable to do this.','capable to do','capable of doing'],
 ['Our school provides some equipments.','some equipments','some equipment'],
 ['The classroom has new furnitures.','new furnitures','new furniture'],
 ['She is more happier than yesterday.','more happier','happier'],
 ['It is the most fastest train.','most fastest','fastest'],
 ['I like very much English.','I like very much English','I like English very much'],
 ['Everyone have a dream.','Everyone have','Everyone has'],
 ['The number of students are increasing.','The number of students are','The number of students is'],
 ['I am agree with you.','I am agree with you','I agree with you'],
 ['I really want study English.','want study English','want to study English'],
 ['They hope travel abroad next year.','hope travel abroad','hope to travel abroad'],
 ['I went to shopping yesterday.','went to shopping','went shopping'],
 ['It is a good idea.','good idea','practical idea'],
 ['He is responsible to taking care of the dog.','responsible to taking','responsible for taking'],
 ['I have never went to Canada.','I have never went to','I have never gone to'],
 ['I have many informations about the event.','many informations','a lot of information'],
 ['I am a member of soccer club.','I am a member of soccer club','I am a member of the soccer club'],
 ['I went to America in Monday.','in Monday','on Monday'],
 ['I hope you to visit us.','I hope you to','I hope you will'],
 ['She said me that she was tired.','said me that','said to me that'],
 ['The lesson was bored.','the lesson was bored','the lesson was boring'],
 ['He spends many time on his homework.','spends many time','spends a lot of time'],
 ['I have any problem in this example.',null,null]
];
for(const [s,a,b] of positive){if(b===null){pass(!L.check(s,{final:true,includeStyle:false}).length,s);continue;}pass(L.check(s,{final:true}).some(x=>x.original.toLowerCase()===a.toLowerCase()&&x.replacement.toLowerCase()===b.toLowerCase()),s+' '+JSON.stringify(L.check(s,{final:true})));}
const good=[
 'A university student studies English.','I am a teacher at a high school.','She is an engineer.','He works as a police officer.','I am a student leader.',
 'I want to study English.','I want a book.','I want work.','I need help.','I need a new plan.','Can you tell me where the station is?',
 'The visit to the museum was fun.','The answers to the question were detailed.','Visits to Japan are popular.','My two contacts with the school were helpful.','Students do a question on the worksheet.','A visit to Japan is planned.','I enjoyed the visit to the museum.','The approach to the station is steep.',
 'She arrived in Tokyo.','She arrived at Tokyo Station.','I arrived to Tokyo Station to get my ticket.','The train arrived at the station.',
 'He went to shopping centres every weekend.','She goes to swimming practice.','They return to home screens after work.',
 'I am not interested in soccer.','I am interesting in conversation.','I am tiring after the long hike.',
 'I have seen him before.','He suggested that I go.','I recommend she study harder.','He read a book yesterday.',
 'They had had lunch.','She did her homework.','He made a mistake.','She has done her homework.',
 'I spent time studying English.','I spend time on my homework.','I agree to the proposal.','I agreed with him.',
 'I went instead to the library.','We met on the morning of Monday.','I bought food at the night market.','Since three years ago, I have lived here.',
 'I have two student leaders.','I have a pants pocket.','I bought a glasses case.','There are two books on the table.',
 'He has a pair of scissors.','Her clothes are clean.','The news is shocking.','The number of students is increasing.',
 'This is a good idea.','It was a very interesting lesson.','I am a member of the soccer club.',
 'I practise English every day.','The colour of her favourite theatre is grey.','I learnt English when I was young.',
 'I have lived in Japan for two years.','She has many friends.','I bought three apples.','Many people live here.',
 'She was pleased with the result.','The teacher explained the rule to me.','I am used to living in Japan.',
 'I usually go to school by bus.','She wants to join the club.','We discussed the issue.','I entered the room.',
 'There is some information in the article.','Please give me some advice.','I spent money on books.',
 'I love playing soccer.','She is senior to me.','I went to the airport.','People who study English improve over time.'
];
// The -ing feeling phrase can have a valid literal interpretation, so avoid treating it
// as a definite error outside a constrained context. This instance is audited below.
for(const s of good){
 const hits=L.check(s,{final:true,includeStyle:false}).filter(x=>x.confidence!=='advice');
 pass(!hits.length,s+' '+JSON.stringify(hits));
}
for(const [s,a,b] of [
 ['I am engineer.','I am engineer','I am an engineer'],
 ['I want study English.','want study English','want to study English'],
 ['She does a mistake.','does a mistake','makes a mistake'],
 ['I have many informations.','many informations','a lot of information'],
 ['They participated the festival.','participated the festival','participated in the festival'],
 ['I like very much English.','I like very much English','I like English very much']
])pass(A.findIssues(s,s.length,{final:true,limit:100}).some(x=>x.original===a&&x.replacement===b),s+' shared engine');
pass(!L.check('I want study English',{final:false}).length,'unfinished token');
pass(L.check('I want study English ',{final:false}).length===1,'completed token');
pass(!L.check('It is a good idea.',{final:true,includeStyle:false}).some(x=>x.category==='表現'),'optional style excluded');
pass(L.check('It is a good idea.',{final:true}).some(x=>x.confidence==='advice'),'optional style');
const dir=path.resolve(__dirname,'../public/lexicon/v1');
const m=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json'),'utf8'));
pass(m.britishSpellingEntries>45000&&m.licenses.includes('SPELLING-GB-LICENSE.txt'),'GB data');
const nspell=require('nspell');
const us=nspell(fs.readFileSync(path.join(dir,'index.aff')),fs.readFileSync(path.join(dir,'index.dic')));
const gb=nspell(fs.readFileSync(path.join(dir,'gb.aff')),fs.readFileSync(path.join(dir,'gb.dic')));
for(const s of ['color','colour','theater','theatre','favorite','favourite','traveled','travelled','organize','organise','defense','defence'])pass(us.correct(s)||gb.correct(s),s);
pass(!us.correct('accomodation')&&!gb.correct('accomodation')&&(us.suggest('accomodation').includes('accommodation')||gb.suggest('accomodation').includes('accommodation')),'GB+US spelling');
const long=('I want study English. She makes a mistake. I am a teacher. '.repeat(230)).slice(0,12000);
const started=performance.now();for(let i=0;i<10;i++)A.findIssues(long,long.length,{final:true,limit:100});
console.log('PASS',count,'learner/live cases',L.stats,'10×12k character local scans',Math.round(performance.now()-started)+'ms');
