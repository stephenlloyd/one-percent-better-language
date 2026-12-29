# 1% Better Language

A calm daily companion for audio-course learners. Practise European Portuguese, Castilian Spanish, Japanese, French, Italian, and German in short spoken lessons, then read public-domain books.

## Run

```bash
npm install
npx expo start --web
```

## Curriculum

The app ships 25 complete levels: Portuguese 1–2, Spanish, Japanese, and French 1–5, and Italian and German 1–4. Every visible level has 30 spoken lessons. A level that is not complete stays hidden.

Every new learner gets a card-free 30-day full-access month. After that, one lifetime unlock keeps every language, lesson, flashcard, and book open, with no subscription. Settings shows the days left, and the final week adds a quiet reminder.

The Books tab opens public-domain books for the active language. Each book shows how much of its vocabulary you already know, bridge lessons that prepare you to read, and a reader that underlines new words. Known words stay plain unless Show known is on.

Flashcards are available for every language from the Cards tab and the Learn screen. Each deck is built from the lesson phrases. Due for Review uses spaced repetition and stays capped at 20 cards. By Level & Lesson opens any lesson deck, including Lesson 1. Japanese phrase cards follow the Romaji, Kana + Romaji, and Kana setting, and the Kana flashcards stay on the same screen.

Japanese practice uses Hiragana, Katakana, and Romaji. A script toggle switches Romaji, Kana + Romaji, and Kana, and the default is Kana + Romaji. The Sounds tab includes the 4-Hour Kana Course for all 46 Hiragana and 46 Katakana, with shape stories, audio, flashcards, and a short quiz after each row.

## Audio

Phonetic clips for the Sounds guide are bundled. Lesson lines use the on-device voice for the matching language, with Female or Male and Normal or Slow speed. Cached clips play when they are already stored locally.

## Android

The standalone Android build embeds the JavaScript bundle, mascot images, sound clips, and the app icon.
