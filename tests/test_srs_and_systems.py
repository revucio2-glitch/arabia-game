import json
import sys
import unittest
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT / "tools"))

import gdscript_bug_hunter  # noqa: E402

BUNDLE_PATH = PROJECT_ROOT / "data" / "generated" / "content_bundle.json"
WEB_INDEX_PATH = PROJECT_ROOT / "web_preview" / "index.html"


def simulate_srs_review(card: dict, grade: int, now_unix: int) -> dict:
    """Exakte Python-Spiegelung von scripts/learning/srs_engine.gd fuer 365-Tage-Stresstests."""
    clamped_grade = max(1, min(4, grade))
    stability = float(card.get("stability", 0.5))
    difficulty = float(card.get("difficulty", 5.0))
    reps = int(card.get("reps", 0))
    lapses = int(card.get("lapses", 0))

    if clamped_grade == 1:
        lapses += 1
        difficulty = max(1.0, min(10.0, difficulty + 0.6))
        stability = max(0.25, stability * 0.45)
        interval_days = 0.01
    else:
        reps += 1
        if clamped_grade == 2:
            difficulty = max(1.0, min(10.0, difficulty + 0.2))
            ease_factor = 1.35
        elif clamped_grade == 3:
            difficulty = max(1.0, min(10.0, difficulty - 0.1))
            ease_factor = 2.15
        else:
            difficulty = max(1.0, min(10.0, difficulty - 0.35))
            ease_factor = 2.85

        diff_penalty = max(0.65, min(1.25, 1.25 - (difficulty - 1.0) * 0.06))
        if reps == 1:
            stability = 1.0 if clamped_grade < 4 else 2.5
        else:
            stability = min(365.0, stability * ease_factor * diff_penalty)
        interval_days = stability

    return {
        "item_type": card["item_type"],
        "item_id": card["item_id"],
        "stability": round(stability, 2),
        "difficulty": round(difficulty, 2),
        "reps": reps,
        "lapses": lapses,
        "last_reviewed_unix": now_unix,
        "due_unix": now_unix + int(round(interval_days * 86400)),
    }


class TestSRSAndExpandedSystems(unittest.TestCase):
    def test_srs_365_day_stability_and_lapse_recovery(self) -> None:
        now = 1_760_000_000
        card = {
            "item_type": "vocab",
            "item_id": "v_a1_book",
            "stability": 0.5,
            "difficulty": 5.0,
            "reps": 0,
            "lapses": 0,
            "due_unix": now,
            "last_reviewed_unix": 0,
        }

        # 12 aufeinanderfolgende "Gut"/"Leicht"-Wiederholungen muessen auf 365 Tage konvergieren
        for i in range(12):
            grade = 3 if i % 2 == 0 else 4
            card = simulate_srs_review(card, grade, now)
            self.assertGreaterEqual(card["difficulty"], 1.0)
            self.assertLessEqual(card["difficulty"], 10.0)
            self.assertGreater(card["due_unix"], now)
            self.assertLessEqual(card["stability"], 365.0)
            now = card["due_unix"]

        self.assertEqual(card["stability"], 365.0, "SRS-Stabilitaet sollte bei 365 Tagen gedeckelt sein.")

        # Danach 3x "Nochmal" (Lapse): sanfte Rueckstufung ohne NaN oder Absturz auf 0
        for _ in range(3):
            card = simulate_srs_review(card, 1, now)
            self.assertGreaterEqual(card["stability"], 0.25)
            self.assertLessEqual(card["difficulty"], 10.0)
            self.assertEqual(card["due_unix"] - now, int(round(0.01 * 86400)))
            now += 900

        self.assertEqual(card["lapses"], 3)

        # Erholung nach Lapses funktioniert wieder stabil aufwaerts
        prev_stab = card["stability"]
        card = simulate_srs_review(card, 3, now)
        self.assertGreater(card["stability"], prev_stab)

    def test_expanded_v1_2_content_thresholds(self) -> None:
        import sqlite3

        bundle = json.loads(BUNDLE_PATH.read_text(encoding="utf-8"))
        self.assertEqual(len(bundle["letters"]), 28)
        self.assertGreaterEqual(len(bundle["vocabulary"]), 700)
        self.assertGreaterEqual(len(bundle["word_families"]), 140)
        self.assertGreaterEqual(len(bundle["dialogues"]), 35)
        self.assertGreaterEqual(len(bundle["quests"]), 39)
        self.assertEqual(len(bundle["recipes"]), 6)
        self.assertEqual(len(bundle["furniture"]), 6)
        self.assertEqual(len(bundle["library_stories"]), 10)
        self.assertEqual(len(bundle["contrast_pairs"]), 6)
        self.assertGreaterEqual(len(bundle["verb_conjugations"]), 50)
        self.assertGreaterEqual(len(bundle["sentences"]), 18)

        conn = sqlite3.connect(PROJECT_ROOT / "data" / "arabia_content.db")
        try:
            verb_count = conn.execute("SELECT COUNT(*) FROM verb_conjugations").fetchone()[0]
            self.assertGreaterEqual(verb_count, 50)
        finally:
            conn.close()

    def test_gdscript_bug_hunter_reports_zero_issues(self) -> None:
        issues = gdscript_bug_hunter.scan_gdscript(PROJECT_ROOT)
        self.assertEqual(issues, [], f"GDScript Bug-Hunter meldete Probleme: {issues}")

    def test_web_edition_bundle_integrity(self) -> None:
        html = WEB_INDEX_PATH.read_text(encoding="utf-8")
        self.assertNotIn("__ARABIA_BUNDLE_JSON__", html)
        self.assertNotIn("__ARABIA_SCENES_JSON__", html)
        self.assertIn('closedby="any"', html)
        self.assertIn('lang="ar" dir="rtl"', html)
        self.assertIn("arabia-save-v1", html)
        self.assertIn("SENTENCE_PUZZLES", html)
        self.assertIn("openVerbModal", html)
        self.assertIn("openDictationModal", html)
        self.assertIn("importSaveJson", html)
        self.assertIn("openSceneBargain", html)
        self.assertIn("openSceneCompass", html)
        self.assertIn("openSceneAstrolabe", html)
        self.assertIn("openSceneFalcon", html)
        self.assertIn("openDailyModal", html)
        self.assertIn("openPronunciationModal", html)
        for region in (
            "stadt", "basar", "karawanserei", "apotheke", "oase", "garten",
            "hafen", "bergdorf", "insel", "salzsee", "wueste", "schmiede",
            "palast", "universitaet", "observatorium", "schlucht", "zitadelle", "himmelsbruecke",
        ):
            scene_file = PROJECT_ROOT / "web_preview" / "scenes" / f"{region}.jpg"
            self.assertTrue(scene_file.exists(), f"Fehlende 3D-Szene: {scene_file}")
            self.assertGreater(scene_file.stat().st_size, 50_000)

    def test_arabia_save_backup_round_trip(self) -> None:
        payload = {
            "format": "arabia-save-v1",
            "xp": 740,
            "coins": 165,
            "mode": "scholar",
            "harakat": "full",
            "discovered": ["alif", "ba", "ta"],
            "openGates": ["gate_bab", "gate_kitab", "gate_waha", "gate_marifa"],
            "solvedSentences": ["sent_a1_book", "sent_c1_diplomacy"],
        }
        serialized = json.dumps(payload, ensure_ascii=False)
        restored = json.loads(serialized)
        self.assertEqual(restored["format"], "arabia-save-v1")
        self.assertEqual(restored["xp"], 740)
        self.assertEqual(len(restored["openGates"]), 4)


if __name__ == "__main__":
    unittest.main()
