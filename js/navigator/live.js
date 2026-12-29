/* Live, local writing guidance. No text is transmitted. Examples are choices, not inferred facts. */
(function(root){
'use strict';
const normalize=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").trim();
const words=s=>(normalize(s).match(/[a-z]+(?:'[a-z]+)?/g)||[]);
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const phrase=(s,p)=>new RegExp('(?:^|[^a-z0-9])'+esc(normalize(p))+'(?:$|[^a-z0-9])','i').test(normalize(s));
const stem=w=>w.replace(/ies$/,'y').replace(/s$/,'');
const generic=new Set(['school','learning','event','story','trip','local','work','reading','game','art','job','experience','interest','food','waste','team','english']);
function identify(title,explicit,context=''){
 const topics=root.PicScribeNavigatorTopics||[];
 if(explicit)return topics.find(t=>t.id===explicit)||null;
 const q=normalize(title||context),tokens=words(q).map(stem);
 if(!q)return null;
 const scored=topics.map(t=>({t,score:t.tags.reduce((n,tag)=>{
  const v=normalize(tag);
  const japanese=/[\u3000-\u9fff]/.test(v);
  const match=japanese?q.includes(v):phrase(q,v)||(!v.includes(' ')&&tokens.includes(stem(v)));
  if(!match)return n;
  return n+(generic.has(v)?1:v.includes(' ')?5:japanese?3:2);
 },0)})).sort((a,b)=>b.score-a.score);
 return scored[0]?.score>=2?scored[0].t:null;
}
const profileIds={
 future:['future-goals'], story:['story-adventure'], experience:['experience','school-festival'], personal:['hobbies'], picture:['picture-writing'], email:['email-event'],
 compare:['books','transport','town','online-learning','travel','uniforms'], opinion:['phones','ai-education','homework','sports','social-media','environment','energy','community','culture','languages','food','disaster','libraries']
};
function profile(topic,title){
 if(topic)for(const [k,ids] of Object.entries(profileIds))if(ids.includes(topic.id))return k;
 const t=normalize(title);
 if(/\b(dreams?|future|career|ambition|goals?)\b|将来|夢|目標/.test(t))return 'future';
 if(/\b(story|adventure|mystery|once upon)\b|物語|冒険/.test(t))return 'story';
 if(/\b(memory|memories|experience|last summer|my trip|yesterday)\b|思い出|経験/.test(t))return 'experience';
 if(/\b(compare|versus|vs\.?|advantages|disadvantages|difference|which is)\b|比較|違い|長所|短所/.test(t))return 'compare';
 if(/\b(should|agree|disagree|opinion|benefits|why|pros and cons)\b|賛成|反対|意見|理由/.test(t))return 'opinion';
 if(/\b(my|favorite|favourite|i like|about me)\b|私の|好き/.test(t))return 'personal';
 return 'general';
}
const banks={
 future:{
  opening:['夢を紹介','どんな夢や目標を持っていますか？', ['My dream is to ','In the future, I want to ','I hope to become ','One of my goals is to ','My ambition is to ']],
  goal:['自分の夢へ','あなた自身の具体的な夢を一つ書いてみよう。',['My dream is to ','I want to become ','I have always wanted to ','In the future, I would like to ','My long-term goal is to ']],
  reason:['理由・きっかけ','その夢を持ったきっかけは？ なぜ実現したい？',['One reason is that ','I became interested in this because ','I want to help ','What inspired me was ','This goal matters to me because ']],
  plan:['実現への計画','夢に近づくために、今から何ができる？',['To achieve my dream, I will ','I need to ','I plan to ','My next step is to ','In order to achieve this goal, I intend to ']],
  challenge:['挑戦・工夫','大変なことがあっても、どう乗り越えたい？',['It may be difficult, but I will ','Even if I make mistakes, I will ','I know that I may face challenges, but ','To overcome these challenges, I can ','I hope to learn from ']],
  ending:['締めくくり','最後に、未来への気持ちを一文で伝えよう。',['I will do my best to ','I hope my dream will come true.','I believe I can make my dream come true.','Step by step, I hope to ','I am determined to keep working toward my goal.']]
 },
 personal:{
  opening:['自己紹介・主題','何が好きか、何について書きたいかを伝えよう。',['My favorite thing is ','I enjoy ','I am interested in ','One of the things I love is ','I would like to introduce ']],
  reason:['理由','どうして好き？ どんな気持ちになる？',['I like it because ','One reason is that ','It makes me feel ','What I enjoy most is ','This is important to me because ']],
  example:['具体例','いつ、どこで、誰と、どんなことをする？',['For example, ','I often ','When I have free time, I ','I remember a time when ','One of my favorite experiences was ']],
  ending:['締めくくり','自分にとってどんな意味があるかを伝えよう。',['I want to keep ','I hope to ','These experiences make me ','Overall, ','This is why it means so much to me.']]
 },
 compare:{
  opening:['比較・意見','どちらに魅力を感じる？ または両方を比較してみよう。',['I prefer ','I think both choices have ','In my opinion, ','There are advantages and disadvantages to both.','The two options differ in several ways.']],
  reason:['理由・利点','自分の選択を支える具体的な理由は？',['One reason is that ','This is because ','One advantage is that ','Another benefit is that ','A major factor is ']],
  contrast:['もう一方の視点','別の立場や不便な点も考えてみよう。',['On the other hand, ','However, ','Compared with the other option, ','Although there are benefits, ','A possible disadvantage is that ']],
  example:['具体例','どんな場面ならその利点が生きる？',['For example, ','When people ','For instance, ','In a situation where ','One example of this is ']],
  ending:['結論','理由を踏まえて自分の選択をまとめよう。',['For these reasons, ','Overall, ','I believe the best choice is ','In conclusion, ','The best option may depend on ']]
 },
 opinion:{
  opening:['自分の意見','どう考えるか、立場を一文ではっきり伝えよう。',['I think ','In my opinion, ','I believe that ','I agree that ','From my point of view, ']],
  reason:['理由','なぜそう考える？ 理由を一つ挙げよう。',['One reason is that ','This is because ','Another reason is that ','One important point is that ','A major factor is ']],
  example:['具体例','誰にとって、どんな状況で役に立つ？',['For example, ','When people ','For instance, ','One example is ','This can be especially useful when ']],
  contrast:['別の見方','反対の意見や課題にも触れてみよう。',['However, ','On the other hand, ','Some people think that ','Although ','Another point to consider is ']],
  ending:['結論','意見と理由をまとめて締めくくろう。',['For these reasons, ','Overall, ','I believe that ','In conclusion, ','Taking these points into account, ']]
 },
 story:{
  opening:['物語の始まり','いつ、どこで、誰が登場する？',['One day, ','It was a quiet morning when ','There was once ','At first, ','Everything seemed normal until ']],
  event:['出来事','思いがけない出来事を起こしてみよう。',['Suddenly, ','Then, ','To my surprise, ','Just as ','A moment later, ']],
  action:['行動・気持ち','登場人物は何を感じ、どう動く？',['I felt ','We decided to ','Without hesitation, ','Not knowing what to do, ','After a moment, ']],
  ending:['結末','どう解決した？ どんな気持ちが残った？',['In the end, ','Finally, ','From that day on, ','I will never forget ','Looking back, ']]
 },
 experience:{
  opening:['思い出の始まり','いつ、どこで、誰と過ごした？',['One day, ','Last year, ','I remember when ','I will never forget the day ','One of my most memorable experiences was ']],
  event:['出来事','何が起こった？ 時間の流れに沿って書こう。',['First, ','Then, ','After that, ','At that moment, ','To my surprise, ']],
  action:['気持ち・学び','どんな気持ちだった？ 何を学んだ？',['I felt ','I realized that ','The experience taught me ','What I enjoyed most was ','I was surprised by ']],
  ending:['振り返り','今振り返ってどう思う？',['I will never forget ','Looking back, ','From that day on, ','I hope to ','This experience made me realize ']]
 },
 picture:{
  opening:['全体の様子','写真全体に何が見える？',['I can see ','There is ','There are ','This picture shows ','The scene appears to show ']],
  event:['動作・位置','人物や物の動作、位置を詳しく観察しよう。',['In the foreground, ','On the left, ','In the background, ','Next to ','The person appears to be ']],
  action:['細部・雰囲気','表情・光・色・周囲の様子を伝えてみよう。',['It looks like ','The atmosphere seems ','I notice ','The light suggests ','The contrast between ']],
  ending:['印象','写真からどんな印象を受ける？',['Overall, the scene looks ','I get the impression that ','It seems as if ','The picture makes me think of ','What stands out to me is ']]
 },
 email:{
  opening:['返信の始まり','相手のメッセージに自然に反応しよう。',['Thank you for your message.','I am glad to hear that ','That sounds great!','I was happy to hear about ','Thanks for inviting me.']],
  reason:['質問への回答','相手の質問に、具体的な情報を添えて答えよう。',['I would like to ','I usually ','I think ','I can ','My favorite ']],
  example:['質問・確認','相手に聞きたいことを疑問文にしよう。',['What time ','Where will ','How long ','Could you tell me ','Do I need to ']],
  ending:['結び','相手への気持ちを伝えて終わろう。',['I hope to see you soon.','I look forward to hearing from you.','Thank you again.','I hope you have a great time.','See you soon!']]
 },
 general:{
  opening:['主題を紹介','この題名について、まず何を伝えたい？',['I would like to write about ','I think ','The reason I chose this topic is ','What I want to explain is ','This topic is important because ']],
  reason:['理由・背景','どうしてそう思う？ 背景や理由は？',['One reason is that ','This is because ','I believe that ','The main reason is ','What makes this interesting is ']],
  example:['具体化','具体的にどんな例や出来事を挙げられる？',['For example, ','In my experience, ','One example is ','To give an example, ','A situation that illustrates this is ']],
  ending:['まとめ','一番伝えたいことを、最後にもう一度。',['Overall, ','For these reasons, ','I hope to ','In conclusion, ','Looking ahead, ']]
 }
};
const has=(s,r)=>r.test(normalize(s));
function phase(kind,complete){
 const t=normalize(complete);const n=words(t).length;
 if(!n)return 'opening';
 const reason=/\bbecause\b|\breason\b|\binspired\b|\bmotivated\b|\binterested\b/;
 const example=/\bfor (example|instance)\b|\bwhen i\b|\bone example\b/;
 const contrast=/\bhowever\b|\bon the other hand\b|\balthough\b|\bdisadvantage\b/;
 if(kind==='future'){
  if(!/\b(my (dream|goal|ambition) is|i (want|hope|aim|plan|would like|aspire|wish) to|i will (be|become)|i dream of)\b/.test(t))return 'goal';
  const plan=/\b(to achieve|my next step|i plan to|i (will|need to) (study|practice|learn|work|train|improve|try|prepare|save)|small goals|in order to)\b/;
  const challenge=/\b(challenge|difficult|difficulty|mistake|setback|overcome|even if|give up)\b/;
  if(plan.test(t)&&challenge.test(t))return 'ending';
  if(plan.test(t))return n>=70?'ending':'challenge';
  if(reason.test(t)||/\bi (like|love|enjoy)\b/.test(t))return 'plan';
  return 'reason';
 }
 if(kind==='story'||kind==='experience'||kind==='picture'){
  if(n>80||/\b(in the end|finally|looking back|overall)\b/.test(t))return 'ending';
  if(/\b(suddenly|then|after that|found|heard|saw|happened|background|foreground|on the left)\b/.test(t)||n>=30)return 'action';
  return 'event';
 }
 if(kind==='compare'||kind==='opinion'){
  if(n>=85||(reason.test(t)&&example.test(t)&&contrast.test(t)))return 'ending';
  if(reason.test(t)&&!example.test(t))return 'example';
  if(reason.test(t)&&example.test(t))return contrast.test(t)?'ending':'contrast';
  if(contrast.test(t))return 'reason';
  return 'reason';
 }
 if(n>=65||(reason.test(t)&&example.test(t)))return 'ending';
 if(reason.test(t)||n>=28)return 'example';
 return 'reason';
}
const strength={A1:0,A2:1,B1:2,B2:3,C1:4};
const roles=['teacher','doctor','nurse','designer','scientist','pilot','chef','musician','writer','programmer','professional athlete','engineer','artist','architect','astronaut','entrepreneur','interpreter','environmental researcher','photographer','journalist','veterinarian','social worker','game developer'];
const verbList=['become ','be ','help ','learn ','study ','travel ','create ','make ','work ','improve ','develop ','support ','teach ','build ','share ','discover ','protect ','start ','practice ','explore '];
const futureActions=['help other people','make a difference','learn new skills','work with children','travel around the world','protect the environment','create something useful','support my community','study abroad','start my own business','become a professional athlete','develop new technology'];
// Specific aspirations are triggered only by a goal the learner actually typed.
const careerData=[
 ['teacher|educator','help students learn','make lessons enjoyable','study teaching methods','develop communication skills'],
 ['doctor|physician','help people who are sick','improve people’s health','learn about medicine','study biology'],
 ['nurse','care for patients','support people at difficult times','learn about health care','practice communication'],
 ['scientist|researcher','discover new things','solve difficult problems','study science','learn how to carry out experiments'],
 ['engineer|architect','design useful things','solve real-world problems','study mathematics and science','practice designing'],
 ['programmer|software developer|game developer','create useful programs','build something people can enjoy','learn to code','practice solving problems'],
 ['artist|designer|illustrator','express my ideas through art','create something that inspires people','develop my artistic skills','practice drawing every day'],
 ['musician|singer|pianist','share my feelings through music','make people happy with music','practice my instrument','learn more about music'],
 ['writer|journalist|author','tell meaningful stories','share ideas with other people','read a variety of books','practice writing every day'],
 ['pilot|astronaut','explore new places','learn how the world works','study science and mathematics','improve my English'],
 ['chef|cook','make delicious food','bring people together through food','learn different cooking techniques','practice making new dishes'],
 ['athlete|basketball player|soccer player|football player|baseball player|tennis player','become stronger through sports','inspire other people through my efforts','train regularly','improve my teamwork'],
 ['veterinarian|vet','help animals that are sick','protect the lives of animals','learn about animal health','study biology'],
 ['photographer','capture beautiful moments','tell stories through photographs','learn about composition and light','practice taking photographs'],
 ['interpreter|translator','help people understand each other','connect people from different countries','study other languages','practice listening and speaking'],
 ['entrepreneur|business owner','create something that meets people’s needs','make a positive difference in my community','learn about business','develop practical problem-solving skills'],
 ['social worker','support people who need help','make my community a better place','learn about social services','develop listening skills'],
 ['environmental researcher|environmentalist','protect the environment','help people live more sustainably','study environmental science','learn about local environmental issues'],
 ['police officer|firefighter','help keep people safe','support my community','train regularly','learn how to respond calmly in emergencies'],
 ['dentist','help people care for their teeth','make dental care less frightening','study dentistry','learn about oral health'],
 ['lawyer','help people understand their rights','solve problems fairly','study law','develop clear communication skills']
].map(([names,...actions])=>({names:names.split('|'),actions}));
function getCareer(draft){
 const t=normalize(draft);
 const matches=[...t.matchAll(/\b(?:become|becoming|be|work as) an? ([a-z][a-z -]{0,70})/g)];
 for(const m of matches.reverse()){
  const options=careerData.flatMap(x=>x.names.map(n=>({n,x}))).filter(({n})=>m[1]===n||m[1].startsWith(n+' ')).sort((a,b)=>b.n.length-a.n.length);
  if(options.length)return options[0].x;
 }
 return null;
}
function topicExamples(topic,level,draft,limit=8){
 if(!topic)return [];
 const t=normalize(draft),tokens=new Set(words(t).filter(x=>x.length>3));
 return topic.ideas.flatMap(i=>i.variants.filter(v=>v.level===level).map(v=>({text:v.text,label:i.lens,concept:i.concept,score:words(v.text).filter(w=>tokens.has(w)).length*2+(!t.includes(normalize(v.text))?1:-30)}))).sort((a,b)=>b.score-a.score).slice(0,limit);
}
function continuation(kind,fragment,topic,level,draft,career){
 const f=normalize(fragment),result=[];
 // Detect the latest clause and unfinished words; complete only the exact typed prefix.
 function candidates(prefix,options,label){
  const matches=[...fragment.matchAll(new RegExp('(?:^|[ ,;:])('+prefix+')(?=$|\\s)','ig'))];
  const match=matches.at(-1);if(!match)return;
  const tail=fragment.slice(match.index+match[0].length);if(/[.!?\n]/.test(tail))return;
  const typed=tail.trimStart(), trailing=/\s$/.test(tail);
  for(const option of options){
   if(!normalize(option).startsWith(normalize(typed)))continue;
   if(normalize(option)===normalize(typed))continue;
   // No overwriting: preserve the existing spelling, whitespace, and surrounding text.
   const addition=(tail.length===0?' ':'')+option.slice(typed.length);
   if(!addition.trim())continue;
   result.push({display:match[1]+(tail.length||trailing?'':' ')+tail+option.slice(typed.length),insert:addition,label,kind:'continue'});
   if(result.length>=12)break;
  }
 }
 if(kind==='future'){
  candidates('(?:become|be|work as) an',roles.filter(x=>/^[aeiou]/.test(x)).map(x=>x+' '),'職業の例');
  if(!result.length)candidates('(?:become|be|work as) a',roles.filter(x=>!/^[aeiou]/.test(x)).map(x=>x+' '),'職業の例');
  if(!result.length)candidates('(?:my dream is|my goal is|my ambition is)', ['to become ','to help ','to create ','to work ','to make a difference '],'夢を具体化');
  if(!result.length)candidates('(?:want to|hope to|would like to|plan to|aim to|my dream is to|my goal is to)',(career?career.actions.map(x=>x+' '):[]).concat(verbList,futureActions.map(x=>x+' ')),'動詞・行動');
  if(!result.length)candidates('(?:because|one reason is that)', (career?['I want to '+career.actions[0]+' ','I hope to '+career.actions[1]+' ','I enjoy '+(career.names.includes('musician')?'singing and playing music':career.names.includes('doctor')?'learning about health':'learning new things')+' ','I would like to '+career.actions[0]+' ','I have always wanted to '+career.actions[1]+' ']:[]).concat(['I enjoy ','I want to help ','I am interested in ','I learned ','I believe ','I have always liked ']),'理由の続き');
 }
 if(!result.length)candidates('(?:want to|hope to|would like to|plan to|need to|have to|can|should|will)',verbList,'動詞の候補');
 if(!result.length)candidates('(?:because|since|one reason is that|this is because)', ['it helps ','I believe ','I enjoy ','it is ','people can ','we can ','they can ','it allows ','I want to '],'理由を続ける');
 if(!result.length)candidates('(?:for example,?|for instance,?)', ['I ','people can ','we can ','when ','in my experience, '],'具体例');
 return result;
}
function predict({title='',topicId='',text='',before=null,after='',level='A2',selected='',context='' }={}){
 text=String(text).slice(0,12000);before=String(before??text).slice(-12000);after=String(after||'');title=String(title||'').slice(0,250);
 const topic=identify(title,topicId,context||text),kind=profile(topic,title||context),bank=banks[kind];
 const split=before.match(/(?:^|[.!?\n])([^.!?\n]*)$/),raw=split?split[1]:'',fragment=raw.trimStart(),complete=before.slice(0,before.length-raw.length);
 const boundary=!fragment.trim();let stage=phase(kind,boundary?before:complete);
 if(!boundary&&kind==='future'){
  if(/\b(because|one reason|inspired)\b/i.test(fragment))stage='reason';
  else if(/\b(to achieve|in order to|i plan to|my next step|i need to)\b/i.test(fragment))stage='plan';
  else if(/\b(my (dream|goal|ambition) is|i (want|hope|would like) to)\b/i.test(fragment))stage='goal';
 }
 const group=bank[stage]||bank.opening;
 const inMiddle=!!after&&/^[a-z0-9']/i.test(after);
 const career=kind==='future'?getCareer(text):null;const examples=topicExamples(topic,level,text,12);
 const titleLabel=title.trim()||topic?.title||'自由なテーマ';
 const rank=strength[level]??1;
 const frameOrder=group[2].slice().sort((a,b)=>{
  const diff=x=>Math.abs((words(x).length>9?3:words(x).length>5?2:1)-rank);
  return diff(a)-diff(b);
 });
 const goals=kind==='future'?bank.goal[2].concat(bank.opening[2],bank.reason[2],bank.plan[2],bank.challenge[2],bank.ending[2]):Object.values(bank).flatMap(v=>v[2]);
 let suggestions=[],seen=new Set();
 function add(item){const k=normalize(item.display);if(!k||seen.has(k))return;seen.add(k);suggestions.push(item);}
 if(!selected&&!inMiddle&&!boundary){
  // The current sentence itself is a prefix; preserve all typed characters.
  const pool=[...frameOrder,...goals,...examples.map(x=>x.text)];
  const f=normalize(fragment);
  for(const s of continuation(kind,fragment,topic,level,text,career))add(s);
  for(const candidate of pool){
   const c=normalize(candidate);
   if(!c.startsWith(f)||c===f||fragment.length>candidate.length||normalize(candidate.slice(0,fragment.length))!==f)continue;
   const addText=candidate.slice(fragment.length);
   if(!addText.trim())continue;
   add({display:candidate,insert:addText,label:'入力の続きを提案',kind:'continue'});
   if(suggestions.length>=12)break;
  }
 }
 if(boundary&&!selected&&!inMiddle){
  const sep=before&&!/\s$/.test(before)?' ':'';
  for(const s of frameOrder.slice(0,2))add({display:s.trimEnd()+(/\s$/.test(s)?' …':''),insert:sep+s,label:'次の文の型',kind:'start'});
  if(career&&['reason','plan','challenge'].includes(stage)){
   const choices=stage==='reason'?['I want to '+career.actions[0]+'.','I hope to '+career.actions[1]+'.']:stage==='plan'?['To achieve my dream, I will '+career.actions[2]+'.','I need to '+career.actions[3]+'.']:['I will keep trying, even when it is difficult.','I hope to improve by practicing every day.'];
   for(const s of choices)add({display:s,insert:sep+s+' ',label:'書いた夢に関連する表現例',kind:'start'});
  }else if(topic&&kind!=='future'&&words(text).length>0){
   for(const x of examples.filter(x=>!normalize(text).includes(normalize(x.text))).slice(0,6))add({display:x.text,insert:sep+x.text+' ',label:'テーマに関連する表現例',kind:'start'});
  }
  for(const s of frameOrder.slice(2))add({display:s.trimEnd()+(/\s$/.test(s)?' …':''),insert:sep+s,label:'次の文の型',kind:'start'});

 }
 if(!suggestions.length){
  for(const s of frameOrder.slice(0,8))add({display:s.trimEnd()+(/\s$/.test(s)?' …':''),insert:null,label:'次の文で使える表現',kind:'hint'});
 }
 // A direct prompt from the goal, not a guessed personal biography.
 let question=group[1];
 if(kind==='future'&&/\b(?:become|be|work as) an?\b/i.test(fragment)&&!boundary)question='どんな職業・役割を目指していますか？ 候補から選んでも、自分の言葉で続けてもOK。';
 if(kind==='future'&&/\bbecause\s*$/i.test(fragment))question='夢を持った理由を、自分の経験や気持ちから考えてみよう。';
 if(suggestions.some(x=>x.kind==='continue'))question=kind==='future'&&/\b(?:become|be|work as) an?\b/i.test(fragment)?question:'入力中の表現に合う候補です。使いたいものだけ選んでください。';
 const vocab=root.PicScribeNavigatorLanguage?.vocab||[];
 const rephrases=root.PicScribeNavigatorLanguage?.rephrases||[];
 const natural=root.PicScribeNavigatorLanguage?.natural||[];
 const recent=selected||fragment||complete.slice(-160);
 const matching=(items,key)=>items.filter(x=>phrase(recent,x[key])).sort((a,b)=>b[key].length-a[key].length);
 const matchedVocab=matching(vocab,'word').slice(0,2);
 const matchedRephrase=matching(rephrases,'source').slice(0,2);
 const matchedNatural=matching(natural,'source').slice(0,1);
 const draftTokens=new Set(words(text));
 const concepts=topic?topic.ideas.slice().sort((a,b)=>{
  const score=x=>words(x.variants.map(v=>v.text).join(' ')).filter(w=>w.length>3&&draftTokens.has(w)).length;
  return score(b)-score(a);
 }).slice(0,4).map(x=>({lens:x.lens,concept:x.concept})): [];
 return {topicId:topic?.id||'',topicLabel:topic?.ja||'自由テーマ',title:titleLabel,profile:kind,stage,stageLabel:group[0],question,suggestions:suggestions.slice(0,12),examples:(kind==='future'&&career?[{text:'I want to '+career.actions[0]+'.',label:'理由'},{text:'I will '+career.actions[2]+'.',label:'計画'}]:examples.filter(x=>kind!=='future'||!/(teacher|education|school|learner)/i.test(x.text))).slice(0,3),concepts,matchedVocab,matchedRephrase,matchedNatural,fragment:fragment.slice(-80),inMiddle,contextual:!!topic,frames:frameOrder,level};
}
// Topic-specific frames never display unrelated static example sentences.
function framesFor(prediction,level){
 const kind=prediction.profile,bank=banks[kind]||banks.general;
 const reduction=level==='all'?0:(strength[level]??1);
 const entries=[];
 for(const [stage,[label,,frames]] of Object.entries(bank)){
  for(const [i,frame] of frames.entries()){
   // These are incomplete scaffolds, not suggested student facts.
   const lv=i===0?'A1':i<=2?'A2':i===3?'B1':kind==='future'&&stage==='plan'?'B2':'B1';
   if(level!=='all'&&Math.abs((strength[lv]??1)-reduction)>1)continue;
   const final=frame.trimEnd();entries.push({id:kind+'-'+stage+'-'+i,category:stage==='reason'?'理由':stage==='example'?'例・具体化':stage==='contrast'?'対比・反論':stage==='ending'?'結論':label,level:lv,frame:final+(/\s$/.test(frame)?' …':''),insert:frame,example:'',stage});
  }
 }
 return entries.sort((a,b)=>Number(b.stage===prediction.stage)-Number(a.stage===prediction.stage));
}
root.PicScribeLive={predict,identify,framesFor,banks};
})(globalThis);
