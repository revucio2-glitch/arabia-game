class_name WordPuzzleGate
extends Interactable
## Sprachraetsel-Tor: Oeffnet sich erst, wenn der Spieler das richtige arabische Wort
## aus gesammelten Buchstaben bildet (z. B. ب + ا + ب = بَاب fuer "Tor").

@export var gate_id: String = "gate_bab"
@export var target_word_vocalized: String = "بَاب"
@export var target_word_german: String = "Tor / Tuer"
@export var available_tiles: PackedStringArray = PackedStringArray(["ب", "ا", "ب", "ت", "د", "س"])
@export var hint_kid_de: String = "Tipp: Hoer auf den Klang 'baab' – es beginnt und endet mit dem Boot-Buchstaben ب!"
@export var hint_adult_de: String = "Wortbildung: ب (Ba) + ا (langes a) + ب (Ba). Beachte, dass Alif nach links nicht verbindet."

var left_door: Node3D
var right_door: Node3D
var blocker_collision: CollisionShape3D
var _is_open: bool = false


func setup_doors(p_left: Node3D, p_right: Node3D, p_blocker: CollisionShape3D) -> void:
	left_door = p_left
	right_door = p_right
	blocker_collision = p_blocker
	if ProfileManager.is_gate_opened(gate_id):
		_open_doors_immediately()


func can_interact() -> bool:
	return not _is_open


func get_prompt_text() -> String:
	return "[E] Sprachraetsel-Tor untersuchen (Wort fuer '%s' bilden)" % target_word_german


func interact(_player: PlayerController, ui_manager: Node) -> void:
	if _is_open:
		return
	if ui_manager and ui_manager.has_method("open_word_gate_puzzle"):
		ui_manager.open_word_gate_puzzle(self)


func solve_and_open() -> void:
	if _is_open:
		return
	_is_open = true
	AudioManager.play_sfx("gate_open")
	ProfileManager.mark_gate_opened(gate_id)
	QuestManager.record_event("open_gate", gate_id, 1)
	if blocker_collision:
		blocker_collision.set_deferred("disabled", true)

	var tween := create_tween().set_parallel(true)
	if left_door:
		tween.tween_property(left_door, "rotation:y", deg_to_rad(-105.0), 1.4).set_trans(Tween.TRANS_SINE)
	if right_door:
		tween.tween_property(right_door, "rotation:y", deg_to_rad(105.0), 1.4).set_trans(Tween.TRANS_SINE)


func _open_doors_immediately() -> void:
	_is_open = true
	if blocker_collision:
		blocker_collision.disabled = true
	if left_door:
		left_door.rotation.y = deg_to_rad(-105.0)
	if right_door:
		right_door.rotation.y = deg_to_rad(105.0)
