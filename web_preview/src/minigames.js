// ARABIA v1.8.0 – In-Scene Minigames, Dialogues, Gates & Hotspots
    const DAILY_GOALS = [
      { id: "dq_discover", key: "discover", target: 2, xp: 45, coins: 20, ar: "اِكْتَشِفْ شَيْئَيْنِ", de: "Entdecke 2 Buchstaben oder Welt-Hotspots (✦)" },
      { id: "dq_dialogue", key: "dialogue", target: 1, xp: 50, coins: 25, ar: "تَحَدَّثْ بِالعَرَبِيَّةِ", de: "Fuehre 1 arabischen NPC-Dialog zu Ende" },
      { id: "dq_speak", key: "speak", target: 2, xp: 55, coins: 25, ar: "تَدَرَّبْ عَلَى النُّطْقِ", de: "Uebe 2 Woerter im Aussprache-Trainer" }
    ];

    function recordDaily(key, amt = 1) {
      if (state.dailyDate !== TODAY_ISO) {
        state.dailyDate = TODAY_ISO;
        state.dailyProgress = { discover: 0, dialogue: 0, speak: 0 };
        state.dailyClaimed.clear();
      }
      state.dailyProgress[key] = (state.dailyProgress[key] || 0) + amt;
      for (const g of DAILY_GOALS) {
        if (g.key === key && !state.dailyClaimed.has(g.id) && state.dailyProgress[key] >= g.target) {
          state.dailyClaimed.add(g.id);
          state.xp += g.xp; state.coins += g.coins;
          playChime([523.25, 659.25, 783.99, 1046.5]);
          showToast(`🔥 Tages-Quest erfuellt! +${g.xp} XP, +${g.coins} 🪙`);
        }
      }
      persistSave(); updateUI();
    }

    function openSceneFalcon() {
      const reg = REGIONS[state.regionId];
      const objs = getRegionObjects();
      const wp = getWaypointTarget(objs);
      const wf = DATA.word_families[Math.abs(state.regionId.length * 7 + state.discovered.size) % DATA.word_families.length];
      const wfWords = (wf?.vocab_ids || []).slice(0, 3).map((id) => VOCAB_BY_ID[id]).filter(Boolean);
      playChime([783.99, 987.77]);
      openSceneTask("falcon", `
        <div class="row-between">
          <div style="font-weight:700;font-size:14px;color:#f6d482">🦅 Begleiter-Falke Shahin · <span class="ar-text" lang="ar" dir="rtl">${fmtAr("صَقْرٌ")}</span></div>
          <button id="sc-close" type="button" class="ghost-btn" style="font-size:12px">✕</button>
        </div>
        <div style="padding:10px 12px;border-radius:12px;background:rgba(255,248,230,0.06);border:1px solid rgba(229,190,109,0.24)">
          <div style="font-size:11px;color:#7de8a8;font-weight:700">NAECHSTES ZIEL IN ${reg.name_de.toUpperCase()}</div>
          <div style="font-size:13px;color:#fff8e4;margin-top:3px">
            ${wp ? `Schau zu <strong>${wp.de}</strong> (<span class="ar-text" lang="ar" dir="rtl">${fmtAr(wp.ar || "")}</span>) oder tippe funkelnde <strong>✦</strong>-Hotspots direkt in der Szene an!` : "Du hast alle Hauptziele dieser Region gemeistert – oeffne die Weltkarte fuer 18 Welten!"}
          </div>
        </div>
        ${wf ? `
          <div style="padding:9px 12px;border-radius:12px;background:rgba(229,190,109,0.10);border:1px solid rgba(229,190,109,0.28);font-size:12px">
            <div style="color:#f3cf7a;font-weight:700">Wurzel-Geheimnis (<span class="ar-text" lang="ar" dir="rtl">${wf.root_ar}</span>):</div>
            <div style="color:#e8dfca;margin-top:3px">${wfWords.map((v) => `<span class="ar-text" style="font-size:15px;color:#fff6dc" lang="ar" dir="rtl">${fmtAr(v.arabic_vocalized)}</span> (${v.german})`).join(" · ")}</div>
          </div>` : ""}
        <div class="row-between">
          <button id="fl-daily" type="button" class="ghost-btn" style="font-size:12px">🔥 Tages-Quests</button>
          <button id="fl-speak" type="button" class="ghost-btn" style="font-size:12px">🎙️ Aussprache</button>
          ${wp ? `<button id="fl-go" type="button" class="gold-btn" style="font-size:12px;flex:1">✨ Lichtband & Ziel</button>` : `<button id="fl-map" type="button" class="gold-btn" style="font-size:12px;flex:1">18 Welten</button>`}
        </div>
      `);
      document.getElementById("sc-close").addEventListener("click", closeSceneTask);
      document.getElementById("fl-daily").addEventListener("click", openDailyModal);
      document.getElementById("fl-speak").addEventListener("click", () => openPronunciationModal(0, ""));
      document.getElementById("fl-go")?.addEventListener("click", () => {
        closeSceneTask();
        focusAnchor(wp.nx, 1.15);
        triggerFalconGuide(wp.nx, wp.ny);
        showToast(`🦅 Shahin weist den Weg zu ${wp.de}!`);
      });
      document.getElementById("fl-map")?.addEventListener("click", () => openWorldMapModal("ALL"));
    }

    function openDailyModal() {
      dialogTitle.textContent = `Taegliche Quests · 🔥 Streak: Tag ${state.streakDays}`;
      const doneCount = DAILY_GOALS.filter((g) => state.dailyClaimed.has(g.id)).length;
      dialogBody.innerHTML = `
        <div class="fb-pill">
          <strong>سِلْسِلَةُ الأَيَّامِ (Lern-Streak): Tag ${state.streakDays}</strong> · ${doneCount}/${DAILY_GOALS.length} heutige Missionen abgeschlossen (100 % offline gespeichert).
        </div>
        <div class="stack-sm">
          ${DAILY_GOALS.map((g) => {
            const cur = Math.min(g.target, state.dailyProgress[g.key] || 0);
            const ok = state.dailyClaimed.has(g.id) || cur >= g.target;
            const pct = Math.round((cur / g.target) * 100);
            return `
              <div style="padding:11px 13px;border-radius:14px;background:rgba(255,248,230,0.06);border:1px solid ${ok ? "#5ce08d" : "rgba(229,190,109,0.3)"}">
                <div class="row-between">
                  <div>
                    <div class="ar-text" style="font-size:17px;font-weight:700;color:#f6d482" lang="ar" dir="rtl">${fmtAr(g.ar)}</div>
                    <div style="font-size:13px;font-weight:600">${g.de}</div>
                  </div>
                  <div style="text-align:right;font-size:11px;color:${ok ? "#7de8a8" : "#f3cf7a"};font-weight:700">
                    ${ok ? "✓ Erledigt" : `${cur}/${g.target}`}<br/>+${g.xp} XP · +${g.coins} 🪙
                  </div>
                </div>
                <div class="prog-bar" style="margin-top:6px"><div class="prog-fill" style="width:${pct}%"></div></div>
              </div>`;
          }).join("")}
        </div>
        <div class="row-between" style="padding-top:6px">
          <button id="dq-go-speak" type="button" class="gold-btn" style="font-size:12px;flex:1">🎙️ Aussprache-Trainer starten</button>
        </div>`;
      document.getElementById("dq-go-speak").addEventListener("click", () => openPronunciationModal(0, ""));
      openDialogSafe();
    }

    const PRONOUNCE_ITEMS = [
      { id: "pr_salam", ar: "السَّلَامُ عَلَيْكُمْ", tr: "as-salāmu ʿalaykum", de: "Friede sei mit euch", tip: "Sprich das ع (Ayn) tief und weich aus dem Rachen." },
      { id: "pr_shukran", ar: "شُكْرًا جَزِيلًا", tr: "šukran ǧazīlan", de: "Vielen herzlichen Dank", tip: "Kurzes u in شُكْرًا, langes i in جَزِيلًا." },
      { id: "pr_qalb", ar: "قَلْبٌ وَكَلْبٌ", tr: "qalbun wa-kalbun", de: "Herz (q) und Hund (k)", tip: "ق (Qaf) kommt tief hinten am Gaumen, ك (Kaf) vorne wie deutsch k." },
      { id: "pr_saqr", ar: "صَقْرٌ ذَهَبِيٌّ", tr: "ṣaqrun ḏahabiyyun", de: "Goldener Falke", tip: "ص (Sad) ist ein volles, dunkles s; ذ (Dhal) weich wie englisches 'this'." },
      { id: "pr_marhaba", ar: "مَرْحَبًا بِكَ فِي السُّوقِ", tr: "marḥaban bika fī s-sūq", de: "Willkommen auf dem Basar", tip: "ح (Ha) ist ein klarer, kraeftiger Hauch ohne Kratzen." },
      { id: "pr_ilmi", ar: "العِلْمُ نُورٌ", tr: "al-ʿilmu nūrun", de: "Wissen ist Licht", tip: "Langes u in نُورٌ (nur) deutlich dehnen." }
    ];

    function openPronunciationModal(idx, fb) {
      stopSpeechRecognition();
      const item = PRONOUNCE_ITEMS[idx % PRONOUNCE_ITEMS.length];
      const alreadyDone = state.spokenWords.has(item.id);
      const hasSR = Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
      dialogTitle.textContent = `Aussprache-Trainer · تَدْرِيبُ النُّطْقِ (${(idx % PRONOUNCE_ITEMS.length) + 1}/${PRONOUNCE_ITEMS.length})`;
      dialogBody.innerHTML = `
        <div style="text-align:center;padding:14px;border-radius:16px;background:rgba(255,248,230,0.06);border:1px solid rgba(229,190,109,0.3)">
          <div class="ar-text" style="font-size:30px;font-weight:700;color:#fff7dc" lang="ar" dir="rtl">${fmtAr(item.ar)}</div>
          <div style="font-size:13px;color:#f3cf7a;font-family:monospace;margin-top:4px">[${item.tr}]</div>
          <div style="font-size:13px;color:#d6ccb6;margin-top:2px">${item.de}</div>
          <div style="font-size:12px;color:#b8f0cb;margin-top:8px">💡 ${item.tip}</div>
        </div>
        <div class="row-center">
          <button id="pr-fast" type="button" class="ghost-btn" style="font-size:12px">🔊 Normal</button>
          <button id="pr-slow" type="button" class="ghost-btn" style="font-size:12px">🐢 Langsam (0.65x)</button>
          ${hasSR ? `<button id="pr-mic" type="button" class="gold-btn" style="font-size:12px">🎙️ Ins Mikrofon sprechen</button>` : ""}
        </div>
        <div id="pr-fb" class="fb-pill">${fb || "Hoere erst langsam zu, sprich dann laut nach und pruefe deine Aussprache!"}</div>
        <div class="row-between">
          <button id="pr-done" type="button" class="gold-btn" style="font-size:12px;flex:1">${alreadyDone ? "✓ Nochmal geuebt" : "✓ Laut nachgesprochen (+20 XP)"}</button>
          <button id="pr-next" type="button" class="ghost-btn" style="font-size:12px">Naechstes Wort →</button>
        </div>`;
      document.getElementById("pr-fast").addEventListener("click", () => speakArabic(item.ar, false));
      document.getElementById("pr-slow").addEventListener("click", () => speakArabic(item.ar, true));
      document.getElementById("pr-next").addEventListener("click", () => openPronunciationModal(idx + 1, ""));
      const rewardSpeak = (firstMsg, repeatMsg) => {
        const first = !state.spokenWords.has(item.id);
        state.spokenWords.add(item.id);
        if (first) state.xp += 20;
        playChime([587.33, 880, 1046.5]);
        recordDaily("speak", 1);
        openPronunciationModal(idx, first ? firstMsg : repeatMsg);
      };
      document.getElementById("pr-done").addEventListener("click", () => rewardSpeak(
        "✦ Stark geuebt! Taegliches Laut-Sprechen verankert die arabischen Laute im Muskelgedaechtnis (+20 XP).",
        "✦ Stark wiederholt! Deine Aussprache wird immer sicherer."
      ));
      document.getElementById("pr-mic")?.addEventListener("click", () => {
        try {
          stopSpeechRecognition();
          const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
          const rec = new SR();
          activeRecognition = rec;
          rec.lang = "ar-SA"; rec.interimResults = false; rec.maxAlternatives = 1;
          const fbEl = document.getElementById("pr-fb");
          if (fbEl) fbEl.textContent = "🎙️ Ich hoere zu... Sprich jetzt auf Arabisch!";
          rec.onresult = (ev) => {
            if (activeRecognition !== rec) return;
            activeRecognition = null;
            const said = ev.results?.[0]?.[0]?.transcript || "";
            const normTarget = item.ar.replace(HARAKAT_RE, "").replace(/\s+/g, "");
            const normSaid = said.replace(HARAKAT_RE, "").replace(/\s+/g, "");
            if (normSaid && (normTarget.includes(normSaid.slice(0, 3)) || normSaid.includes(normTarget.slice(0, 3)))) {
              rewardSpeak(`✦ Erkannt: „${said}“ — Wunderbare Aussprache! (+20 XP)`, `✦ Erkannt: „${said}“ — Sehr sauber wiederholt!`);
            } else {
              const el = document.getElementById("pr-fb");
              if (el) el.textContent = `Erkannt: „${said || "..."}“ — Hoere nochmal langsam (🐢) und versuche es erneut!`;
            }
          };
          rec.onerror = () => {
            if (activeRecognition !== rec) return;
            activeRecognition = null;
            const el = document.getElementById("pr-fb");
            if (el) el.textContent = "Mikrofon nicht verfuegbar — nutze einfach den Offline-Button „Laut nachgesprochen“!";
          };
          rec.onend = () => { if (activeRecognition === rec) activeRecognition = null; };
          rec.start();
        } catch (_) {}
      });
      openDialogSafe();
    }

    function triggerAction(id) {
      if (id === "falcon_shahin") { openSceneFalcon(); return; }
      const obj = getRegionObjects().find((o) => o.id === id);
      if (obj) focusAnchor(obj.nx, obj.kind === "hotspot" ? 1.18 : 1.10);
      if (id.startsWith("hs_")) {
        if (obj?.hs) openSceneHotspot(obj.hs);
        return;
      }
      if (id.startsWith("letter_")) openSceneLetter(id.replace("letter_", ""));
      else if (id.startsWith("dlg_")) openSceneDialogue(id.replace("dlg_", ""), null, "", false);
      else if (id.startsWith("gate_")) openSceneGate(REGIONS[state.regionId].gate, [], "");
      else if (id === "sp_bargain") openSceneBargain(0, "");
      else if (id === "sp_cargo") openSceneCargo(0, "");
      else if (id === "sp_apothecary") openSceneApothecary(0, "");
      else if (id === "sp_harvest") openSceneHarvest(0, "");
      else if (id === "sp_compass") openSceneCompass(0, "");
      else if (id === "sp_weather") openSceneWeather(0, "");
      else if (id === "sp_pearls") openScenePearls(0, "");
      else if (id === "sp_antonyms") openSceneAntonyms(0, "");
      else if (id === "sp_engraving") openSceneEngraving(0, [], "");
      else if (id === "sp_debate") openSceneDebate(0, "");
      else if (id === "sp_astrolabe") openSceneAstrolabe(0, "");
      else if (id === "sp_echo") openSceneEcho(0, false, "");
      else if (id === "sp_sentence_bridge") openSceneSentenceBridge(0, [], "");
      else if (id === "sp_cooking") openSceneCooking(DATA.recipes[0].id, 0, "");
      else if (id === "sp_house") openSceneHouse();
      else if (id === "sp_horse" || id === "sp_camel") {
        const name = id === "sp_horse" ? "Pferd (حِصَانٌ)" : "Kamel (جَمَلٌ)";
        state.mounted = state.mounted === name ? null : name;
        playChime([523.25, 659.25]);
        if (obj) spawnAnchorBurst(obj.nx, obj.ny, state.mounted ? "🐎 Reiten!" : "Abgestiegen");
        showToast(state.mounted ? `Reiten: ${name}` : "Abgestiegen");
        updateUI();
      } else if (id === "sp_chest") {
        if (!state.openedChests.has("chest_desert_north")) {
          state.openedChests.add("chest_desert_north");
          state.coins += 85; state.xp += 80;
          playChime([392, 493.88, 587.33, 783.99]);
          if (obj) { spawnAnchorBurst(obj.nx, obj.ny, "+85 🪙 · +80 XP", "#ffe382"); triggerFalconCelebration(obj.nx, obj.ny); }
          showToast("Karawanenschatz! +85 Muenzen, +80 XP");
          persistSave(); updateUI();
        } else showToast("Schatz bereits geborgen");
      } else if (id === "sp_library") openLibraryModal(DATA.library_stories[0].id, null, false, "");
      else if (id === "sp_library_c1") openLibraryModal("story_c1_charter_citadel", null, false, "");
    }

    function spawnConfettiBurst(count = 26) {
      const colors = ["#ffcf4a", "#10b27c", "#0ea2b6", "#ed573b", "#ff9f43", "#7c5cff"];
      for (let i = 0; i < count; i++) {
        const el = document.createElement("div");
        el.className = "confetti-piece";
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const dist = 75 + Math.random() * 145;
        el.style.background = colors[i % colors.length];
        el.style.setProperty("--cx", `${Math.round(Math.cos(ang) * dist)}px`);
        el.style.setProperty("--cy", `${Math.round(Math.sin(ang) * dist - 45)}px`);
        el.style.setProperty("--cr", `${Math.round((Math.random() - 0.5) * 520)}deg`);
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 980);
      }
    }

    function getNpcAvatarEmoji(nameDe) {
      const s = String(nameDe || "").toLowerCase();
      if (s.includes("karim") || s.includes("gelehr") || s.includes("meister")) return "🧙‍♂️";
      if (s.includes("layla") || s.includes("salma") || s.includes("haendler")) return "🧕";
      if (s.includes("kapitaen") || s.includes("tariq") || s.includes("seefahr")) return "⚓";
      if (s.includes("amina") || s.includes("koech")) return "👩‍🍳";
      if (s.includes("zayd") || s.includes("stall") || s.includes("reiter")) return "🐎";
      if (s.includes("astron") || s.includes("stern")) return "🔭";
      return "🏜️";
    }

    function updateUI() {
      const reg = REGIONS[state.regionId];
      const lvl = Math.floor(state.xp / 100) + 1;
      const lvlEl = document.getElementById("hud-level");
      if (lvlEl) lvlEl.textContent = String(lvl);
      const xpFill = document.getElementById("hud-xp-fill");
      if (xpFill) xpFill.style.width = `${Math.max(8, state.xp % 100)}%`;
      document.getElementById("hud-coins").textContent = String(state.coins);
      document.getElementById("hud-xp").textContent = String(state.xp);
      document.getElementById("hud-letters").textContent = `${state.discovered.size}/${DATA.letters.length}`;
      const stEl = document.getElementById("hud-streak");
      if (stEl) stEl.textContent = String(state.streakDays);
      document.getElementById("header-region-de").textContent = `${reg.name_de}${state.mounted ? " · 🐎" : ""}`;
      document.getElementById("header-region-ar").textContent = fmtAr(reg.name_ar);
      document.getElementById("btn-daynight").title = `Tageszeit: ${DAY_PHASES[state.dayIdx].de}`;
      const amb = document.getElementById("btn-ambient");
      if (amb) {
        amb.classList.toggle("active-glow", state.ambientOn);
        const prof = typeof getAmbientProfile === "function" ? getAmbientProfile(state.regionId) : { label: "Hijaz-Oud" };
        amb.title = state.ambientOn ? `Klangkulisse (${prof.label}): An` : `Klangkulisse (${prof.label}): Aus`;
      }
      const arBtn = document.getElementById("btn-autoread");
      if (arBtn) {
        arBtn.classList.toggle("active-glow", Boolean(state.autoRead));
        arBtn.title = state.autoRead
          ? `Auto-Vorlesen: An (${state.autoReadSpeed === "slow" ? "Langsam" : "Normal"})`
          : "Auto-Vorlesen: Aus (klicken zum Aktivieren)";
      }
    }

    // =========================================================================
    // IN-SCENE AUFGABEN (KOMPAKT DIREKT UEBER DER 3D-WELT – KEINE TEXTWAND!)
    // =========================================================================
    function openSceneHotspot(hs, revealDe = false) {
      const vocab = VOCAB_BY_ID[hs.vocabId];
      const firstTime = !state.foundHotspots.has(hs.id);
      if (firstTime) {
        state.foundHotspots.add(hs.id);
        addToSrsDeck(hs.vocabId);
        state.xp += 15; state.coins += 5;
        playChime([659.25, 880, 1046.5]);
        spawnAnchorBurst(hs.nx, hs.ny, `✦ ${hs.de} +15 XP`, "#8cf5b8");
        recordDaily("discover", 1);
      } else if (!revealDe) {
        playChime([587.33, 783.99]);
      }
      if (!revealDe) speakArabic(vocab ? vocab.arabic_vocalized : hs.ar, false);
      const showGerman = !state.immersion || revealDe;
      openSceneTask("hotspot", `
        <div class="row-between">
          <div>
            <div style="font-size:11px;color:#7de8a8;font-weight:700;letter-spacing:0.05em">✦ WELT-ENTDECKUNG (${state.foundHotspots.size}/${TOTAL_HOTSPOTS}) · +SRS</div>
            <div style="display:flex;align-items:baseline;gap:10px;margin-top:2px">
              <span class="ar-text" style="font-size:28px;font-weight:700;color:#fff6dc" lang="ar" dir="rtl">${fmtAr(vocab ? vocab.arabic_vocalized : hs.ar)}</span>
              ${showGerman
                ? `<span style="font-size:15px;font-weight:700;color:#f3cf7a">${vocab ? vocab.german : hs.de}</span>`
                : `<button id="hs-rev" type="button" class="pill-chip" style="font-size:11px">👁️ Deutsch zeigen</button>`}
            </div>
            ${vocab && showGerman ? `<div style="font-size:12px;color:#c9bfa9;font-family:monospace">[${vocab.transliteration}]${vocab.root_ar ? ` · Wurzel: ${vocab.root_ar}` : ""}</div>` : ""}
          </div>
          <button id="sc-close" type="button" class="ghost-btn" style="font-size:12px">✕</button>
        </div>
        ${vocab ? `
          <div style="padding:9px 12px;border-radius:12px;background:rgba(255,248,230,0.06);border:1px solid rgba(229,190,109,0.22)">
            <div class="ar-text" style="font-size:17px;color:#fff8e4" lang="ar" dir="rtl">${fmtAr(vocab.example_ar_vocalized)}</div>
            ${showGerman ? `<div style="font-size:12px;color:#d6ccb6;margin-top:2px">${vocab.example_de}</div>` : ""}
          </div>` : ""}
        <div class="row-between">
          <button id="hs-spk" type="button" class="ghost-btn" style="font-size:12px">🔊 Langsam hoeren</button>
          <button id="hs-ok" type="button" class="gold-btn" style="font-size:12px;flex:1">${firstTime ? "✦ Gesammelt (+15 XP)" : "Weiter erkunden"}</button>
        </div>
      `);
      document.getElementById("sc-close").addEventListener("click", closeSceneTask);
      document.getElementById("hs-ok").addEventListener("click", closeSceneTask);
      document.getElementById("hs-rev")?.addEventListener("click", () => openSceneHotspot(hs, true));
      document.getElementById("hs-spk").addEventListener("click", () => speakArabic(vocab ? vocab.arabic_vocalized : hs.ar, true));
    }

    const BARGAIN_ROUNDS = [
      {
        itemDe: "Goldener Safran (زَعْفَرَانٌ)", askAr: "بِثَلَاثِينَ دِينَارًا — هَلْ تُرِيدُهُ؟", askDe: "Fuer 30 Dinar – moechtest du ihn?",
        opts: [
          { ar: "غَالٍ قَلِيلًا! هَلْ يُمْكِنُ خَصْمٌ؟", de: "Etwas teuer! Ist ein Rabatt moeglich?", ok: true, fb: "Der Haendler laechelt: 'Fuer dich nur 20 Dinar!'" },
          { ar: "لَا أَعْرِفُ الكِتَابَ.", de: "Ich kenne das Buch nicht.", ok: false, fb: "Tipp: Frage freundlich nach einem Rabatt (خَصْمٌ)!" }
        ]
      },
      {
        itemDe: "Kupferkanne (إِبْرِيقُ نُحَاسٍ)", askAr: "السِّعْرُ عِشْرُونَ دِينَارًا، جَوْدَةٌ مُمْتَازَةٌ!", askDe: "Der Preis ist 20 Dinar, hervorragende Qualitaet!",
        opts: [
          { ar: "سِعْرٌ عَادِلٌ! اِتَّفَقْنَا عَلَى الصَّفْقَةِ.", de: "Ein fairer Preis! Wir sind uns einig.", ok: true, fb: "Wunderbare Verhandlung! Handschlag auf Arabisch!" },
          { ar: "أَيْنَ المَنَارَةُ؟", de: "Wo ist der Leuchtturm?", ok: false, fb: "Hier geht es um einen fairen Preis (سِعْرٌ عَادِلٌ)!" }
        ]
      }
    ];

    function openSceneBargain(roundIdx, fb) {
      const done = roundIdx >= BARGAIN_ROUNDS.length;
      const r = done ? null : BARGAIN_ROUNDS[roundIdx];
      openSceneTask("bargain", `
        <div class="row-between">
          <div style="font-weight:700;font-size:14px;color:#f6d482">⚖️ Basar-Feilschen · <span class="ar-text" lang="ar" dir="rtl">المُسَاوَمَةُ</span></div>
          <button id="sc-close" type="button" class="ghost-btn" style="font-size:12px">✕</button>
        </div>
        ${done ? `
          <div class="fb-pill" style="text-align:center;font-weight:700">✦ صَفْقَةٌ عَادِلَةٌ! Du hast meisterhaft gefeilscht! (+60 XP, +40 🪙)</div>
          <button id="bg-done" type="button" class="gold-btn" style="width:100%;font-size:13px">Weiter durch den Basar</button>
        ` : `
          <div style="font-size:11px;color:#c9bfa9">Runde ${roundIdx + 1}/${BARGAIN_ROUNDS.length} · ${r.itemDe}</div>
          <div style="padding:10px 12px;border-radius:12px;background:rgba(255,248,230,0.06);border:1px solid rgba(229,190,109,0.24)">
            <div class="ar-text" style="font-size:19px;font-weight:700;color:#fff8e4" lang="ar" dir="rtl">${fmtAr(r.askAr)}</div>
            <div style="font-size:12px;color:#d6ccb6;margin-top:2px">${r.askDe}</div>
          </div>
          ${fb ? `<div class="fb-pill">${fb}</div>` : ""}
          <div id="bg-opts" class="stack-sm"></div>
        `}
      `);
      document.getElementById("sc-close").addEventListener("click", closeSceneTask);
      if (done) {
        document.getElementById("bg-done").addEventListener("click", closeSceneTask);
        return;
      }
      const bw = document.getElementById("bg-opts");
      r.opts.forEach((o) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "choice-btn";
        b.innerHTML = `<span class="ar-text" style="font-size:17px;font-weight:700" lang="ar" dir="rtl">${fmtAr(o.ar)}</span><span style="font-size:12px;color:#d6ccb6">${o.de}</span>`;
        b.addEventListener("click", () => {
          if (o.ok) {
            playChime([587.33, 880]);
            if (roundIdx + 1 >= BARGAIN_ROUNDS.length && !state.solvedMinigames.has("bargain")) {
              state.solvedMinigames.add("bargain"); state.xp += 60; state.coins += 40;
              spawnAnchorBurst(0.16, 0.67, "+60 XP · +40 🪙", "#ffe382");
              triggerFalconCelebration(0.16, 0.67);
              persistSave(); updateUI();
            }
            openSceneBargain(roundIdx + 1, o.fb);
          } else {
            playChime([440, 392]);
            openSceneBargain(roundIdx, o.fb);
          }
        });
        bw.appendChild(b);
      });
    }

    const APOTHECARY_ROUNDS = [
      {
        orderAr: "أُرِيدُ مِيزَانَ زَعْفَرَانٍ (اِثْنَانِ)!", orderDe: "Wiege genau 2 Gramm Safran ab!",
        opts: [
          { ar: "زَعْفَرَانٌ × ٢ (اِثْنَانِ)", de: "2× Safran", ok: true },
          { ar: "مِلْحٌ × ٣ (ثَلَاثَةٌ)", de: "3× Salz", ok: false },
          { ar: "عَسَلٌ × ١ (وَاحِدٌ)", de: "1× Honig", ok: false }
        ]
      },
      {
        orderAr: "أَضِفْ ثَلَاثَ أَوْرَاقِ نَعْنَاعٍ!", orderDe: "Gib 3 frische Minzblaetter in den Moerser!",
        opts: [
          { ar: "نَعْنَاعٌ × ٣ (ثَلَاثَةٌ)", de: "3× Minze", ok: true },
          { ar: "زَعْفَرَانٌ × ١ (وَاحِدٌ)", de: "1× Safran", ok: false },
          { ar: "قَهْوَةٌ × ٢ (اِثْنَانِ)", de: "2× Kaffee", ok: false }
        ]
      },
      {
        orderAr: "قَطْرَةٌ وَاحِدَةٌ مِنَ العَسَلِ لِلدَّوَاءِ!", orderDe: "Zum Schluss 1 Tropfen Honig fuer die Medizin!",
        opts: [
          { ar: "عَسَلٌ × ١ (وَاحِدٌ)", de: "1× Honig", ok: true },
          { ar: "نَعْنَاعٌ × ٢ (اِثْنَانِ)", de: "2× Minze", ok: false },
          { ar: "مَاءٌ × ٣ (ثَلَاثَةٌ)", de: "3× Wasser", ok: false }
        ]
      }
    ];

    function openSceneApothecary(roundIdx = 0, fb = "") {
      const done = roundIdx >= APOTHECARY_ROUNDS.length;
      const r = done ? null : APOTHECARY_ROUNDS[roundIdx];
      openSceneTask("apothecary", `
        <div class="row-between">
          <div style="font-weight:700;font-size:14px;color:#f6d482">⚗️ Rezept-Waage · <span class="ar-text" lang="ar" dir="rtl">المِيزَانُ</span></div>
          <button id="sc-close" type="button" class="ghost-btn" style="font-size:12px">✕</button>
        </div>
        ${done ? `
          <div class="card-ok">✦ دَوَاءٌ شَافٍ! Heiltrank perfekt abgewogen! (+70 XP, +30 🪙)</div>
          <button id="ap-done" type="button" class="gold-btn" style="width:100%;font-size:13px">Zurueck in die Apotheke</button>
        ` : `
          <div class="card-box" style="text-align:center;padding:10px 12px">
            <div style="font-size:11px;color:#c9bfa9">Mischung ${roundIdx + 1}/${APOTHECARY_ROUNDS.length}</div>
            <div class="ar-text" style="font-size:19px;font-weight:700;color:#fff8e4" lang="ar" dir="rtl">${fmtAr(r.orderAr)}</div>
            <div style="font-size:12px;color:#d6ccb6">${r.orderDe}</div>
          </div>
          ${fb ? `<div class="fb-pill">${fb}</div>` : ""}
          <div id="ap-opts" class="stack-sm"></div>
        `}
      `);
      document.getElementById("sc-close").addEventListener("click", closeSceneTask);
      if (done) { document.getElementById("ap-done").addEventListener("click", closeSceneTask); return; }
      const aw = document.getElementById("ap-opts");
      r.opts.forEach((o) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "choice-btn";
        b.innerHTML = `<span class="ar-text" style="font-size:17px;font-weight:700;color:#fff6dc" lang="ar" dir="rtl">${fmtAr(o.ar)}</span><span style="font-size:12px;color:#d6ccb6">${o.de}</span>`;
        b.addEventListener("click", () => {
          if (o.ok) {
            playChime([523.25, 659.25, 880]);
            if (roundIdx + 1 >= APOTHECARY_ROUNDS.length && !state.solvedMinigames.has("apothecary")) {
              state.solvedMinigames.add("apothecary"); state.xp += 70; state.coins += 30;
              spawnAnchorBurst(0.34, 0.64, "⚗️ +70 XP!", "#8cf5b8");
              triggerFalconCelebration(0.34, 0.64);
              persistSave(); updateUI();
            }
            openSceneApothecary(roundIdx + 1, "Perfekt abgewogen!");
          } else {
            playChime([440, 392]);
            openSceneApothecary(roundIdx, "Achte genau auf Zutat & arabische Zahl (وَاحِد=1, اِثْنَان=2, ثَلَاثَة=3)!");
          }
        });
        aw.appendChild(b);
      });
    }

    const ENGRAVING_ROUNDS = [
      { word: "نور", vow: "نُورٌ", de: "Licht", tiles: ["ن", "و", "ر", "م", "س"] },
      { word: "فن", vow: "فَنٌّ", de: "Kunst", tiles: ["ف", "ن", "ح", "ك", "ب"] },
      { word: "نحاس", vow: "نُحَاسٌ", de: "Kupfer", tiles: ["ن", "ح", "ا", "س", "ر", "د"] }
    ];

    function openSceneEngraving(roundIdx, built, fb) {
      const done = roundIdx >= ENGRAVING_ROUNDS.length;
      const r = done ? null : ENGRAVING_ROUNDS[roundIdx];
      const word = (built || []).join("");
      openSceneTask("engraving", `
        <div class="row-between">
          <div style="font-weight:700;font-size:14px;color:#f6d482">🔨 Kupfer-Gravur · <span class="ar-text" lang="ar" dir="rtl">النَّقْشُ</span></div>
          <button id="sc-close" type="button" class="ghost-btn" style="font-size:12px">✕</button>
        </div>
        ${done ? `
          <div class="card-ok">✦ نَقْشٌ رَائِعٌ! Das Kupfertablett glaenzt meisterhaft! (+75 XP, +35 🪙)</div>
          <button id="en-done" type="button" class="gold-btn" style="width:100%;font-size:13px">Zurueck in die Schmiede</button>
        ` : `
          <div style="font-size:12px;color:#e8dfca">Gravur ${roundIdx + 1}/${ENGRAVING_ROUNDS.length}: Praege <strong>„${r.de}“</strong> (<span class="ar-text" lang="ar" dir="rtl">${fmtAr(r.vow)}</span>) in Kupfer!</div>
          <div class="copper-plate">
            <span class="ar-text" style="font-size:30px;font-weight:700;color:#ffe6b5;letter-spacing:4px" lang="ar" dir="rtl">${word || "· · ·"}</span>
          </div>
          <div id="en-tiles" class="row-center"></div>
          ${fb ? `<div class="fb-pill">${fb}</div>` : ""}
          <div class="row-between">
            <button id="en-back" type="button" class="ghost-btn" style="font-size:12px">⌫</button>
            <button id="en-clr" type="button" class="ghost-btn" style="font-size:12px">Leeren</button>
            <button id="en-chk" type="button" class="gold-btn" style="font-size:12px;flex:1">🔨 Gravieren</button>
          </div>
        `}
      `);
      document.getElementById("sc-close").addEventListener("click", closeSceneTask);
      if (done) { document.getElementById("en-done").addEventListener("click", closeSceneTask); return; }
      const ew = document.getElementById("en-tiles");
      r.tiles.forEach((ch) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "stone-medallion ar-text";
        b.setAttribute("lang", "ar"); b.setAttribute("dir", "rtl"); b.textContent = ch;
        b.addEventListener("click", () => {
          if (built.length >= r.word.length + 2) return;
          playChime([622.25]);
          openSceneEngraving(roundIdx, [...built, ch], "");
        });
        ew.appendChild(b);
      });
      document.getElementById("en-back").addEventListener("click", () => openSceneEngraving(roundIdx, built.slice(0, -1), ""));
      document.getElementById("en-clr").addEventListener("click", () => openSceneEngraving(roundIdx, [], ""));
      document.getElementById("en-chk").addEventListener("click", () => {
        if (word === r.word) {
          playChime([311.13, 622.25, 933.33]);
          if (roundIdx + 1 >= ENGRAVING_ROUNDS.length && !state.solvedMinigames.has("engraving")) {
            state.solvedMinigames.add("engraving"); state.xp += 75; state.coins += 35;
            spawnAnchorBurst(0.33, 0.66, "🔨 +75 XP!", "#ffbe7b");
            triggerFalconCelebration(0.33, 0.66);
            persistSave(); updateUI();
          }
          openSceneEngraving(roundIdx + 1, [], "Sauber in Kupfer graviert!");
        } else {
          playChime([440, 392]);
          openSceneEngraving(roundIdx, built, `Gesucht: ${fmtAr(r.vow)} (${r.de})`);
        }
      });
    }

    const PEARL_ROUNDS = [
      {
        clueAr: "اِفْتَحْ صَدَفَةَ اللُّؤْلُؤِ الأَبْيَضِ!", clueDe: "Oeffne die Muschel der weissen Perle!",
        target: "لُؤْلُؤٌ", opts: ["لُؤْلُؤٌ", "مِلْحٌ", "خَيْمَةٌ", "قَلَمٌ"]
      },
      {
        clueAr: "أَيْنَ المَرْجَانُ الأَحْمَرُ فِي البَحْرِ؟", clueDe: "Wo ist die rote Koralle im Meer?",
        target: "مَرْجَانٌ", opts: ["مَرْجَانٌ", "جَبَلٌ", "فَانُوسٌ", "زَعْفَرَانٌ"]
      },
      {
        clueAr: "عُدْ إِلَى القَارِبِ قَبْلَ المَسَاءِ!", clueDe: "Kehre zum Holzboot zurueck!",
        target: "قَارِبٌ", opts: ["قَارِبٌ", "هَاوُنٌ", "عَمُودٌ", "نَقْشٌ"]
      }
    ];

    function openScenePearls(roundIdx = 0, fb = "") {
      stopPearlTimer();
      const done = roundIdx >= PEARL_ROUNDS.length;
      const r = done ? null : PEARL_ROUNDS[roundIdx];
      openSceneTask("pearls", `
        <div class="row-between">
          <div style="font-weight:700;font-size:14px;color:#f6d482">🐚 Perlentauchen · <span class="ar-text" lang="ar" dir="rtl">الغَوْصُ</span></div>
          <button id="sc-close" type="button" class="ghost-btn" style="font-size:12px">✕</button>
        </div>
        ${done ? `
          <div class="card-ok">✦ لُؤْلُؤَةٌ ثَمِينَةٌ! Alle 3 Perlen-Muscheln geborgen! (+80 XP, +40 🪙)</div>
          <button id="pe-done" type="button" class="gold-btn" style="width:100%;font-size:13px">Zurueck an den Strand</button>
        ` : `
          <div class="row-between" style="font-size:11px;color:#7de8f2">
            <span>Tauchgang ${roundIdx + 1}/${PEARL_ROUNDS.length}</span>
            <span id="pe-secs">🫧 15s Atem</span>
          </div>
          <div class="breath-bar"><div id="pe-bar" class="breath-fill" style="width:100%"></div></div>
          <div class="card-box" style="text-align:center;padding:10px 12px">
            <div class="ar-text" style="font-size:19px;font-weight:700;color:#fff8e4" lang="ar" dir="rtl">${fmtAr(r.clueAr)}</div>
            <div style="font-size:12px;color:#d6ccb6;margin-top:2px">${r.clueDe}</div>
            <button id="pe-spk" type="button" class="ghost-btn" style="font-size:11px;margin-top:6px">🔊 Hinweis hoeren</button>
          </div>
          ${fb ? `<div class="fb-pill">${fb}</div>` : ""}
          <div id="pe-opts" class="grid-2"></div>
        `}
      `);
      document.getElementById("sc-close").addEventListener("click", closeSceneTask);
      if (done) { document.getElementById("pe-done").addEventListener("click", closeSceneTask); return; }
      speakArabic(r.clueAr, false);
      document.getElementById("pe-spk").addEventListener("click", () => speakArabic(r.clueAr, true));
      let secsLeft = 15;
      pearlDiveTimer = setInterval(() => {
        if (state.activeSceneTask !== "pearls") { stopPearlTimer(); return; }
        secsLeft -= 1;
        const bar = document.getElementById("pe-bar"), lbl = document.getElementById("pe-secs");
        if (bar) bar.style.width = `${Math.max(0, (secsLeft / 15) * 100)}%`;
        if (lbl) lbl.textContent = `🫧 ${Math.max(0, secsLeft)}s Atem`;
        if (secsLeft <= 0) {
          stopPearlTimer();
          openScenePearls(roundIdx, "🫧 Kurz Luft geholt – tauch direkt nochmal ab!");
        }
      }, 1000);
      const pw = document.getElementById("pe-opts");
      r.opts.forEach((ar) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "choice-btn"; b.style.justifyContent = "center";
        b.innerHTML = `<span class="ar-text" style="font-size:20px;font-weight:700;color:#fff6dc" lang="ar" dir="rtl">🐚 ${fmtAr(ar)}</span>`;
        b.addEventListener("click", () => {
          stopPearlTimer();
          if (ar === r.target) {
            playChime([523.25, 659.25, 783.99, 1046.5]);
            if (roundIdx + 1 >= PEARL_ROUNDS.length && !state.solvedMinigames.has("pearls")) {
              state.solvedMinigames.add("pearls"); state.xp += 80; state.coins += 40;
              spawnAnchorBurst(0.34, 0.65, "🐚 +80 XP!", "#7de8f2");
              triggerFalconCelebration(0.34, 0.65);
              persistSave(); updateUI();
            }
            openScenePearls(roundIdx + 1, "✦ Strahlende Perle gefunden!");
          } else {
            playChime([440, 392]);
            openScenePearls(roundIdx, `Leere Muschel – gesucht ist ${fmtAr(r.target)}!`);
          }
        });
        pw.appendChild(b);
      });
    }

    const COMPASS_ROUNDS = [
      { cmdAr: "أَبْحِرْ إِلَى الشَّمَالِ نَحْوَ المَنَارَةِ!", cmdDe: "Segle nach Norden Richtung Leuchtturm!", target: "N" },
      { cmdAr: "اِتَّجِهْ إِلَى الشَّرْقِ عِنْدَ الشُّرُوقِ!", cmdDe: "Steuere nach Osten zum Sonnenaufgang!", target: "E" },
      { cmdAr: "أَبْحِرْ إِلَى الغَرْبِ خَلْفَ الأُفُقِ!", cmdDe: "Segle nach Westen hinter den Horizont!", target: "W" }
    ];

    function openSceneCompass(roundIdx, fb) {
      const done = roundIdx >= COMPASS_ROUNDS.length;
      const r = done ? null : COMPASS_ROUNDS[roundIdx];
      openSceneTask("compass", `
        <div class="row-between">
          <div style="font-weight:700;font-size:14px;color:#f6d482">🧭 Kompass-Navigation · <span class="ar-text" lang="ar" dir="rtl">المِلَاحَةُ</span></div>
          <button id="sc-close" type="button" class="ghost-btn" style="font-size:12px">✕</button>
        </div>
        ${done ? `
          <div class="fb-pill" style="text-align:center;font-weight:700">⛵ Kurs gemeistert! Alle Himmelsrichtungen sitzen! (+75 XP, +30 🪙)</div>
          <button id="cp-done" type="button" class="gold-btn" style="width:100%;font-size:13px">Weiter am Hafen</button>
        ` : `
          <div style="text-align:center;padding:8px 10px;border-radius:12px;background:rgba(255,248,230,0.06)">
            <div style="font-size:11px;color:#c9bfa9">Kursbefehl ${roundIdx + 1}/${COMPASS_ROUNDS.length}</div>
            <div class="ar-text" style="font-size:19px;font-weight:700;color:#fff8e4" lang="ar" dir="rtl">${fmtAr(r.cmdAr)}</div>
            <div style="font-size:12px;color:#d6ccb6">${r.cmdDe}</div>
          </div>
          ${fb ? `<div class="fb-pill">${fb}</div>` : ""}
          <div class="compass-rose">
            <div></div>
            <button data-dir="N" type="button" class="compass-btn"><span class="ar-text" style="font-size:17px;font-weight:700" lang="ar" dir="rtl">${fmtAr("شَمَالٌ")}</span><span style="font-size:11px;color:#e5be6d">N</span></button>
            <div></div>
            <button data-dir="W" type="button" class="compass-btn"><span class="ar-text" style="font-size:17px;font-weight:700" lang="ar" dir="rtl">${fmtAr("غَرْبٌ")}</span><span style="font-size:11px;color:#e5be6d">W</span></button>
            <div style="font-size:22px;color:#f6d482">🧭</div>
            <button data-dir="E" type="button" class="compass-btn"><span class="ar-text" style="font-size:17px;font-weight:700" lang="ar" dir="rtl">${fmtAr("شَرْقٌ")}</span><span style="font-size:11px;color:#e5be6d">O</span></button>
            <div></div>
            <button data-dir="S" type="button" class="compass-btn"><span class="ar-text" style="font-size:17px;font-weight:700" lang="ar" dir="rtl">${fmtAr("جَنُوبٌ")}</span><span style="font-size:11px;color:#e5be6d">S</span></button>
            <div></div>
          </div>
        `}
      `);
      document.getElementById("sc-close").addEventListener("click", closeSceneTask);
      if (done) {
        document.getElementById("cp-done").addEventListener("click", closeSceneTask);
        return;
      }
      document.querySelectorAll(".compass-btn").forEach((b) => {
        b.addEventListener("click", () => {
          if (b.dataset.dir === r.target) {
            playChime([523.25, 659.25, 783.99]);
            if (roundIdx + 1 >= COMPASS_ROUNDS.length && !state.solvedMinigames.has("compass")) {
              state.solvedMinigames.add("compass"); state.xp += 75; state.coins += 30;
              spawnAnchorBurst(0.29, 0.62, "🧭 +75 XP!", "#7de8f2");
              triggerFalconCelebration(0.29, 0.62);
              persistSave(); updateUI();
            }
            openSceneCompass(roundIdx + 1, "Volle Fahrt voraus!");
          } else {
            playChime([440, 392]);
            openSceneCompass(roundIdx, "Tipp: شَمَال (N), شَرْق (O), جَنُوب (S), غَرْب (W).");
          }
        });
      });
    }

    const ASTRO_ROUNDS = [
      { promptDe: "Kalibriere das Astrolabium auf die Mondsichel!", target: "هِلَالٌ", opts: ["هِلَالٌ", "كَثِيبٌ", "مِرْسَاةٌ", "جَرَّةٌ"] },
      { promptDe: "Welcher Begriff bezeichnet den Polarstern / Pol?", target: "قُطْبٌ", opts: ["قُطْبٌ", "خَصْمٌ", "شِرَاعٌ", "عَمُودٌ"] },
      { promptDe: "Wann werden die Laternen angezuendet? (Sonnenuntergang)", target: "غُرُوبٌ", opts: ["غُرُوبٌ", "فَجْرٌ", "شُرُوقٌ", "رُبْعٌ"] }
    ];

    function openSceneAstrolabe(roundIdx, fb) {
      const done = roundIdx >= ASTRO_ROUNDS.length;
      const r = done ? null : ASTRO_ROUNDS[roundIdx];
      openSceneTask("astrolabe", `
        <div class="row-between">
          <div style="font-weight:700;font-size:14px;color:#f6d482">🔭 Sternen-Astrolabium · <span class="ar-text" lang="ar" dir="rtl">الأَسْطُرْلَابُ</span></div>
          <button id="sc-close" type="button" class="ghost-btn" style="font-size:12px">✕</button>
        </div>
        ${done ? `
          <div class="fb-pill" style="text-align:center;font-weight:700">✨ Die Himmelskarte leuchtet! (+85 XP, +35 🪙)</div>
          <button id="as-done" type="button" class="gold-btn" style="width:100%;font-size:13px">Zurueck zur Sternwarte</button>
        ` : `
          <div style="font-size:12px;color:#e8dfca">Messung ${roundIdx + 1}/${ASTRO_ROUNDS.length}: <strong>${r.promptDe}</strong></div>
          ${fb ? `<div class="fb-pill">${fb}</div>` : ""}
          <div id="as-opts" class="grid-2"></div>
        `}
      `);
      document.getElementById("sc-close").addEventListener("click", closeSceneTask);
      if (done) {
        document.getElementById("as-done").addEventListener("click", closeSceneTask);
        return;
      }
      const aw = document.getElementById("as-opts");
      r.opts.forEach((ar) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "choice-btn"; b.style.justifyContent = "center";
        b.innerHTML = `<span class="ar-text" style="font-size:21px;font-weight:700;color:#fff6dc" lang="ar" dir="rtl">${fmtAr(ar)}</span>`;
        b.addEventListener("click", () => {
          if (ar === r.target) {
            playChime([587.33, 739.99, 880, 1174.66]);
            if (roundIdx + 1 >= ASTRO_ROUNDS.length && !state.solvedMinigames.has("astrolabe")) {
              state.solvedMinigames.add("astrolabe"); state.xp += 85; state.coins += 35;
              spawnAnchorBurst(0.295, 0.50, "✨ +85 XP!", "#c9b3ff");
              triggerFalconCelebration(0.295, 0.50);
              persistSave(); updateUI();
            }
            openSceneAstrolabe(roundIdx + 1, "Praezise gemessen!");
          } else {
            playChime([440, 392]);
            openSceneAstrolabe(roundIdx, `Nicht ganz – gesucht ist ${fmtAr(r.target)}!`);
          }
        });
        aw.appendChild(b);
      });
    }

    function openSceneLetter(lid) {
      const L = LETTERS_BY_ID[lid]; if (!L) return;
      if (!state.discovered.has(lid)) {
        state.discovered.add(lid); state.xp += 25; playChime([523.25, 659.25, 783.99]);
        const obj = getRegionObjects().find((o) => o.id === "letter_" + lid);
        if (obj) spawnAnchorBurst(obj.nx, obj.ny, `✦ ${L.form_isolated} +25 XP`, "#ffe382");
        showToast(`✦ ${L.name_de} (${L.form_isolated}) entdeckt! +25 XP`);
        recordDaily("discover", 1);
      }
      const forms = [L.form_isolated, L.form_initial, L.form_medial, L.form_final];
      const tip = state.mode === "explorer" ? L.kid_tip_de : L.adult_note_de;
      openSceneTask("letter", `
        <div class="row-between">
          <div class="row-wrap">
            <span class="ar-text" style="font-size:32px;font-weight:700;color:#f6d482" lang="ar" dir="rtl">${L.form_isolated}</span>
            <div>
              <div style="font-weight:700;font-size:14px">${L.name_de} <span style="color:#e5be6d;font-family:monospace;font-size:12px">[${L.transliteration}]</span></div>
              <div style="font-size:12px;color:#c9bfa9">${L.example_word_de} · <span id="letter-word-ra" class="ar-text" style="font-size:16px;color:#f9f3e3" lang="ar" dir="rtl">${renderReadAlongHTML(fmtAr(L.example_word_ar), L.example_word_ar)}</span></div>
            </div>
          </div>
          <button id="sc-close" type="button" class="ghost-btn" style="font-size:12px">✕</button>
        </div>
        <div class="grid-4" style="text-align:center">
          ${["Isoliert", "Anfang", "Mitte", "Ende"].map((lb, i) => `
            <div style="padding:6px;border-radius:12px;background:rgba(255,248,230,0.06);border:1px solid rgba(229,190,109,0.24)">
              <div style="font-size:10px;color:#c9bfa9">${lb}</div>
              <div class="ar-text" style="font-size:24px;font-weight:700;color:#fff6dc" lang="ar" dir="rtl">${forms[i]}</div>
            </div>`).join("")}
        </div>
        <p style="font-size:12px;color:#e8dfca;margin:0">${tip}</p>
        <div class="row-between">
          <button id="m-spk" type="button" class="ghost-btn" style="font-size:12px">🔊 Vorlesen</button>
          <button id="m-wr" type="button" class="gold-btn" style="font-size:12px;flex:1">✍️ Nachzeichnen (RTL)</button>
        </div>
      `);
      const letterRaEl = document.getElementById("letter-word-ra");
      bindReadAlongClicks(letterRaEl);
      document.getElementById("sc-close").addEventListener("click", closeSceneTask);
      document.getElementById("m-spk").addEventListener("click", () => readAloudWithHighlight(letterRaEl, L.example_word_ar));
      document.getElementById("m-wr").addEventListener("click", () => openWritingModal(lid));
      if (state.autoRead) readAloudWithHighlight(letterRaEl, L.example_word_ar);
    }

    function openSceneDialogue(dlgId, nodeId, feedback, revealDe = false) {
      const dlg = DLG_BY_ID[dlgId]; if (!dlg) return;
      const nid = nodeId || dlg.entry_node_id;
      const nodeIdx = dlg.nodes.findIndex((n) => n.id === nid);
      const node = nodeIdx >= 0 ? dlg.nodes[nodeIdx] : dlg.nodes[0]; if (!node) return;
      const showGerman = !state.immersion || revealDe;
      const isStoryArc = dlg.nodes.length >= 3;
      const dotsHtml = isStoryArc
        ? `<span class="step-dots">${dlg.nodes.map((_, i) => `<span class="step-dot ${i < nodeIdx ? "done" : (i === nodeIdx ? "now" : "")}"></span>`).join("")}</span>`
        : "";
      openSceneTask("dialogue", `
        <div class="row-between" style="align-items:flex-start;gap:10px">
          <div class="npc-avatar-ring" aria-hidden="true">${getNpcAvatarEmoji(dlg.npc_name_de)}</div>
          <div style="flex:1;min-width:0">
            <div class="row-between" style="margin-bottom:5px">
              <div style="font-size:12px;font-weight:900;color:#9e5700">${dlg.npc_name_de} · ${dlg.cefr}${dotsHtml}</div>
              <div class="row-wrap" style="flex-shrink:0;gap:5px">
                <button id="dlg-spk" type="button" class="gold-btn" style="font-size:12px;padding:5px 10px" aria-label="Vorlesen oder Stopp">🔊</button>
                <button id="dlg-spd" type="button" class="ghost-btn" style="font-size:11px;padding:5px 9px" title="Vorlese-Tempo umschalten">${state.autoReadSpeed === "slow" ? "🐢" : "▶"}</button>
                <button id="sc-close" type="button" class="ghost-btn" style="font-size:12px;padding:5px 9px" aria-label="Schliessen">✕</button>
              </div>
            </div>
            <div class="npc-speech-bubble">
              <p id="dlg-ar-text" class="ar-text" style="font-size:23px;line-height:1.85;font-weight:700;color:#211408;margin:0" lang="ar" dir="rtl">${renderReadAlongHTML(fmtAr(node.arabic_vocalized), node.arabic_vocalized)}</p>
              ${showGerman
                ? `<p style="font-size:13px;font-weight:600;color:#634f3a;margin:4px 0 0">${node.german_translation}</p>`
                : `<button id="dlg-rev" type="button" class="pill-chip" style="font-size:11px;margin-top:6px">👁️ Deutsch zeigen</button>`}
            </div>
          </div>
        </div>
        ${feedback ? `<div class="fb-pill">${feedback}</div>` : ""}
        <div id="dlg-opts" class="stack-sm"></div>
      `);
      const dlgArEl = document.getElementById("dlg-ar-text");
      const dlgSpkBtn = document.getElementById("dlg-spk");
      const dlgSpdBtn = document.getElementById("dlg-spd");
      bindReadAlongClicks(dlgArEl);

      function startDlgRead() {
        readAloudWithHighlight(dlgArEl, node.arabic_vocalized, {
          onStateChange(playing) {
            if (dlgSpkBtn) dlgSpkBtn.textContent = playing ? "⏹" : "🔊";
          }
        });
      }

      document.getElementById("sc-close").addEventListener("click", closeSceneTask);
      dlgSpkBtn.addEventListener("click", () => {
        if (isReadAlongActive()) stopReadAlong();
        else startDlgRead();
      });
      dlgSpdBtn.addEventListener("click", () => {
        toggleAutoReadSpeed();
        dlgSpdBtn.textContent = state.autoReadSpeed === "slow" ? "🐢" : "▶";
        if (isReadAlongActive()) startDlgRead();
      });
      document.getElementById("dlg-rev")?.addEventListener("click", () => openSceneDialogue(dlgId, nid, feedback, true));
      const ow = document.getElementById("dlg-opts");
      if (!node.options.length || node.is_end) {
        let justSolved = false;
        if (!state.solvedDialogs.has(dlgId)) {
          justSolved = true;
          const xpWin = isStoryArc ? 85 : 45;
          const coinWin = isStoryArc ? 40 : 20;
          state.solvedDialogs.add(dlgId); state.xp += xpWin; state.coins += coinWin;
          const obj = getRegionObjects().find((o) => o.id === "dlg_" + dlgId);
          if (obj) { spawnAnchorBurst(obj.nx, obj.ny, `+${xpWin} XP · +${coinWin} 🪙`, "#10b27c"); triggerFalconCelebration(obj.nx, obj.ny); }
          spawnConfettiBurst(30);
          recordDaily("dialogue", 1);
          persistSave(); updateUI();
        }
        const b = document.createElement("button");
        b.type = "button"; b.className = "emerald-btn"; b.style.width = "100%"; b.style.fontSize = "14px";
        b.textContent = justSolved ? `✨ Weiter erkunden (+${isStoryArc ? 85 : 45} XP)` : "✨ Weiter erkunden";
        b.addEventListener("click", closeSceneTask);
        ow.appendChild(b);
      } else {
        node.options.forEach((opt) => {
          const b = document.createElement("button");
          b.type = "button"; b.className = "choice-btn";
          b.innerHTML = `<span class="ar-text" style="font-size:20px;font-weight:700;color:#211408" lang="ar" dir="rtl">${fmtAr(opt.arabic_vocalized)}</span>${showGerman ? `<span style="font-size:12px;font-weight:600;color:#634f3a">${opt.german_hint}</span>` : ""}`;
          b.addEventListener("click", () => {
            stopReadAlong();
            if (opt.is_correct) {
              playChime([587.33, 880]);
              if (opt.reward_vocab_id) addToSrsDeck(opt.reward_vocab_id);
              const nodeKey = `${dlgId}:${nid}`;
              if (!state.solvedDialogs.has(dlgId) && !state.answeredDlgNodes.has(nodeKey)) {
                state.answeredDlgNodes.add(nodeKey);
                state.xp += 20; persistSave(); updateUI();
              }
              openSceneDialogue(dlgId, opt.next_node_id, opt.feedback_de, false);
            } else {
              playChime([440, 392]);
              openSceneDialogue(dlgId, nid, opt.feedback_de, revealDe);
            }
          });
          ow.appendChild(b);
        });
      }
      if (state.autoRead && !revealDe) {
        startDlgRead();
      }
    }

    function openSceneGate(gate, assembled = [], fb = "") {
      const g = (gate && gate.word) ? gate : (gate && gate.gate ? gate.gate : null);
      if (!g) return;
      gate = g;
      if (!Array.isArray(assembled)) assembled = [];
      state.activeGateWord = assembled;
      const word = assembled.join("");
      const maxLen = Array.from(gate.word).length + 3;
      openSceneTask("gate", `
        <div class="row-between">
          <div style="font-size:13px;font-weight:700;color:#f3cf7a">✦ Tor-Siegel: Bilde „${gate.de}“</div>
          <button id="sc-close" type="button" class="ghost-btn" style="font-size:12px">✕</button>
        </div>
        <div class="gate-slot-box">
          <span class="ar-text" style="font-size:30px;font-weight:700;color:#ccffff;letter-spacing:4px" lang="ar" dir="rtl">${word || "؟ ؟ ؟"}</span>
        </div>
        <div id="g-tiles" class="row-center"></div>
        ${fb ? `<div class="fb-pill">${fb}</div>` : ""}
        <div class="row-between">
          <button id="g-back" type="button" class="ghost-btn" style="font-size:12px" aria-label="Letzten Buchstaben loeschen" title="Letzten Buchstaben loeschen">⌫</button>
          <button id="g-clr" type="button" class="ghost-btn" style="font-size:12px">Leeren</button>
          <button id="g-chk" type="button" class="gold-btn" style="font-size:13px;flex:1">Tor oeffnen</button>
        </div>
      `);
      document.getElementById("sc-close").addEventListener("click", closeSceneTask);
      const tw = document.getElementById("g-tiles");
      gate.tiles.forEach((ch) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "stone-medallion ar-text";
        b.setAttribute("lang", "ar"); b.setAttribute("dir", "rtl"); b.textContent = ch;
        b.addEventListener("click", () => {
          if (assembled.length >= maxLen) return;
          openSceneGate(gate, [...assembled, ch], "");
        });
        tw.appendChild(b);
      });
      document.getElementById("g-back").addEventListener("click", () => openSceneGate(gate, assembled.slice(0, -1), ""));
      document.getElementById("g-clr").addEventListener("click", () => openSceneGate(gate, [], ""));
      document.getElementById("g-chk").addEventListener("click", () => {
        if (word === gate.word) {
          const firstTime = !state.openGates.has(gate.id);
          state.openGates.add(gate.id);
          if (firstTime) { state.xp += 80; state.coins += 35; }
          playChime([261.63, 329.63, 392, 523.25]);
          const anc = REGIONS[state.regionId].anchors?.gate;
          if (anc) {
            spawnAnchorBurst(anc[0], anc[1], firstTime ? `✦ ${gate.vow} +80 XP!` : `✦ ${gate.vow}`, "#64e8e0");
            triggerFalconCelebration(anc[0], anc[1]);
          }
          showToast(firstTime ? `Tor geoeffnet! ${gate.vow} = ${gate.de} (+80 XP)` : `Tor ${gate.vow} geoeffnet!`);
          persistSave(); updateUI(); closeSceneTask();
        } else {
          playChime([440, 392]);
          openSceneGate(gate, assembled, `Gesucht: ${gate.vow} (${gate.de})`);
        }
      });
    }

    function openSceneCooking(recId, stepIdx, fb, justEarned = false) {
      const rec = DATA.recipes.find((r) => r.id === recId) || DATA.recipes[0];
      const done = stepIdx >= rec.steps.length;
      const step = done ? null : rec.steps[stepIdx];
      openSceneTask("cooking", `
        <div class="row-between">
          <div style="font-weight:700;font-size:14px;color:#f6d482">🫖 ${rec.name_de} <span class="ar-text" style="font-size:17px;margin-left:4px" lang="ar" dir="rtl">${fmtAr(rec.name_ar)}</span></div>
          <button id="sc-close" type="button" class="ghost-btn" style="font-size:12px">✕</button>
        </div>
        <div class="h-scroll-row">${DATA.recipes.map((r) => `<button data-rid="${r.id}" type="button" class="rec-pick pill-chip ${r.id === rec.id ? "active" : ""}">${state.cookedRecipes.has(r.id) ? "✓ " : ""}${r.name_de}</button>`).join("")}</div>
        ${done ? `<div class="card-ok">Wunderbar gekocht!${justEarned ? ` (+${rec.reward_xp} XP)` : " (Meisterhaft wiederholt!)"}</div>` : `
          <div class="card-box" style="text-align:center;padding:10px 12px">
            <div style="font-size:11px;color:#c9bfa9">Schritt ${stepIdx + 1}/${rec.steps.length}</div>
            <div class="ar-text" style="font-size:21px;font-weight:700;color:#fff6dc;margin-top:2px" lang="ar" dir="rtl">${fmtAr(step.instruction_ar)}</div>
          </div>
          ${fb ? `<div class="fb-pill">${fb}</div>` : ""}
          <div id="cook-choices" class="stack-sm"></div>`}
      `);
      document.getElementById("sc-close").addEventListener("click", closeSceneTask);
      document.querySelectorAll(".rec-pick").forEach((b) => b.addEventListener("click", () => openSceneCooking(b.dataset.rid, 0, "")));
      if (!done) {
        const cw = document.getElementById("cook-choices");
        step.choices.forEach((c) => {
          const b = document.createElement("button");
          b.type = "button"; b.className = "choice-btn";
          b.innerHTML = `<span class="ar-text" style="font-size:18px;font-weight:700;color:#fff6dc" lang="ar" dir="rtl">${fmtAr(c.label_ar)}</span><span style="font-size:12px;color:#d6ccb6">${c.label_de}</span>`;
          b.addEventListener("click", () => {
            if (c.id === step.expected_action) {
              playChime([587.33, 880]);
              let earned = false;
              if (stepIdx + 1 >= rec.steps.length && !state.cookedRecipes.has(rec.id)) {
                earned = true;
                state.cookedRecipes.add(rec.id); state.xp += rec.reward_xp; state.coins += 25;
                persistSave(); updateUI();
              }
              openSceneCooking(rec.id, stepIdx + 1, "Richtig!", earned);
            } else {
              playChime([440, 392]);
              openSceneCooking(rec.id, stepIdx, step.wrong_feedback_de);
            }
          });
          cw.appendChild(b);
        });
      }
    }

    function openSceneHouse() {
      openSceneTask("house", `
        <div class="row-between">
          <div style="font-weight:700;font-size:14px;color:#f6d482">🏡 Dein Oasenhaus · 🪙 ${state.coins}</div>
          <button id="sc-close" type="button" class="ghost-btn" style="font-size:12px">✕</button>
        </div>
        <div id="furn-grid" class="grid-2"></div>
      `);
      document.getElementById("sc-close").addEventListener("click", closeSceneTask);
      const fg = document.getElementById("furn-grid");
      DATA.furniture.forEach((f) => {
        const placed = state.placedFurniture.has(f.id);
        const b = document.createElement("button");
        b.type = "button";
        b.className = `tile-btn ${placed ? "done" : ""}`;
        b.innerHTML = `<div class="ar-text" style="font-size:18px;font-weight:700;color:#fff6dc" lang="ar" dir="rtl">${fmtAr(f.name_ar)}</div><div style="font-size:12px;font-weight:600">${f.name_de}</div><div style="font-size:11px;color:#f3cf7a;margin-top:2px">${placed ? "✓ Platziert" : `🪙 ${f.price_coins}`}</div>`;
        b.addEventListener("click", () => {
          if (placed) { speakArabic(f.name_ar); return; }
          if (state.coins >= f.price_coins) {
            state.coins -= f.price_coins; state.placedFurniture.add(f.id); state.xp += 35;
            playChime([987.77, 1318.51]); speakArabic(f.name_ar);
            persistSave(); updateUI(); openSceneHouse();
          } else { playChime([440, 392]); showToast(`Braucht ${f.price_coins} Muenzen`); }
        });
        fg.appendChild(b);
      });
    }

    // =========================================================================
    // 7 NEUE IN-SCENE-MINISPIELE (v1.8.0 – ALLE 18 REGIONEN VOLL BESTUECKT)
    // =========================================================================
    function finishRegionMinigame(mgId, spId, xpGain, coinGain, titleDe) {
      const first = !state.solvedMinigames.has(mgId);
      state.solvedMinigames.add(mgId);
      if (first) {
        state.xp += xpGain; state.coins += coinGain;
        const obj = getRegionObjects().find((o) => o.id === spId);
        if (obj) {
          spawnAnchorBurst(obj.nx, obj.ny, `+${xpGain} XP · +${coinGain} 🪙`, "#8cf5b8");
          triggerFalconCelebration(obj.nx, obj.ny);
        }
        recordDaily("discover", 1);
      }
      playChime([523.25, 659.25, 783.99, 1046.5]);
      persistSave(); updateUI();
      showToast(first ? `${titleDe} gemeistert! +${xpGain} XP, +${coinGain} 🪙` : `${titleDe} erneut abgeschlossen!`);
      closeSceneTask();
    }

    const CARGO_ROUNDS = [
      { promptDe: "Auftrag 1/3: Belade das Kamel mit „drei Holzkisten“!", arHint: "ثَلَاثَةُ صَنَادِيقَ", vocabId: "voc_v18_kar_sanduq",
        choices: [
          { ar: "ثَلَاثَةُ صَنَادِيقَ", de: "drei Kisten", ok: true },
          { ar: "جَمَلٌ وَاحِدٌ", de: "ein Kamel", ok: false },
          { ar: "خَمْسُ سُفُنٍ", de: "fuenf Schiffe", ok: false }
        ] },
      { promptDe: "Auftrag 2/3: Packe „Proviant fuer die Reise“ (Datteln & Wasser)!", arHint: "زَادُ السَّفَرِ", vocabId: "voc_v18_kar_zadu",
        choices: [
          { ar: "زَادُ السَّفَرِ", de: "Reiseproviant", ok: true },
          { ar: "مِرْسَاةُ البَحْرِ", de: "Schiffsanker", ok: false },
          { ar: "مِطْرَقَةُ الحَدَّادِ", de: "Schmiedehammer", ok: false }
        ] },
      { promptDe: "Auftrag 3/3: Pruefe die „Frachtliste der Karawane“!", arHint: "قَائِمَةُ القَافِلَةِ", vocabId: "voc_v18_kar_qaima",
        choices: [
          { ar: "قَائِمَةُ القَافِلَةِ", de: "Karawanen-Liste", ok: true },
          { ar: "فِنَاءُ الجَامِعَةِ", de: "Universitaetshof", ok: false },
          { ar: "غُيُومُ الجَبَلِ", de: "Bergwolken", ok: false }
        ] }
    ];
    function openSceneCargo(roundIdx = 0, fb = "") {
      if (roundIdx >= CARGO_ROUNDS.length) {
        finishRegionMinigame("cargo", "sp_cargo", 65, 35, "Karawanen-Frachtliste");
        return;
      }
      const r = CARGO_ROUNDS[roundIdx];
      openSceneTask("cargo", `
        <div class="row-between">
          <div>
            <div style="font-size:11px;font-weight:700;color:#e5be6d;text-transform:uppercase">🐫 Karawanen-Frachtliste · Runde ${roundIdx + 1}/${CARGO_ROUNDS.length}</div>
            <div style="font-size:13px;color:#fff6dc;margin-top:2px">${r.promptDe}</div>
          </div>
          <div class="row-wrap">
            <button id="cg-spk" type="button" class="ghost-btn" style="font-size:12px">🔊</button>
            <button id="sc-close" type="button" class="ghost-btn" style="font-size:12px">✕</button>
          </div>
        </div>
        ${fb ? `<div class="fb-pill">${fb}</div>` : ""}
        <div id="cg-opts" class="stack-sm"></div>
      `);
      document.getElementById("sc-close").addEventListener("click", closeSceneTask);
      document.getElementById("cg-spk").addEventListener("click", () => speakArabic(r.arHint, false, r.vocabId));
      const wrap = document.getElementById("cg-opts");
      r.choices.forEach((c) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "choice-btn";
        b.innerHTML = `<span class="ar-text" style="font-size:19px;font-weight:700;color:#fff6dc" lang="ar" dir="rtl">${fmtAr(c.ar)}</span>${state.immersion ? "" : `<span style="font-size:12px;color:#d6ccb6">${c.de}</span>`}`;
        b.addEventListener("click", () => {
          if (c.ok) {
            playChime([587.33, 880]); speakArabic(c.ar, false); addToSrsDeck(r.vocabId);
            openSceneCargo(roundIdx + 1, "✓ Korrekt verladen!");
          } else {
            playChime([440, 392]);
            openSceneCargo(roundIdx, `Nicht ganz – das war „${c.de}“. Versuch es noch einmal!`);
          }
        });
        wrap.appendChild(b);
      });
    }

    const HARVEST_ROUNDS = [
      { sg: "شَجَرَةٌ", de: "Baum → Baeume (Plural)", pl: "أَشْجَارٌ", vocabId: "voc_v18_gar_shajara",
        opts: ["أَشْجَارٌ", "بِحَارٌ", "سُفُنٌ", "قِمَمٌ"] },
      { sg: "زَهْرَةٌ", de: "Bluete → Blueten (Plural)", pl: "أَزْهَارٌ", vocabId: "voc_v16_zahra",
        opts: ["أَزْهَارٌ", "أَحْجَارٌ", "جِمَالٌ", "أَعْمِدَةٌ"] },
      { sg: "وَرَقَةٌ", de: "Blatt → Blaetter (Plural)", pl: "أَوْرَاقٌ", vocabId: "voc_v18_gar_waraqa",
        opts: ["أَوْرَاقٌ", "أَمْوَاجٌ", "خِيَامٌ", "جُسُورٌ"] },
      { sg: "عُصْفُورٌ", de: "Vogel → Voegel (Plural)", pl: "عَصَافِيرُ", vocabId: "voc_v18_gar_usfur",
        opts: ["عَصَافِيرُ", "صَنَادِيقُ", "فَوَانِيسُ", "نَوَافِيرُ"] }
    ];
    function openSceneHarvest(roundIdx = 0, fb = "") {
      if (roundIdx >= HARVEST_ROUNDS.length) {
        finishRegionMinigame("harvest", "sp_harvest", 70, 35, "Granatapfel-Ernte");
        return;
      }
      const r = HARVEST_ROUNDS[roundIdx];
      openSceneTask("harvest", `
        <div class="row-between">
          <div>
            <div style="font-size:11px;font-weight:700;color:#7de8a8;text-transform:uppercase">🌿 Granatapfel-Ernte (Singular → Plural) · ${roundIdx + 1}/${HARVEST_ROUNDS.length}</div>
            <div style="font-size:13px;color:#fff6dc;margin-top:2px">${r.de}</div>
          </div>
          <div class="row-wrap">
            <button id="hv-spk" type="button" class="ghost-btn" style="font-size:12px">🔊</button>
            <button id="sc-close" type="button" class="ghost-btn" style="font-size:12px">✕</button>
          </div>
        </div>
        <div class="pill-box" style="text-align:center;padding:8px">
          <div style="font-size:11px;color:#d6ccb6">Einzahl (المُفْرَدُ)</div>
          <div class="ar-text" style="font-size:28px;font-weight:700;color:#ffe699" lang="ar" dir="rtl">${fmtAr(r.sg)}</div>
        </div>
        ${fb ? `<div class="fb-pill">${fb}</div>` : ""}
        <div id="hv-opts" class="grid-2"></div>
      `);
      document.getElementById("sc-close").addEventListener("click", closeSceneTask);
      document.getElementById("hv-spk").addEventListener("click", () => speakArabic(r.sg, false, r.vocabId));
      const wrap = document.getElementById("hv-opts");
      r.opts.forEach((opt) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "tile-btn ar-text";
        b.style.fontSize = "22px"; b.style.fontWeight = "700"; b.lang = "ar"; b.dir = "rtl";
        b.textContent = fmtAr(opt);
        b.addEventListener("click", () => {
          if (opt === r.pl) {
            playChime([587.33, 880]); speakArabic(opt); addToSrsDeck(r.vocabId);
            openSceneHarvest(roundIdx + 1, `✓ Perfekt! ${fmtAr(r.sg)} → ${fmtAr(r.pl)}`);
          } else {
            playChime([440, 392]);
            openSceneHarvest(roundIdx, `Achte auf die 3 Wurzelkonsonanten von ${fmtAr(r.sg)}!`);
          }
        });
        wrap.appendChild(b);
      });
    }

    const WEATHER_ROUNDS = [
      { promptDe: "Wo schweben die Wolken im Verhaeltnis zum Bergdorf?", arClue: "تَقَعُ القَرْيَةُ ___ السَّحَابِ", expected: "فَوْقَ",
        vocabId: "voc_v18_ber_fawqa",
        opts: [{ ar: "فَوْقَ", de: "ueber" }, { ar: "تَحْتَ", de: "unter" }, { ar: "دَاخِلَ", de: "innerhalb" }] },
      { promptDe: "Wo fliesst die kuehle Bergquelle?", arClue: "يَجْرِي النَّبْعُ ___ الصُّخُورِ", expected: "تَحْتَ",
        vocabId: "voc_v18_ber_tahta",
        opts: [{ ar: "تَحْتَ", de: "unter" }, { ar: "فَوْقَ", de: "ueber" }, { ar: "قَبْلَ", de: "vor (Zeit)" }] },
      { promptDe: "Wo fuehrt der steinerne Bergpfad hindurch?", arClue: "يَمُرُّ المَمَرُّ ___ جَبَلَيْنِ", expected: "بَيْنَ",
        vocabId: "voc_v18_ber_bayna",
        opts: [{ ar: "بَيْنَ", de: "zwischen" }, { ar: "مِنْ", de: "aus" }, { ar: "عِنْدَ", de: "bei" }] }
    ];
    function openSceneWeather(roundIdx = 0, fb = "") {
      if (roundIdx >= WEATHER_ROUNDS.length) {
        finishRegionMinigame("weather", "sp_weather", 70, 35, "Wetter- & Berg-Chronik");
        return;
      }
      const r = WEATHER_ROUNDS[roundIdx];
      openSceneTask("weather", `
        <div class="row-between">
          <div>
            <div style="font-size:11px;font-weight:700;color:#8ad4ff;text-transform:uppercase">⛰️ Wetter- & Berg-Chronik · ${roundIdx + 1}/${WEATHER_ROUNDS.length}</div>
            <div style="font-size:13px;color:#fff6dc;margin-top:2px">${r.promptDe}</div>
          </div>
          <button id="sc-close" type="button" class="ghost-btn" style="font-size:12px">✕</button>
        </div>
        <div class="pill-box ar-text" style="font-size:21px;font-weight:700;color:#fff6dc;text-align:center" lang="ar" dir="rtl">${fmtAr(r.arClue)}</div>
        ${fb ? `<div class="fb-pill">${fb}</div>` : ""}
        <div id="wt-opts" class="grid-3"></div>
      `);
      document.getElementById("sc-close").addEventListener("click", closeSceneTask);
      const wrap = document.getElementById("wt-opts");
      r.opts.forEach((o) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "tile-btn";
        b.innerHTML = `<div class="ar-text" style="font-size:22px;font-weight:700;color:#fff6dc" lang="ar" dir="rtl">${fmtAr(o.ar)}</div>${state.immersion ? "" : `<div style="font-size:11px;color:#d6ccb6">${o.de}</div>`}`;
        b.addEventListener("click", () => {
          if (o.ar === r.expected) {
            playChime([587.33, 880]); speakArabic(r.arClue.replace("___", o.ar)); addToSrsDeck(r.vocabId);
            openSceneWeather(roundIdx + 1, `✓ Genau! ${fmtAr(o.ar)} (${o.de})`);
          } else {
            playChime([440, 392]);
            openSceneWeather(roundIdx, `Nicht ganz – ${fmtAr(o.ar)} bedeutet „${o.de}“.`);
          }
        });
        wrap.appendChild(b);
      });
    }

    const ANTONYM_ROUNDS = [
      { word: "نُورٌ", de: "Licht ↔ ?", expected: "ظَلَامٌ", vocabId: "voc_v18_sal_zalam",
        opts: [{ ar: "ظَلَامٌ", de: "Dunkelheit" }, { ar: "رَمْلٌ", de: "Sand" }, { ar: "قَارِبٌ", de: "Boot" }] },
      { word: "مَالِحٌ", de: "salzig ↔ ?", expected: "عَذْبٌ", vocabId: "voc_v18_sal_adhb",
        opts: [{ ar: "عَذْبٌ", de: "suess / frisch" }, { ar: "مَلِكٌ", de: "Koenig" }, { ar: "صَخْرٌ", de: "Fels" }] },
      { word: "شُرُوقٌ", de: "Sonnenaufgang ↔ ?", expected: "غُرُوبٌ", vocabId: "voc_v18_sal_ghurub",
        opts: [{ ar: "غُرُوبٌ", de: "Sonnenuntergang" }, { ar: "ضَبَابٌ", de: "Nebel" }, { ar: "مَطَرٌ", de: "Regen" }] },
      { word: "كَبِيرٌ", de: "gross ↔ ?", expected: "صَغِيرٌ", vocabId: "voc_v18_sal_didd",
        opts: [{ ar: "صَغِيرٌ", de: "klein" }, { ar: "جَدِيدٌ", de: "neu" }, { ar: "طَوِيلٌ", de: "lang" }] }
    ];
    function openSceneAntonyms(roundIdx = 0, fb = "") {
      if (roundIdx >= ANTONYM_ROUNDS.length) {
        finishRegionMinigame("antonyms", "sp_antonyms", 75, 40, "Spiegel-Gegensaetze");
        return;
      }
      const r = ANTONYM_ROUNDS[roundIdx];
      openSceneTask("antonyms", `
        <div class="row-between">
          <div>
            <div style="font-size:11px;font-weight:700;color:#e8b4ff;text-transform:uppercase">🪞 Spiegel-Gegensaetze (الأَضْدَادُ) · ${roundIdx + 1}/${ANTONYM_ROUNDS.length}</div>
            <div style="font-size:13px;color:#fff6dc;margin-top:2px">Finde das arabische Gegenteil: ${r.de}</div>
          </div>
          <div class="row-wrap">
            <button id="an-spk" type="button" class="ghost-btn" style="font-size:12px">🔊</button>
            <button id="sc-close" type="button" class="ghost-btn" style="font-size:12px">✕</button>
          </div>
        </div>
        <div class="pill-box" style="text-align:center;padding:8px">
          <div class="ar-text" style="font-size:28px;font-weight:700;color:#f6d482" lang="ar" dir="rtl">${fmtAr(r.word)} ↔ ؟</div>
        </div>
        ${fb ? `<div class="fb-pill">${fb}</div>` : ""}
        <div id="an-opts" class="grid-3"></div>
      `);
      document.getElementById("sc-close").addEventListener("click", closeSceneTask);
      document.getElementById("an-spk").addEventListener("click", () => speakArabic(r.word));
      const wrap = document.getElementById("an-opts");
      r.opts.forEach((o) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "tile-btn";
        b.innerHTML = `<div class="ar-text" style="font-size:21px;font-weight:700;color:#fff6dc" lang="ar" dir="rtl">${fmtAr(o.ar)}</div>${state.immersion ? "" : `<div style="font-size:11px;color:#d6ccb6">${o.de}</div>`}`;
        b.addEventListener("click", () => {
          if (o.ar === r.expected) {
            playChime([587.33, 880]); speakArabic(o.ar, false); addToSrsDeck(r.vocabId);
            openSceneAntonyms(roundIdx + 1, `✓ Spiegelbild perfekt: ${fmtAr(r.word)} ↔ ${fmtAr(o.ar)}`);
          } else {
            playChime([440, 392]);
            openSceneAntonyms(roundIdx, `${fmtAr(o.ar)} bedeutet „${o.de}“ – suche das echte Gegenteil!`);
          }
        });
        wrap.appendChild(b);
      });
    }

    const DEBATE_ROUNDS = [
      { thesisDe: "Ich lese viel, WEIL Wissen Licht ist.", arClue: "أَقْرَأُ كَثِيرًا ___ المَعْرِفَةَ نُورٌ.", expected: "لِأَنَّ", vocabId: "voc_v18_uni_lianna",
        opts: [{ ar: "لِأَنَّ", de: "weil" }, { ar: "رَغْمَ", de: "trotz" }, { ar: "قَبْلَ", de: "bevor" }] },
      { thesisDe: "Der Student forschte weiter TROTZ der Schwierigkeiten.", arClue: "وَاصَلَ الطَّالِبُ البَحْثَ ___ الصُّعُوبَاتِ.", expected: "رَغْمَ", vocabId: "voc_v18_uni_raghma",
        opts: [{ ar: "رَغْمَ", de: "trotz" }, { ar: "لِأَنَّ", de: "weil" }, { ar: "أَوْ", de: "oder" }] },
      { thesisDe: "Nahw untersucht den Satzbau, ABER Sarf untersucht die Wortwurzeln.", arClue: "النَّحْوُ يَدْرُسُ الجُمْلَةَ، ___ الصَّرْفَ يَدْرُسُ الجِذْرَ.", expected: "وَلٰكِنَّ", vocabId: "voc_v18_uni_sarf",
        opts: [{ ar: "وَلٰكِنَّ", de: "aber / jedoch" }, { ar: "لِكَيْ", de: "damit" }, { ar: "مُنْذُ", de: "seit" }] }
    ];
    function openSceneDebate(roundIdx = 0, fb = "") {
      if (roundIdx >= DEBATE_ROUNDS.length) {
        finishRegionMinigame("debate", "sp_debate", 85, 45, "Schriftrollen-Debatte");
        return;
      }
      const r = DEBATE_ROUNDS[roundIdx];
      openSceneTask("debate", `
        <div class="row-between">
          <div>
            <div style="font-size:11px;font-weight:700;color:#7de8a8;text-transform:uppercase">📜 Schriftrollen-Debatte (B2 Konnektoren) · ${roundIdx + 1}/${DEBATE_ROUNDS.length}</div>
            <div style="font-size:13px;color:#fff6dc;margin-top:2px">${r.thesisDe}</div>
          </div>
          <button id="sc-close" type="button" class="ghost-btn" style="font-size:12px">✕</button>
        </div>
        <div class="pill-box ar-text" style="font-size:20px;font-weight:700;color:#fff6dc;text-align:center" lang="ar" dir="rtl">${fmtAr(r.arClue)}</div>
        ${fb ? `<div class="fb-pill">${fb}</div>` : ""}
        <div id="db-opts" class="grid-3"></div>
      `);
      document.getElementById("sc-close").addEventListener("click", closeSceneTask);
      const wrap = document.getElementById("db-opts");
      r.opts.forEach((o) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "tile-btn";
        b.innerHTML = `<div class="ar-text" style="font-size:21px;font-weight:700;color:#fff6dc" lang="ar" dir="rtl">${fmtAr(o.ar)}</div>${state.immersion ? "" : `<div style="font-size:11px;color:#d6ccb6">${o.de}</div>`}`;
        b.addEventListener("click", () => {
          if (o.ar === r.expected) {
            playChime([587.33, 880]); speakArabic(r.arClue.replace("___", o.ar)); addToSrsDeck(r.vocabId);
            openSceneDebate(roundIdx + 1, `✓ Ueberzeugendes Argument mit ${fmtAr(o.ar)}!`);
          } else {
            playChime([440, 392]);
            openSceneDebate(roundIdx, `${fmtAr(o.ar)} heisst „${o.de}“ – pruefe die Logik der These!`);
          }
        });
        wrap.appendChild(b);
      });
    }

    const ECHO_ROUNDS = [
      { clipId: "echo_1", ar: "السَّلَامُ عَلَيْكُمْ، أَنَا مُسَافِرٌ فِي أَرَابِيَا", tr: "as-salāmu ʿalaykum, anā musāfirun fī arābiyā",
        opts: [
          { de: "Friede sei mit euch, ich bin ein Reisender in Arabia.", ok: true },
          { de: "Der Markt schliesst heute am Abend.", ok: false },
          { de: "Das Wasser im Salzsee ist sehr salzig.", ok: false }
        ] },
      { clipId: "echo_2", ar: "أُرِيدُ مَاءً بَارِدًا وَشَايًا بِالنَّعْنَاعِ مِنْ فَضْلِكَ", tr: "urīdu māʾan bāridan wa-šāyan bi-n-naʿnāʿi min faḍlik",
        opts: [
          { de: "Ich moechte kuehles Wasser und Minztee, bitte.", ok: true },
          { de: "Ich habe meine Reisetasche verloren.", ok: false },
          { de: "Die Sterne leuchten ueber dem Observatorium.", ok: false }
        ] },
      { clipId: "echo_3", ar: "أَيْنَ الطَّرِيقُ إِلَى الجَامِعَةِ القَدِيمَةِ؟", tr: "ayna ṭ-ṭarīqu ilā l-ǧāmiʿati l-qadīma?",
        opts: [
          { de: "Wo ist der Weg zur Alten Universitaet?", ok: true },
          { de: "Wie viel kostet der goldene Safran?", ok: false },
          { de: "Wir tauchen nach Perlen im klaren Meer.", ok: false }
        ] }
    ];
    function openSceneEcho(roundIdx = 0, revealAr = false, fb = "") {
      if (roundIdx >= ECHO_ROUNDS.length) {
        finishRegionMinigame("echo", "sp_echo", 90, 45, "Echo-Hoerspiel");
        return;
      }
      const r = ECHO_ROUNDS[roundIdx];
      openSceneTask("echo", `
        <div class="row-between">
          <div>
            <div style="font-size:11px;font-weight:700;color:#ffaa88;text-transform:uppercase">🔊 Echo-Hoerspiel (Hoerverstaendnis) · ${roundIdx + 1}/${ECHO_ROUNDS.length}</div>
            <div style="font-size:12px;color:#d6ccb6">Lausche dem Echo aus der Felsschlucht und waehle die richtige Bedeutung!</div>
          </div>
          <button id="sc-close" type="button" class="ghost-btn" style="font-size:12px">✕</button>
        </div>
        <div class="pill-box row-between" style="flex-wrap:wrap;gap:8px">
          <div class="row-wrap">
            <button id="ec-play" type="button" class="gold-btn" style="font-size:12px">🔊 Echo abspielen</button>
            <button id="ec-slow" type="button" class="ghost-btn" style="font-size:12px">🐢 Langsam</button>
          </div>
          <button id="ec-rev" type="button" class="pill-chip" style="font-size:11px">${revealAr ? "Text verbergen" : "👁️ Arabisch zeigen"}</button>
        </div>
        ${revealAr ? `<div class="pill-box" style="text-align:center"><div class="ar-text" style="font-size:19px;font-weight:700;color:#fff6dc" lang="ar" dir="rtl">${fmtAr(r.ar)}</div><div style="font-size:11px;color:#d6ccb6">${r.tr}</div></div>` : ""}
        ${fb ? `<div class="fb-pill">${fb}</div>` : ""}
        <div id="ec-opts" class="stack-sm"></div>
      `);
      document.getElementById("sc-close").addEventListener("click", closeSceneTask);
      document.getElementById("ec-play").addEventListener("click", () => speakArabic(r.ar, false, r.clipId));
      document.getElementById("ec-slow").addEventListener("click", () => speakArabic(r.ar, true, r.clipId));
      document.getElementById("ec-rev").addEventListener("click", () => openSceneEcho(roundIdx, !revealAr, fb));
      // Beim ersten Oeffnen einer neuen Runde automatisch das Echo abspielen
      if (!fb && !revealAr) speakArabic(r.ar, false, r.clipId);
      const wrap = document.getElementById("ec-opts");
      r.opts.forEach((o) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "choice-btn";
        b.innerHTML = `<span style="font-size:13px;font-weight:600;color:#fff6dc">${o.de}</span>`;
        b.addEventListener("click", () => {
          if (o.ok) {
            playChime([587.33, 880]); addToSrsDeck("voc_v18_schl_istima");
            openSceneEcho(roundIdx + 1, false, "✓ Klar verstanden!");
          } else {
            playChime([440, 392]);
            openSceneEcho(roundIdx, revealAr, "Hoere noch einmal langsam (🐢) hin – achte auf Schluesselwoerter!");
          }
        });
        wrap.appendChild(b);
      });
    }

    const BRIDGE_SENTENCE_IDS = ["sent_a2_1", "sent_b2_4", "sent_c1_1"];
    function openSceneSentenceBridge(stepIdx = 0, built = [], fb = "") {
      if (stepIdx >= BRIDGE_SENTENCE_IDS.length) {
        finishRegionMinigame("sentence_bridge", "sp_sentence_bridge", 110, 60, "Satzbau-Bruecke");
        return;
      }
      const p = SENTENCE_PUZZLES.find((s) => s.id === BRIDGE_SENTENCE_IDS[stepIdx]) || SENTENCE_PUZZLES[stepIdx % SENTENCE_PUZZLES.length];
      const usedSet = new Set(built);
      const assembledWords = built.map((ti) => p.tiles[ti]);
      openSceneTask("sentence_bridge", `
        <div class="row-between">
          <div>
            <div style="font-size:11px;font-weight:700;color:#f6d482;text-transform:uppercase">🌉 Satzbau-Bruecke (${p.cefr} · ${p.structure_de}) · Stein ${stepIdx + 1}/${BRIDGE_SENTENCE_IDS.length}</div>
            <div style="font-size:13px;color:#fff6dc;margin-top:2px">Bilde: „${p.de}“</div>
          </div>
          <button id="sc-close" type="button" class="ghost-btn" style="font-size:12px">✕</button>
        </div>
        <div class="pill-box ar-text" style="font-size:21px;font-weight:700;color:#ffe699;min-height:46px;display:flex;align-items:center;justify-content:center" lang="ar" dir="rtl">
          ${assembledWords.length ? fmtAr(assembledWords.join(" ")) : "… Wortbausteine antippen …"}
        </div>
        ${fb ? `<div class="fb-pill">${fb}</div>` : ""}
        <div id="sb-tiles" class="row-wrap" style="justify-content:center"></div>
        <div class="row-between">
          <div class="row-wrap">
            <button id="sb-undo" type="button" class="ghost-btn" style="font-size:12px" ${built.length ? "" : "disabled"}>⌫</button>
            <button id="sb-clr" type="button" class="ghost-btn" style="font-size:12px">Neu</button>
          </div>
          <button id="sb-chk" type="button" class="gold-btn" style="font-size:12px">Brueckenstein legen ✓</button>
        </div>
      `);
      document.getElementById("sc-close").addEventListener("click", closeSceneTask);
      const tw = document.getElementById("sb-tiles");
      p.tiles.forEach((tok, idx) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = `tile-btn ar-text ${usedSet.has(idx) ? "btn-used" : ""}`;
        b.style.fontSize = "19px"; b.style.fontWeight = "700"; b.lang = "ar"; b.dir = "rtl";
        b.textContent = fmtAr(tok);
        b.addEventListener("click", () => {
          if (usedSet.has(idx)) return;
          playChime([523.25]); speakArabic(tok);
          openSceneSentenceBridge(stepIdx, [...built, idx], "");
        });
        tw.appendChild(b);
      });
      document.getElementById("sb-undo").addEventListener("click", () => { if (built.length) openSceneSentenceBridge(stepIdx, built.slice(0, -1), ""); });
      document.getElementById("sb-clr").addEventListener("click", () => openSceneSentenceBridge(stepIdx, [], ""));
      document.getElementById("sb-chk").addEventListener("click", () => {
        if (assembledWords.join(" ") === p.expected.join(" ")) {
          state.solvedSentences.add(p.id);
          playChime([587.33, 880, 1046.5]); speakArabic(p.expected.join(" "));
          openSceneSentenceBridge(stepIdx + 1, [], `✓ Brueckenstein rastet ein! ${p.tip_de}`);
        } else {
          playChime([440, 392]);
          openSceneSentenceBridge(stepIdx, [], `Tipp: ${p.tip_de}`);
        }
      });
    }

    // =========================================================================
    // WELTKARTE & REISEKODEX-DIALOG (SAUBER HINTER DEN RUNDEN ICONS VERSTECKT)
    // =========================================================================
