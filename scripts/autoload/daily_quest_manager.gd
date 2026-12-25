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

var streak_days: int = 1
var last_active_date: String = ""
var active_quests: Array[Dictionary] = []


func _ready() -> void:
	refresh_for_today()


func get_today_iso() -> String:
	var dt: Dictionary = Time.get_date_dict_from_system()
	return "%04d-%02d-%02d" % [int(dt.get("year", 2026)), int(dt.get("month", 1)), int(dt.get("day", 1))]


func refresh_for_today() -> void:
	var today := get_today_iso()
	if today == last_active_date and active_quests.size() > 0:
		return
	if last_active_date != "" and last_active_date != today:
		streak_days += 1
	last_active_date = today

	var seed_val := today.hash()
	active_quests.clear()
	for i in range(3):
		var tpl: Dictionary = DAILY_POOL[abs(seed_val + i) % DAILY_POOL.size()].duplicate(true)
		tpl["progress"] = 0
		tpl["claimed"] = false
		active_quests.append(tpl)
	daily_progress_updated.emit(get_snapshot())


func record_action(quest_id: String, amount: int = 1) -> void:
	refresh_for_today()
	for q in active_quests:
		if str(q["id"]) == quest_id and not bool(q["claimed"]):
			q["progress"] = mini(int(q["target"]), int(q["progress"]) + amount)
			if int(q["progress"]) >= int(q["target"]):
				q["claimed"] = true
				daily_quest_completed.emit(quest_id, int(q["xp"]), int(q["coins"]))
			daily_progress_updated.emit(get_snapshot())
			break


func get_snapshot() -> Dictionary:
	return {
		"date": last_active_date,
		"streak_days": streak_days,
		"quests": active_quests.duplicate(true),
	}
