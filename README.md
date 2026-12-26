# 1% Better Language

A Duolingo-style practice app for European Portuguese, Castilian Spanish, Japanese, and French.

## Run

```bash
npm install
npx expo start --web
```

## Curriculum

The app loads 17 verified levels: Portuguese 1–2, and Spanish, Japanese, and French 1–5. Lessons with spoken lines run a full drill. Lessons with reading lines only are marked Reading & Listening. Lessons with no verified lines yet are marked Coming Soon.

Japanese practice uses Hiragana, Katakana, and Romaji. A script toggle switches Romaji, Kana + Romaji, and Kana, and the default is Kana + Romaji. The Sounds tab includes the 4-Hour Kana Course for all 46 Hiragana and 46 Katakana, with shape stories, audio, flashcards, and a short quiz after each row.

## Audio

Lesson 1 neural clips are bundled for instant playback. Later lines use the on-device voice for the matching language, with Female or Male and Normal or Slow speed. Cached clips play when they are already stored locally.

## Android

The standalone APK embeds the JavaScript bundle, mascot images, the Lesson 1 audio, and the app icon.
