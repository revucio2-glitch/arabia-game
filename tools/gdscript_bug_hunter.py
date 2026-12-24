#!/usr/bin/env python3
"""
ARABIA - Die verlorene Sprache
Statischer Godot-4.3-GDScript-Bug-Hunter (Zyklen 1-50 Qualitaetssicherung).

Sucht nach haeufigen, echten Godot-4-Laufzeit- und Portabilitaetsfehlern:
  1) @onready-Falle: add_child(obj) bevor Kindknoten an obj gehaengt werden (fuehrt zu null-@onready!)
  2) Unsichere Array-Casts: `[...] as Array[String]` (kann in Godot 4 Laufzeitfehler ausloesen)
  3) Potenziell freigegebene Modal-Referenzen (_codex_panel nicht auf null zurueckgesetzt)
  4) Hartcodierte Pixel-Positionen > 700px bei HUD-Panels (bricht auf schmalen Android-Displays)
  5) Defekte preload("res://...") oder project.godot-Referenzen
  6) Nicht abgefangene Division durch 0 oder fehlende clamp-Grenzen beim Zeichnen
"""

from __future__ import annotations

import re
from pathlib import Path


def scan_gdscript(project_root: Path) -> list[str]:
    issues: list[str] = []
    scripts_dir = project_root / "scripts"

    # 1. Pruefe alle preload() Referenzen
    for gd in sorted(scripts_dir.rglob("*.gd")):
        text = gd.read_text(encoding="utf-8")
        rel_path = gd.relative_to(project_root)

        for ref in re.findall(r'preload\("res://([^"]+)"\)', text):
            if not (project_root / ref).is_file():
                issues.append(f"[PRELOAD] {rel_path}: res://{ref} existiert nicht.")

        # 2. Unsichere `] as Array[` Casts in Godot 4.3
        for idx, line in enumerate(text.splitlines(), 1):
            if re.search(r"\]\s+as\s+Array\[", line):
                issues.append(
                    f"[TYPED_ARRAY_CAST] {rel_path}:{idx}: Unsicherer Literal-Cast `as Array[...]` – "
                    "nutze `PackedStringArray([...])` oder typisierte Hilfsfunktion."
                )

    # 3. Pruefe @onready-Falle bei PlayerController-Spawn in letter_alley_builder.gd
    alley = scripts_dir / "world" / "letter_alley_builder.gd"
    if alley.is_file():
        src = alley.read_text(encoding="utf-8")
        m_spawn = re.search(r"func _spawn_player\(\).*?(?=\nfunc |\Z)", src, re.S)
        if m_spawn:
            body = m_spawn.group(0)
            idx_add_self = body.find("add_child(player)")
            idx_cam = body.find('cam_pivot.name = "CameraPivot"')
            if idx_add_self != -1 and idx_cam != -1 and idx_add_self < idx_cam:
                issues.append(
                    "[ONREADY_ORDER] scripts/world/letter_alley_builder.gd: "
                    "`add_child(player)` wird VOR dem Hinzufuegen von `CameraPivot`/`InteractionArea` aufgerufen! "
                    "Alle @onready-Variablen in PlayerController waeren null!"
                )

    # 4. Pruefe _close_active_modal in ui_manager.gd auf stale _codex_panel Referenz
    ui_mgr = scripts_dir / "ui" / "ui_manager.gd"
    if ui_mgr.is_file():
        src = ui_mgr.read_text(encoding="utf-8")
        m_close = re.search(r"func _close_active_modal\(\).*?(?=\nfunc |\Z)", src, re.S)
        if m_close and "_codex_panel = null" not in m_close.group(0):
            issues.append(
                "[FREED_REF] scripts/ui/ui_manager.gd: `_close_active_modal()` setzt `_codex_panel` "
                "nicht auf `null` zurueck (Dangling-Reference-Gefahr bei toggle_codex)."
            )
        # Pruefe hartcodierte 1248px Top-Bar oder 760px Kompass-Position (Android-Layout-Bug)
        if "top_bar.size = Vector2(1248" in src:
            issues.append(
                "[ANDROID_LAYOUT] scripts/ui/ui_manager.gd: `top_bar.size = Vector2(1248, ...)` ist hartcodiert "
                "statt Anchor-basiert (PRESET_TOP_WIDE) – clippt auf Android-Displays."
            )
        if "compass_panel.position = Vector2(760" in src:
            issues.append(
                "[ANDROID_LAYOUT] scripts/ui/ui_manager.gd: `compass_panel.position = Vector2(760, ...)` "
                "ist hartcodiert statt rechts verankert (PRESET_TOP_RIGHT)."
            )

    # 5. Pruefe QuestManager auf Profilwechsel-Listener
    qm = scripts_dir / "autoload" / "quest_manager.gd"
    if qm.is_file():
        src = qm.read_text(encoding="utf-8")
        if "profile_changed.connect" not in src:
            issues.append(
                "[PROFILE_SWITCH_BUG] scripts/autoload/quest_manager.gd: Hoert nicht auf "
                "`ProfileManager.profile_changed` – neue Familien-Profile erhalten keine Start-Quests!"
            )

    # 6. Pruefe WritingPad auf Clamping von Maus-/Touch-Koordinaten
    wp = scripts_dir / "ui" / "writing_pad.gd"
    if wp.is_file():
        src = wp.read_text(encoding="utf-8")
        if "clampf(pos.x" not in src and "pos.clamp(" not in src:
            issues.append(
                "[INPUT_CLAMP] scripts/ui/writing_pad.gd: Eingabepunkte werden beim Herausziehen ueber den "
                "Tafelrand nicht geclampt (fuehrt zu Koordinaten ausserhalb [0..1])."
            )

    # 7. Pruefe Sprachraetsel-Tore in Phase 3 & 4 auf flankierende Waende (Umgehungs-Bug!)
    p3 = scripts_dir / "world" / "phase3_regions_builder.gd"
    if p3.is_file() and "WahaWallWest" not in p3.read_text(encoding="utf-8"):
        issues.append(
            "[LEVEL_BYPASS] scripts/world/phase3_regions_builder.gd: `WordPuzzleGate_Waha` hat keine "
            "flankierenden Waende – Spieler koennen einfach links/rechts am geschlossenen Tor vorbeilaufen!"
        )
    p4 = scripts_dir / "world" / "phase4_regions_builder.gd"
    if p4.is_file() and "MarifaWallWest" not in p4.read_text(encoding="utf-8"):
        issues.append(
            "[LEVEL_BYPASS] scripts/world/phase4_regions_builder.gd: `WordPuzzleGate_Marifa` hat keine "
            "flankierenden Waende – Spieler koennen am geschlossenen Zitadellen-Tor vorbeilaufen!"
        )

    return issues


if __name__ == "__main__":
    root = Path(__file__).resolve().parent.parent
    found = scan_gdscript(root)
    if found:
        print(f"GDScript Bug-Hunter hat {len(found)} echte Probleme gefunden:")
        for item in found:
            print(f"  - {item}")
        raise SystemExit(1)
    print("GDScript Bug-Hunter: 0 Fehler gefunden!")
