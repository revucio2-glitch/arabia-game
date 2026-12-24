class_name WritingPadControl
extends Control
## Interaktive arabische Schreib- & Nachzeichnungs-Tafel (Maus & Android-Touch).
## Zeichnet normierte RTL-Vorlagen und prueft offline Abdeckung, Punktanzahl und Strichrichtung.

signal stroke_evaluated(passed: bool, feedback_de: String, score_percent: int)

var letter_data: Dictionary = {}
var show_guide: bool = true
var _user_strokes: Array = []
var _current_stroke: PackedVector2Array = PackedVector2Array()
var _is_drawing: bool = false


func _ready() -> void:
	custom_minimum_size = Vector2(360, 320)
	mouse_filter = Control.MOUSE_FILTER_STOP


func set_letter(data: Dictionary) -> void:
	letter_data = data
	clear_strokes()


func clear_strokes() -> void:
	_user_strokes.clear()
	_current_stroke = PackedVector2Array()
	_is_drawing = false
	queue_redraw()


func _gui_input(event: InputEvent) -> void:
	if event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT:
		if event.pressed:
			_start_stroke(event.position)
		else:
			_end_stroke()
	elif event is InputEventMouseMotion and _is_drawing:
		_extend_stroke(event.position)
	elif event is InputEventScreenTouch:
		if event.pressed:
			_start_stroke(event.position)
		else:
			_end_stroke()
	elif event is InputEventScreenDrag and _is_drawing:
		_extend_stroke(event.position)


func _clamp_to_pad(pos: Vector2) -> Vector2:
	return Vector2(clampf(pos.x, 0.0, maxf(size.x, 1.0)), clampf(pos.y, 0.0, maxf(size.y, 1.0)))


func _start_stroke(pos: Vector2) -> void:
	var cpos := _clamp_to_pad(pos)
	_is_drawing = true
	_current_stroke = PackedVector2Array([cpos])
	queue_redraw()


func _extend_stroke(pos: Vector2) -> void:
	var cpos := _clamp_to_pad(pos)
	if _current_stroke.is_empty() or _current_stroke[_current_stroke.size() - 1].distance_to(cpos) > 4.0:
		_current_stroke.append(cpos)
		queue_redraw()


func _end_stroke() -> void:
	if _is_drawing:
		_is_drawing = false
		if _current_stroke.size() >= 1:
			_user_strokes.append(_current_stroke.duplicate())
		_current_stroke = PackedVector2Array()
		queue_redraw()


func evaluate_drawing() -> Dictionary:
	## Offline-Formpruefung: vergleicht Benutzerpunkte gegen die normierten Vorlage-Pfadpunkte.
	var guides: Array = letter_data.get("stroke_guide", [])
	if guides.is_empty():
		return {"passed": false, "score": 0, "feedback": "Keine Schreibvorlage geladen."}
	if _user_strokes.is_empty():
		var msg := "Zeichne den Buchstaben zuerst von rechts nach links auf die Tafel."
		stroke_evaluated.emit(false, msg, 0)
		return {"passed": false, "score": 0, "feedback": msg}

	var user_pts: Array[Vector2] = []
	for stroke in _user_strokes:
		for pt in stroke:
			user_pts.append(Vector2(pt.x / maxf(size.x, 1.0), pt.y / maxf(size.y, 1.0)))

	var guide_pts: Array[Vector2] = []
	for g_stroke in guides:
		for i in range(g_stroke.size()):
			var p := Vector2(float(g_stroke[i][0]), float(g_stroke[i][1]))
			guide_pts.append(p)
			if i + 1 < g_stroke.size():
				var p_next := Vector2(float(g_stroke[i + 1][0]), float(g_stroke[i + 1][1]))
				guide_pts.append(p.lerp(p_next, 0.5))

	var hit_count := 0
	var tolerance := 0.14
	for gp in guide_pts:
		for up in user_pts:
			if gp.distance_to(up) <= tolerance:
				hit_count += 1
				break

	var coverage := float(hit_count) / maxf(float(guide_pts.size()), 1.0)
	var score_pct := int(round(clampf(coverage * 100.0, 0.0, 100.0)))

	# Pruefe erwartete Strich-/Punktanzahl (grosszuegig bei Kindern)
	var expected_strokes := guides.size()
	var dot_count := int(letter_data.get("dot_count", 0))
	var passed := coverage >= 0.62 and _user_strokes.size() >= maxi(1, expected_strokes - 1)

	# RTL-Hinweis fuer den ersten Hauptstrich
	var rtl_hint := ""
	if guides[0].size() >= 2 and _user_strokes[0].size() >= 2:
		var guide_dx := float(guides[0][guides[0].size() - 1][0]) - float(guides[0][0][0])
		var user_dx := (_user_strokes[0][_user_strokes[0].size() - 1].x - _user_strokes[0][0].x) / maxf(size.x, 1.0)
		if guide_dx < -0.15 and user_dx > 0.15:
			rtl_hint = " Hinweis: Arabisch wird von rechts nach links gezeichnet!"

	var feedback := ""
	if passed:
		feedback = "Ausgezeichnet! Du hast %s (%s) mit %d%% Genauigkeit gezeichnet.%s" % [
			letter_data.get("name_de", ""),
			letter_data.get("form_isolated", ""),
			score_pct,
			rtl_hint,
		]
	else:
		var dot_hint := ""
		if dot_count > 0 and _user_strokes.size() < expected_strokes:
			dot_hint = " Vergiss die %d Punkt(e) (%s) nicht!" % [dot_count, letter_data.get("dot_position", "")]
		feedback = "Schon ein guter Versuch (%d%%). Folge der goldenen Linie vom Startpunkt aus.%s%s" % [
			score_pct,
			dot_hint,
			rtl_hint,
		]

	stroke_evaluated.emit(passed, feedback, score_pct)
	return {"passed": passed, "score": score_pct, "feedback": feedback}


func _draw() -> void:
	# Pergament-Hintergrund mit Grundlinie
	draw_rect(Rect2(Vector2.ZERO, size), Color(0.96, 0.92, 0.82), true)
	draw_rect(Rect2(Vector2.ZERO, size), Color(0.55, 0.40, 0.22), false, 3.0)

	# Arabische Schreib-Grundlinie
	var baseline_y := size.y * 0.66
	draw_line(Vector2(16, baseline_y), Vector2(size.x - 16, baseline_y), Color(0.75, 0.66, 0.52, 0.7), 2.0)

	# Vorlage zeichnen
	if show_guide and not letter_data.is_empty():
		var guides: Array = letter_data.get("stroke_guide", [])
		for g_idx in range(guides.size()):
			var g_stroke: Array = guides[g_idx]
			var pts := PackedVector2Array()
			for coord in g_stroke:
				pts.append(Vector2(float(coord[0]) * size.x, float(coord[1]) * size.y))
			if pts.size() >= 2:
				draw_polyline(pts, Color(0.82, 0.62, 0.24, 0.55), 10.0, true)
				# Startpunkt markieren (zeigt RTL-Einstieg)
				draw_circle(pts[0], 8.0, Color(0.22, 0.62, 0.36, 0.85))
			elif pts.size() == 1:
				draw_circle(pts[0], 8.0, Color(0.82, 0.62, 0.24, 0.7))

	# Gezeichnete Striche des Spielers (Kalligrafie-Tinte)
	for stroke in _user_strokes:
		_draw_ink_stroke(stroke)
	if not _current_stroke.is_empty():
		_draw_ink_stroke(_current_stroke)


func _draw_ink_stroke(stroke: PackedVector2Array) -> void:
	if stroke.size() == 1:
		draw_circle(stroke[0], 6.0, Color(0.12, 0.16, 0.26))
	elif stroke.size() >= 2:
		draw_polyline(stroke, Color(0.12, 0.16, 0.26), 9.0, true)
