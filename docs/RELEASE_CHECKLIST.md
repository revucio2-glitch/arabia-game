# Release-Checkliste: ARABIA – Die verlorene Sprache (PC & Android, 100 % Offline)

Diese Checkliste fuehrt dich lokal auf deinem Entwicklungs-PC (z. B. RTX 3060 / 16 GB RAM, ohne Cloud-Abhaengigkeiten) zum fertigen PC- und Android-Build.

## 1. Vor dem Export (automatisiert)
Fuehre im Projektordner aus:
```bash
python3 tools/package_release.py
```
Damit werden automatisch:
1. `data/arabia_content.db` (SQLite) und `data/generated/content_bundle.json` neu gebaut.
2. Alle 9 Feedback-SFX (`assets/audio/sfx/*.wav`) und das Sprecher-Aufnahmeskript (`data/generated/recording_script_ar.csv`) aktualisiert.
3. Das sprachwissenschaftliche QA-Audit (`docs/QA_AUDIT_REPORT.md`) geprueft.
4. Alle automatisierten Unit-Tests ausgefuehrt.

## 2. Optional: Hochwertige 3D-Assets & Muttersprachler-Vertonung einbinden
- **Arabische OFL-Schriftart:** Lade *Noto Naskh Arabic* oder *Scheherazade New* (kostenlos, SIL OFL) und lege die `.ttf`-Datei in `assets/fonts/` ab. `AccessibilityManager` laedt sie beim Spielstart automatisch.
- **Blender-3D-Baukasten generieren:**
  ```bash
  blender --background --python tools/blender_generate_modular_kit.py
  blender --background --python tools/blender_generate_phase3_kit.py
  blender --background --python tools/blender_generate_phase4_kit.py
  ```
- **Muttersprachler-Audio nach Opus konvertieren (28 kbps Mono + 0,78x langsam):**
  ```bash
  python3 tools/audio_pipeline.py --convert-raw /pfad/zu/wav_aufnahmen
  ```

## 3. Export fuer PC (Windows / Linux)
1. Projekt `project.godot` in **Godot 4.3+** oeffnen.
2. `Projekt -> Exportieren...` waehlen -> Preset **Windows Desktop** oder **Linux**.
3. Export starten -> fertiges Offline-Paket in `builds/windows/` bzw. `builds/linux/`.

## 4. Export fuer Android (100 % Offline-APK / AAB)
1. In Godot unter `Editor -> Editor-Einstellungen -> Export -> Android` das lokale Android SDK & OpenJDK 17 eintragen.
2. Lokalen Release-Keystore einmalig erzeugen (bleibt privat auf deinem PC, nicht in Git committen!):
   ```bash
   keytool -genkey -v -keystore arabia-release.keystore -alias arabia -keyalg RSA -keysize 2048 -validity 10000
   ```
3. Preset **Android** in `export_presets.cfg` nutzen (`permissions/internet=false` ist bereits gesetzt, Architektur `arm64-v8a`, Mobile Renderer aktiv).
4. Auf einem echten Android-Geraet testen:
   - Fluessige Framerate (>= 30 FPS) mit `3D-Qualitaet: mobile_low` im Reisekodex -> *Profil & Optionen*.
   - Touch-Steuerung, RTL-Schreibtafel mit Finger, Schriftgroesse 120%/140%, Flugmodus aktiv (100 % Offline-Verifikation).
