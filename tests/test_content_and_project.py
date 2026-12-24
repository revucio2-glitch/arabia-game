import json
import re
import sqlite3
import sys
import unittest
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT / "tools"))

import build_content_db  # noqa: E402


class TestArabiaContentAndProject(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.stats = build_content_db.build(PROJECT_ROOT)
        cls.db_path = PROJECT_ROOT / "data" / "arabia_content.db"
        cls.bundle_path = PROJECT_ROOT / "data" / "generated" / "content_bundle.json"

    def test_build_outputs_exist(self) -> None:
        self.assertTrue(self.db_path.is_file(), "SQLite-Datenbank fehlt.")
        self.assertTrue(self.bundle_path.is_file(), "Godot-JSON-Bundle fehlt.")
        self.assertEqual(self.stats["letters"], 28)
        self.assertGreaterEqual(self.stats["vocabulary"], 25)
        self.assertGreaterEqual(self.stats["dialogues"], 2)
        self.assertGreaterEqual(self.stats["quests"], 2)

    def test_sqlite_alphabet_completeness(self) -> None:
        conn = sqlite3.connect(self.db_path)
        try:
            rows = conn.execute(
                "SELECT id, order_index, form_isolated, form_initial, form_medial, form_final, connects_left FROM letters ORDER BY order_index"
            ).fetchall()
            self.assertEqual(len(rows), 28)
            orders = [r[1] for r in rows]
            self.assertEqual(orders, list(range(1, 29)))

            non_connectors = {r[0] for r in rows if r[6] == 0}
            self.assertEqual(non_connectors, {"alif", "dal", "dhal", "ra", "zay", "waw"})
        finally:
            conn.close()

    def test_harakat_stripping(self) -> None:
        self.assertEqual(build_content_db.strip_harakat("بَابٌ"), "باب")
        self.assertEqual(build_content_db.strip_harakat("السَّلَامُ عَلَيْكُمْ"), "السلام عليكم")
        self.assertEqual(build_content_db.strip_harakat("مَدِينَةٌ"), "مدينة")

    def test_dialogues_have_constructive_error_feedback(self) -> None:
        bundle = json.loads(self.bundle_path.read_text(encoding="utf-8"))
        for dlg in bundle["dialogues"]:
            for node in dlg["nodes"]:
                options = node.get("options", [])
                if not options:
                    continue
                self.assertTrue(
                    any(opt["is_correct"] == 1 for opt in options),
                    f"Knoten {node['id']} hat keine richtige Antwort.",
                )
                for opt in options:
                    self.assertTrue(
                        len(opt.get("feedback_de", "").strip()) >= 15,
                        f"Option {opt['id']} benoetigt hilfreiches deutsches Feedback.",
                    )

    def test_godot_project_references_exist(self) -> None:
        proj_text = (PROJECT_ROOT / "project.godot").read_text(encoding="utf-8")

        # Pruefe Hauptszene und alle Autoload-Pfade
        res_refs = re.findall(r'res://([A-Za-z0-9_./-]+)', proj_text)
        self.assertGreater(len(res_refs), 5)
        for rel in res_refs:
            full = PROJECT_ROOT / rel
            self.assertTrue(full.is_file(), f"In project.godot referenzierte Datei fehlt: res://{rel}")

        # Pruefe alle preload("res://...") in allen GDScript-Dateien
        for gd_file in (PROJECT_ROOT / "scripts").rglob("*.gd"):
            text = gd_file.read_text(encoding="utf-8")
            for rel in re.findall(r'preload\("res://([^"]+)"\)', text):
                self.assertTrue(
                    (PROJECT_ROOT / rel).is_file(),
                    f"Defekter preload in {gd_file.name}: res://{rel}",
                )

    def test_android_export_is_strictly_offline(self) -> None:
        export_cfg = (PROJECT_ROOT / "export_presets.cfg").read_text(encoding="utf-8")
        self.assertIn("permissions/internet=false", export_cfg)


if __name__ == "__main__":
    unittest.main()
