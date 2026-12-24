extends Node
## Lokale Mehrprofil-Verwaltung (bis zu 5 Profile, 100 % offline, kein Konto).
## Unterstuetzt Entdecker-Profil (Kinder) & Gelehrten-Profil (Erwachsene) sowie .arabia-save Backup.

signal profile_changed(profile: Dictionary)
signal settings_changed(mode: String, harakat_mode: String)
signal progress_updated()

const SAVE_DIR := "user://profiles"
const PROFILES_FILE := "user://profiles/profiles.json"
const MAX_PROFILES := 5

var profiles: Dictionary = {}
var active_profile_id: String = ""


func _ready() -> void:
	DirAccess.make_dir_recursive_absolute(SAVE_DIR)
	_load_profiles()
	if profiles.is_empty():
		create_profile("Entdecker", "explorer")
	else:
		active_profile_id = String(profiles.keys()[0])
	profile_changed.emit(get_active_profile())


func create_profile(display_name: String, mode: String = "explorer") -> Dictionary:
	if profiles.size() >= MAX_PROFILES:
		push_warning("ProfileManager: Maximal %d Profile erlaubt." % MAX_PROFILES)
		return get_active_profile()

	var pid := "prof_%d_%d" % [Time.get_unix_time_from_system(), randi() % 1000]
	var now_iso := Time.get_datetime_string_from_system(true)
	var harakat_default := "full" if mode == "explorer" else "full"

	var profile := {
		"profile_id": pid,
		"display_name": display_name,
		"mode": mode, # "explorer" (Kinder) oder "scholar" (Erwachsene)
		"harakat_mode": harakat_default, # "full", "partial", "off"
		"xp": 0,
		"coins": 25,
		"discovered_letters": [],
		"written_letters": [],
		"learned_vocab": ["voc_salam", "voc_marhaban"],
		"skills": {
			"reading": 0,
			"writing": 0,
			"listening": 0,
			"speaking": 0,
			"vocabulary": 2,
			"grammar": 0,
		},
		"srs_cards": {},
		"quest_progress": {},
		"opened_gates": [],
		"cooked_recipes": [],
		"placed_furniture": [],
		"opened_chests": [],
		"restored_stories": [],
		"unlocked_waystones": ["ws_city_of_letters"],
		"created_at": now_iso,
		"updated_at": now_iso,
	}

	profiles[pid] = profile
	active_profile_id = pid
	_save_profiles()
	profile_changed.emit(profile)
	return profile


func get_active_profile() -> Dictionary:
	return profiles.get(active_profile_id, {})


func get_profile_list() -> Array:
	return profiles.values()


func switch_profile(profile_id: String) -> bool:
	if not profiles.has(profile_id):
		return false
	active_profile_id = profile_id
	profile_changed.emit(get_active_profile())
	progress_updated.emit()
	return true


func is_explorer_mode() -> bool:
	return String(get_active_profile().get("mode", "explorer")) == "explorer"


func get_harakat_mode() -> String:
	return String(get_active_profile().get("harakat_mode", "full"))


func set_mode(new_mode: String) -> void:
	if new_mode not in ["explorer", "scholar"]:
		return
	var p := get_active_profile()
	if p.is_empty():
		return
	p["mode"] = new_mode
	p["updated_at"] = Time.get_datetime_string_from_system(true)
	_save_profiles()
	settings_changed.emit(new_mode, get_harakat_mode())


func cycle_harakat_mode() -> String:
	var order := ["full", "partial", "off"]
	var current := get_harakat_mode()
	var idx := (order.find(current) + 1) % order.size()
	var next_mode: String = order[idx]
	set_harakat_mode(next_mode)
	return next_mode


func set_harakat_mode(new_harakat_mode: String) -> void:
	if new_harakat_mode not in ["full", "partial", "off"]:
		return
	var p := get_active_profile()
	if p.is_empty():
		return
	p["harakat_mode"] = new_harakat_mode
	p["updated_at"] = Time.get_datetime_string_from_system(true)
	_save_profiles()
	settings_changed.emit(String(p.get("mode", "explorer")), new_harakat_mode)


func mark_letter_discovered(letter_id: String) -> bool:
	var p := get_active_profile()
	var discovered: Array = p.get("discovered_letters", [])
	if letter_id in discovered:
		return false
	discovered.append(letter_id)
	p["discovered_letters"] = discovered
	add_xp(25, "reading")
	SRSEngine.review_item("letter", letter_id, 3)
	_save_profiles()
	progress_updated.emit()
	return true


func mark_letter_written(letter_id: String) -> void:
	var p := get_active_profile()
	var written: Array = p.get("written_letters", [])
	if not (letter_id in written):
		written.append(letter_id)
		p["written_letters"] = written
	add_xp(30, "writing")
	SRSEngine.review_item("letter", letter_id, 4)
	_save_profiles()
	progress_updated.emit()


func mark_vocab_learned(vocab_id: String) -> void:
	var p := get_active_profile()
	var learned: Array = p.get("learned_vocab", [])
	if not (vocab_id in learned):
		learned.append(vocab_id)
		p["learned_vocab"] = learned
		add_xp(20, "vocabulary")
	SRSEngine.review_item("vocab", vocab_id, 3)
	_save_profiles()
	progress_updated.emit()


func mark_gate_opened(gate_id: String) -> void:
	var p := get_active_profile()
	var gates: Array = p.get("opened_gates", [])
	if not (gate_id in gates):
		gates.append(gate_id)
		p["opened_gates"] = gates
		add_xp(50, "grammar")
		_save_profiles()
		progress_updated.emit()


func is_gate_opened(gate_id: String) -> bool:
	return gate_id in get_active_profile().get("opened_gates", [])


func mark_recipe_cooked(recipe_id: String, reward_xp: int) -> void:
	var p := get_active_profile()
	var cooked: Array = p.get("cooked_recipes", [])
	if not (recipe_id in cooked):
		cooked.append(recipe_id)
		p["cooked_recipes"] = cooked
	add_xp(reward_xp, "reading")
	_save_profiles()
	progress_updated.emit()


func is_furniture_placed(furn_id: String) -> bool:
	return furn_id in get_active_profile().get("placed_furniture", [])


func buy_and_place_furniture(furn_id: String, price_coins: int, vocab_id: String) -> bool:
	var p := get_active_profile()
	if is_furniture_placed(furn_id):
		return true
	var cur_coins := int(p.get("coins", 0))
	if cur_coins < price_coins:
		return false
	p["coins"] = cur_coins - price_coins
	var placed: Array = p.get("placed_furniture", [])
	placed.append(furn_id)
	p["placed_furniture"] = placed
	if vocab_id != "":
		mark_vocab_learned(vocab_id)
	add_xp(35, "vocabulary")
	_save_profiles()
	progress_updated.emit()
	return true


func is_chest_opened(chest_id: String) -> bool:
	return chest_id in get_active_profile().get("opened_chests", [])


func mark_chest_opened(chest_id: String, reward_coins: int) -> bool:
	if is_chest_opened(chest_id):
		return false
	var p := get_active_profile()
	var chests: Array = p.get("opened_chests", [])
	chests.append(chest_id)
	p["opened_chests"] = chests
	p["coins"] = int(p.get("coins", 0)) + reward_coins
	add_xp(80, "reading")
	_save_profiles()
	progress_updated.emit()
	return true


func is_story_restored(story_id: String) -> bool:
	return story_id in get_active_profile().get("restored_stories", [])


func mark_story_restored(story_id: String, reward_xp: int) -> bool:
	if is_story_restored(story_id):
		return false
	var p := get_active_profile()
	var stories: Array = p.get("restored_stories", [])
	stories.append(story_id)
	p["restored_stories"] = stories
	add_xp(reward_xp, "reading")
	_save_profiles()
	progress_updated.emit()
	return true


func unlock_waystone(stone_id: String) -> bool:
	var p := get_active_profile()
	var stones: Array = p.get("unlocked_waystones", [])
	if stone_id in stones:
		return false
	stones.append(stone_id)
	p["unlocked_waystones"] = stones
	_save_profiles()
	progress_updated.emit()
	return true


func save_achievement(ach_id: String) -> bool:
	var p := get_active_profile()
	var achs: Array = p.get("achievements", [])
	if ach_id in achs:
		return false
	achs.append(ach_id)
	p["achievements"] = achs
	_save_profiles()
	return true


func add_xp(amount: int, skill_key: String = "") -> void:
	var p := get_active_profile()
	if p.is_empty():
		return
	p["xp"] = int(p.get("xp", 0)) + amount
	if skill_key != "" and p.has("skills") and p["skills"].has(skill_key):
		p["skills"][skill_key] = int(p["skills"][skill_key]) + 1
	p["updated_at"] = Time.get_datetime_string_from_system(true)


func add_coins(amount: int) -> void:
	var p := get_active_profile()
	if p.is_empty():
		return
	p["coins"] = int(p.get("coins", 0)) + amount
	_save_profiles()
	progress_updated.emit()


func get_srs_cards() -> Dictionary:
	return get_active_profile().get("srs_cards", {})


func save_srs_card(key: String, card: Dictionary) -> void:
	var p := get_active_profile()
	if p.is_empty():
		return
	if not p.has("srs_cards"):
		p["srs_cards"] = {}
	p["srs_cards"][key] = card
	_save_profiles()


func get_quest_progress() -> Dictionary:
	return get_active_profile().get("quest_progress", {})


func save_quest_progress(progress_dict: Dictionary) -> void:
	var p := get_active_profile()
	if p.is_empty():
		return
	p["quest_progress"] = progress_dict
	_save_profiles()
	progress_updated.emit()


func export_backup_file(target_path: String) -> bool:
	## Exportiert das aktive Profil als einzelne Offline-.arabia-save Datei (PC <-> Android Transfer).
	var payload := {
		"format": "arabia-save-v1",
		"exported_at": Time.get_datetime_string_from_system(true),
		"profile": get_active_profile(),
	}
	var file := FileAccess.open(target_path, FileAccess.WRITE)
	if file == null:
		return false
	file.store_string(JSON.stringify(payload, "\t"))
	file.close()
	return true


func import_backup_file(source_path: String) -> bool:
	if not FileAccess.file_exists(source_path):
		return false
	var file := FileAccess.open(source_path, FileAccess.READ)
	var parsed = JSON.parse_string(file.get_as_text())
	file.close()
	if typeof(parsed) != TYPE_DICTIONARY or parsed.get("format", "") != "arabia-save-v1":
		return false
	var prof: Dictionary = parsed.get("profile", {})
	if prof.is_empty() or not prof.has("profile_id"):
		return false
	var pid := String(prof["profile_id"])
	profiles[pid] = prof
	active_profile_id = pid
	_save_profiles()
	profile_changed.emit(prof)
	return true


func _load_profiles() -> void:
	if not FileAccess.file_exists(PROFILES_FILE):
		return
	var file := FileAccess.open(PROFILES_FILE, FileAccess.READ)
	var parsed = JSON.parse_string(file.get_as_text())
	file.close()
	if typeof(parsed) == TYPE_DICTIONARY:
		profiles = parsed


func _save_profiles() -> void:
	var file := FileAccess.open(PROFILES_FILE, FileAccess.WRITE)
	if file == null:
		push_error("ProfileManager: Konnte Profile nicht unter %s speichern." % PROFILES_FILE)
		return
	file.store_string(JSON.stringify(profiles, "\t"))
	file.close()
