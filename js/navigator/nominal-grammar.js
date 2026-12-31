/* Local noun-phrase and lexical-context checker for learner English.
   Curated countable nouns, guarded by phrase boundaries; no external API. */
(function(root){
'use strict';
const A=root.PicScribeAdvancedData||(typeof require==='function'&&require('./advanced-data'));
const M=root.PicScribeVerbMorphology||(typeof require==='function'&&require('./verb-morphology'));
// Only nouns with established countable uses. Productive rules use cautious context.
const regular=`
accident account actor actress address adult advantage airport album animal apartment appointment article aunt award bag ball balloon band bank basket bathroom beach bed bedroom bicycle bike bird birthday blanket boat bottle bowl box bridge brother building button camera camp candle card carpet castle cave celebration chapter classroom clock coat college concert conversation corner costume cousin cow crowd customer dancer date desk dictionary dish dress driver ear elevator email exam examination example festival film finger flag floor fork forest garden gift goal grade grandfather grandmother grape guard guitar guest guide hall hand hat hill holiday hotel hour island jacket king kitchen lake lamp letter line lion list machine map meal meeting mistake month mountain museum name neighbor neighbour notebook novel office orange package page painting parent park party passenger passport path pencil phone photograph piano picnic pilot planet plate poem pool postcard poster prize pupil rabbit radio restaurant river road robot rock rose ruler sandwich scene seat ship shirt shoe singer sister skirt snake sock soldier station street subject suitcase supermarket table taxi test theater theatre task towel tower toy trip uncle uniform vacation village violin volunteer wall wallet watch waterfall week window word yard stadium playground gym gymnasium laboratory workshop factory warehouse temple shrine mosque field rink court pitch campsite monument fountain bench entrance exit gate corridor balcony rooftop porch garage barn fence tunnel store bookstore bakery clinic pharmacy pier dock port harbor harbour junction intersection crossing platform terminal stop zoo aquarium desert valley meadow trail farm orchard vineyard cabin cottage tent palace flat studio auditorium cafeteria canteen gallery cinema cafe mall kiosk salon arena track course contest competition trophy medal certificate teammate classmate roommate colleague partner coach captain referee opponent designer writer author reporter photographer scientist dentist lawyer accountant mechanic firefighter chef waiter waitress professor principal director manager employee employer assistant clerk translator interpreter architect carpenter electrician plumber salesperson librarian sailor astronaut runner swimmer cyclist inventor researcher presenter speaker listener reader applicant candidate leader mayor governor comedian journalist editor stall truck van scooter motorcycle airplane aeroplane plane helicopter ferry canoe kayak raft sled sledge yacht spaceship rocket engine motor wheel brake pedal battery switch cable plug charger keyboard screen printer monitor tablet laptop smartphone microphone lens mirror frame drawer cabinet cupboard closet fridge refrigerator freezer oven stove microwave toaster kettle pot pan spoon chopstick mug tray napkin basin bucket broom brush sponge toothbrush razor comb tissue pillow sheet mattress curtain rug cushion sofa couch stool wardrobe locker backpack briefcase handbag purse pocket zipper belt tie scarf glove mitten boot sandal slipper sneaker trainer sweater cardigan cap helmet crown badge pin ring bracelet necklace earring brooch umbrella raincoat blouse suit apron robe outfit garment feather shell wing tail paw claw horn beak scale fin nest web bone tongue lip cheek chin nose eye eyebrow eyelash shoulder elbow wrist thumb ankle knee heel toe neck head heart lung kidney rib muscle organ nerve vein artery cell molecule element atom particle star moon comet asteroid satellite galaxy telescope microscope thermometer compass calculator protractor marker crayon eraser journal workbook textbook printout worksheet handout folder envelope stamp sticker label tag chart graph diagram drawing sketch portrait image icon logo symbol sign banner ribbon bill receipt invoice coupon form contract document report essay paragraph sentence phrase clause noun verb adjective adverb pronoun preposition conjunction syllable letter digit number section unit exercise answer quiz puzzle riddle project assignment experiment demonstration case sample model prototype plan proposal target suggestion option choice solution issue topic theme reason result conclusion introduction summary comment opinion argument claim fact detail point step rule instruction announcement notice message invitation schedule timetable event ceremony parade performance show tournament session rehearsal lecture seminar conference interview discussion debate presentation speech greeting farewell snack hamburger pancake cookie biscuit muffin doughnut donut sausage egg carrot cucumber onion pepper mushroom lemon peach pear plum strawberry blueberry raspberry cherry watermelon melon pineapple banana mango avocado coconut nut bean pea seed vegetable branch root bush plant weed insect butterfly bee ant beetle spider mosquito fly worm snail frog turtle lizard hamster squirrel horse pony donkey goat pig monkey bear fox tiger elephant giraffe zebra kangaroo koala panda dolphin whale shark octopus squid crab lobster shrimp prawn seal penguin eagle owl parrot pigeon duck chicken swan sparrow crow lorry trolley cart wagon carriage trailer container carton jar packet parcel crate barrel drum sack piece slice chunk cube drop grain item object product purchase device tool instrument vehicle appliance accessory layer surface corner edge side angle shape square circle triangle rectangle dot spot mark scratch stain hole gap crack door roof ceiling tile brick block stone pebble stick log board plank beam pole post statue landmark structure town nation region district neighborhood neighbourhood continent ocean sea stream pond shore coast cliff peak route destination journey tour itinerary excursion flight ride hike dive tournament activity hobby skill talent habit routine memory dream opportunity challenge failure attempt achievement accomplishment improvement difference benefit risk difficulty misunderstanding incident surprise worry reaction response decision explanation request offer promise apology excuse compliment complaint relationship friendship connection contact relative nephew niece husband wife son daughter grandchild pet host visitor guest specialist beginner learner instructor trainer mentor audience spectator fan participant passenger customer client patient resident citizen consumer seller buyer shopper owner renter tenant landlord coworker politician minister detective inspector agent ranger scout rescuer medic paramedic physician surgeon pharmacist therapist practitioner entrepreneur executive recruit apprentice intern puppy kitten foal lamb cub chick duckling pigment pathogen molecule virus fungus microbe parasite skeleton skull brain stomach intestine liver spine tendon ligament joint strand thread string rope cord wire chain link knot stitch seam patch measurement length width height depth distance size quantity amount price fee fare charge tax expense budget payment transaction transfer delivery shipment branch brand version edition type kind category substitute alternative feature function service subscription membership account password username profile avatar notification reply site page panel card tab button menu link icon screen window file folder directory archive database column record entry identifier log trial score rating metric statistic average percentage ratio comparison estimate prediction forecast review evaluation assessment recommendation observation finding discovery definition expression idiom collocation synonym antonym pattern structure tense aspect voice mood fragment command statement dialogue dialog narrative composition script lecture tutorial flashcard prompt source quotation reference citation summary biography photograph recipe ingredient portion serving beverage salad soup dessert pie tart scoop flavor flavour scent spice herb topping filling petal blossom bud thorn vine shrub crop harvest lawn pasture habitat ecosystem niche mammal reptile amphibian organism creature bug organism
`;
// Explicit irregular plurals and commonly confused forms; no uncountable nouns generated.
const irregular={child:'children',man:'men',woman:'women',person:'people',tooth:'teeth',foot:'feet',mouse:'mice',goose:'geese',ox:'oxen',knife:'knives',wife:'wives',life:'lives',leaf:'leaves',shelf:'shelves',wolf:'wolves',calf:'calves',loaf:'loaves',thief:'thieves',half:'halves',potato:'potatoes',tomato:'tomatoes',hero:'heroes',echo:'echoes',criterion:'criteria',analysis:'analyses',diagnosis:'diagnoses',basis:'bases',crisis:'crises',thesis:'theses',phenomenon:'phenomena',bacterium:'bacteria',medium:'media',quiz:'quizzes',bus:'buses',gas:'gases',roof:'roofs',photo:'photos',piano:'pianos',video:'videos',kangaroo:'kangaroos',alumnus:'alumni',alumna:'alumnae'};
const excluded=new Set('advice feedback furniture research information grammar evidence knowledge news homework equipment luggage baggage scissors sheep deer fish species series aircraft means data clothes staff police people media fruit hair ice grass skin soap chocolate candy wood material work practice lunch dinner breakfast nature school home business class experience life space time glass paper chicken room light sound water yield sport exercise change support help hope fear love thought concern interest research progress education music art food money weather bread rice meat coffee tea milk content feedback software hardware waste traffic access travel audience senior junior citizen admin co runner-up ice cream cell phone police officer guinea pig seat belt first second part of speech speech class room fungus gas mass produce personnel cattle poultry livestock wildlife homework accommodation transport transportation clothing footwear jewelry jewellery hair luggage baggage equipment content evidence fiction permission advice knowledge news progress research homework information training traffic software hardware access media faculty staff defense defence weather bread cash trash rubbish garbage scenery scenery electricity energy oxygen moisture pollution pollution vegetation dirt dust sand gravel gravel cement concrete metal gold silver plastic cotton wool leather silk linen paper wood stone meat fish fruit candy chocolate bread sugar salt flour coffee tea milk juice soup rice pasta water oil air smoke steam heat ice snow rain fog sunlight darkness sunshine thunder lightning weather debris machinery jewelry clothing goods belongings belongings savings earnings thanks congratulations mathematics physics economics politics ethics statistics athletics gymnastics aerobics logistics diabetes measles mumps physics news species series means crossroads headquarters aircraft spacecraft fish deer sheep offspring salmon trout tuna cod carp bass bison moose reindeer swine shrimp squid octopus crab lobster prawn plankton bacteria data' .split(' '));
const safeRegular=/^[a-z]{3,}$/;
function plural(w){return irregular[w]||(/[^aeiou]y$/.test(w)?w.slice(0,-1)+'ies':/(?:s|x|z|ch|sh)$/.test(w)?w+'es':w+'s');}
const pairs=new Map(A.nouns.filter(([n,p])=>!excluded.has(n)&&n!==p));
for(const w of regular.toLowerCase().split(/\s+/)){if(!safeRegular.test(w)||excluded.has(w)||w.endsWith('s')&&!/(?:ss|us)$/.test(w))continue;pairs.set(w,plural(w));}
for(const [w,p] of Object.entries(irregular))if(!excluded.has(w))pairs.set(w,p);
for(const [w,p] of [['day','days'],['room','rooms'],['class','classes'],['school','schools'],['week','weeks'],['year','years']])pairs.set(w,p);
const plurals=new Map([...pairs].map(([a,b])=>[b,a]));
const adjectives=new Set([...A.adjectives,...'best worst nice pleasant clean dirty soft hard bright dark interesting comfortable warm cold hot cool wet dry favorite favourite wonderful excellent great amazing memorable interesting exciting difficult easy expensive cheap long short special different important useful helpful simple common small large big new old red blue black white green yellow local nearby public private beautiful famous comfortable delicious favorite favorite little lovely funny cute quiet noisy busy happy sad good bad young smart tall strong healthy friendly close distant fresh natural wooden plastic modern traditional Japanese English international popular next last first second third fourth fifth single only other same former future possible necessary available suitable ideal main'.toLowerCase().split(' ')]);
const quantityClosed=new Set('am is are was were be been being have has had do does did can could will would may might must should shall in on at to from with without for of about around near behind beside before after during by over under into through across along among between while when where because since although if unless and or but who which that yesterday today tomorrow now then here there outside inside away ago every each this last next already again just together alone outside indoors outdoors i you he she it we they'.split(' '));
const determiner=new Set('a an the my your his her its our their this that these those some any no each every one two three four five many several both all another either neither'.split(' '));
const pronouns=new Set(['i','you','he','she','it','we','they']);
const Mverb=new Map(M.paradigms.flatMap(v=>[[v[0],v[0]],[v[1],v[0]],[v[2],v[0]],[v[3],v[0]],[v[4],v[0]]]));
const token=s=>Array.from(s.matchAll(/[A-Za-z]+(?:[-'’][A-Za-z]+)*|\d+(?:\.\d+)?/g),m=>({raw:m[0],word:m[0].toLowerCase().replace(/’/g,"'"),start:m.index,end:m.index+m[0].length})); 
// Physical destinations with a normal article; institutional zero articles (school, church,
// college, hospital, court, prison, home etc.) deliberately omitted.
const places=new Set('yard backyard garden park playground stadium gym gymnasium pool beach field forest museum library supermarket store shop bookstore bakery restaurant cafe café hotel airport station platform bus-stop terminal office classroom bedroom bathroom kitchen living-room apartment house room balcony porch garage elevator theater theatre cinema aquarium zoo mountain hill bridge river lake pond island road street mall market castle temple shrine palace campsite cabin bench gate entrance exit corridor warehouse factory clinic pharmacy salon'.split(' '));
const sport=/\b(?:play(?:s|ed|ing)?|practi[cs](?:e|es|ed|ing))\s+(?:[a-z]+\s+){0,2}(?:baseball|softball|soccer|football|rugby|cricket|basketball|tennis|volleyball|badminton|catch)\b/i;
const yardActions=/\b(?:play(?:s|ed|ing)?|practi[cs](?:e|es|ed|ing)|run(?:s|ning)?|ran|walk(?:s|ed|ing)?|sat|sit(?:s|ting)?|relax(?:es|ed|ing)?|picnic(?:s|ked|king)?|garden(?:s|ed|ing)?)\b/i;
const placePrep=new Set('in at to from near behind beside inside outside around into through across on under over by'.split(' '));
const objectVerbs=new Set('buy purchase get receive find lose bring carry take open close borrow return send write read adopt own have see watch visit build rent book reserve choose pick draw paint wash clean repair break fix collect wear hold catch meet invite feed eat order cook prepare make drive ride'.split(' '));
// Object/article check only on unambiguous everyday count objects, in a pronoun-led clause.
const objects=new Set('book notebook textbook pen pencil eraser bag backpack ball toy gift present ticket passport camera phone smartphone laptop computer tablet bicycle bike car bus train taxi airplane plane boat ship chair table desk bed sofa couch shirt jacket coat hat cap umbrella shoe sock sandwich burger cookie biscuit muffin apple orange banana peach pear carrot potato tomato egg dog cat rabbit bird horse puppy kitten hamster picture photo photograph letter email message card postcard envelope stamp story novel poem article essay report document form sign poster map dictionary watch clock bottle cup mug bowl plate spoon fork knife backpack suitcase wallet purse key door window box basket package parcel package apartment house room hotel restaurant park museum zoo island bridge schoolbag guitar piano violin instrument friend teacher student doctor nurse dentist visitor tourist player coach singer actor artist worker engineer scientist'.split(' '));
const occupations=new Set('teacher student pupil doctor nurse dentist engineer architect musician singer artist dancer actor actress writer poet journalist reporter photographer scientist researcher lawyer accountant mechanic electrician plumber carpenter baker chef waiter waitress farmer gardener driver pilot athlete runner swimmer translator interpreter librarian programmer developer designer firefighter police-officer photographer author animator illustrator veterinarian vet counselor counsellor'.split(' '));
const vowelExceptions=new Set(['hour','honor','honour','honest','heir','herb']);
const consonantExceptions=new Set(['university','uniform','unit','unicorn','user','union','European','european','one','once','usual','unique','useful','united']);
const article=w=>vowelExceptions.has(w)||/^[aeiou]/.test(w)&&!consonantExceptions.has(w)?'an':'a';
const capitalize=(a,b)=>a===a.toUpperCase()&&a.length>1?b.toUpperCase():/^[A-Z]/.test(a)?b[0].toUpperCase()+b.slice(1):b;
function check(value,{final=false,limit=100}={}){
 const s=String(value||'').slice(0,12000),ts=token(s),out=[];
 const gap=(a,b)=>a&&b&&/^[ \t]+$/.test(s.slice(a.end,b.start));
 const intact=t=>t&&!/[-'’]/.test(s[t.start-1]||'')&&!/[-'’]/.test(s[t.end]||'');
 const complete=t=>t&&(final||t.end<s.length);
 const closed=(idx)=>{
  const t=ts[idx],n=ts[idx+1];if(!complete(t)||!intact(t))return false;
  if(!n)return final||t.end<s.length;
  if(/[.,!?;:\n)\]"]/u.test(s.slice(t.end,n.start)))return true;
  return gap(t,n)&&(quantityClosed.has(n.word)||Mverb.has(n.word)&&!pairs.has(n.word)&&!plurals.has(n.word));
 };
 const paired=(idx)=>{const t=ts[idx],n=ts[idx+1],n2=ts[idx+2],p=ts[idx-1],p2=ts[idx-2];return (gap(t,n)&&gap(n,n2)&&['after','by','to','for','upon','against','with'].includes(n.word)&&n2.word===t.word)||(gap(p2,p)&&gap(p,t)&&['after','by','to','for','upon','against','with'].includes(p.word)&&p2.word===t.word);};
 const priorClause=t=>s.slice(Math.max(0,t.start-180),t.start).split(/[.!?;\n]/).at(-1);
 const add=(a,b,rep,id,note,{confidence='check',category='文法',alternatives=[],adviceType}={})=>{
  if(!a||!b||!intact(a)||!intact(b)||!complete(b))return;
  const original=s.slice(a.start,b.end),replacement=capitalize(original,rep);
  if(original===replacement||out.some(x=>a.start<x.end&&b.end>x.start))return;
  out.push({id:'nominal-'+id,start:a.start,end:b.end,original,replacement,category,level:'A1',confidence,note,...(adviceType?{adviceType}:{}),...(alternatives.length?{alternatives:alternatives.map(x=>capitalize(original,x))}:{})});
 };
 function nounAfter(i){let j=i;while(ts[j]&&j<i+3&&adjectives.has(ts[j].word)&&gap(ts[j-1],ts[j]))j++;return j;}
 for(let i=0;i<ts.length;i++){
  const t=ts[i],n=ts[i+1],p=ts[i-1],w=t.word;if(!n||!gap(t,n))continue;
  // Quantity rules support intervening known adjectives and explicit noun inflections.
  const single=['one','1','a','an','each','every','another','this','that','either','neither'].includes(w);
  const multi=['two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','many','several','both','few','these','those'].includes(w)||/^\d+$/.test(w)&&Number(w)>1;
  if(single||multi){
   const j=nounAfter(i+1),noun=ts[j];if(noun&&closed(j)&&/^[a-z]+$/.test(noun.raw)){
    const singular=plurals.get(noun.word),pl=pairs.get(noun.word);
    // "one days" and similar, but "this/that books" is better solved by a demonstrative change.
    if(single&&singular&&!(Mverb.has(noun.word)&&['one','each','either','neither'].includes(w)&&(!p||!gap(p,t)||/^[.!?;]$/.test(s.slice(p.end,t.start).trim())))){
     if(['this','that'].includes(w))add(t,t,w==='this'?'these':'those','demonstrative-number','複数名詞には these / those を使います。');
     else if(!(w==='a'||w==='an')||noun.word!=='people'){
      if((w==='a'||w==='an')&&j===i+1&&article(singular)!==w)add(t,noun,article(singular)+' '+singular,'article-number','a / an は単数の名詞と組み合わせます。');
      else add(noun,noun,singular,'singular-quantity-'+singular,'one / a / each / every などの後は、原則として単数名詞です。');
     }
    }
    if(multi&&pl){if(['these','those'].includes(w))add(noun,noun,pl,'demonstrative-noun','these / those の後ろは複数形にします。');
     else add(noun,noun,pl,'plural-quantity-'+noun.word,'複数の数や数量を表すときは、可算名詞を複数形にします。');}
   }
  }
  // one of + determiner + (adjective) + noun => plural group.
  if(w==='one'&&n.word==='of'&&ts[i+2]&&gap(n,ts[i+2])&&['the','my','your','his','her','its','our','their','these','those'].includes(ts[i+2].word)){
   const j=nounAfter(i+3),noun=ts[j];if(noun&&gap(ts[j-1],noun)&&closed(j)&&pairs.has(noun.word)&&/^[a-z]+$/.test(noun.raw))add(noun,noun,pairs.get(noun.word),'one-of-'+noun.word,'one of ～ は複数のもののうちの一つなので、後ろの名詞は複数形です。');
  }
  // Local preposition/article combinations. Never touch capitalized names or a modifying noun.
  if(placePrep.has(w)){
   const j=nounAfter(i+1),noun=ts[j];
   if(noun&&gap(ts[j-1],noun)&&closed(j)&&places.has(noun.word)&&/^[a-z]+$/.test(noun.raw)&&!determiner.has(n.word)&&!paired(j)&&!(['house','office','market','field','temple','shrine'].includes(noun.word)&&!(/\b(?:live|lives|lived|living|sit|sits|sat|sleep|sleeps|slept|play|plays|played|playing|walk|walks|walked|go|goes|went|going|visit|visits|visited|visiting|arrive|arrives|arrived)\b/i.test(priorClause(t))||sport.test(priorClause(t))))){
    let prep=t.raw.toLowerCase(),location=s.slice(n.start,noun.end),prefix=priorClause(t);
    if(noun.word==='yard'&&w==='at'&&yardActions.test(prefix))prep='in';
    if(noun.word==='field'&&['in','at'].includes(w)&&sport.test(prefix))prep='on';
    add(t,noun,prep+' the '+location,'location-article-'+noun.word,'場所を表す単数可算名詞には通常、冠詞や所有格が必要です。特定の場所なら the、初めて紹介する場所なら a / an を選びましょう。',{alternatives:[prep+' '+article(n.word)+' '+location]});
   }
   // at my/the yard can mean a yard as a site; for physical recreation offer in, not a mandatory correction.
   if(w==='at'&&determiner.has(n.word)&&ts[i+2]?.word==='yard'&&gap(n,ts[i+2])&&closed(i+2)&&yardActions.test(priorClause(t)))add(t,t,'in','yard-preposition','庭の中で遊ぶ・運動するなら in the yard / in my yard が自然です。特定の施設を指す at は文脈次第で可能です。',{category:'語法',confidence:'advice',adviceType:'前置詞の使い分け'});
   // yield is a real word (crop output/return), not a spelling error. Direct sport context
   // makes yard/field plausible, but only the writer can establish the intended location.
   if(['at','in','on'].includes(w)&&determiner.has(n.word)&&ts[i+2]?.word==='yield'&&gap(n,ts[i+2])&&closed(i+2)&&sport.test(priorClause(t))){
    add(t,ts[i+2],'in '+n.raw+' yard','sport-yield','yield は「収穫量・利回り」などの意味です。庭なら yard、野球場・競技場なら field が候補です。意図した場所を確認しましょう。',{category:'語法',confidence:'advice',adviceType:'単語の使い分け',alternatives:['on '+n.raw+' field',/\bbaseball\b/i.test(priorClause(t))?'on a baseball field':'on a sports field']});
   }
  }
  // Article omitted after clear pronoun + known transitive verb, with concrete object.
  if(objectVerbs.has(Mverb.get(w))&&p&&pronouns.has(p.word)&&gap(p,t)){
   const j=nounAfter(i+1),noun=ts[j];if(noun&&gap(ts[j-1],noun)&&objects.has(noun.word)&&closed(j)&&!paired(j)&&/^[a-z]+$/.test(noun.raw)&&!determiner.has(n.word)){
    // "have a drink"/"eat an apple", but "have lunch" etc. are untouched.
    const original=s.slice(n.start,noun.end);add(n,noun,article(n.word)+' '+original,'object-article-'+noun.word,'単数のもの・人物を初めて示す場合は a / an が必要です。特定のものなら the を選びましょう。',{alternatives:['the '+original]});
   }
  }
  if(['is','am','are','was','were','be','became','become','becomes'].includes(w)&&p&&gap(p,t)&&(pronouns.has(p.word)||p.word==='there'||p.word==='to')){
   const j=nounAfter(i+1),noun=ts[j];if(noun&&gap(ts[j-1],noun)&&closed(j)&&/^[a-z]+$/.test(noun.raw)&&!determiner.has(n.word)&&((p.word==='there'&&objects.has(noun.word))||(p.word!=='there'&&occupations.has(noun.word)))){
    const original=s.slice(n.start,noun.end),subject=p.word==='to'?priorClause(t).match(/^\s*(I|you|he|she|we|they)\s+(?:[a-z]+\s+){1,5}to\s*$/i)?.[1].toLowerCase():p.word;
    if(['we','they'].includes(subject)&&pairs.has(noun.word))add(noun,noun,pairs.get(noun.word),'occupation-plural-'+noun.word,'複数の人の職業を表す場合は、職業名も複数形にします。');
    else if(subject&&subject!=='to'&&(!['are','were'].includes(w)||subject!=='there'))add(n,noun,article(n.word)+' '+original,'complement-article-'+noun.word,'職業や単数の人・ものを表す名詞には通常 a / an が必要です。',{alternatives:subject==='you'&&pairs.has(noun.word)?[s.slice(n.start,noun.start)+pairs.get(noun.word)]:['the '+original]});
   }
  }
 }
 // Correctly spelled words may still conflict with a narrowly defined phrase.
 // Advice rather than an assertion of intent; do not touch standalone homophones.
 const confusions=[
  [/\b(?:a|the|my|our|your|his|her|their)\s+(quite)\s+(?:place|room|street|area|park|library|garden)\b/gi,'quiet','quiet-quite','quiet は「静かな」、quite は「かなり」という意味です。'],
  [/\b(?:a|the|my|our|your|his|her|their)\s+(desert)\s+(?:menu|spoon|plate|buffet)\b/gi,'dessert','dessert-desert','dessert は食後のデザート、desert は砂漠です。'],
  [/\b(?:for|as)\s+(desert)\s*[,!.?]/gi,'dessert','meal-dessert','食事のデザートなら dessert です。'],
  [/\b(?:I|you|we|they|he|she)\s+(loose)\s+(?:my|your|his|her|our|their|the)\s+(?:keys?|wallet|phone|bag|ticket|passport|game|match|chance)\b/gi,'lose','lose-verb','「失う・負ける」の動詞は lose（過去形 lost）です。'],
  [/\b(?:I|you|we|they|he|she)\s+(breath)\s+(?:deeply|slowly|normally|heavily)\b/gi,'breathe','breath-breathe','breath は名詞「息」、breathe は動詞「呼吸する」です。'],
  [/\b(?:can|could|will|would|should|must|may|might|to)\s+(?:(?:I|you|he|she|it|we|they)\s+)?(advice)\s+(?:me|you|him|her|us|them|students|people)\b/gi,'advise','advice-advise','advice は名詞「助言」、advise は動詞「助言する」です。'],
  [/\b(?:can|could|will|would|should|must|may|might|to)\s+(?:(?:I|you|he|she|it|we|they)\s+)?(breath)\s+(?:deeply|slowly|normally|again)\b/gi,'breathe','breathe-modal','動詞は breathe、名詞は breath です。'],
  [/\b(?:can|could|will|would|should|must|may|might|to)\s+(wrote)\s+(?:a|an|the|my|your|this|that)\b/gi,'write','write-base','助動詞や to の後は write の原形です。'],
  [/\b(?:I|you|we|they|he|she)\s+(here)\s+(?:a|the|your|his|her|their|some)\s+(?:voice|sound|noise|music|song|story|news)\b/gi,'hear','hear-here','hear は「聞こえる」、here は「ここ」です。'],
  [/\b(?:a|an|the|my|your|his|her|our|their)\s+(peace)\s+of\s+(?:cake|paper|bread|wood|cheese|chocolate|furniture)\b/gi,'piece','piece-peace','piece は「一片」、peace は「平和」です。'],
  [/\b(?:a|an|the|my|your|his|her|our|their)\s+(desert)\s+after\s+(?:lunch|dinner|the meal)\b/gi,'dessert','dessert-after-meal','食後に食べるものは dessert（デザート）です。'],
  [/\b(?:better|worse|more|less|rather|higher|lower|faster|slower|older|younger|bigger|smaller|longer|shorter|taller|stronger|cheaper)\s+(then)\s+(?:me|you|him|her|us|them|my|your|his|her|our|their|the|a|an|\d+)\b/gi,'than','than-then','比較を表す「〜より」は than、then は「そのとき・それから」です。'],
  [/\b(?:I|you|he|she|we|they)\s+(?:know|knew|wonder|wondered|ask|asked)\s+(weather)\s+(?:I|you|he|she|it|we|they)\s+(?:can|could|will|would|should|may|might|is|are|was|were|am|have|has|had|do|does|did)\b/gi,'whether','whether-weather','whether は「〜かどうか」、weather は「天気」です。']
 ];
 // Avoid uncertain patterns that do not encode a plausible intended phrase.
 for(const [re,replacement,id,note] of confusions){
  for(const m of s.matchAll(re)){
   const start=m.index+m[0].toLowerCase().indexOf(m[1].toLowerCase()),t=ts.find(x=>x.start===start&&x.raw===m[1]);
   if(t){const i=ts.indexOf(t),prev=ts[i-1]?.word,aux=ts[i-2]?.word,rep=['he','she','it'].includes(prev)&&!['can','could','will','would','should','must','may','might'].includes(aux)&&['lose','hear','breathe'].includes(replacement)?replacement+'s':replacement;add(t,t,rep,id,note,{category:'語法',confidence:'advice',adviceType:'単語の使い分け'});}
  }
 }
 return out.sort((a,b)=>a.start-b.start).slice(0,Math.max(0,limit));
}
root.PicScribeNominalGrammar={check,pairs:[...pairs],stats:{countNouns:pairs.size,places:places.size,objects:objects.size,occupations:occupations.size}};
if(typeof module!=='undefined')module.exports=root.PicScribeNominalGrammar;
})(globalThis);
