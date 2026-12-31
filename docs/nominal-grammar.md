# Nominal grammar and real-word confusions
The shared local proofing engine now checks noun phrases in addition to spelling and verb morphology. A dictionary knows that `yield` is a real English word, but the sports context can suggest that the learner meant `yard` or `field`.

- 1,129 curated and inflected count-noun families, with singular/plural agreement after one, a/an, each/every, demonstratives, plural quantifiers, and one of + determiner.
- 73 location heads, 139 selected everyday objects and 53 occupations for constrained article checks. The rule avoids many institutional zero-article uses (at school, in hospital, at home, etc.), proper names, possessives and recognized compounds. A determiner proposal includes a/the alternatives when appropriate.
- Contextual real-word alternatives: sports + yard/field/yield, quiet/quite, dessert/desert, lose/loose, breath/breathe, advice/advise, hear/here, piece/peace, than/then, whether/weather. Word-choice alternatives are suggestions, not proof of intent.
- Checks apply to all live editor modes through the shared proof engine; no API calls, no student text storage beyond the existing local draft mechanism.

This remains a conservative ruleset, not unrestricted grammatical parsing or a contextual language model. It will miss some noun phrases and may propose changes in uncommon idioms. A suggested article or location is not a guarantee of the intended meaning; the writer chooses whether to apply it.
