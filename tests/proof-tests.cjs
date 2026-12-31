const assert=require('node:assert/strict');
const data=require('../js/navigator/proof-data.js');
const proof=require('../js/navigator/proof-engine.js');
require('../js/navigator/assist.js');
const check=(s,final=true)=>global.PicScribeAssist.findIssues(s,s.length,{final,limit:250});
let passed=0;
assert.equal(new Set(data.phrases.map(r=>r.id)).size,data.phrases.length,'unique stable phrase IDs');
assert(data.phrases.every(r=>r.source&&r.replacement&&r.note&&r.level));
assert.equal(new Set(data.spelling.map(r=>r[1].toLowerCase())).size,data.spelling.length,'unique spelling errors');
function positive(s,original,replacement){
 const hits=check(s);
 assert(hits.some(x=>x.original===original&&x.replacement===replacement),JSON.stringify({s,original,replacement,hits}));passed++;
 for(const h of hits)assert.equal(s.slice(h.start,h.end),h.original);
}
function negative(s){assert.deepEqual(check(s),[],s);passed++;}
for(const r of data.phrases)positive(r.source+'.',r.source,r.replacement);
for(const [correct,wrong] of data.spelling)positive('This is '+wrong+'.',wrong,correct);
for(const [base,third,past,part] of data.verbs){
 if(base!==past)positive('She '+base+' every day.',base,third);
 positive('They '+third+' every day.',third,base);
 positive('She can '+third+' today.',third,base);
}
for(const [s,a,b] of [
 ['She are drinking coffee.','are','is'],['A woman drink coffee.','drink','drinks'],['He is eat breakfast.','eat','eating'],
 ['I have went home.','went','gone'],['She has wrote a letter.','wrote','written'],['I did went home.','went','go'],
 ['He don’t play soccer.','don’t',"doesn't"],['I can to swim.','can to','can'],['A man is drinking a coffee. i am watching.','i','I'],
 ['I love love music.','love love','love'],['I have 15 years old.','I have 15 years old','I am 15 years old']
])positive(s,a,b);
for(const s of [
 'She is drinking coffee.','A woman drinks coffee.','They play tennis.','He read a book yesterday.','I suggest he play tennis.','I wish she were here.',
 'She is close to me.','The door is open.','She can play soccer.','She could have gone.','She has written a letter.',
 'I have a left hand.','I do studies of nature.','The answer to the question is yes.','I will read this book.','I prefer travelling.',
 'I enjoyed reading.','We are in the library.','I had had lunch.','I think that that is correct.','This is my favorite color.',
 'She is a university student.','We waited for an hour.','I like him because he is kind.','She has a book.','She has gotten better.'
])negative(s);
assert.equal(check('She can goe',false).length,0);passed++;
assert.equal(check('She can goes',false).length,0);passed++;
positive('She can goes','goes','go');
assert.equal(proof.check('due to the fact that',{final:true,includeStyle:false}).length,0);passed++;
assert.equal(check('My dream is to become a musician. One reason si that',false).length,1);passed++;
assert.equal(check('I want to become a doc',false).length,0);passed++;
console.log('PASS',passed,'individual positive/negative cases; data',proof.stats);
