# ARABIA – Die verlorene Sprache

Ein vollständiges **3D Open-World-Sprachlernspiel** (**Deutsch → Modernes Hocharabisch / الفصحى**, CEFR **A0–C1**) für **PC & Android**, **100 % offline** und mit kostenlosen Open-Source-Werkzeugen (**Godot 4** & **Blender**) entwickelt.

**Direkt im Browser oder als installierbare Offline-App (PWA `v1.8.0`):** https://revucio2-glitch.github.io/arabia-game/

## Aktueller Projektstand (Release `v1.8.0` – Offline-Arabisch-Audio, Amiri-Typografie, 20 Minispiele, 708 Wörter, 50 Verben & 5-Zug-Storys)

- **18 ausgewogene fotorealistische arabische 3D-Regionen (A0–C1) mit 20 In-Scene-Stationen & 54 tippbaren Hotspots (`✦`):**
  - **A0–A2:** *Stadt der Buchstaben*, *Der große Basar* (Basar-Feilschen), *Die Karawanserei* (**Karawanen-Frachtliste** + 5-Zug-Story), *Die Gewürz-Apotheke* (Rezept-Waage), *Oasental* (6 Kochrezepte, Oasenhaus, Reiten), *Garten der Granatäpfel* (**Granatapfel-Ernte Singular/Plural**), *Bergdorf der Wolken* (**Wetter-Chronik** + 5-Zug-Story).
  - **B1–B2:** *Hafen der Seefahrer* (Kompass-Navigation), *Die Perlen-Insel* (Perlentauchen), *Der Spiegel-Salzsee* (**Spiegel-Gegensätze** + 5-Zug-Story), *Wüste der Geheimnisse*, *Die Kupferschmiede* (Kupfer-Gravur), *Palast des Wissens* (Bibliothek mit 10 Texten & Harakat-Leselupe), *Die Alte Universität* (**Schriftrollen-Debatte** + 5-Zug-Disputation).
  - **B2–C1:** *Sternen-Observatorium* (Astrolabium), *Die Rote Felsschlucht* (**Echo-Hörspiel**), *Königreich der Meister* (C1-Meisterprüfung), *Himmelsbrücke der Weisen* (**Satzbau-Brücke** + 5-Zug-C1-Finale).
- **Audio, Schriftart & Lernsysteme (100 % offline, 0 externe Skripte):**
  - **242 eingebettete Offline-Arabisch-MP3-Clips** (`web_preview/audio/`) für alle 28 Buchstaben, 180 Basiswörter & Echo-Hörspiel-Sätze + umschaltbare Sprachquelle (`Auto / Offline-MP3 / System-TTS`).
  - **Gebündelte arabische Kalligrafie-Schriftart (`Amiri`):** `.woff2` im Web/PWA (`web_preview/fonts/`) und `.ttf` direkt in Godot 4 (`assets/fonts/`, eingetragen in `project.godot`) für gestochen scharfe Harakat auf jedem Gerät.
  - **Installierbare Offline-PWA & modulare Codebasis:** `web_preview/src/` sauber aufgeteilt in 8 Module (`styles.css`, `regions.js`, `srs.js`, `audio.js`, `renderer.js`, `minigames.js`, `codex.js`, `app.js`), Offline-First `sw.js` (`v1.8.0`).
  - **Echtes SM-2 Spaced Repetition (alle 708 Wörter), 50 Verbkonjugationen (Stämme I–X mit Imperativ & Masdar), 18 Satzbau-Rätsel (V–S–O & Iḍāfa), Verbindungs-Labor (`تَوْصِيل`), B1+-Immersion & Begleiter-Falke „Shahin“.**
- **Offline-Datenbank & CI:** 28 Buchstaben, **708 vokalisierte A0–C1-Vokabeln** (`19–110` pro Region), **150 Wortfamilien (`الجذر`)**, **50 Verben (Stämme I–X)**, **18 Satzbau-Rätsel**, **35/35 spielbare NPC-Dialoge** (inkl. 5 fünfstufiger RPG-Story-Bögen), **39 Quests**, **24 Erfolge**, **844 Sprecher-Aufnahmeeinträge** und automatische **GitHub-Actions-CI** (`.github/workflows/ci.yml`).
- **Blender-4-Asset-Generatoren:** Vier lokale Python-Skripte (`tools/blender_generate_*.py` inkl. `blender_generate_phase5_kit.py`).

## Lokale Einrichtung (kostenlos, ohne Cloud)

1. **Godot 4.3+** (Standard-Edition, MIT-Lizenz) installieren und `project.godot` öffnen (`Amiri-Regular.ttf` ist bereits unter `assets/fonts/` eingebunden).
2. **Vollständige 7-Stufen-Pipeline (Datenbank, Audio, Sprach-QA, GDScript-Bug-Hunter, modulare 3D-Web-Edition & 22 Tests inkl. Chrome-E2E):**
   ```bash
   python3 tools/package_release.py
   ```
4. **3D-Module in Blender 4.x generieren (optional lokal):**
   ```bash
   blender --background --python tools/blender_generate_modular_kit.py
   blender --background --python tools/blender_generate_phase3_kit.py
   blender --background --python tools/blender_generate_phase4_kit.py
   ```
5. **Godot-Release-Export (PC & streng offline Android):**
   ```bash
   python3 tools/package_release.py --export
   ```

## Steuerung (PC & Android)

| Aktion | PC | Android |
| :--- | :--- | :--- |
| Bewegen / Reiten | `W A S D` / Pfeiltasten | Virtuelles Steuerkreuz links |
| Sprinten / Springen | `Shift` / `Leertaste` | Sprung-Button rechts |
| Kamera drehen | Rechte Maustaste ziehen | Wischen auf rechter Bildschirmhälfte |
| Interagieren (Tafel / NPC / Tor / Pult / Reittier) | `E` | Aktions-Button |
| Reisekodex (Alphabet, Wörter, Wurzeln, Satzbau, Kontrast, Erfolge, SRS) | `C` oder `Tab` | Kodex-Button oben |
| Harakat umschalten (Voll / Teil / Aus) | `H` | Harakat-Button oben |
| RTL-Schreibtafel öffnen | `T` | Schreib-Button oben |
| Tageszeit wechseln (Morgen / Mittag / Goldene Stunde / Sternennacht) | HUD-Button „Zeit“ | HUD-Button „Zeit“ |
| Weltkarte & Schnellreise (alle 5 Regionen) | HUD-Button „Weltkarte“ | HUD-Button „Weltkarte“ |

## Dokumentation

- Game Design Document: [`docs/GDD.md`](docs/GDD.md)
- 50-Zyklen-Iterations- & Bugfix-Protokoll (`v1.1.0`): [`docs/ITERATION_LOG_50_CYCLES.md`](docs/ITERATION_LOG_50_CYCLES.md)
- Sprachwissenschaftlicher & technischer QA-Bericht: [`docs/QA_AUDIT_REPORT.md`](docs/QA_AUDIT_REPORT.md)
- Release-Checkliste: [`docs/RELEASE_CHECKLIST.md`](docs/RELEASE_CHECKLIST.md)
