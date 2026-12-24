#!/usr/bin/env python3
"""
ARABIA - Die verlorene Sprache (Phase 5)
Ein-Klick Offline Release-Validator & Export-Helfer fuer PC (Windows/Linux) und Android.

Verwendung:
    python3 tools/package_release.py               # Vollstaendiger Pre-Release-Check
    python3 tools/package_release.py --export      # Zusaetzlich Godot-Headless-Exports (falls godot im PATH)
"""

from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def run_step(label: str, cmd: list[str]) -> None:
    print(f"\n==> {label}")
    res = subprocess.run(cmd, cwd=ROOT)
    if res.returncode != 0:
        raise SystemExit(f"FEHLGESCHLAGEN bei Schritt: {label}")


def main() -> None:
    parser = argparse.ArgumentParser(description="ARABIA Release-Validator & Export-Pipeline")
    parser.add_argument("--export", action="store_true", help="Fuehrt Godot-Exports fuer PC & Android aus")
    args = parser.parse_args()

    py = sys.executable
    run_step("1/5 Offline SQLite & JSON Inhalts-Bundle bauen", [py, "tools/build_content_db.py"])
    run_step("2/5 Offline SFX & Sprecher-Aufnahmeskript erzeugen", [py, "tools/audio_pipeline.py"])
    run_step("3/5 Sprachwissenschaftliches & technisches QA-Audit", [py, "tools/arabic_qa_audit.py"])
    run_step("4/5 Python-Skripte Syntaxpruefung", [py, "-m", "py_compile", "tools/build_content_db.py", "tools/audio_pipeline.py", "tools/arabic_qa_audit.py", "tools/package_release.py", "tools/blender_generate_modular_kit.py", "tools/blender_generate_phase3_kit.py", "tools/blender_generate_phase4_kit.py"])
    run_step("5/5 Automatisierte Test-Suite", [py, "-m", "unittest", "discover", "-s", "tests", "-v"])

    if args.export:
        godot_bin = shutil.which("godot4") or shutil.which("godot")
        if not godot_bin:
            raise SystemExit("Godot 4 Binary nicht im PATH gefunden. Bitte lokal auf deinem PC mit Godot 4.3+ ausfuehren.")
        for preset, out_rel in [
            ("Windows Desktop", "builds/windows/arabia.exe"),
            ("Linux", "builds/linux/arabia.x86_64"),
            ("Android", "builds/android/arabia-offline.apk"),
        ]:
            out_path = ROOT / out_rel
            out_path.parent.mkdir(parents=True, exist_ok=True)
            run_step(f"Godot Export: {preset}", [godot_bin, "--headless", "--export-release", preset, str(out_path)])

    print("\nRELEASE-CHECK ERFOLGREICH ABGESCHLOSSEN! Bereit fuer Godot-4-Export (PC & Android).")


if __name__ == "__main__":
    main()
