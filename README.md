# ARABIA – Die verlorene Sprache

Ein vollständiges **3D Open-World-Sprachlernspiel** (**Deutsch → Modernes Hocharabisch / الفصحى**, CEFR **A0–C1**) für **PC & Android**, **100 % offline** und mit kostenlosen Open-Source-Werkzeugen (**Godot 4** & **Blender**) entwickelt.

**Direkt im Browser ausprobieren (8-Regionen 3D-Abenteuer `v1.5.0`):** https://revucio2-glitch.github.io/arabia-game/

## Aktueller Projektstand (Release `v1.5.0` – 8 fotorealistische 3D-Welten, Hotspots & Minispiele)

- **Nahtlose 3D-Open-World mit 8 Regionen (A0–C1), 4-Phasen-Tageszyklus, dynamischen Nacht-Laternen (`فَانُوسٌ`), rundem Gold-Radar, 24 tippbaren In-Scene-Wortschatz-Hotspots (`✦`) & Thumbnail-Weltkarte:**
  1. **Die Stadt der Buchstaben (A0–A1):** 6 begehbare Bezirke mit leuchtenden Buchstaben-Steintafeln, 3 NPCs und Tor `بَاب`.
  2. **Der große Basar (A1–A2):** Überdachte Marktstände, Gewürze, Farben, Zahlen & neues In-Scene **Basar-Feilschen (`المُسَاوَمَةُ`)**.
  3. **Oasental-Hub (A2):** Eigenes Haus (6 Möbelstücke mit arabischer Benennung), arabische Küche (**6 Rezepte**) & Reitstall (`حِصَانٌ` & `جَمَلٌ`).
  4. **Der Hafen der Seefahrer (A2–B1, NEU):** Dhau-Segelschiffe, Leuchtturm, Kapitän Tariq, Navigatorin Salma, interaktive **Kompass-Navigation (`المِلَاحَةُ`)** & Tor `بَحْر`.
  5. **Die Wüste der Geheimnisse (B1):** Dünen, Wüstenbrunnen, Karawanenschatz, Wortwurzeln & Tor `وَاحَة`.
  6. **Der Palast des Wissens (B2):** Marmor-Innenhof, Große Bibliothek mit **10 gestuften Manuskript-Texten (A1–C1)** & Harakat-Leselupe, Tor `مَعْرِفَة`.
  7. **Das Sternen-Observatorium (B2–C1, NEU):** Marmor-Sternwarte unter der Mondsichel, Messing-Armillarsphäre, Sternenmeister Jabir, Soraya, **Sternen-Astrolabium (`الأَسْطُرْلَابُ`)** & Tor `نَجْم`.
  8. **Das Königreich der Meister (C1):** Bergzitadelle, Ratsversammlung, Archiv & finale **C1-Meisterprüfung** bei Al-Hakima.
- **Lerninhalte & Offline-Pipeline:** 28 Buchstaben (4 Formen + RTL-Strichpfade), **506 vokalisierte A0–C1-Vokabeln**, **94 automatische 3-Konsonanten-Wortfamilien** (`الجذر`), **10 Verbkonjugations-Tabellen (Stämme I–X, Präsens & Vergangenheit)**, **20 NPC-Dialoge** mit erklärendem Fehler-Feedback, **24 Quests**, **6 Kochrezepte**, 6 Möbel, **10 gestufte Bibliotheks-Texte (A1–C1)**, **6 Kontrast-Hörpaare**, **Satzbau-Trainer (A1–C1)**, **Hör-Diktat (`الإِمْلَاءُ`)**, **14 Erfolge** und 9 Offline-SFX + **597 Sprecher-Aufnahmeeinträge** (`data/generated/recording_script_ar.csv`).
- **Blender-4-Asset-Generatoren:** Drei lokale Python-Skripte (`tools/blender_generate_*.py`) für modulare `.glb`-Assets (RTX 3060 / 16 GB RAM & Android-freundlich).
- **8-Regionen 3D-Web-Edition (Design 1 + 4 Fotorealistische Vollbild-Welten):** 8 fotorealistische arabische 3D-Regionen (`web_preview/scenes/*.jpg`) mit interaktiver Panorama-Parallax- & Kamera-Glide-Engine, goldenen XP-Partikeleffekten, 24 tippbaren Welt-Hotspots (`✦`), 3 neuen In-Scene-Minispielen, Echtzeit-Licht-FX, Thumbnail-Weltkarte, virtuellem Touch-Joystick, goldenem Aktions-Orb und optionalem synthetisiertem Hijaz-Oud-Ambient-Klang unter `web_preview/index.html`.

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
