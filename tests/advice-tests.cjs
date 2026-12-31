const assert=require('node:assert/strict');
const G=require('../js/navigator/context-grammar');
const W=require('../js/navigator/writing-advice');
const P=require('../js/navigator/proof-engine');
require('../js/navigator/assist');
let n=0;const test=(v,msg)=>{assert(v,msg);n++;};
const check=(s,options={})=>global.PicScribeAssist.findIssues(s,s.length,{final:true,limit:100,...options});
for(const [s,a,b] of [
 ['I prefereed to travel.','prefereed','preferred'],
 ['I prefered to stay home.','prefered','preferred'],
 ['I am interested in learn English.','learn','learning'],
 ['She is good at play tennis.','play','playing'],
 ['I look forward to visit Kyoto.','visit','visiting'],
 ['I am used to live in Japan.','live','living'],
 ['He succeeded in finish the work.','finish','finishing'],
 ['I prefer coffee than tea.','than','to'],
 ['I prefer traveling abroad than traveling locally.','than','to'],
 ['Yesterday I go to school.','go','went'],
 ['Last Monday she visits Kyoto.','visits','visited'],
 ['I have visited Kyoto yesterday.','have visited','visited'],
 ['We have bought tickets last week.','have bought','bought'],
 ['My dream is to became a doctor.','became','become']
]){const hits=check(s);test(hits.some(x=>x.original===a&&x.replacement===b),s+' '+JSON.stringify(hits));for(const x of hits)test(s.slice(x.start,x.end)===x.original,'offset');}
for(const s of [
 'I prefer to travel.','I preferred to travel.','I prefer coffee to tea.','I prefer coffee over tea.','I prefer traveling abroad to traveling locally.',
 'I am interested in learning English.','I am used to living in Japan.','The tool is used to make a hole.','I used to live in Japan.',
 'She is good at playing tennis.','I have lived here since yesterday.','Yesterday I went to school.','I will go tomorrow.',
 'I have visited Japan.','They work at school every day.','He reads a book every day.','I work with my friends.','She is interested in work.'
])test(G.check(s,{final:true}).length===0,s+' '+JSON.stringify(G.check(s,{final:true})));
for(const [s,a,b,type] of [
 ['I want to get better at English.','I want to get better at English','I want to improve my English','自然な表現'],
 ['I like traveling better than staying home.','I like traveling better than staying home.','I prefer traveling to staying home.','パラフレーズ'],
 ['I think that traveling is fun.','I think that','In my opinion,','言い換え'],
 ['I need to study in order to pass.','in order to','to','簡潔さ'],
 ['We saw a big change.','a big change','a major change','語彙・フォーマル'],
 ['Because I enjoy English, I study every day.','Because I enjoy English, I study every day.','I study every day because I enjoy English.','パラフレーズ']
]){const hits=check(s);test(hits.some(x=>x.original===a&&x.replacement===b&&x.adviceType===type&&x.confidence==='advice'),s+' '+JSON.stringify(hits));test(!P.check(s,{final:true,includeStyle:false}).some(x=>x.adviceType),s+' style off');}
test(!W.check('I want to get better at English',{final:false}).length,'unfinished phrase');
test(!W.check('I think that that is correct.').length,'repeated complement not flagged');
test(!W.check('I prefer to travel.').length,'valid preference');
test(W.tips('I prefer traveling abroad.',{topic:'Travel locally or abroad?'}).some(x=>x.id==='reason'),'automatic reason');
test(W.tips('I prefer traveling abroad.',{topic:'Travel locally or abroad?'}).some(x=>x.id==='contrast'),'automatic contrast');
test(!W.tips('I prefer traveling abroad because I enjoy meeting people.').some(x=>x.id==='reason'),'no redundant advice');
test(W.tips('A woman is drinking coffee.',{picture:true}).some(x=>x.id==='photo-location'),'photo coaching');
test(W.tips('I study English. I like it very much. I practice every day.').some(x=>x.id==='repeated-start'),'varied openings');
test(!W.tips('I want to').length,'in-progress tips');
test(W.rewrite('I like traveling better than staying home.','パラフレーズ').some(x=>x.text==='I prefer traveling to staying home.'),'manual paraphrase');
test(W.rewrite('I want to get better at English.','自然な表現').some(x=>x.text==='I want to improve my English.'),'manual natural');
test(W.rewrite('We need to hurry in order to arrive on time.','簡潔').some(x=>x.text==='We need to hurry to arrive on time.'),'manual brief');
for(const r of W.patterns){const s=r.source;const mode={'簡潔さ':'簡潔','自然な表現':'自然な表現','語彙・フォーマル':'フォーマル','言い換え':'パラフレーズ','やさしく':'やさしく'}[r.kind];test(W.rewrite(s,mode).some(x=>x.text.toLowerCase()===r.replacement.toLowerCase()),'rewrite: '+s);}
const data=new Map();global.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
test(W.saveCustom([{source:'teamwork',replacement:'collaboration',note:'Use in a formal essay.'},{source:'study abroad',note:'Add a reason.'}]),'save custom');
test(W.check('Teamwork is important.').some(x=>x.adviceType==='登録アドバイス'&&x.replacement==='Collaboration'),'custom replacement');
test(W.tips('I want to study abroad.').some(x=>x.note==='Add a reason.'),'custom tip');
test(W.saveCustom([])&&W.custom().length===0,'delete custom');
console.log('PASS',n,'context, paraphrase, live advice and custom rule checks',G.stats,W.stats);
