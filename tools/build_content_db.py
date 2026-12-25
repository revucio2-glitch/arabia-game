#!/usr/bin/env python3
"""
ARABIA - Die verlorene Sprache
Offline Content Build & Validation Pipeline (Phase 0 -> Phase 4 erweiterbar).

Liest alle kuratierten JSON-Quelldaten unter data/source/:
  - letters_a0.json
  - vocabulary_*.json (alle Stufen automatisch zusammengefuehrt)
  - dialogues_quests_*.json (alle Phasen automatisch zusammengefuehrt)
  - recipes_and_furniture_a2.json

Erzeugt:
  1) data/arabia_content.db             (SQLite-Datenbank nach database/schema.sql)
  2) data/generated/content_bundle.json (direkt durch Godot 4 ohne Zusatz-Plugin ladbar)
"""

from __future__ import annotations

import json
import re
import sqlite3
from collections import defaultdict
from pathlib import Path
from typing import Any

HARAKAT_PATTERN = re.compile(r"[\u064B-\u065F\u0670\u06D6-\u06ED]")


def strip_harakat(text: str) -> str:
    """Entfernt arabische Vokalzeichen (Harakat/Tashkeel) fuer Suche und B1/B2/C1-Lesemodus."""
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
    dialogues: list[dict[str, Any]],
    quests: list[dict[str, Any]],
    vocab_ids: set[str],
) -> None:
    seen_dlg: set[str] = set()
    for dlg in dialogues:
        if dlg["id"] in seen_dlg:
            raise ValueError(f"Doppelte Dialog-ID: {dlg['id']}")
        seen_dlg.add(dlg["id"])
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

    seen_q: set[str] = set()
    for quest in quests:
        if quest["id"] in seen_q:
            raise ValueError(f"Doppelte Quest-ID: {quest['id']}")
        seen_q.add(quest["id"])
        if not quest.get("steps"):
            raise ValueError(f"Quest {quest['id']} hat keine Schritte.")


def validate_recipes_and_furniture(
    recipes: list[dict[str, Any]],
    furniture: list[dict[str, Any]],
    vocab_ids: set[str],
) -> None:
    for r in recipes:
        if not r.get("steps"):
            raise ValueError(f"Rezept {r['id']} hat keine Schritte.")
        for step in r["steps"]:
            choice_ids = {c["id"] for c in step.get("choices", [])}
            if step["expected_action"] not in choice_ids:
                raise ValueError(f"Rezept {r['id']} Schritt {step['step_order']}: expected_action fehlt in choices.")

    for f in furniture:
        vid = f.get("vocab_id")
        if vid and vid not in vocab_ids:
            raise ValueError(f"Moebelstueck {f['id']}: unbekannte vocab_id {vid}.")


def validate_library_stories(stories: list[dict[str, Any]]) -> None:
    seen: set[str] = set()
    for st in stories:
        sid = st["id"]
        if sid in seen:
            raise ValueError(f"Doppelte Story-ID: {sid}")
        seen.add(sid)
        st["text_ar_unvocalized"] = strip_harakat(st["text_ar_vocalized"])
        choices = st.get("choices", [])
        if not any(int(c.get("is_correct", 0)) == 1 for c in choices):
            raise ValueError(f"Story {sid} benoetigt mindestens eine korrekte Antwort.")


def validate_verb_conjugations(verbs: list[dict[str, Any]]) -> None:
    seen: set[str] = set()
    required_pronouns = {"أَنَا", "أَنْتَ", "أَنْتِ", "هُوَ", "هِيَ", "نَحْنُ"}
    for vb in verbs:
        vid = vb["id"]
        if vid in seen:
            raise ValueError(f"Doppelte Verb-ID: {vid}")
        seen.add(vid)
        for tense in ("present", "past"):
            forms = vb.get(tense, {})
            if not required_pronouns.issubset(forms.keys()):
                raise ValueError(f"Verb {vid} ({tense}) fehlen Pronomen: {required_pronouns - set(forms.keys())}")


def validate_sentences(sentences: list[dict[str, Any]]) -> None:
    seen: set[str] = set()
    valid_cefr = {"A0", "A1", "A2", "B1", "B2", "C1"}
    for item in sentences:
        sid = item["id"]
        if sid in seen:
            raise ValueError(f"Doppelte Satzbau-ID: {sid}")
        seen.add(sid)
        if item.get("cefr") not in valid_cefr:
            raise ValueError(f"Ungueltige CEFR-Stufe in Satz {sid}: {item.get('cefr')}")
        tokens = item.get("tokens_ar", [])
        if len(tokens) < 2:
            raise ValueError(f"Satz {sid} benoetigt mindestens 2 arabische Wortbausteine.")


def build(project_root: Path) -> dict[str, int]:
    source_dir = project_root / "data" / "source"
    generated_dir = project_root / "data" / "generated"
    generated_dir.mkdir(parents=True, exist_ok=True)

    schema_sql = (project_root / "database" / "schema.sql").read_text(encoding="utf-8")
    letters = json.loads((source_dir / "letters_a0.json").read_text(encoding="utf-8"))

    vocab: list[dict[str, Any]] = []
    for vf in sorted(source_dir.glob("vocabulary_*.json")):
        vocab.extend(json.loads(vf.read_text(encoding="utf-8")))

    dialogues: list[dict[str, Any]] = []
    quests: list[dict[str, Any]] = []
    for dqf in sorted(source_dir.glob("dialogues_quests_*.json")):
        payload = json.loads(dqf.read_text(encoding="utf-8"))
        dialogues.extend(payload.get("dialogues", []))
        quests.extend(payload.get("quests", []))

    recipes: list[dict[str, Any]] = []
    furniture: list[dict[str, Any]] = []
    rf_path = source_dir / "recipes_and_furniture_a2.json"
    if rf_path.is_file():
        rf_data = json.loads(rf_path.read_text(encoding="utf-8"))
        recipes = rf_data.get("recipes", [])
        furniture = rf_data.get("furniture", [])

    stories: list[dict[str, Any]] = []
    for sf in sorted(source_dir.glob("library_stories_*.json")):
        stories.extend(json.loads(sf.read_text(encoding="utf-8")))

    contrast_pairs: list[dict[str, Any]] = []
    for cf in sorted(source_dir.glob("contrast_pairs_*.json")):
        contrast_pairs.extend(json.loads(cf.read_text(encoding="utf-8")))

    verb_conjugations: list[dict[str, Any]] = []
    for vbf in sorted(source_dir.glob("verb_conjugations_*.json")):
        verb_conjugations.extend(json.loads(vbf.read_text(encoding="utf-8")))

    sentences: list[dict[str, Any]] = []
    for snf in sorted(source_dir.glob("sentences_*.json")):
        sentences.extend(json.loads(snf.read_text(encoding="utf-8")))

    validate_letters(letters)
    validate_vocabulary(vocab)
    vocab_ids = {v["id"] for v in vocab}
    validate_dialogues_and_quests(dialogues, quests, vocab_ids)
    validate_recipes_and_furniture(recipes, furniture, vocab_ids)
    validate_library_stories(stories)
    validate_verb_conjugations(verb_conjugations)
    validate_sentences(sentences)

    # Wortfamilien nach 3-Konsonanten-Wurzel (الجذر) fuer den B1-Kodex gruppieren
    roots_map: dict[str, list[str]] = defaultdict(list)
    for v in vocab:
        root = str(v.get("root_ar", "")).strip()
        if root:
            roots_map[root].append(v["id"])
    word_families = [
        {"root_ar": root, "vocab_ids": vids}
        for root, vids in sorted(roots_map.items(), key=lambda kv: (-len(kv[1]), kv[0]))
        if len(vids) >= 2
    ]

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

        for dlg in dialogues:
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

        for q in quests:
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

        for r in recipes:
            conn.execute(
                """
                INSERT INTO recipes (id, cefr, name_ar, name_de, description_de, reward_xp)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (r["id"], r["cefr"], r["name_ar"], r["name_de"], r["description_de"], int(r["reward_xp"])),
            )
            for step in r["steps"]:
                conn.execute(
                    """
                    INSERT INTO recipe_steps (
                        id, recipe_id, step_order, instruction_ar, instruction_de,
                        expected_action, choices_json, wrong_feedback_de
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        f"{r['id']}_s{step['step_order']}",
                        r["id"],
                        int(step["step_order"]),
                        step["instruction_ar"],
                        step["instruction_de"],
                        step["expected_action"],
                        json.dumps(step["choices"], ensure_ascii=False),
                        step["wrong_feedback_de"],
                    ),
                )

        for f in furniture:
            conn.execute(
                """
                INSERT INTO furniture (id, vocab_id, name_ar, name_de, price_coins, room, color_hex)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    f["id"], f.get("vocab_id"), f["name_ar"], f["name_de"],
                    int(f["price_coins"]), f["room"], f["color_hex"],
                ),
            )

        for st in stories:
            conn.execute(
                """
                INSERT INTO library_stories (
                    id, cefr, region_id, title_de, title_ar, text_ar_vocalized,
                    text_ar_unvocalized, translation_de, restoration_question_de,
                    choices_json, reward_xp
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    st["id"], st["cefr"], st["region_id"], st["title_de"], st["title_ar"],
                    st["text_ar_vocalized"], st["text_ar_unvocalized"], st["translation_de"],
                    st["restoration_question_de"], json.dumps(st["choices"], ensure_ascii=False),
                    int(st.get("reward_xp", 100)),
                ),
            )

        for vb in verb_conjugations:
            conn.execute(
                """
                INSERT INTO verb_conjugations (
                    id, cefr, form, root_ar, infinitive_ar, transliteration,
                    german, grammar_tip_de, present_json, past_json
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    vb["id"], vb["cefr"], vb["form"], vb["root_ar"], vb["infinitive_ar"],
                    vb["transliteration"], vb["german"], vb["grammar_tip_de"],
                    json.dumps(vb["present"], ensure_ascii=False),
                    json.dumps(vb["past"], ensure_ascii=False),
                ),
            )

        conn.commit()
    finally:
        conn.close()

    bundle = {
        "schema_version": 5,
        "language_direction": "de->ar-MSA",
        "letters": letters,
        "vocabulary": vocab,
        "word_families": word_families,
        "dialogues": dialogues,
        "quests": quests,
        "recipes": recipes,
        "furniture": furniture,
        "library_stories": stories,
        "contrast_pairs": contrast_pairs,
        "verb_conjugations": verb_conjugations,
        "sentences": sentences,
    }
    bundle_path = generated_dir / "content_bundle.json"
    bundle_path.write_text(json.dumps(bundle, ensure_ascii=False, indent=2), encoding="utf-8")

    return {
        "letters": len(letters),
        "vocabulary": len(vocab),
        "word_families": len(word_families),
        "dialogues": len(dialogues),
        "quests": len(quests),
        "recipes": len(recipes),
        "furniture": len(furniture),
        "library_stories": len(stories),
        "contrast_pairs": len(contrast_pairs),
        "verb_conjugations": len(verb_conjugations),
        "sentences": len(sentences),
    }


if __name__ == "__main__":
    root = Path(__file__).resolve().parent.parent
    stats = build(root)
    print(
        f"Build erfolgreich: {stats['letters']} Buchstaben, {stats['vocabulary']} Vokabeln "
        f"({stats['word_families']} Wortfamilien), {stats['dialogues']} Dialoge, "
        f"{stats['quests']} Quests, {stats['recipes']} Rezepte, {stats['furniture']} Moebel, "
        f"{stats['library_stories']} Bibliotheks-Texte, {stats['verb_conjugations']} Verben, "
        f"{stats['sentences']} Satzbau-Raetsel -> SQLite & JSON."
    )
