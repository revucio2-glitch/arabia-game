class_name TreasureChest
extends Interactable
## Versteckte Wuesten-Schatztruhe (auffindbar ueber arabische Wegweiser-Hinweise).

@export var chest_id: String = "chest_desert_north"
@export var reward_coins: int = 85
@export var reward_vocab_id: String = "voc_b1_kanz"
@export var inscription_ar: String = "كَنْزُ القَافِلَةِ القَدِيمَةِ"
@export var inscription_de: String = "Schatz der alten Karawane"

var _lid_node: Node3D


func setup_lid(lid_node: Node3D) -> void:
	_lid_node = lid_node
	if ProfileManager.is_chest_opened(chest_id) and _lid_node:
		_lid_node.rotation.x = deg_to_rad(-85.0)


func can_interact() -> bool:
	return not ProfileManager.is_chest_opened(chest_id)


func get_prompt_text() -> String:
	var ar := ArabicTextHelper.format_arabic("كَنْزٌ", ProfileManager.get_harakat_mode(), true)
	return "[E] Schatztruhe oeffnen (%s)" % ar


func interact(_player: PlayerController, ui_manager: Node) -> void:
	if ProfileManager.mark_chest_opened(chest_id, reward_coins):
		if reward_vocab_id != "":
			ProfileManager.mark_vocab_learned(reward_vocab_id)
		AudioManager.play_sfx("treasure_open")
		QuestManager.record_event("open_treasure", chest_id, 1)
		if _lid_node:
			var tw := create_tween()
			tw.tween_property(_lid_node, "rotation:x", deg_to_rad(-85.0), 0.7).set_trans(Tween.TRANS_SINE)
		if ui_manager and ui_manager.has_method("show_toast"):
			ui_manager.show_toast("Schatz gefunden: %s (%s)! +%d Muenzen" % [inscription_de, inscription_ar, reward_coins])
