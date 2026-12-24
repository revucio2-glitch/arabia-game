class_name HouseFurnitureSpot
extends Interactable
## Einrichtungs-Platz im eigenen Oasenhaus: Kauft & platziert ein Moebelstueck und
## verknuepft es aktiv mit seinem arabischen Namen und Audio.

@export var furniture_id: String = "furn_table"

var _mesh_node: Node3D
var _placeholder_ring: MeshInstance3D


func setup_furniture_visual(mesh_node: Node3D, placeholder_ring: MeshInstance3D) -> void:
	_mesh_node = mesh_node
	_placeholder_ring = placeholder_ring
	_refresh_visual()


func get_prompt_text() -> String:
	var f := ContentDB.get_furniture(furniture_id)
	if f.is_empty():
		return super.get_prompt_text()
	var ar := ArabicTextHelper.format_arabic(String(f["name_ar"]), ProfileManager.get_harakat_mode(), true)
	if ProfileManager.is_furniture_placed(furniture_id):
		return "[E] Moebel anhoeren: %s (%s)" % [f["name_de"], ar]
	return "[E] Platzieren (%d Muenzen): %s (%s)" % [int(f["price_coins"]), f["name_de"], ar]


func interact(_player: PlayerController, ui_manager: Node) -> void:
	var f := ContentDB.get_furniture(furniture_id)
	if f.is_empty():
		return
	var ar := ArabicTextHelper.format_arabic(String(f["name_ar"]), ProfileManager.get_harakat_mode(), true)
	var vocab_id := String(f.get("vocab_id", ""))
	if ProfileManager.is_furniture_placed(furniture_id):
		AudioManager.play_voice(vocab_id, false)
		if ui_manager and ui_manager.has_method("show_toast"):
			ui_manager.show_toast("%s — %s (%s)" % [ar, f["name_de"], f["room"]])
		return

	var price := int(f["price_coins"])
	if ProfileManager.buy_and_place_furniture(furniture_id, price, vocab_id):
		AudioManager.play_sfx("coin_buy")
		AudioManager.play_voice(vocab_id, false)
		QuestManager.record_event("place_furniture", furniture_id, 1)
		_refresh_visual()
		if ui_manager and ui_manager.has_method("show_toast"):
			ui_manager.show_toast("Im Haus platziert: %s (%s)!" % [ar, f["name_de"]])
	else:
		AudioManager.play_sfx("hint")
		if ui_manager and ui_manager.has_method("show_toast"):
			ui_manager.show_toast("Du benoetigst %d Muenzen fuer %s (erledige Quests oder oeffne Truhen)." % [price, f["name_de"]])


func _refresh_visual() -> void:
	var placed := ProfileManager.is_furniture_placed(furniture_id)
	if _mesh_node:
		_mesh_node.visible = placed
	if _placeholder_ring:
		_placeholder_ring.visible = not placed
