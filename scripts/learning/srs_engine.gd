extends Node
## Lokale Spaced-Repetition-Engine (FSRS-inspiriert), 100 % offline.
## Bewertungen: 1 = Nochmal, 2 = Schwer, 3 = Gut, 4 = Leicht

signal card_reviewed(item_type: String, item_id: String, next_interval_days: float)

const SECONDS_PER_DAY := 86400


func create_default_card(item_type: String, item_id: String) -> Dictionary:
	return {
		"item_type": item_type,
		"item_id": item_id,
		"stability": 0.5,
		"difficulty": 5.0,
		"reps": 0,
		"lapses": 0,
		"due_unix": int(Time.get_unix_time_from_system()),
		"last_reviewed_unix": 0,
	}


func review_item(item_type: String, item_id: String, grade: int) -> Dictionary:
	var clamped_grade := clampi(grade, 1, 4)
	var key := "%s:%s" % [item_type, item_id]
	var cards: Dictionary = ProfileManager.get_srs_cards()
	var card: Dictionary = cards.get(key, create_default_card(item_type, item_id)).duplicate(true)

	var now := int(Time.get_unix_time_from_system())
	var stability: float = float(card.get("stability", 0.5))
	var difficulty: float = float(card.get("difficulty", 5.0))
	var reps: int = int(card.get("reps", 0))
	var lapses: int = int(card.get("lapses", 0))

	var interval_days: float = 1.0
	if clamped_grade == 1:
		# Nochmal: sanfte Rueckstufung ohne Strafe, baldige Wiederholung
		lapses += 1
		difficulty = clampf(difficulty + 0.6, 1.0, 10.0)
		stability = maxf(0.25, stability * 0.45)
		interval_days = 0.01 # ~15 Minuten
	else:
		reps += 1
		var ease_factor := 1.0
		match clamped_grade:
			2:
				difficulty = clampf(difficulty + 0.2, 1.0, 10.0)
				ease_factor = 1.35
			3:
				difficulty = clampf(difficulty - 0.1, 1.0, 10.0)
				ease_factor = 2.15
			4:
				difficulty = clampf(difficulty - 0.35, 1.0, 10.0)
				ease_factor = 2.85

		var diff_penalty := clampf(1.25 - (difficulty - 1.0) * 0.06, 0.65, 1.25)
		if reps == 1:
			stability = 1.0 if clamped_grade < 4 else 2.5
		else:
			stability = minf(365.0, stability * ease_factor * diff_penalty)
		interval_days = stability

	card["stability"] = snappedf(stability, 0.01)
	card["difficulty"] = snappedf(difficulty, 0.01)
	card["reps"] = reps
	card["lapses"] = lapses
	card["last_reviewed_unix"] = now
	card["due_unix"] = now + int(round(interval_days * SECONDS_PER_DAY))

	ProfileManager.save_srs_card(key, card)
	card_reviewed.emit(item_type, item_id, interval_days)
	return card


func get_due_items(max_count: int = 10) -> Array[Dictionary]:
	var now := int(Time.get_unix_time_from_system())
	var due: Array[Dictionary] = []
	var cards: Dictionary = ProfileManager.get_srs_cards()
	for key in cards.keys():
		var card: Dictionary = cards[key]
		if int(card.get("due_unix", 0)) <= now:
			due.append(card)
	due.sort_custom(func(a, b): return int(a.get("due_unix", 0)) < int(b.get("due_unix", 0)))
	if due.size() > max_count:
		due.resize(max_count)
	return due


func is_item_difficult(item_type: String, item_id: String) -> bool:
	var key := "%s:%s" % [item_type, item_id]
	var cards: Dictionary = ProfileManager.get_srs_cards()
	if not cards.has(key):
		return true # Neu -> im Teil-Harakat-Modus vokalisiert anzeigen
	var card: Dictionary = cards[key]
	return int(card.get("reps", 0)) < 2 or float(card.get("difficulty", 5.0)) >= 6.5
