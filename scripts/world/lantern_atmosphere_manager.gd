class_name LanternAtmosphereManager
extends Node3D
## Dynamische arabische Laternen (فَانُوسٌ) in allen 5 Regionen + Oasental.
## Schaltet warmes Laternenlicht automatisch bei Goldener Stunde und Sternennacht ein
## (schattenfrei & mobilfreundlich fuer konstante 60 FPS auf PC & Android).

const LANTERN_POSITIONS := [
	# Region 1: Stadt der Buchstaben
	Vector3(-5.5, 0.0, 14.0),
	Vector3(5.5, 0.0, 4.0),
	Vector3(-5.5, 0.0, -8.0),
	Vector3(5.5, 0.0, -18.0),
	# Region 2: Grosser Basar
	Vector3(-6.0, 0.0, -48.0),
	Vector3(6.0, 0.0, -60.0),
	# Oasental-Hub
	Vector3(-48.0, 0.0, -48.0),
	Vector3(-62.0, 0.0, -56.0),
	# Region 3: Wueste der Geheimnisse (Brunnen & Ruinen)
	Vector3(-4.0, 0.0, -96.0),
	Vector3(4.0, 0.0, -118.0),
	# Region 4: Palast des Wissens
	Vector3(-7.0, 0.0, -182.0),
	Vector3(7.0, 0.0, -196.0),
	# Region 5: Koenigreich der Meister (Zitadelle)
	Vector3(-7.5, 0.0, -258.0),
	Vector3(7.5, 0.0, -274.0),
]

var _glass_material: StandardMaterial3D
var _lantern_lights: Array[OmniLight3D] = []
var _is_night_glow: bool = false


func build_lanterns() -> void:
	var pole_mat := StandardMaterial3D.new()
	pole_mat.albedo_color = Color(0.24, 0.18, 0.14)
	pole_mat.metallic = 0.45
	pole_mat.roughness = 0.65

	_glass_material = StandardMaterial3D.new()
	_glass_material.albedo_color = Color(0.95, 0.86, 0.64)
	_glass_material.roughness = 0.25
	_glass_material.emission_enabled = true
	_glass_material.emission = Color(1.0, 0.72, 0.30)
	_glass_material.emission_energy_multiplier = 0.15

	var idx := 0
	for pos in LANTERN_POSITIONS:
		var root := Node3D.new()
		root.name = "ArabianLantern_%02d" % idx
		root.position = pos
		add_child(root)

		var pole := MeshInstance3D.new()
		var pole_mesh := CylinderMesh.new()
		pole_mesh.top_radius = 0.08
		pole_mesh.bottom_radius = 0.11
		pole_mesh.height = 3.2
		pole.mesh = pole_mesh
		pole.position = Vector3(0.0, 1.6, 0.0)
		pole.material_override = pole_mat
		root.add_child(pole)

		if ModelKitLoader.try_spawn(root, "arabian_lantern", Vector3(0.0, 2.82, 0.0), float(idx * 35), Vector3(0.58, 0.58, 0.58), "LanternHQ") == null:
			var glass := MeshInstance3D.new()
			var glass_mesh := BoxMesh.new()
			glass_mesh.size = Vector3(0.36, 0.48, 0.36)
			glass.mesh = glass_mesh
			glass.position = Vector3(0.0, 3.35, 0.0)
			glass.material_override = _glass_material
			root.add_child(glass)

			var cap := MeshInstance3D.new()
			var cap_mesh := CylinderMesh.new()
			cap_mesh.top_radius = 0.03
			cap_mesh.bottom_radius = 0.28
			cap_mesh.height = 0.24
			cap.mesh = cap_mesh
			cap.position = Vector3(0.0, 3.72, 0.0)
			cap.material_override = pole_mat
			root.add_child(cap)

		var light := OmniLight3D.new()
		light.position = Vector3(0.0, 3.35, 0.0)
		light.light_color = Color(1.0, 0.76, 0.36)
		light.light_energy = 0.0
		light.omni_range = 14.0
		light.shadow_enabled = false
		light.visible = false
		root.add_child(light)
		_lantern_lights.append(light)
		idx += 1


func bind_day_night(day_night: DayNightCycle) -> void:
	if day_night == null:
		return
	day_night.phase_changed.connect(_on_phase_changed)
	var ph := day_night.get_current_phase()
	_on_phase_changed(String(ph.get("de", "Morgen")), String(ph.get("ar", "")))


func _on_phase_changed(phase_de: String, _phase_ar: String) -> void:
	var energy := 0.0
	var emission := 0.12
	if phase_de == "Goldene Stunde":
		energy = 1.35
		emission = 1.8
		_is_night_glow = true
	elif phase_de == "Sternennacht":
		energy = 2.60
		emission = 3.6
		_is_night_glow = true
	else:
		_is_night_glow = false

	if _glass_material:
		_glass_material.emission_energy_multiplier = emission
	for light in _lantern_lights:
		light.visible = energy > 0.05
		light.light_energy = energy
