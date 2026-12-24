#!/usr/bin/env python3
"""
ARABIA - Die verlorene Sprache (Release v1.1.0)
Ein-Klick Offline Release-Validator, Bug-Hunter, Web-Edition-Builder & Export-Helfer
fuer PC (Windows/Linux) und Android.

Verwendung:
    python3 tools/package_release.py               # Vollstaendiger Pre-Release-Check (7 Stufen)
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
    run_step("1/7 Offline SQLite & JSON Inhalts-Bundle bauen", [py, "tools/build_content_db.py"])
    run_step("2/7 Offline SFX & Sprecher-Aufnahmeskript erzeugen", [py, "tools/audio_pipeline.py"])
    run_step("3/7 Sprachwissenschaftliches & technisches QA-Audit", [py, "tools/arabic_qa_audit.py"])
    run_step("4/7 Statischer GDScript-Bug-Hunter (Godot 4.3+)", [py, "tools/gdscript_bug_hunter.py"])
    run_step("5/7 5-Regionen 3D-Web-Edition kompilieren", [py, "tools/build_web_edition.py"])
    run_step(
        "6/7 Python-Toolchain Syntaxpruefung",
        [
            py,
            "-m",
            "py_compile",
            "tools/build_content_db.py",
            "tools/audio_pipeline.py",
            "tools/arabic_qa_audit.py",
            "tools/gdscript_bug_hunter.py",
            "tools/build_web_edition.py",
            "tools/package_release.py",
            "tools/blender_generate_modular_kit.py",
            "tools/blender_generate_phase3_kit.py",
            "tools/blender_generate_phase4_kit.py",
        ],
    )
    run_step("7/7 Automatisierte Test-Suite (Content + SRS Stress + Playwright E2E)", [py, "-m", "unittest", "discover", "-s", "tests", "-v"])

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

    print("\nRELEASE-CHECK (7/7 STUFEN) ERFOLGREICH ABGESCHLOSSEN! Bereit fuer Godot-4-Export (PC & Android).")


if __name__ == "__main__":
    main()
