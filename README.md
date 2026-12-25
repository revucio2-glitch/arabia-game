# ARABIA – Die verlorene Sprache

Ein vollständiges **3D Open-World-Sprachlernspiel** (**Deutsch → Modernes Hocharabisch / الفصحى**, CEFR **A0–C1**) für **PC & Android**, **100 % offline** und mit kostenlosen Open-Source-Werkzeugen (**Godot 4** & **Blender**) entwickelt.

**Direkt im Browser ausprobieren (18-Regionen 3D-Abenteuer `v1.6.0`):** https://revucio2-glitch.github.io/arabia-game/

## Aktueller Projektstand (Release `v1.6.0` – 18 Fotorealistische 3D-Welten + Begleiter-Falke, Tages-Quests & Aussprache)

- **18 fotorealistische arabische 3D-Regionen (A0–C1) mit On-Demand-Lader, CEFR-Weltkarte, 4-Phasen-Tageszyklus, Nacht-Laternen (`فَانُوسٌ`), rundem Gold-Radar & 54 tippbaren In-Scene-Wortschatz-Hotspots (`✦`):**
  - **A0–A2:** *Stadt der Buchstaben*, *Der große Basar* (mit Basar-Feilschen), *Die Karawanserei*, *Die Gewürz-Apotheke*, *Oasental* (6 Kochrezepte, Oasenhaus, Reiten), *Garten der Granatäpfel*, *Bergdorf der Wolken*.
  - **B1–B2:** *Hafen der Seefahrer* (mit Kompass-Navigation), *Die Perlen-Insel*, *Der Spiegel-Salzsee*, *Wüste der Geheimnisse*, *Die Kupferschmiede*, *Palast des Wissens* (Bibliothek mit 10 Texten), *Die Alte Universität*.
  - **B2–C1:** *Sternen-Observatorium* (mit Astrolabium), *Die Rote Felsschlucht*, *Königreich der Meister* (C1-Meisterprüfung), *Himmelsbrücke der Weisen*.
- **Neue Lernsysteme & Begleiter (Web & Godot 4):**
  - **Begleiter-Falke „Shahin“ (`صَقْرٌ`):** Kreist am Himmel über jeder Szene (`CompanionFalcon3D` in Godot 4 & Canvas in der Web-Edition) und liefert kontextsensitive Tipps, Wortwurzeln & Ziel-Flug.
  - **Tägliche Quests & Lern-Streak (`سِلْسِلَةُ الأَيَّامِ`):** 3 offline generierte Tagesziele (`DailyQuestManager` in Godot 4 & Offline-Save im Browser) mit Bonus-XP/Münzen und Streak-Zähler (`🔥`).
  - **Aussprache-Trainer (`تَدْرِيبُ النُّطْقِ`):** Normal- & 0,65×-Langsam-Vorlesen, Artikulationstipps für schwere arabische Laute (`ع، ح، ق، ص`) plus optionales Browser-Mikrofon-Feedback (`ar-SA`) & Offline-Modus.
- **Offline-Datenbank & Audio:** 28 Buchstaben, **558 vokalisierte A0–C1-Vokabeln**, **106 automatische 3-Konsonanten-Wortfamilien (`الجذر`)**, **10 Verbkonjugations-Tabellen**, **30 NPC-Dialoge**, **34 Quests**, **6 Rezepte**, 6 Möbel, **10 Bibliotheks-Texte**, **16 Erfolge** und **669 Sprecher-Aufnahmeeinträge** (`data/generated/recording_script_ar.csv`).
- **Blender-4-Asset-Generatoren:** Vier lokale Python-Skripte (`tools/blender_generate_*.py` inkl. neuem `blender_generate_phase5_kit.py` für Dhau-Segelboot, Messing-Astrolabium, Karawanserei-Brunnen & Himmelsbrücken-Bogen).

## Lokale Einrichtung (kostenlos, ohne Cloud)

1. **Godot 4.3+** (Standard-Edition, MIT-Lizenz) installieren und `project.godot` öffnen.
2. **Arabische Schriftart (empfohlen, OFL-Lizenz):** `NotoNaskhArabic-Regular.ttf` oder `ScheherazadeNew-Regular.ttf` in `assets/fonts/` ablegen.
3. **Vollständige 7-Stufen-Pipeline (Datenbank, Audio, Sprach-QA, GDScript-Bug-Hunter, 3D-Web-Edition & 18 Tests inkl. Chrome-E2E):**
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
