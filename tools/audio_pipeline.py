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


FEMALE_NPC_MARKERS = (
    "samira", "yasmin", "salma", "hakima", "layla", "amira", "nadia",
    "mariam", "amina", "zainab", "ulya", "farida", "fatima", "soraya",
    "haendlerin", "gaertnerin", "gelehrte ", "grossmeisterin", "hirtin",
    "kalligrafin", "karawanenfuehrerin", "koechin", "kraeuterkundige",
    "meisterin", "navigatorin", "oberbibliothekarin", "professorin",
    "sternenkartografin", "astronomin",
)
VOICE_MALE_AR = "ar-SA-HamedNeural"
VOICE_FEMALE_AR = "ar-SA-ZariyahNeural"


def _is_female_speaker(name_de: str) -> bool:
    low = (name_de or "").lower()
    return any(m in low for m in FEMALE_NPC_MARKERS)


def _split_arabic_sentences(text: str) -> list[str]:
    """Teilt arabischen Text exakt an Satzzeichen (. ! ? ؟ Zeilenvorschub), passend zu audio.js."""
    import re
    raw = (text or "").strip()
    if not raw:
        return []
    words = raw.split()
    sentences: list[str] = []
    cur: list[str] = []
    for w in words:
        cur.append(w)
        if re.search(r"[.!?؟\n]$", w):
            sentences.append(" ".join(cur))
            cur = []
    if cur:
        sentences.append(" ".join(cur))
    return sentences


def _extract_js_arabic_phrases(project_root: Path) -> list[str]:
    """Liest alle statischen arabischen Spiel-, 3D-, Regions- & Minispiel-Texte aus den JS-Modulen aus."""
    import re
    found: list[str] = []
    seen: set[str] = set()

    def add(s: str) -> None:
        s = " ".join((s or "").strip().split())
        if s and s not in seen and any("\u0600" <= c <= "\u06FF" for c in s):
            seen.add(s)
            found.append(s)

    for rel in (
        "web_preview/src/world3d.js",
        "web_preview/src/minigames.js",
        "web_preview/src/viewer3d.js",
        "web_preview/src/regions.js",
        "web_preview/src/codex.js",
    ):
        p = project_root / rel
        if not p.is_file():
            continue
        txt = p.read_text(encoding="utf-8")
        for pat in (
            r'speakArabic\(\s*"([^"]+)"',
            r'\b(?:ar|word|sg|pl|clueAr|cmdAr|name_ar|arHint):\s*"([^"]+)"',
        ):
            for s in re.findall(pat, txt):
                add(s)
        # Aufgeloeste Lueckentext-Saetze aus WEATHER_ROUNDS & DEBATE_ROUNDS
        for clue, exp in re.findall(r'arClue:\s*"([^"]+)"\s*,\s*expected:\s*"([^"]+)"', txt):
            add(clue.replace("___", exp))
        # Satzbau-Zielsaetze (expected: [...])
        for arr in re.findall(r'expected:\s*\[([^\]]+)\]', txt):
            words = re.findall(r'"([^"]+)"', arr)
            if words:
                add(" ".join(words))
                for w in words:
                    add(w)
    return found


def generate_offline_arabic_voice_pack(
    project_root: Path,
    max_words: int = 1000,
    force: bool = False,
) -> tuple[Path, int]:
    """Erzeugt hochwertige neuronale Offline-Arabisch-Sprachclips (ar-SA-HamedNeural & ar-SA-ZariyahNeural) als MP3."""
    import asyncio
    import hashlib

    try:
        import edge_tts  # type: ignore
        has_edge_tts = True
    except Exception:
        has_edge_tts = False

    if not has_edge_tts and (shutil.which("espeak-ng") is None or shutil.which("ffmpeg") is None):
        raise RuntimeError("edge-tts (empfohlen) oder espeak-ng+ffmpeg wird fuer --generate-voice benoetigt.")

    bundle_path = project_root / "data" / "generated" / "content_bundle.json"
    bundle = json.loads(bundle_path.read_text(encoding="utf-8"))
    out_dir = project_root / "web_preview" / "audio"
    out_dir.mkdir(parents=True, exist_ok=True)

    # Deduplizierung nach (voice, speak_text) -> dieselbe MP3-Datei wiederverwenden
    targets: list[tuple[str, str, str]] = []  # (clip_id, speak_text, voice_name)
    text_voice_to_clip: dict[tuple[str, str], str] = {}
    key_to_clip: dict[str, str] = {}
    seen_clip_ids: set[str] = set()

    def register(clip_id: str, speak_text: str, keys: list[str], voice: str = VOICE_MALE_AR) -> None:
        clean_speak = " ".join((speak_text or "").strip().split())
        if not clean_speak:
            return
        dedup_key = (voice, clean_speak)
        if dedup_key in text_voice_to_clip:
            actual_id = text_voice_to_clip[dedup_key]
        else:
            actual_id = clip_id
            if actual_id in seen_clip_ids:
                h = hashlib.md5(f"{voice}:{clean_speak}".encode("utf-8")).hexdigest()[:8]
                actual_id = f"{clip_id}_{h}"
            seen_clip_ids.add(actual_id)
            text_voice_to_clip[dedup_key] = actual_id
            targets.append((actual_id, clean_speak, voice))
        key_to_clip[clip_id] = actual_id
        for k in keys:
            kk = " ".join((k or "").strip().split())
            if kk and kk not in key_to_clip:
                key_to_clip[kk] = actual_id

    # 1) Alle 28 arabischen Buchstaben + Beispielwoerter
    for l in bundle.get("letters", []):
        register(
            f"let_{l['id']}",
            l["name_ar"],
            [l["name_ar"], l.get("form_isolated", "")],
            VOICE_MALE_AR,
        )
        if l.get("example_word_ar"):
            register(f"letex_{l['id']}", l["example_word_ar"], [l["example_word_ar"]], VOICE_MALE_AR)

    # 2) Alle Vokabeln (priorisiert A0 -> C1)
    cefr_rank = {"A0": 0, "A1": 1, "A2": 2, "B1": 3, "B2": 4, "C1": 5}
    vocab_sorted = sorted(
        bundle.get("vocabulary", []),
        key=lambda v: (cefr_rank.get(v.get("cefr", "C1"), 9), v.get("id", "")),
    )
    for v in vocab_sorted[:max_words]:
        register(v["id"], v["arabic_vocalized"], [v["arabic_vocalized"]], VOICE_MALE_AR)

    # 3) Alle NPC-Dialoge (Maennlich -> HamedNeural, Weiblich -> ZariyahNeural) + Einzelsaetze & Antworten
    opt_idx = 0
    for dlg in bundle.get("dialogues", []):
        npc_voice = VOICE_FEMALE_AR if _is_female_speaker(dlg.get("npc_name_de", "")) else VOICE_MALE_AR
        for node in dlg.get("nodes", []):
            ar = (node.get("arabic_vocalized") or "").strip()
            nid = node.get("id", "node")
            if ar:
                register(f"dlg_{nid}", ar, [ar], npc_voice)
                sents = _split_arabic_sentences(ar)
                if len(sents) > 1:
                    for si, sent in enumerate(sents):
                        register(f"dlg_{nid}_s{si}", sent, [sent], npc_voice)
            for opt in node.get("options", []):
                oar = (opt.get("arabic_vocalized") or "").strip()
                if oar:
                    opt_idx += 1
                    register(f"opt_{opt_idx:03d}", oar, [oar], VOICE_MALE_AR)

    # 4) Alle Bibliotheks-Geschichten (Satz fuer Satz fuer perfektes Auto-Vorlesen!)
    for idx_st, st in enumerate(bundle.get("library_stories", [])):
        st_voice = VOICE_FEMALE_AR if (idx_st % 2 == 1) else VOICE_MALE_AR
        st_id = st.get("id", f"story_{idx_st}")
        sents = _split_arabic_sentences(st.get("text_ar_vocalized", ""))
        for si, sent in enumerate(sents):
            register(f"{st_id}_s{si}", sent, [sent], st_voice)

    # 5) Alle Rezepte (Koechin Amina -> ZariyahNeural)
    for rec in bundle.get("recipes", []):
        for step in rec.get("steps", []):
            iar = (step.get("instruction_ar") or "").strip()
            if iar:
                register(f"{rec['id']}_s{step['step_order']}", iar, [iar], VOICE_FEMALE_AR)

    # 6) Echo-Hoerspiel-Phrasen fuer die Rote Felsschlucht
    echo_phrases = [
        ("echo_1", "السَّلَامُ عَلَيْكُمْ، أَنَا مُسَافِرٌ فِي أَرَابِيَا", VOICE_MALE_AR),
        ("echo_2", "أُرِيدُ مَاءً بَارِدًا وَشَايًا بِالنَّعْنَاعِ مِنْ فَضْلِكَ", VOICE_FEMALE_AR),
        ("echo_3", "أَيْنَ الطَّرِيقُ إِلَى الجَامِعَةِ القَدِيمَةِ؟", VOICE_MALE_AR),
        ("echo_4", "تُشْرِقُ الشَّمْسُ فَوْقَ الصُّخُورِ الحَمْرَاءِ فِي الصَّبَاحِ", VOICE_FEMALE_AR),
        ("echo_5", "لَا تُسَافِرْ وَحْدَكَ فِي الصَّحْرَاءِ بِلَا مَاءٍ", VOICE_MALE_AR),
        ("echo_6", "اللُّغَةُ العَرَبِيَّةُ جِسْرٌ بَيْنَ الثَّقَافَاتِ", VOICE_FEMALE_AR),
    ]
    for cid, txt, vname in echo_phrases:
        register(cid, txt, [txt], vname)

    # 7) Alle 3D-Welt-, Atelier-, Regions- & Minispiel-Phrasen
    for idx_js, phrase in enumerate(_extract_js_arabic_phrases(project_root), start=1):
        register(f"game_{idx_js:03d}", phrase, [phrase], VOICE_MALE_AR)

    # 8) Alle Verb-Konjugationen (Praesens, Vergangenheit, Imperativ, Infinitiv, Masdar)
    v_idx = 0
    for vc in bundle.get("verb_conjugations", []):
        for fld in ("infinitive_ar", "imperative_ar", "masdar_ar"):
            raw_v = (vc.get(fld) or "").strip()
            for part in raw_v.split("/"):
                p_clean = part.strip()
                if p_clean:
                    v_idx += 1
                    register(f"vform_{v_idx:03d}", p_clean, [p_clean], VOICE_MALE_AR)
        for tense in ("present", "past"):
            forms = vc.get(tense) or {}
            if isinstance(forms, dict):
                for form_ar in forms.values():
                    f_clean = str(form_ar or "").strip()
                    if f_clean:
                        v_idx += 1
                        register(f"vform_{v_idx:03d}", f_clean, [f_clean], VOICE_MALE_AR)

    # 9) Alle Satzbau-Aufgaben aus content_bundle.json
    for idx_sp, sp in enumerate(bundle.get("sentences", []), start=1):
        toks = sp.get("tokens_ar") or []
        if toks:
            sent_full = " ".join(str(t).strip() for t in toks if str(t).strip())
            register(f"sent_{idx_sp:03d}", sent_full, [sent_full], VOICE_MALE_AR)

    # Alte, nicht mehr referenzierte MP3-Dateien aufraeumen wenn --force gesetzt ist
    active_files = {f"{cid}.mp3" for cid, _, _ in targets}
    if force:
        for old_mp3 in out_dir.glob("*.mp3"):
            if old_mp3.name not in active_files:
                old_mp3.unlink(missing_ok=True)

    pending = [
        (cid, txt, vname)
        for cid, txt, vname in targets
        if force or not (out_dir / f"{cid}.mp3").is_file() or (out_dir / f"{cid}.mp3").stat().st_size < 512
    ]

    if pending and has_edge_tts:
        async def _synth_all(items: list[tuple[str, str, str]]) -> int:
            sem = asyncio.Semaphore(12)
            done_count = 0

            async def _one(cid: str, txt: str, vname: str) -> None:
                nonlocal done_count
                mp3_path = out_dir / f"{cid}.mp3"
                tmp_path = out_dir / f"{cid}.tmp.mp3"
                async with sem:
                    last_err: Exception | None = None
                    for attempt in range(4):
                        try:
                            comm = edge_tts.Communicate(txt, voice=vname, rate="-4%")
                            await comm.save(str(tmp_path))
                            if tmp_path.is_file() and tmp_path.stat().st_size >= 512:
                                tmp_path.replace(mp3_path)
                                done_count += 1
                                if done_count % 100 == 0 or done_count == len(items):
                                    print(f"  Neural-Audio: {done_count}/{len(items)} Clips erzeugt ...", flush=True)
                                return
                        except Exception as exc:
                            last_err = exc
                            await asyncio.sleep(0.5 * (attempt + 1))
                    tmp_path.unlink(missing_ok=True)
                    raise RuntimeError(f"Neural-TTS fehlgeschlagen fuer {cid} ({txt}): {last_err}")

            await asyncio.gather(*(_one(c, t, v) for c, t, v in items))
            return done_count

        asyncio.run(_synth_all(pending))
    elif pending:
        for cid, txt, _ in pending:
            mp3_path = out_dir / f"{cid}.mp3"
            p1 = subprocess.Popen(
                ["espeak-ng", "-v", "ar", "-s", "130", "-p", "48", txt, "--stdout"],
                stdout=subprocess.PIPE,
                stderr=subprocess.DEVNULL,
            )
            subprocess.run(
                [
                    "ffmpeg", "-y", "-i", "pipe:0",
                    "-ac", "1", "-ar", "22050", "-b:a", "24k",
                    "-af", "highpass=f=90,lowpass=f=5500,volume=1.35",
                    str(mp3_path),
                ],
                stdin=p1.stdout,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                check=True,
            )
            p1.wait(timeout=15)

    manifest: dict[str, str] = {}
    for k, cid in key_to_clip.items():
        if (out_dir / f"{cid}.mp3").is_file():
            manifest[k] = f"audio/{cid}.mp3"

    manifest_path = out_dir / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    return manifest_path, len(targets)


def main() -> None:
    parser = argparse.ArgumentParser(description="ARABIA Offline Audio-Pipeline")
    parser.add_argument("--convert-raw", type=Path, default=None, help="Ordner mit WAV/FLAC-Rohaufnahmen")
    parser.add_argument("--generate-voice", action="store_true", help="Erzeugt neuronale Offline-Arabisch-MP3-Clips fuer Web-PWA")
    parser.add_argument("--force", action="store_true", help="Ersetzt vorhandene MP3-Clips neu (z. B. Upgrade auf Neural-Stimmen)")
    parser.add_argument("--max-words", type=int, default=1000, help="Anzahl Basiswoerter fuer --generate-voice")
    args = parser.parse_args()

    root = Path(__file__).resolve().parent.parent
    sfx_files = generate_default_sfx(root)
    csv_path, row_count = export_recording_script(root)
    print(f"SFX erzeugt: {len(sfx_files)} Dateien in assets/audio/sfx/")
    print(f"Aufnahmeskript erzeugt: {csv_path.relative_to(root)} ({row_count} Sprach-Eintraege)")

    if args.generate_voice:
        mpath, total = generate_offline_arabic_voice_pack(root, max_words=args.max_words, force=args.force)
        print(f"Neuronales Offline-Arabisch-Audio bereit: {total} Clips -> {mpath.relative_to(root)}")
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


