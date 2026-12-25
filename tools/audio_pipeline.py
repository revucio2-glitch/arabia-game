#!/usr/bin/env python3
"""
ARABIA - Die verlorene Sprache
Offline Audio-Produktionspipeline:
  1) Erzeugt ein vollstaendiges Muttersprachler-Aufnahmeskript (CSV) aus content_bundle.json.
  2) Generiert lizenzfreie Feedback-Soundeffekte (WAV) fuer sofortiges In-Game-Feedback.
  3) Optional: Konvertiert Rohaufnahmen (WAV/FLAC) per lokalem FFmpeg in kompakte
     Opus/OGG-Sprachdateien (normal + 0.78x Lern-Geschwindigkeit).
"""

from __future__ import annotations

import argparse
import csv
import json
import math
import shutil
import struct
import subprocess
import wave
from pathlib import Path
from typing import Iterable


def write_wav_tone_sequence(
    target_path: Path,
    notes: list[tuple[float, float, float]],
    sample_rate: int = 22050,
) -> None:
    """Erzeugt weiche, angenehme Chime-Klaenge (sinus + Obertone mit Sanft-Huellkurve)."""
    target_path.parent.mkdir(parents=True, exist_ok=True)
    frames = bytearray()
    for freq, duration_s, gain in notes:
        total_samples = int(sample_rate * duration_s)
        for i in range(total_samples):
            t = i / sample_rate
            attack = min(1.0, i / max(1, int(sample_rate * 0.015)))
            release = min(1.0, (total_samples - i) / max(1, int(sample_rate * 0.06)))
            env = attack * release
            val = (
                0.75 * math.sin(2.0 * math.pi * freq * t)
                + 0.25 * math.sin(2.0 * math.pi * (freq * 2.0) * t)
            )
            sample = max(-1.0, min(1.0, val * env * gain))
            frames.extend(struct.pack("<h", int(sample * 32767)))

    with wave.open(str(target_path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(bytes(frames))


def generate_default_sfx(project_root: Path) -> list[Path]:
    sfx_dir = project_root / "assets" / "audio" / "sfx"
    created: list[Path] = []

    sfx_specs = {
        "letter_found.wav": [(523.25, 0.11, 0.35), (659.25, 0.12, 0.38), (783.99, 0.22, 0.42)],
        "correct.wav": [(587.33, 0.10, 0.35), (880.00, 0.22, 0.40)],
        "hint.wav": [(440.00, 0.12, 0.28), (392.00, 0.16, 0.25)],
        "gate_open.wav": [(261.63, 0.16, 0.35), (329.63, 0.16, 0.38), (392.00, 0.18, 0.40), (523.25, 0.32, 0.45)],
        "cook_done.wav": [(440.00, 0.10, 0.32), (554.37, 0.12, 0.35), (659.25, 0.20, 0.40)],
        "coin_buy.wav": [(987.77, 0.08, 0.30), (1318.51, 0.18, 0.34)],
        "treasure_open.wav": [(392.00, 0.12, 0.35), (493.88, 0.12, 0.38), (587.33, 0.14, 0.40), (783.99, 0.34, 0.44)],
        "manuscript_restored.wav": [(523.25, 0.10, 0.32), (659.25, 0.10, 0.34), (783.99, 0.12, 0.36), (1046.50, 0.28, 0.40)],
        "master_fanfare.wav": [(261.63, 0.14, 0.34), (329.63, 0.14, 0.36), (392.00, 0.14, 0.38), (523.25, 0.18, 0.42), (659.25, 0.18, 0.42), (783.99, 0.40, 0.46)],
    }

    for filename, notes in sfx_specs.items():
        path = sfx_dir / filename
        write_wav_tone_sequence(path, notes)
        created.append(path)
    return created


def export_recording_script(project_root: Path) -> tuple[Path, int]:
    bundle_path = project_root / "data" / "generated" / "content_bundle.json"
    bundle = json.loads(bundle_path.read_text(encoding="utf-8"))

    rows: list[dict[str, str]] = []
    seen_ids: set[str] = set()

    def add_row(audio_id: str, category: str, ar: str, translit: str, de: str) -> None:
        if audio_id in seen_ids:
            return
        seen_ids.add(audio_id)
        rows.append(
            {
                "audio_id": audio_id,
                "category": category,
                "arabic_vocalized": ar,
                "transliteration": translit,
                "german_context": de,
                "target_ogg": f"assets/audio/voice/{audio_id}.ogg",
                "target_slow_ogg": f"assets/audio/voice/{audio_id}_slow.ogg",
            }
        )

    for l in bundle.get("letters", []):
        add_row(
            l["audio_id"],
            "letter",
            f"{l['name_ar']} ({l['form_isolated']})",
            l["transliteration"],
            f"Buchstabe {l['name_de']}",
        )

    for v in bundle.get("vocabulary", []):
        add_row(
            v["audio_id"],
            f"vocab_{v['cefr']}",
            v["arabic_vocalized"],
            v["transliteration"],
            v["german"],
        )

    for dlg in bundle.get("dialogues", []):
        for node in dlg.get("nodes", []):
            add_row(
                node["audio_id"],
                f"dialogue_{dlg['id']}",
                node["arabic_vocalized"],
                node["transliteration"],
                node["german_translation"],
            )

    for rec in bundle.get("recipes", []):
        for step in rec.get("steps", []):
            add_row(
                f"{rec['id']}_s{step['step_order']}",
                f"recipe_{rec['cefr']}",
                step["instruction_ar"],
                "",
                f"{rec['name_de']}: {step['instruction_de']}",
            )

    for st in bundle.get("library_stories", []):
        add_row(
            st["id"],
            f"library_{st['cefr']}",
            st["text_ar_vocalized"],
            "",
            f"{st['title_de']} ({st['cefr']})",
        )

    csv_path = project_root / "data" / "generated" / "recording_script_ar.csv"
    with csv_path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(
            f,
            fieldnames=[
                "audio_id",
                "category",
                "arabic_vocalized",
                "transliteration",
                "german_context",
                "target_ogg",
                "target_slow_ogg",
            ],
        )
        writer.writeheader()
        writer.writerows(rows)

    return csv_path, len(rows)


def batch_convert_raw_recordings(raw_dir: Path, project_root: Path) -> int:
    """Konvertiert lokale WAV/FLAC-Sprachaufnahmen in kompakte OGG/Opus-Dateien + Slow-Variante."""
    if shutil.which("ffmpeg") is None:
        raise RuntimeError("FFmpeg nicht gefunden. Bitte lokal installieren (z. B. sudo apt install ffmpeg).")

    out_dir = project_root / "assets" / "audio" / "voice"
    out_dir.mkdir(parents=True, exist_ok=True)
    converted = 0
    raw_files: Iterable[Path] = sorted(
        [p for p in raw_dir.iterdir() if p.suffix.lower() in {".wav", ".flac", ".mp3"}]
    )
    for src in raw_files:
        stem = src.stem
        normal_out = out_dir / f"{stem}.ogg"
        slow_out = out_dir / f"{stem}_slow.ogg"

        subprocess.run(
            [
                "ffmpeg", "-y", "-i", str(src),
                "-ac", "1", "-ar", "24000", "-c:a", "libopus", "-b:a", "28k",
                "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
                str(normal_out),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        subprocess.run(
            [
                "ffmpeg", "-y", "-i", str(src),
                "-ac", "1", "-ar", "24000", "-c:a", "libopus", "-b:a", "28k",
                "-af", "atempo=0.78,loudnorm=I=-16:TP=-1.5:LRA=11",
                str(slow_out),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        converted += 1
    return converted


def generate_offline_arabic_voice_pack(project_root: Path, max_words: int = 160) -> tuple[Path, int]:
    """Erzeugt kompakte Offline-Arabisch-Sprachclips (28 Buchstaben + Top-Basiswoerter + Echo-Phrasen) als MP3."""
    if shutil.which("espeak-ng") is None or shutil.which("ffmpeg") is None:
        raise RuntimeError("espeak-ng und ffmpeg werden fuer --generate-voice benoetigt.")

    bundle_path = project_root / "data" / "generated" / "content_bundle.json"
    bundle = json.loads(bundle_path.read_text(encoding="utf-8"))
    out_dir = project_root / "web_preview" / "audio"
    out_dir.mkdir(parents=True, exist_ok=True)

    targets: list[tuple[str, str, str]] = []  # (clip_id, speak_text, key_ar)
    seen_clip_ids: set[str] = set()

    def add_target(clip_id: str, speak_text: str, key_ar: str) -> None:
        if not clip_id or clip_id in seen_clip_ids or not speak_text.strip():
            return
        seen_clip_ids.add(clip_id)
        targets.append((clip_id, speak_text.strip(), key_ar.strip()))

    # 1) Alle 28 arabischen Buchstaben
    for l in bundle.get("letters", []):
        add_target(f"let_{l['id']}", l["name_ar"], l["name_ar"])
        if l.get("example_word_ar"):
            add_target(f"letex_{l['id']}", l["example_word_ar"], l["example_word_ar"])

    # 2) Top-Basiswoerter priorisiert nach CEFR A0 -> A1 -> A2 -> B1 -> B2 -> C1
    cefr_rank = {"A0": 0, "A1": 1, "A2": 2, "B1": 3, "B2": 4, "C1": 5}
    vocab_sorted = sorted(
        bundle.get("vocabulary", []),
        key=lambda v: (cefr_rank.get(v.get("cefr", "C1"), 9), v.get("id", "")),
    )
    for v in vocab_sorted[:max_words]:
        add_target(v["id"], v["arabic_vocalized"], v["arabic_vocalized"])

    # 3) Echo-Hoerspiel-Phrasen fuer die Rote Felsschlucht
    echo_phrases = [
        ("echo_1", "السَّلَامُ عَلَيْكُمْ، أَنَا مُسَافِرٌ فِي أَرَابِيَا"),
        ("echo_2", "أُرِيدُ مَاءً بَارِدًا وَشَايًا بِالنَّعْنَاعِ مِنْ فَضْلِكَ"),
        ("echo_3", "أَيْنَ الطَّرِيقُ إِلَى الجَامِعَةِ القَدِيمَةِ؟"),
        ("echo_4", "تُشْرِقُ الشَّمْسُ فَوْقَ الصُّخُورِ الحَمْرَاءِ فِي الصَّبَاحِ"),
        ("echo_5", "لَا تُسَافِرْ وَحْدَكَ فِي الصَّحْرَاءِ بِلَا مَاءٍ"),
        ("echo_6", "اللُّغَةُ العَرَبِيَّةُ جِسْرٌ بَيْنَ الثَّقَافَاتِ"),
    ]
    for cid, txt in echo_phrases:
        add_target(cid, txt, txt)

    manifest: dict[str, str] = {}
    generated = 0
    for clip_id, speak_text, key_ar in targets:
        mp3_path = out_dir / f"{clip_id}.mp3"
        if not mp3_path.is_file() or mp3_path.stat().st_size < 256:
            p1 = subprocess.Popen(
                ["espeak-ng", "-v", "ar", "-s", "130", "-p", "48", speak_text, "--stdout"],
                stdout=subprocess.PIPE,
                stderr=subprocess.DEVNULL,
            )
            subprocess.run(
                [
                    "ffmpeg", "-y", "-i", "pipe:0",
                    "-ac", "1", "-ar", "22050", "-b:a", "20k",
                    "-af", "highpass=f=90,lowpass=f=5500,volume=1.35",
                    str(mp3_path),
                ],
                stdin=p1.stdout,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                check=True,
            )
            p1.wait(timeout=15)
            generated += 1
        rel = f"audio/{clip_id}.mp3"
        manifest[clip_id] = rel
        manifest[key_ar] = rel

    manifest_path = out_dir / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    return manifest_path, len(targets)


def main() -> None:
    parser = argparse.ArgumentParser(description="ARABIA Offline Audio-Pipeline")
    parser.add_argument("--convert-raw", type=Path, default=None, help="Ordner mit WAV/FLAC-Rohaufnahmen")
    parser.add_argument("--generate-voice", action="store_true", help="Erzeugt Offline-Arabisch-MP3-Clips fuer Web-PWA")
    parser.add_argument("--max-words", type=int, default=160, help="Anzahl Basiswoerter fuer --generate-voice")
    args = parser.parse_args()

    root = Path(__file__).resolve().parent.parent
    sfx_files = generate_default_sfx(root)
    csv_path, row_count = export_recording_script(root)
    print(f"SFX erzeugt: {len(sfx_files)} Dateien in assets/audio/sfx/")
    print(f"Aufnahmeskript erzeugt: {csv_path.relative_to(root)} ({row_count} Sprach-Eintraege)")

    if args.generate_voice:
        mpath, total = generate_offline_arabic_voice_pack(root, max_words=args.max_words)
        print(f"Offline-Arabisch-Audio bereit: {total} Clips -> {mpath.relative_to(root)}")
    else:
        audio_dir = root / "web_preview" / "audio"
        if (audio_dir / "manifest.json").is_file():
            mp3_count = len(list(audio_dir.glob("*.mp3")))
            print(f"Offline-Arabisch-Audio vorhanden: {mp3_count} MP3-Clips in web_preview/audio/")

    if args.convert_raw is not None:
        n = batch_convert_raw_recordings(args.convert_raw, root)
        print(f"Konvertiert: {n} Rohaufnahmen -> assets/audio/voice/*.ogg (+ _slow.ogg)")


if __name__ == "__main__":
    main()

