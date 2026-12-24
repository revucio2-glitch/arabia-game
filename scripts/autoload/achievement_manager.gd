extends Node
## Erfolge- & Meisterschafts-System (10 arabisch benannte Abzeichen von A0 bis C1).

signal achievement_unlocked(ach_id: String, title_de: String, title_ar: String)

const ACHIEVEMENTS := [
	{"id": "ach_first_letter", "title_de": "Erster Buchstabe", "title_ar": "أَوَّلُ حَرْفٍ", "desc": "Entdecke deine erste Buchstaben-Steintafel."},
	{"id": "ach_six_letters", "title_de": "Gassen-Entdecker", "title_ar": "مُكْتَشِفُ الزُّقَاقِ", "desc": "Entdecke 6 arabische Buchstaben."},
	{"id": "ach_all_28_letters", "title_de": "Meister des Alphabets", "title_ar": "حَافِظُ الحُرُوفِ", "desc": "Entdecke alle 28 arabischen Buchstaben."},
	{"id": "ach_first_write", "title_de": "Kalligrafie-Beginn", "title_ar": "بِدَايَةُ الخَطِّ", "desc": "Zeichne einen Buchstaben von rechts nach links korrekt nach."},
	{"id": "ach_first_gate", "title_de": "Tor-Oeffner", "title_ar": "فَاتِحُ البَابِ", "desc": "Loese dein erstes Sprachraetsel-Tor."},
	{"id": "ach_oasis_chef", "title_de": "Oasen-Koch", "title_ar": "طَبَّاخُ الوَاحَةِ", "desc": "Koche ein arabisches Rezept nach Original-Anweisung."},
	{"id": "ach_home_builder", "title_de": "Einrichter der Oase", "title_ar": "مُهَنْدِسُ البَيْتِ", "desc": "Platziere mindestens 2 Moebel im eigenen Oasenhaus."},
	{"id": "ach_desert_treasure", "title_de": "Schatzsucher der Wueste", "title_ar": "بَاحِثُ الكُنُوزِ", "desc": "Finde die versteckte Karawanen-Schatztruhe."},
	{"id": "ach_library_restorer", "title_de": "Hueter der Bibliothek", "title_ar": "أَمِينُ المَكْتَبَةِ", "desc": "Restauriere mindestens 2 Manuskripte im Palast des Wissens."},
	{"id": "ach_c1_master", "title_de": "Meister des Hocharabischen", "title_ar": "أُسْتَاذُ الفُصْحَى", "desc": "Restauriere die C1-Urkunde oder sammle 1.000 XP."},
]


func _ready() -> void:
	ProfileManager.progress_updated.connect(evaluate_all)


func evaluate_all() -> void:
	var p := ProfileManager.get_active_profile()
	if p.is_empty():
		return
	var unlocked: Array = p.get("achievements", [])
	var letters_n := (p.get("discovered_letters", []) as Array).size()
	var written_n := (p.get("written_letters", []) as Array).size()
	var gates_n := (p.get("opened_gates", []) as Array).size()
	var cooked_n := (p.get("cooked_recipes", []) as Array).size()
	var furn_n := (p.get("placed_furniture", []) as Array).size()
	var chests_n := (p.get("opened_chests", []) as Array).size()
	var stories: Array = p.get("restored_stories", [])
	var xp := int(p.get("xp", 0))

	var checks := {
		"ach_first_letter": letters_n >= 1,
		"ach_six_letters": letters_n >= 6,
		"ach_all_28_letters": letters_n >= 28,
		"ach_first_write": written_n >= 1,
		"ach_first_gate": gates_n >= 1,
		"ach_oasis_chef": cooked_n >= 1,
		"ach_home_builder": furn_n >= 2,
		"ach_desert_treasure": chests_n >= 1,
		"ach_library_restorer": stories.size() >= 2,
		"ach_c1_master": ("story_c1_charter_citadel" in stories) or xp >= 1000,
	}

	for ach in ACHIEVEMENTS:
		var aid := String(ach["id"])
		if bool(checks.get(aid, false)) and not (aid in unlocked):
			if ProfileManager.save_achievement(aid):
				AudioManager.play_sfx("correct")
				achievement_unlocked.emit(aid, String(ach["title_de"]), String(ach["title_ar"]))
				QuestManager.notification_requested.emit(
					"Erfolg freigeschaltet: %s (%s)" % [ach["title_de"], ach["title_ar"]],
					String(ach["title_ar"])
				)


func get_unlocked_ids() -> Array:
	return ProfileManager.get_active_profile().get("achievements", [])
