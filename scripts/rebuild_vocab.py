#!/usr/bin/env python3
"""Map book lemmas to the first original lesson that actually uses them."""

from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BOOKS = ROOT / "src/data/books/books"

LANG_BOOKS = {
    "pt-PT": ["pt-o-tesouro", "pt-a-aia"],
    "es-ES": ["es-capitan-veneno"],
    "fr-FR": ["fr-un-coeur-simple"],
    "ja-JP": ["ja-chumon", "ja-gongitsune"],
    "it-IT": ["it-un-cavallo-nella-luna", "it-donna-mimma"],
    "de-DE": ["de-vier-maerchen", "de-die-verwandlung"],
}


def fold(value: str) -> str:
    return value.casefold().strip()


def phrase_blob(phrase: dict) -> str:
    parts = [phrase.get("target", ""), phrase.get("romaji", "")]
    return " ".join(parts)


def tokens_of(text: str) -> set[str]:
    return {fold(part) for part in re.findall(r"[^\W\d_]+", text, flags=re.UNICODE)}


def load_curriculum() -> dict:
    core = json.loads((ROOT / "src/data/curriculum.json").read_text(encoding="utf-8"))
    core.update(json.loads((ROOT / "src/data/curriculum-it-de.json").read_text(encoding="utf-8")))
    return core


def lesson_hits(lang: str, curriculum: dict) -> list[tuple[int, int, str, set[str], str]]:
    hits = []
    for level, pack in curriculum[lang].items():
        for lesson in pack["lessons"]:
            for phrase in lesson["items"] + lesson["reading"]:
                blob = phrase_blob(phrase)
                hits.append((int(level), lesson["n"], phrase["id"], tokens_of(blob), fold(blob.replace(" ", ""))))
    return hits


def find_hit(lang: str, token: dict, hits: list[tuple[int, int, str, set[str], str]]):
    candidates = {fold(token.get("l", "")), fold(token.get("t", "")), fold(token.get("r", ""))}
    candidates.discard("")
    compact = {item.replace(" ", "") for item in candidates}
    for level, lesson, phrase_id, words, blob in hits:
        if candidates & words:
            return {"lv": level, "ls": lesson, "id": phrase_id}
        if lang == "ja-JP" and any(item and item in blob for item in compact):
            return {"lv": level, "ls": lesson, "id": phrase_id}
    return None


def rebuild_language(lang: str, curriculum: dict) -> dict:
    hits = lesson_hits(lang, curriculum)
    lemmas: dict[str, dict] = {}
    phrase_count = 0
    for book_id in LANG_BOOKS[lang]:
        path = BOOKS / f"{book_id}.json"
        book = json.loads(path.read_text(encoding="utf-8"))
        known = {}
        for chapter in book["chapters"]:
            for paragraph in chapter["paragraphs"]:
                for sentence in paragraph["sentences"]:
                    phrase_count += 1
                    sentence["knownPhraseSpans"] = remap_spans(sentence, hits)
                    for token in sentence["tokens"]:
                        lemma = fold(token.get("l", ""))
                        if not lemma or lemma in lemmas:
                            continue
                        hit = find_hit(lang, token, hits)
                        if hit:
                            lemmas[lemma] = hit
                            known[lemma] = hit
        book["curriculumKnownLemmas"] = known
        path.write_text(json.dumps(book, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    return {"lemmaCount": len(lemmas), "phraseCount": phrase_count, "lemmas": lemmas}


def remap_spans(sentence: dict, hits: list[tuple[int, int, str, set[str], str]]) -> list:
    tokens = sentence.get("tokens") or []
    surfaces = [fold(token.get("t", "")) for token in tokens]
    spans = []
    for phrase_id, target in CURRENT_PHRASES:
        words = [fold(part) for part in re.findall(r"[^\W\d_]+", target, flags=re.UNICODE)]
        if len(words) < 2:
            continue
        width = len(words)
        for start in range(0, len(surfaces) - width + 1):
            if surfaces[start : start + width] == words:
                spans.append([start, start + width - 1, phrase_id])
                break
        if spans:
            break
    return spans


CURRENT_PHRASES: list[tuple[str, str]] = []


def main() -> None:
    curriculum = load_curriculum()
    core = {}
    extra = {}
    for lang in LANG_BOOKS:
        global CURRENT_PHRASES
        CURRENT_PHRASES = []
        for pack in curriculum[lang].values():
            for lesson in pack["lessons"]:
                for phrase in lesson["items"] + lesson["reading"]:
                    CURRENT_PHRASES.append((phrase["id"], phrase["target"]))
        rebuilt = rebuild_language(lang, curriculum)
        if lang in ("it-IT", "de-DE"):
            extra[lang] = rebuilt
        else:
            core[lang] = rebuilt
        print(lang, "lemmas", rebuilt["lemmaCount"])
    (ROOT / "src/data/books/vocab-index.json").write_text(json.dumps(core, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    (ROOT / "src/data/books/vocab-index-it-de.json").write_text(json.dumps(extra, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


if __name__ == "__main__":
    main()
