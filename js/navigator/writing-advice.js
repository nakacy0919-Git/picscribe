/* Original, local writing coaching. Optional suggestions never imply an error.
 * Literal phrase matching is bounded; tips are questions, not automatic rewrites. */
(function(root){
'use strict';
const DATA=`
簡潔さ|in order to|to|目的を表す表現を短くできます。
簡潔さ|due to the fact that|because|理由を短く明確に表せます。
簡潔さ|owing to the fact that|because
簡潔さ|for the reason that|because
簡潔さ|in light of the fact that|because
簡潔さ|at this point in time|now
簡潔さ|at the present time|now
簡潔さ|at the current time|now
簡潔さ|in the near future|soon
簡潔さ|at an earlier time|earlier
簡潔さ|on a daily basis|every day
簡潔さ|on a weekly basis|every week
簡潔さ|on a monthly basis|every month
簡潔さ|on an annual basis|every year
簡潔さ|in a quick manner|quickly
簡潔さ|in a careful manner|carefully
簡潔さ|in a clear manner|clearly
簡潔さ|in a polite manner|politely
簡潔さ|in a safe manner|safely
簡潔さ|in an effective manner|effectively
簡潔さ|in a successful manner|successfully
簡潔さ|in a different manner|differently
簡潔さ|in a similar manner|similarly
簡潔さ|in a quiet manner|quietly
簡潔さ|in a slow manner|slowly
簡潔さ|in a friendly manner|in a friendly way
簡潔さ|a total of|a total of
簡潔さ|each and every day|every day
簡潔さ|the reason why|the reason
簡潔さ|the reason is because|the reason is that|理由を示す型を整える候補です。
簡潔さ|in my opinion, I think that|I think that|同じ意見の導入を二重に使わずに書けます。
簡潔さ|in my opinion, I believe that|I believe that
簡潔さ|I personally think that|I think that
簡潔さ|I personally believe that|I believe that
簡潔さ|as a matter of fact|in fact
簡潔さ|first of all,|first,
簡潔さ|last but not least,|finally,
簡潔さ|in the event that|if
簡潔さ|with the aim of|to|後ろが動名詞の場合はそのまま維持する方が安全です。
簡潔さ|make an attempt to|try to
簡潔さ|made an attempt to|tried to
簡潔さ|has the ability to|can
簡潔さ|have the ability to|can
簡潔さ|had the ability to|could
簡潔さ|take into consideration|consider
簡潔さ|took into consideration|considered
簡潔さ|make use of|use
簡潔さ|made use of|used
簡潔さ|come to a conclusion|reach a conclusion
簡潔さ|in addition to this,|also,
簡潔さ|for a long period of time|for a long time
簡潔さ|a large number of people|many people
簡潔さ|a small number of people|a few people
簡潔さ|a great deal of time|a lot of time
簡潔さ|in many different ways|in many ways
簡潔さ|the majority of people|most people
簡潔さ|in the middle of the night|late at night
簡潔さ|from my point of view,|in my view,
自然な表現|I want to get better at English|I want to improve my English
自然な表現|I want to speak English well|I want to become a confident English speaker
自然な表現|I want to know more about|I want to learn more about
自然な表現|learn many things about|learn a lot about
自然な表現|make my English better|improve my English
自然な表現|get new knowledge|gain knowledge
自然な表現|get more experience|gain more experience
自然な表現|get useful skills|develop useful skills
自然な表現|get a lot of experience|gain a lot of experience
自然な表現|make new relationships|build new relationships
自然な表現|make a good relationship with|build a good relationship with
自然な表現|know different cultures|learn about different cultures
自然な表現|know about other cultures|learn about other cultures
自然な表現|see many different places|explore many different places
自然な表現|go to foreign countries|travel abroad
自然な表現|visit foreign countries|visit other countries
自然な表現|have a chance to meet|get the opportunity to meet
自然な表現|talk with local people|talk to local people
自然な表現|I have a dream to become|my dream is to become
自然な表現|my future dream is to|my dream is to
自然な表現|I want to make my dream come true|I want to achieve my dream
自然な表現|I am very interested in learning|I am keen to learn
自然な表現|give support to|support
自然な表現|gave support to|supported
自然な表現|give advice to|advise
自然な表現|gave advice to|advised
自然な表現|solve the problem together|work together to solve the problem
自然な表現|try very hard to|make a real effort to
自然な表現|have a good time with|enjoy spending time with
自然な表現|had a good time with|enjoyed spending time with
自然な表現|get along well with|have a good relationship with
自然な表現|learn from each other|share knowledge and learn from one another
自然な表現|make the world a better place|contribute to a better world
語彙・フォーマル|a lot of students|many students
語彙・フォーマル|a lot of teachers|many teachers
語彙・フォーマル|a lot of people|many people
語彙・フォーマル|a lot of time|much time
語彙・フォーマル|a lot of money|a large amount of money
語彙・フォーマル|a lot of information|a large amount of information
語彙・フォーマル|a lot of research|extensive research
語彙・フォーマル|find out more about|learn more about
語彙・フォーマル|talk about the issue|discuss the issue
語彙・フォーマル|look at the results|examine the results
語彙・フォーマル|look at the data|examine the data
語彙・フォーマル|find a solution to|identify a solution to
語彙・フォーマル|find the answer to|determine the answer to
語彙・フォーマル|get information about|obtain information about
語彙・フォーマル|give information about|provide information about
語彙・フォーマル|give an example of|illustrate
語彙・フォーマル|deal with the problem|address the problem
語彙・フォーマル|help to improve|contribute to improving
語彙・フォーマル|make a decision about|decide on
語彙・フォーマル|a good way to|an effective way to
語彙・フォーマル|a very important issue|a significant issue
語彙・フォーマル|a very serious problem|a serious problem
語彙・フォーマル|a big difference|a substantial difference
語彙・フォーマル|a big change|a major change
語彙・フォーマル|a big impact|a significant impact
語彙・フォーマル|a big challenge|a major challenge
語彙・フォーマル|a big advantage|a major advantage
語彙・フォーマル|a big improvement|a substantial improvement
語彙・フォーマル|a big increase|a substantial increase
語彙・フォーマル|a small improvement|a modest improvement
語彙・フォーマル|a small change|a minor change
語彙・フォーマル|a clear explanation|a straightforward explanation
語彙・フォーマル|a good opportunity|a valuable opportunity
語彙・フォーマル|show the importance of|highlight the importance of
語彙・フォーマル|think about the impact of|consider the impact of
語彙・フォーマル|the main reason|the primary reason
語彙・フォーマル|the best way to|the most effective way to
語彙・フォーマル|many kinds of|various kinds of
語彙・フォーマル|different kinds of|various types of
語彙・フォーマル|everyday life|daily life
語彙・フォーマル|people around the world|people worldwide
語彙・フォーマル|in many countries|across many countries
言い換え|I think that|in my opinion,
言い換え|I believe that|in my view,
言い換え|I would like to|I hope to
言い換え|I am going to try to|I will try to
言い換え|one reason is that|one explanation is that
言い換え|another reason is that|a further reason is that
言い換え|for example,|for instance,
言い換え|for instance,|for example,
言い換え|in other words,|to put it another way,
言い換え|in addition,|furthermore,
言い換え|as a result,|consequently,
言い換え|on the other hand,|by contrast,
言い換え|in conclusion,|to sum up,
言い換え|to sum up,|in summary,
言い換え|in summary,|to sum up,
やさしく|approximately|about
やさしく|frequently|often
やさしく|subsequently|later
やさしく|nevertheless,|however,
やさしく|consequently,|as a result,
やさしく|furthermore,|in addition,
やさしく|in particular,|especially,
やさしく|a sufficient amount of|enough
やさしく|a significant number of|many
やさしく|a wide variety of|many kinds of
やさしく|is located in|is in
やさしく|are located in|are in
やさしく|provide assistance to|help
やさしく|request additional information|ask for more information
やさしく|obtain the necessary information|get the information you need
やさしく|purchase a ticket|buy a ticket
やさしく|commence the journey|start the journey
やさしく|conclude the meeting|end the meeting
やさしく|demonstrate the importance of|show why it matters
やさしく|in spite of the fact that|although
やさしく|prior to the meeting|before the meeting
やさしく|subsequent to the meeting|after the meeting
`.trim().split('\n').map((line,i)=>{const [kind,source,replacement,note]=line.split('|');return {id:'style-'+(i+1),kind,source,replacement,note:note||({ '簡潔さ':'意味を保ちながら、より短く表す候補です。','自然な表現':'よく使われる語の組み合わせにする候補です。','語彙・フォーマル':'ややフォーマルな語彙の選択肢です。','言い換え':'文章の調子に合わせて、別の表現を選べます。','やさしく':'より身近な語で表す候補です。'}[kind])};}).filter(r=>r.source!==r.replacement&&!['with the aim of','in the middle of the night','a lot of time','demonstrate the importance of','I am very interested in learning','a very serious problem','give an example of','I would like to','I am going to try to','I want to speak English well'].includes(r.source));
const KEY='picscribe-custom-coaching-v1',escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const caseLike=(a,b)=>a===a.toUpperCase()&&a.length>1?b.toUpperCase():/^[A-Z]/.test(a)?b[0].toUpperCase()+b.slice(1):b;
const matches=(s,phrase)=>s.matchAll(new RegExp('(?<![A-Za-z0-9_\x27’\\-])'+escape(phrase).replace(/\s+/g,'\\s+')+'(?![A-Za-z0-9_\x27’\\-])','gi'));
function cleanCustom(list){return (Array.isArray(list)?list:[]).slice(0,50).map(x=>({source:String(x?.source||'').trim().slice(0,120),replacement:String(x?.replacement||'').trim().slice(0,160),note:String(x?.note||'').trim().slice(0,300)})).filter(x=>x.source&&x.note&&/[A-Za-z]/.test(x.source)&&x.source!==x.replacement);}
function custom(){try{return cleanCustom(JSON.parse(root.localStorage.getItem(KEY)||'[]'));}catch(_){return [];}}
function saveCustom(list){try{root.localStorage.setItem(KEY,JSON.stringify(cleanCustom(list)));if(root.dispatchEvent&&root.CustomEvent)root.dispatchEvent(new CustomEvent('picscribe-advice-update'));return true;}catch(_){return false;}}
const customRules=()=>custom().map((r,i)=>({...r,id:'teacher-'+i,kind:'登録アドバイス'}));
function span(s,m,r){return {id:r.id,start:m.index,end:m.index+m[0].length,original:m[0],replacement:caseLike(m[0],r.replacement),category:'表現',adviceType:r.kind,note:r.note+'（任意の提案）',confidence:'advice',level:'B1'};}
function sentences(s){return Array.from(s.matchAll(/[^.!?\n]+[.!?]+(?=\s|$)/g),m=>({text:m[0].trim(),start:m.index+m[0].search(/\S/),end:m.index+m[0].length}));}
function structural(s){
 const out=[];
 for(const sent of sentences(s)){
  const t=sent.text;let m,rep,note;
  if((m=t.match(/^I like ([^,.!?]{2,75}) better than ([^,.!?]{2,75})\.$/i))&&!/\b(?:I|you|he|she|we|they|it|is|are|was|were|can|could|would|should|do|does|did|have|has|had)\b/i.test(m[1]+' '+m[2])){rep='I prefer '+m[1]+' to '+m[2]+'.';note='好みの比較を prefer A to B の形にできます。';}
  else if((m=t.match(/^(Because|Although|If) (I|you|he|she|we|they|it) ([^,.!?]+), (I|you|he|she|we|they|it) ([^,.!?]+)\.$/i))){let sub=m[2].toLowerCase()==='i'?'I':m[2].toLowerCase();let main=caseLike('A',m[4]);rep=main+' '+m[5]+(m[1].toLowerCase()==='although'?', ':' ')+m[1].toLowerCase()+' '+sub+' '+m[3]+'.';note='従属節を後ろへ移し、主張を先に伝える構文候補です。';}
  if(rep&&rep!==t)out.push({id:'structure-paraphrase',start:sent.start,end:sent.end,original:t,replacement:rep,category:'表現',adviceType:'パラフレーズ',confidence:'advice',level:'B1',note:note+'（意味・強調が合う場合のみ）'});
 }
 return out;
}
function check(value,{final=false,limit=12,includeStyle=true}={}){
 if(!includeStyle)return [];
 const s=String(value||'').slice(0,12000),out=[],used=new Set();
 const rules=[...customRules().filter(x=>x.replacement),...DATA.filter(x=>!['語彙・フォーマル','言い換え','やさしく'].includes(x.kind))].sort((a,b)=>Number(b.kind==='登録アドバイス')-Number(a.kind==='登録アドバイス')||b.source.length-a.source.length);
 // Optional live suggestions on completed phrases, capped to avoid distracting learners.
 for(const r of rules){for(const m of matches(s,r.source)){const x=span(s,m,r);if((!final&&x.end===s.length)||x.original===x.replacement||out.some(y=>x.start<y.end&&x.end>y.start))continue;const boundary=Math.max(s.lastIndexOf('.',x.start-1),s.lastIndexOf('!',x.start-1),s.lastIndexOf('?',x.start-1),s.lastIndexOf('\n',x.start-1));if(used.has(boundary)&&r.kind!=='登録アドバイス')continue;used.add(boundary);out.push(x);}}
 // Also offer a limited set of higher vocabulary and discourse alternatives, once a sentence is complete.
 for(const sent of sentences(s)){const boundary=Math.max(s.lastIndexOf('.',sent.start-1),s.lastIndexOf('!',sent.start-1),s.lastIndexOf('?',sent.start-1),s.lastIndexOf('\n',sent.start-1));if(used.has(boundary))continue;
  const rewrite=structural(sent.text)[0];if(rewrite){out.push({...rewrite,start:rewrite.start+sent.start,end:rewrite.end+sent.start});used.add(boundary);continue;}
  const r=DATA.filter(r=>r.kind==='語彙・フォーマル'||r.kind==='言い換え').sort((a,b)=>b.source.length-a.source.length).find(r=>[...matches(sent.text,r.source)].some(m=>m.index===0||!/^I /i.test(r.source)));if(!r)continue;
  const m=[...matches(sent.text,r.source)][0];const x=span(sent.text,m,r);if(/^I /i.test(r.source)&&(m.index!==0||/^\s+that\b/i.test(sent.text.slice(m.index+m[0].length))))continue;
  out.push({...x,start:x.start+sent.start,end:x.end+sent.start});used.add(boundary);
 }
 return out.sort((a,b)=>a.start-b.start).slice(0,Math.max(0,Math.min(30,limit)));
}
function rewrite(value,mode='パラフレーズ'){
 const s=String(value||'').trim().slice(0,1500),out=[];
 const modes={'簡潔':['簡潔さ'],'やさしく':['やさしく'],'フォーマル':['語彙・フォーマル'],'自然な表現':['自然な表現','簡潔さ'],'パラフレーズ':['言い換え','自然な表現','語彙・フォーマル','簡潔さ'],'構文変換':[]};
 if(['パラフレーズ','構文変換'].includes(mode))for(const x of structural(s))out.push({text:s.slice(0,x.start)+x.replacement+s.slice(x.end),note:x.note,mode});
 for(const r of [...customRules().filter(x=>x.replacement),...DATA.filter(x=>(modes[mode]||[]).includes(x.kind))].sort((a,b)=>b.source.length-a.source.length)){for(const m of matches(s,r.source)){if(/^I /i.test(r.source)&&m.index!==0)continue;const x=span(s,m,r),text=s.slice(0,x.start)+x.replacement+s.slice(x.end);if(text!==s&&!out.some(y=>y.text===text))out.push({text,mode,note:x.note});break;}if(out.length>=8)break;}
 return out.slice(0,8);
}
function tips(value,{topic='',picture=false}={}){
 const s=String(value||'').slice(0,12000),ss=sentences(s),words=s.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g)||[],out=[];
 const add=(id,title,note,example='')=>out.push({id,title,note,example});
 for(const r of customRules())if([...matches(s,r.source)].length)add(r.id,'登録アドバイス',r.note);
 if(!ss.length||words.length<4)return out.slice(0,2);
 const last=ss.at(-1).text;
 if(last.split(/\s+/).length>35)add('long-sentence','読みやすい文にする','長い文になっています。意味の切れ目で二文に分けられるか考えてみましょう。');
 if(ss.length>=3&&ss.slice(-3).every(x=>/^I\s/i.test(x.text)))add('repeated-start','文の始まりを変える','I で始まる文が3つ続いています。時間・場所・理由から文を始めると変化が生まれます。','In the future, … / At school, …');
 if(picture){
  if(!/\b(?:background|foreground|behind|beside|next to|near|on the left|on the right|in the distance|in front of)\b/i.test(s))add('photo-location','位置関係を描写する','人物だけでなく、背景や物の位置も説明すると場面が伝わります。','In the background, …');
  else if(!/\b(?:looks?|seems?|sunlight|light|atmosphere|peaceful|busy|quiet|warm|bright|calm|relaxed)\b/i.test(s))add('photo-mood','雰囲気も描写する','光や表情から感じた雰囲気を、断定せずに言葉にしてみましょう。','The atmosphere seems …');
 }else{
  if(/\b(?:I (?:prefer|like|think|believe|want|hope)|my dream|in my opinion)\b/i.test(s)&&!/\b(?:because|since|reason|so that|as a result)\b/i.test(s))add('reason','理由を加えて説得力を高める','なぜそう思いますか？ 自分の考えに理由を一つ添えてみましょう。','One reason is that …');
  if(/travel|abroad|旅行/i.test(topic)&&/\b(?:prefer|better than|rather than)\b/i.test(s)&&!/\b(?:however|on the other hand|although|while|whereas)\b/i.test(s))add('contrast','別の選択肢にも触れる','国内旅行と海外旅行の違いや、もう一方のメリットも考えてみましょう。','On the other hand, …');
  if(ss.length>=2&&words.length>=22&&!/\b(?:for example|for instance|such as|specifically|one example)\b/i.test(s))add('example','具体例で伝える','実際の経験や具体的な場面を一つ加えると、読者が理解しやすくなります。','For example, …');
  if(ss.length>=3&&words.length>=35&&!/\b(?:however|therefore|also|in addition|as a result|for example|first|finally|because|although|but)\b/i.test(s))add('cohesion','文同士のつながりを意識する','前の文と次の文の関係が「追加」「対比」「結果」のどれか考えてみましょう。','In addition, … / However, …');
 }
 return out.slice(0,2);
}
root.PicScribeWritingAdvice={check,rewrite,tips,custom,saveCustom,stats:{patterns:DATA.length},patterns:DATA};
if(typeof module!=='undefined')module.exports=root.PicScribeWritingAdvice;
})(globalThis);
