class_name LetterTablet
extends Interactable
## Leuchtende Buchstaben-Steintafel in der 3D-Welt (alle 28 Buchstaben in Region 1).

@export var letter_id: String = "alif"

var _base_y: float = 0.0
var _time: float = 0.0
var _glyph_label: Label3D
var _glow_light: OmniLight3D


func setup_visuals(glyph_label: Label3D, glow_light: OmniLight3D) -> void:
	_glyph_label = glyph_label
	_glow_light = glow_light
	if _glyph_label:
		_base_y = _glyph_label.position.y
	_refresh_appearance()


func _process(delta: float) -> void:
	if _glyph_label:
		_time += delta
		_glyph_label.position.y = _base_y + sin(_time * 2.2) * 0.08


func get_prompt_text() -> String:
	var data := ContentDB.get_letter(letter_id)
	if data.is_empty():
		return super.get_prompt_text()
	var discovered := letter_id in ProfileManager.get_active_profile().get("discovered_letters", [])
	var verb := "Ansehen & Schreiben" if discovered else "Buchstabe entdecken"
	return "[E] %s: %s (%s)" % [verb, data["name_de"], data["form_isolated"]]


func interact(_player: PlayerController, ui_manager: Node) -> void:
	var data := ContentDB.get_letter(letter_id)
	if data.is_empty():
		return
	var newly_discovered := ProfileManager.mark_letter_discovered(letter_id)
	if newly_discovered:
		QuestManager.record_event("collect_letter", letter_id, 1)
		AudioManager.play_sfx("letter_found")
	AudioManager.play_voice(String(data.get("audio_id", "")), false)
	_refresh_appearance()
	if ui_manager and ui_manager.has_method("open_letter_discovery"):
		ui_manager.open_letter_discovery(letter_id, newly_discovered)


func _refresh_appearance() -> void:
	var discovered := letter_id in ProfileManager.get_active_profile().get("discovered_letters", [])
	if _glow_light:
		_glow_light.light_color = Color(0.35, 0.85, 0.55) if discovered else Color(1.0, 0.78, 0.35)
		_glow_light.light_energy = 1.0 if discovered else 2.2
