class_name CompanionFalcon3D
extends Node3D
## Begleiter-Falke "Shahin" (صَقْرٌ) in der 3D-Open-World (Godot 4.3+).
## Kreist sanft ueber dem Spieler, neigt sich zum naechsten Lernziel und
## liefert auf Knopfdruck kontextsensitive Arabisch-Hinweise & Wortwurzeln.

signal falcon_tip_requested(tip_ar: String, tip_de: String)

@export var orbit_radius: float = 3.2
@export var hover_height: float = 3.8
@export var orbit_speed: float = 0.75

var _angle: float = 0.0
var _target_node: Node3D
var _left_wing: MeshInstance3D
var _right_wing: MeshInstance3D
var _tip_index: int = 0

const CONTEXT_TIPS := [
	{
		"ar": "اِقْرَأْ مِنَ اليَمِينِ إِلَى اليَسَارِ!",
		"de": "Lies Arabisch immer von rechts nach links (RTL)."
	},
	{
		"ar": "الجَذْرُ الثُّلَاثِيُّ مِفْتَاحُ المَعْنَى (ك-ت-ب).",
		"de": "Drei Wurzel-Konsonanten verbinden ganze Wortfamilien: كِتَاب (Buch), مَكْتَبَة (Bibliothek)."
	},
	{
		"ar": "الحَرَكَاتُ تُسَاعِدُكَ عَلَى النُّطْقِ الصَّحِيحِ.",
		"de": "Fatha (a), Kasra (i) und Damma (u) zeigen die kurzen Vokale."
	},
	{
		"ar": "لَا تَنْسَ اِسْتِكْشَافَ الفَوَانِيسِ وَالأَبْوَابِ!",
		"de": "Entdecke funkelnde Welt-Hotspots (✦) und oeffne Wort-Tore mit Medaillons."
	},
]


func _ready() -> void:
	_build_falcon_mesh()


func set_follow_target(node: Node3D) -> void:
	_target_node = node


func _build_falcon_mesh() -> void:
	if ModelKitLoader.try_spawn(self, "falcon_shahin", Vector3(0.0, -0.35, 0.0), 180.0, Vector3(0.85, 0.85, 0.85), "FalconShahinHQ") != null:
		return

	var body_mat := StandardMaterial3D.new()
	body_mat.albedo_color = Color(0.54, 0.36, 0.20)
	body_mat.roughness = 0.65

	var gold_mat := StandardMaterial3D.new()
	gold_mat.albedo_color = Color(0.95, 0.78, 0.36)
	gold_mat.metallic = 0.45
	gold_mat.emission_enabled = true
	gold_mat.emission = Color(0.95, 0.72, 0.24)
	gold_mat.emission_energy_multiplier = 0.35

	var body := MeshInstance3D.new()
	var body_mesh := CapsuleMesh.new()
	body_mesh.radius = 0.16
	body_mesh.height = 0.56
	body.mesh = body_mesh
	body.rotation_degrees = Vector3(90.0, 0.0, 0.0)
	body.material_override = body_mat
	add_child(body)

	var crest := MeshInstance3D.new()
	var crest_mesh := SphereMesh.new()
	crest_mesh.radius = 0.12
	crest.mesh = crest_mesh
	crest.position = Vector3(0.0, 0.06, -0.32)
	crest.material_override = gold_mat
	add_child(crest)

	var wing_mesh := BoxMesh.new()
	wing_mesh.size = Vector3(0.72, 0.04, 0.28)

	_left_wing = MeshInstance3D.new()
	_left_wing.mesh = wing_mesh
	_left_wing.position = Vector3(-0.42, 0.02, 0.0)
	_left_wing.material_override = body_mat
	add_child(_left_wing)

	_right_wing = MeshInstance3D.new()
	_right_wing.mesh = wing_mesh
	_right_wing.position = Vector3(0.42, 0.02, 0.0)
	_right_wing.material_override = body_mat
	add_child(_right_wing)


func _process(delta: float) -> void:
	_angle += orbit_speed * delta
	var center := Vector3.ZERO
	if _target_node != null and is_instance_valid(_target_node):
		center = _target_node.global_position
	var bob := sin(_angle * 2.2) * 0.28
	var desired := center + Vector3(cos(_angle) * orbit_radius, hover_height + bob, sin(_angle) * orbit_radius)
	global_position = global_position.lerp(desired, minf(1.0, delta * 3.5))
	rotation.y = -_angle

	var flap := sin(_angle * 7.5) * 0.32
	if _left_wing != null:
		_left_wing.rotation.z = flap
	if _right_wing != null:
		_right_wing.rotation.z = -flap


func request_next_tip() -> Dictionary:
	var tip: Dictionary = CONTEXT_TIPS[_tip_index % CONTEXT_TIPS.size()]
	_tip_index += 1
	falcon_tip_requested.emit(str(tip["ar"]), str(tip["de"]))
	return tip
