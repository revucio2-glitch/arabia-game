#!/usr/bin/env python3
"""
Baut web_preview/index.html direkt aus data/generated/content_bundle.json und web_preview/template.html.
Garantiert 100 % Datensynchronitaet zwischen Godot 4 und der 3D-Web-Edition.
"""

from __future__ import annotations

import json
from pathlib import Path


def build_web_edition(project_root: Path) -> Path:
    bundle = json.loads((project_root / "data" / "generated" / "content_bundle.json").read_text(encoding="utf-8"))
    template = (project_root / "web_preview" / "template.html").read_text(encoding="utf-8")

    # Kompaktes JSON sicher gegen </script>-Injection einbetten
    safe_json = json.dumps(bundle, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    html = template.replace("__ARABIA_BUNDLE_JSON__", safe_json)

    out_path = project_root / "web_preview" / "index.html"
    out_path.write_text(html, encoding="utf-8")
    return out_path


if __name__ == "__main__":
    root = Path(__file__).resolve().parent.parent
    out = build_web_edition(root)
    print(f"3D-Web-Edition gebaut: {out} ({out.stat().st_size // 1024} KB)")
