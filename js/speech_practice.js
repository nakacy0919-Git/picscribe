/**
 * speech_practice.js
 * 音読練習、音声認識(Web Speech API)、学習記録、SLAフィードバック（全モード共通）
 */

document.addEventListener("DOMContentLoaded", () => {
    const finishModal = document.getElementById('finish-modal');
    const closeFinishModalBtn = document.getElementById('close-finish-modal-btn');
    const cefrTabs = document.querySelectorAll('.cefr-tab');
    const cefrContentArea = document.getElementById('cefr-content-area');
    const blankReadingSwitch = document.getElementById('blank-reading-switch');
    const speechPracticeBtn = document.getElementById('speech-practice-btn');

    const stateSelection = document.getElementById('modal-state-selection');
    const statePractice = document.getElementById('modal-state-practice');
    const backToSelectionBtn = document.getElementById('back-to-selection-btn');
    const practiceTargetText = document.getElementById('practice-target-text');
    const liveTranscription = document.getElementById('live-transcription');
    const finishReadingBtn = document.getElementById('finish-reading-btn');
    const retryReadingBtn = document.getElementById('retry-reading-btn');
    const speechResultArea = document.getElementById('speech-result-area');

    // 他ファイルからの参照用
    const userInput = document.getElementById('user-input');
    const submitBtn = document.getElementById('submit-btn');
    const targetImage = document.getElementById('target-image');

    let currentCefrLevel = 'A1';
    let currentTargetSentences = [];
    let finalTranscript = '';
    let recording=false, failed=false;

    // Web Speech API の初期化
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition = null;
    if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.lang = 'en-US';
        recognition.interimResults = true;
        recognition.continuous = true;
    }

    // Finish & Check ボタンを押した時のモーダル起動
    if (submitBtn) {
        submitBtn.addEventListener('click', () => {
            userInput.contentEditable = "false";
            submitBtn.disabled = true;

            document.getElementById('modal-user-answer').innerText = userInput.innerText || "(No answer)";
            document.getElementById('modal-review-image').src = targetImage.src;

            resetToSelectionState();
            renderCefrContent('A1');
            finishModal.classList.remove('hidden');
        });
    }

    if (closeFinishModalBtn) {
        closeFinishModalBtn.addEventListener('click', () => {
            finishModal.classList.add('hidden');
            stopRecording();
            userInput.contentEditable = "plaintext-only";
            submitBtn.disabled = false;
        });
    }

    if (backToSelectionBtn) {
        backToSelectionBtn.addEventListener('click', () => {
            stopRecording();
            resetToSelectionState();
        });
    }

    function resetToSelectionState() {
        stateSelection.classList.remove('hidden');
        statePractice.classList.add('hidden');
        document.getElementById('modal-main-title').innerText = "Review & Practice";
        document.getElementById('modal-sub-title').innerText = "CEFRレベル別のモデル解答から、音読練習したい英文を選択してください。";
        document.getElementById('modal-your-answer-box').style.display = "block";
        speechResultArea.classList.add('hidden');
    }

    cefrTabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            cefrTabs.forEach(t => t.classList.remove('active'));
            e.target.classList.add('active');
            currentCefrLevel = e.target.getAttribute('data-level');
            blankReadingSwitch.checked = false;
            renderCefrContent(currentCefrLevel);
        });
    });

    // ★修正：cafeData固定ではなく、現在選択されているシーンのデータを使用する
    function appendPracticeText(container,text,isBlank) {
        for(const token of String(text).split(/([a-zA-Z]{5,})/g)){
            if(isBlank&&/^[a-zA-Z]{5,}$/.test(token)&&Math.random()>.4){
                const blank=document.createElement('span');blank.className='blanked-word';container.append(blank);
            }else container.append(document.createTextNode(token));
        }
    }
    function renderCefrContent(level){
        cefrContentArea.replaceChildren();
        const answers=window.currentSceneData?.cefr_model_answers?.[level]||[];
        answers.forEach(answer=>{
            const label=document.createElement('label');label.className='cefr-sentence-item';
            const cb=document.createElement('input');cb.type='checkbox';cb.className='sentence-checkbox';cb.value=String(answer.en);
            const content=document.createElement('div'),head=document.createElement('strong'),english=document.createElement('span'),ja=document.createElement('span');
            head.textContent='['+level+'] ';english.style.fontSize='1.1em';ja.style.fontSize='.85em';ja.textContent=answer.ja;
            appendPracticeText(english,answer.en,blankReadingSwitch.checked);
            content.append(head,english,document.createElement('br'),ja);label.append(cb,content);cefrContentArea.append(label);
        });
    }

    if (blankReadingSwitch) {
        blankReadingSwitch.addEventListener('change', () => {
            renderCefrContent(currentCefrLevel);
        });
    }

    function beginPractice(sentences,blank=false){
        if(!recognition){alert('このブラウザは音声認識に対応していません。');return;}
        if(!sentences.length){alert('音読する英文を選択してください。');return;}
        if(!confirm('ブラウザの音声認識サービスに音声が送信される場合があります。マイクを使って音読練習を開始しますか？'))return;
        currentTargetSentences=sentences.map(s=>String(s).slice(0,12000));
        practiceTargetText.replaceChildren();
        currentTargetSentences.forEach(s=>{const p=document.createElement('p');appendPracticeText(p,s,blank);practiceTargetText.append(p);});
        stateSelection.classList.add('hidden');statePractice.classList.remove('hidden');
        document.getElementById('modal-your-answer-box').style.display='none';
        document.getElementById('modal-main-title').textContent='Reading Practice';
        document.getElementById('modal-sub-title').textContent='表示された英文を音読しましょう。認識語の一致度は目安で、発音や理解の採点ではありません。';
        startRecording();
    }
    speechPracticeBtn?.addEventListener('click',()=>beginPractice([...cefrContentArea.querySelectorAll('.sentence-checkbox:checked')].map(cb=>cb.value),blankReadingSwitch.checked));
    document.getElementById('practice-my-answer-btn')?.addEventListener('click',()=>{
        const answer=document.getElementById('modal-user-answer').textContent.trim();
        if(answer)beginPractice([answer]);
    });

    if (retryReadingBtn) {
        retryReadingBtn.addEventListener('click', () => {
            startRecording();
        });
    }

    function startRecording() {
        if(recording)return;
        finalTranscript = '';failed=false;recording=true;
        liveTranscription.innerHTML = '<span style="color:#999;">Waiting for your voice... (話し始めてください)</span>';
        speechResultArea.classList.add('hidden');
        finishReadingBtn.classList.remove('hidden');
        retryReadingBtn.classList.add('hidden');

        try { recognition.start(); } catch(e) { recording=false;failed=true;liveTranscription.textContent="マイクを開始できませんでした。";finishReadingBtn.classList.add("hidden");retryReadingBtn.classList.remove("hidden"); }
    }

    function stopRecording(){
        recording=false;try{recognition?.abort();}catch(_){}
    }
    window.addEventListener('pagehide',stopRecording);
    document.getElementById('back-to-home-btn')?.addEventListener('click',stopRecording);

    // Token edit distance: substitution/insertion/deletion; repeat words cannot inflate accuracy.
    function wordMatch(target,spoken){
        const tokenize=s=>(s.toLowerCase().match(/[a-z0-9]+(?:['’][a-z]+)*/g)||[]).slice(0,600);
        const a=tokenize(target),b=tokenize(spoken);if(!a.length)return 0;
        let prev=Array.from({length:b.length+1},(_,i)=>i);
        for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(prev[j]+1,next[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=next;}
        return Math.max(0,Math.min(100,Math.round(100*(1-prev[b.length]/a.length))));
    }
    // 認識テキストとの一致度。音響的な正確さではない。
    function processSpeechResult() {
        recording=false;
        finishReadingBtn.classList.add('hidden');
        retryReadingBtn.classList.remove('hidden');
        const fullText=finalTranscript.trim();
        if(!fullText || failed){liveTranscription.textContent='認識結果がありません。もう一度試してください。';return;}
        const accuracy=wordMatch(currentTargetSentences.join(' '), fullText);
        let displayAcc = accuracy % 1 === 0 ? accuracy : accuracy.toFixed(1);
        document.getElementById('accuracy-number-value').innerText = displayAcc;

        const playCount = saveReadingRecord(accuracy);
        updateReadingRecordUI(playCount, accuracy);
        updateSLAAdvice(accuracy);

        const offset = 125.6 - (125.6 * (accuracy / 100));
        const gaugeFill = document.getElementById('modal-gauge-fill');
        if (gaugeFill) {
            gaugeFill.style.strokeDashoffset = offset;
            if (accuracy >= 80) gaugeFill.style.stroke = "#f59e0b";
            else if (accuracy >= 50) gaugeFill.style.stroke = "#fbbf24";
            else gaugeFill.style.stroke = "#ef4444";
        }

        speechResultArea.classList.remove('hidden');
        triggerCelebration(accuracy);
    }

    function saveReadingRecord(accuracy) {
        let stats={count:0,history:[]};
        try{const old=JSON.parse(localStorage.getItem('picscribe_reading_stats')||'null');if(old&&Number.isSafeInteger(old.count)&&old.count>=0&&Array.isArray(old.history))stats=old;}catch(_){}
        stats.count=Math.min(stats.count+1,Number.MAX_SAFE_INTEGER);
        stats.history=stats.history.slice(-99);stats.history.push({score:accuracy,date:new Date().toISOString()});
        try{localStorage.setItem('picscribe_reading_stats',JSON.stringify(stats));}catch(_){}
        return stats.count;
    }

    function updateReadingRecordUI(count, accuracy) {
        document.getElementById('reading-count-badge').textContent='音読トレーニング '+count+'回目';
        document.getElementById('reading-dynamic-comment').textContent='聞き取られた語とモデル英文を比較しています。';
    }
    function updateSLAAdvice(accuracy){
        const advice=document.getElementById('sla-advice-text');
        if(advice)advice.textContent=accuracy>=90?'多くの語が順序も含めて一致しました。次は意味のまとまりを意識して音読しましょう。':'一致しなかった語を確認し、短いまとまりごとに音読してみましょう。認識の誤りが出ることもあります。';
    }

    function triggerCelebration(accuracy) {
        if (typeof confetti === 'undefined' || typeof confetti.create !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const fire=confetti.create(null,{resize:true,useWorker:false,disableForReducedMotion:true});
        if (accuracy === 100) {
            var duration = 3 * 1000;
            var animationEnd = Date.now() + duration;
            var defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 10005 };
            function randomInRange(min, max) { return Math.random() * (max - min) + min; }
            var interval = setInterval(function() {
                var timeLeft = animationEnd - Date.now();
                if (timeLeft <= 0) return clearInterval(interval);
                var particleCount = 50 * (timeLeft / duration);
                fire(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
                fire(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
            }, 250);
        } else if (accuracy >= 90) {
            fire({ particleCount: 150, spread: 100, origin: { y: 0.6 }, zIndex: 10005, colors: ['#3b82f6', '#10b981', '#f59e0b', '#ffffff'] });
        } else if (accuracy >= 80) {
            fire({ particleCount: 60, spread: 70, origin: { y: 0.6 }, zIndex: 10005 });
        }
    }

    if (recognition) {
        recognition.onresult = event => {
            if(!recording)return;
            let interm='';
            for(let i=event.resultIndex;i<event.results.length;i++){
                const text=String(event.results[i][0].transcript||'');
                if(event.results[i].isFinal)finalTranscript=(finalTranscript+' '+text).slice(0,12000);
                else interm+=text;
            }
            const span=document.createElement('span');span.style.color='#777';span.textContent=interm;
            liveTranscription.replaceChildren(document.createTextNode(finalTranscript+' '),span);
        };
        recognition.onend = () => {if(recording)processSpeechResult();};
        recognition.onerror=event=>{
            if(!recording)return;failed=true;recording=false;
            liveTranscription.textContent='音声認識エラー: '+String(event.error);
            finishReadingBtn.classList.add('hidden');retryReadingBtn.classList.remove('hidden');
        };
    }
    if (finishReadingBtn) {
        finishReadingBtn.addEventListener('click', () => {if(recording)try{recognition.stop();}catch(_){processSpeechResult();}});
    }
});
