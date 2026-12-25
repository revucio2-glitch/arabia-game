class_name ModelKitLoader
extends RefCounted
## Zentraler Offline-Loader fuer alle 23 HQ-PBR Blender-4.x-Modelle (.glb) unter res://assets/models/.
## Cached geladene PackedScenes im Speicher und liefert null, falls ein Asset fehlt (Fallback-Schutz).

const MODELS_BASE_PATH := "res://assets/models/"

const CATALOG := {
	"sandstone_archway": "mod_sandstone_archway.glb",
	"caravanserai_fountain": "mod_caravanserai_fountain.glb",
	"brass_astrolabe": "mod_brass_astrolabe.glb",
	"market_stall": "mod_market_stall.glb",
	"arabian_lantern": "mod_arabian_lantern.glb",
	"letter_stele": "mod_letter_stele.glb",
	"sky_bridge_arch": "mod_sky_bridge_arch.glb",
	"dhow_boat": "mod_dhow_boat.glb",
	"observatory_dome": "mod_observatory_dome.glb",
	"treasure_chest": "mod_treasure_chest.glb",
	"desert_well": "mod_desert_well.glb",
	"oasis_hearth": "mod_oasis_hearth.glb",
	"manuscript_lectern": "mod_manuscript_lectern.glb",
	"fast_travel_waystone": "mod_fast_travel_waystone.glb",
	"master_obelisk": "mod_master_obelisk.glb",
	"star_ruin_pillar": "mod_star_ruin_pillar.glb",
	"falcon_shahin": "char_falcon_shahin.glb",
	"arabian_camel": "char_arabian_camel.glb",
	"arabian_horse": "char_arabian_horse.glb",
	"scholar_karim": "char_scholar_karim.glb",
	"date_palm": "char_date_palm.glb",
	"arabian_house": "mod_arabian_house.glb",
	"oasis_furniture_set": "mod_oasis_furniture_set.glb",
}

static var _cache: Dictionary = {}


static func get_model_path(model_key: String) -> String:
	var fname := String(CATALOG.get(model_key, model_key))
	if not fname.ends_with(".glb"):
		fname += ".glb"
	return MODELS_BASE_PATH + fname


static func try_spawn(
	parent: Node3D,
	model_key: String,
	pos: Vector3 = Vector3.ZERO,
	rot_y_deg: float = 0.0,
	scale_vec: Vector3 = Vector3.ONE,
	node_name: String = ""
) -> Node3D:
	if parent == null:
		return null
	var path := get_model_path(model_key)
	var scene_res: PackedScene = null
	if _cache.has(path):
		scene_res = _cache[path] as PackedScene
	elif ResourceLoader.exists(path):
		var loaded := ResourceLoader.load(path)
		if loaded is PackedScene:
			scene_res = loaded as PackedScene
			_cache[path] = scene_res

	if scene_res == null:
		return null

	var inst := scene_res.instantiate()
	if not (inst is Node3D):
		inst.queue_free()
		return null

	var node := inst as Node3D
	node.name = node_name if not node_name.is_empty() else ("HQ_%s" % model_key)
	node.position = pos
	node.rotation_degrees = Vector3(0.0, rot_y_deg, 0.0)
	node.scale = scale_vec
	parent.add_child(node)
	return node
