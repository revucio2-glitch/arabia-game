class_name OfflineSTTBridge
extends Node
## Optionale 100 % lokale Offline-Spracherkennungs-Bruecke (Vosk / whisper.cpp GDExtension).
## Funktioniert ohne Cloud und bietet jederzeit automatisches Fallback, falls kein
## Mikrofon oder lokales Sprachmodell installiert ist.

signal recognition_finished(transcript_ar: String, similarity_score: float, passed: bool, feedback_de: String)

var model_path: String = "user://models/vosk-model-small-ar-0.22"
var stt_available: bool = false


func _ready() -> void:
	# Pruefe ob ein lokales Offline-Sprachmodell vorhanden ist (kein Netzwerkzugriff)
	stt_available = DirAccess.dir_exists_absolute(model_path)


func is_offline_stt_ready() -> bool:
	return stt_available and OS.has_feature("pc")


func evaluate_spoken_arabic(recognized_text_ar: String, expected_vocalized_ar: String) -> Dictionary:
	## Bewertet erkannte arabische Aussprache lokal ueber normalisierte Zeichen-Aehnlichkeit.
	var norm_got := ArabicTextHelper.normalize_for_comparison(recognized_text_ar)
	var norm_exp := ArabicTextHelper.normalize_for_comparison(expected_vocalized_ar)

	if norm_exp.is_empty():
		return {"score": 0.0, "passed": false, "feedback": "Kein Zielwort definiert."}

	var dist := _levenshtein(norm_got, norm_exp)
	var max_len := float(maxi(norm_got.length(), norm_exp.length()))
	var score := clampf(1.0 - (float(dist) / maxf(1.0, max_len)), 0.0, 1.0)
	var passed := score >= 0.72

	var feedback := ""
	if passed:
		feedback = "Sehr gute Aussprache (%d%% Uebereinstimmung)!" % int(round(score * 100.0))
	else:
		feedback = "Fast (%d%%)! Hoer dir das Wort langsam an und sprich es deutlich nach." % int(round(score * 100.0))

	recognition_finished.emit(recognized_text_ar, score, passed, feedback)
	return {"score": score, "passed": passed, "feedback": feedback}


func _levenshtein(a: String, b: String) -> int:
	var n := a.length()
	var m := b.length()
	if n == 0:
		return m
	if m == 0:
		return n
	var prev: Array[int] = []
	prev.resize(m + 1)
	for j in range(m + 1):
		prev[j] = j

	for i in range(1, n + 1):
		var curr: Array[int] = []
		curr.resize(m + 1)
		curr[0] = i
		for j in range(1, m + 1):
			var cost := 0 if a[i - 1] == b[j - 1] else 1
			curr[j] = mini(mini(curr[j - 1] + 1, prev[j] + 1), prev[j - 1] + cost)
		prev = curr
	return prev[m]
