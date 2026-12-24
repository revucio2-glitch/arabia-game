class_name PlayerController
extends CharacterBody3D
## Third-Person-Steuerung fuer PC (Tastatur/Maus/Gamepad) und Android (Touch-Joystick & Wisch-Kamera).

signal interactable_focus_changed(interactable: Interactable)

@export var walk_speed: float = 5.2
@export var sprint_speed: float = 8.4
@export var jump_velocity: float = 5.4
@export var mouse_sensitivity: float = 0.0035
@export var rotation_speed: float = 10.0

var gravity: float = ProjectSettings.get_setting("physics/3d/default_gravity", 9.8)
var input_locked: bool = false
var is_mounted: bool = false
var current_mount_name: String = ""
var _mount_speed: float = 12.5

var _touch_move_vector: Vector2 = Vector2.ZERO
var _nearby_interactables: Array[Interactable] = []
var _focused_interactable: Interactable = null
var _is_rotating_camera: bool = false

@onready var camera_pivot: Node3D = $CameraPivot
@onready var spring_arm: SpringArm3D = $CameraPivot/SpringArm3D
@onready var camera: Camera3D = $CameraPivot/SpringArm3D/Camera3D
@onready var avatar_mesh: Node3D = $AvatarVisual
@onready var interaction_area: Area3D = $InteractionArea


func _ready() -> void:
	if interaction_area:
		interaction_area.area_entered.connect(_on_interaction_area_entered)
		interaction_area.area_exited.connect(_on_interaction_area_exited)


func toggle_mount(mount_de: String, mount_ar: String, speed_val: float) -> bool:
	is_mounted = not is_mounted
	if is_mounted:
		current_mount_name = "%s (%s)" % [mount_de, mount_ar]
		_mount_speed = speed_val
		if avatar_mesh:
			avatar_mesh.position.y = 0.75
	else:
		current_mount_name = ""
		if avatar_mesh:
			avatar_mesh.position.y = 0.0
	return is_mounted


func get_compass_direction_de_ar() -> String:
	## Liefert aktuelle Blickrichtung als deutsche + arabische Himmelsrichtung fuer die Wueste.
	if camera_pivot == null:
		return "Norden (شَمَال)"
	var fwd := -camera_pivot.global_transform.basis.z
	if absf(fwd.z) >= absf(fwd.x):
		return "Norden (شَمَال)" if fwd.z < 0.0 else "Sueden (جَنُوب)"
	return "Osten (شَرْق)" if fwd.x > 0.0 else "Westen (غَرْب)"


func set_input_locked(locked: bool) -> void:
	input_locked = locked
	if locked:
		_is_rotating_camera = false
		_touch_move_vector = Vector2.ZERO


func set_touch_move_vector(vec: Vector2) -> void:
	_touch_move_vector = vec.limit_length(1.0)


func trigger_jump() -> void:
	if not input_locked and is_on_floor():
		velocity.y = jump_velocity


func apply_camera_look(delta_px: Vector2) -> void:
	if input_locked or camera_pivot == null:
		return
	camera_pivot.rotate_y(-delta_px.x * mouse_sensitivity)
	var pitch := spring_arm.rotation.x - delta_px.y * mouse_sensitivity
	spring_arm.rotation.x = clampf(pitch, deg_to_rad(-55.0), deg_to_rad(18.0))


func trigger_interact(ui_manager: Node) -> void:
	if input_locked or _focused_interactable == null:
		return
	_focused_interactable.interact(self, ui_manager)


func get_focused_interactable() -> Interactable:
	return _focused_interactable


func _unhandled_input(event: InputEvent) -> void:
	if input_locked:
		return
	if event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_RIGHT:
		_is_rotating_camera = event.pressed
	elif event is InputEventMouseMotion and _is_rotating_camera:
		apply_camera_look(event.relative)


func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity.y -= gravity * delta

	if input_locked:
		velocity.x = move_toward(velocity.x, 0.0, walk_speed * 6.0 * delta)
		velocity.z = move_toward(velocity.z, 0.0, walk_speed * 6.0 * delta)
		move_and_slide()
		return

	if Input.is_action_just_pressed("jump") and is_on_floor():
		velocity.y = jump_velocity

	var input_vec := Input.get_vector("move_left", "move_right", "move_forward", "move_backward")
	if _touch_move_vector.length() > 0.05:
		input_vec = _touch_move_vector

	var basis_yaw := Basis(Vector3.UP, camera_pivot.global_rotation.y)
	var direction := (basis_yaw * Vector3(input_vec.x, 0.0, input_vec.y)).normalized()

	var current_speed := _mount_speed if is_mounted else (sprint_speed if Input.is_action_pressed("sprint") else walk_speed)

	if direction.length() > 0.05:
		velocity.x = move_toward(velocity.x, direction.x * current_speed, current_speed * 8.0 * delta)
		velocity.z = move_toward(velocity.z, direction.z * current_speed, current_speed * 8.0 * delta)
		var target_angle := atan2(direction.x, direction.z)
		avatar_mesh.rotation.y = lerp_angle(avatar_mesh.rotation.y, target_angle, rotation_speed * delta)
	else:
		velocity.x = move_toward(velocity.x, 0.0, current_speed * 10.0 * delta)
		velocity.z = move_toward(velocity.z, 0.0, current_speed * 10.0 * delta)

	move_and_slide()
	_refresh_closest_interactable()


func _on_interaction_area_entered(area: Area3D) -> void:
	if area is Interactable and not (area in _nearby_interactables):
		_nearby_interactables.append(area)
		_refresh_closest_interactable()


func _on_interaction_area_exited(area: Area3D) -> void:
	if area is Interactable:
		_nearby_interactables.erase(area)
		_refresh_closest_interactable()


func _refresh_closest_interactable() -> void:
	var best: Interactable = null
	var best_dist := INF
	for item in _nearby_interactables:
		if not is_instance_valid(item) or not item.can_interact():
			continue
		var d := global_position.distance_squared_to(item.global_position)
		if d < best_dist:
			best_dist = d
			best = item
	if best != _focused_interactable:
		_focused_interactable = best
		interactable_focus_changed.emit(_focused_interactable)
