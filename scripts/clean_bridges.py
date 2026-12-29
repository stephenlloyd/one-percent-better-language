#!/usr/bin/env python3
"""Drop punctuation drills and give remaining bridge words a usable English gloss."""

from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

GLOSS = {
    "pt-PT": {
        "aflit": "distressed",
        "alfange": "scimitar",
        "ardor": "ardour",
        "atalaia": "watchtower",
        "babo": "drivel",
        "cantiga": "song",
        "catre": "cot",
        "cevar": "to fatten",
        "chouto": "trot",
        "clar": "flash of light",
        "cobr": "covered",
        "cofiar": "to stroke",
        "competir": "to compete",
        "consumer": "consumed",
        "cruel": "cruel",
        "depravar": "depraved",
        "desper": "stripped",
        "face": "face",
        "fechadura": "lock",
        "fidalgo": "nobleman",
        "lage": "stone slab",
        "lazarenta": "wretched",
        "moita": "thicket",
        "olmo": "elm",
        "pluma": "feather",
        "rial": "coin",
        "rosto": "face",
        "roto": "torn",
        "rumor": "rumour",
        "seara": "cornfield",
        "silvado": "bramble patch",
        "sombrero": "wide-brimmed hat",
        "taverna": "tavern",
    },
    "es-ES": {
        "alcoba": "bedroom",
        "ama": "loves",
        "base": "base",
        "cerebral": "cerebral",
        "chocolate": "chocolate",
        "conque": "so then",
        "cruel": "cruel",
        "doctor": "doctor",
        "embargo": "however",
        "general": "general",
        "honor": "honour",
        "idea": "idea",
        "jota": "iota",
        "natural": "natural",
        "noble": "noble",
        "reja": "grille",
        "sonar": "to sound",
        "terrible": "terrible",
        "terror": "terror",
        "tute": "card game",
    },
    "fr-FR": {
        "action": "action",
        "air": "air",
        "baisa": "kissed",
        "border": "to border",
        "bottine": "ankle boot",
        "cabas": "shopping bag",
        "cabriolet": "cabriolet",
        "cage": "cage",
        "certain": "certain",
        "communion": "communion",
        "costume": "costume",
        "courage": "courage",
        "date": "date",
        "face": "face",
        "figure": "face",
        "franc": "franc",
        "front": "forehead",
        "long": "long",
        "lucarne": "dormer window",
        "minute": "minute",
        "moment": "moment",
        "parent": "parent",
        "place": "place",
        "portrait": "portrait",
        "prairie": "meadow",
        "respect": "respect",
        "second": "second",
        "silence": "silence",
        "six": "six",
        "table": "table",
    },
    "it-IT": {
        "acerrimo": "fierce",
        "acuto": "sharp",
        "afa": "sultry heat",
        "agile": "agile",
        "aguzza": "sharp",
        "alido": "dry",
        "amor": "love",
        "appollajato": "perched",
        "arido": "arid",
        "arso": "burnt",
        "assalire": "to assail",
        "assolato": "sun-drenched",
        "babbo": "dad",
        "bello": "beautiful",
        "bujo": "dark",
        "cappero": "caper",
        "caro": "dear",
        "cascare": "to fall",
        "cerbiatta": "young doe",
        "creaturina": "little creature",
        "croce": "cross",
        "dente": "tooth",
        "due": "two",
        "fresco": "fresh",
        "han": "they have",
        "in": "in",
        "irta": "bristling",
        "lagrima": "tear",
        "mento": "chin",
        "mezzo": "half",
        "mille": "thousand",
        "nascita": "birth",
        "naturale": "natural",
        "no": "no",
        "occhio": "eye",
        "or": "now",
        "piano": "quietly",
        "sei": "six",
        "stradone": "main road",
        "tanta": "so much",
        "trentacinque": "thirty-five",
    },
    "de-DE": {
        "acht": "eight",
        "berg": "mountain",
        "desto": "all the more",
        "drei": "three",
        "fromm": "pious",
        "fünf": "five",
        "gold": "gold",
        "her": "here",
        "hundert": "hundred",
        "hunger": "hunger",
        "sieben": "seven",
        "so": "so",
        "wolf": "wolf",
        "zwei": "two",
    },
}

PROPER = {"rostabal", "simonne", "gregor", "gretel", "medranhos"}


def is_drill_word(item: dict) -> bool:
    target = (item.get("target") or "").strip()
    lemma = (item.get("lemma") or target).strip()
    if not re.search(r"[^\W\d_]", target, flags=re.UNICODE):
        return False
    if lemma.casefold() in {"amiguir", "oer", "suber", "tar", "ajere", "ar"}:
        return False
    return True


def gloss_for(lang: str, item: dict) -> str:
    lemma = (item.get("lemma") or item.get("target") or "").strip()
    current = (item.get("en") or "").strip()
    mapped = GLOSS.get(lang, {}).get(lemma.casefold())
    if mapped:
        return mapped
    if lemma.casefold() in PROPER or (item.get("target") or "").strip().casefold() in PROPER:
        return (item.get("target") or lemma).strip()
    if current and "--" not in current and current.casefold() not in {lemma.casefold(), (item.get("target") or "").casefold()}:
        return current
    if current and "--" not in current:
        return current
    return current or lemma


def clean(path: Path) -> None:
    data = json.loads(path.read_text(encoding="utf-8"))
    removed = 0
    reglued = 0
    for lesson in data["lessons"]:
        kept = []
        lemmas = []
        for item in lesson["items"]:
            if not is_drill_word(item):
                removed += 1
                continue
            gloss = gloss_for(lesson["language"], item)
            if gloss != item.get("en"):
                item["en"] = gloss
                reglued += 1
            kept.append(item)
            lemmas.append(item.get("lemma") or item["target"])
        if not kept:
            raise RuntimeError(f"{lesson['id']} lost every item")
        lesson["items"] = kept
        lesson["lemmas"] = lemmas
        lesson["focus"] = f"{lesson['focus'].split(' · Prep')[0]} · Prep {lesson['n']} ({len(kept)} key words)"
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(path.name, "removed", removed, "glossed", reglued)


def set_portuguese_span() -> None:
    path = ROOT / "src/data/books/books/pt-o-tesouro.json"
    book = json.loads(path.read_text(encoding="utf-8"))
    sentence = book["chapters"][0]["paragraphs"][0]["sentences"][0]
    surfaces = [token.get("t") for token in sentence["tokens"]]
    if surfaces[:2] != ["Os", "três"]:
        raise RuntimeError(f"unexpected opening tokens: {surfaces[:4]}")
    sentence["knownPhraseSpans"] = [[0, 1, "pt-PT-1-1-r1"]]
    path.write_text(json.dumps(book, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    curriculum_path = ROOT / "src/data/curriculum.json"
    curriculum = json.loads(curriculum_path.read_text(encoding="utf-8"))
    reading = curriculum["pt-PT"]["1"]["lessons"][0]["reading"]
    if not any(item["id"] == "pt-PT-1-1-r1" for item in reading):
        raise RuntimeError("missing Portuguese reading phrase")
    reading[0]["target"] = "Os três"
    reading[0]["en"] = "The three"
    curriculum_path.write_text(json.dumps(curriculum, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("portuguese span set", reading[0])


def main() -> None:
    clean(ROOT / "src/data/books/bridge-lessons.json")
    clean(ROOT / "src/data/books/bridge-lessons-it-de.json")
    set_portuguese_span()
    book = json.loads((ROOT / "src/data/books/books/pt-o-tesouro.json").read_text(encoding="utf-8"))
    for chapter in book["chapters"]:
        for paragraph in chapter["paragraphs"]:
            for sentence in paragraph["sentences"]:
                for token in sentence["tokens"]:
                    if token.get("l") == "fechadura" or token.get("g") == "--the--the--the--":
                        token["g"] = "lock"
    (ROOT / "src/data/books/books/pt-o-tesouro.json").write_text(
        json.dumps(book, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"
    )


if __name__ == "__main__":
    main()
