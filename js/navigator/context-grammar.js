/* Narrow contextual grammar checks for common Japanese-learner transfer errors. */
(function(root){
'use strict';
const M=root.PicScribeVerbMorphology||(typeof require==='function'&&require('./verb-morphology'));
const verbs=new Map(M.paradigms.map(v=>[v[0],v]));
const parts=new Map(M.paradigms.filter(v=>v[0]!==v[3]).map(v=>[v[3],v]));
const prepHeads=[
 ['look forward to','前置詞 to の後には動名詞を使います。'],
 ['looks forward to','前置詞 to の後には動名詞を使います。'],
 ['looking forward to','前置詞 to の後には動名詞を使います。'],
 ['looked forward to','前置詞 to の後には動名詞を使います。'],
 ['am used to','慣れていることを表す be used to の後は名詞・動名詞です。'],
 ['is used to','慣れていることを表す be used to の後は名詞・動名詞です。'],
 ['are used to','慣れていることを表す be used to の後は名詞・動名詞です。'],
 ['got used to','慣れることを表す get used to の後は名詞・動名詞です。'],
 ['interested in','前置詞 in の後には動名詞を使います。'],
 ['good at','前置詞 at の後には動名詞を使います。'],
 ['bad at','前置詞 at の後には動名詞を使います。'],
 ['afraid of','前置詞 of の後には動名詞を使います。'],
 ['tired of','前置詞 of の後には動名詞を使います。'],
 ['instead of','前置詞 of の後には動名詞を使います。'],
 ['without','動作を表す場合は without + 動名詞です。'],
 ['succeeded in','succeed in の後は動名詞を使います。'],
 ['insisted on','insist on の後は動名詞を使います。'],
 ['responsible for','前置詞 for の後には動名詞を使います。']
];
// Deliberately only recognizable verb + complement combinations, avoiding noun uses.
const complements={
 learn:'English|Japanese|French|Spanish|new things|about|how to',speak:'English|Japanese|French|Spanish|with|to|in',study:'English|Japanese|math|history|abroad|at',meet:'you|him|her|them|my|our|new people',visit:'Japan|Tokyo|Kyoto|London|Paris|my|our|the',live:'in|abroad|with',work:'with|at|in|for|as',write:'a|an|the|my|about|letters|emails',read:'a|an|the|my|books|English',play:'soccer|football|tennis|baseball|basketball|the piano|the guitar|with',travel:'abroad|to|around|with|by',go:'to|abroad|home|shopping',take:'a|an|the|my|pictures|photos|care of',make:'a|an|the|my|friends|mistakes',eat:'a|an|the|breakfast|lunch|dinner|vegetables',drink:'water|coffee|tea|milk',get:'a|an|the|up|to|better|married',become:'a|an|more|better',help:'my|our|the|you|him|her|them|other people',see:'you|him|her|them|my|the',hear:'from|about|you|him|her',finish:'my|our|the|a',use:'a|an|the|my|English',walk:'to|around|with|home',run:'a|the|to|with',cook:'a|an|the|dinner|lunch',move:'to|into|away',talk:'to|with|about',listen:'to',watch:'a|the|TV|movies',participate:'in',join:'a|an|the|our',practice:'speaking|writing|English',practise:'speaking|writing|English'
};
const comparable='coffee|tea|cats|dogs|summer|winter|trains|buses|math|science|English|Japanese|traveling|travelling|walking|cycling|reading|writing|cooking|shopping|swimming|running|studying|working|staying home|traveling abroad|travelling abroad|traveling locally|travelling locally|domestic travel|international travel|traveling overseas|travelling overseas';
const subj='I|you|he|she|it|we|they';
const time='yesterday(?: morning| afternoon| evening)?|last (?:night|week|month|year|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|summer|winter)';
const stem='go|visit|meet|see|eat|drink|buy|take|make|get|come|play|study|watch|walk|travel|work|learn|write|read|speak|have|do|finish|start|arrive|leave|return|enjoy|stay|cook|help|join|attend|listen|talk|clean|wash|send|receive|find|lose|win|begin|choose|decide|forget|bring|give|tell|say|spend|run|swim|drive|fly|sleep|wake|build|break|try|stop|move|open|close|call|ask|answer|visit|wait|plan|practice';
const pverbs=stem.split('|').map(w=>verbs.get(w)).filter(Boolean);
const forms=new Map(pverbs.flatMap(v=>[[v[0],v],[v[1],v]]).filter(([w,v])=>w!==v[2]));
const endBoundary='(?=\\s|[.!?,;:]|$)';
function check(value,{final=false,limit=100}={}){
 const s=String(value||'').slice(0,12000),out=[];
 function add(start,original,replacement,id,note,confidence='check',category='文法'){
  const end=start+original.length;
  if(!original||(!final&&end===s.length)||s.slice(start,end)!==original||original===replacement||out.some(x=>x.start<end&&start<x.end))return;
  if(/^[A-Z]/.test(original))replacement=replacement[0].toUpperCase()+replacement.slice(1);
  out.push({id:'context-'+id,start,end,original,replacement,note,category,confidence,level:'A2'});
 }
 for(const [head,note] of prepHeads){
  const re=new RegExp('\\b('+head+')\\s+([a-z]+)\\s+','gi');
  for(const m of s.matchAll(re)){const v=verbs.get(m[2].toLowerCase()),comp=complements[m[2].toLowerCase()];if(!v||!comp||!new RegExp('^(?:'+comp+')'+endBoundary,'i').test(s.slice(m.index+m[0].length)))continue;
   // "The tool is used to cut..." is an infinitive of purpose, not habituation.
   if(/^(?:am|is|are) used to$/.test(head)&&!/(?:^|[.!?\n])\s*(?:I|you|he|she|we|they)\s*$/i.test(s.slice(0,m.index)))continue;
   add(m.index+m[0].lastIndexOf(m[2]),m[2],v[4],'prep-gerund-'+v[0],note);
  }
 }
 // Compare specific like-for-like nouns and activities, never lower confidence clauses.
 for(const m of s.matchAll(new RegExp('\\b(?:'+subj+')\\s+prefer(?:s|red)?\\s+(?:'+comparable+')\\s+(than|over)\\s+(?:'+comparable+')(?=[.!?]|\\s|$)','gi'))){if(m[1].toLowerCase()==='over')continue;add(m.index+m[0].indexOf(' '+m[1]+' ')+1,m[1],'to','prefer-comparison','好みを比べるときは prefer A to B の形が一般的です。','check','語法');}
 // Explicit sentence-initial past time, simple pronoun + finite verb.
 for(const m of s.matchAll(new RegExp('(?:^|[.!?\\n])\\s*(?:'+time+')\\s*,?\\s+('+subj+')\\s+([A-Za-z]+)'+endBoundary,'gi'))){const v=forms.get(m[2].toLowerCase());if(!v)continue;const i=m.index+m[0].lastIndexOf(m[2]);add(i,m[2],v[2],'past-time-'+v[0],'過去の時点を示す語があります。過去形にする候補です（物語の現在形など意図があれば維持できます）。','advice');}
 // Perfect + explicit finished past time in a simple affirmative sentence.
 for(const m of s.matchAll(new RegExp('(?:^|[.!?\\n])\\s*('+subj+')\\s+(have|has)\\s+([A-Za-z]+)\\s+([^.!?\\n]{1,80}?)\\s+('+time+')(?=[.!?]|$)','gi'))){if(!final&&!/[.!?]/.test(s[m.index+m[0].length]||''))continue;const v=parts.get(m[3].toLowerCase());if(!v||/\b(?:since|before|until|by|as of|as recently as|not|never|already|just|ever|again)\b/i.test(m[4]))continue;const orig=m[2]+' '+m[3],start=m.index+m[0].indexOf(m[2]+' ');if(s.slice(start,start+orig.length)!==orig)continue;add(start,orig,v[2],'perfect-past-'+v[0],'yesterday や last week のような終了した過去の時点を示す場合、通常は過去形を使います。');}
 return out.sort((a,b)=>a.start-b.start).slice(0,limit);
}
root.PicScribeContextGrammar={check,stats:{prepositionHeads:prepHeads.length,complementVerbs:Object.keys(complements).length,pastVerbForms:forms.size}};
if(typeof module!=='undefined')module.exports=root.PicScribeContextGrammar;
})(globalThis);
