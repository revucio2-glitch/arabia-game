class_name WorldPerformanceManager
extends Node
## Steuert Open-World-Regionen-Streaming (Visibility Culling) und Grafik-Qualitaetsprofile
## fuer PC (Forward+ / RTX 3060) und Android (Mobile Renderer / 4-6 GB RAM).

signal region_entered(region_name_de: String, region_name_ar: String)

var _player: PlayerController
var _sun: DirectionalLight3D
var _world_env: WorldEnvironment
var _quality_preset: String = "auto"
var _last_region_id: String = ""
var _check_timer: float = 0.0

# Regions-Zentren fuer Distanz-basiertes Visibility-Streaming (haelt Draw Calls niedrig)
var _tracked_chunks: Array[Dictionary] = []


func configure(player: PlayerController, sun: DirectionalLight3D, world_env: WorldEnvironment, world_root: Node3D) -> void:
	_player = player
	_sun = sun
	_world_env = world_env
	_register_world_chunks(world_root)
	apply_quality_preset("mobile_low" if OS.has_feature("android") else "high")
	_update_chunk_visibility()


func apply_quality_preset(preset: String) -> void:
	_quality_preset = preset
	var vp := get_viewport()
	match preset:
		"mobile_low":
			if vp:
				vp.msaa_3d = Viewport.MSAA_DISABLED
			if _sun:
				_sun.directional_shadow_max_distance = 55.0
			if _player and _player.camera:
				_player.camera.far = 110.0
			if _world_env and _world_env.environment:
				_world_env.environment.fog_density = 0.0045
		"balanced":
			if vp:
				vp.msaa_3d = Viewport.MSAA_2X
			if _sun:
				_sun.directional_shadow_max_distance = 95.0
			if _player and _player.camera:
				_player.camera.far = 180.0
			if _world_env and _world_env.environment:
				_world_env.environment.fog_density = 0.0028
		_: # "high" / PC Standard
			if vp:
				vp.msaa_3d = Viewport.MSAA_4X
			if _sun:
				_sun.directional_shadow_max_distance = 140.0
			if _player and _player.camera:
				_player.camera.far = 260.0
			if _world_env and _world_env.environment:
				_world_env.environment.fog_density = 0.0020


func get_quality_preset() -> String:
	return _quality_preset


func cycle_quality_preset() -> String:
	var order := ["high", "balanced", "mobile_low"]
	var idx := (order.find(_quality_preset) + 1) % order.size()
	var nxt: String = order[idx]
	apply_quality_preset(nxt)
	return nxt


func _process(delta: float) -> void:
	if _player == null:
		return
	_check_timer += delta
	if _check_timer >= 0.35:
		_check_timer = 0.0
		_update_chunk_visibility()
		_detect_current_region()


func _register_world_chunks(world_root: Node3D) -> void:
	_tracked_chunks.clear()
	var defs := [
		{"path": "CityOfLetters", "center": Vector3(0, 0, -2), "radius": 92.0},
		{"path": "All28LetterTablets", "center": Vector3(0, 0, -4), "radius": 78.0},
		{"path": "Phase3OpenWorld/Region2_GreatBazaar", "center": Vector3(0, 0, -64), "radius": 88.0},
		{"path": "Phase3OpenWorld/Hub_OasisValley", "center": Vector3(-70, 0, -56), "radius": 95.0},
		{"path": "Phase3OpenWorld/Region3_DesertOfSecrets", "center": Vector3(0, 0, -134), "radius": 105.0},
		{"path": "Phase4OpenWorld/Region4_PalaceOfKnowledge", "center": Vector3(0, 0, -216), "radius": 105.0},
		{"path": "Phase4OpenWorld/Region5_KingdomOfMasters", "center": Vector3(0, 0, -296), "radius": 105.0},
	]
	for d in defs:
		var node := world_root.get_node_or_null(NodePath(d["path"]))
		if node is Node3D:
			_tracked_chunks.append({
				"node": node,
				"center": d["center"],
				"radius": float(d["radius"]),
			})


func _update_chunk_visibility() -> void:
	var ppos := _player.global_position
	var radius_scale := 0.72 if _quality_preset == "mobile_low" else 1.0
	for chunk in _tracked_chunks:
		var node: Node3D = chunk["node"]
		if not is_instance_valid(node):
			continue
		var dist := ppos.distance_to(chunk["center"])
		var should_show := dist <= float(chunk["radius"]) * radius_scale
		if node.visible != should_show:
			node.visible = should_show


func get_current_region_info() -> Dictionary:
	if _player == null:
		return {"id": "stadt_der_buchstaben", "de": "Stadt der Buchstaben", "ar": "مَدِينَةُ الحُرُوفِ"}
	var p := _player.global_position
	if p.x < -40.0 and p.z < -20.0 and p.z > -92.0:
		return {"id": "oasental", "de": "Oasental (Eigenes Haus)", "ar": "وَاحَةُ البَيْتِ"}
	if p.z > -34.0:
		return {"id": "stadt_der_buchstaben", "de": "Stadt der Buchstaben", "ar": "مَدِينَةُ الحُرُوفِ"}
	if p.z > -88.0:
		return {"id": "der_grosse_basar", "de": "Der grosse Basar", "ar": "السُّوقُ الكَبِيرُ"}
	if p.z > -174.0:
		return {"id": "wueste_der_geheimnisse", "de": "Wueste der Geheimnisse", "ar": "صَحْرَاءُ الأَسْرَارِ"}
	if p.z > -254.0:
		return {"id": "palast_des_wissens", "de": "Palast des Wissens", "ar": "قَصْرُ المَعْرِفَةِ"}
	return {"id": "koenigreich_der_meister", "de": "Koenigreich der Meister", "ar": "مَمْلَكَةُ الأَسَاتِذَةِ"}


func _detect_current_region() -> void:
	var info := get_current_region_info()
	if String(info["id"]) != _last_region_id:
		_last_region_id = String(info["id"])
		region_entered.emit(String(info["de"]), String(info["ar"]))
