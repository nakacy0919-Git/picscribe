(function(root){
'use strict';
const parse=(s,fn)=>s.trim().split('\n').filter(Boolean).map((line,i)=>fn(line.split('|'),i));
const frames=parse(`
意見|A1|I think ...|I think reading is fun.
意見|A2|In my opinion, ...|In my opinion, paper books are useful.
意見|B1|I believe that ...|I believe that students need time to read.
意見|B1|From my point of view, ...|From my point of view, both choices have advantages.
意見|B2|I would argue that ...|I would argue that schools should offer a range of resources.
意見|C1|My position is that ...|My position is that access should take priority over format.
意見|B2|I am in favor of ...|I am in favor of providing more reading opportunities.
意見|B2|I am not convinced that ...|I am not convinced that one format suits everyone.
理由|A1|... because ...|I like paper books because they are easy to read.
理由|A2|One reason is that ...|One reason is that I can read anywhere.
理由|A2|The first reason is ...|The first reason is convenience.
理由|B1|This is because ...|This is because readers have different needs.
理由|B1|Another reason is that ...|Another reason is that it can save space.
理由|B2|A major factor is ...|A major factor is access to technology.
理由|C1|This can be attributed to ...|This can be attributed to differences in available resources.
例・具体化|A1|For example, ...|For example, I read on the bus.
例・具体化|A2|... such as ...|I enjoy stories such as adventure novels.
例・具体化|B1|To give an example, ...|To give an example, a student can borrow an e-book.
例・具体化|B1|One example of this is ...|One example of this is a school library.
例・具体化|B2|A good illustration of this is ...|A good illustration of this is a shared digital collection.
例・具体化|C1|Consider the case of ...|Consider the case of a learner with limited access to printed materials.
追加|A1|... and ...|Books are useful and fun.
追加|A2|Also, ...|Also, digital books are easy to carry.
追加|A2|Another benefit is ...|Another benefit is convenience.
追加|B1|In addition, ...|In addition, students can search for information.
追加|B1|Moreover, ...|Moreover, readers can choose different formats.
追加|B2|Not only ... but also ...|Reading can not only build knowledge but also develop imagination.
追加|C1|An additional consideration is ...|An additional consideration is long-term accessibility.
比較|A1|... is bigger than ...|This book is bigger than that one.
比較|A2|Both ... and ...|Both paper books and e-books can be useful.
比較|A2|... is better for ...|Paper may be better for long reading sessions.
比較|B1|Compared with ..., ...|Compared with paper books, e-books can take up less physical space.
比較|B1|While ..., ...|While some readers prefer screens, others enjoy print.
比較|B2|... differs from ... in that ...|A digital book differs from a paper book in that its display can be adjusted.
比較|C1|The relative merits of ... depend on ...|The relative merits of each format depend on the purpose of reading.
対比・反論|A1|... but ...|E-books are useful, but I like paper books.
対比・反論|A2|However, ...|However, not everyone has a device.
対比・反論|A2|On the other hand, ...|On the other hand, print does not need a battery.
対比・反論|B1|Although ..., ...|Although screens are convenient, some people prefer print.
対比・反論|B1|Some people say ..., but ...|Some people say reading takes time, but it can be enjoyable.
対比・反論|B2|Nevertheless, ...|Nevertheless, access remains an important issue.
対比・反論|B2|It is true that ...; however, ...|It is true that technology offers convenience; however, it is not equally accessible.
対比・反論|C1|This argument overlooks ...|This argument overlooks differences in individual circumstances.
原因・結果|A1|..., so ...|I like stories, so I read every day.
原因・結果|A2|That's why ...|That's why I visit the library.
原因・結果|B1|As a result, ...|As a result, students may find resources more easily.
原因・結果|B1|... can lead to ...|Regular practice can lead to greater confidence.
原因・結果|B2|Consequently, ...|Consequently, some learners may need additional support.
原因・結果|B2|... contributes to ...|Access to books contributes to reading opportunities.
原因・結果|C1|... may have implications for ...|Limited access may have implications for participation.
条件・譲歩|A2|If ..., ...|If I have time, I read a book.
条件・譲歩|B1|Even if ..., ...|Even if a book is old, it can be interesting.
条件・譲歩|B1|It depends on ...|It depends on the reader's needs.
条件・譲歩|B2|As long as ..., ...|As long as the resource is accessible, either format may work.
条件・譲歩|C1|Provided that ..., ...|Provided that adequate support is available, the approach may be effective.
提案・解決|A1|We can ...|We can share books.
提案・解決|A2|We should ...|We should read more often.
提案・解決|B1|One way to ... is to ...|One way to reduce waste is to plan ahead.
提案・解決|B1|It would be helpful to ...|It would be helpful to offer both options.
提案・解決|B2|A practical approach would be to ...|A practical approach would be to provide flexible access.
提案・解決|C1|A more effective strategy may involve ...|A more effective strategy may involve addressing barriers to participation.
結論|A1|I think ... is good.|I think reading is good.
結論|A2|For these reasons, ...|For these reasons, I prefer paper books.
結論|B1|In conclusion, ...|In conclusion, both formats have useful features.
結論|B1|Overall, ...|Overall, the choice depends on the reader.
結論|B2|Taking these points into account, ...|Taking these points into account, a flexible approach seems reasonable.
結論|C1|On balance, ...|On balance, equal access is more important than selecting a single format.
写真描写|A1|There is ...|There is a book on the table.
写真描写|A1|... is ...ing.|A girl is reading a book.
写真描写|A2|In the background, ...|In the background, two people are talking.
写真描写|A2|On the left, ...|On the left, a boy is holding a notebook.
写真描写|B1|... appears to be ...|The woman appears to be waiting for someone.
写真描写|B1|It looks as if ...|It looks as if the people are preparing for an event.
写真描写|B2|The scene suggests that ...|The scene suggests that the people are working together.
写真描写|B2|The foreground features ...|The foreground features an open book and a cup.
写真描写|C1|The contrast between ... and ... draws attention to ...|The contrast between the busy background and the quiet reader draws attention to the sense of focus.
物語・順序|A1|First, ...|First, I opened the door.
物語・順序|A1|Then, ...|Then, we went outside.
物語・順序|A2|Suddenly, ...|Suddenly, we heard a sound.
物語・順序|A2|After that, ...|After that, we went home.
物語・順序|B1|By the time ..., ...|By the time we arrived, the event had started.
物語・順序|B1|At first ..., but later ...|At first I was nervous, but later I felt relaxed.
物語・順序|B2|To my surprise, ...|To my surprise, the room was full of people.
物語・順序|C1|Looking back, ...|Looking back, the experience changed my understanding of friendship.
メール|A1|Thank you for ...|Thank you for your message.
メール|A1|What ...?|What time does it start?
メール|A2|I'm glad to hear that ...|I'm glad to hear that you enjoyed the trip.
メール|A2|How about ...?|How about going to the library together?
メール|A2|Could you tell me ...?|Could you tell me where the event is?
メール|B1|I'd like to know whether ...|I'd like to know whether I need to bring anything.
メール|B1|I'm writing to ask about ...|I'm writing to ask about the school event.
メール|B2|I would appreciate it if ...|I would appreciate it if you could send me the details.
メール|B2|Please let me know if ...|Please let me know if the time is convenient for you.
メール|C1|I am writing to inquire about ...|I am writing to inquire about the arrangements for the exchange program.
報告・要約|A2|The text is about ...|The text is about the importance of libraries.
報告・要約|B1|According to the text, ...|According to the text, the students visited a museum.
報告・要約|B1|The main point is that ...|The main point is that access matters.
報告・要約|B2|The author emphasizes ...|The author emphasizes the importance of preparation.
報告・要約|B2|The findings suggest that ...|The findings suggest that additional support may be useful.
報告・要約|C1|The central claim is that ...|The central claim is that services should adapt to changing needs.
`,([category,level,frame,example],i)=>({id:i,category,level,frame,example}));
const rephrases=parse(`
I think|私は思う|In my opinion;I believe;From my point of view;I would argue;My view is that;It seems to me that;As I see it;I take the view that;I tend to think that;I would suggest that|that節または文全体。In my opinionの後はコンマ。
I like|好きだ|I enjoy;I am fond of;I am interested in;I have a preference for;I appreciate;I am keen on;I get pleasure from;I have a soft spot for|名詞・動名詞を続ける。interested in は関心。
I want to|したい|I would like to;I hope to;I intend to;I am eager to;I would love to;I aim to;I plan to;My goal is to|後ろは動詞原形。意図や期待の強さに違い。
I agree|賛成|I share this view;I support this idea;I am in favor of this;I find this convincing;I think that is reasonable;I see your point;I endorse this approach;That makes sense to me|対象を補う必要がある場合も。
I disagree|反対|I do not share this view;I have reservations;I take a different view;I am not convinced;I question that assumption;I am skeptical of this claim;I see it differently;I would challenge that view|強さが異なる。理由を添えよう。
very good|とてもよい|excellent;impressive;high-quality;particularly useful;highly effective;valuable;outstanding;well-designed|何がよいかに合わせて選ぶ。
very bad|とても悪い|poor;unpleasant;serious;unacceptable|品質・状況・程度によって選ぶ。
very important|とても重要|essential;crucial;of great importance;highly significant;vital;fundamental;central;of particular relevance|essentialは不可欠という意味。
many|多くの|a lot of;numerous;a large number of;a wide range of;a great many;quite a few;multiple;a substantial number of|可算複数名詞。rangeは種類の多さ。
a lot of|多くの|many;much;plenty of;a considerable amount of|可算・不可算に注意。
a little|少し|a small amount of;some;a bit of;slightly|名詞と形容詞の修飾では形を変える。
because|なぜなら|since;as;given that;because of;due to the fact that;for the simple reason that;in view of the fact that;on the grounds that|because ofの後は名詞句。
so|だから|therefore;as a result;thus;consequently;for this reason;accordingly;hence;which means that|接続詞と接続副詞の違いに注意。
but|しかし|however;yet;nevertheless;although;still;even so;despite this;in spite of that|文の接続、句読点、従属節に注意。
for example|例えば|for instance;to illustrate;as an example;consider;as an illustration;to demonstrate this;one case in point is;such as|considerは例を導く動詞。
also|また|in addition;as well;too;furthermore;besides;what is more;another point is that;on top of that|位置と文体が異なる。
in addition|さらに|furthermore;moreover;also;additionally;as well as this;equally important;another consideration is;to add to this|文全体をつなぐ際はコンマ。
on the other hand|一方|by contrast;conversely;in contrast;however;unlike this;while this may be true;from another perspective;in comparison|比較と反論で使い分ける。
in conclusion|結論として|to sum up;overall;on balance;in summary;in short;all things considered;to conclude;ultimately|on balanceは比較衡量。
first|最初|to begin with;first of all;initially;as a first step;for one thing;the first point is that;one consideration is;at the outset|手順と論点の導入で使い分け。
finally|最後に|lastly;in the end;eventually;as a final point;to conclude;as the last step;ultimately;the final consideration is|eventuallyは時間を経た結果。
people can|人々はできる|people are able to;individuals can;users have the opportunity to;people may be able to;people have the ability to;people are free to;people may;individuals are in a position to|可能性の強さに注意。
there are|ある|we can find;there exist;several ... are available;... can be found|文の構造を組み直す。
make it easier|容易にする|simplify;facilitate;reduce barriers to;help people;streamline;enhance accessibility;ease the process of;make ... more manageable|目的語や動名詞の形に注意。
help people|人を助ける|support people;assist individuals;enable people;make it easier for people;provide support for;offer assistance to;empower people;give people the means to|後ろのto不定詞などに注意。
take care of|世話する|look after;care for;support;attend to|人や物・文脈に合わせる。
get better|改善する|improve;make progress;develop;become more effective|主語によって選ぶ。
get worse|悪化する|deteriorate;decline;become more serious;worsen|状況に合わせる。
find out|調べて知る|discover;learn;determine;identify|目的語と確実性が異なる。
look at|見る|examine;observe;consider;review|見る目的に合わせる。
talk about|話す|discuss;explore;address;describe|discussの後にabout不要。
think about|考える|consider;reflect on;evaluate;take into account;take a closer look at;weigh up;give thought to;examine|検討・振り返り・評価の違い。
use|使う|make use of;utilize;apply;employ|対象・場面に注意。useで十分自然なことも。
need|必要|require;call for;depend on;necessitate|主語・目的語と必要性の強さが異なる。
have to|しなければならない|need to;must;be required to;be expected to|義務の強さが違う。
can|できる|be able to;have the ability to;be capable of;have the opportunity to|能力と機会の区別。
should|すべき|ought to;could;it would be advisable to;it is worth considering|提案の強さに注意。
do not like|好きではない|dislike;am not fond of;do not enjoy;have little interest in|主語と動詞の形を確認。
good for|〜によい|beneficial to;helpful for;useful for;conducive to;advantageous for;positive for;valuable to;favorable to|対象や後続する名詞句。
bad for|〜によくない|harmful to;detrimental to;unhelpful for;disadvantageous to;damaging to;adverse to;counterproductive for;unfavorable to|実際の悪影響と不便を区別。
get information|情報を得る|find information;access information;gather information;obtain information|アクセス・収集・入手。
save time|時間を節約|reduce the time needed;work more efficiently;avoid unnecessary delays;make better use of time|文を組み替える場合がある。
save money|節約|reduce costs;cut expenses;spend less;lower the financial burden|何を減らすか明確に。
a big problem|大きな問題|a major issue;a significant challenge;a serious concern;a considerable obstacle;a substantial difficulty;a pressing issue;a major barrier;a troubling situation|問題・関心・障害。
a good idea|よい考え|a useful suggestion;a practical approach;a worthwhile option;a promising strategy;a reasonable suggestion;a sensible choice;a constructive proposal;a viable approach|アイデアの種類に応じて。
a lot of people|多くの人|many people;numerous individuals;a considerable number of people;many members of the community|範囲を過度に一般化しない。
different kinds of|様々な|various;several types of;a range of;diverse;a variety of;an assortment of;a selection of;a broad spectrum of|名詞との相性に注意。
more and more|ますます|increasingly;an increasing number of;a growing amount of;with greater frequency|名詞・副詞の使い方に注意。
in the future|将来|in years to come;over time;in the long term;going forward|期間や文体の違い。
these days|近頃|nowadays;today;in recent years;at present|現在と期間を区別。
it is difficult to|難しい|it is challenging to;it can be hard to;people may struggle to;it is not easy to;it takes effort to;there are barriers to;it poses a challenge to;it may be demanding to|主語や可能性を調整。
it is easy to|容易|it is straightforward to;people can readily;it is convenient to;little effort is needed to|便利さと容易さは異なる。
it is important to|重要|it is essential to;we should prioritize;it is crucial to;... deserves attention;we need to pay attention to;it is worth emphasizing;we must consider;priority should be given to|強さと文構造。
in my school|学校では|at my school;in our school community;among students at my school;in my classroom|範囲に違い。
make a decision|決める|decide;make a choice;reach a decision;determine a course of action|後続の目的語を調整。
work together|協力|cooperate;collaborate;join forces;coordinate efforts;pool resources;combine efforts;form a partnership;act collectively|活動や関係性に合わせる。
learn about|学ぶ|explore;study;gain knowledge of;become familiar with;find out about;deepen our understanding of;investigate;develop an awareness of|学習の程度が違う。
`,([source,ja,alts,note],i)=>({id:i,source,ja,alternatives:alts.split(';'),note}));
const vocab=parse(`
good|形容詞・よい|beneficial,positive,helpful,effective|bad,harmful,ineffective
bad|形容詞・悪い|poor,negative,unpleasant,harmful|good,beneficial,positive
big|形容詞・大きい|large,substantial,major,considerable|small,minor
small|形容詞・小さい|little,minor,limited,modest|large,major
important|形容詞・重要|significant,essential,crucial,key|unimportant,minor
easy|形容詞・容易|simple,straightforward,manageable|difficult,challenging
difficult|形容詞・難しい|hard,challenging,demanding,complex|easy,straightforward
fast|形容詞・速い|quick,rapid,swift|slow
slow|形容詞・遅い|gradual,unhurried|fast,rapid
cheap|形容詞・安価|inexpensive,affordable,low-cost|expensive,costly
expensive|形容詞・高価|costly,high-priced|cheap,affordable
useful|形容詞・役立つ|helpful,practical,valuable,beneficial|useless,unhelpful
convenient|形容詞・便利|handy,practical,accessible|inconvenient,cumbersome
interesting|形容詞・興味深い|engaging,fascinating,intriguing|boring,dull
boring|形容詞・退屈|dull,uninteresting,repetitive|engaging,interesting
happy|形容詞・幸せ|pleased,glad,delighted,content|sad,unhappy
sad|形容詞・悲しい|unhappy,upset,sorrowful|happy,cheerful
angry|形容詞・怒り|annoyed,irritated,furious|calm
quiet|形容詞・静か|peaceful,calm,silent|noisy,loud
busy|形容詞・忙しい|occupied,active,hectic|free,idle
beautiful|形容詞・美しい|lovely,attractive,stunning|unattractive
different|形容詞・異なる|distinct,varied,unlike|similar,same
similar|形容詞・似ている|alike,comparable,related|different,distinct
new|形容詞・新しい|recent,fresh,novel|old,established
old|形容詞・古い|aged,traditional,long-standing|new,recent
young|形容詞・若い|youthful,juvenile|old,elderly
strong|形容詞・強い|powerful,robust,firm|weak,fragile
weak|形容詞・弱い|fragile,vulnerable,ineffective|strong,robust
safe|形容詞・安全|secure,protected,low-risk|unsafe,dangerous
dangerous|形容詞・危険|risky,hazardous,unsafe|safe,secure
clear|形容詞・明瞭|understandable,explicit,obvious|unclear,vague
unclear|形容詞・不明瞭|vague,ambiguous,confusing|clear,explicit
common|形容詞・一般的|usual,typical,widespread|rare,unusual
rare|形容詞・珍しい|uncommon,unusual,scarce|common,frequent
possible|形容詞・可能|feasible,achievable,practicable|impossible,infeasible
necessary|形容詞・必要|essential,required,indispensable|unnecessary,optional
effective|形容詞・効果的|successful,productive,beneficial|ineffective
efficient|形容詞・効率的|productive,streamlined,economical|inefficient,wasteful
comfortable|形容詞・快適|pleasant,relaxing,at ease|uncomfortable
healthy|形容詞・健康的|well,fit,healthful|unhealthy,ill
clean|形容詞・清潔|tidy,spotless,hygienic|dirty,unclean
fair|形容詞・公正|just,equitable,impartial|unfair,biased
equal|形容詞・等しい|equivalent,even,comparable|unequal,different
available|形容詞・利用可能|accessible,obtainable,ready|unavailable
flexible|形容詞・柔軟|adaptable,adjustable,versatile|rigid,inflexible
traditional|形容詞・伝統的|conventional,established,customary|modern,innovative
modern|形容詞・現代的|contemporary,current,up-to-date|traditional,outdated
reliable|形容詞・信頼できる|dependable,trustworthy,consistent|unreliable
popular|形容詞・人気|well-liked,widely used,prevalent|unpopular
personal|形容詞・個人的|individual,private,subjective|public,collective
public|形容詞・公共|shared,communal,open|private
local|形容詞・地域|nearby,regional,community-based|global,international
global|形容詞・世界的|international,worldwide,universal|local,regional
various|形容詞・様々|diverse,multiple,assorted|uniform,identical
enough|形容詞・十分|sufficient,adequate,ample|insufficient,inadequate
essential|形容詞・不可欠|necessary,indispensable,crucial|optional,unnecessary
advantage|名詞・利点|benefit,strength,merit,positive aspect|disadvantage,drawback
disadvantage|名詞・不利|drawback,limitation,shortcoming|advantage,benefit
problem|名詞・問題|issue,challenge,difficulty,obstacle|solution
solution|名詞・解決策|answer,remedy,approach,resolution|problem
idea|名詞・考え|thought,concept,suggestion,proposal|
opinion|名詞・意見|view,perspective,position,stance|
reason|名詞・理由|cause,motive,explanation,rationale|
example|名詞・例|instance,illustration,case|
result|名詞・結果|outcome,consequence,effect|
change|名詞・変化|shift,adjustment,transformation|stability
choice|名詞・選択|option,alternative,selection|
chance|名詞・機会|opportunity,possibility,prospect|
skill|名詞・技能|ability,competence,expertise|
knowledge|名詞・知識|understanding,awareness,expertise|ignorance
information|名詞・情報|data,details,resources,facts|
experience|名詞・経験|practice,encounter,background|
effort|名詞・努力|attempt,commitment,endeavor|
support|名詞・支援|assistance,help,encouragement|opposition
access|名詞・利用機会|availability,entry,opportunity|restriction
cost|名詞・費用|expense,price,expenditure|
risk|名詞・リスク|hazard,uncertainty,potential danger|safety
benefit|名詞・利益|advantage,gain,value,merit|drawback
increase|動詞・増える|rise,grow,expand,climb|decrease,decline
decrease|動詞・減る|fall,decline,drop,diminish|increase,rise
improve|動詞・向上させる|enhance,develop,strengthen,refine|worsen,damage
reduce|動詞・減らす|lessen,cut,lower,minimize|increase,raise
help|動詞・助ける|assist,support,aid,facilitate|hinder,obstruct
learn|動詞・学ぶ|study,discover,acquire,understand|
teach|動詞・教える|instruct,educate,guide,train|
show|動詞・示す|display,demonstrate,reveal,indicate|hide,conceal
make|動詞・作る|create,produce,build,develop|destroy
get|動詞・得る|obtain,receive,acquire,gain|lose
give|動詞・与える|offer,provide,present,donate|take,receive
choose|動詞・選ぶ|select,pick,opt for,decide on|
start|動詞・始める|begin,commence,launch,initiate|stop,end
finish|動詞・終える|complete,conclude,end|start,begin
keep|動詞・保つ|maintain,preserve,retain|discard,remove
protect|動詞・守る|defend,safeguard,preserve|endanger,expose
share|動詞・共有する|exchange,distribute,communicate|withhold
solve|動詞・解決する|resolve,address,work out|
consider|動詞・検討する|examine,evaluate,reflect on,review|ignore,overlook
explain|動詞・説明する|clarify,describe,illustrate,account for|
describe|動詞・描写する|depict,portray,outline,characterize|
compare|動詞・比べる|contrast,examine,assess|
prefer|動詞・好む|favor,choose,have a preference for|dislike
avoid|動詞・避ける|prevent,steer clear of,refrain from|seek,approach
create|動詞・創る|produce,develop,generate,design|destroy
allow|動詞・許す|permit,enable,let|prohibit,prevent
require|動詞・必要とする|need,demand,call for|
encourage|動詞・促す|motivate,inspire,promote,support|discourage
limit|動詞・制限する|restrict,constrain,reduce|expand,extend
connect|動詞・つなぐ|link,join,unite,relate|separate,disconnect
quickly|副詞・速く|rapidly,promptly,swiftly|slowly
usually|副詞・通常|normally,typically,generally|rarely
often|副詞・頻繁に|frequently,regularly|rarely,seldom
carefully|副詞・注意深く|thoughtfully,attentively,deliberately|carelessly
clearly|副詞・明確に|explicitly,plainly,distinctly|vaguely
especially|副詞・特に|particularly,notably,above all|
`,([word,meaning,syn,ant],i)=>({id:i,word,meaning,synonyms:syn.split(',').filter(Boolean),antonyms:ant.split(',').filter(Boolean)}));
const natural=parse(`
do a mistake|make a mistake|「間違いをする」は make a mistake。|It is natural to make mistakes when learning.
make homework|do homework|宿題には do を使う。|I do my homework after dinner.
do a decision|make a decision|decision と make の組み合わせ。|We need to make a decision soon.
make exercise|do exercise|運動するなら exercise / do exercise。|I exercise after school.
do a plan|make a plan|計画を立てるなら make a plan。|Let's make a plan for the trip.
make research|do research|research は通常不可算。|Students do research before writing.
take a dinner|have dinner|食事を取るなら have/eat。|We have dinner together.
take a picture|take a photo|pictureも自然。photoは写真と明確に言う。|I took a photo of the flowers.
listen music|listen to music|listen の対象には to。|I listen to music on the bus.
discuss about|discuss|discuss は直接目的語を取る。|We discussed the topic in class.
explain me|explain to me|人に説明する場合 explain something to someone。|Please explain the rule to me.
enter to|enter|場所に入る enter は通常直接目的語。|We entered the room quietly.
arrive to|arrive at|場所には at、小さくない地域なら in。|We arrived at the station early.
depend of|depend on|depend on が自然な組み合わせ。|It depends on the situation.
interested about|interested in|関心がある対象には in。|I am interested in science.
good in|good at|技能の場合は good at。場所などでは good in もあり得る。|She is good at drawing.
married with|married to|配偶者を指す場合 to。|He is married to a teacher.
look forward to meet|look forward to meeting|この to は前置詞。後ろは動名詞。|I look forward to meeting you.
want going|want to go|want + to不定詞。|I want to go to the museum.
enjoy to read|enjoy reading|enjoy の後は動名詞。|I enjoy reading novels.
finish to write|finish writing|finish の後は動名詞。|I finished writing my essay.
suggest to go|suggest going|suggest + 動名詞、または that節。|She suggested going by train.
avoid to use|avoid using|avoid の後は動名詞。|We should avoid using unnecessary packaging.
decide going|decide to go|decide + to不定詞。|They decided to go home.
can to|can|助動詞 can の後は動詞原形。|We can learn together.
should to|should|should の後は動詞原形。|We should check the information.
must to|must|must の後は動詞原形。|We must follow the rules.
many information|a lot of information|information は不可算名詞。|I found a lot of useful information.
many advice|a lot of advice|advice は不可算名詞。|My teacher gave me some advice.
an advice|a piece of advice|一つの助言なら a piece of advice。|She gave me a useful piece of advice.
an information|a piece of information|一つの情報なら a piece of information。|This is an important piece of information.
many homework|a lot of homework|homework は不可算。|I have a lot of homework today.
much books|many books|books は可算複数なので many。|There are many books in the library.
less people|fewer people|人数など可算名詞には fewer が標準的。|Fewer people attended the event this year.
more better|better|比較級を二重にしない。|This method is better for me.
more easier|easier|比較級を二重にしない。|This task is easier than the last one.
most best|best|最上級を二重にしない。|This is the best choice for us.
as same as|the same as|同じものの比較は the same as。|My answer is the same as yours.
different with|different from|比較対象には different from が広く使われる。|My opinion is different from yours.
reason why is because|reason is that|理由を表す文を簡潔にする。|The reason is that it saves time.
in my opinion I think|in my opinion|意味が重なるためどちらか一方で十分。|In my opinion, reading is important.
because of it is|because it is|because の後は節、because of の後は名詞句。|I like this book because it is interesting.
although it is useful but|although it is useful,|although の節と but を二重にしない。|Although it is useful, it is expensive.
for example such as|for example|例示表現の重複を避けよう。|For example, a student can borrow books.
on the other hands|on the other hand|定型表現は hand 単数。|On the other hand, some people prefer print.
in the other hand|on the other hand|対比を導く前置詞は on。|On the other hand, cost may be a concern.
at first of all|first of all|定型表現の混同に注意。|First of all, we need to understand the question.
in conclusion I want to say|in conclusion|簡潔な結論の導入にする。|In conclusion, both options have value.
very many|a great many|数が非常に多いことを強調。文脈によって many で十分。|Many students joined the activity.
very delicious|delicious|delicious 自体が強い評価。really delicious も自然。|The food was delicious.
too much expensive|too expensive|形容詞の直前は too。|The device is too expensive for me.
very much convenient|very convenient|形容詞には very。|The library is very convenient.
I am agree|I agree|agree は動詞。be動詞不要。|I agree with this opinion.
I am enjoy|I enjoy|enjoy は動詞。現在進行形なら enjoying。|I enjoy playing sports.
I am understand|I understand|understand は通常状態動詞。|I understand your point.
he go|he goes|現在形で三人称単数なら goes。時制を確認。|He goes to school by bus.
she like|she likes|現在形で三人称単数なら likes。|She likes reading stories.
it make|it makes|現在形で三人称単数なら makes。|It makes learning easier.
people is|people are|people が「人々」の意味なら複数。|People are interested in different things.
there is many|there are many|複数名詞には通常 there are。|There are many choices.
one of the student|one of the students|one of the の後ろは複数名詞。|She is one of the students in my class.
informations|information|普通は不可算として使う。|We need more information.
advices|advice|普通は不可算として使う。|Thank you for your advice.
childs|children|child の不規則複数形。|Children can learn through play.
peoples|people|「人々」は people。peoples は複数の民族の意味もある。|People have different opinions.
according to me|in my opinion|自分の意見なら in my opinion が自然。|In my opinion, reading is valuable.
I have 13 years old|I am 13 years old|年齢は be動詞。|I am 13 years old.
every day morning|every morning|毎朝は every morning。|I read every morning.
at school festival|at the school festival|特定の祭りには冠詞を検討。|We performed at the school festival.
in the internet|on the internet|ネット上には on を使う。|I found the information on the internet.
by foot|on foot|徒歩では on foot。|I go to school on foot.
go to home|go home|home が副詞として使われると to 不要。|I go home after school.
go to abroad|go abroad|abroad は副詞。to 不要。|I hope to go abroad someday.
learn English hardly|study English hard|hardly は「ほとんど〜ない」。一生懸命は hard。|I study English hard.
I feel boring|I feel bored|人の感情は bored、退屈させるものは boring。|I felt bored during the long wait.
I am exciting|I am excited|自分の気持ちは excited。|I am excited about the trip.
I am confusing|I am confused|困惑しているなら confused。|I am confused about the instructions.
please teach me how to|please show me how to|手順を尋ねる表現。teach me how to も文脈によって自然。|Please show me how to use the app.
very big difference|a significant difference|違いの大きさを明確にする。big difference も自然。|There is a significant difference between the two formats.
good effect|positive effect|影響がよいことを表す定番の組み合わせ。|Reading can have a positive effect on learning.
bad effect|negative effect|悪い影響を表す場合の自然な組み合わせ。|Constant interruptions can have a negative effect on concentration.
do my best effort|make an effort|努力するなら make an effort または do my best。|I will make an effort to read more often.
have a chance to|have an opportunity to|chance も自然。やや改まった文では opportunity。|Students have an opportunity to share their ideas.
get knowledge|gain knowledge|知識を得るなら gain knowledge がよく使われる。|Students can gain knowledge through independent reading.
get experience|gain experience|経験を積むなら gain experience。|Volunteers can gain valuable experience.
get confidence|build confidence|自信をつける過程を表すなら build confidence。|Regular practice helps students build confidence.
make friends with people|get to know people|人と知り合う、仲良くなる過程に焦点を置く表現。|Exchange activities help us get to know people from other countries.
make the environment better|protect the environment|環境を守る意図なら明確な動詞を使う。|We can take practical steps to protect the environment.
make progress in English|improve my English|自分の英語力が向上する表現。元の make progress も自然。|I want to improve my English through reading.
use time well|make good use of time|時間を有効活用するという自然な組み合わせ。|I try to make good use of my time on the train.
have a good relationship|build a good relationship|関係を築く過程を述べる。状態なら have でもよい。|Working together can help us build good relationships.
do a speech|give a speech|スピーチをするなら give a speech。|She gave a speech at the school event.
make an experience|have an experience|経験するなら have an experience。|I had an interesting experience during the trip.
get a conclusion|reach a conclusion|結論に達するなら reach a conclusion。|We reached a conclusion after discussing both opinions.
take responsibility of|take responsibility for|責任を負う対象には for。|We should take responsibility for our choices.
make attention|pay attention|注意を払うなら pay attention to。|We should pay attention to the details.
take an advice|take advice|助言に従う場合 take advice。数える場合は a piece of advice。|I decided to take my teacher's advice.
say my opinion|express my opinion|自分の意見を述べるなら express my opinion。|I had a chance to express my opinion.
make a question|ask a question|質問するなら ask a question。問題を作成するなら write a question。|I would like to ask a question.
get a solution|find a solution|解決策を見つけるなら find a solution。|We worked together to find a solution.
make an improvement|make improvements|複数の改善を述べる場合の表現。単数も自然に使える。|The team made several improvements to the plan.
increase my skills|develop my skills|技能を伸ばすなら develop / improve skills。|I want to develop my communication skills.
`,([source,suggestion,note,example],i)=>({id:i,source,suggestion,note,example}));
root.PicScribeNavigatorLanguage={frames,rephrases,vocab,natural};
})(globalThis);
