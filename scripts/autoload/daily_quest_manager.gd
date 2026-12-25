extends Node
## Offline Tages-Quests & Lern-Streak (سِلْسِلَةُ الأَيَّامِ) fuer ARABIA (Godot 4.3+).
## Erzeugt anhand des lokalen Kalenderdatums 3 kompakte Tagesziele ohne Internet.

signal daily_progress_updated(snapshot: Dictionary)
signal daily_quest_completed(quest_id: String, reward_xp: int, reward_coins: int)

const DAILY_POOL := [
	{"id": "dq_discover_2", "title_de": "Entdecke 2 Buchstaben oder Welt-Hotspots", "title_ar": "اِكْتَشِفْ حَرْفَيْنِ", "target": 2, "xp": 45, "coins": 20},
	{"id": "dq_dialogue_1", "title_de": "Fuehre 1 arabischen Dialog", "title_ar": "تَحَدَّثْ مَعَ شَخْصِيَّةٍ", "target": 1, "xp": 50, "coins": 25},
	{"id": "dq_speak_2", "title_de": "Uebe 2 Woerter im Aussprache-Trainer", "title_ar": "تَدَرَّبْ عَلَى النُّطْقِ", "target": 2, "xp": 55, "coins": 25},
	{"id": "dq_gate_1", "title_de": "Oeffne 1 Sprachraetsel-Tor", "title_ar": "اِفْتَحْ بَوَّابَةً", "target": 1, "xp": 70, "coins": 35},
	{"id": "dq_srs_3", "title_de": "Wiederhole 3 Vokabeln im SRS", "title_ar": "رَاجِعْ ثَلَاثَ كَلِمَاتٍ", "target": 3, "xp": 50, "coins": 20},
]

const SAVE_PATH := "user://daily_quests.json"

var streak_days: int = 1
var last_active_date: String = ""
var active_quests: Array[Dictionary] = []


func _ready() -> void:
	load_state()
	refresh_for_today()


func get_today_iso() -> String:
	var dt: Dictionary = Time.get_date_dict_from_system()
	return "%04d-%02d-%02d" % [int(dt.get("year", 2026)), int(dt.get("month", 1)), int(dt.get("day", 1))]


func _days_between(prev_iso: String, curr_iso: String) -> int:
	if prev_iso == "" or curr_iso == "":
		return 0
	var prev_unix: int = Time.get_unix_time_from_datetime_string(prev_iso + "T00:00:00")
	var curr_unix: int = Time.get_unix_time_from_datetime_string(curr_iso + "T00:00:00")
	if prev_unix <= 0 or curr_unix <= 0:
		return 0
	return int((curr_unix - prev_unix) / 86400)


func refresh_for_today() -> void:
	var today := get_today_iso()
	if today == last_active_date and active_quests.size() > 0:
		return
	if last_active_date != "" and last_active_date != today:
		var delta_days := _days_between(last_active_date, today)
		if delta_days == 1:
			streak_days += 1
		elif delta_days > 1:
			streak_days = 1
	last_active_date = today

	var seed_val := absi(today.hash())
	active_quests.clear()
	for i in range(3):
		var idx := (seed_val + i) % DAILY_POOL.size()
		var tpl: Dictionary = DAILY_POOL[idx].duplicate(true)
		tpl["progress"] = 0
		tpl["claimed"] = false
		active_quests.append(tpl)
	save_state()
	daily_progress_updated.emit(get_snapshot())


func record_action(quest_id: String, amount: int = 1) -> void:
	refresh_for_today()
	for q in active_quests:
		if str(q["id"]) == quest_id and not bool(q["claimed"]):
			q["progress"] = mini(int(q["target"]), int(q["progress"]) + amount)
			if int(q["progress"]) >= int(q["target"]):
				q["claimed"] = true
				daily_quest_completed.emit(quest_id, int(q["xp"]), int(q["coins"]))
			save_state()
			daily_progress_updated.emit(get_snapshot())
			break


func save_state() -> void:
	var file := FileAccess.open(SAVE_PATH, FileAccess.WRITE)
	if file == null:
		return
	file.store_string(JSON.stringify(get_snapshot()))


func load_state() -> void:
	if not FileAccess.file_exists(SAVE_PATH):
		return
	var file := FileAccess.open(SAVE_PATH, FileAccess.READ)
	if file == null:
		return
	var parsed: Variant = JSON.parse_string(file.get_as_text())
	if typeof(parsed) != TYPE_DICTIONARY:
		return
	var data: Dictionary = parsed
	streak_days = maxi(1, int(data.get("streak_days", 1)))
	last_active_date = str(data.get("date", ""))
	active_quests.clear()
	var saved_quests: Variant = data.get("quests", [])
	if typeof(saved_quests) == TYPE_ARRAY:
		for item in saved_quests:
			if typeof(item) == TYPE_DICTIONARY:
				active_quests.append((item as Dictionary).duplicate(true))


func get_snapshot() -> Dictionary:
	return {
		"date": last_active_date,
		"streak_days": streak_days,
		"quests": active_quests.duplicate(true),
	}
