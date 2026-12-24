extends Node
## Hilfsmodul fuer Modernes Hocharabisch (MSA / الفصحى):
## Harakat-Steuerung (Tashkeel-Fading), Normalisierung fuer Raetsel und Verbindungslogik.

const NON_LEFT_CONNECTORS := ["ا", "أ", "إ", "آ", "د", "ذ", "ر", "ز", "و", "ؤ", "ة"]

var _harakat_regex: RegEx


func _ready() -> void:
	_harakat_regex = RegEx.new()
	# Entfernt Fatha, Kasra, Damma, Sukun, Shadda, Tanwin und koranische Zusatzzeichen
	_harakat_regex.compile("[\\u064B-\\u065F\\u0670\\u06D6-\\u06ED]")


func strip_harakat(arabic_text: String) -> String:
	if _harakat_regex == null:
		return arabic_text
	return _harakat_regex.sub(arabic_text, "", true)


func format_arabic(arabic_vocalized: String, harakat_mode: String = "full", is_new_or_difficult: bool = false) -> String:
	match harakat_mode:
		"full":
			return arabic_vocalized
		"partial":
			return arabic_vocalized if is_new_or_difficult else strip_harakat(arabic_vocalized)
		"off":
			return strip_harakat(arabic_vocalized)
		_:
			return arabic_vocalized


func normalize_for_comparison(arabic_text: String) -> String:
	var clean := strip_harakat(arabic_text).strip_edges()
	clean = clean.replace("أ", "ا").replace("إ", "ا").replace("آ", "ا")
	clean = clean.replace("ـ", "")
	return clean


func matches_word(input_text: String, expected_vocalized: String) -> bool:
	return normalize_for_comparison(input_text) == normalize_for_comparison(expected_vocalized)


func connects_to_left(single_char: String) -> bool:
	return not (single_char in NON_LEFT_CONNECTORS)


func explain_word_joining(letters: Array[String]) -> String:
	## Gibt eine kurze deutsche Lernhilfe aus, welche Buchstaben sich im Wort verbinden.
	if letters.is_empty():
		return ""
	var parts: Array[String] = []
	for i in range(letters.size()):
		var ch := letters[i]
		if i < letters.size() - 1:
			if connects_to_left(ch):
				parts.append("%s verbindet ->" % ch)
			else:
				parts.append("%s (trennt)" % ch)
		else:
			parts.append(ch)
	return " ".join(parts)
