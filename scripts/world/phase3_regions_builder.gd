class_name Phase3RegionsBuilder
extends Node3D
## Phase 3 Open-World-Erweiterung (nahtlos an Region 1 angebunden):
##   - Region 2: Der grosse Basar (z = -36 bis -86)
##   - Hub: Oasental mit eigenem Haus (6 Moebelplaetze), Kochstelle & Reitstall (x = -46 bis -98)
##   - Region 3: Die Wueste der Geheimnisse (z = -86 bis -176) mit Brunnen, Schatztruhe,
##               Sternenruinen und Sprachraetsel-Tor وَاحَة Richtung Palast des Wissens.

var _mat_sandstone: StandardMaterial3D
var _mat_sandstone_dark: StandardMaterial3D
var _mat_desert_sand: StandardMaterial3D
var _mat_oasis_grass: StandardMaterial3D
var _mat_wood: StandardMaterial3D
var _mat_water: StandardMaterial3D
var _mat_gold: StandardMaterial3D
var _mat_foliage: StandardMaterial3D


func build_all_phase3_regions() -> void:
	_init_materials()
	_build_great_bazaar()
	_build_oasis_valley()
	_build_desert_of_secrets()


func _init_materials() -> void:
	_mat_sandstone = _pbr(Color(0.84, 0.72, 0.54), 0.88)
	_mat_sandstone_dark = _pbr(Color(0.64, 0.52, 0.37), 0.92)
	_mat_desert_sand = _pbr(Color(0.89, 0.74, 0.48), 0.94)
	_mat_oasis_grass = _pbr(Color(0.32, 0.52, 0.26), 0.90)
	_mat_wood = _pbr(Color(0.36, 0.22, 0.13), 0.78)
	_mat_water = _pbr(Color(0.14, 0.56, 0.68), 0.10)
	_mat_gold = _pbr(Color(0.86, 0.68, 0.24), 0.30, 0.80)
	_mat_foliage = _pbr(Color(0.20, 0.44, 0.22), 0.85)


func _pbr(col: Color, rough: float, metallic: float = 0.0) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = col
	m.roughness = rough
	m.metallic = metallic
	return m


# =============================================================================
# REGION 2: DER GROSSE BASAR (z = -36 bis -86)
# =============================================================================
func _build_great_bazaar() -> void:
	var root := Node3D.new()
	root.name = "Region2_GreatBazaar"
	add_child(root)

	_add_box(root, "BazaarGround", Vector3(0, -0.5, -66), Vector3(88, 1.0, 52), _pbr(Color(0.66, 0.59, 0.48), 0.86))

	# Bunte Basar-Marktstaende entlang der Markthalle
	var colors := [
		Color(0.76, 0.26, 0.18),
		Color(0.18, 0.34, 0.56),
		Color(0.85, 0.60, 0.16),
		Color(0.18, 0.50, 0.36),
	]
	for i in range(4):
		var z_row := -54.0 - i * 8.0
		_add_market_stall(root, "BazaarWest_%d" % i, Vector3(-13.5, 0, z_row), _pbr(colors[i], 0.93))
		_add_market_stall(root, "BazaarEast_%d" % i, Vector3(13.5, 0, z_row), _pbr(colors[(i + 2) % 4], 0.93))

	# Basar-Brunnen in der Platzmitte – HQ Blender Hofbrunnen
	if ModelKitLoader.try_spawn(root, "caravanserai_fountain", Vector3(0, 0, -66), 0.0, Vector3(1.15, 1.15, 1.15), "BazaarFountainHQ") == null:
		_add_box(root, "BazaarFountainBase", Vector3(0, 0.45, -66), Vector3(4.2, 0.9, 4.2), _mat_sandstone_dark)
		_add_box(root, "BazaarFountainWater", Vector3(0, 0.92, -66), Vector3(3.3, 0.12, 3.3), _mat_water)

	# Teppichhaendler Hakim (A2 Verhandeln)
	_spawn_npc(root, "NPC_Hakim", Vector3(-9.5, 0, -64.0), "dlg_hakim_bargain", "Haendler Hakim", "التَّاجِرُ حَكِيم", Color(0.68, 0.22, 0.18))

	# Wegweiser nach Westen (Oasental) & Norden (Wueste)
	_add_sign(root, Vector3(-28, 3.8, -60), "← إِلَى الوَاحَةِ وَبَيْتِكَ\nNach Westen: Oasental (Eigenes Haus, Kochen, Reiten)")
	_add_sign(root, Vector3(0, 4.2, -84), "↑ صَحْرَاءُ الأَسْرَارِ\nNach Norden: Region 3 – Wueste der Geheimnisse")


# =============================================================================
# HUB: OASENTAL – EIGENES HAUS, KOCHSTELLE & REITSTALL (x = -46 bis -98)
# =============================================================================
func _build_oasis_valley() -> void:
	var root := Node3D.new()
	root.name = "Hub_OasisValley"
	add_child(root)

	# Boden & Oasen-Teich
	_add_box(root, "OasisGround", Vector3(-70, -0.5, -56), Vector3(56, 1.0, 64), _mat_oasis_grass)
	_add_box(root, "OasisPond", Vector3(-62, 0.02, -52), Vector3(14, 0.12, 10), _mat_water)

	# Palmen rund um die Oase
	for p in [
		Vector3(-54, 0, -45), Vector3(-68, 0, -44), Vector3(-72, 0, -58),
		Vector3(-54, 0, -62), Vector3(-84, 0, -46), Vector3(-84, 0, -68),
	]:
		_add_palm(root, p)

	_add_sign(root, Vector3(-62, 4.4, -44), "وَاحَةُ البَيْتِ\nOasental: Dein Haus, Arabische Kueche & Reitstall")

	# DEIN EIGENES OASENHAUS (offene Sandstein-Villa mit begehbaren Raeumen bei x=-78, z=-56)
	var house_origin := Vector3(-78, 0, -56)
	_add_box(root, "HouseFloor", house_origin + Vector3(0, 0.06, 0), Vector3(14, 0.15, 14), _mat_sandstone)
	_add_box(root, "HouseBackWall", house_origin + Vector3(-7, 2.2, 0), Vector3(0.6, 4.4, 14), _mat_sandstone_dark)
	_add_box(root, "HouseNorthWall", house_origin + Vector3(0, 2.2, -7), Vector3(14, 4.4, 0.6), _mat_sandstone_dark)
	_add_box(root, "HouseSouthWall", house_origin + Vector3(0, 2.2, 7), Vector3(14, 4.4, 0.6), _mat_sandstone_dark)
	_add_sign(root, house_origin + Vector3(0, 4.6, 0), "بَيْتُكَ فِي الوَاحَةِ\nDein eigenes Haus (klicke Moebelplaetze mit E)")

	# 6 interaktive Moebelplaetze im Haus
	var furn_offsets := {
		"furn_table": Vector3(-1.5, 0.15, 0.0),
		"furn_chair": Vector3(1.2, 0.15, 0.0),
		"furn_carpet": Vector3(0.0, 0.15, 3.2),
		"furn_desk": Vector3(-4.2, 0.15, -3.5),
		"furn_lamp": Vector3(-4.2, 0.15, 3.5),
		"furn_bed": Vector3(3.0, 0.15, -4.0),
	}
	for fid in furn_offsets.keys():
		_spawn_furniture_spot(root, fid, house_origin + furn_offsets[fid])

	# ARABISCHE KOCHSTELLE & KOECHIN AMINA (suedlich vom Teich bei x=-64, z=-68)
	_spawn_cooking_station(root, Vector3(-64, 0, -68))
	_spawn_npc(root, "NPC_Amina", Vector3(-60, 0, -67), "dlg_amina_kitchen", "Koechin Amina", "الطَّبَّاخَةُ أَمِينَة", Color(0.62, 0.34, 0.18))

	# REITSTALL & STALLMEISTER ZAYD (nordwestlich bei x=-66, z=-34)
	_add_box(root, "StableRoof", Vector3(-66, 3.4, -34), Vector3(12, 0.25, 6), _mat_wood)
	_spawn_npc(root, "NPC_Zayd", Vector3(-60, 0, -34), "dlg_zayd_stables", "Stallmeister Zayd", "زَيْدٌ رَاعِي الخَيْلِ", Color(0.28, 0.36, 0.22))
	_spawn_mount(root, "mount_horse", Vector3(-66, 0, -34), "Arabisches Pferd", "حِصَانٌ", 13.5, Color(0.42, 0.24, 0.14))
	_spawn_mount(root, "mount_camel", Vector3(-70, 0, -34), "Wuestenkamel", "جَمَلٌ", 11.8, Color(0.76, 0.58, 0.34))


# =============================================================================
# REGION 3: DIE WUESTE DER GEHEIMNISSE (z = -88 bis -176)
# =============================================================================
func _build_desert_of_secrets() -> void:
	var root := Node3D.new()
	root.name = "Region3_DesertOfSecrets"
	add_child(root)

	# Weite goldene Wuestenflaeche
	_add_box(root, "DesertFloor", Vector3(0, -0.5, -134), Vector3(120, 1.0, 96), _mat_desert_sand)

	# Stilisierte 3D-Duenen am Rand fuer realistische Wuestensilhouette
	for dpos in [
		Vector3(-34, 2.2, -108), Vector3(36, 2.8, -114),
		Vector3(-42, 3.4, -142), Vector3(38, 3.2, -150),
	]:
		var dune := MeshInstance3D.new()
		var sph := SphereMesh.new()
		sph.radius = 12.0
		sph.height = 7.0
		dune.mesh = sph
		dune.position = dpos
		dune.material_override = _mat_desert_sand
		root.add_child(dune)

	# Karawanenposten & Karawanenfuehrerin Mariam
	_spawn_npc(root, "NPC_Mariam", Vector3(-4.0, 0, -98.0), "dlg_mariam_desert", "Karawanenfuehrerin Mariam", "مَرْيَمُ قَائِدَةُ القَافِلَةِ", Color(0.18, 0.36, 0.56))

	# Alter Wuestenbrunnen (البِئْرُ القَدِيمَةُ) – HQ Blender Brunnen
	if ModelKitLoader.try_spawn(root, "desert_well", Vector3(0, 0, -116), 25.0, Vector3(1.2, 1.2, 1.2), "AncientWellHQ") == null:
		_add_box(root, "AncientWellBase", Vector3(0, 0.6, -116), Vector3(3.0, 1.2, 3.0), _mat_sandstone_dark)
		_add_box(root, "AncientWellWater", Vector3(0, 1.05, -116), Vector3(2.0, 0.2, 2.0), _mat_water)
	_add_sign(root, Vector3(0, 3.4, -116), "البِئْرُ القَدِيمَةُ\nHinweis: اِتَّجِهْ شَمَالًا عِنْدَ البِئْرِ (Geh am Brunnen nach Norden)")

	# Versteckte Schatztruhe genau NOERDLICH des Brunnens (z = -136)
	_spawn_treasure_chest(root, Vector3(0, 0, -136))

	# Sternenruinen & Astronom Hassan (Wurzel-Pruefung B1) – HQ Blender Saeulen
	for rx in [-12.0, -6.0, 6.0, 12.0]:
		if ModelKitLoader.try_spawn(root, "star_ruin_pillar", Vector3(rx, 0.0, -152), rx * 10.0, Vector3(1.15, 1.15, 1.15), "RuinPillarHQ_%d" % int(rx)) == null:
			_add_box(root, "RuinPillar_%d" % int(rx), Vector3(rx, 2.8, -152), Vector3(1.4, 5.6, 1.4), _mat_sandstone_dark)
	_spawn_npc(root, "NPC_Hassan", Vector3(-6.0, 0, -150), "dlg_hassan_ruins", "Astronom Hassan", "الفَلَكِيُّ حَسَن", Color(0.24, 0.22, 0.46))

	# 3. Sprachraetsel-Tor am Nordende der Wueste: وَاحَة (Oase) -> Weg zum Palast des Wissens
	_spawn_waha_gate(root, Vector3(0, 0, -166))
	_add_sign(root, Vector3(0, 4.5, -176), "قَصْرُ المَعْرِفَةِ\nRegion 4: Der Palast des Wissens (Phase 4 Ausblick)")


func _spawn_cooking_station(parent: Node3D, pos: Vector3) -> void:
	var station := CookingStation.new()
	station.name = "OasisCookingStation"
	station.position = pos
	parent.add_child(station)

	var col := CollisionShape3D.new()
	var s := SphereShape3D.new()
	s.radius = 2.0
	col.shape = s
	col.position = Vector3(0, 1.0, 0)
	station.add_child(col)

	if ModelKitLoader.try_spawn(station, "oasis_hearth", Vector3.ZERO, 0.0, Vector3(1.15, 1.15, 1.15), "OasisHearthHQ") == null:
		_add_box(station, "Hearth", Vector3(0, 0.55, 0), Vector3(2.2, 1.1, 1.4), _mat_sandstone_dark)
		var pot := MeshInstance3D.new()
		var cm := CylinderMesh.new()
		cm.top_radius = 0.42
		cm.bottom_radius = 0.36
		cm.height = 0.45
		pot.mesh = cm
		pot.position = Vector3(0, 1.32, 0)
		pot.material_override = _mat_gold
		station.add_child(pot)

	_add_sign(station, Vector3(0, 2.4, 0), "المَطْبَخُ\nArabische Kochstelle [E]")


func _spawn_furniture_spot(parent: Node3D, furn_id: String, pos: Vector3) -> void:
	var fdata := ContentDB.get_furniture(furn_id)
	var spot := HouseFurnitureSpot.new()
	spot.name = "Spot_%s" % furn_id
	spot.furniture_id = furn_id
	spot.position = pos
	parent.add_child(spot)

	var col := CollisionShape3D.new()
	var s := SphereShape3D.new()
	s.radius = 1.6
	col.shape = s
	col.position = Vector3(0, 0.8, 0)
	spot.add_child(col)

	# Platzhalter-Ring (solange noch nicht gekauft)
	var ring := MeshInstance3D.new()
	var cyl := CylinderMesh.new()
	cyl.top_radius = 0.75
	cyl.bottom_radius = 0.75
	cyl.height = 0.08
	ring.mesh = cyl
	ring.position = Vector3(0, 0.06, 0)
	ring.material_override = _mat_gold
	spot.add_child(ring)

	# Platziertes Moebel-Mesh (wird sichtbar nach Kauf) – HQ Blender PBR Modelle
	var mesh_root := Node3D.new()
	var spawned_hq: Node3D = null
	match furn_id:
		"furn_carpet", "furn_table", "furn_chair":
			spawned_hq = ModelKitLoader.try_spawn(mesh_root, "oasis_furniture_set", Vector3.ZERO, 0.0, Vector3(0.68, 0.68, 0.68), "MajlisHQ_%s" % furn_id)
		"furn_lamp":
			spawned_hq = ModelKitLoader.try_spawn(mesh_root, "arabian_lantern", Vector3(0.0, 0.25, 0.0), 0.0, Vector3(0.95, 0.95, 0.95), "LampHQ")
		"furn_desk":
			spawned_hq = ModelKitLoader.try_spawn(mesh_root, "manuscript_lectern", Vector3.ZERO, 0.0, Vector3(0.95, 0.95, 0.95), "DeskHQ")
		"furn_bed":
			spawned_hq = ModelKitLoader.try_spawn(mesh_root, "treasure_chest", Vector3.ZERO, 0.0, Vector3(0.95, 0.95, 0.95), "ChestHQ")

	if spawned_hq == null:
		var box := MeshInstance3D.new()
		var bm := BoxMesh.new()
		bm.size = Vector3(2.0, 0.12, 2.4) if furn_id == "furn_carpet" else Vector3(1.5, 0.9, 1.1)
		box.mesh = bm
		box.position = Vector3(0, bm.size.y * 0.5, 0)
		var col_hex := String(fdata.get("color_hex", "#704224"))
		box.material_override = _pbr(Color.from_string(col_hex, Color(0.5, 0.3, 0.2)), 0.75)
		mesh_root.add_child(box)
	spot.add_child(mesh_root)

	_add_sign(spot, Vector3(0, 1.85, 0), "%s\n%s" % [fdata.get("name_ar", ""), fdata.get("name_de", furn_id)])
	spot.setup_furniture_visual(mesh_root, ring)


func _spawn_mount(parent: Node3D, mid: String, pos: Vector3, name_de: String, name_ar: String, speed_val: float, coat_col: Color) -> void:
	var mount := MountInteractable.new()
	mount.name = "Mount_%s" % mid
	mount.mount_id = mid
	mount.mount_name_de = name_de
	mount.mount_name_ar = name_ar
	mount.mount_speed = speed_val
	mount.position = pos
	parent.add_child(mount)

	var col := CollisionShape3D.new()
	var s := SphereShape3D.new()
	s.radius = 1.9
	col.shape = s
	col.position = Vector3(0, 1.0, 0)
	mount.add_child(col)

	var model_key := "arabian_camel" if mid == "mount_camel" else "arabian_horse"
	if ModelKitLoader.try_spawn(mount, model_key, Vector3.ZERO, 0.0, Vector3(0.95, 0.95, 0.95), "MountHQ_%s" % mid) == null:
		var body := MeshInstance3D.new()
		var bm := BoxMesh.new()
		bm.size = Vector3(0.85, 0.95, 2.1)
		body.mesh = bm
		body.position = Vector3(0, 1.25, 0)
		body.material_override = _pbr(coat_col, 0.85)
		mount.add_child(body)

	_add_sign(mount, Vector3(0, 2.7, 0), "%s\n%s [E]" % [name_ar, name_de])


func _spawn_treasure_chest(parent: Node3D, pos: Vector3) -> void:
	var chest := TreasureChest.new()
	chest.name = "DesertTreasureChest"
	chest.position = pos
	parent.add_child(chest)

	var col := CollisionShape3D.new()
	var s := SphereShape3D.new()
	s.radius = 2.0
	col.shape = s
	col.position = Vector3(0, 0.8, 0)
	chest.add_child(col)

	var lid_hinge := Node3D.new()
	lid_hinge.position = Vector3(0, 0.8, -0.45)
	chest.add_child(lid_hinge)
	if ModelKitLoader.try_spawn(chest, "treasure_chest", Vector3.ZERO, 0.0, Vector3(1.15, 1.15, 1.15), "TreasureChestHQ") == null:
		_add_box(chest, "ChestBase", Vector3(0, 0.4, 0), Vector3(1.4, 0.8, 0.95), _mat_wood)
		var lid := MeshInstance3D.new()
		var lm := BoxMesh.new()
		lm.size = Vector3(1.42, 0.28, 0.96)
		lid.mesh = lm
		lid.position = Vector3(0, 0.14, 0.45)
		lid.material_override = _mat_gold
		lid_hinge.add_child(lid)

	_add_sign(chest, Vector3(0, 2.1, 0), "صُنْدُوقُ الكَنْزِ\nSchatztruhe [E]")
	chest.setup_lid(lid_hinge)


func _spawn_waha_gate(parent: Node3D, pos: Vector3) -> void:
	var gate := WordPuzzleGate.new()
	gate.name = "WordPuzzleGate_Waha"
	gate.position = pos
	gate.gate_id = "gate_waha"
	gate.target_word_vocalized = "وَاحَة"
	gate.target_word_german = "Oase"
	gate.available_tiles = PackedStringArray(["و", "ا", "ح", "ة", "س", "ر"])
	gate.hint_kid_de = "Tipp: 'waa-ha' besteht aus و + ا + ح + ة!"
	gate.hint_adult_de = "Wortbildung: و (Waw) + ا (langes a) + ح (scharfes Ha) + ة (Ta marbuta) = وَاحَة."
	parent.add_child(gate)

	_add_box(gate, "WahaWallWest", Vector3(-31.0, 3.2, 0), Vector3(52.0, 6.4, 2.0), _mat_sandstone_dark)
	_add_box(gate, "WahaWallEast", Vector3(31.0, 3.2, 0), Vector3(52.0, 6.4, 2.0), _mat_sandstone_dark)
	if ModelKitLoader.try_spawn(gate, "sandstone_archway", Vector3(0, 0, 0), 0.0, Vector3(1.32, 1.15, 1.35), "WahaArchHQ") == null:
		_add_box(gate, "PillarL", Vector3(-4.0, 3.2, 0), Vector3(2.4, 6.4, 1.8), _mat_sandstone_dark)
		_add_box(gate, "PillarR", Vector3(4.0, 3.2, 0), Vector3(2.4, 6.4, 1.8), _mat_sandstone_dark)
		_add_box(gate, "Arch", Vector3(0, 5.6, 0), Vector3(10.6, 1.4, 2.0), _mat_sandstone)

	var l_hinge := Node3D.new()
	l_hinge.position = Vector3(-2.6, 0, 0)
	gate.add_child(l_hinge)
	var leaf_mesh := BoxMesh.new()
	leaf_mesh.size = Vector3(2.55, 4.8, 0.3)
	var l_leaf := MeshInstance3D.new()
	l_leaf.mesh = leaf_mesh
	l_leaf.position = Vector3(1.27, 2.4, 0)
	l_leaf.material_override = _mat_wood
	l_hinge.add_child(l_leaf)

	var r_hinge := Node3D.new()
	r_hinge.position = Vector3(2.6, 0, 0)
	gate.add_child(r_hinge)
	var r_leaf := MeshInstance3D.new()
	r_leaf.mesh = leaf_mesh
	r_leaf.position = Vector3(-1.27, 2.4, 0)
	r_leaf.material_override = _mat_wood
	r_hinge.add_child(r_leaf)

	var blocker := StaticBody3D.new()
	gate.add_child(blocker)
	var bcol := CollisionShape3D.new()
	var bsh := BoxShape3D.new()
	bsh.size = Vector3(5.2, 4.8, 0.8)
	bcol.shape = bsh
	bcol.position = Vector3(0, 2.4, 0)
	blocker.add_child(bcol)

	var tcol := CollisionShape3D.new()
	var tsh := BoxShape3D.new()
	tsh.size = Vector3(5.6, 3.0, 4.4)
	tcol.shape = tsh
	tcol.position = Vector3(0, 1.5, 1.8)
	gate.add_child(tcol)

	_add_sign(gate, Vector3(0, 5.6, 1.2), "؟ ؟ ؟ ؟\n(Bilde: Oase)")
	gate.setup_doors(l_hinge, r_hinge, bcol)


func _spawn_npc(parent: Node3D, node_name: String, pos: Vector3, dlg_id: String, name_de: String, name_ar: String, robe_col: Color) -> void:
	var npc := NPCCharacter.new()
	npc.name = node_name
	npc.position = pos
	npc.dialogue_id = dlg_id
	npc.npc_display_de = name_de
	npc.npc_display_ar = name_ar
	parent.add_child(npc)

	var col := CollisionShape3D.new()
	var shape := SphereShape3D.new()
	shape.radius = 1.9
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
		body.material_override = _pbr(robe_col, 0.88)
		npc.add_child(body)

	_add_sign(npc, Vector3(0, 2.4, 0), "%s\n%s" % [name_ar, name_de])


func _add_market_stall(parent: Node3D, sname: String, pos: Vector3, awning_mat: Material) -> void:
	var st := Node3D.new()
	st.name = sname
	st.position = pos
	parent.add_child(st)
	var rot_deg := 180.0 if pos.x > 0.0 else 0.0
	if ModelKitLoader.try_spawn(st, "market_stall", Vector3.ZERO, rot_deg, Vector3.ONE, "MarketStallHQ") == null:
		_add_box(st, "Counter", Vector3(0, 0.55, 0), Vector3(2.2, 1.1, 4.2), _mat_wood)
		_add_box(st, "Awning", Vector3(0, 2.75, 0), Vector3(3.2, 0.16, 4.6), awning_mat)


func _add_palm(parent: Node3D, pos: Vector3) -> void:
	var tree := Node3D.new()
	tree.position = pos
	parent.add_child(tree)
	if ModelKitLoader.try_spawn(tree, "date_palm", Vector3.ZERO, float(int(pos.x * 11 + pos.z * 5) % 360), Vector3.ONE, "OasisPalmHQ") != null:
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
	sph.radius = 1.9
	sph.height = 1.7
	crown.mesh = sph
	crown.position = Vector3(0, 5.4, 0)
	crown.material_override = _mat_foliage
	tree.add_child(crown)


func _add_box(parent: Node3D, bname: String, pos: Vector3, size: Vector3, mat: Material) -> void:
	var body := StaticBody3D.new()
	body.name = bname
	body.position = pos
	parent.add_child(body)
	var mi := MeshInstance3D.new()
	var bm := BoxMesh.new()
	bm.size = size
	mi.mesh = bm
	mi.material_override = mat
	body.add_child(mi)
	var col := CollisionShape3D.new()
	var sh := BoxShape3D.new()
	sh.size = size
	col.shape = sh
	body.add_child(col)


func _add_sign(parent: Node3D, pos: Vector3, text: String) -> void:
	var lbl := Label3D.new()
	lbl.text = text
	lbl.position = pos
	lbl.font_size = 48
	lbl.pixel_size = 0.0085
	lbl.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	lbl.modulate = Color(1.0, 0.94, 0.78)
	parent.add_child(lbl)
