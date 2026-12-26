#!/usr/bin/env python3
"""Generate offline Lesson 1 and Sounds Lab MP3s with edge-tts."""

from __future__ import annotations

import asyncio
import json
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parents[1]
SPOKEN = json.loads((ROOT / "scripts" / "spoken.json").read_text(encoding="utf-8"))

VOICES = {
    "pt-PT": {"female": "pt-PT-RaquelNeural", "male": "pt-PT-DuarteNeural"},
    "es-ES": {"female": "es-ES-ElviraNeural", "male": "es-ES-AlvaroNeural"},
    "ja-JP": {"female": "ja-JP-NanamiNeural", "male": "ja-JP-KeitaNeural"},
    "fr-FR": {"female": "fr-FR-DeniseNeural", "male": "fr-FR-HenriNeural"},
}

SEM = asyncio.Semaphore(2)


async def synth(voice: str, text: str, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.exists() and dest.stat().st_size > 800:
        return
    async with SEM:
        last_error: Exception | None = None
        for attempt in range(8):
            try:
                if dest.exists():
                    dest.unlink()
                communicate = edge_tts.Communicate(text, voice)
                await communicate.save(str(dest))
                if not dest.exists() or dest.stat().st_size < 800:
                    raise RuntimeError(f"tiny file {dest}")
                await asyncio.sleep(0.15)
                return
            except Exception as exc:  # noqa: BLE001
                last_error = exc
                await asyncio.sleep(1.2 * (attempt + 1))
        raise RuntimeError(f"failed {dest}: {last_error}")


async def main() -> None:
    jobs: list[tuple[str, str, Path]] = []
    for lang, items in SPOKEN.items():
        for gender, voice in VOICES[lang].items():
            for item in items:
                dest = ROOT / "assets" / "audio" / lang / gender / f"{item['id']}.mp3"
                jobs.append((voice, item["text"], dest))

    pending = jobs
    for round_no in range(1, 5):
        print(f"round {round_no}: {len(pending)} clips", flush=True)
        results = await asyncio.gather(
            *(synth(voice, text, dest) for voice, text, dest in pending),
            return_exceptions=True,
        )
        failed = []
        for job, result in zip(pending, results):
            if isinstance(result, Exception):
                print(f"  retry later: {job[2].name}: {result}", flush=True)
                failed.append(job)
        pending = failed
        if not pending:
            print("done", flush=True)
            return
        await asyncio.sleep(3)
    raise SystemExit(f"{len(pending)} clips still missing")


if __name__ == "__main__":
    asyncio.run(main())
