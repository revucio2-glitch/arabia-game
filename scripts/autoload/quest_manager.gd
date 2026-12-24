extends Node
## Verwaltet aktive Quests, Missionsschritte und Belohnungen fuer die Open World.

signal quest_updated(quest_id: String)
signal quest_completed(quest_id: String, title_de: String, reward_xp: int, reward_coins: int)
signal notification_requested(message_de: String, arabic_subtitle: String)


func _ready() -> void:
	ProfileManager.profile_changed.connect(func(_p): _ensure_starter_quests_active())
	call_deferred("_ensure_starter_quests_active")


func _ensure_starter_quests_active() -> void:
	if not ContentDB.is_loaded:
		return
	var progress := ProfileManager.get_quest_progress()
	var changed := false
	for q in ContentDB.quests_list:
		var qid := String(q["id"])
		if not progress.has(qid):
			progress[qid] = {
				"status": "active",
				"steps": {},
			}
			changed = true
	if changed:
		ProfileManager.save_quest_progress(progress)


func record_event(objective_type: String, target_id: String, amount: int = 1) -> void:
	var progress := ProfileManager.get_quest_progress().duplicate(true)
	var any_changed := false

	for q in ContentDB.quests_list:
		var qid := String(q["id"])
		if not progress.has(qid):
			progress[qid] = {"status": "active", "steps": {}}
		if progress[qid].get("status", "active") != "active":
			continue

		var steps_prog: Dictionary = progress[qid].get("steps", {})
		var quest_touched := false

		for step in q.get("steps", []):
			var step_id := String(step["id"])
			var req_type := String(step["objective_type"])
			var req_target := String(step["target_id"])
			var req_count := int(step.get("required_count", 1))

			var target_matches := (
				req_target == target_id
				or (req_target == "any_alley_letter" and objective_type == "collect_letter")
				or (req_target == "any_furniture" and objective_type == "place_furniture")
				or (req_target == "any_mount" and objective_type == "mount_animal")
				or (req_target == "any_story" and objective_type == "restore_story")
			)
			if req_type == objective_type and target_matches:
				var current := int(steps_prog.get(step_id, 0))
				if current < req_count:
					steps_prog[step_id] = mini(req_count, current + amount)
					quest_touched = true
					any_changed = true

		if quest_touched:
			progress[qid]["steps"] = steps_prog
			if _are_all_steps_done(q, steps_prog):
				progress[qid]["status"] = "completed"
				var rxp := int(q.get("reward_xp", 50))
				var rcoins := int(q.get("reward_coins", 20))
				ProfileManager.add_xp(rxp)
				ProfileManager.add_coins(rcoins)
				if qid == "q_20_final_master_exam":
					AudioManager.play_sfx("master_fanfare")
				quest_completed.emit(qid, String(q["title_de"]), rxp, rcoins)
				notification_requested.emit(
					"Mission abgeschlossen: %s (+%d XP, +%d Muenzen)" % [q["title_de"], rxp, rcoins],
					String(q.get("title_ar", ""))
				)
			quest_updated.emit(qid)

	if any_changed:
		ProfileManager.save_quest_progress(progress)


func get_active_quest_summary() -> Dictionary:
	var progress := ProfileManager.get_quest_progress()
	for q in ContentDB.quests_list:
		var qid := String(q["id"])
		var qp: Dictionary = progress.get(qid, {"status": "active", "steps": {}})
		if qp.get("status", "active") == "active":
			var steps_prog: Dictionary = qp.get("steps", {})
			for step in q.get("steps", []):
				var sid := String(step["id"])
				var cur := int(steps_prog.get(sid, 0))
				var req := int(step.get("required_count", 1))
				if cur < req:
					return {
						"quest_id": qid,
						"title_de": q["title_de"],
						"title_ar": q["title_ar"],
						"step_text": "%s (%d/%d)" % [step["description_de"], cur, req],
					}
	return {
		"quest_id": "",
		"title_de": "Alle Start-Missionen abgeschlossen!",
		"title_ar": "أَحْسَنْتَ!",
		"step_text": "Du kannst die Gasse weiter erkunden oder im Kodex ueben.",
	}


func _are_all_steps_done(quest: Dictionary, steps_prog: Dictionary) -> bool:
	for step in quest.get("steps", []):
		var sid := String(step["id"])
		var req := int(step.get("required_count", 1))
		if int(steps_prog.get(sid, 0)) < req:
			return false
	return true
