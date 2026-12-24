# ARABIA – Die verlorene Sprache

Ein vollständiges **3D Open-World-Sprachlernspiel** (**Deutsch → Modernes Hocharabisch / الفصحى**, CEFR **A0–C1**) für **PC & Android**, **100 % offline** und mit kostenlosen Open-Source-Werkzeugen (**Godot 4** & **Blender**) entwickelt.

## Aktueller Projektstand (Phasen 0–4: Komplette 5-Regionen-Open-World A0–C1)

- **Nahtlose 3D-Open-World mit allen 5 Regionen + Oasental-Hub & Schnellreise-Wegsteinen:**
  1. **Die Stadt der Buchstaben (A0–A1):** 6 begehbare Bezirke mit allen **28 leuchtenden Buchstaben-Steintafeln**, 6 NPCs und den Sprachrätsel-Toren `بَاب` & `كِتَاب`.
  2. **Der große Basar (A1–A2):** Überdachte Marktstände, Farben, Zahlen & Preisverhandlung auf Arabisch.
  3. **Oasental-Hub (A2):** Eigenes 3D-Haus (6 kauf- & platzierbare Möbelstücke mit arabischer Benennung), interaktive arabische Küche (Minztee, Hummus, Linsensuppe) und Reitstall (Pferd `حِصَانٌ` & Kamel `جَمَلٌ`).
  4. **Die Wüste der Geheimnisse (A2–B1):** Dünen, alter Wüstenbrunnen mit Wegweiser-Schatzsuche, Schatztruhe, Sternenruinen & Wurzel-Rätsel, Tor `وَاحَة`.
  5. **Der Palast des Wissens (B1–B2):** Marmor-Innenhof, Wasserkanal, Große Bibliothek mit gestuften arabischen Manuskript-Lesepulten & Harakat-Leselupe, Observatorium & Tor `مَعْرِفَة`.
  6. **Das Königreich der Meister (B2–C1):** Bergzitadelle, Ratsversammlung/Debattenhof, Archiv des I'rab & Passivs sowie die finale **C1-Meisterprüfung** bei Großmeisterin Al-Hakima.
- **Lerninhalte & Offline-Pipeline:** 28 Buchstaben (4 Formen + RTL-Strichpfade), **200+ vokalisierte A0–C1-Vokabeln**, automatische 3-Konsonanten-Wortfamilien (`الجذر`), 16 NPC-Dialoge mit erklärendem Fehler-Feedback, 20 Quests, 3 Kochrezepte, 6 Möbel, 5 gestufte Bibliotheks-Texte (A1–C1) und 9 Offline-SFX + Sprecher-Aufnahmeskript (`data/generated/recording_script_ar.csv`).
- **Blender-4-Asset-Generatoren:** Drei lokale Python-Skripte (`tools/blender_generate_*.py`) für modulare `.glb`-Assets (RTX 3060 / 16 GB RAM & Android-freundlich).
- **Web-Vorschau:** Eigenständige 3D-Browser-Vorschau unter `web_preview/index.html`.

## Lokale Einrichtung (kostenlos, ohne Cloud)

1. **Godot 4.3+** (Standard-Edition, MIT-Lizenz) installieren und `project.godot` öffnen.
2. **Arabische Schriftart (empfohlen, OFL-Lizenz):** `NotoNaskhArabic-Regular.ttf` oder `ScheherazadeNew-Regular.ttf` in `assets/fonts/` ablegen.
3. **Lern-Datenbank & Audio-Pipeline neu bauen:**
   ```bash
   python3 tools/build_content_db.py
   python3 tools/audio_pipeline.py
   ```
4. **3D-Module in Blender 4.x generieren (optional lokal):**
   ```bash
   blender --background --python tools/blender_generate_modular_kit.py
   blender --background --python tools/blender_generate_phase3_kit.py
   blender --background --python tools/blender_generate_phase4_kit.py
   ```
5. **Automatisierte Tests ausführen:**
   ```bash
   python3 -m unittest discover -s tests -v
   ```

## Steuerung (PC & Android)

| Aktion | PC | Android |
| :--- | :--- | :--- |
| Bewegen / Reiten | `W A S D` / Pfeiltasten | Virtuelles Steuerkreuz links |
| Sprinten / Springen | `Shift` / `Leertaste` | Sprung-Button rechts |
| Kamera drehen | Rechte Maustaste ziehen | Wischen auf rechter Bildschirmhälfte |
| Interagieren (Tafel / NPC / Tor / Pult / Reittier) | `E` | Aktions-Button |
| Reisekodex (Alphabet, Wörter, Wurzeln, Bibliothek, SRS) | `C` oder `Tab` | Kodex-Button oben |
| Harakat umschalten (Voll / Teil / Aus) | `H` | Harakat-Button oben |
| RTL-Schreibtafel öffnen | `T` | Schreib-Button oben |
| Weltkarte & Schnellreise (alle 5 Regionen) | HUD-Button „Weltkarte“ | HUD-Button „Weltkarte“ |

## Dokumentation

Das vollständige Game Design Document liegt in [`docs/GDD.md`](docs/GDD.md).
