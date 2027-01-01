/* PicScribe original teaching data, Phase 2–5. No student writing. */
(function(root){
'use strict';
// Singular and plural noun forms; only used in constrained quantity/subject contexts.
const nouns=`
apple|apples
artist|artists
athlete|athletes
baby|babies
book|books
boy|boys
bus|buses
car|cars
cat|cats
chair|chairs
child|children
city|cities
class|classes
computer|computers
country|countries
cup|cups
day|days
doctor|doctors
dog|dogs
engineer|engineers
family|families
farmer|farmers
flower|flowers
friend|friends
game|games
girl|girls
group|groups
house|houses
idea|ideas
job|jobs
language|languages
lesson|lessons
library|libraries
man|men
member|members
message|messages
minute|minutes
movie|movies
musician|musicians
nurse|nurses
parent|parents
person|people
picture|pictures
player|players
problem|problems
question|questions
room|rooms
school|schools
shop|shops
song|songs
story|stories
student|students
teacher|teachers
team|teams
ticket|tickets
tourist|tourists
train|trains
tree|trees
visitor|visitors
woman|women
worker|workers
year|years
tooth|teeth
foot|feet
mouse|mice
`.trim().split('\n').map(x=>x.split('|'));
// A/an is phonetic; explicit word set deliberately avoids diacritic, acronym and dialect ambiguities.
const vowelArticle='apple orange egg animal elephant umbrella engineer architect artist athlete actor idea interesting important exciting amazing English old elderly excellent unusual unexpected empty easy expensive honest hour honor honorable urgent orange ordinary international indoor ice iceberg airport insect island office open opportunity ocean owl oven essay exercise exam event example answer accident advantage apartment actor afternoon address adult uncle aunt'.split(' ');
const consonantArticle='book boy girl woman man child teacher student doctor notebook dog cat chair computer pencil house garden car bus train bird school university uniform useful usual unique unit union universal European user username one once young yellow year yesterday happy healthy hotel history home history word wonderful wonderful'.split(' ');
const adverbs='always usually often sometimes rarely seldom never normally generally frequently regularly occasionally hardly'.split(' ');
const adjectives='young old elderly little tall short small big large smiling happy busy tired kind friendly new beautiful colorful blue red green white black quiet active energetic cheerful serious clever interesting handsome beautiful local foreign professional junior senior middle-aged'.split(' ');
const massNouns='information advice homework furniture equipment luggage baggage research knowledge traffic progress evidence news feedback'.split(' ');
const gerundVerbs='enjoy avoid finish mind suggest consider practice postpone admit deny risk keep'.split(' ');
const infinitiveVerbs='want hope plan decide promise agree refuse expect learn need choose intend manage offer'.split(' ');
const phraseGroups=[
 ['grammar','A2','文法','文型や語順を確認しましょう。',`
I want you go|I want you to go
I want you come|I want you to come
Please tell me where is it|Please tell me where it is
Do you know where is it|Do you know where it is
I don't know where is it|I don't know where it is
I don't know what is it|I don't know what it is
Do you know who is he|Do you know who he is
Can you tell me what is your name|Can you tell me what your name is
I wonder where does he live|I wonder where he lives
I am living here since|I have been living here since
I am waiting since|I have been waiting since
I am studying English for three years|I have been studying English for three years
I have seen him yesterday|I saw him yesterday
I have visited Japan last year|I visited Japan last year
She has arrived yesterday|She arrived yesterday
He has gone there last week|He went there last week
I was borned|I was born
It is consisted of|It consists of
He is more taller|He is taller
She is more shorter|She is shorter
not as easy than|not as easy as
as fast than|as fast as
the most easiest|the easiest
the most hardest|the hardest
more more difficult|more difficult
less more expensive|less expensive
one of the most important thing is|one of the most important things is
one of my favorite book is|one of my favorite books is
one of my favorite movie is|one of my favorite movies is
a friend of me|a friend of mine
a friend of she|a friend of hers
a friend of he|a friend of his
between you and I|between you and me
for you and I|for you and me
to you and I|to you and me
with you and I|with you and me
to she and me|to her and me
by hisself|by himself
by theirselves|by themselves
each others|each other
I myself am agree|I myself agree
I am not know|I do not know
She is not know|She does not know
I am not understand|I do not understand
I am not think|I do not think
`],
 ['collocation','A2','語法','自然な語の組み合わせを確認しましょう。',`
make a homework assignment every day|do a homework assignment every day
do a reservation|make a reservation
do a phone call|make a phone call
do a complaint|make a complaint
do a promise|make a promise
do an appointment|make an appointment
make a research|do some research
make a progress|make progress
make a good impression to|make a good impression on
make an influence to|have an influence on
give an advice|give some advice
give me informations|give me information
give me an advice|give me some advice
tell to me that|tell me that
said me that|told me that
say me the answer|tell me the answer
explain to me about the meaning|explain the meaning to me
ask to him|ask him
ask to her|ask her
ask to my teacher|ask my teacher
reach to the station|reach the station
reach to the airport|reach the airport
reached to the school|reached the school
wait the bus|wait for the bus
wait the train|wait for the train
look my picture|look at my picture
look this photo|look at this photo
look the picture|look at the picture
look this image|look at this image
watch at the movie|watch the movie
watch at TV|watch TV
listen to about|listen to
hear to music|listen to music
hear to the radio|listen to the radio
take care about him|take care of him
take care about her|take care of her
take care about children|take care of children
look after of|look after
interested about the topic|interested in the topic
interested on|interested in
proud for my team|proud of my team
famous of|famous for
full with water|full of water
responsible of|responsible for
insist to go|insist on going
succeed to pass|succeed in passing
contribute for|contribute to
belong with this group|belong to this group
belong with my school|belong to my school
spend time to read|spend time reading
spend time to study|spend time studying
spent time to study|spent time studying
spend money to books|spend money on books
exchange ideas about with|exchange ideas with
`],
 ['mechanics','A1','表記','英語の表記を確認しましょう。',`
a english book|an English book
I speak english|I speak English
I study english|I study English
I live in japan|I live in Japan
I am japanese|I am Japanese
I like japanese food|I like Japanese food
on monday|on Monday
on tuesday|on Tuesday
on wednesday|on Wednesday
on thursday|on Thursday
on saturday|on Saturday
on sunday|on Sunday
in january|in January
in february|in February
in december|in December
`]
];
// Sense-specific alternatives and examples. Alternatives are proposals, not automatic correctness claims.
// word|POS|context signal (optional)|Japanese sense|alternative(s)|original example
const senses=`
good|a|idea,plan,solution|有益・適切な|sound,practical,valuable|a practical solution
good|a|person,friend,teacher|親切・信頼できる|kind,reliable,considerate|a considerate friend
good|a|food,meal,taste|おいしい|delicious,tasty,enjoyable|a delicious meal
good|a|result,score,performance|優秀な・良い結果|strong,excellent,impressive|an impressive result
bad|a|weather,storm,condition|悪天候・状態が悪い|poor,severe,unfavorable|unfavorable weather
bad|a|idea,decision,choice|望ましくない|unwise,poor,unhelpful|an unwise decision
big|a|city,building,room|物理的に大きい|large,spacious,substantial|a spacious room
big|a|problem,issue,challenge|重大な|major,significant,serious|a major challenge
small|a|room,space,bag|小さい|compact,tiny,limited|a compact bag
small|a|change,amount,difference|わずかな|minor,slight,modest|a slight difference
important|a|decision,role,issue,step|重要な|key,significant,crucial|a crucial step
important|a|person,friend,family|大切な|valued,dear,meaningful|a valued friend
hard|a|problem,task,exam,question|難しい|difficult,challenging,demanding|a challenging task
hard|a|surface,material,stone|硬い|firm,solid,rigid|a rigid material
hard|r|work,study,try,practice|熱心に|diligently,steadily,with effort|study diligently
bright|a|light,room,day,sun|明るい|sunny,well-lit,luminous|a well-lit room
bright|a|student,child,person|賢い|clever,intelligent,quick-witted|a clever student
light|a|bag,weight,box|軽い|lightweight,portable|a lightweight bag
light|n|sun,window,lamp|光|sunlight,illumination,glow|warm sunlight
light|a|meal,breakfast,lunch|軽めの|small,modest|a modest breakfast
easy|a|task,problem,question|簡単な|simple,straightforward,manageable|a manageable task
nice|a|person,friend,teacher|感じのよい|friendly,kind,pleasant|a friendly teacher
nice|a|view,place,weather|快適・美しい|pleasant,lovely,beautiful|a lovely view
interesting|a|book,story,topic|興味深い|engaging,fascinating,intriguing|an engaging story
interesting|a|idea,question|考えさせられる|thought-provoking,insightful|a thought-provoking question
look|v|picture,photo,image|見る|observe,examine,study|examine the photo
look|v|happy,tired,sad|～に見える|appear,seem|appear tired
watch|v|movie,video,television|映像を見る|view,follow|view a video
see|v|scene,photo,picture|目に入る|notice,spot,observe|notice a detail
see|v|point,reason,meaning|理解する|understand,grasp,recognize|grasp the meaning
get|v|gift,message,letter|受け取る|receive,obtain|receive a message
get|v|better,older,tired|状態が変化する|become,grow|become tired
get|v|idea,point,meaning|理解する|understand,grasp|understand the point
make|v|cake,meal,food|作る|prepare,cook,create|prepare a meal
make|v|plan,decision,choice|計画・決定|form,develop,reach|reach a decision
make|v|picture,model,design|制作する|create,produce,construct|create a model
take|v|photo,picture|撮影する|capture,photograph|capture a scene
take|v|bus,train|交通手段を利用する|ride,catch|catch a train
take|v|break,rest|休憩する|pause,rest|pause for a moment
help|v|people,student,person|支援する|assist,support,guide|support students
help|v|problem,issue,difficulty|解決を後押しする|address,alleviate,resolve|address a difficulty
use|v|tool,app,computer,device|利用する|employ,apply,operate|operate a device
use|v|method,strategy,approach|活用する|apply,adopt,implement|adopt a strategy
learn|v|skill,language,English|習得する|acquire,develop,master|acquire a new skill
learn|v|fact,news,information|知る|discover,find out|discover a fact
think|v|idea,opinion,believe|考える・思う|believe,consider,reflect|consider an idea
say|v|word,phrase,sentence|言う|state,express,remark|express an idea
say|v|opinion,claim,argument|主張する|state,argue,maintain|state an opinion
show|v|photo,picture,image|示す|display,illustrate,present|display a picture
show|v|result,evidence,study|結果を示す|indicate,demonstrate,reveal|indicate a result
tell|v|story,experience|語る|relate,recount,describe|recount an experience
explain|v|idea,reason,process|説明する|clarify,describe,illustrate|clarify the reason
change|v|plan,decision|変更する|revise,modify,adjust|revise a plan
change|v|society,world,system|改革する|transform,reshape,alter|transform society
improve|v|skill,English,writing|向上させる|develop,strengthen,refine|refine writing skills
improve|v|situation,condition,quality|改善する|enhance,upgrade,better|enhance quality
problem|n|school,work,life|問題・課題|issue,challenge,difficulty|address a challenge
problem|n|math,question|問題|exercise,question,task|solve a math problem
place|n|town,city,travel|場所|location,destination,site|a travel destination
place|n|home,room,space|空間|space,area,spot|a quiet space
people|n|community,city,school|人々|residents,individuals,community members|local residents
people|n|group,team,event|参加者|participants,members,attendees|event participants
work|n|job,office,career|仕事|employment,occupation,job|find employment
work|n|art,project,writing|作品|piece,creation,production|a piece of art
work|v|team,group,project|取り組む|collaborate,cooperate,contribute|collaborate on a project
happy|a|person,child,friend|幸せ・うれしい|cheerful,delighted,pleased|a cheerful child
sad|a|story,news,event|悲しい|upsetting,unfortunate,sorrowful|upsetting news
beautiful|a|place,view,scene|美しい景色|scenic,picturesque,lovely|a picturesque scene
beautiful|a|art,design,picture|美しい作品|elegant,attractive,striking|an elegant design
different|a|idea,opinion,view|異なる|distinct,contrasting,alternative|an alternative view
different|a|culture,country,language|多様な|diverse,varied,distinct|diverse cultures
difficult|a|task,problem,exam|難しい|challenging,demanding,complex|a demanding task
very|r|important,significant|非常に|highly,extremely,particularly|highly significant
very|r|happy,pleased|とてもうれしい|extremely,really,especially|extremely pleased
`.trim().split('\n').map(x=>{const [word,pos,signals,meaning,alts,example]=x.split('|');return {word,pos,signals:signals.split(','),meaning,alternatives:alts.split(','),example};});
// Rewrite patterns: preserve content, show explicit contrast or concise form.
const rewrites=`
in order to|to|簡潔|不定詞の意味を保って短くする
at this moment in time|at the moment|簡潔|重複表現を整理する
due to the fact that|because|簡潔|理由の接続表現に置き換える
despite the fact that|although|簡潔|譲歩の接続表現に置き換える
in the event that|if|簡潔|条件を簡潔にする
at the present time|currently|簡潔|時を表す語句を短くする
for the reason that|because|簡潔|理由表現を短くする
in spite of the fact that|although|簡潔|譲歩を短くする
with regard to|regarding|簡潔|話題を導入する表現を短くする
in relation to|regarding|簡潔|関連する話題を短く表す
in the near future|soon|簡潔|将来の時を短く表す
at a later time|later|簡潔|時を短く表す
on a regular basis|regularly|簡潔|頻度を短く表す
every single day|every day|簡潔|強調が不要な場合は短くする
at all times|always|簡潔|頻度を短く表す
in a careful manner|carefully|簡潔|様態を副詞で表す
in a quick manner|quickly|簡潔|様態を副詞で表す
in a slow manner|slowly|簡潔|様態を副詞で表す
make a decision|decide|簡潔|動詞で簡潔に表す
give an explanation|explain|簡潔|動詞で簡潔に表す
provide assistance|assist|簡潔|動詞で簡潔に表す
conduct an investigation|investigate|簡潔|動詞で簡潔に表す
have a discussion about|discuss|簡潔|動詞で簡潔に表す
have a conversation with|talk with|簡潔|動詞で簡潔に表す
make an improvement to|improve|簡潔|動詞で簡潔に表す
take into consideration|consider|簡潔|動詞で簡潔に表す
reach a conclusion|conclude|簡潔|動詞で簡潔に表す
a large number of|many|やさしく|数量表現を簡単にする
a small number of|a few|やさしく|数量表現を簡単にする
a considerable amount of|a lot of|やさしく|数量表現を簡単にする
a great deal of|a lot of|やさしく|数量表現を簡単にする
a significant number of|many|やさしく|数量表現を簡単にする
in addition to|as well as|やさしく|追加の表現を見直す
for instance|for example|やさしく|例示をわかりやすくする
nevertheless|however|やさしく|逆接をわかりやすくする
consequently|as a result|やさしく|結果をわかりやすくする
approximately|about|やさしく|概数を簡単に表す
frequently|often|やさしく|頻度を簡単に表す
purchase|buy|やさしく|購入の表現を簡単にする
commence|begin|やさしく|始めるという動詞を簡単にする
obtain|get|やさしく|獲得を簡単に表す
assist|help|やさしく|支援を簡単に表す
utilize|use|やさしく|利用を簡単に表す
reside|live|やさしく|居住を簡単に表す
demonstrate|show|やさしく|示すことを簡単に表す
in my opinion|from my perspective|フォーマル|書き手の視点を示す
I think that|I believe that|フォーマル|考えを明示する
for example|for instance|フォーマル|例示の表現を変える
`.trim().split('\n').map(x=>{const [source,replacement,mode,note]=x.split('|');return {source,replacement,mode,note};});
const phrases=phraseGroups.flatMap(([group,level,category,note,lines])=>lines.trim().split('\n').map(s=>{const [source,replacement]=s.split('|');return {id:'advanced-'+group+'-'+source.toLowerCase().replace(/[^a-z0-9]+/g,'-'),source,replacement,category,note,level,confidence:'check'};}).filter(r=>r.source!==r.replacement));
root.PicScribeAdvancedData={nouns,vowelArticle:[...new Set(vowelArticle)],consonantArticle:[...new Set(consonantArticle)],adverbs,adjectives,massNouns,gerundVerbs,infinitiveVerbs,phrases,senses,rewrites};
if(typeof module!=='undefined')module.exports=root.PicScribeAdvancedData;
})(globalThis);
