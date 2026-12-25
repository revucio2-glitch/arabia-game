class_name Phase4RegionsBuilder
extends Node3D
## Phase 4 Open-World-Abschluss (nahtlos noerdlich hinter Region 3):
##   - Region 4: Der Palast des Wissens (z = -176 bis -254) – Grosse Bibliothek (4 Lesepulte),
##               Observatorium, Wasserkanal, Farida, Samira & Sprachraetsel-Tor مَعْرِفَة.
##   - Region 5: Das Koenigreich der Meister (z = -254 bis -338) – Bergzitadelle, Debattenhof
##               (Ibrahim), Archiv der Gelehrten (Mansur + C1-Urkunde) & Halle von Grossmeisterin Al-Hakima.
##   - Plus Schnellreise-Wegsteine in allen 5 Regionen + Oasental.

var _mat_marble: StandardMaterial3D
var _mat_sandstone: StandardMaterial3D
var _mat_sandstone_dark: StandardMaterial3D
var _mat_lapis: StandardMaterial3D
var _mat_gold: StandardMaterial3D
var _mat_wood: StandardMaterial3D
var _mat_water: StandardMaterial3D


func build_all_phase4_regions() -> void:
	_init_materials()
	_build_palace_of_knowledge()
	_build_kingdom_of_masters()
	_spawn_world_waystones()


func _init_materials() -> void:
	_mat_marble = _pbr(Color(0.92, 0.89, 0.82), 0.42)
	_mat_sandstone = _pbr(Color(0.84, 0.72, 0.54), 0.85)
	_mat_sandstone_dark = _pbr(Color(0.62, 0.50, 0.36), 0.90)
	_mat_lapis = _pbr(Color(0.14, 0.28, 0.56), 0.45)
	_mat_gold = _pbr(Color(0.88, 0.70, 0.24), 0.28, 0.82)
	_mat_wood = _pbr(Color(0.36, 0.22, 0.13), 0.76)
	_mat_water = _pbr(Color(0.12, 0.58, 0.72), 0.08)


func _pbr(col: Color, rough: float, metallic: float = 0.0) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = col
	m.roughness = rough
	m.metallic = metallic
	return m


# =============================================================================
# REGION 4: DER PALAST DES WISSENS (z = -176 bis -254)
# =============================================================================
func _build_palace_of_knowledge() -> void:
	var root := Node3D.new()
	root.name = "Region4_PalaceOfKnowledge"
	add_child(root)

	# Monumentaler Marmor-Innenhof + zentraler Wasserkanal
	_add_box(root, "PalaceFloor", Vector3(0, -0.5, -216), Vector3(96, 1.0, 82), _mat_marble)
	_add_box(root, "PalaceWaterChannel", Vector3(0, 0.04, -214), Vector3(5.2, 0.12, 54), _mat_water)

	# Saeulenarkaden links & rechts des Wasserkanals
	for z_col in [-190.0, -202.0, -214.0, -226.0, -238.0]:
		_add_pillar(root, Vector3(-12.0, 0, z_col), 6.2, _mat_marble)
		_add_pillar(root, Vector3(12.0, 0, z_col), 6.2, _mat_marble)

	_add_sign(root, Vector3(0, 5.0, -184), "قَصْرُ المَعْرِفَةِ\nRegion 4: Der Palast des Wissens (B1–B2)")

	# WESTFLUEGEL: GROSSE BIBLIOTHEK (4 gestufte Manuskript-Lesepulte A1-B2 + Oberbibliothekarin Farida)
	_add_box(root, "LibraryWallWest", Vector3(-36, 3.6, -214), Vector3(2.0, 7.2, 54), _mat_sandstone_dark)
	_add_sign(root, Vector3(-24, 4.4, -200), "المَكْتَبَةُ الكُبْرَى\nGrosse Bibliothek – Restauriere Manuskripte [E]")
	_spawn_npc(root, "NPC_Farida", Vector3(-19.0, 0, -202.0), "dlg_farida_library", "Oberbibliothekarin Farida", "أَمِينَةُ المَكْتَبَةِ فَرِيدَة", Color(0.18, 0.30, 0.54))

	_spawn_lectern(root, "story_a1_city_morning", Vector3(-26, 0, -198))
	_spawn_lectern(root, "story_a2_oasis_tea", Vector3(-26, 0, -208))
	_spawn_lectern(root, "story_b1_caravan_compass", Vector3(-26, 0, -218))
	_spawn_lectern(root, "story_b2_observatory", Vector3(-26, 0, -228))

	# Zeremonielle arabische Dhau im Palast-Wasserkanal (HQ Blender Modell)
	ModelKitLoader.try_spawn(root, "dhow_boat", Vector3(0, 0.08, -214), 0.0, Vector3(0.95, 0.95, 0.95), "PalaceDhowHQ")

	# OSTFLUEGEL: OBSERVATORIUM (HQ Kuppelhalle + Messing-Astrolabium + Astronomin Dr. Samira)
	_add_box(root, "ObservatoryBase", Vector3(26, 0.35, -214), Vector3(16, 0.7, 16), _mat_sandstone)
	if ModelKitLoader.try_spawn(root, "observatory_dome", Vector3(26, 0.7, -214), 0.0, Vector3(1.65, 1.65, 1.65), "ObservatoryDomeHQ") == null:
		var dome := MeshInstance3D.new()
		var sph := SphereMesh.new()
		sph.radius = 6.2
		sph.height = 6.2
		dome.mesh = sph
		dome.position = Vector3(26, 6.2, -214)
		dome.material_override = _mat_gold
		root.add_child(dome)
	ModelKitLoader.try_spawn(root, "brass_astrolabe", Vector3(23.5, 0.7, -210.5), -35.0, Vector3(1.15, 1.15, 1.15), "ObservatoryAstrolabeHQ")
	_add_sign(root, Vector3(26, 4.5, -205), "المَرْصَدُ الفَلَكِيُّ\nObservatorium der Partizipien")
	_spawn_npc(root, "NPC_Samira", Vector3(21.0, 0.7, -212.0), "dlg_samira_observatory", "Astronomin Dr. Samira", "العَالِمَةُ سَمِيرَة", Color(0.26, 0.20, 0.48))

	# 4. Sprachraetsel-Tor am Nordende des Palastes: مَعْرِفَة (Erkenntnis) -> Zitadelle
	_spawn_marifa_gate(root, Vector3(0, 0, -254))


# =============================================================================
# REGION 5: DAS KOENIGREICH DER MEISTER / BERGZITADELLE (z = -254 bis -338)
# =============================================================================
func _build_kingdom_of_masters() -> void:
	var root := Node3D.new()
	root.name = "Region5_KingdomOfMasters"
	add_child(root)

	_add_box(root, "CitadelFloor", Vector3(0, -0.5, -296), Vector3(104, 1.0, 86), _mat_marble)
	_add_box(root, "CitadelWallNorth", Vector3(0, 4.5, -338), Vector3(102, 9.0, 2.5), _mat_sandstone_dark)
	_add_box(root, "CitadelWallWest", Vector3(-50, 4.0, -296), Vector3(2.5, 8.0, 84), _mat_sandstone_dark)
	_add_box(root, "CitadelWallEast", Vector3(50, 4.0, -296), Vector3(2.5, 8.0, 84), _mat_sandstone_dark)

	# Monumentaler Wolkenbruecken-Bogen am Zitadellen-Zugang
	ModelKitLoader.try_spawn(root, "sky_bridge_arch", Vector3(0, 0.0, -274), 0.0, Vector3(1.35, 1.35, 1.35), "CitadelSkyBridgeHQ")

	_add_sign(root, Vector3(0, 5.2, -264), "مَمْلَكَةُ الأَسَاتِذَةِ\nRegion 5: Das Koenigreich der Meister (B2–C1)")

	# WESTHOF: RATSVERSAMMLUNG & DEBATTENHOF (Ratsherr Ibrahim)
	_add_box(root, "CouncilPlatform", Vector3(-24, 0.25, -288), Vector3(16, 0.5, 16), _mat_lapis)
	_add_sign(root, Vector3(-24, 4.2, -280), "مَجْلِسُ الحِوَارِ\nDebattenhof: Diplomatie & Bedingungssaetze (C1)")
	_spawn_npc(root, "NPC_Ibrahim", Vector3(-22.0, 0.5, -288.0), "dlg_ibrahim_council", "Ratsherr Ibrahim", "المُسْتَشَارُ إِبْرَاهِيم", Color(0.54, 0.20, 0.24))

	# OSTHOF: ARCHIV DER GELEHRTEN (Chronist Mansur + C1-Urkunde)
	_add_box(root, "ArchivePlatform", Vector3(24, 0.25, -288), Vector3(16, 0.5, 16), _mat_sandstone)
	_add_sign(root, Vector3(24, 4.2, -280), "أَرْشِيفُ العُلَمَاءِ\nArchiv des I'rab & Passivs (C1)")
	_spawn_npc(root, "NPC_Mansur", Vector3(20.0, 0.5, -288.0), "dlg_mansur_archive", "Chronist Mansur", "المُؤَرِّخُ مَنْصُور", Color(0.24, 0.36, 0.32))
	_spawn_lectern(root, "story_c1_charter_citadel", Vector3(28.0, 0.5, -290.0))

	# NORD-ZENTRUM: HALLE DER WIEDERHERGESTELLTEN SPRACHE (Grossmeisterin Al-Hakima)
	_add_box(root, "MasterDias", Vector3(0, 0.4, -322), Vector3(18, 0.8, 16), _mat_lapis)
	if ModelKitLoader.try_spawn(root, "master_obelisk", Vector3(0, 0.8, -328), 0.0, Vector3(1.45, 1.45, 1.45), "MasterObeliskHQ") == null:
		var obelisk := MeshInstance3D.new()
		var om := BoxMesh.new()
		om.size = Vector3(1.6, 8.5, 1.6)
		obelisk.mesh = om
		obelisk.position = Vector3(0, 4.8, -328)
		obelisk.material_override = _mat_gold
		root.add_child(obelisk)

	var master_light := OmniLight3D.new()
	master_light.position = Vector3(0, 6.2, -325)
	master_light.omni_range = 18.0
	master_light.light_energy = 2.6
	master_light.light_color = Color(1.0, 0.88, 0.55)
	root.add_child(master_light)

	_add_sign(root, Vector3(0, 5.8, -322), "قَاعَةُ اللُّغَةِ المُسْتَعَادَةِ\nFinale C1-Meisterpruefung bei Grossmeisterin Al-Hakima")
	_spawn_npc(root, "NPC_Hakima", Vector3(0.0, 0.8, -319.0), "dlg_hakima_final_exam", "Grossmeisterin Al-Hakima", "الحَكِيمَةُ الكُبْرَى", Color(0.80, 0.62, 0.18))


func _spawn_world_waystones() -> void:
	var ws_root := Node3D.new()
	ws_root.name = "FastTravelWaystones"
	add_child(ws_root)

	var stones := [
		{"id": "ws_city_of_letters", "de": "Stadt der Buchstaben", "ar": "مَدِينَةُ الحُرُوفِ", "pos": Vector3(-8, 0, 20)},
		{"id": "ws_great_bazaar", "de": "Der grosse Basar", "ar": "السُّوقُ الكَبِيرُ", "pos": Vector3(6, 0, -56)},
		{"id": "ws_oasis_valley", "de": "Oasental", "ar": "وَاحَةُ البَيْتِ", "pos": Vector3(-56, 0, -56)},
		{"id": "ws_desert_secrets", "de": "Wueste der Geheimnisse", "ar": "صَحْرَاءُ الأَسْرَارِ", "pos": Vector3(6, 0, -98)},
		{"id": "ws_palace_knowledge", "de": "Palast des Wissens", "ar": "قَصْرُ المَعْرِفَةِ", "pos": Vector3(6, 0, -184)},
		{"id": "ws_kingdom_masters", "de": "Koenigreich der Meister", "ar": "مَمْلَكَةُ الأَسَاتِذَةِ", "pos": Vector3(6, 0, -264)},
	]

	for s in stones:
		var st := FastTravelStone.new()
		st.name = "Waystone_%s" % s["id"]
		st.stone_id = s["id"]
		st.region_name_de = s["de"]
		st.region_name_ar = s["ar"]
		st.arrival_position = s["pos"] + Vector3(0, 0.4, 2.5)
		st.position = s["pos"]
		ws_root.add_child(st)

		var col := CollisionShape3D.new()
		var sh := SphereShape3D.new()
		sh.radius = 2.0
		col.shape = sh
		col.position = Vector3(0, 1.0, 0)
		st.add_child(col)

		if ModelKitLoader.try_spawn(st, "fast_travel_waystone", Vector3.ZERO, 0.0, Vector3(1.15, 1.15, 1.15), "WaystoneHQ") == null:
			var stone_mesh := MeshInstance3D.new()
			var cyl := CylinderMesh.new()
			cyl.top_radius = 0.25
			cyl.bottom_radius = 0.55
			cyl.height = 2.2
			stone_mesh.mesh = cyl
			stone_mesh.position = Vector3(0, 1.1, 0)
			stone_mesh.material_override = _mat_lapis
			st.add_child(stone_mesh)

		_add_sign(st, Vector3(0, 2.9, 0), "حَجَرُ السَّفَرِ\nWegstein: %s [E]" % s["de"])


func _spawn_lectern(parent: Node3D, story_id: String, pos: Vector3) -> void:
	var st_data := ContentDB.get_story(story_id)
	var lec := ManuscriptLectern.new()
	lec.name = "Lectern_%s" % story_id
	lec.story_id = story_id
	lec.position = pos
	parent.add_child(lec)

	var col := CollisionShape3D.new()
	var sh := SphereShape3D.new()
	sh.radius = 1.9
	col.shape = sh
	col.position = Vector3(0, 1.0, 0)
	lec.add_child(col)

	if ModelKitLoader.try_spawn(lec, "manuscript_lectern", Vector3.ZERO, 90.0, Vector3(1.1, 1.1, 1.1), "LecternHQ") == null:
		_add_box(lec, "Stand", Vector3(0, 0.55, 0), Vector3(0.9, 1.1, 0.7), _mat_wood)
		_add_box(lec, "Scroll", Vector3(0, 1.18, 0), Vector3(0.8, 0.10, 0.6), _mat_gold)
	_add_sign(lec, Vector3(0, 2.2, 0), "[%s] %s\n%s [E]" % [
		st_data.get("cefr", ""),
		st_data.get("title_ar", ""),
		st_data.get("title_de", story_id),
	])


func _spawn_marifa_gate(parent: Node3D, pos: Vector3) -> void:
	var gate := WordPuzzleGate.new()
	gate.name = "WordPuzzleGate_Marifa"
	gate.position = pos
	gate.gate_id = "gate_marifa"
	gate.target_word_vocalized = "مَعْرِفَة"
	gate.target_word_german = "Erkenntnis / Wissen"
	gate.available_tiles = PackedStringArray(["م", "ع", "ر", "ف", "ة", "س", "ك"])
	gate.hint_kid_de = "Tipp: 'maʿ-ri-fa' besteht aus م + ع + ر + ف + ة!"
	gate.hint_adult_de = "Wurzel ع ر ف (kennen/wissen) mit Praefix مَـ und ة: مَعْرِفَة."
	parent.add_child(gate)

	_add_box(gate, "MarifaWallWest", Vector3(-28.0, 3.4, 0), Vector3(46.0, 6.8, 2.0), _mat_marble)
	_add_box(gate, "MarifaWallEast", Vector3(28.0, 3.4, 0), Vector3(46.0, 6.8, 2.0), _mat_marble)
	_add_box(gate, "PillarL", Vector3(-4.2, 3.4, 0), Vector3(2.6, 6.8, 2.0), _mat_marble)
	_add_box(gate, "PillarR", Vector3(4.2, 3.4, 0), Vector3(2.6, 6.8, 2.0), _mat_marble)
	_add_box(gate, "Arch", Vector3(0, 6.0, 0), Vector3(11.0, 1.5, 2.2), _mat_gold)

	var l_hinge := Node3D.new()
	l_hinge.position = Vector3(-2.7, 0, 0)
	gate.add_child(l_hinge)
	var leaf_mesh := BoxMesh.new()
	leaf_mesh.size = Vector3(2.65, 5.0, 0.35)
	var l_leaf := MeshInstance3D.new()
	l_leaf.mesh = leaf_mesh
	l_leaf.position = Vector3(1.32, 2.5, 0)
	l_leaf.material_override = _mat_lapis
	l_hinge.add_child(l_leaf)

	var r_hinge := Node3D.new()
	r_hinge.position = Vector3(2.7, 0, 0)
	gate.add_child(r_hinge)
	var r_leaf := MeshInstance3D.new()
	r_leaf.mesh = leaf_mesh
	r_leaf.position = Vector3(-1.32, 2.5, 0)
	r_leaf.material_override = _mat_lapis
	r_hinge.add_child(r_leaf)

	var blocker := StaticBody3D.new()
	gate.add_child(blocker)
	var bcol := CollisionShape3D.new()
	var bsh := BoxShape3D.new()
	bsh.size = Vector3(5.4, 5.0, 0.8)
	bcol.shape = bsh
	bcol.position = Vector3(0, 2.5, 0)
	blocker.add_child(bcol)

	var tcol := CollisionShape3D.new()
	var tsh := BoxShape3D.new()
	tsh.size = Vector3(5.8, 3.0, 4.4)
	tcol.shape = tsh
	tcol.position = Vector3(0, 1.5, 1.8)
	gate.add_child(tcol)

	_add_sign(gate, Vector3(0, 6.0, 1.3), "؟ ؟ ؟ ؟ ؟\n(Bilde: Erkenntnis)")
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
	shape.radius = 2.0
	col.shape = shape
	col.position = Vector3(0, 1.0, 0)
	npc.add_child(col)

	if ModelKitLoader.try_spawn(npc, "scholar_karim", Vector3.ZERO, 0.0, Vector3(0.98, 0.98, 0.98), "ScholarHQ") == null:
		var body := MeshInstance3D.new()
		var cm := CapsuleMesh.new()
		cm.radius = 0.36
		cm.height = 1.6
		body.mesh = cm
		body.position = Vector3(0, 0.85, 0)
		body.material_override = _pbr(robe_col, 0.82)
		npc.add_child(body)

	_add_sign(npc, Vector3(0, 2.45, 0), "%s\n%s" % [name_ar, name_de])


func _add_pillar(parent: Node3D, pos: Vector3, height: float, mat: Material) -> void:
	var mi := MeshInstance3D.new()
	var cyl := CylinderMesh.new()
	cyl.top_radius = 0.42
	cyl.bottom_radius = 0.50
	cyl.height = height
	mi.mesh = cyl
	mi.position = pos + Vector3(0, height * 0.5, 0)
	mi.material_override = mat
	parent.add_child(mi)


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
