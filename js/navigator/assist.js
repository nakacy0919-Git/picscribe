/* Local spelling checks and meaning-aware Japanese/English writing vocabulary. */
(function(root){
'use strict';
const typos=Object.fromEntries(Object.entries({
 teh:'the', taht:'that', hte:'the', adn:'and', nad:'and', becuase:'because', becasue:'because', beacuse:'because', becuse:'because',
 recieve:'receive', recive:'receive', recieved:'received', freind:'friend', freinds:'friends', enviroment:'environment', enviornment:'environment',
 enviromental:'environmental', enviornmental:'environmental', musican:'musician', muscian:'musician', mucis:'music', musci:'music',
 reson:'reason', reaosn:'reason', diffrent:'different', diferent:'different', differnt:'different', importent:'important', imporant:'important',
 tommorow:'tomorrow', tommorrow:'tomorrow', definately:'definitely', definatly:'definitely', neccessary:'necessary', necesary:'necessary',
 acheive:'achieve', acheived:'achieved', beleive:'believe', belive:'believe', langauge:'language', langauges:'languages', knowlege:'knowledge',
 writting:'writing', writen:'written', writeing:'writing', studing:'studying', learnig:'learning', grammer:'grammar', sentance:'sentence',
 sentense:'sentence', excercise:'exercise', exersize:'exercise', intresting:'interesting', interesing:'interesting', intersting:'interesting',
 beautifull:'beautiful', beatiful:'beautiful', sucess:'success', succesful:'successful', succesfully:'successfully', oportunity:'opportunity',
 oppotunity:'opportunity', opportnity:'opportunity', experiance:'experience', experince:'experience', eduction:'education', educaiton:'education',
 commuication:'communication', comunication:'communication', comunity:'community', communtiy:'community', technolgy:'technology',
 technlogy:'technology', goverment:'government', goverenment:'government', responsiblity:'responsibility', responsability:'responsibility',
 begining:'beginning', runing:'running', swiming:'swimming', planing:'planning', happpy:'happy', happyness:'happiness',
 thier:'their', theire:'their', therefor:'therefore', therfore:'therefore', toghether:'together', togeter:'together',
 childern:'children', chilren:'children', peopel:'people', poeple:'people', pepole:'people', litle:'little', littel:'little',
 alway:'always', allways:'always', usualy:'usually', finaly:'finally', realy:'really', actully:'actually', actaully:'actually',
 probelm:'problem', problam:'problem', problmes:'problems', soultions:'solutions', soluton:'solution', helful:'helpful',
 usefull:'useful', usefullness:'usefulness', intrest:'interest', independant:'independent', knowlegeable:'knowledgeable',
 convinient:'convenient', conveniant:'convenient', comfotable:'comfortable', confortable:'comfortable', benifit:'benefit', benifits:'benefits',
 advantatge:'advantage', disadvantageous:'disadvantageous', disadvatage:'disadvantage', comparision:'comparison', prefered:'preferred',
 achivement:'achievement', acheivement:'achievement', responsibile:'responsible', futuer:'future', futrue:'future', dreem:'dream',
 drema:'dream', becam:'became', becmoe:'become', practie:'practice', practcing:'practicing', lisening:'listening',
 shoud:'should', shuold:'should', woud:'would', woudl:'would', coud:'could', cuold:'could', whould:'would', wnat:'want', waht:'what',
 thnik:'think', tihnk:'think', thnink:'think', thoght:'thought', throught:'through', althought:'although', althogh:'although',
 hwo:'how', wich:'which', whcih:'which', whta:'what', wih:'with', wiht:'with', fro:'for', formm:'from',
 alredy:'already', alreday:'already', agian:'again', agin:'again', aggree:'agree', dissagree:'disagree',
 poeple:'people', diffcult:'difficult', dificult:'difficult', differance:'difference', famliy:'family', famliy:'family',
 becuase:'because', abotu:'about', aobut:'about', aroud:'around', arround:'around', anwser:'answer', anser:'answer',
 queston:'question', quetion:'question', studnet:'student', studnets:'students', studant:'student', techer:'teacher',
 teachar:'teacher', scool:'school', schol:'school', libray:'library', libary:'library', halth:'health', healty:'healthy',
 healhty:'healthy', excieted:'excited', exicted:'excited', aniaml:'animal', anmial:'animal', counrty:'country',
 contries:'countries', contry:'country', worl:'world', wrold:'world', univercity:'university', unversity:'university',
 resturant:'restaurant', restaraunt:'restaurant', bueatiful:'beautiful', learing:'learning', leant:'leant'
}).filter(([a,b])=>a!==b&&!['nad','fro','planing','alway','throught','belive','becam','worl','therefor','agin','learing','shoud','coud','woud','cuold','whould','thnink'].includes(a)));
function findIssues(value,caret=value.length,options={}){
 value=String(value||'');const issues=[];
 const add=(start,original,replacement,note)=>{if(!issues.some(x=>x.start===start))issues.push({start,end:start+original.length,original,replacement,note});};
 // Only completed tokens; do not flag incomplete words while typing.
 for(const m of value.matchAll(/\b[A-Za-z]+\b/g)){
  const w=m[0],end=m.index+w.length,lower=w.toLowerCase(),following=value.charAt(end);
  if((!options.final&&end===value.length)||/[’'-]/.test(following)||/[’'-]/.test(value.charAt(m.index-1)))continue;
  const before=value.slice(Math.max(0,m.index-48),m.index),after=value.slice(end,end+40);
  let fix=typos[lower],note='スペルの確認';
  if(lower==='si'&&/\b(?:reason|dream|goal|point|problem|answer|it|he|she|this|that)\s+$/i.test(before)){fix='is';note='語順・スペルの確認';}
  if(w==='i'){fix='I';note='主語の I は大文字';}
  if(!fix||w===w.toUpperCase()&&w.length>1)continue;
  if(w[0]===w[0].toUpperCase())fix=fix[0].toUpperCase()+fix.slice(1);
  add(m.index,w,fix,note);
 }
 for(const [pattern,replacement,note] of [
  [/\bI am agree\b/gi,'I agree','動詞の形を確認'],
  [/\bI am want to\b/gi,'I want to','動詞の形を確認'],
  [/\b(?:he|she|it) are\b/gi,null,'主語と動詞の一致'],
  [/\bI is\b/g,'I am','主語と動詞の一致'],
  [/\bmore better\b/gi,'better','比較級の重複'],
  [/\bcan to\b/gi,'can','助動詞の後は動詞の原形'],
  [/\blook forward to (?:see|meet)\b/gi,null,'to の後は動名詞']
 ])for(const m of value.matchAll(pattern)){
  if(!options.final&&m.index+m[0].length===value.length)continue;
  const fix=replacement||m[0].replace(/\bare$/i,'is').replace(/\bsee$/i,'seeing').replace(/\bmeet$/i,'meeting');
  add(m.index,m[0],fix,note);
 }
 const proof=root.PicScribeProof||(typeof require==='function'?require('./proof-engine.js'):null);
 const extended=proof?proof.check(value,{final:!!options.final,includeStyle:options.includeStyle!==false,limit:250}):[];
 const combined=[...extended,...issues.filter(a=>!extended.some(b=>a.start<b.end&&a.end>b.start)).map(x=>({...x,category:x.note.includes('スペル')?'スペル':'文法',confidence:'check'}))];
 return combined.sort((a,b)=>Math.abs(caret-a.end)-Math.abs(caret-b.end)||a.start-b.start).slice(0,options.limit||12);
}
const groups=[
 ['歌手|シンガー|singer',['singer','歌を歌う人・歌手','a famous singer'],['vocalist','バンドなどのボーカル','the lead vocalist'],['musician','音楽家全般（歌手・演奏家を含む）','a talented musician'],['performer','舞台で演じる人全般','a skilled performer'],['recording artist','楽曲を録音・発表するアーティスト','a recording artist'],['singer-songwriter','自分で作詞・作曲して歌う人','a singer-songwriter']],
 ['環境|environment',['environment','自然環境・生活や学習の環境','protect the environment'],['surroundings','周囲の物理的な環境','familiar surroundings'],['conditions','労働・生活などの条件（複数形がよく使われる）','working conditions'],['circumstances','置かれている状況・事情','under difficult circumstances'],['setting','場面・場所の環境','a peaceful setting'],['habitat','動植物の生息環境','protect wildlife habitats'],['atmosphere','場の雰囲気','a friendly atmosphere'],['ecosystem','生態系','a healthy ecosystem']],
 ['夢|目標|dream|goal',['dream','将来の夢・願い','achieve my dream'],['goal','具体的な目標','reach my goal'],['ambition','大きな志・野心','my lifelong ambition'],['aspiration','向上を目指す願望','career aspirations'],['purpose','目的・意義','find my purpose']],
 ['努力|頑張る|努力する|effort',['effort','努力・尽力','make an effort'],['hard work','一生懸命な努力','through hard work'],['work hard','一生懸命取り組む（動詞）','work hard to improve'],['make an effort','努力する（動詞句）','make an effort to learn'],['perseverance','困難でも続ける粘り強さ','with perseverance'],['dedication','打ち込む姿勢・献身','show dedication']],
 ['練習|practice',['practice','練習・練習する','practice every day'],['train','訓練する','train regularly'],['rehearse','本番前にリハーサルする','rehearse for a concert'],['improve','向上させる','improve my skills'],['work on','課題に取り組む','work on my pronunciation']],
 ['理由|わけ|reason',['reason','理由','one reason is that'],['cause','原因','the main cause'],['factor','要因','an important factor'],['motivation','動機・意欲','my motivation'],['because','なぜなら（接続詞）','because I enjoy it'],['since','〜なので（接続詞）','since it is useful']],
 ['大切|重要|important',['important','大切な・重要な','an important skill'],['essential','不可欠な','essential for learning'],['valuable','価値のある','a valuable experience'],['significant','大きな意味のある','a significant change'],['crucial','決定的に重要な','play a crucial role']],
 ['便利|convenient',['convenient','手間がかからず便利な','a convenient option'],['useful','役に立つ','a useful tool'],['practical','実用的な','a practical solution'],['handy','手元で手軽に使えて便利','a handy device'],['accessible','利用・アクセスしやすい','accessible to everyone']],
 ['楽しい|楽しむ|fun',['fun','楽しい・楽しさ','have fun'],['enjoyable','楽しめる','an enjoyable experience'],['exciting','わくわくさせる','an exciting event'],['entertaining','楽しませる','an entertaining story'],['enjoy','楽しむ（動詞）','enjoy reading']],
 ['嬉しい|幸せ|happy',['happy','嬉しい・幸せな','feel happy'],['glad','特定のことが嬉しい','I am glad to hear that'],['pleased','満足して嬉しい','pleased with the result'],['delighted','とても嬉しい','delighted to meet you'],['grateful','感謝している','grateful for your help']],
 ['問題|課題|problem',['problem','解決すべき問題','solve a problem'],['issue','検討すべき問題・論点','an environmental issue'],['challenge','挑戦・困難な課題','face a challenge'],['difficulty','困難・苦労','overcome difficulties'],['task','取り組むべき作業','complete a task']],
 ['利点|メリット|良い点|advantage',['advantage','比較上の利点','one advantage is that'],['benefit','利益・良い影響','health benefits'],['strength','強み','one of its strengths'],['positive aspect','プラス面','a positive aspect']],
 ['欠点|デメリット|短所|disadvantage',['disadvantage','不利な点','one disadvantage is that'],['drawback','欠点・不便な点','a major drawback'],['limitation','制約・限界','a limitation of this method'],['weakness','弱み','one weakness is'],['negative aspect','マイナス面','a negative aspect']],
 ['守る|保護する|protect',['protect','危害から守る','protect the environment'],['preserve','今ある状態を保つ','preserve nature'],['conserve','資源を節約・保全する','conserve water'],['defend','攻撃などから守る','defend our rights'],['keep safe','安全に保つ','keep children safe']],
 ['変化|変える|change',['change','変化・変える','make a change'],['improve','良くする','improve our lives'],['develop','発展させる','develop new skills'],['adapt','状況に適応する','adapt to change'],['transform','大きく変える','transform society']],
 ['経験|experience',['experience','経験・体験','gain experience'],['opportunity','機会','an opportunity to learn'],['memory','思い出・記憶','a special memory'],['lesson','経験から得た教訓','learn a valuable lesson']],
 ['協力|協力する|cooperation',['cooperation','協力','through cooperation'],['teamwork','チームワーク','good teamwork'],['collaboration','共同作業・協働','work in collaboration'],['work together','一緒に取り組む','work together to solve problems'],['support','支える','support each other']],
 ['自信|confidence',['confidence','自信','gain confidence'],['self-confidence','自己への自信','build self-confidence'],['belief','信念・信じること','belief in myself'],['courage','勇気','have the courage to try']],
 ['集中|集中する|focus',['focus','集中する・焦点','focus on studying'],['concentrate','意識を集中する','concentrate on a task'],['attention','注意・意識','pay attention to'],['stay focused','集中を保つ','stay focused in class']],
 ['紙の本|paper book',['paper book','紙の本','read a paper book'],['printed book','印刷された本','a printed book'],['physical book','実物の形のある本','prefer physical books'],['hardcover','ハードカバー本','a hardcover book'],['paperback','ソフトカバー本','a paperback']],
 ['電子書籍|デジタル本|e-book',['e-book','電子書籍','read an e-book'],['digital book','デジタル形式の本','digital books'],['e-reader','電子書籍リーダー（端末）','use an e-reader'],['digital reading','デジタルでの読書','the benefits of digital reading']],
 ['将来|future',['future','将来・未来','in the future'],['career','職業人生・キャリア','my future career'],['prospects','将来の見通し','career prospects'],['long-term','長期的な（形容詞）','a long-term goal']],
 ['影響|影響する|influence',['influence','影響・影響を与える','influence our choices'],['effect','結果としての影響','have an effect on'],['impact','大きな影響','have a positive impact on'],['affect','影響する（動詞）','affect our health']],
 ['機会|チャンス|opportunity',['opportunity','良い機会','an opportunity to learn'],['chance','機会・可能性','a chance to try'],['occasion','特定の機会・行事','on a special occasion'],['possibility','可能性','explore new possibilities']]
].map(([keys,...items])=>({keys:keys.split('|'),items:items.map(([word,meaning,example])=>({word,meaning,example}))}));
const filler=/^(?:(?:えーっとですね|えっとですね|えーっとね|えっとね|えーっと|ええっと|ええと|えっと|えーと|あのね|あのー|あの|うーん|うんと|そうですね|なんか|すみません|ちょっと|じゃあ|では|次は|それから|あと|例えば|たとえば|そうだ|もう一つ)[、,\s]*)+/;
function cleanQuery(input){
 let q=String(input||'').normalize('NFKC').trim().replace(/[。？！?!、,]+$/g,'').trim();
 q=q.replace(filler,'').replace(/(?:って|とは|は|を)[、,]+\s*(?=英語|英単語|何|なん|どう)/g,m=>m.replace(/[、,\s]/g,'')).replace(/^(?:英語(?:では?|だと|にすると)|英単語で)[、,\s]*/,'').replace(filler,'');
 // Explicitly quoted terms and common natural Japanese question frames.
 const quoted=q.match(/[「『"“]([^」』"”]{1,64})[」』"”]/);
 if(quoted&&/(?:英語|英単語|意味|言う|いう|表現|教えて|何|なん)/.test(q))q=quoted[1];
 else {
  const beforeEnglish=q.match(/^(.+?)(?:って|とは|は|を|という(?:言葉|ことば|単語)(?:は|を)?)?\s*(?:英語(?:では?|だと|にすると|の(?:単語|表現))|英単語(?:で)?)(?:.*)$/);
  if(beforeEnglish)q=beforeEnglish[1];
  else {
   const suffix=/(?:って|とは|は|を|という(?:言葉|ことば|単語)(?:は|を)?)?\s*(?:(?:何|なん)(?:(?:て|って|と)\s*(?:言う|いう|言います|いいます|言えば|いえば|言ったら|いったら|言ったらいい|いったらいい|表現する|書く|かく|呼ぶ|よぶ)(?:んだっけ|んでしたっけ|んですか|の|ですか|だっけ|でしたっけ|ますか|かな|いい|いいの|いいですか|いいんだっけ|いんだっけ)?|だったっけな|だっけな|だったっけ|だっけ|でしたっけ|ですか|なの|かな)|どう(?:いう|言う|書く|表現すれば|言えばいい|言えば|いえば|言うんだっけ)(?:の|んだっけ|ですか|かな)?|どんな(?:単語|表現)(?:だっけ|ですか)?|教えて(?:ください)?|意味を教えて(?:ください)?)(?:[、,\s]*(?:教えて(?:ください)?|お願い(?:します)?))?$/;
   q=q.replace(suffix,'');
  }
 }
 q=q.replace(/(?:の)?(?:英語|英単語)(?:を)?(?:教えて(?:ください)?|知りたい)?$/,'')
  .replace(/[、,\s]+$/,'').replace(/(?:っていう(?:の|言葉|ことば|単語)|という(?:言葉|ことば|単語|職業)|のこと|って|とは)\s*$/,'').trim().replace(filler,'');
 if(/(?:英語|英単語|何て|なんて|だっけ|教えて)/.test(String(input))&&q.length>10){const tail=q.match(/(?:んだけど|けれど|けど|ですが|なので|、)\s*([^、。]{1,24})$/);if(tail)q=tail[1].trim();}
 // If a speech recognizer returns only conversational filler, don't perform a dictionary lookup.
 if(!q||/^(?:えー+|あー+|うー+|んー+|はい|そう|なるほど|ありがとう(?:ございます)?|わかりました|分かりました|お願いします|英語|英単語|なんだっけ|何だっけ|なんていう|何て言う)$/i.test(q))return '';
 return q.slice(0,64);
}
function extractQueries(input){
 const speech=String(input||'').normalize('NFKC').slice(0,500).replace(/(だっけ|だったっけ|でしたっけ|ですか|言うの|いうの|教えて)[、,]+(?=.+(?:英語|英単語|何|なん|教えて))/g,'$1。');
 // Keep compound expressions intact; split at clear sentence/question boundaries.
 const pieces=speech.split(/[。！？!?\n]+|(?:[、,]\s*(?=次は|あと|それから|じゃあ))/);
 return [...new Set(pieces.map(cleanQuery).filter(Boolean))].slice(0,6);
}
function lookup(input){
 const q=cleanQuery(input).toLowerCase();if(!q)return [];
 const hit=groups.find(g=>g.keys.some(k=>k.toLowerCase()===q));if(hit)return hit.items;
 const vocab=root.PicScribeNavigatorLanguage?.vocab||[];
 const exact=vocab.filter(v=>v.word.toLowerCase()===q||v.meaning===q);
 return exact.flatMap(v=>[{word:v.word,meaning:v.meaning},...v.synonyms.map(word=>({word,meaning:'関連語（意味・使い方を確認）'}))]).slice(0,12);
}
root.PicScribeAssist={findIssues,cleanQuery,extractQueries,lookup};
})(typeof window!=='undefined'?window:globalThis);
