class_name MinimapHUD
extends Control
## Rundes Abenteuer-Radar (Design 1 & 4) fuer PC & Android.
## Zeigt alle 5 Regionen + Oasental-Hub, Spielerposition, Blickrichtung und goldenen Kompassring.

const REGION_MARKERS := [
	{"name": "Stadt", "pos": Vector2(0.0, 12.0), "color": Color(0.95, 0.78, 0.42)},
	{"name": "Basar", "pos": Vector2(0.0, -56.0), "color": Color(0.90, 0.52, 0.28)},
	{"name": "Oase", "pos": Vector2(-56.0, -52.0), "color": Color(0.36, 0.84, 0.46)},
	{"name": "Wueste", "pos": Vector2(0.0, -108.0), "color": Color(0.96, 0.80, 0.38)},
	{"name": "Palast", "pos": Vector2(0.0, -190.0), "color": Color(0.90, 0.88, 0.82)},
	{"name": "Zitadelle", "pos": Vector2(0.0, -268.0), "color": Color(0.42, 0.72, 0.98)},
]

var _player: Node3D = null
var _refresh_timer: float = 0.0


func _ready() -> void:
	custom_minimum_size = Vector2(118, 118)
	mouse_filter = Control.MOUSE_FILTER_IGNORE


func bind_player(p: Node3D) -> void:
	_player = p
	queue_redraw()


func _process(delta: float) -> void:
	if _player == null:
		return
	_refresh_timer += delta
	if _refresh_timer >= 0.1:
		_refresh_timer = 0.0
		queue_redraw()


func _world_to_radar(wx: float, wz: float, center: Vector2, radius: float) -> Vector2:
	# Relativ zur Weltmitte (-12, -120) kreisfoermig skaliert
	var rx := (wx + 12.0) / 145.0
	var rz := (wz + 120.0) / 175.0
	var v := Vector2(rx, rz)
	if v.length() > 0.84:
		v = v.normalized() * 0.84
	return center + v * radius


func _draw() -> void:
	var center := size * 0.5
	var radius := minf(size.x, size.y) * 0.46

	# Dunkler Glas-Hintergrund + goldener Aussenring (Design 1 & 4)
	draw_circle(center, radius + 2.5, Color(0.74, 0.56, 0.26, 0.88))
	draw_circle(center, radius, Color(0.06, 0.08, 0.13, 0.86))
	draw_arc(center, radius * 0.55, 0.0, TAU, 36, Color(0.90, 0.75, 0.42, 0.25), 1.0, true)
	draw_arc(center, radius, 0.0, TAU, 48, Color(0.95, 0.80, 0.46, 0.92), 2.0, true)

	# Verbindungswege zwischen Regionen
	var path_col := Color(0.84, 0.72, 0.48, 0.30)
	draw_line(_world_to_radar(0.0, 12.0, center, radius), _world_to_radar(0.0, -268.0, center, radius), path_col, 2.0)
	draw_line(_world_to_radar(0.0, -56.0, center, radius), _world_to_radar(-56.0, -52.0, center, radius), path_col, 2.0)

	# Regions-Wegpunkte
	for m in REGION_MARKERS:
		var p: Vector2 = m["pos"]
		var pt := _world_to_radar(p.x, p.y, center, radius)
		draw_circle(pt, 3.6, m["color"])

	# Spieler-Position & goldener Blickrichtungs-Strahl
	if _player != null:
		var pp := _world_to_radar(_player.global_position.x, _player.global_position.z, center, radius)
		var yaw: float = _player.rotation.y
		var fwd := Vector2(-sin(yaw), -cos(yaw)) * 9.0
		draw_line(pp, pp + fwd, Color(1.0, 0.92, 0.58), 2.2)
		draw_circle(pp, 4.2, Color(1.0, 0.98, 0.92))
