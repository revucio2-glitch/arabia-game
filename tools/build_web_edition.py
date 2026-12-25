#!/usr/bin/env python3
"""
ARABIA - Die verlorene Sprache
Kompiliert web_preview/index.html (und optional eine vollstaendig inlined Single-File-Fassung
fuer das Vorschau-Artifact) direkt aus data/generated/content_bundle.json + web_preview/scenes/*.jpg.
"""

from __future__ import annotations

import argparse
import base64
import json
from pathlib import Path

SCENE_KEYS = (
    "stadt", "basar", "karawanserei", "apotheke", "oase", "garten",
    "hafen", "bergdorf", "insel", "salzsee", "wueste", "schmiede",
    "palast", "universitaet", "observatorium", "schlucht", "zitadelle", "himmelsbruecke",
)


def build_web_edition(
    project_root: Path,
    inline_scenes: bool = False,
    output_path: Path | None = None,
) -> Path:
    bundle_path = project_root / "data" / "generated" / "content_bundle.json"
    template_path = project_root / "web_preview" / "template.html"
    scenes_dir = project_root / "web_preview" / "scenes"
    out_path = output_path or (project_root / "web_preview" / "index.html")

    if not bundle_path.is_file():
        raise FileNotFoundError(f"Bundle fehlt: {bundle_path}. Bitte erst tools/build_content_db.py ausfuehren.")

    bundle = json.loads(bundle_path.read_text(encoding="utf-8"))
    template = template_path.read_text(encoding="utf-8")

    scene_urls: dict[str, str] = {}
    for key in SCENE_KEYS:
        img_path = scenes_dir / f"{key}.jpg"
        if not img_path.is_file():
            raise FileNotFoundError(f"Szenenbild fehlt: {img_path}")
        if inline_scenes:
            b64 = base64.b64encode(img_path.read_bytes()).decode("ascii")
            scene_urls[key] = f"data:image/jpeg;base64,{b64}"
        else:
            scene_urls[key] = f"scenes/{key}.jpg"

    bundle_js = json.dumps(bundle, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    scenes_js = json.dumps(scene_urls, ensure_ascii=False, separators=(",", ":"))

    if "__ARABIA_BUNDLE_JSON__" not in template:
        raise ValueError("Platzhalter __ARABIA_BUNDLE_JSON__ fehlt in web_preview/template.html")
    if "__ARABIA_SCENES_JSON__" not in template:
        raise ValueError("Platzhalter __ARABIA_SCENES_JSON__ fehlt in web_preview/template.html")

    html = template.replace("__ARABIA_BUNDLE_JSON__", bundle_js).replace("__ARABIA_SCENES_JSON__", scenes_js)
    out_path.write_text(html, encoding="utf-8")
    return out_path


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="ARABIA 3D-Web-Edition Builder")
    parser.add_argument("--inline-scenes", action="store_true", help="Bettet alle 6 Szenenbilder als Base64 in die HTML-Datei ein")
    parser.add_argument("--output", type=Path, default=None, help="Optionaler Zielpfad")
    args = parser.parse_args()

    root = Path(__file__).resolve().parent.parent
    out = build_web_edition(root, inline_scenes=args.inline_scenes, output_path=args.output)
    print(f"3D-Web-Edition gebaut: {out} ({out.stat().st_size // 1024} KB)")
