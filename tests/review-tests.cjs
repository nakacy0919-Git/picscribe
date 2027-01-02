const assert=require('node:assert/strict');
require('../js/navigator/language.js');
require('../js/navigator/assist.js');
require('../js/navigator/review.js');
const review=global.PicScribeReview;
const examples=[
 ['I think a dream always makes people forward to the path.','makes people forward to the path','helps people move forward along their path','usage'],
 ['He go to school.','He go','He goes','grammar'],
 ['She can goes to school.','can goes','can go','grammar'],
 ['I enjoy to read books.','enjoy to read','enjoy reading','grammar'],
 ['She made me to study.','made me to study','made me study','grammar'],
 ['My teacher encouraged me study harder.','encouraged me study','encouraged me to study','grammar'],
 ['I have went to Tokyo.','have went','have gone','grammar'],
 ['Yesterday I go to school.','Yesterday I go','Yesterday I went','grammar'],
 ['They likes sports.','They likes','They like','grammar'],
 ['I have 15 years old.','I have 15 years old','I am 15 years old','grammar'],
 ['This book is more better.','more better','better','grammar'],
 ['I want to become a musican.','musican','musician','spelling'],
 ['She makes homework.','makes homework','does homework','usage'],
 ['I listen music every day.','listen music','listen to music','usage'],
 ['I am interested about science.','interested about','interested in','usage'],
 ['We discussed about the issue.','discussed about','discussed','usage'],
 ['In my opinion I think education matters.','In my opinion I think','I think','clarity'],
 ['We need many informations.','informations','information','grammar'],
 ['I am looking forward to meet you.','forward to meet','forward to meeting','grammar'],
 ['I want to become a teacher. One reason si that','si','is','spelling'],
 ['I want to going to school.','want to going','want to go','grammar'],
 ['She likes very much music.','She likes very much music','She likes music very much','usage'],
 ['I have a apple.','a apple','an apple','grammar'],
 ['I agree because of it is helpful.','because of it is','because it is','grammar'],
 ['I want become a teacher.','I want become','I want to become','grammar'],
 ['He don’t like fish.','He don’t',"He doesn't",'grammar'],
 ['She decided to went home.','decided to went','decided to go','grammar'],
 ['I will can swim.','will can','will be able to','grammar'],
 ['We participated the event.','participated the event','participated in the event','usage'],
 ['She suggested me to learn.','suggested me to learn','suggested that I learn','usage'],
 ['I went to there.','went to there','went there','usage'],
 ['I have one of my friend here.','one of my friend','one of my friends','grammar']
];
for(const [value,original,replacement,category] of examples){
 const found=review.analyze(value);
 assert(found.some(x=>x.original.includes(original)&&x.replacement.includes(replacement)&&x.category===category),JSON.stringify({value,found}));
 for(const x of found)assert.equal(value.slice(x.start,x.end),x.original);
}
const valid=[
 'I think a dream always helps people move forward along their path.',
 'I want to become a doctor. My teacher inspired me.',
 'I want to become a doc',
 'I enjoy reading books.',
 'He goes to school every day.',
 'If she were here, we would be happy.',
 'The book is very delicious.', // grammar fine; semantic judgments are not guaranteed offline
 'I am like my father.',
 'I am interested in study.',
 'The book makes people forward messages.',
 'We got a decision from the court.',
 'She made a speech.',
 'I do reading every day.',
 'I want swimming lessons.',
 'I have bought a new book.',
 'She read a book yesterday.',
 'We make friends with people.',
 'We take a picture.',
 'They take a question from the audience.',
 'I need to make progress in English.',
 'My dream is to become a musician. One reason is that',
 'I want to go home.',
 'I can speak English.',
 'They study English.',
 'We have an important meeting.',
 'I look forward to meeting you.'
];
for(const s of valid)assert.deepEqual(review.analyze(s),[],s);
assert.equal(review.analyze('I have a apple').length,0);
assert.equal(review.analyze('I have a apple',{complete:true})[0].replacement,'an apple');
assert(review.contentHints('I like dogs. I do not like dogs.',{complete:true}).some(x=>x.id==='contrasting-claims'));
assert(review.contentHints('I want to learn English. I want to learn English.').some(x=>x.id==='duplicate-sentence'));
assert(review.contentHints('Because I like helping people.',{complete:true}).some(x=>x.id==='dependent-clause'));
assert.deepEqual(review.contentHints('I want to study English.'),[]);
assert(review.ruleCount>=45);
console.log('PicScribe local review: '+examples.length+' correction examples, '+valid.length+' valid/unfinished examples and content scenarios passed; '+review.ruleCount+' rule families.');
