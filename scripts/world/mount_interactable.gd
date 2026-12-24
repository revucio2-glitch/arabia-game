class_name MountInteractable
extends Interactable
## Reittier im Oasental (Pferd حِصَانٌ oder Kamel جَمَلٌ) fuer schnelles Open-World-Reisen.

@export var mount_id: String = "mount_horse"
@export var mount_name_de: String = "Arabisches Pferd"
@export var mount_name_ar: String = "حِصَانٌ"
@export var mount_speed: float = 13.5


func get_prompt_text() -> String:
	var ar := ArabicTextHelper.format_arabic(mount_name_ar, ProfileManager.get_harakat_mode(), true)
	return "[E] Aufsteigen / Absteigen: %s (%s)" % [mount_name_de, ar]


func interact(player: PlayerController, ui_manager: Node) -> void:
	if player == null:
		return
	var mounted := player.toggle_mount(mount_name_de, mount_name_ar, mount_speed)
	AudioManager.play_sfx("correct")
	if mounted:
		QuestManager.record_event("mount_animal", mount_id, 1)
		if ui_manager and ui_manager.has_method("show_toast"):
			ui_manager.show_toast("Du reitest jetzt: %s (%s) – schneller in der Open World!" % [mount_name_de, mount_name_ar])
	else:
		if ui_manager and ui_manager.has_method("show_toast"):
			ui_manager.show_toast("Abgestiegen – wieder zu Fuss unterwegs.")
