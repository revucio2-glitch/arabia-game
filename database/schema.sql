-- ARABIA – Die verlorene Sprache
-- Offline SQLite Schema fuer statische Lerninhalte & lokale Spieler-Profile
PRAGMA foreign_keys = ON;

-- 1. Arabisches Alphabet (28 Grundbuchstaben + Sonderformen)
CREATE TABLE IF NOT EXISTS letters (
    id TEXT PRIMARY KEY,
    order_index INTEGER NOT NULL UNIQUE,
    group_id INTEGER NOT NULL,
    group_name_de TEXT NOT NULL,
    name_ar TEXT NOT NULL,
    name_de TEXT NOT NULL,
    transliteration TEXT NOT NULL,
    form_isolated TEXT NOT NULL,
    form_initial TEXT NOT NULL,
    form_medial TEXT NOT NULL,
    form_final TEXT NOT NULL,
    connects_left INTEGER NOT NULL CHECK (connects_left IN (0, 1)),
    dot_count INTEGER NOT NULL DEFAULT 0,
    dot_position TEXT NOT NULL DEFAULT 'none', -- none, above, below, inside
    pronunciation_de TEXT NOT NULL,
    kid_tip_de TEXT NOT NULL,
    adult_note_de TEXT NOT NULL,
    example_word_ar TEXT NOT NULL,
    example_word_de TEXT NOT NULL,
    stroke_guide_json TEXT NOT NULL, -- Normierte [0..1] RTL-Strichpfade fuer Schreib-Overlay
    audio_id TEXT NOT NULL
);

-- 2. Kuratierter Wortschatz (Modernes Hocharabisch / الفصحى, A0-C1)
CREATE TABLE IF NOT EXISTS vocabulary (
    id TEXT PRIMARY KEY,
    cefr TEXT NOT NULL CHECK (cefr IN ('A0', 'A1', 'A2', 'B1', 'B2', 'C1')),
    region_id TEXT NOT NULL,
    category TEXT NOT NULL,
    arabic_vocalized TEXT NOT NULL,
    arabic_unvocalized TEXT NOT NULL,
    german TEXT NOT NULL,
    transliteration TEXT NOT NULL,
    part_of_speech TEXT NOT NULL, -- noun, verb, adjective, phrase, number, direction, particle
    gender TEXT NOT NULL DEFAULT 'none', -- m, f, none
    root_ar TEXT DEFAULT '',
    plural_ar TEXT DEFAULT '',
    example_ar_vocalized TEXT NOT NULL,
    example_de TEXT NOT NULL,
    grammar_note_de TEXT DEFAULT '',
    audio_id TEXT NOT NULL
);

-- 3. Vertonte NPC-Dialoge mit erklaerendem Fehler-Feedback
CREATE TABLE IF NOT EXISTS dialogues (
    id TEXT PRIMARY KEY,
    npc_id TEXT NOT NULL,
    npc_name_de TEXT NOT NULL,
    npc_name_ar TEXT NOT NULL,
    region_id TEXT NOT NULL,
    cefr TEXT NOT NULL,
    title_de TEXT NOT NULL,
    entry_node_id TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS dialogue_nodes (
    id TEXT PRIMARY KEY,
    dialogue_id TEXT NOT NULL REFERENCES dialogues(id) ON DELETE CASCADE,
    speaker TEXT NOT NULL, -- npc, narrator
    arabic_vocalized TEXT NOT NULL,
    german_translation TEXT NOT NULL,
    transliteration TEXT NOT NULL,
    audio_id TEXT NOT NULL,
    is_end INTEGER NOT NULL DEFAULT 0 CHECK (is_end IN (0, 1))
);

CREATE TABLE IF NOT EXISTS dialogue_options (
    id TEXT PRIMARY KEY,
    node_id TEXT NOT NULL REFERENCES dialogue_nodes(id) ON DELETE CASCADE,
    arabic_vocalized TEXT NOT NULL,
    german_hint TEXT NOT NULL,
    transliteration TEXT NOT NULL,
    is_correct INTEGER NOT NULL CHECK (is_correct IN (0, 1)),
    feedback_de TEXT NOT NULL,
    next_node_id TEXT,
    reward_vocab_id TEXT REFERENCES vocabulary(id)
);

-- 4. Quests & Missionsschritte
CREATE TABLE IF NOT EXISTS quests (
    id TEXT PRIMARY KEY,
    region_id TEXT NOT NULL,
    cefr TEXT NOT NULL,
    quest_type TEXT NOT NULL CHECK (quest_type IN ('main', 'region', 'treasure', 'exam')),
    title_de TEXT NOT NULL,
    title_ar TEXT NOT NULL,
    description_kid_de TEXT NOT NULL,
    description_adult_de TEXT NOT NULL,
    reward_xp INTEGER NOT NULL DEFAULT 50,
    reward_coins INTEGER NOT NULL DEFAULT 20
);

CREATE TABLE IF NOT EXISTS quest_steps (
    id TEXT PRIMARY KEY,
    quest_id TEXT NOT NULL REFERENCES quests(id) ON DELETE CASCADE,
    step_order INTEGER NOT NULL,
    objective_type TEXT NOT NULL, -- collect_letter, talk_npc, write_letter, open_gate, learn_vocab
    target_id TEXT NOT NULL,
    required_count INTEGER NOT NULL DEFAULT 1,
    description_de TEXT NOT NULL
);

-- 5. Lokale Spieler-Profile & Fortschritt (Offline-Speicher-Schema)
CREATE TABLE IF NOT EXISTS profiles (
    profile_id TEXT PRIMARY KEY,
    display_name TEXT NOT NULL,
    mode TEXT NOT NULL CHECK (mode IN ('explorer', 'scholar')), -- explorer=Kind, scholar=Erwachsener
    harakat_mode TEXT NOT NULL CHECK (harakat_mode IN ('full', 'partial', 'off')),
    xp INTEGER NOT NULL DEFAULT 0,
    coins INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS srs_cards (
    profile_id TEXT NOT NULL REFERENCES profiles(profile_id) ON DELETE CASCADE,
    item_type TEXT NOT NULL CHECK (item_type IN ('letter', 'vocab')),
    item_id TEXT NOT NULL,
    stability REAL NOT NULL DEFAULT 1.0,
    difficulty REAL NOT NULL DEFAULT 5.0,
    reps INTEGER NOT NULL DEFAULT 0,
    lapses INTEGER NOT NULL DEFAULT 0,
    due_unix INTEGER NOT NULL DEFAULT 0,
    last_reviewed_unix INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (profile_id, item_type, item_id)
);

CREATE TABLE IF NOT EXISTS quest_progress (
    profile_id TEXT NOT NULL REFERENCES profiles(profile_id) ON DELETE CASCADE,
    quest_id TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('locked', 'active', 'completed')),
    step_progress_json TEXT NOT NULL DEFAULT '{}',
    PRIMARY KEY (profile_id, quest_id)
);

-- 6. Kochrezepte (A2/B1) & Eigenes Haus im Oasental
CREATE TABLE IF NOT EXISTS recipes (
    id TEXT PRIMARY KEY,
    cefr TEXT NOT NULL,
    name_ar TEXT NOT NULL,
    name_de TEXT NOT NULL,
    description_de TEXT NOT NULL,
    reward_xp INTEGER NOT NULL DEFAULT 60
);

CREATE TABLE IF NOT EXISTS recipe_steps (
    id TEXT PRIMARY KEY,
    recipe_id TEXT NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
    step_order INTEGER NOT NULL,
    instruction_ar TEXT NOT NULL,
    instruction_de TEXT NOT NULL,
    expected_action TEXT NOT NULL,
    choices_json TEXT NOT NULL,
    wrong_feedback_de TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS furniture (
    id TEXT PRIMARY KEY,
    vocab_id TEXT REFERENCES vocabulary(id),
    name_ar TEXT NOT NULL,
    name_de TEXT NOT NULL,
    price_coins INTEGER NOT NULL DEFAULT 20,
    room TEXT NOT NULL,
    color_hex TEXT NOT NULL
);

-- 7. Grosse Bibliothek: Gestufte arabische Lesetexte & Manuskript-Restauration (A1-C1)
CREATE TABLE IF NOT EXISTS library_stories (
    id TEXT PRIMARY KEY,
    cefr TEXT NOT NULL CHECK (cefr IN ('A0', 'A1', 'A2', 'B1', 'B2', 'C1')),
    region_id TEXT NOT NULL,
    title_de TEXT NOT NULL,
    title_ar TEXT NOT NULL,
    text_ar_vocalized TEXT NOT NULL,
    text_ar_unvocalized TEXT NOT NULL,
    translation_de TEXT NOT NULL,
    restoration_question_de TEXT NOT NULL,
    choices_json TEXT NOT NULL,
    reward_xp INTEGER NOT NULL DEFAULT 100
);

-- 8. Verbkonjugationen (A1-C1, Staemme I-X, Praesens & Vergangenheit)
CREATE TABLE IF NOT EXISTS verb_conjugations (
    id TEXT PRIMARY KEY,
    cefr TEXT NOT NULL CHECK (cefr IN ('A0', 'A1', 'A2', 'B1', 'B2', 'C1')),
    form TEXT NOT NULL,
    root_ar TEXT NOT NULL,
    infinitive_ar TEXT NOT NULL,
    transliteration TEXT NOT NULL,
    german TEXT NOT NULL,
    grammar_tip_de TEXT NOT NULL,
    present_json TEXT NOT NULL,
    past_json TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_vocab_cefr_region ON vocabulary(cefr, region_id);
CREATE INDEX IF NOT EXISTS idx_vocab_root ON vocabulary(root_ar);
CREATE INDEX IF NOT EXISTS idx_letters_group ON letters(group_id, order_index);
CREATE INDEX IF NOT EXISTS idx_srs_due ON srs_cards(profile_id, due_unix);
