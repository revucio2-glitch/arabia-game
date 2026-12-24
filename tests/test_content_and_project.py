import csv
import json
import re
import sqlite3
import sys
import unittest
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT / "tools"))

import arabic_qa_audit  # noqa: E402
import audio_pipeline  # noqa: E402
import build_content_db  # noqa: E402


class TestArabiaContentAndProject(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.stats = build_content_db.build(PROJECT_ROOT)
        cls.sfx_files = audio_pipeline.generate_default_sfx(PROJECT_ROOT)
        cls.recording_csv, cls.recording_rows = audio_pipeline.export_recording_script(PROJECT_ROOT)
        cls.db_path = PROJECT_ROOT / "data" / "arabia_content.db"
        cls.bundle_path = PROJECT_ROOT / "data" / "generated" / "content_bundle.json"

    def test_arabic_linguistic_qa_passes(self) -> None:
        errors, _warnings, summary = arabic_qa_audit.run_audit(PROJECT_ROOT)
        self.assertEqual(errors, [], f"Arabisch-QA-Audit meldet Fehler: {errors}")
        self.assertGreaterEqual(summary["vocabulary"], 200)
        self.assertTrue((PROJECT_ROOT / "docs" / "QA_AUDIT_REPORT.md").is_file())

    def test_phase4_full_a0_to_c1_scale(self) -> None:
        self.assertTrue(self.db_path.is_file(), "SQLite-Datenbank fehlt.")
        self.assertTrue(self.bundle_path.is_file(), "Godot-JSON-Bundle fehlt.")
        self.assertEqual(self.stats["letters"], 28)
        self.assertGreaterEqual(self.stats["vocabulary"], 200)
        self.assertGreaterEqual(self.stats["word_families"], 14)
        self.assertGreaterEqual(self.stats["dialogues"], 16)
        self.assertGreaterEqual(self.stats["quests"], 20)
        self.assertGreaterEqual(self.stats["recipes"], 3)
        self.assertGreaterEqual(self.stats["furniture"], 6)
        self.assertGreaterEqual(self.stats["library_stories"], 5)

    def test_all_six_cefr_levels_covered(self) -> None:
        bundle = json.loads(self.bundle_path.read_text(encoding="utf-8"))
        cefr_present = {v["cefr"] for v in bundle["vocabulary"]}
        self.assertEqual(cefr_present, {"A0", "A1", "A2", "B1", "B2", "C1"})

        story_cefr = {st["cefr"] for st in bundle["library_stories"]}
        self.assertEqual(story_cefr, {"A1", "A2", "B1", "B2", "C1"})

    def test_sqlite_alphabet_and_all_tables(self) -> None:
        conn = sqlite3.connect(self.db_path)
        try:
            rows = conn.execute(
                "SELECT id, order_index, connects_left FROM letters ORDER BY order_index"
            ).fetchall()
            self.assertEqual(len(rows), 28)
            self.assertEqual([r[1] for r in rows], list(range(1, 29)))
            non_connectors = {r[0] for r in rows if r[2] == 0}
            self.assertEqual(non_connectors, {"alif", "dal", "dhal", "ra", "zay", "waw"})

            self.assertGreaterEqual(conn.execute("SELECT COUNT(*) FROM recipes").fetchone()[0], 3)
            self.assertGreaterEqual(conn.execute("SELECT COUNT(*) FROM furniture").fetchone()[0], 6)
            self.assertGreaterEqual(conn.execute("SELECT COUNT(*) FROM library_stories").fetchone()[0], 5)
        finally:
            conn.close()

    def test_word_families_contain_ktb_root(self) -> None:
        bundle = json.loads(self.bundle_path.read_text(encoding="utf-8"))
        roots = {wf["root_ar"]: wf["vocab_ids"] for wf in bundle["word_families"]}
        self.assertIn("ك ت ب", roots)
        self.assertGreaterEqual(len(roots["ك ت ب"]), 6)

    def test_all_28_letters_placed_in_3d_city(self) -> None:
        bundle = json.loads(self.bundle_path.read_text(encoding="utf-8"))
        builder_src = (PROJECT_ROOT / "scripts" / "world" / "letter_alley_builder.gd").read_text(encoding="utf-8")
        for letter in bundle["letters"]:
            self.assertIn(
                f'"{letter["id"]}": Vector3(',
                builder_src,
                f"Buchstaben-Tafel fuer {letter['id']} fehlt in der 3D-Szene.",
            )

    def test_audio_pipeline_outputs(self) -> None:
        self.assertEqual(len(self.sfx_files), 9)
        for p in self.sfx_files:
            self.assertTrue(p.is_file() and p.stat().st_size > 1000)
        self.assertTrue(self.recording_csv.is_file())
        self.assertGreaterEqual(self.recording_rows, 270)
        with self.recording_csv.open("r", encoding="utf-8") as f:
            rows = list(csv.DictReader(f))
        self.assertEqual(len(rows), self.recording_rows)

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
        res_refs = re.findall(r'res://([A-Za-z0-9_./-]+)', proj_text)
        self.assertGreater(len(res_refs), 6)
        for rel in res_refs:
            full = PROJECT_ROOT / rel
            self.assertTrue(full.is_file(), f"In project.godot referenzierte Datei fehlt: res://{rel}")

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
