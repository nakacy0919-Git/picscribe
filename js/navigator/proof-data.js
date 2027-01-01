/* PicScribe original English learning rules, v1.
 * Data is authored for this project; no commercial checker data or student writing.
 * Format: id, category, CEFR teaching level, confidence, source, replacement, Japanese explanation.
 * Verb tuples: base | third-person singular | past | past participle | -ing.
 */
(function(root){
'use strict';
const verbs=`
accept|accepts|accepted|accepted|accepting
achieve|achieves|achieved|achieved|achieving
add|adds|added|added|adding
agree|agrees|agreed|agreed|agreeing
answer|answers|answered|answered|answering
arrive|arrives|arrived|arrived|arriving
ask|asks|asked|asked|asking
become|becomes|became|become|becoming
begin|begins|began|begun|beginning
believe|believes|believed|believed|believing
borrow|borrows|borrowed|borrowed|borrowing
bring|brings|brought|brought|bringing
build|builds|built|built|building
buy|buys|bought|bought|buying
call|calls|called|called|calling
carry|carries|carried|carried|carrying
catch|catches|caught|caught|catching
change|changes|changed|changed|changing
choose|chooses|chose|chosen|choosing
clean|cleans|cleaned|cleaned|cleaning
close|closes|closed|closed|closing
come|comes|came|come|coming
cook|cooks|cooked|cooked|cooking
create|creates|created|created|creating
dance|dances|danced|danced|dancing
decide|decides|decided|decided|deciding
describe|describes|described|described|describing
develop|develops|developed|developed|developing
discover|discovers|discovered|discovered|discovering
do|does|did|done|doing
draw|draws|drew|drawn|drawing
drink|drinks|drank|drunk|drinking
drive|drives|drove|driven|driving
eat|eats|ate|eaten|eating
enjoy|enjoys|enjoyed|enjoyed|enjoying
explain|explains|explained|explained|explaining
fall|falls|fell|fallen|falling
feel|feels|felt|felt|feeling
find|finds|found|found|finding
finish|finishes|finished|finished|finishing
fly|flies|flew|flown|flying
forget|forgets|forgot|forgotten|forgetting
get|gets|got|got|getting
give|gives|gave|given|giving
go|goes|went|gone|going
grow|grows|grew|grown|growing
have|has|had|had|having
hear|hears|heard|heard|hearing
help|helps|helped|helped|helping
hope|hopes|hoped|hoped|hoping
improve|improves|improved|improved|improving
invite|invites|invited|invited|inviting
join|joins|joined|joined|joining
keep|keeps|kept|kept|keeping
know|knows|knew|known|knowing
learn|learns|learned|learned|learning
leave|leaves|left|left|leaving
like|likes|liked|liked|liking
listen|listens|listened|listened|listening
live|lives|lived|lived|living
look|looks|looked|looked|looking
lose|loses|lost|lost|losing
love|loves|loved|loved|loving
make|makes|made|made|making
meet|meets|met|met|meeting
move|moves|moved|moved|moving
need|needs|needed|needed|needing
open|opens|opened|opened|opening
organize|organizes|organized|organized|organizing
pass|passes|passed|passed|passing
pay|pays|paid|paid|paying
plan|plans|planned|planned|planning
play|plays|played|played|playing
practice|practices|practiced|practiced|practicing
prepare|prepares|prepared|prepared|preparing
protect|protects|protected|protected|protecting
read|reads|read|read|reading
remember|remembers|remembered|remembered|remembering
return|returns|returned|returned|returning
ride|rides|rode|ridden|riding
run|runs|ran|run|running
say|says|said|said|saying
see|sees|saw|seen|seeing
sell|sells|sold|sold|selling
send|sends|sent|sent|sending
share|shares|shared|shared|sharing
show|shows|showed|shown|showing
sing|sings|sang|sung|singing
sit|sits|sat|sat|sitting
sleep|sleeps|slept|slept|sleeping
speak|speaks|spoke|spoken|speaking
spend|spends|spent|spent|spending
stand|stands|stood|stood|standing
start|starts|started|started|starting
stop|stops|stopped|stopped|stopping
study|studies|studied|studied|studying
support|supports|supported|supported|supporting
swim|swims|swam|swum|swimming
take|takes|took|taken|taking
talk|talks|talked|talked|talking
teach|teaches|taught|taught|teaching
tell|tells|told|told|telling
think|thinks|thought|thought|thinking
travel|travels|traveled|traveled|traveling
try|tries|tried|tried|trying
understand|understands|understood|understood|understanding
use|uses|used|used|using
visit|visits|visited|visited|visiting
wait|waits|waited|waited|waiting
walk|walks|walked|walked|walking
want|wants|wanted|wanted|wanting
wash|washes|washed|washed|washing
watch|watches|watched|watched|watching
wear|wears|wore|worn|wearing
win|wins|won|won|winning
work|works|worked|worked|working
write|writes|wrote|written|writing
`.trim().split('\n').map(x=>x.split('|'));
const groups=[
['verb-form','A1','文法','動詞の形・語順を確認しましょう。',`
I am agree|I agree
I am want to|I want to
want go to|want to go to
want become a|want to become a
would like go|would like to go
would like visit|would like to visit
enjoy to play|enjoy playing
enjoy to read|enjoy reading
enjoy to study|enjoy studying
enjoy to watch|enjoy watching
enjoy to listen|enjoy listening
finish to write|finish writing
finish to read|finish reading
avoid to make|avoid making
avoid to use|avoid using
look forward to see you|look forward to seeing you
look forward to meet you|look forward to meeting you
look forward to hear from you|look forward to hearing from you
`],
['preposition','A2','語法','この意味では、動詞・形容詞と前置詞の組み合わせを確認しましょう。',`
listen music|listen to music
listening music|listening to music
listens music|listens to music
listened music|listened to music
depend of|depend on
depends of|depends on
dependent of|dependent on
interested about|interested in
interested at|interested in
good in math|good at math
good at play soccer|good at playing soccer
afraid from|afraid of
married with him|married to him
married with her|married to her
arrive to the station|arrive at the station
arrived to the station|arrived at the station
arrive to school|arrive at school
arrived to school|arrived at school
go to abroad|go abroad
went to abroad|went abroad
go to home|go home
went to home|went home
come to here|come here
come to there|come there
enter to the room|enter the room
entered to the room|entered the room
discuss about the problem|discuss the problem
discuss about this issue|discuss this issue
discussed about the topic|discussed the topic
explain me the reason|explain the reason to me
explain me how|explain to me how
explained me the meaning|explained the meaning to me
participate to the event|participate in the event
participated to the event|participated in the event
take part to|take part in
focus in studying|focus on studying
pay attention for|pay attention to
thank you for help me|thank you for helping me
`],
['plural','A1','文法','数量表現に合わせて名詞の形を確認しましょう。',`
one of my friend|one of my friends
one of the student|one of the students
one of the book|one of the books
one of my hobby|one of my hobbies
this books|these books
much people|many people
much students|many students
many informations|a lot of information
many advices|much advice
an information|some information
an advice|some advice
a lot of informations|a lot of information
a lot of advices|a lot of advice
a lot of homeworks|a lot of homework
`],
['article','A1','文法','冠詞 a/an は後ろの語の発音に合わせます。',`
a apple|an apple
a orange|an orange
a egg|an egg
a animal|an animal
a interesting idea|an interesting idea
a important step|an important step
a umbrella|an umbrella
a engineer|an engineer
a hour|an hour
a honest person|an honest person
a excellent student|an excellent student
a old man|an old man
an dog|a dog
an cat|a cat
an book|a book
an teacher|a teacher
an university|a university
an uniform|a uniform
an useful tool|a useful tool
an European country|a European country
an young woman|a young woman
`],
['comparison','A2','文法','比較級・最上級の形や接続語を確認しましょう。',`
more better|better
more easier|easier
more faster|faster
more cheaper|cheaper
more smaller|smaller
more bigger|bigger
more happier|happier
more worse|worse
most biggest|biggest
most best|best
most easiest|easiest
most fastest|fastest
as big than|as big as
as easy than|as easy as
as tall than|as tall as
better then me|better than me
`],
['word-choice','A2','語法','意味に合った定型表現を確認しましょう。',`
make my homework|do my homework
do a mistake|make a mistake
did a mistake|made a mistake
do a decision|make a decision
do an effort|make an effort
I have 15 years old|I am 15 years old
I have 16 years old|I am 16 years old
I have 17 years old|I am 17 years old
I have 18 years old|I am 18 years old
I am interesting in|I am interested in
I am exciting about|I am excited about
I was exciting about|I was excited about
I felt exciting about|I felt excited about
`],
['irregular','A2','文法','不規則動詞・不規則複数形の形を確認しましょう。',`
I goed|I went
you goed|you went
she goed|she went
he goed|he went
they goed|they went
we goed|we went
I eated|I ate
she eated|she ate
he eated|he ate
they eated|they ate
we eated|we ate
I buyed|I bought
she buyed|she bought
he buyed|he bought
they buyed|they bought
I writed|I wrote
she writed|she wrote
he writed|he wrote
they writed|they wrote
I taked|I took
she taked|she took
he taked|he took
they taked|they took
I feeled|I felt
she feeled|she felt
he feeled|he felt
they feeled|they felt
I maked|I made
she maked|she made
he maked|he made
they maked|they made
I finded|I found
she finded|she found
he finded|he found
they finded|they found
I knowed|I knew
she knowed|she knew
he knowed|he knew
they knowed|they knew
I bringed|I brought
she bringed|she brought
he bringed|he brought
they bringed|they brought
I thinked|I thought
she thinked|she thought
he thinked|he thought
they thinked|they thought
I sended|I sent
she sended|she sent
he sended|he sent
they sended|they sent
I teached|I taught
she teached|she taught
he teached|he taught
they teached|they taught
I telled|I told
she telled|she told
he telled|he told
they telled|they told
I gived|I gave
she gived|she gave
he gived|he gave
they gived|they gave
I swimmed|I swam
she swimmed|she swam
he swimmed|he swam
they swimmed|they swam
childrens|children
womans are|women are
mans are|men are
two foots|two feet
two tooths|two teeth
three foots|three feet
three tooths|three teeth
`],
['conjunction','B1','文法','接続表現の組み合わせを見直しましょう。',`
although but|although
despite of the rain|despite the rain
in spite the rain|in spite of the rain
even although|even though
regardless the result|regardless of the result
according me|in my opinion
according to my opinion|in my opinion
on the other hands|on the other hand
in the other hand|on the other hand
for examples|for example
in my opinions|in my opinion
as a results|as a result
`],
['clarity','B1','表現','意味を保ったまま簡潔にする候補です。文脈に応じて選んでください。',`
in my personal opinion|in my opinion
the reason why is because|the reason is that
at this moment in time|at the moment
in order to be able to|to be able to
due to the fact that|because
for the purpose of learning|to learn
`]
];
const phrases=groups.flatMap(([group,level,category,note,lines])=>lines.trim().split('\n').map((s,i)=>{const [source,replacement]=s.split('|');return {id:group+'-'+source.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),group,level,category,note,source,replacement,confidence:category==='表現'?'advice':'check'};}).filter(r=>r.source!==r.replacement));
const spelling=`
preferred:prefereed
preferred:prefered
preferring:prefering
referred:refered
referring:refering
occurred:occured
occurring:occuring
succeeded:suceeded
successful:succesful
necessary:neccessary
separate:seperate
comfortable:comfertable
traveling:travellingg
abbreviation:abreviation
accommodation:accomodation
according:acording
across:accross
address:adress
admission:admision
adventure:adveture
advertisement:advertisment
afternoon:afternon
although:althoug
announcement:anouncement
apartment:appartment
appearance:appearence
application:aplication
appointment:apointment
appreciate:apreciate
argument:arguement
attention:atention
available:availble
average:avarage
basically:basicly
beginner:beginer
breakfast:brekfast
business:buisness
calendar:calender
campaign:campain
capital:capitol
career:carear
category:catagory
celebrate:celeberate
challenge:chalenge
character:charactor
chocolate:choclate
citizen:citisen
classroom:clasroom
college:colege
colleague:coleague
comfortable:comfortble
committee:commitee
competition:competiton
completely:completly
conclusion:conclution
condition:conditon
confident:confidant
connection:conection
consider:considar
conversation:conversaton
courage:corage
creative:creativ
culture:cultre
curious:curios
decision:desicion
department:departmant
description:discription
development:developement
dictionary:dictionery
disappear:dissappear
distance:distence
economy:ecomony
effective:efective
efficient:efficent
elementary:elementry
employee:employe
encourage:encorage
especially:especialy
excellent:excelent
explanation:explaination
favorite:favorate
February:Febuary
foreign:foriegn
fortunately:fortunatly
forward:forwad
friendly:freindly
government:governement
graduation:gradution
guarantee:garantee
guidance:guidence
happened:happend
history:histroy
holiday:holidy
hospital:hopsital
imagination:imagnation
immediately:immediatly
independent:independant
individual:indivdual
information:infomation
instruction:instuction
introduction:introdution
language:langauge
library:libary
management:managment
medicine:medecine
message:mesage
mountain:mountian
neighbor:neigbor
occasion:ocasion
opinion:opinon
organization:organaization
paragraph:paragaph
permission:permision
pleasant:pleasent
population:popultion
possible:posible
practice:pratice
preparation:preperation
probably:probaly
professional:profesional
pronunciation:pronounciation
recommend:recomend
relationship:realtionship
remember:rember
research:reserch
restaurant:restraunt
schedule:schedual
science:scince
secretary:secratary
serious:seriuos
similar:similiar
surprise:suprise
temperature:temprature
tomorrow:tomorow
tradition:traditon
traffic:trafic
transportation:transportaion
unfortunately:unfortunatly
university:univeristy
usually:usally
vacation:vacaton
valuable:valuble
vegetable:vegatable
volunteer:volunter
Wednesday:Wensday
welcome:welcom
wonderful:wonderfull
yesterday:yestarday
`.trim().split('\n').map(x=>x.split(':')).filter(([a,b])=>a!==b&&!/\s/.test(b)&&!['capitol','confidant','curios','employe','welcom','calender','practice','dependant'].includes(b));
root.PicScribeProofData=Object.freeze({version:'1.0.0',verbs,phrases,spelling});
if(typeof module!=='undefined')module.exports=root.PicScribeProofData;
})(globalThis);
