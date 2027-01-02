/* PicScribe Writing Review: conservative, explainable, local English analysis. */
(function(root){
'use strict';
const categories={grammar:'文法・文構造',usage:'語法・自然さ',spelling:'スペル・表記',clarity:'明確さ',content:'内容・構成'};
const rules=[];
function rule(id,category,pattern,rewrite,note,example=''){rules.push({id,category,pattern,rewrite,note,example});}
const r=(id,pattern,rewrite,note,example)=>rule(id,'grammar',pattern,rewrite,note,example);
const u=(id,pattern,rewrite,note,example)=>rule(id,'usage',pattern,rewrite,note,example);
const c=(id,pattern,rewrite,note,example)=>rule(id,'clarity',pattern,rewrite,note,example);
const sameCase=(original,replacement)=>/^[A-Z]/.test(original)&&/^[a-z]/.test(replacement)?replacement[0].toUpperCase()+replacement.slice(1):replacement;
const object='me|you|him|her|us|them|people|students|children|everyone|someone|others|myself|yourself|themselves';
const verbs='go|come|get|take|give|make|do|have|be|learn|study|work|play|read|write|speak|listen|see|meet|help|feel|think|know|understand|move|walk|run|try|use|eat|buy|travel|visit|join|improve|practice|choose|finish|start|change|become|find|live|stay|achieve|remember|protect|enjoy|believe|want|like|need|agree|solve|prepare|keep|bring|share';
const forms={
 go:['goes','went','gone','going'],come:['comes','came','come','coming'],get:['gets','got','got','getting'],take:['takes','took','taken','taking'],give:['gives','gave','given','giving'],make:['makes','made','made','making'],do:['does','did','done','doing'],have:['has','had','had','having'],be:['is','was','been','being'],
 see:['sees','saw','seen','seeing'],meet:['meets','met','met','meeting'],eat:['eats','ate','eaten','eating'],buy:['buys','bought','bought','buying'],write:['writes','wrote','written','writing'],read:['reads','read','read','reading'],speak:['speaks','spoke','spoken','speaking'],think:['thinks','thought','thought','thinking'],know:['knows','knew','known','knowing'],feel:['feels','felt','felt','feeling'],find:['finds','found','found','finding'],become:['becomes','became','become','becoming'],run:['runs','ran','run','running'],bring:['brings','brought','brought','bringing'],keep:['keeps','kept','kept','keeping'],choose:['chooses','chose','chosen','choosing'],
 study:['studies','studied','studied','studying'],try:['tries','tried','tried','trying'],practice:['practices','practiced','practiced','practicing'],plan:['plans','planned','planned','planning'],stop:['stops','stopped','stopped','stopping'],swim:['swims','swam','swum','swimming'],fly:['flies','flew','flown','flying'],lie:['lies','lay','lain','lying']
};
function form(v,i){v=v.toLowerCase();if(forms[v])return forms[v][i];if(i===0)return /(?:s|sh|ch|x|z|o)$/.test(v)?v+'es':/[^aeiou]y$/.test(v)?v.slice(0,-1)+'ies':v+'s';if(i===3)return /[^e]e$/.test(v)?v.slice(0,-1)+'ing':v+'ing';return /e$/.test(v)?v+'d':/[^aeiou]y$/.test(v)?v.slice(0,-1)+'ied':v+'ed';}
const baseList=Array.from(new Set(verbs.split('|').concat(Object.keys(forms))));
const inflections=new Map();
for(const base of baseList)for(let i=0;i<4;i++){const f=form(base,i);if(f!==base&&!inflections.has(f))inflections.set(f,base);}
const verbPattern=baseList.join('|'),inflected=[...inflections.keys()].sort((a,b)=>b.length-a.length).join('|');
// Whole phrase diagnostics: the missing action matters more than an isolated preposition.
u('causative-direction',new RegExp('\\b(make|makes|made)\\s+('+object+')\\s+forward\\s+(?:to|along|on|in|toward|towards)\\s+(?:the|their|my|your|his|her|our|a|its)\\s+(path|way)\\b','gi'),m=>(/made/i.test(m[1])?'helped':/makes/i.test(m[1])?'helps':'help')+' '+m[2]+' move forward along '+({me:'my',him:'his',her:'her',us:'our',you:'your',myself:'my',yourself:'your'}[m[2].toLowerCase()]||'their')+' '+m[3],'forward は方向を示す副詞です。この文では move（前進する）という動詞が必要です。道・進路に沿って進むなら move forward along ... が自然です。','A dream helps people move forward toward their goals.');
r('causative-to',new RegExp('\\b(make|makes|made|let|lets)\\s+('+object+')\\s+to\\s+('+verbPattern+')\\b','gi'),m=>m[1]+' '+m[2]+' '+m[3],'make / let + 人 + 動詞の原形。to は不要です。','My teacher made me think.');
r('encourage-infinitive',new RegExp('\\b(encourage[sd]?|allow[sed]*|ask[sed]*|tell[s]?|told|want[sed]*|invite[sd]?)\\s+('+object+')\\s+('+verbPattern+')\\b','gi'),m=>m[1]+' '+m[2]+' to '+m[3],'この動詞は「人 + to + 動詞の原形」で後ろの行動を表します。','My teacher encouraged me to try.');
r('modal-form',new RegExp('\\b(can|could|should|must|may|might|will|would)\\s+(not\\s+)?(to\\s+)?('+inflected+')\\b','gi'),m=>m[1]+' '+(m[2]||'')+inflections.get(m[4].toLowerCase()),'助動詞の後は動詞の原形です。','She can speak English.');
r('modal-to',new RegExp('\\b(can|could|should|must|may|might|will|would)\\s+(not\\s+)?to\\s+('+verbPattern+')\\b','gi'),m=>m[1]+' '+(m[2]||'')+m[3],'助動詞の後に to は置きません。','We should protect nature.');
r('auxiliary-form',new RegExp('\\b(do|does|did|don[’\']t|doesn[’\']t|didn[’\']t)\\s+(not\\s+)?('+inflected+')\\b','gi'),m=>m[1]+' '+(m[2]||'')+inflections.get(m[3].toLowerCase()),'do / does / did が時制や人称を表すので、後ろは動詞の原形です。','He did not go to school.');
r('third-person',new RegExp('(?:^|[.!?]\\s+|[;]\\s+)(he|she|it|my (?:father|mother|brother|sister|friend|teacher)|the (?:boy|girl|student|teacher|dog|cat))\\s+((?:always|usually|often|sometimes|never)\\s+)?('+baseList.filter(v=>!['be','read'].includes(v)).join('|')+')\\b','gim'),m=>m[0].slice(0,m[0].length-m[3].length)+form(m[3],0),'現在形の三人称単数では、動詞に -s / -es を付けます。時制も確認しましょう。','She always studies English.');
r('plural-subject',new RegExp('(?:^|[.!?]\\s+)(I|we|they|you|people|students|children)\\s+((?:always|usually|often|never)\\s+)?('+baseList.filter(v=>v!=='be').map(v=>form(v,0)).join('|')+')\\b','gim'),m=>m[0].slice(0,m[0].length-m[3].length)+inflections.get(m[3].toLowerCase()),'I / you / we / they や複数主語の現在形では、動詞は原形です。','They play soccer.');
r('be-agreement',/\b(I) (?:are|is)\b/gi,m=>m[1]+' am','I に対応する be 動詞は am。');
r('be-singular',/\b(he|she|it|my (?:dream|goal|friend|teacher|mother|father)) (?:am|are)\b/gi,m=>m[1]+' is','単数主語に対応する be 動詞は is。');
r('be-plural',/\b(we|you|they|people|children|students) (?:am|is)\b/gi,m=>m[1]+' are','この主語には are を使います。');
r('be-past',/\b(we|you|they|people|children|students) was\b/gi,m=>m[1]+' were','過去形の be 動詞と主語を一致させましょう。');
r('gerund-required',new RegExp('\\b(enjoy(?:s|ed)?|finish(?:es|ed)?|avoid(?:s|ed)?|mind(?:s|ed)?|practice(?:s|d)?|consider(?:s|ed)?|suggest(?:s|ed)?)\\s+to\\s+('+verbPattern+')\\b','gi'),m=>m[1]+' '+form(m[2],3),'この動詞の後に行動を置く場合、動名詞（-ing）が自然です。','I enjoy reading books.');
r('infinitive-required',new RegExp('\\b(want(?:s|ed)?|hope(?:s|d)?|decide(?:s|d)?|plan(?:s|ned)?|promise(?:s|d)?|agree(?:s|d)?)\\s+('+baseList.map(v=>form(v,3)).join('|')+')\\b','gi'),m=>m[1]+' to '+baseList.find(v=>form(v,3)===m[2].toLowerCase()),'意志・計画を表すこの動詞の後は to + 動詞の原形が自然です。','I decided to study abroad.');
r('forward-gerund',new RegExp('\\b(look(?:s|ed|ing)? forward to)\\s+('+verbPattern+')\\b','gi'),m=>m[1]+' '+form(m[2],3),'look forward to の to は前置詞。後ろは動名詞です。','I look forward to seeing you.');
r('preposition-gerund',new RegExp('\\b(interested in|good at|afraid of|thank you for|without|by)\\s+('+verbPattern+')\\b','gi'),m=>m[1]+' '+form(m[2],3),'前置詞の後に動作を置く場合は動名詞（-ing）です。','I am interested in learning English.');
r('age',/\b(I|you|we|they|he|she)\s+(?:have|has)\s+(\d{1,3})\s+years? old\b/gi,m=>m[1]+' '+(/^i$/i.test(m[1])?'am':/^(he|she)$/i.test(m[1])?'is':'are')+' '+m[2]+' years old','年齢は be + 数字 + years old で表します。');
r('article-vowel',/\ba (apple|egg|idea|example|answer|umbrella|orange|opportunity|interesting|important|honest|hour|English)\b/gi,m=>'an '+m[1],'母音で始まる音の前は an。');
r('article-consonant',/\ban (book|dog|cat|student|teacher|doctor|university|European|useful|unique|one)\b/gi,m=>'a '+m[1],'子音で始まる音の前は a。');
r('double-article',/\b(a|an|the)\s+(a|an|the)\b/gi,m=>m[2],'冠詞が重複しています。');
r('uncountable-many',/\b(many|few|several|a few)\s+(information|advice|homework|furniture|equipment|knowledge|research|traffic|luggage)\b/gi,m=>(/few/i.test(m[1])?'little':/several/i.test(m[1])?'some':'a lot of')+' '+m[2],'この名詞は通常不可算名詞です。数ではなく量を表します。');
r('uncountable-plural',/\b(informations|advices|homeworks|furnitures|equipments|knowledges|luggages)\b/gi,m=>m[0].slice(0,-1),'この名詞は通常不可算なので複数形にしません。');
r('irregular-plural',/\b(childs|childrens|womans|mans|mouses|tooths|foots|persons people)\b/gi,m=>({childs:'children',childrens:'children',womans:'women',mans:'men',mouses:'mice',tooths:'teeth',foots:'feet','persons people':'people'}[m[0].toLowerCase()]),'不規則な複数形を使います。');
r('there-agreement',/\bthere is (many|several|a few|two|three|four|five)\b/gi,m=>'there are '+m[1],'後ろに複数名詞が続くため there are が自然です。');
r('double-comparative',/\bmore (better|easier|faster|slower|stronger|weaker|higher|lower|bigger|smaller|longer|shorter|harder)\b/gi,m=>m[1],'比較級が重複しています。');
r('double-superlative',/\bmost (best|worst|largest|smallest|highest|lowest|easiest|hardest)\b/gi,m=>m[1],'最上級が重複しています。');
r('be-lexical',/\b(I am|you are|we are|they are|he is|she is)\s+(agree|understand|know|want|believe|need)\b/gi,m=>m[1].split(' ')[0]+' '+(/^(he|she)/i.test(m[1])?form(m[2],0):m[2]),'be 動詞と一般動詞を重ねず、主語に合う一般動詞を使いましょう。');
r('because-clause',/\bbecause of\s+(I|you|we|they|he|she|it)\s+(am|is|are|was|were|can|will|have|has|like|want|need)\b/gi,m=>'because '+m[1]+' '+m[2],'主語と動詞のある節には because を使います。');
r('past-marker',new RegExp('(?:^|[.!?]\\s+)(Yesterday|Last (?:week|month|year)|Two days ago),?\\s+(I|we|they|he|she)\\s+('+verbPattern+')\\b','gi'),m=>m[0].slice(0,m[0].length-m[3].length)+form(m[3],1),'過去の出来事を表す時の語句なので、動詞の過去形を検討しましょう。');
r('perfect-past',/\b(have|has)\s+(went|saw|ate|wrote|took|gave|did|came|bought|spoke|ran|became|was|were)\b/gi,m=>m[1]+' '+({went:'gone',saw:'seen',ate:'eaten',wrote:'written',took:'taken',gave:'given',did:'done',came:'come',bought:'bought',spoke:'spoken',ran:'run',became:'become',was:'been',were:'been'}[m[2].toLowerCase()]),'現在完了形は have / has + 過去分詞です。');
r('to-base',new RegExp('\\b(want|wants|wanted|hope|hopes|hoped|need|needs|needed|decide|decides|decided) to ('+inflected+')\\b','gi'),m=>m[1]+' to '+inflections.get(m[2].toLowerCase()),'to 不定詞の後は動詞の原形です。');
u('listen-to',/\b(listen(?:s|ed|ing)?)\s+(music|songs|the radio|English|the teacher)\b/gi,m=>m[1]+' to '+m[2],'listen は対象の前に to が必要です。');
u('discuss-about',/\b(discuss(?:es|ed|ing)?) about\b/gi,m=>m[1],'discuss は話題を直接目的語に取ります。');
u('explain-person',/\b(explain(?:s|ed|ing)?) (me|him|her|us|them) (?:about\s+)?(?=(?:the|a|an|how|why|what|that|this)\b)/gi,m=>m[1]+' to '+m[2]+' ','人に説明する場合は explain ... to 人。語順も確認しましょう。');
u('depend-on',/\b(depend(?:s|ed|ing)?) of\b/gi,m=>m[1]+' on','「〜に依存する」は depend on。');
u('interested-in',/\binterested (about|on|for)\b/gi,'interested in','「〜に興味がある」は interested in。');
u('arrive-place',/\b(arrive(?:s|d)?|arriving) to (the (?:station|airport|hotel|school|museum|park))\b/gi,m=>m[1]+' at '+m[2],'建物や地点への到着は arrive at。');
u('go-home',/\b(go|goes|went|going|come|comes|came|coming) to home\b/gi,m=>m[1]+' home','home は方向を表す副詞として使えるため to は不要です。');
u('married-to',/\bmarried (with) (him|her|a man|a woman|a teacher|my friend)\b/gi,m=>'married to '+m[2],'配偶者を指す場合は married to。');
u('collocations',/\b(do|does|did|doing|make|makes|made|making|take|takes|took|taking|get|gets|got|getting) (a mistake|mistakes|a decision|decisions|homework|research|an effort|efforts|a speech|a question|questions|attention|a conclusion|a solution)\b/gi,m=>{
 const v=m[1].toLowerCase(),noun=m[2].toLowerCase(),expected=({'a mistake':'make',mistakes:'make','a decision':'make',decisions:'make',homework:'do',research:'do','an effort':'make',efforts:'make','a speech':'give','a question':'ask',questions:'ask',attention:'pay','a conclusion':'reach','a solution':'find'})[noun];
 const base=inflections.get(v)||v;if(base===expected||noun==='a question'&&base==='make'&&/exam|test|quiz/i.test(m.input))return null;
 if(base==='take'&&noun==='a decision')return null; // valid British English
 if(!['do','make','take','get'].includes(base))return null;
 // Distinguish lexical-choice errors from legitimate alternative meanings.
 const strongPairs={do:['a mistake','mistakes','a decision','decisions','an effort','efforts','a speech','attention'],make:['homework','research','attention'],take:['a mistake','mistakes','an effort','efforts'],get:[]};
 if(!strongPairs[base].includes(noun))return null;
 // Some combinations have distinct valid meanings, e.g. take a question from the audience.
 if((noun==='a question'||noun==='questions')&&['take','get'].includes(base))return null;
 if(noun==='attention'&&base==='get'||noun==='homework'&&base==='get'||noun==='research'&&base==='get')return null;
 const i=v===base?-1:[0,1,2,3].find(i=>form(base,i)===v);return (i===-1||i===undefined?expected:form(expected,i))+' '+m[2];
},'名詞と動詞の自然な組み合わせ（コロケーション）を確認しましょう。','make a decision / do homework / pay attention');
u('word-order',/\b(I|you|we|they|he|she) (like|likes|love|loves|enjoy|enjoys) very much (English|music|sports|soccer|reading|books)\b/gi,m=>m[1]+' '+m[2]+' '+m[3]+' very much','very much は通常、目的語の後ろに置きます。');
u('very-adjective',/\b(?:too|very) much (expensive|difficult|easy|important|convenient|beautiful|interesting|happy)\b/gi,m=>m[0].split(' ')[0]+' '+m[1],'形容詞には too / very を直接つけます。');
c('redundancy',/\b(in my opinion,?\s+I think|I think,?\s+in my opinion)\b/gi,'I think','意見を表す表現が重複しています。どちらか一つで十分です。');
c('reason',/\bthe reason why is because\b/gi,'the reason is that','理由を導く表現を重ねず、the reason is that にすると明確です。');
c('repeat-marker',/\b(for example,?\s+such as|such as,?\s+for example)\b/gi,'for example','例示表現が重複しています。');
c('duplicate-word',/\b(the|a|an|to|of|and|very|with|for|in|on|is|are|was|were|but)\s+\1\b/gi,m=>m[1],'同じ語が続いています。意図しない重複か確認しましょう。');
u('every-morning',/\bevery day morning\b/gi,'every morning','毎朝は every morning。');
u('transition',/\b(?:in the other hand|on the other hands)\b/gi,'on the other hand','対比の定型表現は on the other hand。');
u('same-as',/\bas same as\b/gi,'the same as','比較には the same as を使います。');
// Additional learner constructions: restrict replacements to explicit forms, not ambiguous words.
r('missing-to',new RegExp('(?:^|[.!?]\\s+)(I|you|we|they|he|she)\\s+(want|wants|wanted|hope|hopes|hoped|decide|decides|decided|need|needs|needed)\\s+('+baseList.filter(v=>!['help','work','study','practice','change','share','play','travel','run','visit','use','read','finish','start'].includes(v)).join('|')+')\\b','gi'),m=>m[0].slice(0,m[0].length-m[3].length)+'to '+m[3],'希望・決定を表す動詞の後に行動を続けるなら to + 動詞の原形です。');
r('ability-double',/\b(can|could) (?:be )?able to\b/gi,m=>m[1],'can / could と be able to は同じ能力を表すので重ねません。');
r('modal-double',/\b(will|would) (can|could)\b/gi,m=>m[1]+' be able to','助動詞はそのまま二つ重ねず、be able to を使います。');
r('able-base',new RegExp('\\bable to ('+inflected+')\\b','gi'),m=>'able to '+inflections.get(m[1].toLowerCase()),'be able to の後ろは動詞の原形です。');
r('doesnt-have',/\b(he|she|it) don[’']t\b/gi,m=>m[1]+" doesn't",'三人称単数の否定は does not / doesn’t。');
r('dont-plural',/\b(I|you|we|they) doesn[’']t\b/gi,m=>m[1]+" don't",'この主語の否定は do not / don’t。');
r('its-possessive',/\bit[’']s (own|color|colour|name|size|price|shape|tail|head|owner)\b/gi,m=>'its '+m[1],'所有を示す its にはアポストロフィを入れません。');
r('one-of',/\bone of (my|the|our|their|your) (friend|student|teacher|reason|problem|goal|dream|book|classmate|hobby)\b/gi,m=>'one of '+m[1]+' '+(/y$/.test(m[2])?m[2].slice(0,-1)+'ies':m[2]+'s'),'one of の後ろには複数名詞を置きます。');
r('each-of',/\beach of (the|my|our|their|these|those) (student|teacher|friend|book|child)\b/gi,m=>'each of '+m[1]+' '+(m[2]==='child'?'children':m[2]+'s'),'each of の後ろは複数名詞です。');
u('go-there',/\b(go|goes|went|going|come|comes|came|coming) to (there|here|abroad|overseas)\b/gi,m=>m[1]+' '+m[2],'there / here / abroad は方向を示す副詞なので to は不要です。');
u('suggest-person',new RegExp('\\b(suggest|suggests|suggested)\\s+(I|you|we|they|he|she|me|him|her|us|them)\\s+to\\s+('+verbPattern+')\\b','gi'),m=>m[1]+' that '+({me:'I',him:'he',her:'she',us:'we',them:'they'}[m[2].toLowerCase()]||m[2])+' '+m[3],'提案を表す suggest は suggest that + 主語 + 動詞の原形、または suggest + 動名詞が自然です。');
u('participate-in',/\b(participate|participates|participated|participating) (the|a|an) (event|competition|meeting|activity|class|program|programme)\b/gi,m=>m[1]+' in '+m[2]+' '+m[3],'参加する対象には participate in を使います。');
u('preposition-responsibility',/\btake responsibility of\b/gi,'take responsibility for','責任を負う対象には for。');
u('pay-attention-to',/\bpay attention (?:on|at)\b/gi,'pay attention to','注意を向ける対象には to を使います。');
u('good-at',/\b(bad|good|excellent|skilled) in (playing|singing|speaking|writing|drawing|reading|swimming|cooking|solving)\b/gi,m=>m[1]+' at '+m[2],'技能や活動が得意・苦手な場合は at + 動名詞。');
u('have-fun',/\b(have|has|had) (?:a )?fun to (play|read|study|learn|talk|travel|swim)\b/gi,m=>m[1]+' fun '+form(m[2],3),'have fun + 動名詞で「〜して楽しむ」と表現します。');
u('take-care',/\b(take|takes|took|taking) care (?:for|about) (my|your|his|her|our|their|the)\b/gi,m=>m[1]+' care of '+m[2],'世話をする場合は take care of。');
c('both-and',/\bboth (of )?(the )?(?:two) (people|friends|books|options|choices)\b/gi,m=>'both '+(m[2]||'')+m[3],'both には「両方」の意味があるので two を重ねる必要はありません。');
c('return-back',/\b(return|returns|returned|returning) back to\b/gi,m=>m[1]+' to','return 自体に「戻る」の意味があります。簡潔にできます。');
c('repeat-again',/\b(repeat|repeats|repeated|repeating) again\b/gi,m=>m[1],'repeat 自体に「繰り返す」の意味があります。強調でなければ again を省けます。');
// Safe subset of the existing natural-expression bank: do not auto-label valid alternative styles as errors.
const safeBank=new Set(['an advice','an information','many homework','much books','one of the student','informations','advices','childs','do a speech','make attention','take an advice','too much expensive','very much convenient','as same as','on the other hands','in the other hand','at first of all','make homework','do a mistake','do a decision','make research','look forward to meet','want going','enjoy to read','finish to write','avoid to use','decide going','I am agree','I am understand','I am enjoy','more better','more easier','most best','many information','many advice','should to','must to','can to','because of it is','for example such as','reason why is because']);
function analyze(value,{caret,complete=false}={}){
 value=String(value||'');caret=Number.isInteger(caret)?caret:value.length;
 const found=[];
 const add=(id,category,start,original,replacement,note,example='',priority=1)=>{
  if(typeof replacement!=='string'||!original||original===replacement)return;
  if(start<0||value.slice(start,start+original.length)!==original)return;
  const end=start+original.length;
  if(!complete&&end===value.length&&/[A-Za-z]$/.test(original))return;
  found.push({id,category,start,end,original,replacement:sameCase(original,replacement),note,example,priority});
 };
 for(const {id,category,pattern,rewrite,note,example} of rules){
  for(const m of value.matchAll(pattern)){
   if(id==='infinitive-required'&&!/^(?:[.!?,;]|$|\s+(?:to|in|at|on|for|with|abroad|today|tomorrow|soon|again|more|every|hard|well)\b)/i.test(value.slice(m.index+m[0].length)))continue;
   // Third-person base forms can be modal/subjunctive only outside the recognized sentence starts.
   if(id==='perfect-past'&&m[2].toLowerCase()==='bought')continue;
   if(id==='auxiliary-form'&&!m[2]&&!/[’']t$/i.test(m[1]))continue;
   if(id==='missing-to'&&/^(?:\s+(?:a|an|the|my|your|our|their|some|more)\b)/i.test(value.slice(m.index+m[0].length))&&/^(?:take|make|give|get|have|do|buy|find)$/i.test(m[3]))continue;
   if(id==='be-lexical'&&/^[\w]+\s+\w+\s+\w+\s*-/i.test(m[0]))continue;
   // Avoid treating "by train", "by work", "without practice" (nouns) as a verb.
   if(id==='preposition-gerund'&&/^(?:work|practice|study|help|travel|change|play|run|read|use|share|start|finish|visit)$/i.test(m[2]))continue;
   if(id==='modal-form'&&/^(?:been|done|gone|seen|written|taken|given|chosen)$/i.test(m[4])&&/\b(?:have|be)\s*$/i.test(value.slice(0,m.index)))continue;
   const replacement=typeof rewrite==='function'?rewrite(m):rewrite;
   add(id,category,m.index,m[0],replacement,note,example,id==='causative-direction'?10:3);
  }
 }
 for(const item of root.PicScribeNavigatorLanguage?.natural||[]){
  if(!safeBank.has(item.source))continue;
  const pattern=new RegExp('\\b'+item.source.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\s+/g,'\\s+')+'\\b','gi');
  for(const m of value.matchAll(pattern))add('bank-'+item.id,'usage',m.index,m[0],item.suggestion,item.note,item.example,2);
 }
 const old=root.PicScribeAssist?.findIssues(complete?value+' ':value,caret)||[];
 for(const item of old)add('local-spelling',/スペル|大文字/.test(item.note)?'spelling':'grammar',item.start,item.original,item.replacement,item.note,'',1);
 // Prefer complete phrase fixes over overlapping fragments. Re-review after every edit.
 found.sort((a,b)=>b.priority-a.priority||(b.end-b.start)-(a.end-a.start)||a.start-b.start);
 const selected=[];for(const x of found)if(!selected.some(y=>x.start<y.end&&y.start<x.end))selected.push(x);
 selected.sort((a,b)=>a.start-b.start);
 return selected.map(({priority,...x})=>x);
}
function contentHints(value,{topic='',complete=false}={}){
 value=String(value||'');const hints=[];
 const sentences=(value.match(/[^.!?\n]+[.!?]+(?=\s|$)/g)||[]).map(s=>s.trim()).filter(Boolean);
 const words=value.match(/\b[A-Za-z]+(?:['’][A-Za-z]+)?\b/g)||[];
 const hint=(id,note,example='')=>hints.push({id,category:'content',note,example});
 if(complete&&value.trim()&&!/[.!?]["'”’)]*$/.test(value.trim()))hint('ending','最後の文が書き終わっている場合は、文末記号を確認しましょう。');
 const repeated=new Set();
 for(const s of sentences){const normalized=s.toLowerCase().replace(/[^a-z0-9 ]/g,'').replace(/\s+/g,' ').trim();if(normalized.split(' ').length>=4&&repeated.has(normalized)){hint('duplicate-sentence','同じ文が繰り返されています。次の理由や具体例に置き換えると内容が広がります。');break;}repeated.add(normalized);}
 if(sentences.length>=3&&words.length>=25){
  const starts=sentences.map(s=>s.match(/^[A-Za-z]+(?:\s+[A-Za-z]+)?/)?.[0]?.toLowerCase());
  if(starts.length>=3&&starts.slice(0,3).every(x=>x&&x===starts[0]))hint('varied-start','同じ表現で始まる文が続いています。理由・具体例・結果を表す語句も使ってみましょう。','For example, ... / As a result, ...');
  if(words.length>=40&&!/\b(because|since|for example|for instance|such as|one reason|another reason|so that)\b/i.test(value)&&/\b(I think|I believe|in my opinion|I agree|I disagree)\b/i.test(value))hint('support','自分の意見に対し、理由や具体例を一つ加えられるか確認しましょう。接続語がなくても十分に説明できている場合は修正不要です。','One reason is that ...');
  if(sentences.some(s=>s.split(/\s+/).length>=35))hint('long-sentence','長い文があります。主張と理由・例を分けると読み手が理解しやすくなる場合があります。');
  if(/\b(however|on the other hand|nevertheless)\b/i.test(sentences[0]))hint('contrast-start','最初の文が対比を示す表現で始まっています。前に何と対比するかが伝わるか確認しましょう。');
 }
 if(sentences.length>=2){
  const positions=new Map();
  for(const sentence of sentences){
   const m=sentence.match(/^I\s+(?:(do not|don[’']t)\s+)?(like|love|want|believe|agree with|support|enjoy)\s+(.+?)[.!?]+$/i);
   if(!m)continue;
   const key=(m[2]+' '+m[3]).toLowerCase().replace(/\s+/g,' ');
   if(positions.has(key)&&positions.get(key)!==!!m[1]){hint('contrasting-claims','同じ対象について肯定と否定が書かれています。意見が変わった理由や条件を説明すると、矛盾に見えにくくなります。');break;}
   positions.set(key,!!m[1]);
  }
 }
 if(complete&&sentences.length===1&&/^Because\s/i.test(sentences[0])&&!sentences[0].includes(','))hint('dependent-clause','Because で始まる理由だけの文に見えます。前の文につなぐ、または主節を加えられるか確認しましょう。','I want to study abroad because ...');
 return hints.slice(0,4);
}
root.PicScribeReview={analyze,contentHints,categories,ruleCount:rules.length};
})(typeof window!=='undefined'?window:globalThis);
