// ARABIA v1.8.0 – World Map, Writing, Library, Verb Trainer, Sentence Builder & Codex
    function regionProgress(r) {
      let done = 0, total = 0;
      (r.letterIds || []).forEach((id) => { total++; if (state.discovered.has(id)) done++; });
      (r.npcs || []).forEach((id) => { total++; if (state.solvedDialogs.has(id)) done++; });
      (r.hotspots || []).forEach((hs) => { total++; if (state.foundHotspots.has(hs.id)) done++; });
      ["bargain", "apothecary", "compass", "pearls", "engraving", "astrolabe"].forEach((mg) => {
        if (r.special?.includes(mg)) { total++; if (state.solvedMinigames.has(mg)) done++; }
      });
      if (r.gate) { total++; if (state.openGates.has(r.gate.id)) done++; }
      return { done, total, pct: Math.round((done / Math.max(1, total)) * 100) };
    }

    function openWorldMapModal(cefrGroup = "ALL") {
      const grp = typeof cefrGroup === "string" ? cefrGroup : "ALL";
      const allRegs = Object.values(REGIONS);
      const shown = grp === "ALL" ? allRegs : allRegs.filter((r) => r.group === grp);
      dialogTitle.textContent = `Weltkarte – ${allRegs.length} Arabische Regionen (A0–C1)`;
      const filters = [
        ["ALL", `Alle (${allRegs.length})`],
        ["A0-A2", "A0–A2"],
        ["B1-B2", "B1–B2"],
        ["C1", "B2–C1"]
      ];
      dialogBody.innerHTML = `
        <div class="row-between" style="flex-wrap:wrap">
          <div class="row-wrap">
            ${filters.map(([id, lb]) => `<button data-grp="${id}" type="button" class="map-flt ${id === grp ? "gold-btn" : "ghost-btn"}" style="font-size:11px;padding:5px 11px;border-radius:999px">${lb}</button>`).join("")}
          </div>
          <button id="btn-map-adv" type="button" class="pill-chip ${state.adventurePath ? "active" : ""}" style="font-size:11px">
            ${state.adventurePath ? "🧭 Abenteuer-Route: An" : "🗺️ Freies Erkunden"}
          </button>
        </div>
        <div class="map-grid">
          ${shown.map((r) => {
            const p = regionProgress(r);
            const stepNum = REGION_ORDER.indexOf(r.id) + 1;
            const unlocked = isRegionUnlocked(r.id);
            const prevReg = stepNum > 1 ? REGIONS[REGION_ORDER[stepNum - 2]] : null;
            return `
            <button data-rid="${r.id}" data-locked="${unlocked ? "0" : "1"}" type="button" class="map-go map-card ${r.id === state.regionId ? "current" : ""} ${unlocked ? "" : "locked"}">
              ${!unlocked ? `<span class="lock-badge">🔒 Etappe ${stepNum}</span>` : ""}
              <img src="${SCENE_URLS[r.id]}" alt="${r.name_de}" class="map-thumb" loading="lazy" />
              <div class="map-card-body">
                <div class="row-between">
                  <span style="font-size:11px;font-family:monospace;padding:2px 8px;border-radius:999px;background:rgba(229,190,109,0.2);color:#f5d589">${state.adventurePath ? `#${stepNum} · ` : ""}${r.cefr}</span>
                  <span class="ar-text" style="font-size:16px;font-weight:700;color:#f6d482" lang="ar" dir="rtl">${fmtAr(r.name_ar)}</span>
                </div>
                <div style="font-weight:700;font-size:13px">${r.name_de}</div>
                <div style="font-size:11px;color:#c9bfa9">${unlocked ? r.desc : `Schliesse erst „${prevReg?.name_de || ""}“ ab (Dialog oder Tor), um freizuschalten.`}</div>
                <div class="row-between" style="font-size:10px;color:#e5be6d;margin-top:2px">
                  <span>Fortschritt: ${p.done}/${p.total}</span>
                  <span>${p.pct}%</span>
                </div>
                <div class="prog-bar"><div class="prog-fill" style="width:${p.pct}%"></div></div>
              </div>
            </button>`;
          }).join("")}
        </div>
        <div style="padding-top:10px;border-top:1px solid rgba(229,190,109,0.22)">
          <div style="font-size:12px;color:#c9bfa9;margin-bottom:8px;font-weight:600">Orte in dieser Region direkt anspringen:</div>
          <div id="map-local-objs" class="row-wrap"></div>
        </div>`;
      document.querySelectorAll(".map-flt").forEach((b) => b.addEventListener("click", () => openWorldMapModal(b.dataset.grp)));
      document.getElementById("btn-map-adv").addEventListener("click", () => {
        state.adventurePath = !state.adventurePath;
        persistSave();
        showToast(state.adventurePath ? "🧭 Abenteuer-Route aktiviert: Schalte Region fuer Region frei!" : "🗺️ Freies Erkunden: Alle 18 Regionen offen!");
        openWorldMapModal(grp);
      });
      document.querySelectorAll(".map-go").forEach((b) => b.addEventListener("click", () => {
        if (b.dataset.locked === "1") {
          playChime([440, 392]);
          const idx = REGION_ORDER.indexOf(b.dataset.rid);
          const prev = idx > 0 ? REGIONS[REGION_ORDER[idx - 1]] : null;
          showToast(`🔒 Loese erst einen Dialog oder das Tor in „${prev?.name_de || "der Vorregion"}“!`);
          return;
        }
        switchRegion(b.dataset.rid);
      }));
      const lo = document.getElementById("map-local-objs");
      getRegionObjects().forEach((o) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "ghost-btn"; b.style.fontSize = "12px";
        b.textContent = o.kind === "hotspot" ? `✦ ${o.de}` : `${o.de}`;
        b.addEventListener("click", () => { dialog.close(); triggerAction(o.id); });
        lo.appendChild(b);
      });
      openDialogSafe();
    }

    function openWritingModal(letterId) {
      const L = LETTERS_BY_ID[letterId] || DATA.letters[1];
      dialogTitle.textContent = `RTL-Schreibtafel: ${L.name_de} (${L.form_isolated})`;
      dialogBody.innerHTML = `
        <div class="row-between" style="flex-wrap:wrap;font-size:12px">
          <span style="color:#d6ccb6">Starte am <strong>gruenen Punkt</strong> (rechts → links).</span>
          <select id="wr-sel" class="dark-select">
            ${DATA.letters.map((x) => `<option value="${x.id}" ${x.id === L.id ? "selected" : ""}>${x.order_index}. ${x.name_de} (${x.form_isolated})</option>`).join("")}
          </select>
        </div>
        <canvas id="write-canvas" width="420" height="240" class="write-board"></canvas>
        <div id="wr-fb" style="font-size:12px;text-align:center;color:#f3cf7a;min-height:18px">Zeichne den Buchstaben nach.</div>
        <div class="row-center">
          <button id="wr-clr" type="button" class="ghost-btn" style="font-size:12px">Neu</button>
          <button id="wr-eval" type="button" class="gold-btn" style="font-size:12px">Pruefen</button>
        </div>`;
      document.getElementById("wr-sel").addEventListener("change", (e) => openWritingModal(e.target.value));
      const wc = document.getElementById("write-canvas"), wctx = wc.getContext("2d");
      let strokes = [], cur = null;
      function redraw() {
        const W = wc.width, H = wc.height;
        wctx.fillStyle = "#f5ebd4"; wctx.fillRect(0, 0, W, H);
        wctx.strokeStyle = "rgba(145,118,82,0.45)"; wctx.lineWidth = 2;
        wctx.beginPath(); wctx.moveTo(16, H * 0.66); wctx.lineTo(W - 16, H * 0.66); wctx.stroke();
        L.stroke_guide.forEach((gs) => {
          wctx.strokeStyle = "rgba(202,148,48,0.55)"; wctx.lineWidth = 11; wctx.lineCap = "round"; wctx.lineJoin = "round";
          wctx.beginPath(); gs.forEach(([x, y], i) => i ? wctx.lineTo(x * W, y * H) : wctx.moveTo(x * W, y * H)); wctx.stroke();
          wctx.fillStyle = "rgba(42,148,84,0.92)"; wctx.beginPath(); wctx.arc(gs[0][0] * W, gs[0][1] * H, 7, 0, Math.PI * 2); wctx.fill();
        });
        wctx.strokeStyle = "#1d273b"; wctx.fillStyle = "#1d273b"; wctx.lineWidth = 9; wctx.lineCap = "round";
        for (const s of [...strokes, ...(cur ? [cur] : [])]) {
          if (s.length === 1) { wctx.beginPath(); wctx.arc(s[0][0] * W, s[0][1] * H, 5, 0, Math.PI * 2); wctx.fill(); }
          else if (s.length > 1) { wctx.beginPath(); s.forEach(([x, y], i) => i ? wctx.lineTo(x * W, y * H) : wctx.moveTo(x * W, y * H)); wctx.stroke(); }
        }
      }
      const npos = (e) => {
        const r = wc.getBoundingClientRect();
        return [Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))];
      };
      const finishStroke = () => { if (cur) { strokes.push(cur); cur = null; redraw(); } };
      wc.addEventListener("pointerdown", (e) => { wc.setPointerCapture(e.pointerId); cur = [npos(e)]; redraw(); });
      wc.addEventListener("pointermove", (e) => { if (!cur) return; cur.push(npos(e)); redraw(); });
      wc.addEventListener("pointerup", finishStroke);
      wc.addEventListener("pointercancel", finishStroke);
      document.getElementById("wr-clr").addEventListener("click", () => { strokes = []; cur = null; redraw(); });
      document.getElementById("wr-eval").addEventListener("click", () => {
        const fb = document.getElementById("wr-fb");
        if (!strokes.length) { fb.textContent = "Zeichne zuerst von rechts nach links."; return; }
        const upts = strokes.flat(), gpts = [];
        for (const gs of L.stroke_guide) for (let i = 0; i < gs.length; i++) {
          gpts.push(gs[i]);
          if (i + 1 < gs.length) gpts.push([(gs[i][0] + gs[i + 1][0]) / 2, (gs[i][1] + gs[i + 1][1]) / 2]);
        }
        let hits = 0;
        for (const [gx, gy] of gpts) if (upts.some(([ux, uy]) => Math.hypot(gx - ux, gy - uy) <= 0.14)) hits++;
        const pct = Math.round((hits / Math.max(1, gpts.length)) * 100);
        if (pct >= 62) {
          const firstTime = !state.written.has(L.id);
          state.written.add(L.id);
          if (firstTime) state.xp += 30;
          playChime([587.33, 880]);
          fb.textContent = firstTime ? `Ausgezeichnet! ${pct}% (+30 XP)` : `Ausgezeichnet geuebt! (${pct}%)`;
          persistSave(); updateUI();
        } else {
          playChime([440, 392]);
          fb.textContent = `Versuch (${pct}%). Folge der goldenen Linie vom gruenen Punkt.`;
        }
      });
      redraw();
      openDialogSafe();
    }

    function openLibraryModal(storyId, lensOn = null, showDe = false, fb = "") {
      const st = DATA.library_stories.find((s) => s.id === storyId) || DATA.library_stories[0];
      const vocal = lensOn === null ? (!(st.cefr === "B2" || st.cefr === "C1") || state.mode === "explorer") : Boolean(lensOn);
      const dispText = vocal ? st.text_ar_vocalized : st.text_ar_unvocalized;
      dialogTitle.textContent = `Bibliothek [${st.cefr}]: ${st.title_de}`;
      dialogBody.innerHTML = `
        <div class="row-wrap">${DATA.library_stories.map((s) => `<button data-sid="${s.id}" type="button" class="st-pick pill-chip ${s.id === st.id ? "active" : ""}">${state.restoredStories.has(s.id) ? "✓ " : ""}[${s.cefr}] ${s.title_de}</button>`).join("")}</div>
        <div class="row-wrap">
          <button id="lib-spk" type="button" class="gold-btn" style="font-size:12px">🔊 Vorlesen</button>
          <button id="lib-spd" type="button" class="ghost-btn" style="font-size:12px">${state.autoReadSpeed === "slow" ? "🐢 Langsam" : "▶ Normal"}</button>
          <button id="lib-lens" type="button" class="ghost-btn" style="font-size:12px">Leselupe: ${vocal ? "An" : "Aus"}</button>
          <button id="lib-de" type="button" class="ghost-btn" style="font-size:12px">${showDe ? "Deutsch aus" : "Deutsch an"}</button>
        </div>
        <div class="card-box stack-sm">
          <p id="lib-story-text" class="ar-text" style="font-size:21px;line-height:1.95;color:#fff8e4;margin:0" lang="ar" dir="rtl">${renderReadAlongHTML(dispText, st.text_ar_vocalized)}</p>
          <div style="font-size:11px;color:#b8ae99">💡 Tippe auf ein einzelnes arabisches Wort zum Anhören – oder lass die Geschichte von selbst vorlesen.</div>
          ${showDe ? `<p class="divider-top" style="font-size:12px;color:#d6ccb6;margin:0">${st.translation_de}</p>` : ""}
        </div>
        <p style="font-size:12px;font-weight:600;color:#f3cf7a;margin:0">${st.restoration_question_de}</p>
        ${fb ? `<div class="fb-pill">${fb}</div>` : ""}
        <div id="lib-choices" class="stack-sm"></div>`;

      const storyEl = document.getElementById("lib-story-text");
      const spkBtn = document.getElementById("lib-spk");
      const spdBtn = document.getElementById("lib-spd");
      bindReadAlongClicks(storyEl);

      function startStoryRead() {
        readAloudWithHighlight(storyEl, st.text_ar_vocalized, {
          onStateChange(playing) {
            if (!spkBtn) return;
            spkBtn.textContent = playing ? "⏹ Stopp" : "🔊 Vorlesen";
          }
        });
      }

      document.querySelectorAll(".st-pick").forEach((b) => b.addEventListener("click", () => openLibraryModal(b.dataset.sid, null, false, "")));
      document.getElementById("lib-lens").addEventListener("click", () => openLibraryModal(st.id, !vocal, showDe, fb));
      document.getElementById("lib-de").addEventListener("click", () => openLibraryModal(st.id, vocal, !showDe, fb));
      spkBtn.addEventListener("click", () => {
        if (isReadAlongActive()) stopReadAlong();
        else startStoryRead();
      });
      spdBtn.addEventListener("click", () => {
        toggleAutoReadSpeed();
        spdBtn.textContent = state.autoReadSpeed === "slow" ? "🐢 Langsam" : "▶ Normal";
        if (isReadAlongActive()) startStoryRead();
      });

      const lc = document.getElementById("lib-choices");
      st.choices.forEach((c) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "choice-btn";
        b.innerHTML = `<span class="ar-text" style="font-size:18px;font-weight:700;color:#fff6dc" lang="ar" dir="rtl">${c.ar}</span><span style="font-size:12px;color:#d6ccb6">${c.de}</span>`;
        b.addEventListener("click", () => {
          stopReadAlong();
          if (c.is_correct) {
            playChime([523.25, 659.25, 783.99, 1046.5]);
            if (typeof spawnConfettiBurst === "function") spawnConfettiBurst(28);
            if (!state.restoredStories.has(st.id)) {
              state.restoredStories.add(st.id); state.xp += st.reward_xp; state.coins += 30;
              persistSave(); updateUI();
            }
            openLibraryModal(st.id, vocal, true, "Restauriert! " + c.feedback_de);
          } else {
            playChime([440, 392]);
            openLibraryModal(st.id, vocal, showDe, "Hinweis: " + c.feedback_de);
          }
        });
        lc.appendChild(b);
      });
      openDialogSafe();
      if (state.autoRead && !fb) {
        startStoryRead();
      }
    }

    function openVerbModal(verbIdx = 0, tense = "present", quizPron = "نَحْنُ", fb = "", cefrFilter = "ALL") {
      const allVerbs = DATA.verb_conjugations || []; if (!allVerbs.length) return;
      const verbs = cefrFilter === "ALL" ? allVerbs : allVerbs.filter((v) => v.cefr === cefrFilter);
      const pool = verbs.length ? verbs : allVerbs;
      const safeIdx = ((verbIdx % pool.length) + pool.length) % pool.length;
      const vb = pool[safeIdx];
      const forms = vb[tense] || vb.present;
      const pronouns = ["أَنَا", "أَنْتَ", "أَنْتِ", "هُوَ", "هِيَ", "نَحْنُ"];
      const pronLabels = { "أَنَا": "ich", "أَنْتَ": "du (m)", "أَنْتِ": "du (f)", "هُوَ": "er", "هِيَ": "sie", "نَحْنُ": "wir" };
      const targetForm = forms[quizPron] || forms["نَحْنُ"];
      const distractors = pronouns.filter((p) => p !== quizPron).map((p) => forms[p]).filter((x, i, a) => x !== targetForm && a.indexOf(x) === i).slice(0, 3);
      const quizOpts = [targetForm, ...distractors].sort();
      dialogTitle.textContent = `Verben (${allVerbs.length}) [${vb.cefr}]: ${vb.german}`;
      dialogBody.innerHTML = `
        <div class="row-between" style="flex-wrap:wrap;gap:6px">
          <div class="row-wrap">${["ALL", "A1", "A2", "B1", "B2", "C1"].map((c) => `<button data-vcefr="${c}" type="button" class="v-cefr pill-chip ${c === cefrFilter ? "active" : ""}" style="padding:3px 9px;font-size:11px">${c === "ALL" ? `Alle (${allVerbs.length})` : c}</button>`).join("")}</div>
          <div class="row-wrap">
            <button id="v-prev" type="button" class="ghost-btn" style="font-size:11px;padding:4px 9px">◀</button>
            <span style="font-size:11px;color:#d6ccb6">${safeIdx + 1} / ${pool.length}</span>
            <button id="v-next" type="button" class="ghost-btn" style="font-size:11px;padding:4px 9px">▶</button>
          </div>
        </div>
        <div class="row-wrap" style="max-height:84px;overflow-y:auto">${pool.map((x, i) => `<button data-vidx="${i}" type="button" class="v-pick pill-chip ${i === safeIdx ? "active" : ""}" style="font-size:11px;padding:3px 9px">${state.solvedVerbs.has(x.id) ? "✓ " : ""}${x.german}</button>`).join("")}</div>
        <div class="card-box stack-sm" style="padding:10px 12px;font-size:12px">
          <div class="row-between" style="flex-wrap:wrap;gap:6px">
            <span><strong>${vb.form}</strong> · Wurzel <span class="ar-text" style="font-size:16px;font-weight:700;color:#f6d482" lang="ar" dir="rtl">${vb.root_ar}</span></span>
            <button id="v-tense" type="button" class="gold-btn" style="font-size:12px">${tense === "present" ? "Praesens (المُضَارِع)" : "Vergangenheit (المَاضِي)"}</button>
          </div>
          ${(vb.imperative_ar || vb.masdar_ar) ? `
            <div class="row-wrap" style="font-size:11px;color:#d6ccb6">
              ${vb.imperative_ar ? `<span class="pill-chip" style="padding:2px 8px">Imperativ: <strong class="ar-text" style="font-size:15px;color:#ffe699" lang="ar" dir="rtl">${fmtAr(vb.imperative_ar)}</strong></span>` : ""}
              ${vb.masdar_ar ? `<span class="pill-chip" style="padding:2px 8px">Masdar: <strong class="ar-text" style="font-size:15px;color:#8cf5b8" lang="ar" dir="rtl">${fmtAr(vb.masdar_ar)}</strong></span>` : ""}
            </div>` : ""}
          ${vb.grammar_tip_de ? `<div style="font-size:11px;color:#c9bfa9">💡 ${vb.grammar_tip_de}</div>` : ""}
        </div>
        <div class="grid-3">
          ${pronouns.map((pr) => `<button type="button" data-say="${forms[pr]}" class="v-say tile-btn" style="text-align:center;padding:8px"><div style="color:#c9bfa9;font-size:11px">${pronLabels[pr]}</div><div class="ar-text" style="font-size:18px;font-weight:700;color:#fff6dc" lang="ar" dir="rtl">${fmtAr(forms[pr])}</div></button>`).join("")}
        </div>
        <div class="card-box stack-sm" style="font-size:12px">
          <div style="font-weight:600;color:#f3cf7a">Quiz fuer <span class="ar-text" style="font-size:16px" lang="ar" dir="rtl">${fmtAr(quizPron)}</span> (${pronLabels[quizPron]}):</div>
          <div id="verb-quiz-opts" class="grid-2"></div>
          ${fb ? `<div id="verb-fb" class="fb-pill">${fb}</div>` : ""}
        </div>`;
      document.querySelectorAll(".v-cefr").forEach((b) => b.addEventListener("click", () => openVerbModal(0, tense, "نَحْنُ", "", b.dataset.vcefr)));
      document.getElementById("v-prev").addEventListener("click", () => openVerbModal(safeIdx - 1, tense, "نَحْنُ", "", cefrFilter));
      document.getElementById("v-next").addEventListener("click", () => openVerbModal(safeIdx + 1, tense, "نَحْنُ", "", cefrFilter));
      document.querySelectorAll(".v-pick").forEach((b) => b.addEventListener("click", () => openVerbModal(Number(b.dataset.vidx), tense, "نَحْنُ", "", cefrFilter)));
      document.getElementById("v-tense").addEventListener("click", () => openVerbModal(safeIdx, tense === "present" ? "past" : "present", quizPron, "", cefrFilter));
      document.querySelectorAll(".v-say").forEach((b) => b.addEventListener("click", () => speakArabic(b.dataset.say, true)));
      const qwrap = document.getElementById("verb-quiz-opts");
      quizOpts.forEach((opt) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "choice-btn ar-text";
        b.style.justifyContent = "center"; b.style.fontSize = "19px"; b.style.fontWeight = "700";
        b.setAttribute("lang", "ar"); b.setAttribute("dir", "rtl"); b.textContent = fmtAr(opt);
        b.addEventListener("click", () => {
          if (opt === targetForm) {
            const firstTime = !state.solvedVerbs.has(vb.id);
            state.solvedVerbs.add(vb.id);
            if (firstTime) { state.xp += 35; state.coins += 15; }
            playChime([523.25, 659.25, 783.99]); speakArabic(targetForm, false);
            persistSave(); updateUI();
            const nextPron = pronouns[(pronouns.indexOf(quizPron) + 1) % pronouns.length];
            openVerbModal(safeIdx, tense, nextPron, `Richtig! ${quizPron} → ${targetForm}${firstTime ? " (+35 XP)" : ""}`, cefrFilter);
          } else {
            playChime([440, 392]);
            openVerbModal(safeIdx, tense, quizPron, `Noch nicht ganz: schau oben bei ${pronLabels[quizPron]}.`, cefrFilter);
          }
        });
        qwrap.appendChild(b);
      });
      openDialogSafe();
    }

    function openDictationModal(idx = 0, showHint = false, fb = "") {
      const pool = DATA.vocabulary, item = pool[idx % pool.length];
      const sameCefr = pool.filter((v) => v.cefr === item.cefr && v.id !== item.id);
      const source = sameCefr.length >= 3 ? sameCefr : pool.filter((v) => v.id !== item.id);
      const distractors = [], picked = new Set([item.id]);
      let step = (idx * 7) % Math.max(1, source.length);
      for (let tries = 0; distractors.length < 3 && tries < source.length * 2; tries++) {
        const cand = source[(step + tries * 3) % source.length];
        if (cand && !picked.has(cand.id)) { picked.add(cand.id); distractors.push(cand); }
      }
      const choices = [item, ...distractors].sort((a, b) => a.id.localeCompare(b.id));
      dialogTitle.textContent = `Hoer-Diktat (الإِمْلَاءُ) · Serie ${state.dictationStreak}`;
      dialogBody.innerHTML = `
        <div class="card-box stack-sm" style="text-align:center">
          <div style="font-size:18px;font-weight:700;color:#fff6dc">${item.german}</div>
          ${showHint ? `<div style="font-size:12px;font-family:monospace;color:#f3cf7a">${item.transliteration}</div>` : ""}
          <div class="row-center">
            <button id="dict-play" type="button" class="gold-btn" style="font-size:12px">🔊 Hoeren</button>
            <button id="dict-hint" type="button" class="ghost-btn" style="font-size:12px">Lautschrift</button>
          </div>
        </div>
        ${fb ? `<div id="dict-fb" class="fb-pill">${fb}</div>` : ""}
        <div id="dict-choices" class="grid-2"></div>`;
      document.getElementById("dict-play").addEventListener("click", () => speakArabic(item.arabic_vocalized, false, item.id));
      document.getElementById("dict-hint").addEventListener("click", () => openDictationModal(idx, true, fb));
      const dc = document.getElementById("dict-choices");
      choices.forEach((ch) => {
        const b = document.createElement("button");
        b.type = "button"; b.dataset.vid = ch.id;
        b.className = "choice-btn ar-text";
        b.style.justifyContent = "center"; b.style.fontSize = "23px"; b.style.fontWeight = "700"; b.style.padding = "12px";
        b.setAttribute("lang", "ar"); b.setAttribute("dir", "rtl"); b.textContent = fmtAr(ch.arabic_vocalized);
        b.addEventListener("click", () => {
          if (ch.id === item.id) {
            const firstTime = !state.dictationSolved.has(item.id);
            state.dictationSolved.add(item.id); state.dictationStreak += 1;
            addToSrsDeck(item.id);
            if (firstTime) { state.xp += 25; state.coins += 10; }
            playChime([587.33, 880]); persistSave(); updateUI();
            openDictationModal(idx + 1, false, `Richtig! ${item.arabic_vocalized} = ${item.german}${firstTime ? " (+25 XP)" : ""}`);
          } else {
            state.dictationStreak = 0; playChime([440, 392]);
            openDictationModal(idx, true, `Das war '${ch.german}'. Versuch es nochmal!`);
          }
        });
        dc.appendChild(b);
      });
      openDialogSafe();
    }

    function openSentenceModal(idx = 0, built = [], fb = "", cefrFilter = "ALL") {
      const filtered = cefrFilter === "ALL" ? SENTENCE_PUZZLES : SENTENCE_PUZZLES.filter((s) => s.cefr === cefrFilter);
      const pool = filtered.length ? filtered : SENTENCE_PUZZLES;
      const safeIdx = ((idx % pool.length) + pool.length) % pool.length;
      const p = pool[safeIdx];
      dialogTitle.textContent = `Satzbau (${SENTENCE_PUZZLES.length}) [${p.cefr}]`;
      dialogBody.innerHTML = `
        <div class="row-between" style="flex-wrap:wrap;gap:6px">
          <div class="row-wrap">${["ALL", "A1", "A2", "B1", "B2", "C1"].map((c) => `<button data-scefr="${c}" type="button" class="s-cefr pill-chip ${c === cefrFilter ? "active" : ""}" style="padding:3px 9px;font-size:11px">${c === "ALL" ? `Alle (${SENTENCE_PUZZLES.length})` : c}</button>`).join("")}</div>
          <div class="row-wrap">
            <button id="s-prev" type="button" class="ghost-btn" style="font-size:11px;padding:4px 9px">◀</button>
            <span style="font-size:11px;color:#d6ccb6">${safeIdx + 1} / ${pool.length}</span>
            <button id="s-next" type="button" class="ghost-btn" style="font-size:11px;padding:4px 9px">▶</button>
          </div>
        </div>
        <div class="card-box stack-sm" style="text-align:center">
          <div style="font-size:11px;color:#e5be6d;font-weight:700">${p.structure_de} ${state.solvedSentences.has(p.id) ? "· ✓ Geloest" : ""}</div>
          <div style="font-size:14px;font-weight:600">${p.de}</div>
          <div id="sent-preview" class="ar-text" style="font-size:24px;font-weight:700;color:#f6d482;min-height:36px" lang="ar" dir="rtl">${built.length ? fmtAr(built.join(" ")) : "…"}</div>
        </div>
        <div id="sent-tiles" class="row-center"></div>
        ${fb ? `<div id="sent-fb" class="fb-pill">${fb}</div>` : ""}
        <div class="row-between">
          <button id="sent-back" type="button" class="ghost-btn" style="font-size:12px" aria-label="Letztes Wort entfernen" title="Letztes Wort entfernen">⌫</button>
          <button id="sent-clr" type="button" class="ghost-btn" style="font-size:12px">Leeren</button>
          <button id="sent-spk" type="button" class="ghost-btn" style="font-size:12px">🔊</button>
          <button id="sent-chk" type="button" class="gold-btn" style="font-size:12px;flex:1">Pruefen</button>
        </div>`;
      document.querySelectorAll(".s-cefr").forEach((b) => b.addEventListener("click", () => openSentenceModal(0, [], "", b.dataset.scefr)));
      document.getElementById("s-prev").addEventListener("click", () => openSentenceModal(safeIdx - 1, [], "", cefrFilter));
      document.getElementById("s-next").addEventListener("click", () => openSentenceModal(safeIdx + 1, [], "", cefrFilter));
      document.getElementById("sent-spk").addEventListener("click", () => speakArabic((built.length ? built : p.expected).join(" "), false));
      const tw = document.getElementById("sent-tiles");
      const usedCounts = {};
      built.forEach((w) => { usedCounts[w] = (usedCounts[w] || 0) + 1; });
      const seenCounts = {};
      p.tiles.forEach((word) => {
        seenCounts[word] = (seenCounts[word] || 0) + 1;
        const isUsed = seenCounts[word] <= (usedCounts[word] || 0);
        const b = document.createElement("button");
        b.type = "button"; b.className = `ghost-btn ar-text ${isUsed ? "btn-used" : ""}`;
        b.style.fontSize = "20px"; b.style.fontWeight = "700";
        b.disabled = isUsed;
        b.setAttribute("lang", "ar"); b.setAttribute("dir", "rtl"); b.textContent = fmtAr(word);
        b.addEventListener("click", () => openSentenceModal(safeIdx, [...built, word], "", cefrFilter));
        tw.appendChild(b);
      });
      document.getElementById("sent-back").addEventListener("click", () => openSentenceModal(safeIdx, built.slice(0, -1), "", cefrFilter));
      document.getElementById("sent-clr").addEventListener("click", () => openSentenceModal(safeIdx, [], "", cefrFilter));
      document.getElementById("sent-chk").addEventListener("click", () => {
        if (built.join(" ") === p.expected.join(" ")) {
          const firstTime = !state.solvedSentences.has(p.id);
          state.solvedSentences.add(p.id);
          if (firstTime) { state.xp += 35; state.coins += 15; }
          playChime([523.25, 659.25, 783.99]); speakArabic(p.expected.join(" "), false); persistSave(); updateUI();
          openSentenceModal(safeIdx, built, `Perfekt! ${p.tip_de}${firstTime ? " (+35 XP)" : ""}`, cefrFilter);
        } else {
          playChime([440, 392]);
          openSentenceModal(safeIdx, built, `Tipp: ${p.tip_de}`, cefrFilter);
        }
      });
      openDialogSafe();
    }

    const NON_CONNECTORS = new Set(["ا", "أ", "إ", "آ", "د", "ذ", "ر", "ز", "و", "ة"]);
    const CONNECTOR_LAB = [
      { id: "conn_kitab", word: "كِتَاب", de: "Buch", parts: ["ك", "ت", "ا", "ب"], askIdx: 2, tip: "Alif (ا) ist ein Rechtsverbinder: Es verbindet nach rechts zu ت, aber trennt nach links vor ب!" },
      { id: "conn_bab", word: "بَاب", de: "Tor", parts: ["ب", "ا", "ب"], askIdx: 0, tip: "Ba (ب) ist ein normaler Verbinder: Es reicht seine Hand nach links zu Alif (بَا)." },
      { id: "conn_nur", word: "نُور", de: "Licht", parts: ["ن", "و", "ر"], askIdx: 1, tip: "Waw (و) gehoert zu den 6 Trennbuchstaben (ا د ذ ر ز و) und verbindet nicht nach links zu ر." },
      { id: "conn_madrasa", word: "مَدْرَسَة", de: "Schule", parts: ["م", "د", "ر", "س", "ة"], askIdx: 1, tip: "Dal (د) verbindet nach rechts zu م, trennt aber nach links vor ر!" },
      { id: "conn_qamar", word: "قَمَر", de: "Mond", parts: ["ق", "م", "ر"], askIdx: 1, tip: "Mim (م) verbindet zu beiden Seiten: قَمَر entsteht in einem einzigen Zug!" },
      { id: "conn_salam", word: "سَلَام", de: "Frieden", parts: ["س", "ل", "ا", "م"], askIdx: 0, tip: "Sin (س) verbindet nach links zu Lam (سَلَا) – danach trennt Alif vor م." }
    ];

    function openConnectorModal(idx = 0, solvedNow = false, fb = "") {
      const item = CONNECTOR_LAB[idx % CONNECTOR_LAB.length];
      const askChar = item.parts[item.askIdx];
      const connectsLeft = !NON_CONNECTORS.has(askChar);
      dialogTitle.textContent = `Verbindungs-Labor · تَوْصِيلُ الحُرُوفِ (${(idx % CONNECTOR_LAB.length) + 1}/${CONNECTOR_LAB.length})`;
      dialogBody.innerHTML = `
        <div class="card-box row-between" style="flex-wrap:wrap;padding:9px 12px;font-size:12px">
          <span style="color:#ffd4c2;font-weight:600">6 Trennbuchstaben (verbinden NICHT nach links):</span>
          <div class="row-wrap" dir="rtl" lang="ar">
            ${["ا", "د", "ذ", "ر", "ز", "و"].map((c) => `<span class="non-conn-chip ar-text">${c}</span>`).join("")}
          </div>
        </div>
        <div class="row-wrap">${CONNECTOR_LAB.map((x, i) => `<button data-cidx="${i}" type="button" class="conn-pick pill-chip ${i === (idx % CONNECTOR_LAB.length) ? "active" : ""}">${state.solvedConnector.has(x.id) ? "✓ " : ""}${x.de}</button>`).join("")}</div>
        <div class="card-box stack-sm" style="text-align:center">
          <div style="font-size:12px;color:#c9bfa9">Einzelne Buchstaben von rechts nach links (RTL):</div>
          <div class="row-center" dir="rtl" lang="ar">
            ${item.parts.map((ch, i) => `
              <span class="ar-text" style="padding:6px 12px;border-radius:12px;font-size:26px;font-weight:700;background:${i === item.askIdx ? "rgba(229,190,109,0.28)" : "rgba(255,248,230,0.07)"};border:${i === item.askIdx ? "2px solid #ffe28c" : "1px solid rgba(229,190,109,0.28)"};color:#fff7dc">${ch}</span>
              ${i < item.parts.length - 1 ? `<span style="color:${NON_CONNECTORS.has(ch) ? "#ff9e85" : "#7de8a8"};font-weight:700">${solvedNow ? (NON_CONNECTORS.has(ch) ? "✂️" : "↔") : "+"}</span>` : ""}
            `).join("")}
          </div>
          ${solvedNow ? `
            <div class="divider-top">
              <div style="font-size:11px;color:#7de8a8;font-weight:700">VERBUNDENES WORT:</div>
              <div class="ar-text" style="font-size:36px;font-weight:700;color:#f6d482" lang="ar" dir="rtl">${fmtAr(item.word)}</div>
              <div style="font-size:12px;color:#d6ccb6">${item.de}</div>
            </div>` : `
            <div style="font-size:13px;color:#fff6dc;margin-top:4px">Verbindet der markierte Buchstabe <strong class="ar-text" style="font-size:20px;color:#f6d482" lang="ar" dir="rtl">${askChar}</strong> nach links zum naechsten Buchstaben?</div>
          `}
        </div>
        ${fb ? `<div id="conn-fb" class="fb-pill">${fb}</div>` : ""}
        <div class="row-between">
          ${solvedNow ? `
            <button id="conn-spk" type="button" class="ghost-btn" style="font-size:12px">🔊 Hoeren</button>
            <button id="conn-next" type="button" class="gold-btn" style="font-size:12px;flex:1">Naechstes Wort →</button>
          ` : `
            <button id="conn-yes" type="button" class="gold-btn" style="font-size:12px;flex:1">✓ Verbindet nach links</button>
            <button id="conn-no" type="button" class="ghost-btn" style="font-size:12px;flex:1">✂️ Trennt nach links</button>
          `}
        </div>`;
      document.querySelectorAll(".conn-pick").forEach((b) => b.addEventListener("click", () => openConnectorModal(Number(b.dataset.cidx), false, "")));
      if (solvedNow) {
        document.getElementById("conn-spk").addEventListener("click", () => speakArabic(item.word, true));
        document.getElementById("conn-next").addEventListener("click", () => openConnectorModal(idx + 1, false, ""));
      } else {
        const answer = (userSaysConnects) => {
          if (userSaysConnects === connectsLeft) {
            const first = !state.solvedConnector.has(item.id);
            state.solvedConnector.add(item.id);
            if (first) { state.xp += 35; state.coins += 15; }
            playChime([523.25, 659.25, 783.99]);
            speakArabic(item.word, false);
            persistSave(); updateUI();
            openConnectorModal(idx, true, `✦ Richtig! ${item.tip}${first ? " (+35 XP)" : ""}`);
          } else {
            playChime([440, 392]);
            openConnectorModal(idx, false, `Tipp: Schau oben in die 6 Trennbuchstaben (ا د ذ ر ز و). Gehört ${askChar} dazu?`);
          }
        };
        document.getElementById("conn-yes").addEventListener("click", () => answer(true));
        document.getElementById("conn-no").addEventListener("click", () => answer(false));
      }
      openDialogSafe();
    }

    function openContrastModal() {
      dialogTitle.textContent = "Kontrast-Hoeren (Minimalpaare)";
      dialogBody.innerHTML = DATA.contrast_pairs.map((p) => `
        <div class="card-box stack-sm" style="font-size:12px">
          <div style="font-weight:600;color:#f3cf7a">[${p.cefr}] ${p.title_de}</div>
          <div class="grid-2">
            <button type="button" data-ar="${p.word_a.ar}" class="c-spk tile-btn" style="text-align:center">
              <div class="ar-text" style="font-size:24px;font-weight:700;color:#fff6dc" lang="ar" dir="rtl">${p.word_a.ar}</div>
              <div>${p.word_a.de}</div>
            </button>
            <button type="button" data-ar="${p.word_b.ar}" class="c-spk tile-btn" style="text-align:center">
              <div class="ar-text" style="font-size:24px;font-weight:700;color:#fff6dc" lang="ar" dir="rtl">${p.word_b.ar}</div>
              <div>${p.word_b.de}</div>
            </button>
          </div>
        </div>`).join("");
      document.querySelectorAll(".c-spk").forEach((b) => b.addEventListener("click", () => speakArabic(b.dataset.ar, true)));
      openDialogSafe();
    }

    function openSRSQuizModal(cardOrIdx = null, revealed = false) {
      let vid = typeof cardOrIdx === "string" && VOCAB_BY_ID[cardOrIdx] ? cardOrIdx : pickNextSrsId();
      const item = VOCAB_BY_ID[vid] || DATA.vocabulary[0];
      const card = state.srsCards[item.id] || null;
      const dueCount = getDueSrsIds().length;
      const learnedCount = Object.keys(state.srsCards).length;
      const prevGood = sm2ComputeNext(card, 3).interval;
      const prevEasy = sm2ComputeNext(card, 4).interval;
      dialogTitle.textContent = `SM-2 Offline-SRS · Faellig: ${dueCount} · Gelernt: ${learnedCount}/${DATA.vocabulary.length}`;
      dialogBody.innerHTML = `
        <div class="row-between" style="font-size:11px;color:#c9bfa9">
          <span>Stufe: <strong style="color:#f3cf7a">${item.cefr}</strong>${item.root_ar ? ` · Wurzel <span class="ar-text" lang="ar" dir="rtl">${item.root_ar}</span>` : ""}</span>
          <span>${card ? `Wiederholungen: ${card.reps} · Intervall: ${card.interval}d` : "Neue Karte (558er Deck)"}</span>
        </div>
        <div class="card-box stack-sm" style="text-align:center;padding:18px 14px">
          <div class="ar-text" style="font-size:36px;font-weight:700;color:#f6d482" lang="ar" dir="rtl">${fmtAr(item.arabic_vocalized)}</div>
          <div style="font-size:12px;color:#c9bfa9;font-family:monospace">[${item.transliteration}]</div>
          <div class="row-center" style="margin-top:4px">
            <button id="srs-spk" type="button" class="ghost-btn" style="font-size:11px;padding:5px 10px">🔊 Normal</button>
            <button id="srs-slow" type="button" class="ghost-btn" style="font-size:11px;padding:5px 10px">🐢 Langsam</button>
          </div>
          ${revealed ? `
            <div class="divider-top stack-sm">
              <div style="font-size:17px;font-weight:700;color:#fff8e4">${item.german}</div>
              ${item.example_ar_vocalized ? `<div class="ar-text" style="font-size:16px;color:#e5be6d" lang="ar" dir="rtl">${fmtAr(item.example_ar_vocalized)}</div><div style="font-size:11px;color:#c9bfa9">${item.example_de || ""}</div>` : ""}
            </div>` : ""}
        </div>
        <div class="row-center">
          ${!revealed ? `<button id="srs-rev" type="button" class="gold-btn" style="font-size:12px">Aufdecken</button>` : `
            <button data-g="1" type="button" class="srs-rate ghost-btn" style="font-size:12px">Nochmal (Heute)</button>
            <button data-g="3" type="button" class="srs-rate gold-btn" style="font-size:12px">Gut · ${prevGood}d (+10 XP)</button>
            <button data-g="4" type="button" class="srs-rate gold-btn" style="font-size:12px">Leicht · ${prevEasy}d (+15 XP)</button>`}
        </div>`;
      document.getElementById("srs-spk").addEventListener("click", () => speakArabic(item.arabic_vocalized, false));
      document.getElementById("srs-slow").addEventListener("click", () => speakArabic(item.arabic_vocalized, true));
      if (!revealed) {
        document.getElementById("srs-rev").addEventListener("click", () => { speakArabic(item.arabic_vocalized); openSRSQuizModal(item.id, true); });
      } else {
        document.querySelectorAll(".srs-rate").forEach((b) => b.addEventListener("click", () => {
          const g = Number(b.dataset.g);
          sm2Review(item.id, g);
          if (g >= 3) { state.xp += g === 4 ? 15 : 10; playChime([587.33, 880]); }
          else { playChime([440, 392]); }
          persistSave(); updateUI();
          openSRSQuizModal(pickNextSrsId(item.id), false);
        }));
      }
      openDialogSafe();
    }

    let deferredInstallPrompt = null;
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
    });

    function openCodexModal(tab = "train", cefrFilter = "ALL", confirmReset = false, openVocabId = null) {
      dialogTitle.textContent = "Reisekodex & Training";
      const dueSrs = getDueSrsIds().length;
      const tabs = [
        ["train", "Training"],
        ["alphabet", "Alphabet (28)"],
        ["vocab", `Woerter (${DATA.vocabulary.length})`],
        ["roots", `Wurzeln (${DATA.word_families.length})`],
        ["achievements", "Profil & Backup"]
      ];
      const renderVocabRows = (items) => items.slice(0, 120).map((v) => {
        const exp = openVocabId === v.id;
        return `
          <div class="vocab-item" data-vid="${v.id}" role="button" tabindex="0">
            <div class="row-between">
              <div><span style="font-family:monospace;font-size:11px;color:#f3cf7a;margin-right:6px">${v.cefr}</span><strong>${v.german}</strong></div>
              <div class="row-wrap" style="gap:6px">
                <span class="ar-text" style="font-size:18px;font-weight:700;color:#fff6dc" lang="ar" dir="rtl">${fmtAr(v.arabic_vocalized)}</span>
                <span style="font-size:12px;color:#e5be6d">🔊</span>
              </div>
            </div>
            ${exp ? `
              <div class="divider-top stack-sm" style="margin-top:6px">
                <div class="row-between" style="flex-wrap:wrap;font-size:11px;color:#c9bfa9">
                  <span style="font-family:monospace">[${v.transliteration}]${v.root_ar ? ` · Wurzel: ${v.root_ar}` : ""}</span>
                  <button type="button" data-slow="${v.arabic_vocalized}" class="v-slow-btn pill-chip" style="font-size:11px;padding:3px 9px">🐢 Langsam</button>
                </div>
                ${v.example_ar_vocalized ? `<div class="ar-text" style="font-size:16px;color:#f6d482" lang="ar" dir="rtl">${fmtAr(v.example_ar_vocalized)}</div><div style="font-size:11px;color:#d6ccb6">${v.example_de || ""}</div>` : ""}
              </div>` : ""}
          </div>`;
      }).join("");

      const audioModeLabels = { auto: "Studio-Stimmen (Neural)", offline: "Nur Studio-MP3", tts: "Geräte-TTS" };
      let content = "";
      if (tab === "train") {
        content = `
          <div class="codex-grid" style="font-size:12px">
            <button id="t-verbs" type="button" class="tile-btn"><div class="ar-text" style="font-size:18px;color:#f6d482" lang="ar" dir="rtl">تَصْرِيف</div><div style="font-weight:700">Verben (${DATA.verb_conjugations.length})</div></button>
            <button id="t-dict" type="button" class="tile-btn"><div class="ar-text" style="font-size:18px;color:#f6d482" lang="ar" dir="rtl">إِمْلَاء</div><div style="font-weight:700">Hoer-Diktat</div></button>
            <button id="t-sent" type="button" class="tile-btn"><div class="ar-text" style="font-size:18px;color:#f6d482" lang="ar" dir="rtl">جُمْلَة</div><div style="font-weight:700">Satzbau (${SENTENCE_PUZZLES.length})</div></button>
            <button id="t-conn" type="button" class="tile-btn"><div class="ar-text" style="font-size:18px;color:#f6d482" lang="ar" dir="rtl">تَوْصِيل</div><div style="font-weight:700">Verbindungs-Labor</div></button>
            <button id="t-contrast" type="button" class="tile-btn"><div class="ar-text" style="font-size:18px;color:#f6d482" lang="ar" dir="rtl">ق / ك</div><div style="font-weight:700">Kontrast-Hoeren</div></button>
            <button id="t-lib" type="button" class="tile-btn"><div class="ar-text" style="font-size:18px;color:#f6d482" lang="ar" dir="rtl">مَكْتَبَة</div><div style="font-weight:700">Bibliothek (${DATA.library_stories.length})</div></button>
            <button id="t-srs" type="button" class="tile-btn"><div class="ar-text" style="font-size:18px;color:#f6d482" lang="ar" dir="rtl">تَكْرَار</div><div style="font-weight:700">SM-2 SRS ${dueSrs ? `(${dueSrs})` : `(${DATA.vocabulary.length})`}</div></button>
            <button id="t-pronounce" type="button" class="tile-btn"><div class="ar-text" style="font-size:18px;color:#f6d482" lang="ar" dir="rtl">نُطْق</div><div style="font-weight:700">Aussprache</div></button>
            <button id="t-daily" type="button" class="tile-btn"><div class="ar-text" style="font-size:18px;color:#f6d482" lang="ar" dir="rtl">مُهِمَّة</div><div style="font-weight:700">Tages-Quests 🔥</div></button>
          </div>
          <div class="row-wrap divider-top">
            <button id="btn-mode" type="button" class="ghost-btn" style="font-size:12px">Modus: ${state.mode === "explorer" ? "Entdecker (Kind)" : "Gelehrter (Erw.)"}</button>
            <button id="btn-harakat" type="button" class="ghost-btn" style="font-size:12px">Harakat: ${state.harakat === "full" ? "Voll" : "Aus"}</button>
            <button id="btn-immersion" type="button" class="ghost-btn" style="font-size:12px">Immersion (B1+): ${state.immersion ? "An" : "Aus"}</button>
            <button id="btn-adv-route" type="button" class="ghost-btn" style="font-size:12px">Route: ${state.adventurePath ? "Abenteuer" : "Frei"}</button>
            <button id="btn-audio-mode" type="button" class="ghost-btn" style="font-size:12px">🔊 Stimme: ${audioModeLabels[state.audioMode] || "Auto"}</button>
            <button id="btn-autoread-codex" type="button" class="ghost-btn" style="font-size:12px">🗣️ Auto-Lesen: ${state.autoRead ? "An" : "Aus"}</button>
            <button id="btn-readspeed-codex" type="button" class="ghost-btn" style="font-size:12px">${state.autoReadSpeed === "slow" ? "🐢 Tempo: Langsam" : "▶ Tempo: Normal"}</button>
          </div>`;
      } else if (tab === "alphabet") {
        content = `<div class="alpha-grid">${DATA.letters.map((L) => `
          <button data-wr="${L.id}" type="button" class="codex-wr tile-btn" style="padding:8px 10px;font-size:12px">
            <div class="row-between"><strong>${L.name_de}</strong><span class="ar-text" style="font-size:20px;font-weight:700;color:#f6d482" lang="ar" dir="rtl">${L.form_isolated}</span></div>
            <div class="ar-text" style="font-size:12px;color:#c9bfa9" lang="ar" dir="rtl">${L.form_isolated} · ${L.form_initial} · ${L.form_medial} · ${L.form_final}</div>
          </button>`).join("")}</div>`;
      } else if (tab === "vocab") {
        const list = cefrFilter === "ALL" ? DATA.vocabulary : DATA.vocabulary.filter((v) => v.cefr === cefrFilter);
        content = `
          <div class="row-between" style="flex-wrap:wrap">
            <div class="row-wrap">${["ALL", "A0", "A1", "A2", "B1", "B2", "C1"].map((c) => `<button data-cefr="${c}" type="button" class="cefr-btn pill-chip ${c === cefrFilter ? "active" : ""}" style="padding:4px 9px;font-size:11px">${c}</button>`).join("")}</div>
            <input id="vocab-search" type="search" placeholder="Suchen (DE / AR)..." aria-label="Wortschatz durchsuchen" class="dark-input" />
          </div>
          <div style="font-size:11px;color:#c9bfa9">Tippe ein Wort fuer 🔊 Aussprache, Lautschrift & Beispielsatz (${DATA.vocabulary.length} Woerter).</div>
          <div id="vocab-list-wrap" class="scroll-box">${renderVocabRows(list)}</div>`;
      } else if (tab === "roots") {
        content = `
          <div style="font-size:11px;color:#c9bfa9">Tippe ein Wort im Wurzelbaum fuer 🔊 Aussprache & Beispielsatz (${DATA.word_families.length} Wortfamilien).</div>
          <div id="root-preview-box"></div>
          <div class="scroll-box" style="max-height:48dvh">${DATA.word_families.map((wf) => `
          <div class="card-box stack-sm" style="padding:10px 12px;border-radius:12px;font-size:12px">
            <div style="font-weight:600;color:#f3cf7a">Wurzel <span class="ar-text" style="font-size:16px;margin:0 4px" lang="ar" dir="rtl">${wf.root_ar}</span></div>
            <div class="row-wrap">${wf.vocab_ids.map((vid) => { const v = VOCAB_BY_ID[vid]; return v ? `<button type="button" data-vid="${v.id}" class="root-word-btn pill-chip" style="font-size:12px;padding:3px 9px"><span class="ar-text" style="font-weight:700;color:#fff6dc" lang="ar" dir="rtl">${fmtAr(v.arabic_vocalized)}</span> (${v.german}) 🔊</button>` : ""; }).join("")}</div>
          </div>`).join("")}</div>`;
      } else {
        const badges = [
          ["Erster Buchstabe", state.discovered.size >= 1],
          ["Erster Dialog", state.solvedDialogs.size >= 1],
          ["Sprachraetsel-Tor", state.openGates.size >= 1],
          ["Welt-Entdecker (✦)", state.foundHotspots.size >= 3],
          ["Basar-Haendler", state.solvedMinigames.has("bargain")],
          ["Karawanen-Logistiker", state.solvedMinigames.has("cargo")],
          ["Apotheker-Waage", state.solvedMinigames.has("apothecary")],
          ["Oasen-Koch", state.cookedRecipes.size >= 1],
          ["Oasenhaus", state.placedFurniture.size >= 1],
          ["Garten-Ernter", state.solvedMinigames.has("harvest")],
          ["Seefahrer (Kompass)", state.solvedMinigames.has("compass")],
          ["Wolken-Chronist", state.solvedMinigames.has("weather")],
          ["Perlentaucher", state.solvedMinigames.has("pearls")],
          ["Spiegel-Meister", state.solvedMinigames.has("antonyms")],
          ["Wuestenschatz", state.openedChests.size >= 1],
          ["Kupfer-Kalligraf", state.solvedMinigames.has("engraving")],
          ["Bibliothek", state.restoredStories.size >= 1],
          ["Universitaets-Redner", state.solvedMinigames.has("debate")],
          ["Sternenforscher", state.solvedMinigames.has("astrolabe")],
          ["Echo-Lauscher", state.solvedMinigames.has("echo")],
          ["Verb-Meister", state.solvedVerbs.size >= 1],
          ["Verbindungs-Meister", state.solvedConnector.size >= 1],
          ["Satzbau-Architekt", state.solvedMinigames.has("sentence_bridge") || state.solvedSentences.size >= 3],
          ["C1-Meister", state.solvedDialogs.has("dlg_hakima_final_exam") || state.solvedDialogs.has("dlg_story_himmelsbruecke_arc")]
        ];
        content = `
          <div class="grid-2">${badges.map(([n, ok]) => `<div class="badge-card ${ok ? "earned" : ""}">${ok ? "★ " : "○ "}${n}</div>`).join("")}</div>
          <div class="row-between divider-top" style="flex-wrap:wrap;font-size:12px">
            <span id="save-status-note" style="color:#c9bfa9">100 % offline gespeichert · ${Object.keys(state.srsCards).length} SRS-Karten</span>
            <div class="row-wrap">
              ${deferredInstallPrompt ? `<button id="btn-install-pwa" type="button" class="gold-btn" style="font-size:12px">📲 App installieren</button>` : ""}
              <button id="btn-export-save" type="button" class="gold-btn" style="font-size:12px">Backup (.arabia-save)</button>
              <button id="btn-import-save" type="button" class="ghost-btn" style="font-size:12px">Importieren</button>
              <input id="input-import-save" type="file" accept=".arabia-save,.json" class="hidden" />
              <button id="btn-reset-save" type="button" class="ghost-btn" style="font-size:12px">${confirmReset ? "Wirklich loeschen?" : "Zuruecksetzen"}</button>
            </div>
          </div>`;
      }
      dialogBody.innerHTML = `
        <div class="row-wrap divider-bottom">
          ${tabs.map(([id, label]) => `<button data-tab="${id}" type="button" class="codex-tab pill-chip ${id === tab ? "active" : ""}">${label}</button>`).join("")}
        </div>
        ${content}`;

      document.querySelectorAll(".codex-tab").forEach((b) => b.addEventListener("click", () => openCodexModal(b.dataset.tab, cefrFilter, false, null)));
      document.querySelectorAll(".cefr-btn").forEach((b) => b.addEventListener("click", () => openCodexModal("vocab", b.dataset.cefr, false, null)));
      document.querySelectorAll(".codex-wr").forEach((b) => b.addEventListener("click", () => openWritingModal(b.dataset.wr)));
      document.getElementById("t-verbs")?.addEventListener("click", () => openVerbModal(0, "present", "نَحْنُ", ""));
      document.getElementById("t-dict")?.addEventListener("click", () => openDictationModal(0, false, ""));
      document.getElementById("t-sent")?.addEventListener("click", () => openSentenceModal(0, [], ""));
      document.getElementById("t-conn")?.addEventListener("click", () => openConnectorModal(0, false, ""));
      document.getElementById("t-contrast")?.addEventListener("click", () => openContrastModal());
      document.getElementById("t-lib")?.addEventListener("click", () => openLibraryModal(DATA.library_stories[0].id, null, false, ""));
      document.getElementById("t-srs")?.addEventListener("click", () => openSRSQuizModal(null, false));
      document.getElementById("t-pronounce")?.addEventListener("click", () => openPronunciationModal(0, ""));
      document.getElementById("t-daily")?.addEventListener("click", openDailyModal);
      document.getElementById("btn-mode")?.addEventListener("click", () => { state.mode = state.mode === "explorer" ? "scholar" : "explorer"; persistSave(); updateUI(); openCodexModal("train", cefrFilter, false); });
      document.getElementById("btn-harakat")?.addEventListener("click", () => { state.harakat = state.harakat === "full" ? "off" : "full"; persistSave(); updateUI(); openCodexModal("train", cefrFilter, false); });
      document.getElementById("btn-immersion")?.addEventListener("click", () => { state.immersion = !state.immersion; persistSave(); showToast(state.immersion ? "👁️ Immersion (B1+) aktiv: Deutsch erst auf Antippen!" : "Immersion aus: Deutsch sofort sichtbar"); openCodexModal("train", cefrFilter, false); });
      document.getElementById("btn-adv-route")?.addEventListener("click", () => { state.adventurePath = !state.adventurePath; persistSave(); showToast(state.adventurePath ? "🧭 Abenteuer-Route aktiviert!" : "🗺️ Freies Erkunden aktiviert!"); openCodexModal("train", cefrFilter, false); });
      document.getElementById("btn-audio-mode")?.addEventListener("click", () => {
        const order = ["auto", "offline", "tts"];
        state.audioMode = order[(order.indexOf(state.audioMode || "auto") + 1) % order.length];
        persistSave();
        showToast(`🔊 Sprachausgabe: ${audioModeLabels[state.audioMode]}`);
        openCodexModal("train", cefrFilter, false);
      });
      document.getElementById("btn-autoread-codex")?.addEventListener("click", () => {
        toggleAutoRead();
        openCodexModal("train", cefrFilter, false);
      });
      document.getElementById("btn-readspeed-codex")?.addEventListener("click", () => {
        toggleAutoReadSpeed();
        openCodexModal("train", cefrFilter, false);
      });

      const bindVocabClicks = (container) => {
        container.querySelectorAll(".vocab-item").forEach((el) => {
          el.addEventListener("click", (ev) => {
            if (ev.target.closest(".v-slow-btn")) return;
            const v = VOCAB_BY_ID[el.dataset.vid];
            if (!v) return;
            speakArabic(v.arabic_vocalized, false, v.id);
            const curQ = document.getElementById("vocab-search")?.value || "";
            if (!curQ) openCodexModal("vocab", cefrFilter, false, openVocabId === v.id ? null : v.id);
          });
        });
        container.querySelectorAll(".v-slow-btn").forEach((btn) => {
          btn.addEventListener("click", (ev) => { ev.stopPropagation(); speakArabic(btn.dataset.slow, true); });
        });
      };

      const vListWrap = document.getElementById("vocab-list-wrap");
      if (vListWrap) bindVocabClicks(vListWrap);

      document.querySelectorAll(".root-word-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const v = VOCAB_BY_ID[btn.dataset.vid];
          if (!v) return;
          speakArabic(v.arabic_vocalized, false);
          const box = document.getElementById("root-preview-box");
          if (box) {
            box.innerHTML = `
              <div class="fb-pill row-between" style="flex-wrap:wrap">
                <div>
                  <strong class="ar-text" style="font-size:18px;color:#fff6dc" lang="ar" dir="rtl">${fmtAr(v.arabic_vocalized)}</strong>
                  <span> · ${v.german} </span><span style="font-family:monospace;color:#c9bfa9">[${v.transliteration}]</span>
                  ${v.example_ar_vocalized ? `<div class="ar-text" style="font-size:15px;color:#f6d482;margin-top:2px" lang="ar" dir="rtl">${fmtAr(v.example_ar_vocalized)}</div><div style="font-size:11px">${v.example_de || ""}</div>` : ""}
                </div>
                <button id="rt-slow" type="button" class="pill-chip" style="font-size:11px">🐢 Langsam</button>
              </div>`;
            document.getElementById("rt-slow")?.addEventListener("click", () => speakArabic(v.arabic_vocalized, true));
          }
        });
      });

      const vs = document.getElementById("vocab-search");
      if (vs) {
        vs.addEventListener("input", () => {
          const q = vs.value.trim().toLowerCase();
          const base = cefrFilter === "ALL" ? DATA.vocabulary : DATA.vocabulary.filter((v) => v.cefr === cefrFilter);
          const filtered = !q ? base : base.filter((v) =>
            v.german.toLowerCase().includes(q) || v.transliteration.toLowerCase().includes(q) ||
            v.arabic_vocalized.includes(q) || v.arabic_unvocalized.includes(q)
          );
          const wrapEl = document.getElementById("vocab-list-wrap");
          if (filtered.length) {
            wrapEl.innerHTML = renderVocabRows(filtered);
            bindVocabClicks(wrapEl);
          } else {
            wrapEl.textContent = "";
            const p = document.createElement("p");
            p.style.cssText = "font-size:12px;color:#c9bfa9;padding:8px;margin:0";
            p.textContent = `Keine Treffer fuer '${q}'.`;
            wrapEl.appendChild(p);
          }
        });
      }

      document.getElementById("btn-install-pwa")?.addEventListener("click", async () => {
        if (!deferredInstallPrompt) return;
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        openCodexModal("achievements", cefrFilter, false);
      });

      document.getElementById("btn-export-save")?.addEventListener("click", () => {
        const json = JSON.stringify(buildSavePayload(), null, 2);
        window.__lastExportedSave = json;
        try {
          const blob = new Blob([json], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url; a.download = "arabia_backup.arabia-save";
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 500);
        } catch (_) {}
        showToast("Backup (.arabia-save) erstellt!");
      });
      const impInp = document.getElementById("input-import-save");
      document.getElementById("btn-import-save")?.addEventListener("click", () => impInp?.click());
      impInp?.addEventListener("change", async () => {
        const file = impInp.files && impInp.files[0]; if (!file) return;
        const res = importSaveJson(await file.text());
        if (res.ok) { showToast("Backup importiert!"); openCodexModal("achievements", cefrFilter, false); }
        else { const n = document.getElementById("save-status-note"); if (n) n.textContent = "Fehler: " + res.error; }
      });
      document.getElementById("btn-reset-save")?.addEventListener("click", () => {
        if (!confirmReset) { openCodexModal("achievements", cefrFilter, true); return; }
        if (typeof stopReadAlong === "function") stopReadAlong();
        state.xp = 0; state.coins = 45; state.mounted = null; state.dictationStreak = 0;
        state.streakDays = 1; state.dailyDate = TODAY_ISO;
        state.dailyProgress = { discover: 0, dialogue: 0, speak: 0 };
        state.srsCards = {};
        state.mode = "explorer"; state.harakat = "full"; state.audioMode = "auto";
        state.autoRead = true; state.autoReadSpeed = "normal";
        state.adventurePath = false; state.immersion = false;
        state.gateAnims = {};
        state.answeredDlgNodes.clear();
        SET_KEYS.forEach((k) => state[k].clear());
        try { localStorage.removeItem(SAVE_KEY); } catch (_) {}
        updateUI(); showToast("Speicherstand zurueckgesetzt");
        openCodexModal("achievements", cefrFilter, false);
      });
      openDialogSafe();
    }

