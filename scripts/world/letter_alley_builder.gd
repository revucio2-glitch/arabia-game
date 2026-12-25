extends Node3D
## Phase 2 – Vollstaendige Region 1 ("Die Stadt der Buchstaben") + Basar-Vorplatz (Region 2 Einstieg).
## 6 begehbare Bezirke mit allen 28 arabischen Buchstaben-Steintafeln, 6 NPCs und
## 2 Sprachraetsel-Toren (بَاب zum Basar, كِتَاب zum Bibliothekshof).

const UIManagerScript := preload("res://scripts/ui/ui_manager.gd")
const Phase3BuilderScript := preload("res://scripts/world/phase3_regions_builder.gd")
const Phase4BuilderScript := preload("res://scripts/world/phase4_regions_builder.gd")
const PerfManagerScript := preload("res://scripts/world/world_performance_manager.gd")
const DayNightScript := preload("res://scripts/world/day_night_cycle.gd")
const LanternManagerScript := preload("res://scripts/world/lantern_atmosphere_manager.gd")

var player: PlayerController
var ui_manager: CanvasLayer
var perf_manager: WorldPerformanceManager
var day_night: DayNightCycle
var lantern_manager: LanternAtmosphereManager
var _sun_light: DirectionalLight3D
var _world_env_node: WorldEnvironment

var _mat_sandstone: StandardMaterial3D
var _mat_sandstone_dark: StandardMaterial3D
var _mat_cobble: StandardMaterial3D
var _mat_wood: StandardMaterial3D
var _mat_fabric_terracotta: StandardMaterial3D
var _mat_fabric_indigo: StandardMaterial3D
var _mat_fabric_saffron: StandardMaterial3D
var _mat_foliage: StandardMaterial3D
var _mat_water: StandardMaterial3D


func _ready() -> void:
	_init_pbr_materials()
	_build_environment_and_sun()
	_build_city_architecture()
	_attach_open_world_regions()
	_spawn_player()
	_spawn_all_28_letter_tablets()
	_spawn_all_npcs()
	_spawn_word_puzzle_gates()
	_attach_ui_manager()
	_attach_performance_manager()


func _attach_open_world_regions() -> void:
	var p3: Phase3RegionsBuilder = Phase3BuilderScript.new()
	p3.name = "Phase3OpenWorld"
	add_child(p3)
	p3.build_all_phase3_regions()

	var p4: Phase4RegionsBuilder = Phase4BuilderScript.new()
	p4.name = "Phase4OpenWorld"
	add_child(p4)
	p4.build_all_phase4_regions()


func _attach_performance_manager() -> void:
	perf_manager = PerfManagerScript.new()
	perf_manager.name = "WorldPerformanceManager"
	add_child(perf_manager)
	perf_manager.configure(player, _sun_light, _world_env_node, self)
	if ui_manager and ui_manager.has_method("bind_performance_manager"):
		ui_manager.bind_performance_manager(perf_manager)

	day_night = DayNightScript.new()
	day_night.name = "DayNightCycle"
	add_child(day_night)
	day_night.configure(_sun_light, _world_env_node)
	if ui_manager and ui_manager.has_method("bind_day_night_cycle"):
		ui_manager.bind_day_night_cycle(day_night)

	lantern_manager = LanternManagerScript.new()
	lantern_manager.name = "LanternAtmosphereManager"
	add_child(lantern_manager)
	lantern_manager.build_lanterns()
	lantern_manager.bind_day_night(day_night)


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
	_mat_sandstone = _make_pbr(Color(0.84, 0.72, 0.54), 0.88)
	_mat_sandstone_dark = _make_pbr(Color(0.66, 0.54, 0.39), 0.92)
	_mat_cobble = _make_pbr(Color(0.62, 0.56, 0.47), 0.85)
	_mat_wood = _make_pbr(Color(0.36, 0.22, 0.13), 0.78)
	_mat_fabric_terracotta = _make_pbr(Color(0.72, 0.28, 0.18), 0.95)
	_mat_fabric_indigo = _make_pbr(Color(0.18, 0.32, 0.52), 0.94)
	_mat_fabric_saffron = _make_pbr(Color(0.84, 0.62, 0.18), 0.92)
	_mat_foliage = _make_pbr(Color(0.22, 0.44, 0.22), 0.85)
	_mat_water = _make_pbr(Color(0.16, 0.52, 0.66), 0.12)


func _make_pbr(col: Color, rough: float) -> StandardMaterial3D:
	var mat := StandardMaterial3D.new()
	mat.albedo_color = col
	mat.roughness = rough
	return mat


func _build_environment_and_sun() -> void:
	var env := Environment.new()
	var sky := Sky.new()
	var sky_mat := ProceduralSkyMaterial.new()
	sky_mat.sky_top_color = Color(0.22, 0.46, 0.78)
	sky_mat.sky_horizon_color = Color(0.90, 0.77, 0.60)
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
	env.fog_density = 0.0022

	_world_env_node = WorldEnvironment.new()
	_world_env_node.name = "WorldEnvironment"
	_world_env_node.environment = env
	add_child(_world_env_node)

	_sun_light = DirectionalLight3D.new()
	_sun_light.name = "SunLight"
	_sun_light.light_color = Color(1.0, 0.92, 0.78)
	_sun_light.light_energy = 1.65
	_sun_light.shadow_enabled = true
	_sun_light.rotation_degrees = Vector3(-40.0, -32.0, 0.0)
	add_child(_sun_light)


func _build_city_architecture() -> void:
	var world_root := Node3D.new()
	world_root.name = "CityOfLetters"
	add_child(world_root)

	# Boden Region 1 + Uebergang Basar
	_add_static_box(world_root, "GroundMain", Vector3(0, -0.5, -2), Vector3(88, 1.0, 76), _mat_cobble)

	# Stadtmauern Region 1 (offen nach Westen bei Basar -> Oasental und nach Norden -> Wueste)
	_add_static_box(world_root, "OuterWallSouth", Vector3(0, 3.0, 34), Vector3(86, 6.0, 2.5), _mat_sandstone_dark)
	_add_static_box(world_root, "OuterWallWestCity", Vector3(-42, 3.0, 0), Vector3(2.5, 6.0, 68), _mat_sandstone_dark)
	_add_static_box(world_root, "OuterWallEast", Vector3(42, 3.0, -24), Vector3(2.5, 6.0, 120), _mat_sandstone_dark)

	# Trennwand zwischen Region 1 (Stadt der Buchstaben) und Region 2 (Basar-Vorplatz) bei z = -34
	_add_static_box(world_root, "BazaarWallWest", Vector3(-24, 3.2, -34), Vector3(36, 6.4, 2.2), _mat_sandstone)
	_add_static_box(world_root, "BazaarWallEast", Vector3(24, 3.2, -34), Vector3(36, 6.4, 2.2), _mat_sandstone)

	# Trennwand zum Nordost-Bibliothekshof (mit Tor كِتَاب bei x=20, z=-18)
	_add_static_box(world_root, "LibraryWallLeft", Vector3(13, 3.0, -18), Vector3(6.0, 6.0, 1.6), _mat_sandstone_dark)
	_add_static_box(world_root, "LibraryWallRight", Vector3(33, 3.0, -18), Vector3(15.0, 6.0, 1.6), _mat_sandstone_dark)

	# Zentraler Brunnenplatz (Meister Karim) – HQ Blender Hofbrunnen + Kollision
	if ModelKitLoader.try_spawn(world_root, "caravanserai_fountain", Vector3(0, 0, 0), 0.0, Vector3(1.15, 1.15, 1.15), "CentralFountainHQ") == null:
		_add_static_box(world_root, "CentralFountainBase", Vector3(0, 0.45, 0), Vector3(4.0, 0.9, 4.0), _mat_sandstone_dark)
		_add_static_box(world_root, "CentralFountainWater", Vector3(0, 0.92, 0), Vector3(3.1, 0.12, 3.1), _mat_water)
	else:
		_add_invisible_collider(world_root, "CentralFountainCollider", Vector3(0, 0.55, 0), Vector3(4.6, 1.1, 4.6))

	# Dekorative HQ-Sandstein-Torboegen an den Bezirks-Eingaengen & der Hauptgasse
	ModelKitLoader.try_spawn(world_root, "sandstone_archway", Vector3(0, 0, 18.0), 0.0, Vector3(1.15, 1.15, 1.15), "Archway_MainSouth")
	ModelKitLoader.try_spawn(world_root, "sandstone_archway", Vector3(-12.5, 0, 8.0), 90.0, Vector3(1.05, 1.05, 1.05), "Archway_Calligraphy")
	ModelKitLoader.try_spawn(world_root, "sandstone_archway", Vector3(12.5, 0, 8.0), 90.0, Vector3(1.05, 1.05, 1.05), "Archway_Artisans")
	ModelKitLoader.try_spawn(world_root, "sandstone_archway", Vector3(0, 0, -34.0), 0.0, Vector3(1.25, 1.25, 1.25), "Archway_BazaarGate")

	# Schattenspendende Zedernholz-Pergolen entlang der Hauptgasse
	for z_beam in [22.0, 14.0, -10.0, -20.0, -28.0]:
		_add_static_box(world_root, "Pergola_%d" % int(z_beam), Vector3(0, 5.2, z_beam), Vector3(14.0, 0.35, 0.45), _mat_wood)

	# Marktstaende (Layla in der Gasse, Yusuf am Basar-Vorplatz)
	_build_market_stall(world_root, "StallLayla", Vector3(6.8, 0, 14.0), _mat_fabric_terracotta, 180.0)
	_build_market_stall(world_root, "StallYusuf", Vector3(-6.0, 0, -45.0), _mat_fabric_saffron, 0.0)
	_build_market_stall(world_root, "StallSpicesEast", Vector3(7.5, 0, -47.0), _mat_fabric_indigo, 180.0)

	# Oasen-Palmen in den Hoefen fuer realistisches Orient-Flair
	for palm_pos in [
		Vector3(-24, 0, 8), Vector3(-28, 0, -8),
		Vector3(24, 0, 6), Vector3(26, 0, -26),
		Vector3(-16, 0, -48), Vector3(16, 0, -50),
	]:
		_build_palm_tree(world_root, palm_pos)

	# Arabische Stadthaeuser mit Mashrabiya-Erkern entlang der Stadtmauer (Skyline)
	var house_placements := [
		[Vector3(-34.0, 0.0, 22.0), 90.0],
		[Vector3(-34.0, 0.0, -4.0), 90.0],
		[Vector3(34.0, 0.0, 20.0), -90.0],
		[Vector3(34.0, 0.0, -4.0), -90.0],
		[Vector3(-24.0, 0.0, -42.0), 0.0],
		[Vector3(24.0, 0.0, -42.0), 0.0],
	]
	for idx in range(house_placements.size()):
		var hp: Array = house_placements[idx]
		ModelKitLoader.try_spawn(world_root, "arabian_house", hp[0], float(hp[1]), Vector3(1.15, 1.15, 1.15), "TownhouseHQ_%d" % idx)

	# Bezirks-Orientierungsschilder (Arabisch + Deutsch)
	_add_district_sign(world_root, Vector3(0, 4.2, 24), "حَيُّ الحُرُوفِ الأُولَى\nBezirk 1: Grundbuchstaben & Hafen-Gasse")
	_add_district_sign(world_root, Vector3(-22, 4.0, 8), "حَيُّ القَارِبِ\nBezirk 2: Kalligrafie-Hof (ب ت ث ن)")
	_add_district_sign(world_root, Vector3(22, 4.0, 8), "رِوَاقُ الحِرَفِيِّينَ\nBezirk 3: Handwerker-Arkade (ج ح خ)")
	_add_district_sign(world_root, Vector3(0, 4.4, -2), "سَاحَةُ الشَّمْسِ\nBezirk 4: Sonnenplatz (س ش ص ض)")
	_add_district_sign(world_root, Vector3(-22, 4.0, -18), "حَدِيقَةُ الحَلَقَاتِ\nBezirk 5: Schleifen-Garten (ط ظ ع غ ف ق)")
	_add_district_sign(world_root, Vector3(24, 4.0, -26), "سَاحَةُ المَكْتَبَةِ\nBezirk 6: Bibliothekshof (ك ل م ه)")
	_add_district_sign(world_root, Vector3(0, 4.4, -52), "السُّوقُ الكَبِيرُ\nRegion 2: Der grosse Basar (Einstieg)")


func _build_market_stall(parent: Node3D, stall_name: String, pos: Vector3, awning_mat: Material, rot_y_deg: float = 0.0) -> void:
	var root := Node3D.new()
	root.name = stall_name
	root.position = pos
	parent.add_child(root)
	if ModelKitLoader.try_spawn(root, "market_stall", Vector3.ZERO, rot_y_deg, Vector3.ONE, "MarketStallHQ") != null:
		_add_invisible_collider(root, "CounterCollider", Vector3(0, 0.55, 0), Vector3(1.9, 1.1, 4.0))
	else:
		_add_static_box(root, "Counter", Vector3(0, 0.55, 0), Vector3(2.0, 1.1, 4.2), _mat_wood)
		_add_static_box(root, "Awning", Vector3(0, 2.75, 0), Vector3(3.0, 0.16, 4.6), awning_mat)


func _add_invisible_collider(parent: Node3D, col_name: String, pos: Vector3, size: Vector3) -> void:
	var body := StaticBody3D.new()
	body.name = col_name
	body.position = pos
	parent.add_child(body)
	var col := CollisionShape3D.new()
	var sh := BoxShape3D.new()
	sh.size = size
	col.shape = sh
	body.add_child(col)


func _build_palm_tree(parent: Node3D, pos: Vector3) -> void:
	var tree := Node3D.new()
	tree.position = pos
	parent.add_child(tree)
	if ModelKitLoader.try_spawn(tree, "date_palm", Vector3.ZERO, float(int(pos.x * 13 + pos.z * 7) % 360), Vector3.ONE, "DatePalmHQ") != null:
		return
	var trunk := MeshInstance3D.new()
	var cyl := CylinderMesh.new()
	cyl.top_radius = 0.20
	cyl.bottom_radius = 0.34
	cyl.height = 5.4
	trunk.mesh = cyl
	trunk.position = Vector3(0, 2.7, 0)
	trunk.material_override = _mat_wood
	tree.add_child(trunk)

	var crown := MeshInstance3D.new()
	var sph := SphereMesh.new()
	sph.radius = 1.8
	sph.height = 1.6
	crown.mesh = sph
	crown.position = Vector3(0, 5.4, 0)
	crown.material_override = _mat_foliage
	tree.add_child(crown)


func _add_district_sign(parent: Node3D, pos: Vector3, text: String) -> void:
	var lbl := Label3D.new()
	lbl.text = text
	lbl.position = pos
	lbl.font_size = 52
	lbl.pixel_size = 0.009
	lbl.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	lbl.modulate = Color(1.0, 0.94, 0.78)
	parent.add_child(lbl)


func _spawn_player() -> void:
	player = PlayerController.new()
	player.name = "Player"
	player.position = Vector3(0, 0.2, 22.0)

	var col := CollisionShape3D.new()
	var cap := CapsuleShape3D.new()
	cap.radius = 0.38
	cap.height = 1.75
	col.shape = cap
	col.position = Vector3(0, 0.9, 0)
	player.add_child(col)

	var avatar_vis := Node3D.new()
	avatar_vis.name = "AvatarVisual"
	player.add_child(avatar_vis)

	var body_mesh := MeshInstance3D.new()
	var cap_mesh := CapsuleMesh.new()
	cap_mesh.radius = 0.34
	cap_mesh.height = 1.5
	body_mesh.mesh = cap_mesh
	body_mesh.position = Vector3(0, 0.85, 0)
	body_mesh.material_override = _make_pbr(Color(0.16, 0.36, 0.52), 0.85)
	avatar_vis.add_child(body_mesh)

	var head_mesh := MeshInstance3D.new()
	var sphere := SphereMesh.new()
	sphere.radius = 0.22
	head_mesh.mesh = sphere
	head_mesh.position = Vector3(0, 1.72, 0)
	avatar_vis.add_child(head_mesh)

	var cam_pivot := Node3D.new()
	cam_pivot.name = "CameraPivot"
	cam_pivot.position = Vector3(0, 1.6, 0)
	player.add_child(cam_pivot)

	var spring := SpringArm3D.new()
	spring.name = "SpringArm3D"
	spring.spring_length = 5.2
	spring.rotation_degrees = Vector3(-18.0, 0.0, 0.0)
	cam_pivot.add_child(spring)

	var cam := Camera3D.new()
	cam.name = "Camera3D"
	cam.fov = 62.0
	cam.current = true
	spring.add_child(cam)

	var interact_area := Area3D.new()
	interact_area.name = "InteractionArea"
	var sphere_col := CollisionShape3D.new()
	var sphere_shape := SphereShape3D.new()
	sphere_shape.radius = 2.8
	sphere_col.shape = sphere_shape
	interact_area.add_child(sphere_col)
	player.add_child(interact_area)

	# Erst jetzt zur Szene hinzufuegen, damit @onready in PlayerController._ready() alle Kinder findet!
	add_child(player)


func _spawn_all_28_letter_tablets() -> void:
	# Alle 28 arabischen Buchstaben sauber auf die 6 Bezirke der Stadt verteilt
	var positions_by_id := {
		# Bezirk 1 (Gruppe 1: Nicht-verbundene Grundbuchstaben & Langvokale - Hauptgasse Sued)
		"alif": Vector3(-5.0, 0, 19.0),
		"dal": Vector3(5.0, 0, 19.0),
		"dhal": Vector3(-5.5, 0, 13.0),
		"ra": Vector3(-5.5, 0, 7.5),
		"zay": Vector3(5.5, 0, 7.5),
		"waw": Vector3(-5.5, 0, 2.5),
		"ya": Vector3(5.5, 0, 2.5),
		# Bezirk 2 (Gruppe 2: Boots-Gruppe - Westlicher Kalligrafie-Hof)
		"ba": Vector3(-16.0, 0, 11.0),
		"ta": Vector3(-22.0, 0, 11.0),
		"tha": Vector3(-28.0, 0, 11.0),
		"nun": Vector3(-22.0, 0, 4.0),
		# Bezirk 3 (Gruppe 3: Haken-Gruppe - Oestliche Handwerker-Arkade)
		"jim": Vector3(17.0, 0, 11.0),
		"ha_sharp": Vector3(23.0, 0, 11.0),
		"kha": Vector3(29.0, 0, 11.0),
		# Bezirk 4 (Gruppe 4: Zacken- & Schalen-Gruppe - Sonnenplatz Mitte)
		"sin": Vector3(-6.5, 0, -8.0),
		"shin": Vector3(6.5, 0, -8.0),
		"sad": Vector3(-6.5, 0, -15.0),
		"dad": Vector3(6.5, 0, -15.0),
		# Bezirk 5 (Gruppe 5: Schleifen- & Hals-Gruppe - Nordwest-Garten)
		"ta_emph": Vector3(-16.0, 0, -14.0),
		"za_emph": Vector3(-23.0, 0, -14.0),
		"ayn": Vector3(-30.0, 0, -14.0),
		"ghayn": Vector3(-16.0, 0, -23.0),
		"fa": Vector3(-23.0, 0, -23.0),
		"qaf": Vector3(-30.0, 0, -23.0),
		# Bezirk 6 (Gruppe 6: Kernbuchstaben - Nordost-Bibliothekshof)
		"kaf": Vector3(16.0, 0, -24.0),
		"lam": Vector3(22.0, 0, -24.0),
		"mim": Vector3(28.0, 0, -24.0),
		"ha_soft": Vector3(22.0, 0, -29.5),
	}

	var container := Node3D.new()
	container.name = "All28LetterTablets"
	add_child(container)

	for lid in positions_by_id.keys():
		var data := ContentDB.get_letter(lid)
		if data.is_empty():
			continue
		var tablet := LetterTablet.new()
		tablet.name = "Tablet_%s" % lid
		tablet.letter_id = lid
		tablet.position = positions_by_id[lid]
		container.add_child(tablet)

		var col := CollisionShape3D.new()
		var box_s := BoxShape3D.new()
		box_s.size = Vector3(1.8, 2.2, 1.8)
		col.shape = box_s
		col.position = Vector3(0, 1.1, 0)
		tablet.add_child(col)

		if ModelKitLoader.try_spawn(tablet, "letter_stele", Vector3.ZERO, 0.0, Vector3(0.95, 0.95, 0.95), "SteleHQ") == null:
			var pedestal := MeshInstance3D.new()
			var ped_mesh := BoxMesh.new()
			ped_mesh.size = Vector3(0.9, 1.3, 0.45)
			pedestal.mesh = ped_mesh
			pedestal.position = Vector3(0, 0.65, 0)
			pedestal.material_override = _mat_sandstone_dark
			tablet.add_child(pedestal)

		var glyph := Label3D.new()
		glyph.text = String(data.get("form_isolated", "?"))
		glyph.position = Vector3(0, 2.02, 0)
		glyph.font_size = 128
		glyph.pixel_size = 0.008
		glyph.modulate = Color(1.0, 0.88, 0.45)
		glyph.billboard = BaseMaterial3D.BILLBOARD_ENABLED
		tablet.add_child(glyph)

		var glow := OmniLight3D.new()
		glow.position = Vector3(0, 1.8, 0)
		glow.omni_range = 3.8
		glow.light_energy = 1.9
		glow.light_color = Color(1.0, 0.78, 0.35)
		tablet.add_child(glow)

		tablet.setup_visuals(glyph, glow)


func _spawn_all_npcs() -> void:
	_create_npc("NPC_Karim", Vector3(-2.5, 0, 3.8), "dlg_karim_intro", "Meister Karim", "الأُسْتَاذُ كَرِيم", Color(0.55, 0.25, 0.16))
	_create_npc("NPC_Layla", Vector3(5.2, 0, 14.0), "dlg_layla_stand", "Haendlerin Layla", "البَائِعَةُ لَيْلَى", Color(0.22, 0.48, 0.34))
	_create_npc("NPC_Nadia", Vector3(-19.0, 0, 7.5), "dlg_nadia_calligraphy", "Kalligrafin Nadia", "الخَطَّاطَةُ نَادِيَة", Color(0.48, 0.22, 0.44))
	_create_npc("NPC_Tariq", Vector3(3.2, 0, -5.0), "dlg_tariq_house", "Baumeister Tariq", "المُهَنْدِسُ طَارِق", Color(0.32, 0.36, 0.48))
	_create_npc("NPC_Yusuf", Vector3(-4.2, 0, -45.0), "dlg_yusuf_bazaar", "Haendler Yusuf", "التَّاجِرُ يُوسُف", Color(0.70, 0.48, 0.14))
	_create_npc("NPC_Salma", Vector3(17.5, 0, -28.0), "dlg_salma_exam", "Gelehrte Salma", "العَالِمَةُ سَلْمَى", Color(0.18, 0.42, 0.48))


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
	shape.radius = 1.8
	col.shape = shape
	col.position = Vector3(0, 1.0, 0)
	npc.add_child(col)

	if ModelKitLoader.try_spawn(npc, "scholar_karim", Vector3.ZERO, 0.0, Vector3(0.98, 0.98, 0.98), "ScholarHQ") == null:
		var body := MeshInstance3D.new()
		var cm := CapsuleMesh.new()
		cm.radius = 0.35
		cm.height = 1.55
		body.mesh = cm
		body.position = Vector3(0, 0.85, 0)
		body.material_override = _make_pbr(robe_color, 0.88)
		npc.add_child(body)

	var label := Label3D.new()
	label.text = "%s\n%s" % [name_ar, name_de]
	label.position = Vector3(0, 2.42, 0)
	label.font_size = 44
	label.pixel_size = 0.007
	label.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	label.modulate = Color(1.0, 0.96, 0.85)
	npc.add_child(label)


func _spawn_word_puzzle_gates() -> void:
	# Tor 1: Haupttor zum Grossen Basar (بَاب = Tor / Tuer)
	_build_single_gate(
		"WordPuzzleGate_Bab",
		Vector3(0, 0, -34.0),
		"gate_bab",
		"بَاب",
		"Tor / Tuer",
		PackedStringArray(["ب", "ا", "ب", "ت", "د", "س"]),
		"Tipp: Hoer auf den Klang 'baab' – es beginnt und endet mit ب!",
		"Wortbildung: ب (Ba) + ا (langes a) + ب (Ba). Alif verbindet nach links nicht."
	)

	# Tor 2: Bibliotheks-Tor im Nordosten (كِتَاب = Buch)
	_build_single_gate(
		"WordPuzzleGate_Kitab",
		Vector3(20.5, 0, -18.0),
		"gate_kitab",
		"كِتَاب",
		"Buch",
		PackedStringArray(["ك", "ت", "ا", "ب", "م", "ر"]),
		"Tipp: 'ki-taab' beginnt mit ك (Kaf) und endet wie بَاب mit ا + ب!",
		"Wurzel ك ت ب (Schreiben): كـ + ـتـ + ـا + ب = كِتَاب."
	)


func _build_single_gate(
	node_name: String,
	pos: Vector3,
	gid: String,
	word_vow: String,
	word_de: String,
	tiles: PackedStringArray,
	hint_kid: String,
	hint_adult: String
) -> void:
	var gate := WordPuzzleGate.new()
	gate.name = node_name
	gate.position = pos
	gate.gate_id = gid
	gate.target_word_vocalized = word_vow
	gate.target_word_german = word_de
	gate.available_tiles = tiles
	gate.hint_kid_de = hint_kid
	gate.hint_adult_de = hint_adult
	add_child(gate)

	_add_static_box(gate, "LeftPillar", Vector3(-3.8, 3.0, 0), Vector3(2.4, 6.0, 1.8), _mat_sandstone_dark)
	_add_static_box(gate, "RightPillar", Vector3(3.8, 3.0, 0), Vector3(2.4, 6.0, 1.8), _mat_sandstone_dark)
	_add_static_box(gate, "TopArch", Vector3(0, 5.4, 0), Vector3(10.0, 1.4, 2.0), _mat_sandstone)

	var left_hinge := Node3D.new()
	left_hinge.position = Vector3(-2.5, 0, 0)
	gate.add_child(left_hinge)
	var leaf_mesh := BoxMesh.new()
	leaf_mesh.size = Vector3(2.45, 4.6, 0.3)

	var left_leaf := MeshInstance3D.new()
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

	var blocker_body := StaticBody3D.new()
	gate.add_child(blocker_body)
	var blocker_col := CollisionShape3D.new()
	var blocker_shape := BoxShape3D.new()
	blocker_shape.size = Vector3(5.2, 4.6, 0.8)
	blocker_col.shape = blocker_shape
	blocker_col.position = Vector3(0, 2.3, 0)
	blocker_body.add_child(blocker_col)

	var trigger_col := CollisionShape3D.new()
	var trigger_shape := BoxShape3D.new()
	trigger_shape.size = Vector3(5.4, 3.0, 4.4)
	trigger_col.shape = trigger_shape
	trigger_col.position = Vector3(0, 1.5, 1.8)
	gate.add_child(trigger_col)

	var inscription := Label3D.new()
	inscription.text = "؟ ؟ ؟\n(Bilde: %s)" % word_de
	inscription.position = Vector3(0, 5.4, 1.1)
	inscription.font_size = 52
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
