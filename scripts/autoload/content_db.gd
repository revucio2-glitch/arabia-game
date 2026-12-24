extends Node
## Laedt alle statischen Offline-Lerninhalte (Buchstaben, Vokabeln, Wortfamilien,
## Dialoge, Quests, Rezepte, Moebel) aus dem generierten JSON-Bundle.

const BUNDLE_PATH := "res://data/generated/content_bundle.json"

var letters_list: Array = []
var letters_by_id: Dictionary = {}

var vocab_list: Array = []
var vocab_by_id: Dictionary = {}
var word_families: Array = []

var dialogues_by_id: Dictionary = {}
var quests_list: Array = []
var quests_by_id: Dictionary = {}

var recipes_list: Array = []
var recipes_by_id: Dictionary = {}

var furniture_list: Array = []
var furniture_by_id: Dictionary = {}

var stories_list: Array = []
var stories_by_id: Dictionary = {}
var contrast_pairs_list: Array = []
var verb_conjugations_list: Array = []
var verbs_by_id: Dictionary = {}

var is_loaded: bool = false


func _ready() -> void:
	load_bundle()


func load_bundle() -> bool:
	if not FileAccess.file_exists(BUNDLE_PATH):
		push_error("ContentDB: Inhalts-Bundle fehlt unter %s. Bitte 'python3 tools/build_content_db.py' ausfuehren." % BUNDLE_PATH)
		return false

	var file := FileAccess.open(BUNDLE_PATH, FileAccess.READ)
	var parsed = JSON.parse_string(file.get_as_text())
	file.close()

	if typeof(parsed) != TYPE_DICTIONARY:
		push_error("ContentDB: Ungueltiges JSON-Format in %s." % BUNDLE_PATH)
		return false

	letters_list = parsed.get("letters", [])
	letters_by_id.clear()
	for l in letters_list:
		letters_by_id[l["id"]] = l

	vocab_list = parsed.get("vocabulary", [])
	vocab_by_id.clear()
	for v in vocab_list:
		vocab_by_id[v["id"]] = v

	word_families = parsed.get("word_families", [])

	dialogues_by_id.clear()
	for d in parsed.get("dialogues", []):
		dialogues_by_id[d["id"]] = d

	quests_list = parsed.get("quests", [])
	quests_by_id.clear()
	for q in quests_list:
		quests_by_id[q["id"]] = q

	recipes_list = parsed.get("recipes", [])
	recipes_by_id.clear()
	for r in recipes_list:
		recipes_by_id[r["id"]] = r

	furniture_list = parsed.get("furniture", [])
	furniture_by_id.clear()
	for f in furniture_list:
		furniture_by_id[f["id"]] = f

	stories_list = parsed.get("library_stories", [])
	stories_by_id.clear()
	for st in stories_list:
		stories_by_id[st["id"]] = st

	contrast_pairs_list = parsed.get("contrast_pairs", [])

	verb_conjugations_list = parsed.get("verb_conjugations", [])
	verbs_by_id.clear()
	for vb in verb_conjugations_list:
		verbs_by_id[vb["id"]] = vb

	is_loaded = true
	return true


func get_letter(letter_id: String) -> Dictionary:
	return letters_by_id.get(letter_id, {})


func get_letters_by_group(group_id: int) -> Array:
	var result: Array = []
	for l in letters_list:
		if int(l.get("group_id", 0)) == group_id:
			result.append(l)
	return result


func get_vocab(vocab_id: String) -> Dictionary:
	return vocab_by_id.get(vocab_id, {})


func get_vocab_by_cefr(cefr: String) -> Array:
	var result: Array = []
	for v in vocab_list:
		if String(v.get("cefr", "")) == cefr:
			result.append(v)
	return result


func get_dialogue(dialogue_id: String) -> Dictionary:
	return dialogues_by_id.get(dialogue_id, {})


func get_quest(quest_id: String) -> Dictionary:
	return quests_by_id.get(quest_id, {})


func get_recipe(recipe_id: String) -> Dictionary:
	return recipes_by_id.get(recipe_id, {})


func get_furniture(furn_id: String) -> Dictionary:
	return furniture_by_id.get(furn_id, {})


func get_story(story_id: String) -> Dictionary:
	return stories_by_id.get(story_id, {})


func get_verb(verb_id: String) -> Dictionary:
	return verbs_by_id.get(verb_id, {})
