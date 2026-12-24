extends Node
## Offline AudioManager fuer Muttersprachler-Sprachausgabe (normal & langsam) sowie UI/Welt-SFX.

var _voice_player: AudioStreamPlayer
var _sfx_player: AudioStreamPlayer


func _ready() -> void:
	_voice_player = AudioStreamPlayer.new()
	_voice_player.name = "VoicePlayer"
	add_child(_voice_player)

	_sfx_player = AudioStreamPlayer.new()
	_sfx_player.name = "SFXPlayer"
	add_child(_sfx_player)


func play_voice(audio_id: String, slow: bool = false) -> bool:
	## Spielt lokale Muttersprachler-Aufnahmen aus res://assets/audio/voice/ ab.
	if audio_id == "":
		return false
	var slow_path := "res://assets/audio/voice/%s_slow.ogg" % audio_id
	var normal_path := "res://assets/audio/voice/%s.ogg" % audio_id
	var wav_path := "res://assets/audio/voice/%s.wav" % audio_id

	var chosen_path := ""
	var pitch := 1.0
	if slow and ResourceLoader.exists(slow_path):
		chosen_path = slow_path
	elif ResourceLoader.exists(normal_path):
		chosen_path = normal_path
		pitch = 0.80 if slow else 1.0
	elif ResourceLoader.exists(wav_path):
		chosen_path = wav_path
		pitch = 0.80 if slow else 1.0
	else:
		return false

	var stream := ResourceLoader.load(chosen_path)
	if stream is AudioStream:
		_voice_player.stop()
		_voice_player.stream = stream
		_voice_player.pitch_scale = pitch
		_voice_player.play()
		return true
	return false


func play_sfx(sfx_name: String) -> void:
	var path := "res://assets/audio/sfx/%s.wav" % sfx_name
	if not ResourceLoader.exists(path):
		return
	var stream := ResourceLoader.load(path)
	if stream is AudioStream:
		_sfx_player.stream = stream
		_sfx_player.play()
