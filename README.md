# ARABIA – Die verlorene Sprache

Ein vollständiges **3D Open-World-Sprachlernspiel** (**Deutsch → Modernes Hocharabisch / الفصحى**, CEFR **A0–C1**) für **PC & Android**, **100 % offline** und mit kostenlosen Open-Source-Werkzeugen (**Godot 4** & **Blender**) entwickelt.

**Direkt im Browser oder als installierbare Offline-App (PWA `v1.7.0`):** https://revucio2-glitch.github.io/arabia-game/

## Aktueller Projektstand (Release `v1.7.0` – Installierbare Offline-PWA, Abenteuer-Route, 6 Minispiele & SM-2 SRS)

- **18 fotorealistische arabische 3D-Regionen (A0–C1) mit optionaler Abenteuer-Route, On-Demand-Lader, CEFR-Weltkarte, 4-Phasen-Tageszyklus, Nacht-Laternen (`فَانُوسٌ`), rundem Gold-Radar & 54 tippbaren In-Scene-Hotspots (`✦`):**
  - **A0–A2:** *Stadt der Buchstaben*, *Der große Basar* (Basar-Feilschen), *Die Karawanserei*, *Die Gewürz-Apotheke* (**Rezept-Waage**), *Oasental* (6 Kochrezepte, Oasenhaus, Reiten), *Garten der Granatäpfel*, *Bergdorf der Wolken*.
  - **B1–B2:** *Hafen der Seefahrer* (Kompass-Navigation), *Die Perlen-Insel* (**Perlentauchen**), *Der Spiegel-Salzsee*, *Wüste der Geheimnisse*, *Die Kupferschmiede* (**Kupfer-Gravur**), *Palast des Wissens* (Bibliothek mit 10 Texten & Harakat-Leselupe), *Die Alte Universität*.
  - **B2–C1:** *Sternen-Observatorium* (Astrolabium), *Die Rote Felsschlucht*, *Königreich der Meister* (C1-Meisterprüfung), *Himmelsbrücke der Weisen*.
- **Lernsysteme, Begleiter & Audio (100 % offline, 0 externe Skripte):**
  - **Installierbare Offline-PWA:** `manifest.webmanifest`, `sw.js` & App-Icons für Android/iOS/Desktop im Vollbild & Flugmodus.
  - **Echtes SM-2 Spaced Repetition (alle 558 Wörter):** Entdeckte Hotspots & Diktate wandern automatisch ins persönliche Fälligkeits-Deck mit berechneten Wiederholungsintervallen.
  - **Buchstaben-Verbindungs-Labor (`تَوْصِيل`), klickbares Audio-Wörterbuch & Wurzelbaum, B1+-Immersion-Modus** (Deutsch erst auf Antippen) sowie **Aussprache-Trainer (`تَدْرِيبُ النُّطْقِ`)**.
  - **Begleiter-Falke „Shahin“ (`صَقْرٌ`):** Sturzflug-Feier & goldenes Ziel-Lichtband direkt in der 3D-Szene (`CompanionFalcon3D` in Godot 4 & Canvas in der Web-Edition).
  - **Regions-spezifische WebAudio-Klangkulissen:** Meeresrauschen, Kupfer-Amboss, Wüstenwind, Oasen-Quelle & Hijaz-/Nahawand-Oud plus smarte `ar-*`-Stimmenerkennung.
  - **Tägliche Quests & Lern-Streak (`سِلْسِلَةُ الأَيَّامِ`):** 3 offline generierte Tagesziele (`DailyQuestManager` in Godot 4 & Offline-Save im Browser) mit Bonus-XP/Münzen und Kalendertag-Streak (`🔥`).
- **Offline-Datenbank & CI:** 28 Buchstaben, **558 vokalisierte A0–C1-Vokabeln**, **106 automatische 3-Konsonanten-Wortfamilien (`الجذر`)**, **10 Verbkonjugations-Tabellen**, **30/30 spielbare NPC-Dialoge**, **34 Quests**, **6 Rezepte**, 6 Möbel, **10 Bibliotheks-Texte**, **20 Erfolge**, **669 Sprecher-Aufnahmeeinträge** und automatische **GitHub-Actions-CI** (`.github/workflows/ci.yml`).
- **Blender-4-Asset-Generatoren:** Vier lokale Python-Skripte (`tools/blender_generate_*.py` inkl. `blender_generate_phase5_kit.py` für Dhau-Segelboot, Messing-Astrolabium, Karawanserei-Brunnen & Himmelsbrücken-Bogen).

## Lokale Einrichtung (kostenlos, ohne Cloud)

1. **Godot 4.3+** (Standard-Edition, MIT-Lizenz) installieren und `project.godot` öffnen.
2. **Arabische Schriftart (empfohlen, OFL-Lizenz):** `NotoNaskhArabic-Regular.ttf` oder `ScheherazadeNew-Regular.ttf` in `assets/fonts/` ablegen.
3. **Vollständige 7-Stufen-Pipeline (Datenbank, Audio, Sprach-QA, GDScript-Bug-Hunter, 3D-Web-Edition & 21 Tests inkl. Chrome-E2E):**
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
