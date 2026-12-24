extends Node3D
## Hauptszene des Vertical Slice: "Die Gasse der ersten Buchstaben" (Region 1 - A0/A1).
## Baut eine realistisch beleuchtete, modulare 3D-Sandstein-Gasse mit PBR-Materialien,
## 6 leuchtenden Buchstaben-Tafeln, 2 NPCs, Sprachraetsel-Tor und UI-Anbindung.

const UIManagerScript := preload("res://scripts/ui/ui_manager.gd")

var player: PlayerController
var ui_manager: CanvasLayer

var _mat_sandstone: StandardMaterial3D
var _mat_sandstone_dark: StandardMaterial3D
var _mat_cobble: StandardMaterial3D
var _mat_wood: StandardMaterial3D
var _mat_fabric_terracotta: StandardMaterial3D
var _mat_gold_accent: StandardMaterial3D


func _ready() -> void:
	_init_pbr_materials()
	_build_environment_and_sun()
	_build_alley_architecture()
	_spawn_player()
	_spawn_letter_tablets()
	_spawn_npcs()
	_spawn_word_puzzle_gate()
	_attach_ui_manager()


func _unhandled_input(event: InputEvent) -> void:
	if ui_manager == null or player == null:
		return
	if event.is_action_pressed("interact") and not ui_manager.has_open_modal():
		player.trigger_interact(ui_manager)
	elif event.is_action_pressed("toggle_codex"):
		ui_manager.toggle_codex()
	elif event.is_action_pressed("toggle_harakat"):
		var new_mode := ProfileManager.cycle_harakat_mode()
		ui_manager.show_toast("Vokalzeichen (Harakat): %s" % _harakat_label(new_mode))
	elif event.is_action_pressed("toggle_writing_pad"):
		ui_manager.open_writing_pad("ba")


func _init_pbr_materials() -> void:
	_mat_sandstone = StandardMaterial3D.new()
	_mat_sandstone.albedo_color = Color(0.84, 0.72, 0.54)
	_mat_sandstone.roughness = 0.88

	_mat_sandstone_dark = StandardMaterial3D.new()
	_mat_sandstone_dark.albedo_color = Color(0.68, 0.55, 0.40)
	_mat_sandstone_dark.roughness = 0.92

	_mat_cobble = StandardMaterial3D.new()
	_mat_cobble.albedo_color = Color(0.62, 0.56, 0.47)
	_mat_cobble.roughness = 0.85

	_mat_wood = StandardMaterial3D.new()
	_mat_wood.albedo_color = Color(0.36, 0.22, 0.13)
	_mat_wood.roughness = 0.78

	_mat_fabric_terracotta = StandardMaterial3D.new()
	_mat_fabric_terracotta.albedo_color = Color(0.72, 0.28, 0.18)
	_mat_fabric_terracotta.roughness = 0.95

	_mat_gold_accent = StandardMaterial3D.new()
	_mat_gold_accent.albedo_color = Color(0.85, 0.67, 0.28)
	_mat_gold_accent.metallic = 0.75
	_mat_gold_accent.roughness = 0.32


func _build_environment_and_sun() -> void:
	var env := Environment.new()
	var sky := Sky.new()
	var sky_mat := ProceduralSkyMaterial.new()
	sky_mat.sky_top_color = Color(0.24, 0.48, 0.78)
	sky_mat.sky_horizon_color = Color(0.88, 0.76, 0.60)
	sky_mat.ground_bottom_color = Color(0.45, 0.36, 0.26)
	sky_mat.ground_horizon_color = Color(0.78, 0.66, 0.50)
	sky.sky_material = sky_mat

	env.background_mode = Environment.BG_SKY
	env.sky = sky
	env.tonemap_mode = Environment.TONE_MAPPER_ACES
	env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
	env.ambient_light_energy = 0.65
	env.fog_enabled = true
	env.fog_light_color = Color(0.88, 0.78, 0.64)
	env.fog_density = 0.004

	var world_env := WorldEnvironment.new()
	world_env.name = "WorldEnvironment"
	world_env.environment = env
	add_child(world_env)

	var sun := DirectionalLight3D.new()
	sun.name = "SunLight"
	sun.light_color = Color(1.0, 0.92, 0.78)
	sun.light_energy = 1.65
	sun.shadow_enabled = true
	sun.rotation_degrees = Vector3(-42.0, -35.0, 0.0)
	add_child(sun)


func _build_alley_architecture() -> void:
	var world_root := Node3D.new()
	world_root.name = "AlleyArchitecture"
	add_child(world_root)

	# Bodenflaeche (Gasse + Basar-Vorplatz hinter dem Tor)
	_add_static_box(world_root, "GroundAlley", Vector3(0, -0.5, -18), Vector3(26, 1.0, 76), _mat_cobble)

	# Linke & rechte Sandstein-Hausfassaden entlang der Gasse (z = 12 bis z = -26)
	for side in [-1.0, 1.0]:
		var x_pos := side * 9.5
		_add_static_box(world_root, "WallBlockSouth_%s" % str(side), Vector3(x_pos, 3.2, 4.0), Vector3(4.5, 6.4, 16.0), _mat_sandstone)
		_add_static_box(world_root, "WallBlockMid_%s" % str(side), Vector3(x_pos, 3.8, -11.0), Vector3(4.5, 7.6, 14.0), _mat_sandstone_dark)
		_add_static_box(world_root, "WallBlockNorth_%s" % str(side), Vector3(x_pos, 3.0, -23.0), Vector3(4.5, 6.0, 10.0), _mat_sandstone)

	# Suedliche Rueckwand (Hafen-Eingang)
	_add_static_box(world_root, "SouthBoundary", Vector3(0, 2.5, 14.0), Vector3(24, 5.0, 2.0), _mat_sandstone_dark)

	# Schattenspendende Zedernholz-Pergolen ueber der Gasse
	for z_beam in [6.0, -2.0, -10.0, -18.0]:
		_add_static_box(world_root, "WoodBeam_%d" % int(z_beam), Vector3(0, 5.2, z_beam), Vector3(15.0, 0.35, 0.45), _mat_wood)

	# Kleiner Brunnen auf dem Platz von Meister Karim
	_add_static_box(world_root, "FountainBase", Vector3(0, 0.45, -1.5), Vector3(2.8, 0.9, 2.8), _mat_sandstone_dark)
	var water_mat := StandardMaterial3D.new()
	water_mat.albedo_color = Color(0.18, 0.54, 0.68)
	water_mat.roughness = 0.12
	_add_static_box(world_root, "FountainWater", Vector3(0, 0.88, -1.5), Vector3(2.1, 0.12, 2.1), water_mat)

	# Marktstand fuer Haendlerin Layla (rechts nahe Gasseneingang)
	_add_static_box(world_root, "LaylaCounter", Vector3(5.6, 0.55, 6.0), Vector3(1.5, 1.1, 3.6), _mat_wood)
	_add_static_box(world_root, "LaylaAwning", Vector3(5.6, 2.7, 6.0), Vector3(2.4, 0.15, 4.0), _mat_fabric_terracotta)

	# Orientierungsschild hinter dem Tor ("Der grosse Basar")
	var bazaar_sign := Label3D.new()
	bazaar_sign.text = "السُّوقُ الكَبِيرُ\nDer grosse Basar (Region 2)"
	bazaar_sign.position = Vector3(0, 3.2, -38.0)
	bazaar_sign.pixel_size = 0.012
	bazaar_sign.font_size = 64
	bazaar_sign.modulate = Color(1.0, 0.92, 0.72)
	bazaar_sign.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	world_root.add_child(bazaar_sign)


func _spawn_player() -> void:
	player = PlayerController.new()
	player.name = "Player"
	player.position = Vector3(0, 0.2, 9.5)
	add_child(player)

	var col := CollisionShape3D.new()
	var cap := CapsuleShape3D.new()
	cap.radius = 0.38
	cap.height = 1.75
	col.shape = cap
	col.position = Vector3(0, 0.9, 0)
	player.add_child(col)

	# Visueller Avatar-Platzhalter (spaeter 1:1 durch Blender-glTF-Charakter ersetzbar)
	var avatar_vis := Node3D.new()
	avatar_vis.name = "AvatarVisual"
	player.add_child(avatar_vis)

	var body_mesh := MeshInstance3D.new()
	var cap_mesh := CapsuleMesh.new()
	cap_mesh.radius = 0.34
	cap_mesh.height = 1.5
	body_mesh.mesh = cap_mesh
	body_mesh.position = Vector3(0, 0.85, 0)
	var tunic_mat := StandardMaterial3D.new()
	tunic_mat.albedo_color = Color(0.16, 0.36, 0.52)
	tunic_mat.roughness = 0.85
	body_mesh.material_override = tunic_mat
	avatar_vis.add_child(body_mesh)

	var head_mesh := MeshInstance3D.new()
	var sphere := SphereMesh.new()
	sphere.radius = 0.22
	head_mesh.mesh = sphere
	head_mesh.position = Vector3(0, 1.72, 0)
	avatar_vis.add_child(head_mesh)

	# Third-Person-Kamera mit SpringArm3D
	var cam_pivot := Node3D.new()
	cam_pivot.name = "CameraPivot"
	cam_pivot.position = Vector3(0, 1.6, 0)
	player.add_child(cam_pivot)

	var spring := SpringArm3D.new()
	spring.name = "SpringArm3D"
	spring.spring_length = 4.8
	spring.rotation_degrees = Vector3(-16.0, 0.0, 0.0)
	cam_pivot.add_child(spring)

	var cam := Camera3D.new()
	cam.name = "Camera3D"
	cam.fov = 62.0
	cam.current = true
	spring.add_child(cam)

	# Interaktionsbereich um den Spieler
	var interact_area := Area3D.new()
	interact_area.name = "InteractionArea"
	var sphere_col := CollisionShape3D.new()
	var sphere_shape := SphereShape3D.new()
	sphere_shape.radius = 2.6
	sphere_col.shape = sphere_shape
	interact_area.add_child(sphere_col)
	player.add_child(interact_area)


func _spawn_letter_tablets() -> void:
	var placements := [
		{"id": "alif", "pos": Vector3(-5.2, 0.0, 5.5)},
		{"id": "ba", "pos": Vector3(-5.5, 0.0, -3.5)},
		{"id": "ta", "pos": Vector3(5.2, 0.0, -5.5)},
		{"id": "dal", "pos": Vector3(-5.4, 0.0, -12.5)},
		{"id": "ra", "pos": Vector3(5.4, 0.0, -14.5)},
		{"id": "sin", "pos": Vector3(-4.8, 0.0, -21.0)},
	]

	var container := Node3D.new()
	container.name = "LetterTablets"
	add_child(container)

	for item in placements:
		var lid: String = item["id"]
		var data := ContentDB.get_letter(lid)
		var tablet := LetterTablet.new()
		tablet.name = "Tablet_%s" % lid
		tablet.letter_id = lid
		tablet.position = item["pos"]
		container.add_child(tablet)

		var col := CollisionShape3D.new()
		var box_s := BoxShape3D.new()
		box_s.size = Vector3(1.6, 2.2, 1.6)
		col.shape = box_s
		col.position = Vector3(0, 1.1, 0)
		tablet.add_child(col)

		var pedestal := MeshInstance3D.new()
		var ped_mesh := BoxMesh.new()
		ped_mesh.size = Vector3(0.9, 1.3, 0.45)
		pedestal.mesh = ped_mesh
		pedestal.position = Vector3(0, 0.65, 0)
		pedestal.material_override = _mat_sandstone_dark
		tablet.add_child(pedestal)

		var glyph := Label3D.new()
		glyph.text = String(data.get("form_isolated", "?"))
		glyph.position = Vector3(0, 1.85, 0)
		glyph.font_size = 128
		glyph.pixel_size = 0.008
		glyph.modulate = Color(1.0, 0.88, 0.45)
		glyph.billboard = BaseMaterial3D.BILLBOARD_ENABLED
		tablet.add_child(glyph)

		var glow := OmniLight3D.new()
		glow.position = Vector3(0, 1.8, 0)
		glow.omni_range = 4.2
		glow.light_energy = 2.0
		glow.light_color = Color(1.0, 0.78, 0.35)
		tablet.add_child(glow)

		tablet.setup_visuals(glyph, glow)


func _spawn_npcs() -> void:
	_create_npc(
		"NPC_Karim",
		Vector3(-2.0, 0.0, 1.2),
		"dlg_karim_intro",
		"Meister Karim",
		"الأُسْتَاذُ كَرِيم",
		Color(0.55, 0.25, 0.16)
	)
	_create_npc(
		"NPC_Layla",
		Vector3(4.3, 0.0, 6.0),
		"dlg_layla_stand",
		"Haendlerin Layla",
		"البَائِعَةُ لَيْلَى",
		Color(0.22, 0.48, 0.34)
	)


func _create_npc(node_name: String, pos: Vector3, dlg_id: String, name_de: String, name_ar: String, robe_color: Color) -> void:
	var npc := NPCCharacter.new()
	npc.name = node_name
	npc.position = pos
	npc.dialogue_id = dlg_id
	npc.npc_display_de = name_de
	npc.npc_display_ar = name_ar
	add_child(npc)

	var col := CollisionShape3D.new()
	var shape := SphereShape3D.new()
	shape.radius = 1.6
	col.shape = shape
	col.position = Vector3(0, 1.0, 0)
	npc.add_child(col)

	var body := MeshInstance3D.new()
	var cm := CapsuleMesh.new()
	cm.radius = 0.35
	cm.height = 1.55
	body.mesh = cm
	body.position = Vector3(0, 0.85, 0)
	var mat := StandardMaterial3D.new()
	mat.albedo_color = robe_color
	mat.roughness = 0.88
	body.material_override = mat
	npc.add_child(body)

	var label := Label3D.new()
	label.text = "%s\n%s" % [name_ar, name_de]
	label.position = Vector3(0, 2.25, 0)
	label.font_size = 44
	label.pixel_size = 0.007
	label.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	label.modulate = Color(1.0, 0.96, 0.85)
	npc.add_child(label)


func _spawn_word_puzzle_gate() -> void:
	var gate := WordPuzzleGate.new()
	gate.name = "WordPuzzleGate_Bab"
	gate.position = Vector3(0, 0, -27.5)
	add_child(gate)

	# Monumentaler Sandstein-Torbogen
	_add_static_box(gate, "LeftPillar", Vector3(-4.2, 3.0, 0), Vector3(3.2, 6.0, 1.8), _mat_sandstone_dark)
	_add_static_box(gate, "RightPillar", Vector3(4.2, 3.0, 0), Vector3(3.2, 6.0, 1.8), _mat_sandstone_dark)
	_add_static_box(gate, "TopArch", Vector3(0, 5.4, 0), Vector3(11.6, 1.4, 2.0), _mat_sandstone)

	# Linker & rechter Torfluegel (drehen sich beim Loesen)
	var left_hinge := Node3D.new()
	left_hinge.position = Vector3(-2.5, 0, 0)
	gate.add_child(left_hinge)
	var left_leaf := MeshInstance3D.new()
	var leaf_mesh := BoxMesh.new()
	leaf_mesh.size = Vector3(2.45, 4.6, 0.3)
	left_leaf.mesh = leaf_mesh
	left_leaf.position = Vector3(1.22, 2.3, 0)
	left_leaf.material_override = _mat_wood
	left_hinge.add_child(left_leaf)

	var right_hinge := Node3D.new()
	right_hinge.position = Vector3(2.5, 0, 0)
	gate.add_child(right_hinge)
	var right_leaf := MeshInstance3D.new()
	right_leaf.mesh = leaf_mesh
	right_leaf.position = Vector3(-1.22, 2.3, 0)
	right_leaf.material_override = _mat_wood
	right_hinge.add_child(right_leaf)

	# Solide Kollision solange das Tor geschlossen ist
	var blocker_body := StaticBody3D.new()
	gate.add_child(blocker_body)
	var blocker_col := CollisionShape3D.new()
	var blocker_shape := BoxShape3D.new()
	blocker_shape.size = Vector3(5.2, 4.6, 0.8)
	blocker_col.shape = blocker_shape
	blocker_col.position = Vector3(0, 2.3, 0)
	blocker_body.add_child(blocker_col)

	# Interaktionszone vor dem Tor
	var trigger_col := CollisionShape3D.new()
	var trigger_shape := BoxShape3D.new()
	trigger_shape.size = Vector3(5.4, 3.0, 4.0)
	trigger_col.shape = trigger_shape
	trigger_col.position = Vector3(0, 1.5, 1.8)
	gate.add_child(trigger_col)

	var inscription := Label3D.new()
	inscription.text = "؟ ؟ ؟\n(Bilde: Tor / Tuer)"
	inscription.position = Vector3(0, 5.4, 1.1)
	inscription.font_size = 56
	inscription.pixel_size = 0.008
	inscription.modulate = Color(1.0, 0.85, 0.42)
	gate.add_child(inscription)

	gate.setup_doors(left_hinge, right_hinge, blocker_col)


func _attach_ui_manager() -> void:
	ui_manager = UIManagerScript.new()
	ui_manager.name = "UIManager"
	add_child(ui_manager)
	ui_manager.bind_player(player)


func _add_static_box(parent: Node3D, box_name: String, pos: Vector3, size: Vector3, mat: Material) -> void:
	var body := StaticBody3D.new()
	body.name = box_name
	body.position = pos
	parent.add_child(body)

	var mesh_inst := MeshInstance3D.new()
	var box := BoxMesh.new()
	box.size = size
	mesh_inst.mesh = box
	mesh_inst.material_override = mat
	body.add_child(mesh_inst)

	var col := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = size
	col.shape = shape
	body.add_child(col)


func _harakat_label(mode: String) -> String:
	match mode:
		"full":
			return "Voll (A0–A2)"
		"partial":
			return "Nur neue Woerter (B1)"
		"off":
			return "Aus (B2–C1)"
		_:
			return mode
