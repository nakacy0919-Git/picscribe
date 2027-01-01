# Writing Navigator: incremental proofing architecture

## v1 (2026-12-31)
- Shared engine used by Picture Adventure and Writing Navigator (free writing / existing writing routes). Runs locally, no external grammar API, no new server/database costs, no student text retained by the checker.
- Picture workspace: photo and focus hints together, largest column for editor, dedicated local proofreading panel; tablet two-column / phone stacked; preserves original scene data, coverage, dictionary, review and speech flow.
- Authored seed data: 117 verb-form records, 212 phrase patterns (grammar, collocations, optional style), 132 additional spelling pairs. Legacy spelling/lookup and topic data remain. These are rules and entries, not a count of independently validated language samples; inflection families support many more combinations.
- Rule output: id, start/end (UTF-16), original, replacement, category, level, confidence, Japanese explanation. Advisory candidates require explicit learner approval; don't silently change drafts. Style tips are not errors.
- Explicit check includes a completed final word; live mode suppresses unfinished last tokens. Editor snapshots guard against stale replacements. Photo view supports filter, ignore, undo and LIVE toggle.
- Proof loops are bounded to 12,000 characters and results capped. Phrase index uses first token, sorted by specificity; no external dependency.
- Test: `node tests/proof-tests.cjs`; 737 positive/negative regression checks; browser integration tests are in run-tests.cjs. Tests use authored synthetic examples, not learner data.

## Data and scaling
Add entries to `js/navigator/proof-data.js` using stable group+ID, CEFR teaching level, wrong phrase, candidate, category, Japanese explanation. Review new records for ambiguity, inflected context, punctuation, capitalization, dialects, and proper names; add both positive and negative cases. Do not confuse language-learning level with an individual's CEFR assessment. Do not count generated permutations as independently reviewed sentences.

Next:
1. Split large versioned rule packs by CEFR/category; keep core rules local and lazy-load only relevant licensed packs. Record provenance and license for any external corpus; validate a manifest, schema, version and duplicate IDs. Teacher-authored examples belong in a separate educational corpus with normal licensing.
2. Expand context with sentence/token/POS tagging, morphology, phrase dictionary and non-destructive style alternatives. Measure precision and recall on independently reviewed valid/error examples before promoting new rules. Add a web worker/index only when profiling indicates need; use idle/debounce for live analysis.
3. Distinguish spelling, grammar, naturalness, clarity, coherence, register and learner support. Never represent suggestions or coverage as a definitive writing grade. Support British and American variants.
4. Optionally add opt-in context-aware analysis after consent and school privacy review; don't transmit whole drafts for every keystroke. Default to local correction, keep API costs capped, provide graceful offline fallback.
5. Collect only consented, anonymized error patterns, not raw student drafts, for improvements; teacher review before adding a rule; no student text in git.
