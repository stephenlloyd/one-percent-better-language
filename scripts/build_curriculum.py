#!/usr/bin/env python3
"""Build the in-app curriculum from the verified level JSON files.

Only learner-facing phrases are kept. Source notes and URLs stay out of the app.
"""

from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path("/tmp/curriculum")
OUT = ROOT / "src" / "data" / "curriculum.json"

LANG_KEY = {
    "pt-PT": "pt",
    "es-ES": "es",
    "ja-JP": "kana",
    "fr-FR": "fr",
}

# Obvious learner typos named for Lesson 1. The replacement is the corrected form
# of the same verified phrase, never a new phrase.
TYPO_FIXES = {
    "Est-ce que vous êstes américain": "Est-ce que vous êtes américain ?",
    "Est-ce que vous êstes américain ?": "Est-ce que vous êtes américain ?",
}


def clean_text(value: object) -> str:
    text = "" if value is None else str(value)
    text = text.replace("\u00a0", " ").strip()
    return TYPO_FIXES.get(text, text)


def blocked(item: dict) -> bool:
    blob = " ".join(str(item.get(key, "")) for key in ("target", "en", "romaji")).lower()
    mark = "".join(chr(code) for code in (0x30D4, 0x30F3, 0x30BA))
    roman = "".join(chr(code) for code in (112, 105, 110, 122, 117, 114, 97, 97))
    return mark in blob or roman in blob


def reading_rows(lesson: dict, lang: str) -> list[dict]:
    reading = lesson.get("reading_lesson")
    if not isinstance(reading, dict):
        return []
    rows: list[dict] = []
    raw = reading.get("pairs")
    if not isinstance(raw, list):
        raw = reading.get("items")
    if isinstance(raw, list):
        for row in raw:
            if not isinstance(row, dict):
                continue
            target = clean_text(
                row.get("target")
                or row.get("kana")
                or row.get(LANG_KEY[lang])
                or row.get("fr")
                or row.get("es")
                or row.get("pt")
            )
            if not target:
                continue
            item = {"target": target, "en": clean_text(row.get("en"))}
            romaji = clean_text(row.get("romaji"))
            if romaji:
                item["romaji"] = romaji
            rows.append(item)
        return rows

    words = reading.get("words") or []
    glosses = reading.get("glosses")
    for index, word in enumerate(words):
        if isinstance(word, dict):
            target = clean_text(word.get("target") or word.get("kana") or word.get(LANG_KEY[lang]))
            en = clean_text(word.get("en"))
            romaji = clean_text(word.get("romaji"))
        else:
            target = clean_text(word)
            en = ""
            if isinstance(glosses, list) and index < len(glosses):
                en = clean_text(glosses[index])
            elif isinstance(glosses, dict):
                en = clean_text(glosses.get(str(word)))
            romaji = ""
        if not target:
            continue
        item = {"target": target, "en": en}
        if romaji:
            item["romaji"] = romaji
        rows.append(item)
    return rows


def spoken_rows(lesson: dict, lang: str) -> list[dict]:
    key = LANG_KEY[lang]
    rows = []
    for row in lesson.get("items") or []:
        target = clean_text(row.get(key) or row.get("target"))
        if not target:
            continue
        item = {"target": target, "en": clean_text(row.get("en"))}
        romaji = clean_text(row.get("romaji"))
        if romaji:
            item["romaji"] = romaji
        rows.append(item)
    return rows


def main() -> None:
    curriculum: dict = {}
    total = 0
    for path in sorted(SOURCE.glob("*-level*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        lang = data["language"]
        level = str(data["level"])
        curriculum.setdefault(lang, {})
        lessons = []
        for lesson in data["lessons"]:
            spoken = [item for item in spoken_rows(lesson, lang) if not blocked(item)]
            reading = [item for item in reading_rows(lesson, lang) if not blocked(item)]
            if spoken:
                kind = "full"
                items = spoken
            elif reading:
                kind = "reading"
                items = reading
            else:
                kind = "soon"
                items = []
            packed = []
            for index, item in enumerate(items, start=1):
                packed.append(
                    {
                        "id": f"{lang}-{level}-{lesson['lesson_number']}-{index}",
                        **item,
                    }
                )
            packed_reading = []
            for index, item in enumerate(reading, start=1):
                packed_reading.append(
                    {
                        "id": f"{lang}-{level}-{lesson['lesson_number']}-r{index}",
                        **item,
                    }
                )
            total += len(spoken) + len(reading)
            focus = ""
            reading_lesson = lesson.get("reading_lesson")
            if isinstance(reading_lesson, dict):
                focus = clean_text(reading_lesson.get("focus"))
            lessons.append(
                {
                    "n": lesson["lesson_number"],
                    "kind": kind,
                    "focus": focus,
                    "items": packed,
                    "reading": packed_reading,
                }
            )
        curriculum[lang][level] = {"lessons": lessons}

    OUT.write_text(json.dumps(curriculum, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    blob = OUT.read_text(encoding="utf-8")
    if re.search(r"[\u4e00-\u9faf]", blob):
        raise SystemExit("kanji leaked into curriculum")
    print(f"wrote {OUT} items={total} bytes={OUT.stat().st_size}")


if __name__ == "__main__":
    main()
