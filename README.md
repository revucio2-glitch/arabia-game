# ARABIA – Die verlorene Sprache

Ein vollständiges **3D Open-World-Sprachlernspiel** (**Deutsch → Modernes Hocharabisch / الفصحى**, CEFR **A0–C1**) für **PC & Android**, **100 % offline** und mit kostenlosen Open-Source-Werkzeugen (**Godot 4** & **Blender**) entwickelt.

**Direkt im Browser ausprobieren (5-Regionen 3D-Abenteuer `v1.4.0`):** https://revucio2-glitch.github.io/arabia-game/

## Aktueller Projektstand (Release `v1.4.0` – Fotorealistische 3D-Welten + Design 1 & 4 Vollbild-Abenteuer)

- **Nahtlose 3D-Open-World mit allen 5 Regionen + Oasental-Hub, 4-Phasen-Tageszyklus, dynamischen Nacht-Laternen (`فَانُوسٌ`), rundem Gold-Radar & Schnellreise-Wegsteinen:**
  1. **Die Stadt der Buchstaben (A0–A1):** 6 begehbare Bezirke mit allen **28 leuchtenden Buchstaben-Steintafeln**, 6 NPCs und den Sprachrätsel-Toren `بَاب` & `كِتَاب`.
  2. **Der große Basar (A1–A2):** Überdachte Marktstände, Farben, Zahlen & Preisverhandlung auf Arabisch.
  3. **Oasental-Hub (A2):** Eigenes 3D-Haus (6 kauf- & platzierbare Möbelstücke mit arabischer Benennung), interaktive arabische Küche (**6 Rezepte**: Minztee, Hummus, Linsensuppe, Falafel, Kabsa, Dattel-Milch) und Reitstall (Pferd `حِصَانٌ` & Kamel `جَمَلٌ`).
  4. **Die Wüste der Geheimnisse (A2–B1):** Dünen, alter Wüstenbrunnen mit Wegweiser-Schatzsuche, Schatztruhe, Sternenruinen & Wurzel-Rätsel, Tor `وَاحَة`.
  5. **Der Palast des Wissens (B1–B2):** Marmor-Innenhof, Wasserkanal, Große Bibliothek mit **10 gestuften arabischen Manuskript-Texten (A1–C1)** & Harakat-Leselupe, Observatorium & Tor `مَعْرِفَة`.
  6. **Das Königreich der Meister (B2–C1):** Bergzitadelle, Ratsversammlung/Debattenhof, Archiv des I'rab & Passivs sowie die finale **C1-Meisterprüfung** bei Großmeisterin Al-Hakima.
- **Lerninhalte & Offline-Pipeline:** 28 Buchstaben (4 Formen + RTL-Strichpfade), **402 vokalisierte A0–C1-Vokabeln**, **65 automatische 3-Konsonanten-Wortfamilien** (`الجذر`), **10 Verbkonjugations-Tabellen (Stämme I–X, Präsens & Vergangenheit)**, 16 NPC-Dialoge mit erklärendem Fehler-Feedback, 20 Quests, **6 Kochrezepte**, 6 Möbel, **10 gestufte Bibliotheks-Texte (A1–C1)**, **6 Kontrast-Hörpaare** (`ق/ك`, `س/ص`, …), **Satzbau-Trainer (A1–C1)**, **Hör-Diktat (`الإِمْلَاءُ`)**, **12 Erfolge** und 9 Offline-SFX + **485 Sprecher-Aufnahmeeinträge** (`data/generated/recording_script_ar.csv`).
- **Blender-4-Asset-Generatoren:** Drei lokale Python-Skripte (`tools/blender_generate_*.py`) für modulare `.glb`-Assets (RTX 3060 / 16 GB RAM & Android-freundlich).
- **5-Regionen 3D-Web-Edition (Design 1 + 4 Fotorealistische Vollbild-Welten):** 6 handgefertigte, fotorealistische arabische 3D-Regionen (`web_preview/scenes/*.jpg`) mit interaktiver Panorama-Parallax- & Tiefenzoom-Kamera, Echtzeit-Licht-FX (Sonnenstrahlen, 4 Tageszeiten, pulsierende Messing-Laternen, funkelnde Sterne, goldene Buchstaben-Partikel, In-Scene-Sprechblasen & türkise Tor-Siegel), dunklem Glas-Gold-HUD, rundem Radar, virtuellem Touch-Joystick, goldenem Aktions-Orb und Sandstein-Medaillons unter `web_preview/index.html`.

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
