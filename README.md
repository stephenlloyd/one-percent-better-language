# 1% Better Language

A Duolingo-style practice app for European Portuguese, Castilian Spanish, Japanese, French, Italian, and German.

## Run

```bash
npm install
npx expo start --web
```

## Curriculum

The app loads 25 verified levels: Portuguese 1–2, Spanish, Japanese, and French 1–5, and Italian and German 1–4. Lessons with spoken lines run a full drill. Lessons with reading lines only are marked Reading & Listening. Lessons with no verified lines yet are marked Coming Soon.

Every new learner gets a card-free 30-day full-access month. After that, one lifetime unlock keeps every language, lesson, flashcard, and book open, with no subscription. Settings shows the days left, and the final week adds a quiet reminder.

The Books tab opens public-domain books for the active language. Each book shows how much of its vocabulary you already know, bridge lessons that prepare you to read, and a reader with known and new word highlights, tap-to-learn cards, translations, and sentence read-along.

Flashcards are available for every language from the Cards tab and the Learn screen. Each deck is built from the verified lesson phrases. Due for Review uses spaced repetition and stays capped at 20 cards. By Level & Lesson opens any verified deck, including Lesson 1. Japanese phrase cards follow the Romaji, Kana + Romaji, and Kana setting, and the Kana flashcards stay on the same screen.

Japanese practice uses Hiragana, Katakana, and Romaji. A script toggle switches Romaji, Kana + Romaji, and Kana, and the default is Kana + Romaji. The Sounds tab includes the 4-Hour Kana Course for all 46 Hiragana and 46 Katakana, with shape stories, audio, flashcards, and a short quiz after each row.

## Audio

Lesson 1 neural clips are bundled for instant playback. Later lines use the on-device voice for the matching language, with Female or Male and Normal or Slow speed. Cached clips play when they are already stored locally.

## Android

The standalone APK embeds the JavaScript bundle, mascot images, the Lesson 1 audio, and the app icon.
