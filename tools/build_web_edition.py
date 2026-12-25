#!/usr/bin/env python3
"""
ARABIA - Die verlorene Sprache
Kompiliert web_preview/index.html (und optional eine vollstaendig inlined Single-File-Fassung
fuer das Vorschau-Artifact) aus:
  - web_preview/template.html
  - web_preview/src/{styles.css, regions.js, srs.js, audio.js, renderer.js, minigames.js, codex.js, app.js}
  - web_preview/fonts/Amiri-*.woff2
  - web_preview/audio/manifest.json
  - data/generated/content_bundle.json
  - web_preview/scenes/*.jpg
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

JS_MODULES = (
    "regions.js",
    "srs.js",
    "audio.js",
    "renderer.js",
    "minigames.js",
    "codex.js",
    "viewer3d.js",
    "world3d.js",
    "app.js",
)


def build_font_css(project_root: Path, inline_assets: bool) -> str:
    fonts_dir = project_root / "web_preview" / "fonts"
    specs = [
        ("Amiri", 400, fonts_dir / "Amiri-Regular.woff2", "fonts/Amiri-Regular.woff2"),
        ("Amiri", 700, fonts_dir / "Amiri-Bold.woff2", "fonts/Amiri-Bold.woff2"),
    ]
    rules: list[str] = []
    for family, weight, path, rel in specs:
        if not path.is_file():
            continue
        if inline_assets:
            b64 = base64.b64encode(path.read_bytes()).decode("ascii")
            src = f"url('data:font/woff2;base64,{b64}') format('woff2')"
        else:
            src = f"url('{rel}') format('woff2')"
        rules.append(
            f"@font-face {{ font-family: '{family}'; font-style: normal; font-weight: {weight}; "
            f"font-display: swap; src: {src}; }}"
        )
    return "\n".join(rules)


def build_web_edition(
    project_root: Path,
    inline_scenes: bool = False,
    output_path: Path | None = None,
) -> Path:
    bundle_path = project_root / "data" / "generated" / "content_bundle.json"
    template_path = project_root / "web_preview" / "template.html"
    src_dir = project_root / "web_preview" / "src"
    scenes_dir = project_root / "web_preview" / "scenes"
    audio_manifest_path = project_root / "web_preview" / "audio" / "manifest.json"
    out_path = output_path or (project_root / "web_preview" / "index.html")

    if not bundle_path.is_file():
        raise FileNotFoundError(f"Bundle fehlt: {bundle_path}. Bitte erst tools/build_content_db.py ausfuehren.")

    bundle = json.loads(bundle_path.read_text(encoding="utf-8"))
    template = template_path.read_text(encoding="utf-8")

    # Modulares CSS & JS zusammenfuegen (Rueckwaertskompatibel, falls keine src-Dateien genutzt werden)
    if "__ARABIA_FONT_CSS__" in template:
        font_css = build_font_css(project_root, inline_assets=inline_scenes)
        template = template.replace("__ARABIA_FONT_CSS__", font_css)

    if "__ARABIA_CSS__" in template:
        css_text = (src_dir / "styles.css").read_text(encoding="utf-8")
        template = template.replace("__ARABIA_CSS__", css_text)

    if "__ARABIA_JS__" in template:
        js_parts = []
        for mod_name in JS_MODULES:
            mod_path = src_dir / mod_name
            if not mod_path.is_file():
                raise FileNotFoundError(f"Web-Modul fehlt: {mod_path}")
            js_parts.append(mod_path.read_text(encoding="utf-8"))
        template = template.replace("__ARABIA_JS__", "\n\n".join(js_parts))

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

    audio_map: dict[str, str] = {}
    if audio_manifest_path.is_file() and not inline_scenes:
        audio_map = json.loads(audio_manifest_path.read_text(encoding="utf-8"))

    bundle_js = json.dumps(bundle, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    scenes_js = json.dumps(scene_urls, ensure_ascii=False, separators=(",", ":"))
    audio_js = json.dumps(audio_map, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")

    if "__ARABIA_BUNDLE_JSON__" not in template:
        raise ValueError("Platzhalter __ARABIA_BUNDLE_JSON__ fehlt in web_preview/template.html / src/")
    if "__ARABIA_SCENES_JSON__" not in template:
        raise ValueError("Platzhalter __ARABIA_SCENES_JSON__ fehlt in web_preview/template.html / src/")

    html = (
        template
        .replace("__ARABIA_BUNDLE_JSON__", bundle_js)
        .replace("__ARABIA_SCENES_JSON__", scenes_js)
        .replace("__ARABIA_AUDIO_JSON__", audio_js)
    )
    out_path.write_text(html, encoding="utf-8")
    return out_path


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="ARABIA 3D-Web-Edition Builder")
    parser.add_argument("--inline-scenes", action="store_true", help="Bettet alle 18 Szenenbilder & Amiri-Font als Base64 in die HTML-Datei ein")
    parser.add_argument("--output", type=Path, default=None, help="Optionaler Zielpfad")
    args = parser.parse_args()

    root = Path(__file__).resolve().parent.parent
    out = build_web_edition(root, inline_scenes=args.inline_scenes, output_path=args.output)
    print(f"3D-Web-Edition gebaut: {out} ({out.stat().st_size // 1024} KB)")
