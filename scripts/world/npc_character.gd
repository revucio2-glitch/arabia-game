class_name NPCCharacter
extends Interactable
## Interaktiver NPC (Lehrer, Haendler, Gelehrter) mit voll vertontem Arabisch-Dialog.

@export var dialogue_id: String = "dlg_karim_intro"
@export var npc_display_de: String = "Meister Karim"
@export var npc_display_ar: String = "الأُسْتَاذُ كَرِيم"


func get_prompt_text() -> String:
	var ar := ArabicTextHelper.format_arabic(npc_display_ar, ProfileManager.get_harakat_mode(), true)
	return "[E] Mit %s sprechen (%s)" % [npc_display_de, ar]


func interact(_player: PlayerController, ui_manager: Node) -> void:
	if ui_manager and ui_manager.has_method("open_dialogue"):
		ui_manager.open_dialogue(dialogue_id)
