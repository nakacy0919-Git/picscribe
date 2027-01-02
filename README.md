# PicScribe — English Writing Studio

写真を観察し、例文の構造を理解し、Copy Writingで定着させ、自分の英語を書くためのブラウザ学習ツール。

## 学習内容

- **写真描写**：既存の35シーンをガイド付き練習に再利用。従来の写真描写チャレンジ・語彙ヒント・辞書・音読も維持。
- **英検Eメール**：3級（質問2つに回答、15–25語）4題、準2級（質問に回答、指定テーマに関する具体的な質問2つ、40–50語）2題。
- **英検英作文**：3級2題、準2級1題、2級1題。意見＋理由2つ。
- **5段落エッセイ**：2題。導入、本文3段落、結論。
- **47題**。英検練習問題はオリジナルであり、公式問題・公式採点ではありません。出題形式の出典は各問題に掲載。

全問題で「型を学ぶ → Copy Writing → 自分で書く（骨組みガイド／ヒントなし） → 振り返る」を利用可能。
語数・入力一致度・自己チェックは練習補助であり、自動文法添削や英検の合否判定ではない。

## Copeak integration

Copeak のユーザー所有リポジトリの commit `6209d63eb8aee4632d58cd33be9a47dec997209f` から、Beat Guide と CMU stress lexicon をバージョン固定で再利用。
`js/vendor/` と `js/vendor/licenses/CMUDICT.txt` を参照。リズム線はテキストに基づく参考表示で、実際の音響測定・発音採点ではない。
新規 Writing Studio の読み上げは端末内英語音声のみを選択する。音声が存在しない端末での読み上げは利用できない。
振り返り画面から英文をコピーし、[Copeak](https://copeak.pic-speak-story.com/) の学習テキストへ手動で貼り付け可能。英文・アカウント・進捗は自動同期しない。

## Privacy / Security

- Writing Studio で入力した英文はネットワークへ送信しない。既定はメモリ内、明示的に保存すると当該ブラウザの localStorage に残る。共有端末では問題ごとに消去するかブラウザのサイトデータを消去。
- 辞書APIは検索語のみ送信し、GET・最大64文字・最大10件に制限。キャッシュサイズを制限。未認証APIであるため公開運用の大量リクエスト対策はVercel側のレート制限/WAFを別途検討。
- 生徒の入力、辞書応答、音声認識テキスト、ヒント内容はDOMテキスト・安全な要素に変換し、HTML文字列の再解釈を回避。
- VercelにCSP・X-Frame-Options・Referrer-Policy・Permissions-Policy・nosniffを追加。埋め込みを禁止する設定のためLMS iframeに埋め込む必要がある場合は許可オリジンの設計が必要。
- 外部CDNとWebAssembly実行を必要とする手書きOCRは、安全な自己ホスティング方式の検証まで一時停止。旧写真チャレンジのマイク機能はブラウザ/OS音声認識サービスへ送信され得るため、開始前に明示。
- 削除した `app.js` は index.html で使用していなかった旧重複実装。
- 自動本番デプロイ無効の設定を維持。

## テスト

Node.js 22+、Playwright、Chromium が必要。Playwright をインストールし `npx playwright install chromium` を実行した上で：

```sh
node tests/run-tests.cjs
# 独自の Chromium 実行ファイルを使う場合:
CHROMIUM_PATH=/path/to/chromium node tests/run-tests.cjs
```

全教材の語数・構造、Beat Guide、辞書APIの入力制限、デスクトップと390pxモバイルでの学習操作、保存・削除、既存写真チャレンジ・辞書・レビュー、テキスト型XSS回帰テスト。
実機iOS/Safari、マイク、音声出力、OCRの自己ホスティング方式と認識実動作、負荷・第三者侵入試験は別途確認すること。

## Third-party notices

- Existing JMdict-derived dictionary data is retained; see existing data provenance.
- Canvas Confetti 1.6.0 is vendored with its ISC license (`js/vendor/licenses/canvas-confetti.txt`).
- CMU pronunciation data license is included under `js/vendor/licenses/CMUDICT.txt`.

### Writing Navigator
The free-writing track uses a local, original English expression bank in `js/navigator/`.
- `topics.js`: 26 topics, 222 idea entries, 1,332 actual levelled sentence examples (222 for digital/print books). A1–C1 suggestions are approximate learning levels, not certified CEFR assessments.
- `language.js`: 100 functional sentence frames, 57 rephrasing groups (354 alternatives), 114 vocabulary entries (534 synonym/antonym links), and 102 usage suggestions.
- `coach.js`: optional local lookup by selected text, topic, level, keyword, or draft phrase match. A partially selected draft is only replaced when it exactly matches the source expression; otherwise the candidate is inserted at the caret. Suggestions are examples, not automatic grammar grading or context-aware AI. Custom topics may use a related predefined theme and general expression bank.
- Student text is not sent to an external language model or server by the Navigator. Existing local-save and Copeak rhythm review remain available.

Run `CHROMIUM_PATH=/path/to/chromium node tests/run-tests.cjs` with Playwright and a Chromium binary. The tests verify lesson and Navigator data, local search, safe text handling, writing, persistence, audio rhythm visualization, and mobile overflow.

### Writing Journey UI
The photo-led home uses the original local image assets and four active tracks. Daily Quest rotates through existing writing lessons according to the device's local date. Storytelling introduces adventure prompts and supports experience/future-goal writing. Explicit completion records only lesson ID, date and word count in localStorage, one entry per lesson/day (up to the latest 500 records), not the student's text. Badges and counts are motivational, never language proficiency scores; records can be removed from My Writing Journey.

### Editorial illustration system
The approved PicScribe concept is implemented with five locally hosted, original generated WebP illustrations in `images/brand/`: the main writing-studio hero, Picture Adventure, Academic & Exam, Storytelling, and Free Writing Studio. Four card illustrations are independent crops from a coordinated generated sheet. Total encoded artwork is approximately 512 KiB. The original logo, 35 scene images, lesson prompts and overlays are retained; branding artwork never replaces a photo-description task. The home page offers five real Writing Navigator shortcuts; each opens its relevant tool in the Custom Topic editor. The home audio shortcut opens writing first; rhythm review and manual Copeak handoff follow after the learner writes. The mobile navigation links to home, photos and locally recorded work. The milestone progress reflects actual local completion data.

### Live Writing Navigator
The writing-first workspace places the custom title above the lined notebook and removes the decorative left rail from navigator writing. The contextual panel starts in **Live** mode with optional immediate feedback on each input event and caret change, plus a compact quick-suggestion strip beside the notebook on mobile and desktop.

`js/navigator/live.js` is a deterministic browser-side predictor, using the existing 26-topic expression bank, discourse-stage profiles, clause-prefix matching, and a set of occupation-specific goal/reason/plan patterns. It prioritizes the learner's title and already-typed goal, uses optional candidate insertion rather than overwriting a draft, and never sends student text to a server. It is not a general-purpose LLM or a certified grammar assessment; unknown topics use general writing scaffolds. Related career examples are choices, not assertions about the writer. The manual idea, phrase, rephrasing, vocabulary and natural-English search tools remain available. Frame lookup no longer displays unrelated fixed example sentences. The LIVE switch suppresses automatic suggestion display. The notebook preserves local-save behavior, word count and Copeak review/hand-off.

Tests include title changes while focused, the reported My Future Dream scenario, partial word completion, cursor/selection safety, topic-specific reason and plan hints, device-size layouts, opt-out, unsafe input, and the previous learning flows.

### Live writing help and Japanese word search
- The notebook shows explicit spelling and common grammar-pattern suggestions just above the lines. Changes require a learner's click and are applied only if the exact draft snapshot still matches. The checker is a limited local rule set, not general-purpose grammar assessment.
- Live suggestions stay near the notebook and in the right panel even when a manual navigator tool is selected. Up to 12 compatible continuation choices are available when the local phrase bank supports them.
- The Japanese/English word search uses contextual vocabulary groups first; an explicitly submitted lookup can use the same-origin JMdict endpoint, which ranks exact matches and provides related dictionary glosses. The student's draft is not sent to the dictionary.
- Optional Japanese speech search uses the browser's SpeechRecognition implementation. It requires consent and microphone access and can be processed by the browser's speech service. Typed search stays available when speech recognition is unsupported or unavailable.

### Readable, adjustable writing workspace and continuous speech lookup
- Writing Studio uses self-hosted BIZ UDPGothic (Latin plus a Japanese UI subset) under the SIL Open Font License, with system UD/Japanese fonts as fallback for other glyphs. Font assets and license are in `fonts/`. No third-party font request is required.
- At desktop widths the workspace fills the browser, and the notebook/navigator separator supports dragging, arrow keys, Home/End, and double-click to reset. Only the validated width ratio is stored locally. Narrow screens use a stacked layout.
- Vocabulary search occupies the right pane while results are open. Candidate words, meanings, example phrases, and insertion buttons have larger, readable typography. Recently requested terms can be recalled during the session.
- The microphone is explicitly toggled on/off; continuous Japanese recognition processes finalized utterances, extracts common conversational query frames, retains recent terms, and resumes after normal browser recognition endings. It stops on a hidden tab, leaving the studio, permission/service errors, or repeated rapid endings. Browser/device support varies, and real speech recognition may use a browser-provided remote service.

## Local Writing Review

Free Writing and Navigator writing now use `js/navigator/review.js` in addition to the previous spelling checker and a curated safe subset of the natural-expression bank. It evaluates recurring learner constructions (subject–verb agreement, inflected verbs, modals, causatives, verb complements, countability, articles, collocations, word order and redundancy). A conservative whole-draft pass can suggest checking repeated sentences, contradictory first-person claims, unsupported opinions and sentence structure; it does not score the student's ideas or infer arbitrary meaning.

- Live review operates on completed words; **文章を確認** also checks the last word, even when LIVE is off.
- The review panel distinguishes grammar, usage, spelling, clarity and optional content/structure advice. The original span can be selected, and a correction is applied only by the learner, only to the unchanged exact span, subject to the editor's length limit.
- Overlapping fixes are resolved in favor of the more specific phrase. Every edit triggers a fresh check. Zero local matches is not a guarantee of correctness.
- No draft text leaves the browser. There is no paid API, external model, or automatic deployment. This is a deterministic local assistant, not a comprehensive semantic language model or Grammarly-equivalent system.

Regression checks: `node tests/review-tests.cjs`, followed by the existing `node tests/run-tests.cjs` browser suite in an environment with Chromium. The reported sentence “I think a dream always makes people forward to the path.” is covered along with valid/unfinished controls.
