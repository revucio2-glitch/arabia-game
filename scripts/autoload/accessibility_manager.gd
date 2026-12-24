extends Node
## Barrierefreiheits-Manager (Phase 5):
##   - Schriftgroessen-Skalierung (100% / 120% / 140%) fuer Kinder, Mobilgeraete & klare Harakat
##   - Hochkontrast-UI-Theme
##   - Automatisches Laden lokaler OFL-Arabisch-Schriften aus res://assets/fonts/

signal accessibility_changed(font_scale: float, high_contrast: bool)

const FONT_CANDIDATES := [
	"res://assets/fonts/NotoNaskhArabic-Regular.ttf",
	"res://assets/fonts/ScheherazadeNew-Regular.ttf",
	"res://assets/fonts/Amiri-Regular.ttf",
]

var font_scale: float = 1.0
var high_contrast: bool = false
var _loaded_arabic_font: Font = null


func _ready() -> void:
	_try_load_arabic_font()


func _try_load_arabic_font() -> void:
	for path in FONT_CANDIDATES:
		if ResourceLoader.exists(path):
			var f := ResourceLoader.load(path)
			if f is Font:
				_loaded_arabic_font = f
				return


func cycle_font_scale() -> float:
	if is_equal_approx(font_scale, 1.0):
		font_scale = 1.2
	elif is_equal_approx(font_scale, 1.2):
		font_scale = 1.4
	else:
		font_scale = 1.0
	accessibility_changed.emit(font_scale, high_contrast)
	return font_scale


func toggle_high_contrast() -> bool:
	high_contrast = not high_contrast
	accessibility_changed.emit(font_scale, high_contrast)
	return high_contrast


func build_theme() -> Theme:
	var theme := Theme.new()
	var base_size := int(round(16.0 * font_scale))
	theme.default_font_size = base_size
	if _loaded_arabic_font != null:
		theme.default_font = _loaded_arabic_font

	if high_contrast:
		var panel_sb := StyleBoxFlat.new()
		panel_sb.bg_color = Color(0.04, 0.05, 0.08, 0.96)
		panel_sb.border_color = Color(1.0, 0.86, 0.35)
		panel_sb.set_border_width_all(2)
		panel_sb.set_corner_radius_all(6)
		panel_sb.set_content_margin_all(10)
		theme.set_stylebox("panel", "PanelContainer", panel_sb)
		theme.set_color("font_color", "Label", Color(1.0, 0.99, 0.94))
		theme.set_color("font_color", "Button", Color(1.0, 0.99, 0.94))
	return theme
