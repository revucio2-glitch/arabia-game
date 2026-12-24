# ARABIA – Die verlorene Sprache: 50-Zyklen-Iterationsprotokoll (v1.0.0-alpha -> v1.1.0)

Dieses Protokoll dokumentiert alle **50 strukturierten Zyklen** nach dem Schema **Erweitern / Verbessern -> Testen -> Bugs suchen -> Fixen**, die das Spiel von `v1.0.0-alpha` auf Release **`v1.1.0`** gehoben haben.

---

## Zusammenfassung der wichtigsten Kennzahlen

| Kennzahl | Vor Sprint (`v1.0.0-alpha`) | Nach 50 Zyklen (`v1.1.0`) |
| --- | --- | --- |
| Vokabeln (Hocharabisch / الفصحى, A0–C1) | 202 | **302** (+100) |
| Automatische 3-Konsonanten-Wortfamilien (الجذر) | 18 | **28** (+10) |
| Arabische Buchstaben (inkl. 4 Formen & RTL-Spur) | 28 | **28** (alle 28 auch in 3D-Web-Edition) |
| Arabische Rezepte (Oasen-Kueche) | 3 | **6** (+3) |
| Bibliothekstexte (A1–C1 mit Harakat-Leselupe) | 5 | **8** (+3) |
| Kontrast-Hoerpaare (Minimalpaare wie ق/ك, س/ص) | 0 | **6** (neu) |
| Satzbau-Puzzles (Nominalsatz, VSO, Akkusativ, C1) | 0 | **5** (Godot + Web Edition) |
| Tageszeiten-Beleuchtung | Statisch | **4 Phasen** (Morgen, Mittag, Goldene Stunde, Sternennacht) |
| Erfolge / Meilensteine (arabische Titel) | 0 | **10** (persistent gespeichert) |
| Sprecher-Aufnahmeskript (`recording_script_ar.csv`) | 283 Eintraege | **383 Eintraege** |
| Automatisierte Tests (Content + SRS + Chrome E2E) | 11 | **18** (inkl. echter Chrome-Playwright-Tests) |
| Gefundene & behobene echte Bugs | — | **19 echte Bugs** (Godot 4.3+, Persistenz, Web/UI, Race-Condition) |

---

## Detaillierte Zyklen 1–50

### Zyklen 1–5: Statischer GDScript-Bug-Hunter & Godot-4.3+-Fixes
- **Zyklus 1 (Test/Analyse):** Entwicklung von `tools/gdscript_bug_hunter.py` zur statischen Analyse aller `.gd`-Dateien (Node-Spawn-Reihenfolge, `@onready`-Fallen, Typed-Array-Casts, Android-Anchors, Memory/Freed-Refs, Level-Design-Bypasses).
- **Zyklus 2 (Bug-Hunt & Fix #1):** `[ONREADY_ORDER]` in `scripts/world/letter_alley_builder.gd` entdeckt — `add_child(player)` wurde aufgerufen, bevor `CameraPivot` und `InteractionArea` angehaengt waren (`@onready` waere in Godot 4.3 `null` gewesen). Reihenfolge korrigiert.
- **Zyklus 3 (Bug-Hunt & Fix #2–#5):** 4x `[TYPED_ARRAY_CAST]` (`["..."] as Array[String]`) in `letter_alley_builder.gd`, `phase3_regions_builder.gd`, `phase4_regions_builder.gd` und `word_puzzle_gate.gd` auf typsicheres `PackedStringArray` migriert.
- **Zyklus 4 (Bug-Hunt & Fix #6–#9):** `[FREED_REF]` in `scripts/ui/ui_manager.gd` (`_codex_panel = null` beim Schliessen), 2x `[ANDROID_LAYOUT]` (harte Pixel-Offsets durch responsive Godot-Anchors `PRESET_TOP_WIDE`, `PRESET_TOP_RIGHT`, `PRESET_BOTTOM_LEFT`, `PRESET_BOTTOM_RIGHT` ersetzt), `[INPUT_CLAMP]` in `scripts/ui/writing_pad.gd` (Zeichenkoordinaten auf `[0..size]` begrenzt).
- **Zyklus 5 (Bug-Hunt & Fix #10–#12):** `[PROFILE_SWITCH_BUG]` in `scripts/autoload/quest_manager.gd` behoben (`ProfileManager.profile_changed` aktiviert Starter-Quests auch nach Profilwechsel); 2x `[LEVEL_BYPASS]` in `phase3_regions_builder.gd` (`gate_waha`) und `phase4_regions_builder.gd` (`gate_marifa`) durch seitliche Begrenzungsmauern (`WahaWallWest/East`, `MarifaWallWest/East`) geschlossen. Verifikation: `0 Fehler`.

### Zyklen 6–15: Neue Kern-Spielsysteme (Tageszyklus, Erfolge, Kontrast-Hoeren & Satzbau)
- **Zyklus 6 (Erweiterung):** `scripts/world/day_night_cycle.gd` implementiert — 4 realistische Beleuchtungsphasen (*Morgen*, *Mittag*, *Goldene Stunde*, *Sternennacht*) fuer Sonnenwinkel, Lichtfarbe, Himmelshorizont und Umgebungslicht.
- **Zyklus 7 (Integration):** Tageszyklus in `letter_alley_builder.gd` und HUD-Umschaltbutton in `ui_manager.gd` integriert.
- **Zyklus 8 (Erweiterung):** `scripts/autoload/achievement_manager.gd` mit 10 arabisch benannten Meilensteinen erstellt und in `project.godot` als Autoload registriert.
- **Zyklus 9 (Bug-Hunt & Fix #13):** Persistenz-Bug in `AchievementManager.evaluate_all()` entdeckt: Freigeschaltete Erfolge mutierten das Profil-Dictionary ohne `_save_profiles()` auszuloesen. Behoben durch `ProfileManager.save_achievement(ach_id)`.
- **Zyklus 10 (Erweiterung):** `data/source/contrast_pairs_a0_b1.json` mit 6 klassischen arabischen Minimalpaaren (`قَلْب/كَلْب`, `سَيْف/صَيْف`, `تِين/طِين`, `حَال/هَال`, `دَار/ضَارّ`, `حَارّ/خَارِج`) erstellt.
- **Zyklus 11 (Pipeline):** `tools/build_content_db.py` und `scripts/autoload/content_db.gd` um die SQLite-Tabelle `contrast_pairs` und JSON-Export erweitert.
- **Zyklus 12 (UI):** Neue Reisekodex-Tabs `Kontrast-Hoeren` und `Erfolge` in `scripts/ui/ui_manager.gd` integriert.
- **Zyklus 13 (Erweiterung):** Interaktiver **Satzbau-Trainer** (`_build_codex_sentence_tab()`) in `scripts/ui/ui_manager.gd` fuer Nominalsaetze (A1), Adjektivkongruenz (A2), Verbalsaetze VSO (B1) und Akkusativ-Objekte (B2) eingebaut.
- **Zyklus 14 (Test):** Statischen GDScript-Bug-Hunter auf alle neuen Skripte ausgefuehrt (`0 Fehler`).
- **Zyklus 15 (Test):** Vollstaendigen Content-Build, Audio-Pipeline und QA-Audit verifiziert (`0 Fehler, 0 Hinweise`).

### Zyklen 16–25: Inhalts-Ausbau auf 302 Woerter, 6 Rezepte & 8 Bibliothekstexte
- **Zyklus 16 (Erweiterung):** `data/source/vocabulary_expansion_pack.json` mit 50 alltagsnahen A1–A2 Vokabeln (Familie, Koerper, Natur, Kleidung, Gefuehle, Zeit, Verben) angelegt.
- **Zyklus 17 (Erweiterung):** Weitere 50 B1–C1 Vokabeln (Bildung, Architektur, Wissenschaft, Diplomatie, Literatur, Verbstaemme & Wortfamilien) ergaenzt -> insgesamt **302 voll vokalisierte MSA-Vokabeln**.
- **Zyklus 18 (Analyse):** Automatische 3-Konsonanten-Wurzelgruppierung (`الجذر`) in `build_content_db.py` von 18 auf **28 Wortfamilien** skaliert.
- **Zyklus 19 (Erweiterung):** `data/source/recipes_and_furniture_a2.json` um 3 neue authentische arabische Rezepte erweitert (*Falafel / فَلَافِل*, *Kabsa / كَبْسَة*, *Dattel-Milch / حَلِيبٌ بِالتَّمْرِ*) -> **6 Rezepte**.
- **Zyklus 20 (Erweiterung):** `data/source/library_stories_a1_c1.json` um 3 neue gestufte Manuskripte erweitert (*Der Gewuerzmarkt A2*, *Die Oase der Sterne B1*, *Der Gelehrte von Bagdad B2*) -> **8 Bibliothekstexte (A1–C1)**.
- **Zyklus 21 (Test):** `tools/build_content_db.py` ausgefuehrt und SQLite-Integritaet aller 11 Tabellen verifiziert.
- **Zyklus 22 (Test):** `tools/audio_pipeline.py` regenerierte das Sprecher-Aufnahmeskript auf **383 arabische Sprach-Eintraege** (`data/generated/recording_script_ar.csv`).
- **Zyklus 23 (Sprach-QA):** `tools/arabic_qa_audit.py` pruefte alle 302 Woerter, 28 Buchstaben, 16 Dialoge, 8 Geschichten und 6 Rezepte auf Harakat, Transliteration, Unicode-Korrektheit und konstruktives Fehlerfeedback -> **0 Fehler**.
- **Zyklus 24 (Test):** Erweiterte Mengen-Schwellenwerte gegen die Datenbank und JSON-Export geprueft.
- **Zyklus 25 (Verifikation):** Kompletter Release-Check (`11/11` Kern-Tests) bestanden.

### Zyklen 26–35: 5-Regionen 3D-Web-Edition direkt aus dem Daten-Bundle
- **Zyklus 26 (Architektur):** `tools/build_web_edition.py` und `web_preview/template.html` gebaut, sodass die 3D-Web-Edition direkt aus `data/generated/content_bundle.json` kompiliert wird (0 % Daten-Drift zwischen Godot und Web).
- **Zyklus 27 (3D-Engine):** 3D-Canvas-Renderer auf alle **5 Regionen + Oasental** mit regionenspezifischer Architektur (Sandstein-Gasse, Basar, Oasen-Gruen, Wuestenduenen, Marmorpalast, Blaue Zitadelle) erweitert.
- **Zyklus 28 (Minimap & Tageszyklus):** Live-2D-Radar-Minimap und 4-Phasen-Tageszyklus (inklusive Sternenhimmel bei Nacht) in den 3D-Viewport eingebaut.
- **Zyklus 29 (Alle 28 Buchstaben):** Alle 28 arabischen Buchstaben-Stelen lueckenlos und duplikatfrei auf die Regionen verteilt und mit der RTL-Schreibtafel verknuepft.
- **Zyklus 30 (Alle 4 Tore & 16 Dialoge):** Alle 4 Sprachraetsel-Tore (`بَاب`, `كِتَاب`, `وَاحَة`, `مَعْرِفَة`) und alle 16 NPC-Dialoge bis zur C1-Meisterpruefung integriert.
- **Zyklus 31 (Oase & Palast):** Kochen (6 Rezepte), Oasenhaus-Moebel (6 Stueck), Pferd-/Kamel-Reiten, Wuesten-Schatztruhe und Grosse Bibliothek (8 Texte + Harakat-Leselupe) eingebaut.
- **Zyklus 32 (Lernmodule):** Reisekodex (Alphabet, Wortschatz mit CEFR-Filter A0–C1, 28 Wortwurzeln, Erfolge), Kontrast-Hoeren, Offline-SRS-Quiz und **Satzbau-Trainer (A1–C1)** integriert.
- **Zyklus 33 (Modern Web Guidance):** Natives `<dialog>` mit `showModal()`, `closedby="any"` + Pointer-Fallback, `overscroll-behavior: contain`, semantischen Landmarks, `lang="ar" dir="rtl"`, `:focus-visible` und `aria-live="polite"` umgesetzt.
- **Zyklus 34 (Speicherstand):** `localStorage`-Auto-Save plus Offline-Backup-Export (`.arabia-save`) und 2-Klick-Reset ohne native Browser-Popups implementiert.
- **Zyklus 35 (Syntax-Check):** Kompiliertes JS in `web_preview/index.html` mit `node --check` validiert (`0 Syntaxfehler`).

### Zyklen 36–45: Echte Chrome-Playwright-E2E-Tests & Web-Bugfixes
- **Zyklus 36 (E2E-Suite):** `tests/test_web_preview_e2e.py` mit realem Headless-Google-Chrome ueber Playwright eingerichtet (Desktop `1280x800` + Mobile `375x812`).
- **Zyklus 37 (Bug-Hunt & Fix #14):** Erster Playwright-Lauf zeigte `CONSOLE_ERROR: Failed to load resource: net::ERR_FAILED` durch `route.abort()` beim Offline-Blockieren des Tailwind-Skripts. Umstellung auf deterministisches `route.fulfill(status=200, ...)` fuer echte Offline-Testbarkeit ohne Fehlermeldungen.
- **Zyklus 38 (Bug-Hunt & Fix #15):** **Offline-Theme-Fallback-Bug** entdeckt: Bei direktem lokalem Oeffnen ueber `file://` ohne Host-Theme waren CSS-Variablen (`--background`, `--card`, `--primary`, ...) undefiniert. Runtime-Fallback (`ensureThemeVars()`) mit Light-/Dark-Mode-Unterstuetzung hinzugefuegt.
- **Zyklus 39 (Bug-Hunt & Fix #16):** **Unendlicher XP-/Muenzen-Exploit** in `openGateModal()` und `openWritingModal()` entdeckt: Wiederholtes Loesen eines bereits geoeffneten Tors oder bereits geschriebenen Buchstabens vergab unbegrenzt XP/Muenzen. Mit Erstabschluss-Guard (`firstTime`) behoben und per E2E-Regressionstest abgesichert.
- **Zyklus 40 (Bug-Hunt & Fix #17):** **Haengende Bewegungstasten beim Modal-Oeffnen** behoben: `openDialogSafe()` und `window.blur` leeren `state.keys` und `state.touchMove`, sodass der Spieler nach Schliessen eines Dialogs niemals ungewollt weiterlaeuft.
- **Zyklus 41 (Bug-Hunt & Fix #18):** Verifikation der lueckenlosen 28-Buchstaben-Verteilung ueber alle Regionen sowie Umschaltung von Entdecker- vs. Gelehrten-Tipps (`Merktipp:` vs. `Grammatik:`) und Harakat-Entfernung im DOM.
- **Zyklus 42 (E2E-Ausbau):** E2E-Abdeckung auf alle 4 Sprachraetsel-Tore, C1-Meisterpruefung (`dlg_hakima_final_exam`), Satzbau-Trainer, `.arabia-save`-Export und 2-Klick-Reset ausgeweitet.
- **Zyklus 43 (Bug-Hunt & Fix #19):** **UI-Race-Condition im Kompass/Reit-Status** durch den erweiterten E2E-Lauf live aufgedeckt: `triggerAction("sp_horse")` rief `updateUI()` auf, doch `#compass-readout` wurde erst im naechsten `requestAnimationFrame`-Tick aktualisiert. Fix: `#compass-readout` wird jetzt synchron in `updateUI()` aktualisiert.
- **Zyklus 44 (Mobile-Audit):** Mobile Viewport-Test (`375x812`) verifiziert `<= 2px` horizontales Overflow (`0px`) und `0` Konsolen-/Laufzeitfehler.
- **Zyklus 45 (Artifact-Sync):** Standalone-Vorschau-Artifact `arabia_3d_preview.html` mit der geprueften 5-Regionen-3D-Web-Edition aktualisiert.

### Zyklen 46–50: 365-Tage-SRS-Stresstest, 7-Stufen-Pipeline & GitHub-Release `v1.1.0`
- **Zyklus 46 (Stress-Test):** `tests/test_srs_and_systems.py` erstellt — simuliert 365 Tage FSRS-Wiederholungsmathematik inkl. Konvergenz auf 365-Tage-Limit, 3x Lapse-Rueckstufung und anschliessender Erholung, prueft alle v1.1.0-Inhaltsschwellen, `.arabia-save`-Roundtrip und `gdscript_bug_hunter.scan_gdscript()`.
- **Zyklus 47 (Pipeline-Vereinheitlichung):** `tools/package_release.py` auf eine vollautomatische **7-Stufen-Pipeline** (SQLite/JSON-Build -> Audio/Skript -> Sprach-QA -> GDScript-Bug-Hunter -> Web-Edition-Build -> Python-Syntax -> 18 Tests inkl. Chrome-E2E) ausgebaut.
- **Zyklus 48 (End-to-End-Vollpruefung):** Komplette 7-Stufen-Pipeline (`python3 tools/package_release.py`) ausgefuehrt -> **18/18 Tests OK, 0 Fehler, 0 Warnungen**.
- **Zyklus 49 (Dokumentation):** 50-Zyklen-Iterationsprotokoll (`docs/ITERATION_LOG_50_CYCLES.md`) und `README.md` auf Release `v1.1.0` aktualisiert.
- **Zyklus 50 (Release):** Git-Commit, annotierter Release-Tag **`v1.1.0`** und Push auf `https://github.com/revucio2-glitch/arabia-game`.
