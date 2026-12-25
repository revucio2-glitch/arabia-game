import json
import unittest
from pathlib import Path

from playwright.sync_api import sync_playwright

PROJECT_ROOT = Path(__file__).resolve().parent.parent
WEB_INDEX = PROJECT_ROOT / "web_preview" / "index.html"


class TestWebEditionPlaywrightE2E(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        assert WEB_INDEX.is_file(), "web_preview/index.html fehlt."
        cls.pw = sync_playwright().start()
        cls.browser = cls.pw.chromium.launch(
            executable_path="/usr/bin/google-chrome",
            headless=True,
            args=["--no-sandbox", "--disable-gpu"],
        )

    @classmethod
    def tearDownClass(cls) -> None:
        cls.browser.close()
        cls.pw.stop()

    def _new_page(self, width: int = 1280, height: int = 800):
        context = self.browser.new_context(viewport={"width": width, "height": height})
        page = context.new_page()
        errors: list[str] = []
        page.on("pageerror", lambda err: errors.append(f"PAGEERROR: {err}"))
        page.on(
            "console",
            lambda msg: errors.append(f"CONSOLE_ERROR: {msg.text}")
            if msg.type == "error"
            else None,
        )
        def _block_external(route):
            errors.append(f"EXTERNAL_REQUEST: {route.request.url}")
            route.abort()

        page.route("https://**/*", _block_external)
        page.route("http://**/*", _block_external)
        page.goto(WEB_INDEX.as_uri(), wait_until="domcontentloaded")
        page.wait_for_timeout(200)
        return context, page, errors

    def _switch_region(self, page, region_id: str) -> None:
        page.click("#btn-open-map")
        page.locator(f"button.map-go[data-rid='{region_id}']").click()
        page.wait_for_timeout(80)

    def _trigger_local_action(self, page, label_text: str) -> None:
        page.click("#btn-open-map")
        page.locator("#map-local-objs button", has_text=label_text).first.click()
        page.wait_for_timeout(80)

    def test_full_5_region_adventure_flow_and_zero_errors(self) -> None:
        ctx, page, errors = self._new_page(1280, 800)
        try:
            # 0. 100% Vollbild-3D-Welt & alle 28 Buchstaben verteilt
            dims = page.evaluate("""() => {
                const c = document.getElementById('world-canvas');
                return { w: c.clientWidth, h: c.clientHeight, vw: window.innerWidth, vh: window.innerHeight };
            }""")
            self.assertEqual(dims["w"], dims["vw"])
            self.assertEqual(dims["h"], dims["vh"])

            region_letter_check = page.evaluate("""() => {
                const placed = Object.values(REGIONS).flatMap(r => r.letterIds || []);
                return { total: placed.length, unique: new Set(placed).size, dataLen: DATA.letters.length };
            }""")
            self.assertEqual(region_letter_check["total"], 28)
            self.assertEqual(region_letter_check["unique"], 28)
            self.assertEqual(region_letter_check["dataLen"], 28)

            # 1. Fotorealistische 3D-Szene geladen & sichtbare Welt gerendert
            page.wait_for_function(
                "() => { const img = SCENE_IMAGES[state.regionId]; return Boolean(img && img.complete && img.naturalWidth >= 1000); }",
                timeout=8000,
            )
            scene_state = page.evaluate("""() => {
                const img = SCENE_IMAGES[state.regionId];
                return {
                    w: img.naturalWidth,
                    h: img.naturalHeight,
                    clickables: state.clickableScreenItems.length
                };
            }""")
            self.assertGreaterEqual(scene_state["w"], 1000)
            self.assertGreaterEqual(scene_state["h"], 500)
            self.assertGreaterEqual(scene_state["clickables"], 3)
            shot = page.screenshot()
            self.assertGreater(len(shot), 40_000, "3D-Szene scheint leer zu sein.")

            # 2. Bewegung per Tastatur (W)
            z_before = page.evaluate("() => state.player.z")
            page.keyboard.down("KeyW")
            page.wait_for_timeout(240)
            page.keyboard.up("KeyW")
            self.assertLess(page.evaluate("() => state.player.z"), z_before - 0.3)

            # 3. Tageszyklus durchschalten bis Sternennacht
            for _ in range(3):
                page.click("#btn-daynight")
            self.assertIn("Sternennacht", page.get_attribute("#btn-daynight", "title"))

            # 4. In-Scene Buchstabe Alif + Schreibtafel + Anti-XP-Exploit
            self._trigger_local_action(page, "Alif")
            self.assertIn("Alif", page.text_content("#scene-card"))
            page.click("#m-wr")
            self.assertIn("RTL-Schreibtafel", page.text_content("#dialog-title"))
            box = page.locator("#write-canvas").bounding_box()
            assert box is not None
            page.mouse.move(box["x"] + box["width"] * 0.52, box["y"] + box["height"] * 0.16)
            page.mouse.down()
            page.mouse.move(box["x"] + box["width"] * 0.52, box["y"] + box["height"] * 0.84, steps=8)
            page.mouse.up()
            page.click("#wr-eval")
            self.assertIn("Ausgezeichnet", page.text_content("#wr-fb"))
            xp_after_write1 = page.evaluate("() => state.xp")
            page.click("#wr-eval")
            self.assertEqual(page.evaluate("() => state.xp"), xp_after_write1)
            page.keyboard.press("Escape")

            # Harakat- & Modus-Toggle im Kodex pruefen
            ar_with_harakat = page.text_content("#header-region-ar")
            page.click("#btn-open-codex")
            page.click("#btn-harakat")
            page.click("#btn-mode")
            page.keyboard.press("Escape")
            self.assertNotEqual(ar_with_harakat, page.text_content("#header-region-ar"))
            page.click("#btn-open-codex")
            page.click("#btn-harakat")  # wieder auf Voll
            page.keyboard.press("Escape")

            # 5. In-Scene Dialog Meister Karim (erst falsch, dann richtig)
            self._trigger_local_action(page, "Meister Karim")
            page.locator("#dlg-opts button", has_text="Nein, danke").click()
            self.assertIn("antwortet man", page.text_content("#scene-card"))
            page.locator("#dlg-opts button", has_text="Und mit euch sei Friede").click()
            page.locator("#dlg-opts button", has_text="Tor (bab)").click()
            page.locator("#dlg-opts button", has_text="Weiter erkunden").click()

            # 6. Alle 4 In-Scene Tor-Raetsel mit Sandstein-Medaillons loesen
            gate_solutions = [
                ("stadt", "gate_bab", ["ب", "ا", "ب"]),
                ("basar", "gate_kitab", ["ك", "ت", "ا", "ب"]),
                ("wueste", "gate_waha", ["و", "ا", "ح", "ة"]),
                ("palast", "gate_marifa", ["م", "ع", "ر", "ف", "ة"]),
            ]
            for reg_id, gate_id, letters in gate_solutions:
                self._switch_region(page, reg_id)
                self._trigger_local_action(page, "Tor:")
                for ch in letters:
                    page.locator("#g-tiles button", has_text=ch).first.click()
                page.click("#g-chk")
                self.assertTrue(page.evaluate(f"() => state.openGates.has('{gate_id}')"), f"Tor {gate_id} nicht geoeffnet.")

            # Anti-XP-Exploit fuer Tor
            xp_before_reopen = page.evaluate("() => state.xp")
            self._trigger_local_action(page, "Tor:")
            for ch in ["م", "ع", "ر", "ف", "ة"]:
                page.locator("#g-tiles button", has_text=ch).first.click()
            page.click("#g-chk")
            self.assertEqual(page.evaluate("() => state.xp"), xp_before_reopen)

            # 7. Oasental: In-Scene Kochen, Oasenhaus & Pferd reiten
            self._switch_region(page, "oase")
            self._trigger_local_action(page, "Kueche")
            page.locator("#cook-choices button", has_text="Wasser aufkochen").click()
            page.locator("#cook-choices button", has_text="Tee & Minze").click()
            page.locator("#cook-choices button", has_text="Honig/Zucker").click()
            self.assertIn("Wunderbar gekocht", page.text_content("#scene-card"))
            page.keyboard.press("Escape")

            self._trigger_local_action(page, "Oasenhaus")
            page.locator("#furn-grid button").first.click()
            self.assertGreaterEqual(page.evaluate("() => state.placedFurniture.size"), 1)
            page.keyboard.press("Escape")

            self._trigger_local_action(page, "Pferd")
            self.assertIn("🐎", page.text_content("#header-region-de"))

            # 8. Wueste: Schatztruhe
            self._switch_region(page, "wueste")
            self._trigger_local_action(page, "Schatztruhe")
            self.assertTrue(page.evaluate("() => state.openedChests.has('chest_desert_north')"))

            # 9. Palast: Grosse Bibliothek
            self._switch_region(page, "palast")
            page.click("#btn-open-map")
            page.locator("#map-local-objs").get_by_role("button", name="Bibliothek", exact=True).click()
            page.wait_for_timeout(80)
            page.click("#lib-lens")
            page.locator("#lib-choices button").first.click()
            self.assertIn("Restauriert", page.text_content("#dialog-body"))
            page.keyboard.press("Escape")

            # 10. Zitadelle: C1-Meisterpruefung
            self._switch_region(page, "zitadelle")
            self._trigger_local_action(page, "Al-Hakima")
            for _ in range(5):
                if page.locator("#dlg-opts button", has_text="Weiter erkunden").count() > 0:
                    page.locator("#dlg-opts button", has_text="Weiter erkunden").click()
                    break
                page.locator("#dlg-opts button").first.click()
            self.assertTrue(page.evaluate("() => state.solvedDialogs.has('dlg_hakima_final_exam')"))

            # 11. Training ueber das runde Buch-Icon: Verben, Hoer-Diktat, Satzbau, Kontrast, SRS
            page.click("#btn-open-codex")
            page.click("#t-verbs")
            page.click("#v-tense")
            page.locator("#verb-quiz-opts button", has_text="كَتَبْنَا").click()
            self.assertIn("Richtig!", page.text_content("#verb-fb"))
            self.assertTrue(page.evaluate("() => state.solvedVerbs.has('verb_kataba')"))
            page.keyboard.press("Escape")

            page.click("#btn-open-codex")
            page.click("#t-dict")
            self.assertEqual(page.locator("#dict-choices button").count(), 4)
            target_vid = page.evaluate("() => DATA.vocabulary[0].id")
            page.locator(f"#dict-choices button[data-vid='{target_vid}']").click()
            self.assertEqual(page.evaluate("() => state.dictationStreak"), 1)
            page.keyboard.press("Escape")

            page.click("#btn-open-codex")
            page.click("#t-sent")
            page.locator("#sent-tiles button", has_text="الكِتَابُ").click()
            page.locator("#sent-tiles button", has_text="جَمِيلٌ").click()
            page.click("#sent-chk")
            self.assertIn("Perfekt!", page.text_content("#sent-fb"))
            page.keyboard.press("Escape")

            page.click("#btn-open-codex")
            page.click("#t-contrast")
            self.assertIn("قَلْبٌ", page.text_content("#dialog-body"))
            page.keyboard.press("Escape")

            page.click("#btn-open-codex")
            page.click("#t-srs")
            page.click("#srs-rev")
            page.locator(".srs-rate", has_text="Gut").click()
            page.keyboard.press("Escape")

            # 12. Kodex Suche, XSS-Schutz, Wortwurzeln & Backup Export/Import Round-Trip
            page.click("#btn-open-codex")
            page.locator(".codex-tab", has_text="Woerter").click()
            page.fill("#vocab-search", "Laterne")
            self.assertIn("فَانُوسٌ", page.text_content("#vocab-list-wrap"))
            page.fill("#vocab-search", "<script>alert(1)</script>")
            self.assertIn("Keine Treffer", page.text_content("#vocab-list-wrap"))
            page.locator(".codex-tab", has_text="Wurzeln").click()
            self.assertIn("ك ت ب", page.text_content("#dialog-body"))
            page.locator(".codex-tab", has_text="Profil").click()
            page.click("#btn-export-save")
            exported_raw = page.evaluate("() => window.__lastExportedSave")
            exported = json.loads(exported_raw)
            self.assertEqual(exported["format"], "arabia-save-v1")
            page.keyboard.press("Escape")

            # LocalStorage Reload
            xp_before = page.evaluate("() => state.xp")
            self.assertGreater(xp_before, 550)
            page.reload(wait_until="domcontentloaded")
            page.wait_for_timeout(150)
            self.assertEqual(page.evaluate("() => state.xp"), xp_before)

            # Reset + Reject bad JSON + Real .arabia-save File Import
            page.click("#btn-open-codex")
            page.locator(".codex-tab", has_text="Profil").click()
            page.click("#btn-reset-save")
            page.click("#btn-reset-save")
            self.assertEqual(page.evaluate("() => state.xp"), 0)
            self.assertFalse(page.evaluate("() => importSaveJson('not-json').ok"))
            page.locator("#input-import-save").set_input_files(
                {"name": "backup.arabia-save", "mimeType": "application/json", "buffer": exported_raw.encode("utf-8")}
            )
            page.wait_for_timeout(150)
            self.assertEqual(page.evaluate("() => state.xp"), exported["xp"])
            page.keyboard.press("Escape")

            self.assertEqual(errors, [], f"Browser meldete Fehler: {errors}")
        finally:
            ctx.close()

    def test_mobile_portrait_fullscreen_and_virtual_joystick(self) -> None:
        ctx, page, errors = self._new_page(390, 844)
        try:
            # 0 Overflow horizontal & vertikal auf Handy
            overflow_x = page.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")
            overflow_y = page.evaluate("() => document.documentElement.scrollHeight - document.documentElement.clientHeight")
            self.assertLessEqual(overflow_x, 1, f"Horizontales Overflow auf Handy: {overflow_x}px")
            self.assertLessEqual(overflow_y, 1, f"Vertikales Overflow auf Handy: {overflow_y}px")

            # Virtueller Joystick bewegt Spieler vorwaerts
            z_before = page.evaluate("() => state.player.z")
            jbox = page.locator("#joystick-zone").bounding_box()
            assert jbox is not None
            cx, cy = jbox["x"] + jbox["width"] / 2, jbox["y"] + jbox["height"] / 2
            page.mouse.move(cx, cy)
            page.mouse.down()
            page.mouse.move(cx, cy - 36, steps=4)
            page.wait_for_timeout(240)
            page.mouse.up()
            self.assertLess(page.evaluate("() => state.player.z"), z_before - 0.3, "Virtueller Joystick bewegt Spieler nicht.")

            # Alle HUD-Buttons + Minimap muessen vollstaendig im 390px-Viewport liegen
            for sel in ("#minimap-wrap", "#btn-ambient", "#btn-action-orb"):
                b = page.locator(sel).bounding_box()
                assert b is not None
                self.assertLessEqual(b["x"] + b["width"], 390.5, f"{sel} ragt rechts aus dem Handy-Viewport!")

            # Goldener Aktions-Orb oeffnet Aufgabe direkt in der Szene
            page.click("#btn-action-orb")
            self.assertFalse(page.locator("#scene-task-layer").evaluate("el => el.classList.contains('hidden')"))
            self.assertEqual(errors, [], f"Mobile Browser-Fehler: {errors}")
        finally:
            ctx.close()

    def test_v15_harbor_observatory_hotspots_and_minigames(self) -> None:
        ctx, page, errors = self._new_page(1280, 720)
        try:
            # 1. Weltkarte zeigt alle 18 Regionen mit echten Thumbnails & CEFR-Filtern
            page.click("#btn-open-map")
            self.assertEqual(page.locator("#dialog-body .map-card").count(), 18)
            page.locator(".map-flt[data-grp='C1']").click()
            self.assertEqual(page.locator("#dialog-body .map-card").count(), 4)
            page.locator(".map-flt[data-grp='ALL']").click()
            self.assertEqual(page.locator("#dialog-body .map-card").count(), 18)
            page.keyboard.press("Escape")

            # 2. In-Scene Wortschatz-Hotspot entdecken (+15 XP)
            self._trigger_local_action(page, "✦ Laterne")
            self.assertIn("فَانُوسٌ", page.text_content("#scene-card"))
            self.assertTrue(page.evaluate("() => state.foundHotspots.has('hs_stadt_fanus')"))
            page.click("#hs-ok")

            # 3. Basar-Feilschen Minispiel komplett spielen
            self._switch_region(page, "basar")
            self._trigger_local_action(page, "Basar-Feilschen")
            page.locator("#bg-opts button", has_text="Rabatt").click()
            page.locator("#bg-opts button", has_text="fairer Preis").click()
            self.assertTrue(page.evaluate("() => state.solvedMinigames.has('bargain')"))
            page.click("#bg-done")

            # 4. Hafen der Seefahrer: Szene, Kapitaen Tariq, Kompass-Navigation & Tor بَحْر
            self._switch_region(page, "hafen")
            page.wait_for_function("() => getSceneImage('hafen').complete && getSceneImage('hafen').naturalWidth >= 1000", timeout=8000)
            self._trigger_local_action(page, "Kapitaen Tariq")
            page.locator("#dlg-opts button", has_text="Anker").click()
            page.locator("#dlg-opts button", has_text="Weiter erkunden").click()
            self.assertTrue(page.evaluate("() => state.solvedDialogs.has('dlg_tariq_harbor')"))

            self._trigger_local_action(page, "Kompass-Stele")
            for direction in ("N", "E", "W"):
                page.locator(f".compass-btn[data-dir='{direction}']").click()
            self.assertTrue(page.evaluate("() => state.solvedMinigames.has('compass')"))
            page.click("#cp-done")

            self._trigger_local_action(page, "Tor:")
            for ch in ("ب", "ح", "ر"):
                page.locator("#g-tiles button", has_text=ch).first.click()
            page.click("#g-chk")
            self.assertTrue(page.evaluate("() => state.openGates.has('gate_bahr')"))

            # 5. Sternen-Observatorium: Szene, Sternenmeister Jabir, Astrolabium & Tor نَجْم
            self._switch_region(page, "observatorium")
            page.wait_for_function("() => getSceneImage('observatorium').complete && getSceneImage('observatorium').naturalWidth >= 1000", timeout=8000)
            self._trigger_local_action(page, "Sternenmeister Jabir")
            page.locator("#dlg-opts button", has_text="Al-Jabr").click()
            page.locator("#dlg-opts button", has_text="Weiter erkunden").click()
            self.assertTrue(page.evaluate("() => state.solvedDialogs.has('dlg_jabir_astrolabe')"))

            self._trigger_local_action(page, "Astrolabium")
            for ans in ("هِلَالٌ", "قُطْبٌ", "غُرُوبٌ"):
                page.locator("#as-opts button", has_text=ans).click()
            self.assertTrue(page.evaluate("() => state.solvedMinigames.has('astrolabe')"))
            page.click("#as-done")

            self._trigger_local_action(page, "Tor:")
            for ch in ("ن", "ج", "م"):
                page.locator("#g-tiles button", has_text=ch).first.click()
            page.click("#g-chk")
            self.assertTrue(page.evaluate("() => state.openGates.has('gate_najm')"))

            # 6. Alle 10 neuen v1.6.0-Regionen per On-Demand-Loader verifizieren + Himmelsbruecke spielen
            for rid in ("karawanserei", "apotheke", "garten", "bergdorf", "insel", "salzsee", "schmiede", "universitaet", "schlucht", "himmelsbruecke"):
                page.evaluate(f"() => switchRegion('{rid}')")
                page.wait_for_function(
                    f"() => {{ const im = getSceneImage('{rid}'); return Boolean(im && im.complete && im.naturalWidth >= 1000); }}",
                    timeout=8000,
                )
            self._trigger_local_action(page, "Grosschronist Sulayman")
            page.locator("#dlg-opts button", has_text="Bruecke").click()
            page.locator("#dlg-opts button", has_text="Weiter erkunden").click()
            self.assertTrue(page.evaluate("() => state.solvedDialogs.has('dlg_sulayman_skybridge')"))

            self._trigger_local_action(page, "Tor:")
            for ch in ("س", "ل", "ا", "م"):
                page.locator("#g-tiles button", has_text=ch).first.click()
            page.click("#g-chk")
            self.assertTrue(page.evaluate("() => state.openGates.has('gate_salam')"))

            # 7. Begleiter-Falke Shahin, Tages-Quests & Aussprache-Trainer
            page.click("#btn-falcon")
            self.assertIn("Shahin", page.text_content("#scene-card"))
            page.click("#fl-speak")
            page.click("#pr-done")
            page.click("#pr-next")
            page.click("#pr-done")
            self.assertTrue(page.evaluate("() => state.dailyClaimed.has('dq_speak')"))
            page.keyboard.press("Escape")

            page.click("#btn-streak")
            self.assertIn("Lern-Streak", page.text_content("#dialog-body"))
            page.keyboard.press("Escape")

            # 8. Hijaz-Oud Ambient Audio Toggle ohne Fehler
            page.click("#btn-ambient")
            self.assertTrue(page.evaluate("() => state.ambientOn"))
            page.click("#btn-ambient")
            self.assertFalse(page.evaluate("() => state.ambientOn"))

            self.assertEqual(errors, [], f"v1.6.0 Browser-Fehler: {errors}")
        finally:
            ctx.close()

    def test_v161_regression_offline_leselupe_xp_reset_and_undo(self) -> None:
        ctx, page, errors = self._new_page(1280, 800)
        try:
            # 1. Bibliothek Leselupe schaltet auch im Entdecker-Modus wirklich zwischen An/Aus um
            page.click("#btn-open-codex")
            page.click("#t-lib")
            self.assertIn("An", page.text_content("#lib-lens"))
            txt_vocal = page.locator("#dialog-body .card-box p.ar-text").text_content()
            page.click("#lib-lens")
            self.assertIn("Aus", page.text_content("#lib-lens"))
            txt_unvocal = page.locator("#dialog-body .card-box p.ar-text").text_content()
            self.assertNotEqual(txt_vocal, txt_unvocal, "Leselupe hat Harakat nicht umgeschaltet!")
            page.keyboard.press("Escape")

            # 2. Dialog-Replay darf KEINE unendlichen XP farmen
            self._trigger_local_action(page, "Meister Karim")
            page.locator("#dlg-opts button", has_text="Und mit euch sei Friede").click()
            page.locator("#dlg-opts button", has_text="Tor (bab)").click()
            page.locator("#dlg-opts button", has_text="Weiter erkunden").click()
            xp_after_first = page.evaluate("() => state.xp")
            self._trigger_local_action(page, "Meister Karim")
            page.locator("#dlg-opts button", has_text="Und mit euch sei Friede").click()
            page.locator("#dlg-opts button", has_text="Tor (bab)").click()
            page.locator("#dlg-opts button", has_text="Weiter erkunden").click()
            self.assertEqual(page.evaluate("() => state.xp"), xp_after_first, "Dialog-Replay vergab erneut XP!")

            # 3. Tor-Raetsel Rueckgaengig (⌫) + Max-Laenge + keine ueberfluessigen doppelten Medaillons
            self._trigger_local_action(page, "Tor:")
            page.locator("#g-tiles button", has_text="ب").first.click()
            page.locator("#g-tiles button", has_text="ت").first.click()
            self.assertEqual(page.evaluate("() => state.activeGateWord.join('')"), "بت")
            page.click("#g-back")
            self.assertEqual(page.evaluate("() => state.activeGateWord.join('')"), "ب")
            page.locator("#g-tiles button", has_text="ا").first.click()
            page.locator("#g-tiles button", has_text="ب").first.click()
            page.click("#g-chk")
            self.assertTrue(page.evaluate("() => state.openGates.has('gate_bab')"))

            # 4. Satzbau Rueckgaengig (⌫) & genutzte Kacheln werden deaktiviert
            page.click("#btn-open-codex")
            page.click("#t-sent")
            page.locator("#sent-tiles button", has_text="الكِتَابُ").click()
            self.assertTrue(page.locator("#sent-tiles button", has_text="الكِتَابُ").is_disabled())
            page.click("#sent-back")
            self.assertFalse(page.locator("#sent-tiles button", has_text="الكِتَابُ").is_disabled())
            page.keyboard.press("Escape")

            # 5. Kalender-Streak Logik (gestern -> +1, vor 5 Tagen -> 1, heute -> unveraendert)
            streak_tests = page.evaluate("""() => {
                const mkDate = (delta) => {
                    const d = new Date(Date.now() + delta * 86400000);
                    return d.toISOString().slice(0, 10);
                };
                const base = { format: 'arabia-save-v1', xp: 100, coins: 50, streakDays: 4, dailyProgress: {discover:1, dialogue:0, speak:0} };
                applySaveObject({ ...base, dailyDate: mkDate(-1) });
                const afterYest = state.streakDays;
                applySaveObject({ ...base, dailyDate: mkDate(-5) });
                const afterOld = state.streakDays;
                applySaveObject({ ...base, dailyDate: TODAY_ISO });
                const afterSame = state.streakDays;
                return { afterYest, afterOld, afterSame };
            }""")
            self.assertEqual(streak_tests["afterYest"], 5)
            self.assertEqual(streak_tests["afterOld"], 1)
            self.assertEqual(streak_tests["afterSame"], 4)

            # 6. Vollstaendiges Zuruecksetzen (inkl. Streak, DailyProgress, Modus & Harakat)
            page.evaluate("() => { state.streakDays = 7; state.dailyProgress.discover = 2; state.mode = 'scholar'; state.harakat = 'off'; }")
            page.click("#btn-open-codex")
            page.locator(".codex-tab", has_text="Profil").click()
            page.click("#btn-reset-save")
            page.click("#btn-reset-save")
            reset_state = page.evaluate("() => ({ xp: state.xp, streak: state.streakDays, dp: state.dailyProgress, mode: state.mode, harakat: state.harakat })")
            self.assertEqual(reset_state["xp"], 0)
            self.assertEqual(reset_state["streak"], 1)
            self.assertEqual(reset_state["dp"]["discover"], 0)
            self.assertEqual(reset_state["mode"], "explorer")
            self.assertEqual(reset_state["harakat"], "full")
            page.keyboard.press("Escape")

            self.assertEqual(errors, [], f"v1.6.1 Regression-Fehler (inkl. Offline-Pruefung): {errors}")
        finally:
            ctx.close()


if __name__ == "__main__":
    unittest.main()
