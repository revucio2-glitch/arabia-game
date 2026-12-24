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
        # Deterministic offline stub for external Tailwind runtime (no ERR_FAILED noise)
        page.route(
            "https://**/*",
            lambda route: route.fulfill(status=200, content_type="application/javascript", body=""),
        )
        page.goto(WEB_INDEX.as_uri(), wait_until="domcontentloaded")
        page.wait_for_timeout(200)
        return context, page, errors

    def test_full_5_region_gameplay_flow_and_zero_errors(self) -> None:
        ctx, page, errors = self._new_page(1280, 800)
        try:
            # 0. Standalone Offline CSS-Theme-Fallback & alle 28 Buchstaben in Regionen verteilt
            bg_var = page.evaluate("() => getComputedStyle(document.documentElement).getPropertyValue('--background').trim()")
            self.assertTrue(bg_var.startswith("#"), f"Offline Theme-Fallback fehlt: '{bg_var}'")

            region_letter_check = page.evaluate("""() => {
                const placed = Object.values(REGIONS).flatMap(r => r.letterIds || []);
                const unique = new Set(placed);
                return { total: placed.length, unique: unique.size, dataLen: DATA.letters.length };
            }""")
            self.assertEqual(region_letter_check["total"], 28)
            self.assertEqual(region_letter_check["unique"], 28)
            self.assertEqual(region_letter_check["dataLen"], 28)

            # 1. Canvas rendert sichtbare 3D-Pixel
            non_zero = page.evaluate("""() => {
                const c = document.getElementById('world-canvas');
                const d = c.getContext('2d').getImageData(0, 0, Math.min(c.width, 64), Math.min(c.height, 64)).data;
                let sum = 0;
                for (let i = 0; i < d.length; i += 4) sum += d[i] + d[i+1] + d[i+2];
                return sum;
            }""")
            self.assertGreater(non_zero, 1000, "3D-Canvas scheint leer zu sein.")

            # 2. Bewegung per Tastatur (W) aendert Spielerposition
            z_before = page.evaluate("() => state.player.z")
            page.keyboard.down("KeyW")
            page.wait_for_timeout(260)
            page.keyboard.up("KeyW")
            z_after = page.evaluate("() => state.player.z")
            self.assertLess(z_after, z_before - 0.3, "Spieler hat sich mit KeyW nicht vorwaerts bewegt.")

            # 3. Tageszyklus durchschalten bis Sternennacht
            for _ in range(3):
                page.click("#btn-daynight")
            self.assertIn("Sternennacht", page.text_content("#btn-daynight"))

            # 4. Buchstabe Alif entdecken + Entdecker/Gelehrter Modus + Schreibtafel + Anti-XP-Exploit
            page.locator("#aside-actions button", has_text="Alif").click()
            self.assertIn("Merktipp:", page.text_content("#dialog-body"))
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
            # Nochmal pruefen darf KEINE doppelten XP vergeben (Bug #16 Regressionstest)
            page.click("#wr-eval")
            self.assertEqual(page.evaluate("() => state.xp"), xp_after_write1)
            page.keyboard.press("Escape")

            # Gelehrten-Modus pruefen
            page.click("#btn-mode")
            self.assertIn("Gelehrter", page.text_content("#btn-mode"))
            page.locator("#aside-actions button", has_text="Alif").click()
            self.assertIn("Grammatik:", page.text_content("#dialog-body"))
            page.keyboard.press("Escape")

            # Harakat-Toggle pruefen (entfernt Diakritika aus dem Header)
            ar_with_harakat = page.text_content("#header-region-ar")
            page.click("#btn-harakat")
            ar_no_harakat = page.text_content("#header-region-ar")
            self.assertNotEqual(ar_with_harakat, ar_no_harakat)
            page.click("#btn-harakat")  # wieder auf Voll

            # 5. Dialog Meister Karim: erst falsche Antwort, dann richtig
            page.locator("#aside-actions button", has_text="Meister Karim").click()
            page.locator("#dlg-opts button", has_text="Nein, danke").click()
            self.assertIn("Hinweis:", page.text_content("#dialog-body"))
            page.locator("#dlg-opts button", has_text="Und mit euch sei Friede").click()
            page.locator("#dlg-opts button", has_text="Tor (bab)").click()
            page.locator("#dlg-opts button", has_text="Gespraech abschliessen").click()

            # 6. Alle 4 Sprachraetsel-Tore loesen (gate_bab, gate_kitab, gate_waha, gate_marifa)
            gate_solutions = [
                ("stadt", "gate_bab", ["ب", "ا", "ب"]),
                ("basar", "gate_kitab", ["ك", "ت", "ا", "ب"]),
                ("wueste", "gate_waha", ["و", "ا", "ح", "ة"]),
                ("palast", "gate_marifa", ["م", "ع", "ر", "ف", "ة"]),
            ]
            for reg_id, gate_id, letters in gate_solutions:
                page.click(f"button[data-region='{reg_id}']")
                page.locator("#aside-actions button", has_text="Sprachraetsel-Tor").click()
                for ch in letters:
                    page.locator("#g-tiles button", has_text=ch).first.click()
                page.click("#g-chk")
                self.assertTrue(page.evaluate(f"() => state.openGates.has('{gate_id}')"), f"Tor {gate_id} nicht geoeffnet.")

            # Anti-XP-Exploit fuer bereits geoeffnetes Tor pruefen
            xp_before_reopen = page.evaluate("() => state.xp")
            page.locator("#aside-actions button", has_text="Sprachraetsel-Tor").click()
            for ch in ["م", "ع", "ر", "ف", "ة"]:
                page.locator("#g-tiles button", has_text=ch).first.click()
            page.click("#g-chk")
            self.assertEqual(page.evaluate("() => state.xp"), xp_before_reopen)

            # 7. Oasental: Kochen (Minztee), Haus-Moebel kaufen, Pferd reiten
            page.click("button[data-region='oase']")
            page.locator("#aside-actions button", has_text="Arabisch kochen").click()
            page.locator("#cook-choices button", has_text="Wasser aufkochen").click()
            page.locator("#cook-choices button", has_text="Tee & Minze").click()
            page.locator("#cook-choices button", has_text="Honig/Zucker").click()
            self.assertIn("Wunderbar gekocht", page.text_content("#dialog-body"))
            page.keyboard.press("Escape")

            page.locator("#aside-actions button", has_text="Oasenhaus einrichten").click()
            page.locator("#furn-grid button", has_text="Muenzen").first.click()
            self.assertGreaterEqual(page.evaluate("() => state.placedFurniture.size"), 1)
            page.keyboard.press("Escape")

            page.locator("#aside-actions button", has_text="Pferd reiten").click()
            self.assertIn("Pferd", page.text_content("#compass-readout"))

            # 8. Wueste: Schatztruhe oeffnen
            page.click("button[data-region='wueste']")
            page.locator("#aside-actions button", has_text="Schatztruhe").click()
            self.assertTrue(page.evaluate("() => state.openedChests.has('chest_desert_north')"))

            # 9. Palast: Grosse Bibliothek + Harakat-Leselupe + Manuskript restaurieren
            page.click("button[data-region='palast']")
            page.locator("#aside-actions button", has_text="Manuskripte restaurieren").click()
            page.click("#lib-lens")
            page.locator("#lib-choices button").first.click()
            self.assertIn("Restauriert", page.text_content("#dialog-body"))
            page.keyboard.press("Escape")

            # 10. Zitadelle (Region 5): C1-Meisterpruefung + Satzbau-Trainer
            page.click("button[data-region='zitadelle']")
            page.locator("#aside-actions button", has_text="Al-Hakima").click()
            # C1-Dialog vollstaendig durchgehen (erste richtige Optionen waehlen)
            for _ in range(5):
                if page.locator("#dlg-opts button", has_text="Gespraech abschliessen").count() > 0:
                    page.locator("#dlg-opts button", has_text="Gespraech abschliessen").click()
                    break
                # Korrekte Option im aktuellen Knoten finden und klicken
                page.locator("#dlg-opts button").first.click()
            self.assertTrue(page.evaluate("() => state.solvedDialogs.has('dlg_hakima_final_exam')"))

            # Satzbau-Trainer (A1 Nominalsatz loesen)
            page.click("#btn-quick-sentences")
            page.locator("#sent-tiles button", has_text="الكِتَابُ").click()
            page.locator("#sent-tiles button", has_text="جَمِيلٌ").click()
            page.click("#sent-chk")
            self.assertIn("Perfekt!", page.text_content("#sent-fb"))
            self.assertTrue(page.evaluate("() => state.solvedSentences.has('sent_a1_book')"))
            page.keyboard.press("Escape")

            # 11. Verbkonjugation (تَصْرِيف) & Hoer-Diktat (الإِمْلَاءُ)
            page.click("#btn-quick-verbs")
            self.assertIn("Stamm I", page.text_content("#dialog-body"))
            page.click("#v-tense")
            self.assertIn("Vergangenheit", page.text_content("#v-tense"))
            # Richtige Form fuer نَحْنُ im Past von كَتَبَ = كَتَبْنَا klicken
            page.locator("#verb-quiz-opts button", has_text="كَتَبْنَا").click()
            self.assertIn("Richtig!", page.text_content("#verb-fb"))
            self.assertTrue(page.evaluate("() => state.solvedVerbs.has('verb_kataba')"))
            page.keyboard.press("Escape")

            page.click("#btn-quick-dictation")
            self.assertEqual(page.locator("#dict-choices button").count(), 4)
            page.click("#dict-hint")
            self.assertIn("Lautschrift:", page.text_content("#dialog-body"))
            target_vid = page.evaluate("() => DATA.vocabulary[0].id")
            page.locator(f"#dict-choices button[data-vid='{target_vid}']").click()
            self.assertIn("Richtig!", page.text_content("#dict-fb"))
            self.assertEqual(page.evaluate("() => state.dictationStreak"), 1)
            page.keyboard.press("Escape")

            # 12. Reisekodex (C1 Filter, Live-Suche + XSS-Schutz, Wortwurzeln, Backup Export), Kontrast & SRS
            page.click("#btn-open-codex")
            page.locator(".codex-tab", has_text="Wortschatz").click()
            page.fill("#vocab-search", "Laterne")
            self.assertIn("فَانُوسٌ", page.text_content("#vocab-list-wrap"))
            page.fill("#vocab-search", "<script>alert(1)</script>")
            self.assertIn("Keine Treffer", page.text_content("#vocab-list-wrap"))
            page.fill("#vocab-search", "")
            page.locator(".cefr-btn", has_text="C1").click()
            self.assertIn("Meisterurkunde", page.text_content("#dialog-body"))
            page.locator(".codex-tab", has_text="Wortwurzeln").click()
            self.assertIn("ك ت ب", page.text_content("#dialog-body"))
            page.locator(".codex-tab", has_text="Erfolge").click()
            page.click("#btn-export-save")
            exported_raw = page.evaluate("() => window.__lastExportedSave")
            exported = json.loads(exported_raw)
            self.assertEqual(exported["format"], "arabia-save-v1")
            self.assertIn("gate_marifa", exported["openGates"])
            self.assertIn("sent_a1_book", exported["solvedSentences"])
            self.assertIn("verb_kataba", exported["solvedVerbs"])
            page.keyboard.press("Escape")

            page.click("#btn-quick-contrast")
            self.assertIn("قَلْبٌ", page.text_content("#dialog-body"))
            page.keyboard.press("Escape")

            page.click("#btn-quick-srs")
            page.click("#srs-rev")
            page.locator(".srs-rate", has_text="Gut").click()
            page.keyboard.press("Escape")

            # 13. LocalStorage-Persistenz ueber Reload verifizieren
            xp_before = page.evaluate("() => state.xp")
            self.assertGreater(xp_before, 550)
            page.reload(wait_until="domcontentloaded")
            page.wait_for_timeout(150)
            xp_after = page.evaluate("() => state.xp")
            self.assertEqual(xp_before, xp_after, "LocalStorage-Speicherstand wurde nach Reload nicht wiederhergestellt.")

            # 14. 2-Klick-Reset + fehlerhafte Backups ablehnen + echter .arabia-save Datei-Import
            page.click("#btn-open-codex")
            page.locator(".codex-tab", has_text="Erfolge").click()
            page.click("#btn-reset-save")  # Erster Klick: Bestaetigung anfordern
            self.assertEqual(page.evaluate("() => state.xp"), xp_before)
            page.click("#btn-reset-save")  # Zweiter Klick: loeschen
            self.assertEqual(page.evaluate("() => state.xp"), 0)

            self.assertFalse(page.evaluate("() => importSaveJson('not-json').ok"))
            self.assertFalse(page.evaluate("() => importSaveJson('{\"format\":\"wrong\"}').ok"))
            page.locator("#input-import-save").set_input_files(
                {
                    "name": "test_backup.arabia-save",
                    "mimeType": "application/json",
                    "buffer": exported_raw.encode("utf-8"),
                }
            )
            page.wait_for_timeout(150)
            self.assertEqual(page.evaluate("() => state.xp"), exported["xp"])
            self.assertTrue(page.evaluate("() => state.solvedVerbs.has('verb_kataba')"))
            page.keyboard.press("Escape")

            self.assertEqual(errors, [], f"Browser meldete Fehler: {errors}")
        finally:
            ctx.close()

    def test_mobile_viewport_layout_no_horizontal_overflow(self) -> None:
        ctx, page, errors = self._new_page(375, 812)
        try:
            overflow = page.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")
            self.assertLessEqual(overflow, 2, f"Horizontales Overflow auf Mobile (375px): {overflow}px")
            self.assertEqual(errors, [], f"Mobile Browser-Fehler: {errors}")
        finally:
            ctx.close()


if __name__ == "__main__":
    unittest.main()
