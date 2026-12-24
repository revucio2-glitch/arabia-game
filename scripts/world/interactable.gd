class_name Interactable
extends Area3D
## Basisklasse fuer alle interaktiven 3D-Objekte in der Open World
## (Buchstaben-Steintafeln, NPCs, Sprachraetsel-Tore, Schilder, Kochstellen).

@export var prompt_de: String = "Interagieren"
@export var prompt_ar: String = ""


func can_interact() -> bool:
	return true


func get_prompt_text() -> String:
	if prompt_ar != "":
		var formatted := ArabicTextHelper.format_arabic(prompt_ar, ProfileManager.get_harakat_mode(), true)
		return "[E] %s (%s)" % [prompt_de, formatted]
	return "[E] %s" % prompt_de


func interact(_player: PlayerController, _ui_manager: Node) -> void:
	pass
