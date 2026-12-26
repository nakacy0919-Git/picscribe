/* Original practice materials. The questions are not official EIKEN questions. */
(function(root) {
  'use strict';
  const part=(label, hint, frame, model, ja)=>({label,hint,frame,model,ja});
  const email=(id,title,context,q1,q2,a,b)=>({
    id,group:'email',title,level:'英検3級 · Eメール',min:15,max:25,
    prompt:context,questions:[q1,q2],format:'返信本文だけを15〜25語で書こう。挨拶・結びは記入済みと考えます。',
    parts:[part('Answer 1','最初の質問に主語＋動詞を使って答え、具体的な情報を足そう。',a[0],a[1],a[2]),part('Answer 2','次の質問にも直接答えよう。必要なら短い補足を加えます。',b[0],b[1],b[2])],
    review:['1つ目の質問に具体的に答えた','2つ目の質問に具体的に答えた','時制と主語・動詞を確認した'],source:'https://www.eiken.or.jp/eiken/exam/languages/pdf/eng/3q.pdf'
  });
  const opinion=(id,title,prompt,parts,min,max,level,source)=>({
    id,group:'opinion',title,level,min,max,prompt,format:'自分の意見を明確にして、異なる理由を2つ書こう。理由は意見とつながるように。',
    parts,review:['質問に対する意見を明示した','異なる理由を2つ説明した','理由が意見を支えている','文の時制・語順・スペルを確認した'],source
  });
  const photo=(id,title,asset,parts)=>({id,group:'photo',title,level:'写真描写 · Step by step',image:asset,min:20,max:60,prompt:'Look at the picture. Describe what you can see.',format:'誰・何をしているか → 場所・周りの物 → 詳細や雰囲気。見える事実と想像を分けよう。目安は練習用です。',parts,review:['誰が何をしているか書いた','場所や背景を書いた','写真に合う詳細を加えた','想像には seems などを用いた']});
  const essay=(id,title,prompt,parts)=>({id,group:'essay',title,level:'5-paragraph essay · 構成練習',min:100,max:180,prompt,format:'5段落の骨組みを作ろう。各本文段落は1つの主張と説明・例で構成します。英検の指定形式ではありません。',parts,review:['導入に主張がある','本文3段落の論点が異なる','各論点を理由や例で支えた','結論が導入の主張と対応している']});
  const lessons=[
    photo('photo-cafe','At a café','images/cafe_woman.webp',[
      part('Main action','誰が、何をしている？','A woman is ...','A woman is sitting by a window and holding a cup.','女性が窓辺に座り、カップを持っています。'),
      part('Setting','どこ？ 周りに何がある？','There is / There are ...','There are some flowers and a notebook on the table.','テーブルに花とノートがあります。'),
      part('Details','光や雰囲気は？','The café seems ...','The café seems quiet and comfortable.','カフェは静かで居心地がよさそうです。')]),
    photo('photo-library','In the library','images/library_boy.webp',[
      part('Main action','人物の動作を現在進行形に。','A boy is ...','A boy is reading a book at a wooden desk.','少年が木製の机で本を読んでいます。'),
      part('Setting','見える物を複数挙げよう。','There are ...','There are books and an open notebook on the desk.','机の上に本と開いたノートがあります。'),
      part('Details','部屋の雰囲気を表現。','It looks ...','It looks like a quiet place to study.','勉強に適した静かな場所に見えます。')]),
    photo('photo-morning','A morning routine','images/003.webp',[
      part('Main action','女の子が何をしている？','A girl is ...','A girl is opening the curtains in her bedroom.','女の子が寝室のカーテンを開けています。'),
      part('Setting','部屋の中の物を説明。','There is ...','There is a bed, and there are some things on the desk.','ベッドがあり、机の上にいくつか物があります。'),
      part('Details','時間や光について、断定しすぎない。','It seems ...','It seems to be a bright morning.','明るい朝のようです。')]),
    ...(root.PicScribePhotoLessons||[]),
    email('email-sports','After-school sports','I heard you joined a sports club at school. I want to hear about it.','What sport do you play?','How often do you practice?',['I play ...','I play basketball with my classmates after school.','放課後にクラスメートとバスケットボールをします。'],['I practice ... times a week.','I practice three times a week, usually on Monday, Wednesday, and Friday.','週3回、たいてい月・水・金に練習します。']),
    email('email-library','A new library','I heard there is a new library near your house.','When do you go there?','What kinds of books do you read there?',['I go there ...','I go there on Sunday afternoons with my sister.','日曜日の午後に姉（妹）と行きます。'],['I like reading ...','I usually read adventure books because they are exciting.','冒険の本はわくわくするのでよく読みます。']),
    email('email-festival','School festival','Your school festival sounds interesting. Tell me more about it.','What did your class do?','Did you enjoy the festival?',['My class ...','My class made a small café and sold cakes.','クラスで小さなカフェを作りケーキを売りました。'],['Yes, I did. / No, I didn’t.','Yes, I did. I had a great time with my friends.','はい。友達と楽しい時間を過ごしました。']),
    email('email-pet','A new pet','I heard your family has a new pet.','What kind of pet do you have?','Who takes care of it?',['We have ...','We have a little dog named Coco at home.','家ではココという小さな犬を飼っています。'],['My ... takes care of ...','My brother and I take care of her every day.','兄（弟）と私が毎日世話をしています。']),
    {
      id:'email-pre2-museum',group:'email',title:'A new science museum',level:'英検準2級 · Eメール',min:40,max:50,
      prompt:'A science museum opened near my home last month. I visited it with my brother and really enjoyed the exhibits.',
      focus:'a science museum',questions:['Do you think science museums are useful for students?'],
      format:'40〜50語で返信しよう。質問に答え、下線で示されたテーマについて具体的な質問を2つ作ろう。',
      parts:[part('Reply','相手の話題に触れ、質問に自分の考えと理由で答えよう。','I think ... because ...','I think science museums are useful for students because they can enjoy learning about science in an interesting way.','科学博物館は生徒に役立つと思います。楽しく科学を学べるからです。'),
        part('Question 1','博物館の特徴を具体的に尋ねよう。','What kind of ...?','What kind of exhibits can people see at the new museum?','新しい博物館ではどんな展示を見られますか。'),
        part('Question 2','もう一つ別の特徴について尋ねよう。','Can visitors ...?','Can visitors take part in any science experiments there? I would love to try one.','来館者は科学実験に参加できるのですか。ぜひやってみたいです。')],
      review:['相手の質問にわかりやすく答えた','下線のテーマについて具体的な質問を2つ書いた','2つの質問が異なる内容になっている','疑問文の語順と語数を確認した'],source:'https://www.eiken.or.jp/eiken/exam/pdf/p2q.pdf'
    },
    {
      id:'email-pre2-garden',group:'email',title:'A community garden',level:'英検準2級 · Eメール',min:40,max:50,
      prompt:'Our town started a community garden this spring. A lot of people are growing vegetables there together.',
      focus:'a community garden',questions:['Would you like to join a project like this?'],
      format:'40〜50語で返信しよう。質問に答え、下線で示されたテーマについて具体的な質問を2つ作ろう。',
      parts:[part('Reply','参加したいかどうかと理由を伝えよう。','I would like to ...','Yes, I would like to join a project like this because I want to learn how to grow my own vegetables.','はい、自分で野菜を育てる方法を学びたいので参加したいです。'),
        part('Question 1','参加条件や活動について尋ねよう。','How often ...?','How often do the people in your community garden meet to work together?','地域の菜園の人たちはどれくらいの頻度で集まって活動しますか。'),
        part('Question 2','別の具体的な特徴を尋ねよう。','What kinds of ...?','What kinds of vegetables are they growing this year?','今年はどんな種類の野菜を育てていますか。')],
      review:['相手の質問に答えた','下線のテーマについて具体的な質問を2つ書いた','疑問文の語順を確認した'],source:'https://www.eiken.or.jp/eiken/exam/pdf/p2q.pdf'
    },
    opinion('opinion-books','Reading books','Do you like reading books?',[
      part('Opinion','質問に直接答える。','Yes, I do. / No, I don’t.','Yes, I do. I like reading books.','はい、本を読むのが好きです。'),
      part('Reason 1','理由を一つ書こう。','First, ...','First, books help me learn about the world.','まず、本は世界を知る助けになります。'),
      part('Reason 2','別の理由を書こう。','Second, ...','Second, reading stories is a good way to relax after school.','次に、物語を読むことは放課後にリラックスする良い方法です。')
    ],25,35,'英検3級 · 英作文','https://www.eiken.or.jp/eiken/exam/languages/pdf/eng/3q.pdf'),
    opinion('opinion-lunch','School lunch','Which do you like better, eating lunch at school or at home?',[
      part('Opinion','どちらが好きか答える。','I like ... better.','I like eating lunch at school better.','学校で昼食を食べる方が好きです。'),
      part('Reason 1','誰と何ができる？','First, ...','First, I can talk with my friends during lunch.','まず、昼食中に友達と話せます。'),
      part('Reason 2','もう一つの理由は？','Second, ...','Second, I can try many different kinds of food.','次に、様々な種類の食べ物を試せます。')
    ],25,35,'英検3級 · 英作文','https://www.eiken.or.jp/eiken/exam/languages/pdf/eng/3q.pdf'),
    opinion('opinion-clubs','After-school clubs','Do you think students should join school clubs?',[
      part('Opinion','賛成か反対か明確に。','I think that ...','I think students should join school clubs. I have two reasons.','生徒は部活動に参加するべきだと思います。理由は二つあります。'),
      part('Reason 1','社会性について理由を説明。','First, ...','First, students can make friends with people who have the same interests.','まず、同じ興味を持つ人と友達になれます。'),
      part('Reason 2','新しい経験について説明。','Second, ...','Second, they can learn useful skills. For example, sports clubs teach students how to work together.','次に、役立つ技能を学べます。例えば運動部は協力する方法を教えます。'),
      part('Conclusion','短く意見をまとめる。','For these reasons, ...','For these reasons, I believe joining a club is a good experience.','以上から、部活動は良い経験だと思います。')
    ],50,60,'英検準2級 · 英作文','https://www.eiken.or.jp/eiken/schedule/pdf/p2q-hon.pdf'),
    opinion('opinion-tech','Digital textbooks','Do you think schools should use more digital textbooks?\nPOINTS: convenience, cost, health',[
      part('Introduction','意見と理由の数を示す。','I believe that ...','I believe that schools should use more digital textbooks. There are two main reasons for my opinion.','学校はデジタル教科書をもっと利用すべきだと思います。理由は二つです。'),
      part('Reason 1','理由と例をつなげよう。','First, ... For example, ...','First, digital textbooks are convenient. Students can carry many books on one device instead of carrying heavy bags. They can also find information quickly by using a search function.','第一に便利です。重いかばんの代わりに一台で多くの本を持ち運べ、検索で素早く情報を探せます。'),
      part('Reason 2','異なる観点で理由を説明。','Second, ...','Second, digital materials can be updated easily. When information changes, schools can provide students with new content without replacing every printed book.','第二に教材を更新しやすく、情報が変わっても印刷本を全て買い替えず新しい内容を提供できます。'),
      part('Conclusion','理由をまとめて主張に戻る。','In conclusion, ...','In conclusion, I think digital textbooks can make learning easier and more flexible for students.','結論として、より簡単で柔軟な学習を可能にすると思います。')
    ],80,100,'英検2級 · 英作文','https://www.eiken.or.jp/eiken/exam/pdf/2q.pdf'),
    essay('essay-community','Helping our community','How can young people help their local community?',[
      part('Introduction','話題を導入し、3つの提案を示す。','Young people can ...','Young people can make their community a better place. They can help in three important ways: protecting the environment, supporting neighbors, and sharing ideas.','若者は環境保護、近所の人を支えること、アイデア共有の3つで地域を良くできます。'),
      part('Body 1','最初の主張・理由・例。','First, ... For example, ...','First, young people can protect the environment. For example, they can join local cleanups and reduce waste at school. These small actions improve public spaces.','まず、地域の清掃やごみ削減で環境を守れます。'),
      part('Body 2','2つ目の論点と例。','Second, ...','Second, they can support neighbors. They might help older people carry shopping bags or teach them how to use a smartphone.','次に近所の人を助け、買い物袋を運んだりスマホを教えたりできます。'),
      part('Body 3','3つ目の論点を説明。','Finally, ...','Finally, young people can share their ideas with local leaders. Their experiences can help adults understand what students need.','最後に地域のリーダーへ意見を伝え、生徒のニーズを理解してもらえます。'),
      part('Conclusion','導入と同じ方向でまとめる。','In conclusion, ...','In conclusion, young people can improve their communities through practical action, kindness, and communication. Everyone can start with one small step.','行動、親切、対話で地域を良くできます。小さな一歩から始められます。')
    ]),
    essay('essay-language','Learning languages','Why is learning another language valuable?',[
      part('Introduction','テーマへの主張と論点3つ。','Learning another language ...','Learning another language offers many benefits. It helps us communicate, understand other cultures, and find new opportunities.','外国語は交流、異文化理解、新しい機会に役立ちます。'),
      part('Body 1','交流について理由と例。','First, ...','First, another language helps us communicate with more people. For example, we can make friends during international exchanges and learn about their everyday lives.','交流で友人を作り日常を知ることができます。'),
      part('Body 2','異文化理解について説明。','Second, ...','Second, language learning helps us understand different cultures. Words, stories, and traditions show us that people may see the same situation in different ways.','言葉や物語、伝統を通じて物事の見方の違いを理解できます。'),
      part('Body 3','将来の可能性について。','Finally, ...','Finally, knowing another language can create new opportunities. Students may be able to study abroad, read more books, or work with people from different countries.','留学や読書、様々な国の人との仕事につながります。'),
      part('Conclusion','3つの観点を簡潔にまとめる。','For these reasons, ...','For these reasons, learning another language is a valuable experience. It helps us connect with others and opens new doors for the future.','つながりを生み、未来の可能性を広げる価値ある経験です。')
    ])
  ];
  root.PicScribeLessons=lessons;
})(globalThis);
