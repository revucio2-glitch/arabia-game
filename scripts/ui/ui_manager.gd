extends CanvasLayer
## Zentraler UI-Manager fuer PC & Android:
## HUD, Quest-Anzeige, Touch-Steuerung, Buchstaben-Entdeckung, NPC-Dialoge mit Fehlererklaerung,
## Sprachraetsel-Tor, Reisekodex (Alphabet, Wortschatz, SRS, Profil/Backup) und RTL-Schreibtafel.

const WritingPadScript := preload("res://scripts/ui/writing_pad.gd")
const MinimapScript := preload("res://scripts/ui/minimap_hud.gd")

var _player: PlayerController
var _perf_manager: WorldPerformanceManager
var _day_night: DayNightCycle
var _active_modal: Control = null

# HUD-Elemente
var _hud_root: Control
var _minimap: MinimapHUD
var _stats_label: Label
var _compass_label: Label
var _compass_timer: float = 0.0
var _mode_button: Button
var _harakat_button: Button
var _quest_title_label: Label
var _quest_step_label: Label
var _prompt_panel: PanelContainer
var _prompt_label: Label
var _toast_label: Label
var _toast_timer: float = 0.0

# Modals
var _modal_backdrop: ColorRect
var _codex_panel: PanelContainer
var _dialogue_panel: PanelContainer
var _writing_panel: PanelContainer
var _gate_panel: PanelContainer
var _discovery_panel: PanelContainer

# Dialog-Zustand
var _current_dialogue: Dictionary = {}
var _current_node_id: String = ""

# Tor-Raetsel-Zustand
var _current_gate: WordPuzzleGate = null
var _assembled_letters: Array[String] = []

# Schreibtafel-Zustand
var _writing_pad: WritingPadControl
var _writing_letter_id: String = "ba"
var _writing_title_label: Label
var _writing_feedback_label: Label


func _ready() -> void:
	layer = 10
	_build_hud()
	_build_touch_controls_if_needed()
	_build_modal_backdrop()
	_connect_signals()
	_apply_accessibility_theme()
	_refresh_hud()


func bind_player(p: PlayerController) -> void:
	_player = p
	if _player:
		_player.interactable_focus_changed.connect(_on_focus_changed)
	if _minimap:
		_minimap.bind_player(_player)


func bind_performance_manager(pm: WorldPerformanceManager) -> void:
	_perf_manager = pm
	if _perf_manager:
		_perf_manager.region_entered.connect(func(de_name, ar_name):
			show_toast("Region: %s (%s)" % [de_name, ar_name])
		)


func bind_day_night_cycle(dn: DayNightCycle) -> void:
	_day_night = dn
	if _day_night:
		_day_night.phase_changed.connect(func(de_name, ar_name):
			show_toast("Tageszeit: %s (%s)" % [de_name, ar_name])
		)


func has_open_modal() -> bool:
	return _active_modal != null


func _process(delta: float) -> void:
	if _toast_timer > 0.0:
		_toast_timer -= delta
		if _toast_timer <= 0.0 and _toast_label:
			_toast_label.visible = false
	_compass_timer += delta
	if _compass_timer >= 0.25 and _compass_label and _player:
		_compass_timer = 0.0
		var reg_txt := ""
		if _perf_manager:
			var r := _perf_manager.get_current_region_info()
			reg_txt = "%s (%s) | " % [r["de"], r["ar"]]
		var mount_txt := (" | Reiten: " + _player.current_mount_name) if _player.is_mounted else ""
		_compass_label.text = "%sKompass: %s%s" % [reg_txt, _player.get_compass_direction_de_ar(), mount_txt]


func show_toast(message: String) -> void:
	if _toast_label == null:
		return
	_toast_label.text = message
	_toast_label.visible = true
	_toast_timer = 4.0


func _connect_signals() -> void:
	ProfileManager.progress_updated.connect(_refresh_hud)
	ProfileManager.settings_changed.connect(func(_m, _h): _refresh_hud())
	QuestManager.quest_updated.connect(func(_qid): _refresh_hud())
	QuestManager.notification_requested.connect(func(msg, _ar): show_toast(msg))
	AccessibilityManager.accessibility_changed.connect(func(_s, _hc): _apply_accessibility_theme())


func _apply_accessibility_theme() -> void:
	var th := AccessibilityManager.build_theme()
	if _hud_root:
		_hud_root.theme = th
	if _modal_backdrop:
		_modal_backdrop.theme = th


func _build_hud() -> void:
	_hud_root = Control.new()
	_hud_root.set_anchors_preset(Control.PRESET_FULL_RECT)
	_hud_root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_hud_root)
	var root := _hud_root

	# Obere Leiste (Anchor-basiert fuer PC & beliebige Android-Aufloesungen)
	var top_bar := PanelContainer.new()
	top_bar.set_anchors_preset(Control.PRESET_TOP_WIDE)
	top_bar.offset_left = 12
	top_bar.offset_right = -12
	top_bar.offset_top = 12
	top_bar.offset_bottom = 64
	root.add_child(top_bar)

	# Kompass- & Regions-Anzeige rechts oben (Anchor-basiert)
	var compass_panel := PanelContainer.new()
	compass_panel.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	compass_panel.offset_left = -460
	compass_panel.offset_right = -12
	compass_panel.offset_top = 74
	compass_panel.offset_bottom = 116
	root.add_child(compass_panel)
	_compass_label = Label.new()
	_compass_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	_compass_label.text = "Kompass: Norden (شَمَال)"
	compass_panel.add_child(_compass_label)

	var hbox := HBoxContainer.new()
	hbox.add_theme_constant_override("separation", 12)
	top_bar.add_child(hbox)

	_stats_label = Label.new()
	_stats_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	hbox.add_child(_stats_label)

	_mode_button = Button.new()
	_mode_button.pressed.connect(_on_toggle_mode_pressed)
	hbox.add_child(_mode_button)

	_harakat_button = Button.new()
	_harakat_button.pressed.connect(func():
		var m := ProfileManager.cycle_harakat_mode()
		show_toast("Harakat-Modus: %s" % m)
	)
	hbox.add_child(_harakat_button)

	var btn_write := Button.new()
	btn_write.text = "Schreibtafel [T]"
	btn_write.pressed.connect(func(): open_writing_pad(_writing_letter_id))
	hbox.add_child(btn_write)

	var btn_map := Button.new()
	btn_map.text = "Weltkarte"
	btn_map.pressed.connect(open_fast_travel_modal)
	hbox.add_child(btn_map)

	var btn_codex := Button.new()
	btn_codex.text = "Reisekodex [C]"
	btn_codex.pressed.connect(toggle_codex)
	hbox.add_child(btn_codex)

	# Quest-Tracker links oben
	var quest_panel := PanelContainer.new()
	quest_panel.position = Vector2(16, 78)
	quest_panel.custom_minimum_size = Vector2(390, 88)
	root.add_child(quest_panel)

	var qbox := VBoxContainer.new()
	quest_panel.add_child(qbox)
	_quest_title_label = Label.new()
	_quest_title_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	qbox.add_child(_quest_title_label)
	_quest_step_label = Label.new()
	_quest_step_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	qbox.add_child(_quest_step_label)

	# Interaktions-Prompt unten mittig
	_prompt_panel = PanelContainer.new()
	_prompt_panel.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
	_prompt_panel.offset_left = -260
	_prompt_panel.offset_right = 260
	_prompt_panel.offset_top = -105
	_prompt_panel.offset_bottom = -55
	_prompt_panel.visible = false
	root.add_child(_prompt_panel)

	_prompt_label = Label.new()
	_prompt_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_prompt_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_prompt_panel.add_child(_prompt_label)

	# Toast-Nachricht oben mittig
	_toast_label = Label.new()
	_toast_label.set_anchors_preset(Control.PRESET_CENTER_TOP)
	_toast_label.offset_left = -300
	_toast_label.offset_right = 300
	_toast_label.offset_top = 80
	_toast_label.offset_bottom = 120
	_toast_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_toast_label.visible = false
	root.add_child(_toast_label)

	# Kompakte 2D-Live-Minimap rechts oben (unter dem Kompass)
	_minimap = MinimapScript.new()
	_minimap.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	_minimap.offset_left = -140
	_minimap.offset_right = -16
	_minimap.offset_top = 114
	_minimap.offset_bottom = 238
	root.add_child(_minimap)


func _build_touch_controls_if_needed() -> void:
	if not DisplayServer.is_touchscreen_available() and not OS.has_feature("android"):
		return
	var touch_layer := Control.new()
	touch_layer.set_anchors_preset(Control.PRESET_FULL_RECT)
	touch_layer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(touch_layer)

	# Einfaches mobiles Steuerkreuz links unten
	var pad_origin := Vector2(32, 520)
	_make_touch_dir_btn(touch_layer, "▲", pad_origin + Vector2(56, 0), Vector2(0, -1))
	_make_touch_dir_btn(touch_layer, "▼", pad_origin + Vector2(56, 112), Vector2(0, 1))
	_make_touch_dir_btn(touch_layer, "◀", pad_origin + Vector2(0, 56), Vector2(-1, 0))
	_make_touch_dir_btn(touch_layer, "▶", pad_origin + Vector2(112, 56), Vector2(1, 0))

	# Aktions-Buttons rechts unten (Anchor-basiert fuer beliebige Android-Geraete)
	var btn_interact := Button.new()
	btn_interact.text = "Aktion"
	btn_interact.set_anchors_preset(Control.PRESET_BOTTOM_RIGHT)
	btn_interact.offset_left = -224
	btn_interact.offset_right = -124
	btn_interact.offset_top = -96
	btn_interact.offset_bottom = -28
	btn_interact.pressed.connect(func():
		if _player:
			_player.trigger_interact(self)
	)
	touch_layer.add_child(btn_interact)

	var btn_jump := Button.new()
	btn_jump.text = "Sprung"
	btn_jump.set_anchors_preset(Control.PRESET_BOTTOM_RIGHT)
	btn_jump.offset_left = -114
	btn_jump.offset_right = -16
	btn_jump.offset_top = -96
	btn_jump.offset_bottom = -28
	btn_jump.pressed.connect(func():
		if _player:
			_player.trigger_jump()
	)
	touch_layer.add_child(btn_jump)


func _make_touch_dir_btn(parent: Control, caption: String, pos: Vector2, dir: Vector2) -> void:
	var btn := Button.new()
	btn.text = caption
	btn.set_anchors_preset(Control.PRESET_BOTTOM_LEFT)
	btn.offset_left = pos.x
	btn.offset_right = pos.x + 56
	btn.offset_top = pos.y - 700
	btn.offset_bottom = pos.y - 644
	btn.button_down.connect(func():
		if _player:
			_player.set_touch_move_vector(dir)
	)
	btn.button_up.connect(func():
		if _player:
			_player.set_touch_move_vector(Vector2.ZERO)
	)
	parent.add_child(btn)


func _build_modal_backdrop() -> void:
	_modal_backdrop = ColorRect.new()
	_modal_backdrop.set_anchors_preset(Control.PRESET_FULL_RECT)
	_modal_backdrop.color = Color(0.06, 0.08, 0.12, 0.68)
	_modal_backdrop.visible = false
	add_child(_modal_backdrop)


func _open_modal(panel: Control) -> void:
	_close_active_modal()
	_active_modal = panel
	_modal_backdrop.visible = true
	_modal_backdrop.add_child(panel)
	if _player:
		_player.set_input_locked(true)


func _close_active_modal() -> void:
	if _active_modal and is_instance_valid(_active_modal):
		_active_modal.queue_free()
	_active_modal = null
	_codex_panel = null
	_modal_backdrop.visible = false
	if _player:
		_player.set_input_locked(false)


func _refresh_hud() -> void:
	var p := ProfileManager.get_active_profile()
	if p.is_empty():
		return
	var letters_cnt := (p.get("discovered_letters", []) as Array).size()
	var vocab_cnt := (p.get("learned_vocab", []) as Array).size()
	_stats_label.text = "%s | XP: %d | Muenzen: %d | Buchstaben: %d/28 | Woerter: %d" % [
		p.get("display_name", "Spieler"),
		int(p.get("xp", 0)),
		int(p.get("coins", 0)),
		letters_cnt,
		vocab_cnt,
	]
	_mode_button.text = "Modus: %s" % ("Entdecker (Kind)" if ProfileManager.is_explorer_mode() else "Gelehrter (Erw.)")
	_harakat_button.text = "Harakat [H]: %s" % ProfileManager.get_harakat_mode().to_upper()

	var q := QuestManager.get_active_quest_summary()
	var title_ar := ArabicTextHelper.format_arabic(String(q.get("title_ar", "")), ProfileManager.get_harakat_mode(), true)
	_quest_title_label.text = "Mission: %s (%s)" % [q.get("title_de", ""), title_ar]
	_quest_step_label.text = String(q.get("step_text", ""))


func _on_focus_changed(interactable: Interactable) -> void:
	if interactable == null:
		_prompt_panel.visible = false
	else:
		_prompt_label.text = interactable.get_prompt_text()
		_prompt_panel.visible = true


func _on_toggle_mode_pressed() -> void:
	var next_mode := "scholar" if ProfileManager.is_explorer_mode() else "explorer"
	ProfileManager.set_mode(next_mode)
	show_toast("Profil umgeschaltet auf: %s" % ("Entdecker (Kinderfreundlich)" if next_mode == "explorer" else "Gelehrter (Erwachsene)"))


# =============================================================================
# 1. BUCHSTABEN-ENTDECKUNG
# =============================================================================
func open_letter_discovery(letter_id: String, newly_discovered: bool) -> void:
	var data := ContentDB.get_letter(letter_id)
	if data.is_empty():
		return

	var panel := _create_centered_panel(620, 440)
	var vb := VBoxContainer.new()
	vb.add_theme_constant_override("separation", 10)
	panel.add_child(vb)

	var header := Label.new()
	header.text = ("%s: %s (%s)" % [
		"Neuer Buchstabe entdeckt!" if newly_discovered else "Buchstabe im Reisekodex",
		data["name_de"],
		data["name_ar"],
	])
	vb.add_child(header)

	var forms := Label.new()
	forms.text = "Isoliert: %s   |   Anfang: %s   |   Mitte: %s   |   Ende: %s" % [
		data["form_isolated"],
		data["form_initial"],
		data["form_medial"],
		data["form_final"],
	]
	vb.add_child(forms)

	var conn := Label.new()
	conn.text = "Verbindung nach links: %s" % ("Ja (verbindet beide Seiten)" if int(data["connects_left"]) == 1 else "Nein (trennt nach links)")
	vb.add_child(conn)

	var pron := Label.new()
	pron.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	pron.text = "Aussprache [%s]: %s" % [data["transliteration"], data["pronunciation_de"]]
	vb.add_child(pron)

	var tip := Label.new()
	tip.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	tip.text = String(data["kid_tip_de"] if ProfileManager.is_explorer_mode() else data["adult_note_de"])
	vb.add_child(tip)

	var ex := Label.new()
	var ex_ar := ArabicTextHelper.format_arabic(String(data["example_word_ar"]), ProfileManager.get_harakat_mode(), true)
	ex.text = "Beispielwort: %s  (%s)" % [ex_ar, data["example_word_de"]]
	vb.add_child(ex)

	var actions := HBoxContainer.new()
	vb.add_child(actions)

	var btn_practice := Button.new()
	btn_practice.text = "Jetzt nachzeichnen"
	btn_practice.pressed.connect(func(): open_writing_pad(letter_id))
	actions.add_child(btn_practice)

	var btn_close := Button.new()
	btn_close.text = "Weiter erkunden"
	btn_close.pressed.connect(_close_active_modal)
	actions.add_child(btn_close)

	_open_modal(panel)


# =============================================================================
# 2. NPC-DIALOG MIT ERKLAERENDEM FEHLER-FEEDBACK
# =============================================================================
func open_dialogue(dialogue_id: String) -> void:
	var dlg := ContentDB.get_dialogue(dialogue_id)
	if dlg.is_empty():
		return
	_current_dialogue = dlg
	_current_node_id = String(dlg["entry_node_id"])
	_render_dialogue_node("")


func _render_dialogue_node(feedback_text: String) -> void:
	var node_data := _find_dialogue_node(_current_node_id)
	if node_data.is_empty():
		_close_active_modal()
		return

	var panel := _create_centered_panel(720, 480)
	var vb := VBoxContainer.new()
	vb.add_theme_constant_override("separation", 10)
	panel.add_child(vb)

	var speaker_lbl := Label.new()
	speaker_lbl.text = "%s (%s)" % [_current_dialogue["npc_name_de"], _current_dialogue["npc_name_ar"]]
	vb.add_child(speaker_lbl)

	var ar_line := Label.new()
	ar_line.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	ar_line.text = ArabicTextHelper.format_arabic(String(node_data["arabic_vocalized"]), ProfileManager.get_harakat_mode(), true)
	vb.add_child(ar_line)

	var trans_lbl := Label.new()
	trans_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	trans_lbl.text = "Lautschrift: %s\nDeutsch: %s" % [node_data["transliteration"], node_data["german_translation"]]
	vb.add_child(trans_lbl)

	if feedback_text != "":
		var fb := Label.new()
		fb.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		fb.text = "Hinweis: " + feedback_text
		fb.modulate = Color(1.0, 0.90, 0.55)
		vb.add_child(fb)

	var options: Array = node_data.get("options", [])
	if options.is_empty() or int(node_data.get("is_end", 0)) == 1:
		var btn_done := Button.new()
		btn_done.text = "Gespraech abschliessen"
		btn_done.pressed.connect(func():
			QuestManager.record_event("talk_npc", String(_current_dialogue["id"]), 1)
			_close_active_modal()
		)
		vb.add_child(btn_done)
	else:
		for opt in options:
			var btn := Button.new()
			var opt_ar := ArabicTextHelper.format_arabic(String(opt["arabic_vocalized"]), ProfileManager.get_harakat_mode(), true)
			btn.text = "%s  —  (%s)" % [opt_ar, opt["german_hint"]]
			btn.alignment = HORIZONTAL_ALIGNMENT_LEFT
			btn.pressed.connect(func(): _on_dialogue_option_chosen(opt))
			vb.add_child(btn)

	_open_modal(panel)


func _on_dialogue_option_chosen(opt: Dictionary) -> void:
	var reward_vid = opt.get("reward_vocab_id")
	if reward_vid != null and String(reward_vid) != "":
		ProfileManager.mark_vocab_learned(String(reward_vid))

	var fb := String(opt.get("feedback_de", ""))
	if int(opt.get("is_correct", 0)) == 1:
		AudioManager.play_sfx("correct")
		ProfileManager.add_xp(15, "listening")
		var next_id := String(opt.get("next_node_id", ""))
		if next_id != "":
			_current_node_id = next_id
			_render_dialogue_node(fb)
		else:
			QuestManager.record_event("talk_npc", String(_current_dialogue["id"]), 1)
			_close_active_modal()
	else:
		# Keine Strafe: Spieler bleibt am Knoten und bekommt die konkrete Erklaerung
		AudioManager.play_sfx("hint")
		_render_dialogue_node(fb)


func _find_dialogue_node(node_id: String) -> Dictionary:
	for n in _current_dialogue.get("nodes", []):
		if String(n["id"]) == node_id:
			return n
	return {}


# =============================================================================
# 3. SPRACHRAETSEL-TOR (WORTBILDUNG)
# =============================================================================
func open_word_gate_puzzle(gate: WordPuzzleGate) -> void:
	_current_gate = gate
	_assembled_letters.clear()
	_render_word_gate_modal("")


func _render_word_gate_modal(feedback_msg: String) -> void:
	if _current_gate == null:
		return

	var panel := _create_centered_panel(640, 420)
	var vb := VBoxContainer.new()
	vb.add_theme_constant_override("separation", 10)
	panel.add_child(vb)

	var title := Label.new()
	title.text = "Sprachraetsel-Tor: Bilde das arabische Wort fuer '%s'" % _current_gate.target_word_german
	vb.add_child(title)

	var preview_word := "".join(_assembled_letters)
	var preview := Label.new()
	preview.text = "Dein Wort: %s" % ("(waehle Buchstaben von rechts nach links)" if preview_word == "" else preview_word)
	vb.add_child(preview)

	var join_info := Label.new()
	join_info.text = ArabicTextHelper.explain_word_joining(_assembled_letters)
	vb.add_child(join_info)

	var tiles_row := HBoxContainer.new()
	tiles_row.add_theme_constant_override("separation", 8)
	vb.add_child(tiles_row)

	for ch in _current_gate.available_tiles:
		var tbtn := Button.new()
		tbtn.text = ch
		tbtn.custom_minimum_size = Vector2(64, 52)
		tbtn.pressed.connect(func():
			_assembled_letters.append(ch)
			_render_word_gate_modal("")
		)
		tiles_row.add_child(tbtn)

	if feedback_msg != "":
		var fb := Label.new()
		fb.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		fb.text = feedback_msg
		fb.modulate = Color(1.0, 0.88, 0.5)
		vb.add_child(fb)

	var controls := HBoxContainer.new()
	vb.add_child(controls)

	var btn_check := Button.new()
	btn_check.text = "Wort pruefen & Tor oeffnen"
	btn_check.pressed.connect(_on_check_gate_word)
	controls.add_child(btn_check)

	var btn_clear := Button.new()
	btn_clear.text = "Zuruecksetzen"
	btn_clear.pressed.connect(func():
		_assembled_letters.clear()
		_render_word_gate_modal("")
	)
	controls.add_child(btn_clear)

	var btn_hint := Button.new()
	btn_hint.text = "Hinweis"
	btn_hint.pressed.connect(func():
		var h := _current_gate.hint_kid_de if ProfileManager.is_explorer_mode() else _current_gate.hint_adult_de
		_render_word_gate_modal(h)
	)
	controls.add_child(btn_hint)

	var btn_close := Button.new()
	btn_close.text = "Schliessen"
	btn_close.pressed.connect(_close_active_modal)
	controls.add_child(btn_close)

	_open_modal(panel)


func _on_check_gate_word() -> void:
	if _current_gate == null:
		return
	var word := "".join(_assembled_letters)
	if ArabicTextHelper.matches_word(word, _current_gate.target_word_vocalized):
		_current_gate.solve_and_open()
		show_toast("Tor geoeffnet! %s = %s" % [_current_gate.target_word_vocalized, _current_gate.target_word_german])
		_close_active_modal()
	else:
		var hint := _current_gate.hint_kid_de if ProfileManager.is_explorer_mode() else _current_gate.hint_adult_de
		_render_word_gate_modal("Noch nicht ganz ('%s'). %s" % [word, hint])


# =============================================================================
# 4. SCHREIB- & NACHZEICHNUNGS-TAFEL (RTL)
# =============================================================================
func open_writing_pad(letter_id: String) -> void:
	_writing_letter_id = letter_id
	var data := ContentDB.get_letter(letter_id)
	if data.is_empty():
		return

	var panel := _create_centered_panel(540, 520)
	var vb := VBoxContainer.new()
	vb.add_theme_constant_override("separation", 8)
	panel.add_child(vb)

	_writing_title_label = Label.new()
	_writing_title_label.text = "Schreibtafel (Rechts -> Links): %s (%s) – %s" % [
		data["name_de"],
		data["form_isolated"],
		data["pronunciation_de"],
	]
	_writing_title_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	vb.add_child(_writing_title_label)

	_writing_pad = WritingPadScript.new()
	_writing_pad.set_letter(data)
	vb.add_child(_writing_pad)

	_writing_feedback_label = Label.new()
	_writing_feedback_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_writing_feedback_label.text = "Starte am gruenen Punkt und zeichne den Buchstaben nach."
	vb.add_child(_writing_feedback_label)

	var btn_row := HBoxContainer.new()
	vb.add_child(btn_row)

	var btn_eval := Button.new()
	btn_eval.text = "Pruefen"
	btn_eval.pressed.connect(func():
		var res := _writing_pad.evaluate_drawing()
		_writing_feedback_label.text = String(res["feedback"])
		if bool(res["passed"]):
			ProfileManager.mark_letter_written(_writing_letter_id)
			QuestManager.record_event("write_letter", _writing_letter_id, 1)
	)
	btn_row.add_child(btn_eval)

	var btn_clear := Button.new()
	btn_clear.text = "Neu zeichnen"
	btn_clear.pressed.connect(func():
		_writing_pad.clear_strokes()
		_writing_feedback_label.text = "Tafel geleert. Starte am gruenen Punkt."
	)
	btn_row.add_child(btn_clear)

	var btn_close := Button.new()
	btn_close.text = "Schliessen"
	btn_close.pressed.connect(_close_active_modal)
	btn_row.add_child(btn_close)

	_open_modal(panel)


# =============================================================================
# 5. REISEKODEX (ALPHABET, WORTSCHATZ, SRS, PROFIL/BACKUP)
# =============================================================================
func toggle_codex() -> void:
	if _active_modal != null and _active_modal == _codex_panel:
		_close_active_modal()
		return
	open_codex()


func open_codex() -> void:
	var panel := _create_centered_panel(920, 560)
	_codex_panel = panel
	var vb := VBoxContainer.new()
	vb.add_theme_constant_override("separation", 8)
	panel.add_child(vb)

	var top := HBoxContainer.new()
	vb.add_child(top)
	var title := Label.new()
	title.text = "Reisekodex – Alphabet, Wortschatz (الفصحى) & Offline-SRS"
	title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	top.add_child(title)
	var btn_x := Button.new()
	btn_x.text = "Schliessen [C]"
	btn_x.pressed.connect(_close_active_modal)
	top.add_child(btn_x)

	var tabs := TabContainer.new()
	tabs.size_flags_vertical = Control.SIZE_EXPAND_FILL
	vb.add_child(tabs)

	tabs.add_child(_build_codex_alphabet_tab())
	tabs.add_child(_build_codex_vocab_tab())
	tabs.add_child(_build_codex_roots_tab())
	tabs.add_child(_build_codex_verbs_tab())
	tabs.add_child(_build_codex_library_tab())
	tabs.add_child(_build_codex_contrast_tab())
	tabs.add_child(_build_codex_sentence_tab())
	tabs.add_child(_build_codex_achievements_tab())
	tabs.add_child(_build_codex_srs_tab())
	tabs.add_child(_build_codex_profile_tab())

	_open_modal(panel)


var _verb_idx: int = 0
var _verb_tense: String = "present"


func _build_codex_verbs_tab() -> VBoxContainer:
	var box := VBoxContainer.new()
	box.name = "Verben (تَصْرِيف)"
	box.add_theme_constant_override("separation", 8)

	if ContentDB.verb_conjugations_list.is_empty():
		var empty_lbl := Label.new()
		empty_lbl.text = "Keine Verbkonjugationen geladen."
		box.add_child(empty_lbl)
		return box

	var vb: Dictionary = ContentDB.verb_conjugations_list[_verb_idx % ContentDB.verb_conjugations_list.size()]
	var nav_row := HBoxContainer.new()
	nav_row.add_theme_constant_override("separation", 6)
	box.add_child(nav_row)

	var btn_prev := Button.new()
	btn_prev.text = "◀ Vorheriges Verb"
	btn_prev.pressed.connect(func():
		_verb_idx = (_verb_idx - 1 + ContentDB.verb_conjugations_list.size()) % ContentDB.verb_conjugations_list.size()
		open_codex()
	)
	nav_row.add_child(btn_prev)

	var btn_next := Button.new()
	btn_next.text = "Naechstes Verb ▶"
	btn_next.pressed.connect(func():
		_verb_idx = (_verb_idx + 1) % ContentDB.verb_conjugations_list.size()
		open_codex()
	)
	nav_row.add_child(btn_next)

	var btn_tense := Button.new()
	btn_tense.text = "Zeitform: %s" % ("Praesens (المُضَارِع)" if _verb_tense == "present" else "Vergangenheit (المَاضِي)")
	btn_tense.pressed.connect(func():
		_verb_tense = "past" if _verb_tense == "present" else "present"
		open_codex()
	)
	nav_row.add_child(btn_tense)

	var hmode := ProfileManager.get_harakat_mode()
	var title := Label.new()
	title.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	title.text = "[%s | %s | Wurzel: %s]  %s  —  %s (%s)" % [
		vb["cefr"], vb["form"], vb["root_ar"],
		ArabicTextHelper.format_arabic(String(vb["infinitive_ar"]), hmode, true),
		vb["german"], vb["transliteration"],
	]
	box.add_child(title)

	var forms: Dictionary = vb.get(_verb_tense, {})
	for pron in ["أَنَا", "أَنْتَ", "أَنْتِ", "هُوَ", "هِيَ", "نَحْنُ"]:
		var form_ar := String(forms.get(pron, ""))
		var row_lbl := Label.new()
		row_lbl.text = "  %s   ->   %s" % [
			ArabicTextHelper.format_arabic(pron, hmode, true),
			ArabicTextHelper.format_arabic(form_ar, hmode, true),
		]
		box.add_child(row_lbl)

	var tip := Label.new()
	tip.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	tip.text = "Tipp: " + String(vb.get("grammar_tip_de", ""))
	tip.modulate = Color(1.0, 0.90, 0.55)
	box.add_child(tip)
	return box


var _sentence_idx: int = 0
var _sentence_built: PackedStringArray = PackedStringArray()
var _sentence_feedback: String = ""

const SENTENCE_PUZZLES := [
	{
		"cefr": "A1",
		"de": "Das Buch ist schoen.",
		"expected": ["الكِتَابُ", "جَمِيلٌ"],
		"tiles": ["جَمِيلٌ", "الكِتَابُ", "بَابٌ"],
		"tip_de": "Arabischer Nominalsatz ohne 'ist': Subjekt (المُبْتَدَأ) + Praedikat (الخَبَر).",
	},
	{
		"cefr": "A2",
		"de": "Ich trinke heissen Tee.",
		"expected": ["أَشْرَبُ", "الشَّايَ", "السَّاخِنَ"],
		"tiles": ["السَّاخِنَ", "أَشْرَبُ", "الشَّايَ", "المَاءَ"],
		"tip_de": "Das Adjektiv steht im Arabischen hinter dem Substantiv und teilt den Artikel 'ال'.",
	},
	{
		"cefr": "B1",
		"de": "Der Reisende geht nach Norden.",
		"expected": ["يَذْهَبُ", "المُسَافِرُ", "إِلَى", "الشَّمَالِ"],
		"tiles": ["الشَّمَالِ", "المُسَافِرُ", "يَذْهَبُ", "إِلَى"],
		"tip_de": "Klassischer Verbalsatz (VSO): Verb -> Subjekt -> Praeposition + Ort.",
	},
	{
		"cefr": "B2",
		"de": "Die Bibliothek bewahrt das alte Wissen.",
		"expected": ["تَحْفَظُ", "المَكْتَبَةُ", "المَعْرِفَةَ", "القَدِيمَةَ"],
		"tiles": ["القَدِيمَةَ", "تَحْفَظُ", "المَعْرِفَةَ", "المَكْتَبَةُ"],
		"tip_de": "Im Verbalsatz steht das Objekt im Akkusativ (-a) und das feminine Adjektiv kongruiert.",
	},
]


func _build_codex_sentence_tab() -> VBoxContainer:
	var box := VBoxContainer.new()
	box.name = "Satzbau"
	box.add_theme_constant_override("separation", 8)

	var puzzle: Dictionary = SENTENCE_PUZZLES[_sentence_idx % SENTENCE_PUZZLES.size()]
	var header := Label.new()
	header.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	header.text = "[%s] Bilde den arabischen Satz: \"%s\"" % [puzzle["cefr"], puzzle["de"]]
	box.add_child(header)

	var preview := Label.new()
	preview.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	var hmode := ProfileManager.get_harakat_mode()
	var built_str := " ".join(_sentence_built) if _sentence_built.size() > 0 else "— (Woerter anklicken) —"
	preview.text = "Dein Satz:  " + ArabicTextHelper.format_arabic(built_str, hmode, true)
	box.add_child(preview)

	var tile_row := HBoxContainer.new()
	tile_row.add_theme_constant_override("separation", 6)
	box.add_child(tile_row)
	for tile in puzzle["tiles"]:
		var tb := Button.new()
		tb.text = ArabicTextHelper.format_arabic(String(tile), hmode, true)
		var word_val := String(tile)
		tb.pressed.connect(func():
			_sentence_built.append(word_val)
			_sentence_feedback = ""
			open_codex()
		)
		tile_row.add_child(tb)

	if _sentence_feedback != "":
		var fb := Label.new()
		fb.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		fb.text = _sentence_feedback
		fb.modulate = Color(1.0, 0.90, 0.55)
		box.add_child(fb)

	var actions := HBoxContainer.new()
	actions.add_theme_constant_override("separation", 8)
	box.add_child(actions)

	var btn_clr := Button.new()
	btn_clr.text = "Zuruecksetzen"
	btn_clr.pressed.connect(func():
		_sentence_built = PackedStringArray()
		_sentence_feedback = ""
		open_codex()
	)
	actions.add_child(btn_clr)

	var btn_chk := Button.new()
	btn_chk.text = "Satz pruefen"
	btn_chk.pressed.connect(func():
		var expected_arr: Array = puzzle["expected"]
		var expected_str := " ".join(PackedStringArray(expected_arr))
		var user_str := " ".join(_sentence_built)
		if user_str == expected_str:
			AudioManager.play_sfx("gate_open")
			ProfileManager.add_xp(35, "grammar")
			_sentence_feedback = "Perfekt! %s  (+35 XP)" % puzzle["tip_de"]
		else:
			AudioManager.play_sfx("hint")
			_sentence_feedback = "Noch nicht ganz. Tipp: %s" % puzzle["tip_de"]
		open_codex()
	)
	actions.add_child(btn_chk)

	var btn_next := Button.new()
	btn_next.text = "Naechster Satz"
	btn_next.pressed.connect(func():
		_sentence_idx = (_sentence_idx + 1) % SENTENCE_PUZZLES.size()
		_sentence_built = PackedStringArray()
		_sentence_feedback = ""
		open_codex()
	)
	actions.add_child(btn_next)
	return box


func _build_codex_contrast_tab() -> ScrollContainer:
	var scroll := ScrollContainer.new()
	scroll.name = "Kontrast-Hoeren"
	var list := VBoxContainer.new()
	list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	list.add_theme_constant_override("separation", 10)
	scroll.add_child(list)

	var intro := Label.new()
	intro.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	intro.text = "Typische arabische Lautpaare gezielt unterscheiden (z. B. ق vs. ك oder س vs. ص):"
	list.add_child(intro)

	for pair in ContentDB.contrast_pairs_list:
		var wa: Dictionary = pair["word_a"]
		var wb: Dictionary = pair["word_b"]
		var lbl := Label.new()
		lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		lbl.text = "[%s] %s\n  %s (%s = %s)   vs.   %s (%s = %s)\n  Tipp: %s" % [
			pair["cefr"], pair["title_de"],
			wa["ar"], wa["tr"], wa["de"],
			wb["ar"], wb["tr"], wb["de"],
			pair["tip_de"],
		]
		list.add_child(lbl)
	return scroll


func _build_codex_achievements_tab() -> ScrollContainer:
	var scroll := ScrollContainer.new()
	scroll.name = "Erfolge"
	var list := VBoxContainer.new()
	list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	list.add_theme_constant_override("separation", 6)
	scroll.add_child(list)

	var unlocked := AchievementManager.get_unlocked_ids()
	for ach in AchievementManager.ACHIEVEMENTS:
		var is_done := String(ach["id"]) in unlocked
		var lbl := Label.new()
		lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		lbl.text = "%s %s (%s) — %s" % [
			"★" if is_done else "○",
			ach["title_de"],
			ach["title_ar"],
			ach["desc"],
		]
		list.add_child(lbl)
	return scroll


func _build_codex_alphabet_tab() -> ScrollContainer:
	var scroll := ScrollContainer.new()
	scroll.name = "Alphabet (28)"
	var list := VBoxContainer.new()
	list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	scroll.add_child(list)

	var discovered: Array = ProfileManager.get_active_profile().get("discovered_letters", [])
	for l in ContentDB.letters_list:
		var row := HBoxContainer.new()
		var status := "✓" if (l["id"] in discovered) else "•"
		var lbl := Label.new()
		lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		lbl.text = "%s %02d. %s (%s)  |  %s / %s / %s / %s  |  [%s]" % [
			status,
			int(l["order_index"]),
			l["name_de"],
			l["name_ar"],
			l["form_isolated"],
			l["form_initial"],
			l["form_medial"],
			l["form_final"],
			l["transliteration"],
		]
		row.add_child(lbl)

		var btn := Button.new()
		btn.text = "Schreiben"
		var lid := String(l["id"])
		btn.pressed.connect(func(): open_writing_pad(lid))
		row.add_child(btn)
		list.add_child(row)
	return scroll


func _build_codex_vocab_tab() -> ScrollContainer:
	var scroll := ScrollContainer.new()
	scroll.name = "Wortschatz"
	var list := VBoxContainer.new()
	list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	scroll.add_child(list)

	var hmode := ProfileManager.get_harakat_mode()
	for v in ContentDB.vocab_list:
		var is_diff := SRSEngine.is_item_difficult("vocab", String(v["id"]))
		var ar := ArabicTextHelper.format_arabic(String(v["arabic_vocalized"]), hmode, is_diff)
		var lbl := Label.new()
		lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		lbl.text = "[%s | %s]  %s  —  %s  (%s)%s" % [
			v["cefr"],
			v["category"],
			ar,
			v["german"],
			v["transliteration"],
			(" | Wurzel: " + String(v["root_ar"])) if String(v.get("root_ar", "")) != "" else "",
		]
		list.add_child(lbl)
	return scroll


func _build_codex_roots_tab() -> ScrollContainer:
	var scroll := ScrollContainer.new()
	scroll.name = "Wortwurzeln (الجذر)"
	var list := VBoxContainer.new()
	list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	list.add_theme_constant_override("separation", 8)
	scroll.add_child(list)

	var intro := Label.new()
	intro.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	intro.text = "Im Arabischen entstehen ganze Wortfamilien aus einer 3-Konsonanten-Wurzel (الجذر):"
	list.add_child(intro)

	var hmode := ProfileManager.get_harakat_mode()
	for fam in ContentDB.word_families:
		var root_str := String(fam.get("root_ar", ""))
		var members: Array[String] = []
		for vid in fam.get("vocab_ids", []):
			var v := ContentDB.get_vocab(String(vid))
			if not v.is_empty():
				var ar := ArabicTextHelper.format_arabic(String(v["arabic_vocalized"]), hmode, true)
				members.append("%s (%s)" % [ar, v["german"]])
		var lbl := Label.new()
		lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		lbl.text = "Wurzel [ %s ]  ->  %s" % [root_str, "  |  ".join(members)]
		list.add_child(lbl)
	return scroll


func _build_codex_library_tab() -> ScrollContainer:
	var scroll := ScrollContainer.new()
	scroll.name = "Bibliothek (A1–C1)"
	var list := VBoxContainer.new()
	list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	list.add_theme_constant_override("separation", 8)
	scroll.add_child(list)

	for st in ContentDB.stories_list:
		var row := HBoxContainer.new()
		var sid := String(st["id"])
		var mark := "✓" if ProfileManager.is_story_restored(sid) else "•"
		var lbl := Label.new()
		lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		lbl.text = "%s [%s] %s (%s)" % [mark, st["cefr"], st["title_de"], st["title_ar"]]
		row.add_child(lbl)

		var btn := Button.new()
		btn.text = "Oeffnen"
		btn.pressed.connect(func(): open_library_story_modal(sid))
		row.add_child(btn)
		list.add_child(row)
	return scroll


func _build_codex_srs_tab() -> VBoxContainer:
	var box := VBoxContainer.new()
	box.name = "Wiederholung (SRS)"
	var due := SRSEngine.get_due_items(5)
	var intro := Label.new()
	intro.text = "Faellige Offline-Wiederholungen: %d" % due.size()
	box.add_child(intro)

	for card in due:
		var row := HBoxContainer.new()
		var item_type := String(card["item_type"])
		var item_id := String(card["item_id"])
		var label_txt := item_id
		if item_type == "letter":
			var l := ContentDB.get_letter(item_id)
			label_txt = "Buchstabe: %s (%s)" % [l.get("name_de", item_id), l.get("form_isolated", "")]
		else:
			var v := ContentDB.get_vocab(item_id)
			label_txt = "Wort: %s — %s" % [v.get("arabic_vocalized", item_id), v.get("german", "")]

		var lbl := Label.new()
		lbl.text = label_txt
		lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		row.add_child(lbl)

		for pair in [["Nochmal", 1], ["Schwer", 2], ["Gut", 3], ["Leicht", 4]]:
			var b := Button.new()
			b.text = pair[0]
			var grade: int = pair[1]
			b.pressed.connect(func():
				SRSEngine.review_item(item_type, item_id, grade)
				open_codex()
			)
			row.add_child(b)
		box.add_child(row)
	return box


func _build_codex_profile_tab() -> VBoxContainer:
	var box := VBoxContainer.new()
	box.name = "Profil & Optionen"
	box.add_theme_constant_override("separation", 8)
	var p := ProfileManager.get_active_profile()
	var skills: Dictionary = p.get("skills", {})

	var info := Label.new()
	info.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	info.text = "Aktives Offline-Profil: %s (%s)\nFaehigkeiten: Lesen %d | Schreiben %d | Hoeren %d | Sprechen %d | Wortschatz %d | Grammatik %d\nGekochte Rezepte: %d | Moebel: %d | Restaurierte Texte: %d" % [
		p.get("display_name", ""),
		"Entdecker" if ProfileManager.is_explorer_mode() else "Gelehrter",
		int(skills.get("reading", 0)),
		int(skills.get("writing", 0)),
		int(skills.get("listening", 0)),
		int(skills.get("speaking", 0)),
		int(skills.get("vocabulary", 0)),
		int(skills.get("grammar", 0)),
		(p.get("cooked_recipes", []) as Array).size(),
		(p.get("placed_furniture", []) as Array).size(),
		(p.get("restored_stories", []) as Array).size(),
	]
	box.add_child(info)

	# Barrierefreiheit & Grafik-Qualitaet
	var a11y_row := HBoxContainer.new()
	a11y_row.add_theme_constant_override("separation", 8)
	box.add_child(a11y_row)

	var btn_font := Button.new()
	btn_font.text = "Schriftgroesse: %d%%" % int(round(AccessibilityManager.font_scale * 100.0))
	btn_font.pressed.connect(func():
		var sc := AccessibilityManager.cycle_font_scale()
		show_toast("Schriftgroesse: %d%%" % int(round(sc * 100.0)))
		open_codex()
	)
	a11y_row.add_child(btn_font)

	var btn_hc := Button.new()
	btn_hc.text = "Hochkontrast: %s" % ("An" if AccessibilityManager.high_contrast else "Aus")
	btn_hc.pressed.connect(func():
		AccessibilityManager.toggle_high_contrast()
		open_codex()
	)
	a11y_row.add_child(btn_hc)

	var btn_qual := Button.new()
	var q_cur := _perf_manager.get_quality_preset() if _perf_manager else "high"
	btn_qual.text = "3D-Qualitaet: %s" % q_cur
	btn_qual.pressed.connect(func():
		if _perf_manager:
			var nq := _perf_manager.cycle_quality_preset()
			show_toast("3D-Grafikprofil: %s" % nq)
			open_codex()
	)
	a11y_row.add_child(btn_qual)

	# Lokale Familien-Profile (bis zu 5)
	var prof_row := HBoxContainer.new()
	prof_row.add_theme_constant_override("separation", 6)
	box.add_child(prof_row)
	for prof in ProfileManager.get_profile_list():
		var pid := String(prof.get("profile_id", ""))
		var pb := Button.new()
		var active_mark := "★ " if pid == ProfileManager.active_profile_id else ""
		pb.text = "%s%s" % [active_mark, prof.get("display_name", "Profil")]
		pb.pressed.connect(func():
			ProfileManager.switch_profile(pid)
			open_codex()
		)
		prof_row.add_child(pb)

	var btn_new_prof := Button.new()
	btn_new_prof.text = "+ Neues Gelehrten-Profil"
	btn_new_prof.pressed.connect(func():
		var idx := ProfileManager.get_profile_list().size() + 1
		ProfileManager.create_profile("Profil %d" % idx, "scholar")
		open_codex()
	)
	prof_row.add_child(btn_new_prof)

	var btn_backup := Button.new()
	btn_backup.text = "Offline-Backup exportieren (.arabia-save)"
	btn_backup.pressed.connect(func():
		var path := "user://profiles/backup_%s.arabia-save" % String(p.get("profile_id", "save"))
		if ProfileManager.export_backup_file(path):
			show_toast("Backup gespeichert: %s" % path)
	)
	box.add_child(btn_backup)
	return box


# =============================================================================
# 6. ARABISCHE KUECHE (OASENTAL - A2/B1 REZEPTE)
# =============================================================================
func open_cooking_modal(recipe_id: String = "rec_mint_tea", step_index: int = 0, feedback_msg: String = "") -> void:
	var recipe := ContentDB.get_recipe(recipe_id)
	if recipe.is_empty() and not ContentDB.recipes_list.is_empty():
		recipe = ContentDB.recipes_list[0]
		recipe_id = String(recipe["id"])
	if recipe.is_empty():
		return

	var panel := _create_centered_panel(720, 480)
	var vb := VBoxContainer.new()
	vb.add_theme_constant_override("separation", 10)
	panel.add_child(vb)

	var picker := HBoxContainer.new()
	picker.add_theme_constant_override("separation", 6)
	vb.add_child(picker)
	for rec in ContentDB.recipes_list:
		var rb := Button.new()
		rb.text = "%s (%s)" % [rec["name_de"], rec["cefr"]]
		var rid := String(rec["id"])
		rb.pressed.connect(func(): open_cooking_modal(rid, 0, ""))
		picker.add_child(rb)

	var title := Label.new()
	var name_ar := ArabicTextHelper.format_arabic(String(recipe["name_ar"]), ProfileManager.get_harakat_mode(), true)
	title.text = "Kochen: %s  (%s)" % [recipe["name_de"], name_ar]
	vb.add_child(title)

	var steps: Array = recipe.get("steps", [])
	if step_index >= steps.size():
		var done_lbl := Label.new()
		done_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		done_lbl.text = "Wunderbar gekocht! %s (%s) ist fertig! (+%d XP)" % [
			recipe["name_de"], name_ar, int(recipe.get("reward_xp", 60))
		]
		vb.add_child(done_lbl)
		var btn_finish := Button.new()
		btn_finish.text = "Kueche schliessen"
		btn_finish.pressed.connect(_close_active_modal)
		vb.add_child(btn_finish)
	else:
		var step: Dictionary = steps[step_index]
		var inst_ar := ArabicTextHelper.format_arabic(String(step["instruction_ar"]), ProfileManager.get_harakat_mode(), true)
		var prompt := Label.new()
		prompt.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		prompt.text = "Schritt %d/%d — Anweisung auf Arabisch:\n%s" % [step_index + 1, steps.size(), inst_ar]
		vb.add_child(prompt)

		if ProfileManager.is_explorer_mode():
			var sub_hint := Label.new()
			sub_hint.text = "Hilfe: Waehle den passenden Kochschritt auf Deutsch/Arabisch."
			vb.add_child(sub_hint)

		if feedback_msg != "":
			var fb := Label.new()
			fb.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			fb.text = "Hinweis: " + feedback_msg
			fb.modulate = Color(1.0, 0.88, 0.5)
			vb.add_child(fb)

		for choice in step.get("choices", []):
			var cb := Button.new()
			var c_ar := ArabicTextHelper.format_arabic(String(choice["label_ar"]), ProfileManager.get_harakat_mode(), true)
			cb.text = "%s  —  (%s)" % [c_ar, choice["label_de"]]
			cb.alignment = HORIZONTAL_ALIGNMENT_LEFT
			cb.pressed.connect(func():
				if String(choice["id"]) == String(step["expected_action"]):
					AudioManager.play_sfx("correct")
					if step_index + 1 >= steps.size():
						AudioManager.play_sfx("cook_done")
						ProfileManager.mark_recipe_cooked(recipe_id, int(recipe.get("reward_xp", 60)))
						QuestManager.record_event("cook_recipe", recipe_id, 1)
					open_cooking_modal(recipe_id, step_index + 1, "Richtig umgesetzt!")
				else:
					AudioManager.play_sfx("hint")
					open_cooking_modal(recipe_id, step_index, String(step.get("wrong_feedback_de", "Versuche es noch einmal.")))
			)
			vb.add_child(cb)

	var btn_close := Button.new()
	btn_close.text = "Schliessen"
	btn_close.pressed.connect(_close_active_modal)
	vb.add_child(btn_close)

	_open_modal(panel)


# =============================================================================
# 7. GROSSE BIBLIOTHEK: MANUSKRIPT-RESTAURATION & LESELUPE (A1-C1)
# =============================================================================
func open_library_story_modal(story_id: String, lens_harakat: bool = false, show_de: bool = false, feedback_msg: String = "") -> void:
	var st := ContentDB.get_story(story_id)
	if st.is_empty():
		return

	var cefr := String(st.get("cefr", "A1"))
	var default_unvocalized := cefr in ["B2", "C1"]
	var use_vocalized := (not default_unvocalized) or lens_harakat or ProfileManager.is_explorer_mode()
	var body_ar := String(st["text_ar_vocalized"]) if use_vocalized else String(st.get("text_ar_unvocalized", st["text_ar_vocalized"]))

	var panel := _create_centered_panel(820, 560)
	var vb := VBoxContainer.new()
	vb.add_theme_constant_override("separation", 10)
	panel.add_child(vb)

	var title := Label.new()
	title.text = "[%s] %s  —  %s" % [cefr, st["title_de"], st["title_ar"]]
	vb.add_child(title)

	var toolbar := HBoxContainer.new()
	toolbar.add_theme_constant_override("separation", 8)
	vb.add_child(toolbar)

	var btn_lens := Button.new()
	btn_lens.text = "Leselupe (Harakat: %s)" % ("An" if use_vocalized else "Aus")
	btn_lens.pressed.connect(func(): open_library_story_modal(story_id, not lens_harakat, show_de, feedback_msg))
	toolbar.add_child(btn_lens)

	var btn_trans := Button.new()
	btn_trans.text = "Deutsche Uebersetzung %s" % ("ausblenden" if show_de else "anzeigen")
	btn_trans.pressed.connect(func(): open_library_story_modal(story_id, lens_harakat, not show_de, feedback_msg))
	toolbar.add_child(btn_trans)

	var text_lbl := Label.new()
	text_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	text_lbl.text = body_ar
	vb.add_child(text_lbl)

	if show_de:
		var de_lbl := Label.new()
		de_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		de_lbl.text = "Uebersetzung: " + String(st["translation_de"])
		de_lbl.modulate = Color(0.85, 0.90, 0.96)
		vb.add_child(de_lbl)

	var q_lbl := Label.new()
	q_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	q_lbl.text = "Restaurations-Aufgabe: " + String(st["restoration_question_de"])
	vb.add_child(q_lbl)

	if feedback_msg != "":
		var fb := Label.new()
		fb.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		fb.text = feedback_msg
		fb.modulate = Color(1.0, 0.90, 0.55)
		vb.add_child(fb)

	for ch in st.get("choices", []):
		var cb := Button.new()
		cb.text = "%s  —  (%s)" % [ch["ar"], ch["de"]]
		cb.alignment = HORIZONTAL_ALIGNMENT_LEFT
		cb.pressed.connect(func():
			if int(ch.get("is_correct", 0)) == 1:
				AudioManager.play_sfx("manuscript_restored")
				var first_time := ProfileManager.mark_story_restored(story_id, int(st.get("reward_xp", 100)))
				if first_time:
					QuestManager.record_event("restore_story", story_id, 1)
				open_library_story_modal(story_id, lens_harakat, true, "Restauriert! " + String(ch["feedback_de"]))
			else:
				AudioManager.play_sfx("hint")
				open_library_story_modal(story_id, lens_harakat, show_de, "Hinweis: " + String(ch["feedback_de"]))
		)
		vb.add_child(cb)

	var btn_close := Button.new()
	btn_close.text = "Schliessen"
	btn_close.pressed.connect(_close_active_modal)
	vb.add_child(btn_close)

	_open_modal(panel)


# =============================================================================
# 8. SCHNELLREISE-WELTKARTE (ALLE 5 REGIONEN + OASENTAL)
# =============================================================================
func open_fast_travel_modal() -> void:
	var destinations := [
		{"id": "ws_city_of_letters", "de": "Region 1: Stadt der Buchstaben (A0–A1)", "ar": "مَدِينَةُ الحُرُوفِ", "pos": Vector3(0, 0.4, 22.0)},
		{"id": "ws_great_bazaar", "de": "Region 2: Der grosse Basar (A1–A2)", "ar": "السُّوقُ الكَبِيرُ", "pos": Vector3(0, 0.4, -56.0)},
		{"id": "ws_oasis_valley", "de": "Hub: Oasental – Haus, Kueche & Reiten (A2)", "ar": "وَاحَةُ البَيْتِ", "pos": Vector3(-56, 0.4, -52.0)},
		{"id": "ws_desert_secrets", "de": "Region 3: Wueste der Geheimnisse (A2–B1)", "ar": "صَحْرَاءُ الأَسْرَارِ", "pos": Vector3(0, 0.4, -96.0)},
		{"id": "ws_palace_knowledge", "de": "Region 4: Palast des Wissens & Bibliothek (B1–B2)", "ar": "قَصْرُ المَعْرِفَةِ", "pos": Vector3(0, 0.4, -184.0)},
		{"id": "ws_kingdom_masters", "de": "Region 5: Koenigreich der Meister / Zitadelle (B2–C1)", "ar": "مَمْلَكَةُ الأَسَاتِذَةِ", "pos": Vector3(0, 0.4, -264.0)},
	]

	var panel := _create_centered_panel(680, 440)
	var vb := VBoxContainer.new()
	vb.add_theme_constant_override("separation", 8)
	panel.add_child(vb)

	var title := Label.new()
	title.text = "Weltkarte & Schnellreise – ARABIA (Alle 5 Regionen)"
	vb.add_child(title)

	for dest in destinations:
		var btn := Button.new()
		var ar := ArabicTextHelper.format_arabic(String(dest["ar"]), ProfileManager.get_harakat_mode(), true)
		btn.text = "%s  —  %s" % [dest["de"], ar]
		btn.alignment = HORIZONTAL_ALIGNMENT_LEFT
		var target_pos: Vector3 = dest["pos"]
		var dest_name: String = dest["de"]
		btn.pressed.connect(func():
			if _player:
				_player.global_position = target_pos
				_player.velocity = Vector3.ZERO
			AudioManager.play_sfx("letter_found")
			show_toast("Angekommen: %s" % dest_name)
			_close_active_modal()
		)
		vb.add_child(btn)

	var btn_close := Button.new()
	btn_close.text = "Schliessen"
	btn_close.pressed.connect(_close_active_modal)
	vb.add_child(btn_close)

	_open_modal(panel)


func _create_centered_panel(w: int, h: int) -> PanelContainer:
	var panel := PanelContainer.new()
	panel.set_anchors_preset(Control.PRESET_CENTER)
	panel.offset_left = -w * 0.5
	panel.offset_right = w * 0.5
	panel.offset_top = -h * 0.5
	panel.offset_bottom = h * 0.5
	return panel
