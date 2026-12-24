class_name FastTravelStone
extends Interactable
## Schnellreise-Wegstein (حَجَرُ السَّفَرِ) fuer alle 5 Regionen + Oasental in der Open World.

@export var stone_id: String = "ws_city_of_letters"
@export var region_name_de: String = "Stadt der Buchstaben"
@export var region_name_ar: String = "مَدِينَةُ الحُرُوفِ"
@export var arrival_position: Vector3 = Vector3(0, 0.4, 22.0)


func get_prompt_text() -> String:
	var ar := ArabicTextHelper.format_arabic(region_name_ar, ProfileManager.get_harakat_mode(), true)
	return "[E] Schnellreise-Wegstein: %s (%s)" % [region_name_de, ar]


func interact(_player: PlayerController, ui_manager: Node) -> void:
	if ProfileManager.unlock_waystone(stone_id):
		AudioManager.play_sfx("letter_found")
		if ui_manager and ui_manager.has_method("show_toast"):
			ui_manager.show_toast("Wegstein freigeschaltet: %s (%s)" % [region_name_de, region_name_ar])
	if ui_manager and ui_manager.has_method("open_fast_travel_modal"):
		ui_manager.open_fast_travel_modal()
