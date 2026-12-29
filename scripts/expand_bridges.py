#!/usr/bin/env python3
"""Add book-prep lessons until each public-domain book reaches 82% known coverage."""

from __future__ import annotations

import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def run_coverage() -> dict[str, float]:
    script = r"""
import fs from 'node:fs';
import { coveragePercent, knownLemmas } from './src/books/coverage.ts';
const read = (rel) => JSON.parse(fs.readFileSync(rel, 'utf8'));
const manifest = [...read('src/data/books/books-manifest.json').books, ...read('src/data/books/books-manifest-it-de.json').books];
const bridges = [...read('src/data/books/bridge-lessons.json').lessons, ...read('src/data/books/bridge-lessons-it-de.json').lessons];
const vocab = { ...read('src/data/books/vocab-index.json'), ...read('src/data/books/vocab-index-it-de.json') };
const out = {};
for (const book of manifest) {
  const file = read(`src/data/books/books/${book.id}.json`);
  const progress = {};
  for (const hit of Object.values(vocab[book.language].lemmas)) progress[`${book.language}:${hit.lv}:${hit.ls}`] = { passed: true };
  for (const id of book.bridgeLessonIds) progress[`bridge:${id}`] = { passed: true };
  const known = knownLemmas({ lang: book.language, vocab: vocab[book.language], progress, bridges, userKnown: {}, masteredLemmas: [] });
  out[book.id] = coveragePercent(file, known, progress);
}
console.log(JSON.stringify(out));
"""
    result = subprocess.run(
        ["node", "--experimental-strip-types", "--experimental-loader", "./scripts/ts-loader.mjs", "--input-type=module", "-e", script],
        cwd=ROOT,
        check=True,
        capture_output=True,
        text=True,
    )
    line = [item for item in result.stdout.splitlines() if item.startswith("{")][-1]
    return json.loads(line)


def token_rows(book: dict) -> list[dict]:
    counts: dict[str, dict] = {}
    for chapter in book["chapters"]:
        for paragraph in chapter["paragraphs"]:
            for sentence in paragraph["sentences"]:
                for token in sentence["tokens"]:
                    if token.get("p") in {"PUNCT", "PROPN", "SYM"}:
                        continue
                    lemma = (token.get("l") or "").strip()
                    if not lemma:
                        continue
                    row = counts.setdefault(lemma, {"lemma": lemma, "target": token.get("t") or lemma, "en": token.get("g") or lemma, "freq": 0, "reading": token.get("r"), "romaji": token.get("rm")})
                    row["freq"] += 1
                    if token.get("g") and (not row["en"] or row["en"] == lemma):
                        row["en"] = token["g"]
    return sorted(counts.values(), key=lambda item: (-item["freq"], item["lemma"]))


def main() -> None:
    manifests = {
        "core": json.loads((ROOT / "src/data/books/books-manifest.json").read_text(encoding="utf-8")),
        "extra": json.loads((ROOT / "src/data/books/books-manifest-it-de.json").read_text(encoding="utf-8")),
    }
    bridge_files = {
        "core": ROOT / "src/data/books/bridge-lessons.json",
        "extra": ROOT / "src/data/books/bridge-lessons-it-de.json",
    }
    bridges = {
        "core": json.loads(bridge_files["core"].read_text(encoding="utf-8")),
        "extra": json.loads(bridge_files["extra"].read_text(encoding="utf-8")),
    }
    coverage = run_coverage()
    for group, manifest in manifests.items():
        for book_meta in manifest["books"]:
            book = json.loads((ROOT / f"src/data/books/books/{book_meta['id']}.json").read_text(encoding="utf-8"))
            existing = {lemma for lesson in bridges[group]["lessons"] if lesson["bookId"] == book_meta["id"] for lemma in lesson["lemmas"]}
            candidates = [row for row in token_rows(book) if row["lemma"] not in existing]
            guard = 0
            while coverage[book_meta["id"]] < 82 and candidates and guard < 40:
                guard += 1
                chunk = candidates[:18]
                candidates = candidates[18:]
                n = 1 + sum(1 for lesson in bridges[group]["lessons"] if lesson["bookId"] == book_meta["id"])
                lesson_id = f"bridge-{book_meta['id']}-{n}"
                items = []
                for index, row in enumerate(chunk, start=1):
                    item = {
                        "id": f"{lesson_id}-i{index}",
                        "target": row["reading"] or row["target"],
                        "en": row["en"].split(" / ")[0][:80],
                        "lemma": row["lemma"],
                    }
                    if row.get("romaji"):
                        item["romaji"] = row["romaji"]
                    items.append(item)
                lesson = {
                    "id": lesson_id,
                    "bookId": book_meta["id"],
                    "language": book_meta["language"],
                    "n": n,
                    "kind": "full",
                    "focus": f"{book_meta['title']} · Prep {n} ({len(items)} key words)",
                    "lemmas": [row["lemma"] for row in chunk],
                    "items": items,
                    "reading": [],
                }
                bridges[group]["lessons"].append(lesson)
                book_meta["bridgeLessonIds"].append(lesson_id)
                bridge_files[group].write_text(json.dumps(bridges[group], ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
                manifest_path = ROOT / ("src/data/books/books-manifest.json" if group == "core" else "src/data/books/books-manifest-it-de.json")
                manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
                coverage = run_coverage()
                print(book_meta["id"], coverage[book_meta["id"]])
            book_meta["postBridgeCoveragePct"] = coverage[book_meta["id"]]
    (ROOT / "src/data/books/books-manifest.json").write_text(json.dumps(manifests["core"], ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (ROOT / "src/data/books/books-manifest-it-de.json").write_text(json.dumps(manifests["extra"], ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    bridge_files["core"].write_text(json.dumps(bridges["core"], ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    bridge_files["extra"].write_text(json.dumps(bridges["extra"], ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
