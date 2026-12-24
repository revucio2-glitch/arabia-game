class_name ManuscriptLectern
extends Interactable
## Interaktives Manuskript-Lesepult in der Grossen Bibliothek & im Archiv der Gelehrten.
## Oeffnet einen gestuften arabischen Lesetext (A1-C1) inkl. Harakat-Leselupe & Restaurations-Raetsel.

@export var story_id: String = "story_b2_observatory"


func get_prompt_text() -> String:
	var st := ContentDB.get_story(story_id)
	if st.is_empty():
		return super.get_prompt_text()
	var restored := ProfileManager.is_story_restored(story_id)
	var verb := "Manuskript lesen" if restored else "Manuskript restaurieren"
	return "[E] %s [%s]: %s (%s)" % [verb, st["cefr"], st["title_de"], st["title_ar"]]


func interact(_player: PlayerController, ui_manager: Node) -> void:
	if ui_manager and ui_manager.has_method("open_library_story_modal"):
		ui_manager.open_library_story_modal(story_id)
