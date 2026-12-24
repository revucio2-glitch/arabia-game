class_name MinimapHUD
extends Control
## Kompakte 2D-Live-Radar-Minimap fuer PC & Android.
## Zeigt alle 5 Regionen + Oasental-Hub, Spielerposition, Blickrichtung und Norden (شَمَال).

const REGION_MARKERS := [
	{"name": "Stadt", "pos": Vector2(0.0, 12.0), "color": Color(0.88, 0.72, 0.45)},
	{"name": "Basar", "pos": Vector2(0.0, -56.0), "color": Color(0.86, 0.50, 0.28)},
	{"name": "Oase", "pos": Vector2(-56.0, -52.0), "color": Color(0.32, 0.74, 0.38)},
	{"name": "Wueste", "pos": Vector2(0.0, -108.0), "color": Color(0.95, 0.78, 0.36)},
	{"name": "Palast", "pos": Vector2(0.0, -190.0), "color": Color(0.86, 0.84, 0.78)},
	{"name": "Zitadelle", "pos": Vector2(0.0, -268.0), "color": Color(0.34, 0.62, 0.96)},
]

var _player: Node3D = null
var _refresh_timer: float = 0.0


func _ready() -> void:
	custom_minimum_size = Vector2(124, 124)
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


func _world_to_map(wx: float, wz: float) -> Vector2:
	# Weltbereich: X in [-80..40], Z in [-290..40]
	var nx := clampf((wx + 80.0) / 120.0, 0.06, 0.94)
	var nz := clampf((wz + 290.0) / 330.0, 0.06, 0.94)
	return Vector2(nx * size.x, nz * size.y)


func _draw() -> void:
	draw_rect(Rect2(Vector2.ZERO, size), Color(0.07, 0.10, 0.16, 0.84), true)
	draw_rect(Rect2(Vector2.ZERO, size), Color(0.84, 0.68, 0.38, 0.90), false, 2.0)

	# Verbindungswege zwischen Regionen zeichnen
	var path_col := Color(0.75, 0.65, 0.48, 0.35)
	draw_line(_world_to_map(0.0, 12.0), _world_to_map(0.0, -268.0), path_col, 2.0)
	draw_line(_world_to_map(0.0, -56.0), _world_to_map(-56.0, -52.0), path_col, 2.0)

	# Regions-Wegpunkte
	for m in REGION_MARKERS:
		var p: Vector2 = m["pos"]
		var pt := _world_to_map(p.x, p.y)
		draw_circle(pt, 4.0, m["color"])

	# Spieler-Position & Blickrichtung
	if _player != null:
		var pp := _world_to_map(_player.global_position.x, _player.global_position.z)
		var yaw: float = _player.rotation.y
		var fwd := Vector2(-sin(yaw), -cos(yaw)) * 8.0
		draw_line(pp, pp + fwd, Color(1.0, 0.94, 0.65), 2.0)
		draw_circle(pp, 4.5, Color(0.24, 0.92, 0.56))
