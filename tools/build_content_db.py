#!/usr/bin/env python3
"""
ARABIA - Die verlorene Sprache
Offline Content Build & Validation Pipeline.

Liest die kuratierten JSON-Quelldaten unter data/source/, prueft sprachliche und
strukturelle Konsistenz (28 Buchstaben, Harakat-Bereinigung, Referenzen, Strichpfade)
und erzeugt:
  1) data/arabia_content.db         (SQLite-Datenbank nach database/schema.sql)
  2) data/generated/content_bundle.json (direkt durch Godot 4 ohne Zusatz-Plugin ladbar)
"""

from __future__ import annotations

import json
import re
import sqlite3
from pathlib import Path
from typing import Any

# Unicode-Bereich fuer arabische Harakat / Tashkeel + Tatweel
HARAKAT_PATTERN = re.compile(r"[\u064B-\u065F\u0670\u06D6-\u06ED]")


def strip_harakat(text: str) -> str:
    """Entfernt arabische Vokalzeichen (Harakat/Tashkeel) fuer Suche und B2/C1-Lesemodus."""
    return HARAKAT_PATTERN.sub("", text)


def validate_letters(letters: list[dict[str, Any]]) -> None:
    if len(letters) != 28:
        raise ValueError(f"Erwartet 28 arabische Grundbuchstaben, gefunden: {len(letters)}")

    seen_ids: set[str] = set()
    seen_orders: set[int] = set()
    for letter in letters:
        lid = letter["id"]
        if lid in seen_ids:
            raise ValueError(f"Doppelte Buchstaben-ID: {lid}")
        seen_ids.add(lid)

        order = int(letter["order_index"])
        if order in seen_orders or not (1 <= order <= 28):
            raise ValueError(f"Ungueltiger order_index bei {lid}: {order}")
        seen_orders.add(order)

        strokes = letter.get("stroke_guide", [])
        if not strokes:
            raise ValueError(f"Buchstabe {lid} hat keinen stroke_guide.")
        for stroke in strokes:
            if len(stroke) < 2:
                raise ValueError(f"Strich in {lid} benoetigt mindestens 2 Punkte.")
            for x, y in stroke:
                if not (0.0 <= x <= 1.0 and 0.0 <= y <= 1.0):
                    raise ValueError(f"Normierte Strichkoordinate ausserhalb [0,1] in {lid}: ({x}, {y})")


def validate_vocabulary(vocab: list[dict[str, Any]]) -> None:
    seen_ids: set[str] = set()
    valid_cefr = {"A0", "A1", "A2", "B1", "B2", "C1"}
    for entry in vocab:
        vid = entry["id"]
        if vid in seen_ids:
            raise ValueError(f"Doppelte Vokabel-ID: {vid}")
        seen_ids.add(vid)
        if entry["cefr"] not in valid_cefr:
            raise ValueError(f"Ungueltige CEFR-Stufe in {vid}: {entry['cefr']}")
        if not entry["arabic_vocalized"].strip():
            raise ValueError(f"Leeres arabisches Wort in {vid}")
        entry["arabic_unvocalized"] = strip_harakat(entry["arabic_vocalized"])


def validate_dialogues_and_quests(
    data: dict[str, Any], vocab_ids: set[str]
) -> None:
    for dlg in data["dialogues"]:
        node_ids = {node["id"] for node in dlg["nodes"]}
        if dlg["entry_node_id"] not in node_ids:
            raise ValueError(f"Dialog {dlg['id']}: entry_node_id {dlg['entry_node_id']} existiert nicht.")
        for node in dlg["nodes"]:
            for opt in node.get("options", []):
                nxt = opt.get("next_node_id")
                if nxt and nxt not in node_ids:
                    raise ValueError(f"Option {opt['id']}: next_node_id {nxt} fehlt in {dlg['id']}.")
                reward_vid = opt.get("reward_vocab_id")
                if reward_vid and reward_vid not in vocab_ids:
                    raise ValueError(f"Option {opt['id']}: unbekannte reward_vocab_id {reward_vid}.")

    for quest in data["quests"]:
        if not quest.get("steps"):
            raise ValueError(f"Quest {quest['id']} hat keine Schritte.")


def build(project_root: Path) -> dict[str, int]:
    source_dir = project_root / "data" / "source"
    generated_dir = project_root / "data" / "generated"
    generated_dir.mkdir(parents=True, exist_ok=True)

    schema_sql = (project_root / "database" / "schema.sql").read_text(encoding="utf-8")
    letters = json.loads((source_dir / "letters_a0.json").read_text(encoding="utf-8"))
    vocab = json.loads((source_dir / "vocabulary_a0_a1.json").read_text(encoding="utf-8"))
    dq = json.loads((source_dir / "dialogues_quests_phase1.json").read_text(encoding="utf-8"))

    validate_letters(letters)
    validate_vocabulary(vocab)
    validate_dialogues_and_quests(dq, {v["id"] for v in vocab})

    db_path = project_root / "data" / "arabia_content.db"
    if db_path.exists():
        db_path.unlink()

    conn = sqlite3.connect(db_path)
    try:
        conn.executescript(schema_sql)

        for l in letters:
            conn.execute(
                """
                INSERT INTO letters (
                    id, order_index, group_id, group_name_de, name_ar, name_de,
                    transliteration, form_isolated, form_initial, form_medial, form_final,
                    connects_left, dot_count, dot_position, pronunciation_de,
                    kid_tip_de, adult_note_de, example_word_ar, example_word_de,
                    stroke_guide_json, audio_id
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    l["id"], l["order_index"], l["group_id"], l["group_name_de"],
                    l["name_ar"], l["name_de"], l["transliteration"],
                    l["form_isolated"], l["form_initial"], l["form_medial"], l["form_final"],
                    int(l["connects_left"]), int(l["dot_count"]), l["dot_position"],
                    l["pronunciation_de"], l["kid_tip_de"], l["adult_note_de"],
                    l["example_word_ar"], l["example_word_de"],
                    json.dumps(l["stroke_guide"], ensure_ascii=False),
                    l["audio_id"],
                ),
            )

        for v in vocab:
            conn.execute(
                """
                INSERT INTO vocabulary (
                    id, cefr, region_id, category, arabic_vocalized, arabic_unvocalized,
                    german, transliteration, part_of_speech, gender, root_ar, plural_ar,
                    example_ar_vocalized, example_de, grammar_note_de, audio_id
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    v["id"], v["cefr"], v["region_id"], v["category"],
                    v["arabic_vocalized"], v["arabic_unvocalized"], v["german"],
                    v["transliteration"], v["part_of_speech"], v["gender"],
                    v.get("root_ar", ""), v.get("plural_ar", ""),
                    v["example_ar_vocalized"], v["example_de"],
                    v.get("grammar_note_de", ""), v["audio_id"],
                ),
            )

        for dlg in dq["dialogues"]:
            conn.execute(
                """
                INSERT INTO dialogues (
                    id, npc_id, npc_name_de, npc_name_ar, region_id, cefr, title_de, entry_node_id
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    dlg["id"], dlg["npc_id"], dlg["npc_name_de"], dlg["npc_name_ar"],
                    dlg["region_id"], dlg["cefr"], dlg["title_de"], dlg["entry_node_id"],
                ),
            )
            for node in dlg["nodes"]:
                conn.execute(
                    """
                    INSERT INTO dialogue_nodes (
                        id, dialogue_id, speaker, arabic_vocalized, german_translation,
                        transliteration, audio_id, is_end
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        node["id"], dlg["id"], node["speaker"], node["arabic_vocalized"],
                        node["german_translation"], node["transliteration"],
                        node["audio_id"], int(node.get("is_end", 0)),
                    ),
                )
                for opt in node.get("options", []):
                    conn.execute(
                        """
                        INSERT INTO dialogue_options (
                            id, node_id, arabic_vocalized, german_hint, transliteration,
                            is_correct, feedback_de, next_node_id, reward_vocab_id
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (
                            opt["id"], node["id"], opt["arabic_vocalized"], opt["german_hint"],
                            opt["transliteration"], int(opt["is_correct"]), opt["feedback_de"],
                            opt.get("next_node_id"), opt.get("reward_vocab_id"),
                        ),
                    )

        for q in dq["quests"]:
            conn.execute(
                """
                INSERT INTO quests (
                    id, region_id, cefr, quest_type, title_de, title_ar,
                    description_kid_de, description_adult_de, reward_xp, reward_coins
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    q["id"], q["region_id"], q["cefr"], q["quest_type"],
                    q["title_de"], q["title_ar"], q["description_kid_de"],
                    q["description_adult_de"], int(q["reward_xp"]), int(q["reward_coins"]),
                ),
            )
            for s in q["steps"]:
                conn.execute(
                    """
                    INSERT INTO quest_steps (
                        id, quest_id, step_order, objective_type, target_id,
                        required_count, description_de
                    ) VALUES (?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        s["id"], q["id"], int(s["step_order"]), s["objective_type"],
                        s["target_id"], int(s["required_count"]), s["description_de"],
                    ),
                )

        conn.commit()
    finally:
        conn.close()

    bundle = {
        "schema_version": 1,
        "language_direction": "de->ar-MSA",
        "letters": letters,
        "vocabulary": vocab,
        "dialogues": dq["dialogues"],
        "quests": dq["quests"],
    }
    bundle_path = generated_dir / "content_bundle.json"
    bundle_path.write_text(json.dumps(bundle, ensure_ascii=False, indent=2), encoding="utf-8")

    return {
        "letters": len(letters),
        "vocabulary": len(vocab),
        "dialogues": len(dq["dialogues"]),
        "quests": len(dq["quests"]),
    }


if __name__ == "__main__":
    root = Path(__file__).resolve().parent.parent
    stats = build(root)
    print(
        f"Build erfolgreich: {stats['letters']} Buchstaben, {stats['vocabulary']} Vokabeln, "
        f"{stats['dialogues']} Dialoge, {stats['quests']} Quests -> SQLite & JSON erzeugt."
    )
