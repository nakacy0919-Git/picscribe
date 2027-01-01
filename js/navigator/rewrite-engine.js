/* Local, compositional rewrite proposals. No text is transmitted. */
(function(root){
'use strict';
const A=root.PicScribeAdvanced||(typeof require==='function'&&require('./advanced-engine'));
const W=root.PicScribeWritingAdvice||(typeof require==='function'&&require('./writing-advice'));
const modes=['パラフレーズ','自然な表現','簡潔','やさしく','フォーマル','構文変換'];
const cap=s=>s[0].toUpperCase()+s.slice(1);
const lower=s=>/^I\b/.test(s)?s:s[0].toLowerCase()+s.slice(1);
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const style={'パラフレーズ':'同じ主旨を別の語句で表す候補です。','自然な表現':'会話・作文で使いやすい表現です。','簡潔':'短く要点を伝える表現です。','やさしく':'基本語を使う表現です。','フォーマル':'発表・説明文向けの改まった表現です。','構文変換':'情報の順序や焦点を変えた表現です。'};
// Phrase pairs are deliberately sense-specific. Each explains the nuance of the substitution.
const phrases=[
['different customs','a variety of customs','自然な表現','a variety of は「さまざまな種類の」を表し、異なることより多様さを強調します。'],
['different cultures','a variety of cultures','自然な表現','文化の違いより、多様な文化に焦点を移します。'],
['many different','a wide range of','フォーマル','種類の幅広さを強調する、やや改まった表現です。'],
['a wide range of','many different','やさしく','幅広さを基本語で表します。少し日常的になります。'],
['learn about','gain an understanding of','フォーマル','学ぶ過程より、理解を得ることを強調します。'],
['gain an understanding of','learn about','やさしく','基本語を使います。深い理解に到達したという含みは弱まります。'],
['a variety of','many kinds of','やさしく','種類が多いことを、身近な語句で説明します。'],
['a large number of','many','簡潔','数えられる物事が多数あることを短く伝えます。'],
['a great deal of','a lot of','やさしく','量の多さを日常的な表現で伝えます。'],
['in order to','to','簡潔','目的を to 不定詞で短く表します。目的の強調は弱まります。'],
['due to the fact that','because','簡潔','理由を一語で示し、回りくどさを減らします。'],
['at the present time','now','簡潔','現在という時点を一語で表します。'],
['at this point in time','now','簡潔','今という時点を短く表します。時間の強調が弱まります。'],
['in the near future','soon','簡潔','近い将来を短く表します。具体的な期間は文脈によります。'],
['from my point of view','in my view','簡潔','自分の見解だと示す主旨を保って短くします。'],
['in my opinion','in my view','フォーマル','自分の見解を示す表現で、議論や発表にも使いやすい言い方です。'],
['for example','for instance','パラフレーズ','具体例を示す別表現です。意味はほぼ同じです。'],
['for instance','for example','やさしく','具体例を示す基本表現です。意味はほぼ同じです。'],
['as a result','consequently','フォーマル','結果・帰結を示す論理的でやや硬い表現です。'],
['consequently','as a result','やさしく','結果を示す分かりやすい表現です。硬さが弱まります。'],
['on the other hand','by contrast','フォーマル','別の側面というより、明確な対比に焦点を当てます。'],
['in conclusion','to sum up','自然な表現','結論をまとめる、やや親しみやすい表現です。'],
['to sum up','in conclusion','フォーマル','文章・発表の結びで使いやすい改まった表現です。'],
['very important','essential','フォーマル','単なる重要さより必要不可欠という強い意味になります。'],
['very difficult','challenging','自然な表現','難しさに加え、努力や挑戦を要するという響きです。'],
['very interesting','fascinating','自然な表現','興味の強さを一段上げます。'],
['very happy','delighted','フォーマル','喜びを強く、やや改まって表します。'],
['very tired','exhausted','自然な表現','疲れ切ったという強めの表現です。'],
['very surprised','astonished','フォーマル','驚きの程度が強くなります。'],
['make a decision','decide','簡潔','決めるという動作を動詞一語で表します。'],
['made a decision','decided','簡潔','過去の時制を保ち、決断を一語で表します。'],
['take part in','participate in','フォーマル','活動への参加を改まった語彙で伝えます。'],
['participate in','take part in','やさしく','活動への参加を身近な語句で表します。'],
['get better at','improve at','自然な表現','技能の上達を少し明確に表現します。'],
['pay attention to','focus on','自然な表現','注意を払うより集中的に意識を向ける含みが出ます。'],
['keep in touch with','stay in touch with','パラフレーズ','連絡を取り続けるというほぼ同じ意味の表現です。'],
['have an opportunity to','have a chance to','やさしく','機会があることを日常的に表します。'],
['had an opportunity to','had a chance to','やさしく','過去の機会を、時制を保って平易に示します。'],
['have a chance to','have an opportunity to','フォーマル','機会を表す、作文や発表向けのやや硬い語彙です。'],
['help each other','support each other','自然な表現','手助けより、継続的に支え合う響きがあります。'],
['work together','collaborate','フォーマル','共通の目的に向けた協働を強調します。'],
['collaborate with','work together with','やさしく','共同で取り組む内容を基本語で説明します。'],
['a good way to','a useful way to','自然な表現','良さのうち、実用性・役立つことを強調します。'],
['all over the world','around the world','パラフレーズ','世界中というほぼ同じ内容を自然な別表現で伝えます。'],
['in other words','to put it another way','自然な表現','別の言い方で説明する合図です。やや会話的です。'],
['from time to time','occasionally','簡潔','時々という頻度を一語で表す、やや改まった表現です。'],
['on a daily basis','every day','やさしく','毎日という基本表現にします。'],
['every single day','every day','簡潔','毎日という意味は保ち、一日も欠かさない強調が弱まります。'],
['next to','beside','パラフレーズ','隣という位置を一語で示します。'],
['near the window','by the window','自然な表現','窓のそばを示します。by はより近くを指す場合があります。'],
['is drinking coffee','is having coffee','自然な表現','飲む動作の描写より、飲食の場面に焦点を移します。'],
['are drinking coffee','are having coffee','自然な表現','飲む動作そのものより飲食の場面を強調します。'],
['is sitting on','is seated on','フォーマル','動作より座っている姿勢・状態を表します。'],
['is wearing','has on','自然な表現','身につけている状態を日常的に説明します。'],
['is located in','is in','簡潔','所在地を基本語で短く説明します。'],
['is well known for','is famous for','やさしく','何で知られているかを基本語で示します。知名度の強さに差があります。'],
['is made up of','consists of','フォーマル','構成要素を説明する、改まった表現です。'],
['consists of','is made up of','やさしく','構成要素を基本語で説明します。'],
['because of','due to','フォーマル','後ろに名詞句を続けて原因を示す改まった表現です。'],
['due to','because of','やさしく','原因を日常的で分かりやすく示します。'],
['even though','although','フォーマル','譲歩を示します。予想に反するという強調は弱まります。'],
['although','even though','自然な表現','予想に反することを、より強く伝えます。'],
['in spite of','despite','簡潔','名詞句を伴う譲歩を一語で表します。'],
['despite','in spite of','やさしく','名詞句を伴う譲歩を身近な句で表します。'],
['the reason why','the reason','簡潔','理由を示す主旨を保って短くします。'],
['at the same time','simultaneously','フォーマル','同時であることを一語で表す硬めの表現です。'],
['simultaneously','at the same time','やさしく','同時という関係を平易に伝えます。'],
['in a different way','differently','簡潔','やり方が異なることを副詞一語で示します。'],
];
function single(s){
 const out=[];
 const add=(text,mode,note,nuance=note,label=mode)=>{if(text!==s&&text.trim()!==s.trim()&&!out.some(x=>x.text===text))out.push({text,mode,note,nuance,label});};
 const end=s.match(/[.!?]$/)?.[0]||'',body=end?s.slice(0,-1):s;
 if(!/[?;:"“”]/.test(body)&&end!=='?'){
  const travel=body.match(/^(Travel(?:ing|ling)? abroad|Overseas travel|Travel(?:ing|ling)? locally|Visiting other countries|Travel(?:ing|ling)? to [A-Za-z][A-Za-z -]{0,50}|This trip|My trip|Our trip|The trip|International travel)\s+(shows|showed|introduces|introduced|exposes|exposed|helps|helped|lets|allows|allowed)\s+(me|us|you|him|her|them)\s+(.+)$/i);
  if(travel){
   const [,subject,verb,person,rest]=travel,v=verb.toLowerCase(),p=person.toLowerCase();
   const object=/^show/.test(v)?rest:/^introduc|^expos/.test(v)?rest.match(/^to (.+)$/i)?.[1]:/^help/.test(v)?rest.match(/^(?:to )?learn about (.+)$/i)?.[1]:/^allow/.test(v)?rest.match(/^to (?:see|learn about) (.+)$/i)?.[1]:rest.match(/^(?:see|learn about) (.+)$/i)?.[1];
   if(object&&!/[,;.!?]|\b(?:because|although|when|while|if|unless|that|who|how|why|what|whether|where)\b/i.test(object)){
    const subj=cap(subject.replace(/^Travel abroad$/i,'Traveling abroad').replace(/^Travel locally$/i,'Traveling locally').replace(/^Travel to /i,'Traveling to '));
    const past=/^(showed|introduced|exposed|helped|allowed)$/.test(v);
    add(subj+' '+(past?'introduced':'introduces')+' '+p+' to '+object+end,'自然な表現','introduce 人 to 物 は「初めて接する機会を与える」です。','新しい物事との出会いを強調します。','出会いを強調');
    add(subj+' '+(past?'helped':'helps')+' '+p+' learn about '+object+end,'やさしく','help 人 learn about は「〜について学ぶのを助ける」です。','見聞きすることより、学びを強調します。','学びを強調');
    add(subj+' '+(past?'exposed':'exposes')+' '+p+' to '+object+end,'フォーマル','expose 人 to 物 は「〜に触れる機会を与える」です。','体験・接触を前面に出す、説明文や発表向けの表現です。','体験を強調');
    add(subj+' '+(past?'allowed':'allows')+' '+p+' to see '+object+end,'パラフレーズ','allow 人 to see は「〜を目にする機会を与える」です。','目にすることを強調し、深い理解までは断定しません。','目にする機会');
    const place=subj.match(/^Travel(?:ing|ling) (abroad|locally|to .+)$/i);
    if(place){
     const agent={me:'I',us:'We',you:'You',him:'He',her:'She',them:'They'}[p],third=['him','her'].includes(p);
     add(agent+' '+(past?'learned':third?'learns':'learn')+' about '+object+' when '+lower(agent)+' '+(past?'traveled':third?'travels':'travel')+' '+place[1]+end,'構文変換','when 節で旅行する状況を表し、学ぶ人を主語にします。','旅行を主語にする形から、人の学びを中心にした述べ方になります。','学ぶ人を主語に');
    }
   }
  }
  const back=body.match(/^(I|We|You|He|She|They) (learn|learns|learned|learnt) about (.+) when (I|we|you|he|she|they) (travel|travels|traveled|travelled) (abroad|locally|to [A-Za-z][A-Za-z -]{0,50})$/i);
  if(back&&back[1].toLowerCase()===back[4].toLowerCase()&&!/[,;.!?]/.test(back[3])&&(/ed$|learnt$/i.test(back[2])===/ed$/i.test(back[5]))){
   const p={i:'me',we:'us',you:'you',he:'him',she:'her',they:'them'}[back[1].toLowerCase()],past=/ed$|learnt$/i.test(back[2]);
   add('Traveling '+back[6]+' '+(past?'helped':'helps')+' '+p+' learn about '+back[3]+end,'構文変換','旅行を主語にして学びとの関係を表します。','人の行動から、旅行がもたらす学びへ焦点を移します。');
  }
  const goal=body.match(/^(I want|I hope|I would like|I aim|My dream is|My goal is) to ([^,;.!?]+)$/i);
  if(goal&&!/\b(?:because|although|when|while|if|unless)\b/i.test(goal[2])){
   for(const [lead,mode,note,nuance] of [['I would like','自然な表現','would like to は希望を丁寧に表す表現です。','want to より控えめで丁寧です。'],['I hope','やさしく','hope to は実現を願う基本表現です。','実現を断定せず、希望を示します。'],['My goal is','フォーマル','goal は達成したい目標を表します。','願望より具体的な目標として伝わります。'],['I aim','簡潔','aim to は達成を目指すことを示します。','計画・意志を強調し、希望より積極的です。']])add(lead+' to '+goal[2]+end,mode,note,nuance);
  }
  const opinion=body.match(/^I (?:think|believe) (?:that )?((?:I|you|he|she|it|we|they|this|that|there)\s+(?:am|is|are|was|were|have|has|had|can|could|will|would|should|must|do|does|did|[a-z]+s|[a-z]+ed)\b.*)$/);
  if(opinion){
   add('In my view, '+lower(opinion[1])+end,'フォーマル','In my view は自分の見解だと前置きします。','意見を明示し、発表や論述で使いやすくなります。');
   add('It seems to me that '+lower(opinion[1])+end,'自然な表現','It seems to me that は「自分には〜と思える」という表現です。','断定を控え、慎重な意見になります。');
  }
  const like=body.match(/^I (like|enjoy) ((?:[a-z]+ing\b|my\b|the\b|[a-z]+s\b)[^,;.!?]*)$/i);
  if(like&&!/\b(?:because|when|if|although|while|better than|to)\b/i.test(like[2])){
   add('I '+(like[1].toLowerCase()==='like'?'enjoy':'like')+' '+like[2]+end,'自然な表現','enjoy は楽しむ、like は好むという意味です。',like[1].toLowerCase()==='like'?'単なる好みより楽しさを強調します。':'楽しさよりも好みを中心に伝えます。');
   if(/^[a-z]+ing\b/i.test(like[2]))add(cap(like[2])+' is something I '+like[1].toLowerCase()+end,'構文変換','好きな活動を文頭に出します。','I から始まる文の繰り返しを避け、活動に焦点を移します。');
  }
  const clause=body.match(/^(Because|Although|When|If) ((?:I|you|he|she|it|we|they) [^,;.!?]+), ((?:I|you|he|she|it|we|they) [^,;.!?]+)$/i);
  const nested=s=>/\b(?:because|although|when|if|while|unless|since)\b/i.test(s);
  if(clause&&!nested(clause[2])&&!nested(clause[3]))add(cap(clause[3])+(clause[1].toLowerCase()==='although'?', ':' ')+clause[1].toLowerCase()+' '+lower(clause[2])+end,'構文変換','従属節を後ろに移し、主節を先に伝えます。','理由・条件・時を先に示す原文から、主な内容を先に伝える順序に変わります。');
  const rev=body.match(/^((?:I|You|He|She|It|We|They) [^,;.!?]+?) (because|although|when|if) ((?:I|you|he|she|it|we|they) [^,;.!?]+)$/);
  if(rev&&!nested(rev[1])&&!nested(rev[3]))add(cap(rev[2])+' '+lower(rev[3])+', '+lower(rev[1])+end,'構文変換','従属節を文頭に移して、コンマで区切ります。','背景を先に示し、その後の主な内容を理解しやすくします。');
  const time='(?:last (?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|week|month|year|summer|winter)|yesterday|every (?:day|week|morning|evening)|in the (?:morning|afternoon|evening)|after school|on (?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)s?)';
  const tail=body.match(new RegExp('^((?:I|You|He|She|We|They) [^,;.!?]+?) ('+time+')$','i'));
  const front=body.match(new RegExp('^('+time+'), ((?:I|You|He|She|We|They) [^,;.!?]+)$','i'));
  if(tail&&!nested(tail[1]))add(cap(tail[2])+', '+lower(tail[1])+end,'構文変換','時間表現を文頭へ移します。','いつの出来事か先に示し、場面を伝えます。');
  if(front&&!nested(front[2]))add(cap(front[2])+' '+lower(front[1])+end,'構文変換','時間表現を文末に移します。','出来事を先に伝え、時間を補足します。');
 }
 if(!/["“”]/.test(s))for(const [from,to,mode,nuance] of phrases){
  const m=new RegExp('(?<![A-Za-z0-9\'’-])'+esc(from)+'(?![A-Za-z0-9\'’-])','i').exec(s);if(!m)continue;
  // Prevent changes such as "due to be completed" and "is wearing off".
  const suffix=s.slice(m.index+m[0].length);
  if(from==='due to'&&/^\s+be\b/i.test(suffix)||from==='is wearing'&&/^\s+(?:off|out|on|thin|down|away)\b/i.test(suffix)||from==='learn about'&&/^\s+(?:how|why|what|where|when|whether)\b/i.test(suffix))continue;
  add(s.slice(0,m.index)+(/^[A-Z]/.test(m[0])?cap(to):to)+suffix,mode,from+' → '+to,nuance);
 }
 // Supplement with previously supported rules. Preserve their specific caution, rather than claiming equivalence.
 for(const mode of modes)for(const x of [...(W?.rewrite(s,mode)||[]),...(A?.rewrite(s,mode)||[])])add(x.text,mode,x.note,style[mode]+' 文脈に合うか確認してください。');
 return out;
}
function rewrite(value,mode='パラフレーズ'){
 const raw=String(value||'');if(!raw.trim()||raw.length>1500)return [];
 const m=raw.match(/^(\s*)([\s\S]*?)(\s*)$/),s=m[2];if(!modes.includes(mode))mode='パラフレーズ';
 const parts=s.match(/[^.!?\n]+[.!?]+|[^.!?\n]+|[.!?]+|\n+/g)||[s];
 let out=[];
 if(parts.filter(x=>/[A-Za-z]/.test(x)).length<=1)out=single(s);
 else{
  const lists=parts.map(p=>p.trim()&&/[A-Za-z]/.test(p)?single(p.trim()):[]);
  const replace=(i,x)=>parts.map((p,j)=>i===j?p.replace(p.trim(),()=>x.text):p).join('');
  for(let i=0;i<parts.length;i++)for(const x of lists[i].slice(0,4))out.push({...x,text:replace(i,x),note:'第'+(parts.slice(0,i+1).filter(p=>/[A-Za-z]/.test(p)).length)+'文：'+x.note});
  const chosen=lists.map(xs=>xs.find(x=>x.mode===mode)||xs[0]);
  if(chosen.filter(Boolean).length>1)out.unshift({text:parts.map((p,i)=>chosen[i]?p.replace(p.trim(),()=>chosen[i].text):p).join(''),mode,note:chosen.filter(Boolean).map(x=>x.note).join(' '),nuance:chosen.filter(Boolean).map(x=>x.nuance).join(' '),label:'複数の文を言い換える'});
 }
 const rank=x=>mode==='パラフレーズ'?0:x.mode===mode?0:x.mode==='パラフレーズ'?1:2;
 return out.sort((a,b)=>rank(a)-rank(b)).filter((x,i,a)=>x.text!==s&&a.findIndex(y=>y.text.toLowerCase()===x.text.toLowerCase())===i).slice(0,12).map(x=>({...x,text:m[1]+x.text+m[3]}));
}
root.PicScribeRewrite={rewrite,modes,stats:{phrases:phrases.length}};
if(typeof module!=='undefined')module.exports=root.PicScribeRewrite;
})(typeof window!=='undefined'?window:globalThis);
