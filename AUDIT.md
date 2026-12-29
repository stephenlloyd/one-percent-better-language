# Honesty and IP audit

Date: 28 December 2026
Scope: app screens, lesson data, bundled audio, books, store copy, and release notes for 1% Better Language 1.1.0.

## Result

The shipping app contains original lesson drills written for this product. The drills use common everyday phrase topics: greetings, introductions, cafés, food, directions, time, hotels, shopping, transport, family, home, weather, health, work, phone calls, clothes, money, airports, plans, and polite requests.

A search of the app source, lesson JSON, bundled audio catalogue, store copy, and release notes found:

- no Pimsleur lesson scripts
- no Pimsleur audio
- no use of the Pimsleur name or trademark
- no claim that this app matches a commercial course

Store and in-app copy may say that 1% Better is a calm daily companion for audio-course learners.

## Risky items found and rewritten

| Item | Risk | Action |
| --- | --- | --- |
| Previous spoken curriculum in `src/data/curriculum.json` and `src/data/curriculum-it-de.json` | Earlier lessons followed another course's dialogue order and wording | Replaced every spoken lesson with original everyday phrases. All 25 levels now have 30 original spoken lessons. |
| `src/data/phrases.json` and `src/data/lessons.json` | Leftover Lesson 1 script lines from the earlier prototype | Removed. The app loads only the current curriculum. |
| Bundled lesson MP3s and `src/audio/bundledText.json` | Recordings and text index belonged to the earlier lesson scripts | Removed the lesson recordings. The Sounds guide still ships short phonetic clips. Lesson playback uses the device voice. |
| `scripts/spoken.json` and the old curriculum builder | Source lists for the earlier recordings | Removed from the project. |
| Japanese Sounds title | Called the cards a Lesson 1 reading set | Retitled to Hiragana sounds. |
| Reader, cards, and settings copy | Referred to a verified external course | Rewritten to describe this app's own lessons. |
| Incomplete levels | A "Coming Soon" state made the course look unfinished | Incomplete levels are hidden. Every currently shipped level is complete, so all 25 levels remain visible. |

## Books

The reader uses public-domain books. Bridge lessons teach vocabulary from those books so a learner can read them. Book glosses that were blank, broken, or identical to the source word were repaired where a better gloss was available. German glosses were corrected in this pass: `dieselben` and the matching fairy-tale forms of `derselbe` now gloss as "the same", and a Metamorphosis sentence no longer carries a broken dash.

## What this audit does not claim

This audit covers the current app tree and the copy prepared for launch. It is not a trademark search of unrelated products, and it does not replace store review.
