class_name CookingStation
extends Interactable
## Interaktive Kochstelle im Oasental-Haus: Oeffnet die arabische Rezept-Kueche (A2/B1).

@export var default_recipe_id: String = "rec_mint_tea"


func get_prompt_text() -> String:
	var ar := ArabicTextHelper.format_arabic("المَطْبَخُ", ProfileManager.get_harakat_mode(), true)
	return "[E] Arabisch kochen (%s)" % ar


func interact(_player: PlayerController, ui_manager: Node) -> void:
	if ui_manager and ui_manager.has_method("open_cooking_modal"):
		ui_manager.open_cooking_modal(default_recipe_id)
