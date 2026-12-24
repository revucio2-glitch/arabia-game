# ARABIA – Die verlorene Sprache

Ein vollständiges **3D Open-World-Sprachlernspiel** (**Deutsch → Modernes Hocharabisch / الفصحى**, CEFR **A0–C1**) für **PC & Android**, **100 % offline** und mit kostenlosen Open-Source-Werkzeugen (**Godot 4** & **Blender**) entwickelt.

## Aktueller Projektstand (Phase 0 & Vertical Slice Basis)

- **Godot 4.3+ Projekt** mit HarfBuzz/ICU-Support (`TextServerAdvanced`) für fehlerfreies arabisches RTL-Rendering und Harakat (Vokalzeichen).
- **Daten- & Lern-Pipeline:** SQLite-Schema (`database/schema.sql`), validierte A0/A1-Starter-Lerninhalte (`data/source/`), Python-Build-Skript (`tools/build_content_db.py`) für SQLite + Godot-JSON-Bundles.
- **Kernmodule:**
  - `ArabicTextHelper`: Harakat-Fading (Voll / Teil / Aus), 4 Buchstabenformen, Wort-Normalisierung, Verbindungslogik.
  - `SRSEngine`: Lokale Spaced-Repetition-Engine (FSRS-inspiriert).
  - `ProfileManager`: Bis zu 5 lokale Offline-Profile, Entdecker-(Kind) vs. Gelehrten-(Erwachsenen-)Modus, `.arabia-save` Backup-Export/Import.
  - `QuestManager`: Quest- und Schrittverwaltung für die 3D-Welt.
- **Erste spielbare 3D-Szene (`scenes/world/letter_alley.tscn`):** *Die Gasse der ersten Buchstaben* mit Third-Person-Steuerung (Tastatur/Maus + Android-Touch), 6 leuchtenden Buchstaben-Steintafeln, 1 Lehrer-NPC mit erklärendem Fehler-Feedback, 1 Sprachrätsel-Tor, Kodex-UI und RTL-Schreib-Overlay.

## Lokale Einrichtung (kostenlos, ohne Cloud)

1. **Godot 4.3+** (Standard-Edition, MIT-Lizenz) installieren und `/home/antigravity/arabia-game/project.godot` öffnen.
2. **Arabische Schriftart (empfohlen, OFL-Lizenz):** `NotoNaskhArabic-Regular.ttf` oder `ScheherazadeNew-Regular.ttf` in `assets/fonts/` ablegen (das Spiel nutzt automatisch System-Fallbacks, falls die Datei lokal noch nicht hinterlegt ist).
3. **Lern-Datenbank neu bauen (nach Änderungen an `data/source/*.json`):**
   ```bash
   python3 tools/build_content_db.py
   ```
4. **Automatisierte Tests ausführen:**
   ```bash
   python3 -m unittest discover -s tests -v
   ```

## Steuerung (PC & Android)

| Aktion | PC | Android |
| :--- | :--- | :--- |
| Bewegen | `W A S D` / Pfeiltasten | Virtueller Joystick links |
| Sprinten / Springen | `Shift` / `Leertaste` | Sprung-Button rechts |
| Kamera drehen | Rechte Maustaste ziehen | Wischen auf rechter Bildschirmhälfte |
| Interagieren (Schild / NPC / Tor) | `E` | Interaktions-Button |
| Reisekodex (Wörter & Alphabet) | `C` oder `Tab` | Kodex-Button oben |
| Harakat umschalten (Voll/Aus) | `H` | Harakat-Button im HUD |
| Schreibtafel öffnen | `T` | Schreib-Button im HUD |

## Dokumentation

Das vollständige Game Design Document liegt in [`docs/GDD.md`](docs/GDD.md).
