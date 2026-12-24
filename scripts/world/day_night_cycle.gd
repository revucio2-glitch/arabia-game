class_name DayNightCycle
extends Node
## Dynamischer Tageszyklus fuer die Open World (Morgen, Mittag, Goldene Stunde, Sternennacht).
## Passt Sonnenwinkel, Lichtfarbe und Himmel sanft an – auch manuell per Button umschaltbar.

signal phase_changed(phase_name_de: String, phase_name_ar: String)

const PHASES := [
	{
		"id": "morning",
		"de": "Morgen",
		"ar": "الصَّبَاحُ",
		"sun_rot": Vector3(-28.0, -55.0, 0.0),
		"sun_color": Color(1.0, 0.90, 0.74),
		"sun_energy": 1.35,
		"sky_top": Color(0.28, 0.54, 0.84),
		"sky_horizon": Color(0.95, 0.80, 0.62),
		"ambient": 0.65,
	},
	{
		"id": "noon",
		"de": "Mittag",
		"ar": "الظُّهْرُ",
		"sun_rot": Vector3(-68.0, -25.0, 0.0),
		"sun_color": Color(1.0, 0.98, 0.92),
		"sun_energy": 1.80,
		"sky_top": Color(0.18, 0.48, 0.86),
		"sky_horizon": Color(0.84, 0.88, 0.92),
		"ambient": 0.78,
	},
	{
		"id": "golden_hour",
		"de": "Goldene Stunde",
		"ar": "الغُرُوبُ",
		"sun_rot": Vector3(-22.0, 42.0, 0.0),
		"sun_color": Color(1.0, 0.72, 0.42),
		"sun_energy": 1.45,
		"sky_top": Color(0.24, 0.34, 0.62),
		"sky_horizon": Color(0.96, 0.62, 0.38),
		"ambient": 0.56,
	},
	{
		"id": "starry_night",
		"de": "Sternennacht",
		"ar": "اللَّيْلُ",
		"sun_rot": Vector3(-35.0, 120.0, 0.0),
		"sun_color": Color(0.45, 0.58, 0.88),
		"sun_energy": 0.42,
		"sky_top": Color(0.04, 0.07, 0.16),
		"sky_horizon": Color(0.12, 0.18, 0.32),
		"ambient": 0.28,
	},
]

var _sun: DirectionalLight3D
var _world_env: WorldEnvironment
var _phase_index: int = 0
var auto_cycle_enabled: bool = true
var phase_duration_seconds: float = 150.0
var _elapsed: float = 0.0


func configure(sun: DirectionalLight3D, world_env: WorldEnvironment) -> void:
	_sun = sun
	_world_env = world_env
	apply_phase(0)


func _process(delta: float) -> void:
	if not auto_cycle_enabled or _sun == null:
		return
	_elapsed += delta
	if _elapsed >= phase_duration_seconds:
		_elapsed = 0.0
		cycle_time_of_day()


func cycle_time_of_day() -> Dictionary:
	_phase_index = (_phase_index + 1) % PHASES.size()
	apply_phase(_phase_index)
	return PHASES[_phase_index]


func get_current_phase() -> Dictionary:
	return PHASES[_phase_index]


func apply_phase(index: int) -> void:
	_phase_index = clampi(index, 0, PHASES.size() - 1)
	var ph: Dictionary = PHASES[_phase_index]
	if _sun:
		_sun.rotation_degrees = ph["sun_rot"]
		_sun.light_color = ph["sun_color"]
		_sun.light_energy = float(ph["sun_energy"])
	if _world_env and _world_env.environment:
		var env := _world_env.environment
		env.ambient_light_energy = float(ph["ambient"])
		env.fog_light_color = ph["sky_horizon"]
		if env.sky and env.sky.sky_material is ProceduralSkyMaterial:
			var sm: ProceduralSkyMaterial = env.sky.sky_material
			sm.sky_top_color = ph["sky_top"]
			sm.sky_horizon_color = ph["sky_horizon"]
	phase_changed.emit(String(ph["de"]), String(ph["ar"]))
