#!/usr/bin/env python3
"""Replace broken or untranslated book and bridge glosses with a better lemma gloss."""

from __future__ import annotations

import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BOOKS = ROOT / "src/data/books/books"


def usable(gloss: str, lemma: str) -> bool:
    text = (gloss or "").strip()
    if not text or "--" in text:
        return False
    if text.casefold() == (lemma or "").strip().casefold():
        return False
    if re.fullmatch(r"[\W\d_]+", text):
        return False
    return True


def lemma_glosses(book: dict) -> dict[str, str]:
    votes: dict[str, Counter] = {}
    for chapter in book["chapters"]:
        for paragraph in chapter["paragraphs"]:
            for sentence in paragraph["sentences"]:
                for token in sentence["tokens"]:
                    lemma = (token.get("l") or "").strip()
                    gloss = (token.get("g") or "").strip().split(" / ")[0]
                    if lemma and usable(gloss, lemma):
                        votes.setdefault(lemma.casefold(), Counter())[gloss] += 1
    return {lemma: counter.most_common(1)[0][0] for lemma, counter in votes.items()}


def repair_book(path: Path) -> tuple[dict, int]:
    book = json.loads(path.read_text(encoding="utf-8"))
    glosses = lemma_glosses(book)
    changed = 0
    for chapter in book["chapters"]:
        for paragraph in chapter["paragraphs"]:
            for sentence in paragraph["sentences"]:
                for token in sentence["tokens"]:
                    lemma = (token.get("l") or "").strip()
                    gloss = (token.get("g") or "").strip()
                    if usable(gloss, lemma):
                        continue
                    replacement = glosses.get(lemma.casefold())
                    if replacement and replacement != gloss:
                        token["g"] = replacement
                        changed += 1
    if changed:
        path.write_text(json.dumps(book, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    return glosses, changed


def repair_bridges(path: Path, gloss_maps: dict[str, dict[str, str]]) -> int:
    data = json.loads(path.read_text(encoding="utf-8"))
    changed = 0
    for lesson in data["lessons"]:
        book_id = lesson["bookId"]
        glosses = gloss_maps.get(book_id, {})
        for item in lesson["items"]:
            lemma = (item.get("lemma") or item.get("target") or "").strip()
            gloss = (item.get("en") or "").strip()
            if usable(gloss, lemma) and usable(gloss, item.get("target") or ""):
                continue
            replacement = glosses.get(lemma.casefold())
            if replacement:
                item["en"] = replacement[:80]
                changed += 1
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return changed


def main() -> None:
    gloss_maps = {}
    for path in sorted(BOOKS.glob("*.json")):
        glosses, changed = repair_book(path)
        gloss_maps[path.stem] = glosses
        print(path.stem, "book glosses repaired", changed)
    for name in ("bridge-lessons.json", "bridge-lessons-it-de.json"):
        changed = repair_bridges(ROOT / "src/data/books" / name, gloss_maps)
        print(name, "bridge glosses repaired", changed)


if __name__ == "__main__":
    main()
