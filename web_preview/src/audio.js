// ARABIA v1.8.0 – Offline Arabic Audio, Smart TTS & Regional WebAudio Soundscapes
    function ensureAudioCtx() {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
      return audioCtx;
    }

    function playChime(freqs) {
      try {
        const ctxA = ensureAudioCtx();
        const now = ctxA.currentTime;
        freqs.forEach((f, idx) => {
          const osc = ctxA.createOscillator(), gain = ctxA.createGain();
          osc.type = "sine"; osc.frequency.value = f;
          gain.gain.setValueAtTime(0.001, now + idx * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.09, now + idx * 0.08 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.22);
          osc.connect(gain); gain.connect(ctxA.destination);
          osc.start(now + idx * 0.08); osc.stop(now + idx * 0.08 + 0.24);
        });
      } catch (_) {}
    }

    let warnedNoArabicVoice = false;
    let activeAudioEl = null;

    function normalizeAudioKey(text) {
      return String(text || "")
        .replace(HARAKAT_RE, "")
        .replace(/[\u0640]/g, "")
        .replace(/[.!?؟،؛:«»"()\[\]]+/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    }

    const AUDIO_CLIPS_PLAIN = (() => {
      const m = {};
      if (typeof AUDIO_CLIPS === "object" && AUDIO_CLIPS) {
        for (const [k, v] of Object.entries(AUDIO_CLIPS)) {
          const norm = normalizeAudioKey(k);
          if (norm && !m[norm]) m[norm] = v;
        }
      }
      return m;
    })();

    function resolveOfflineAudioClip(text, clipKey = null) {
      if (typeof AUDIO_CLIPS !== "object" || !AUDIO_CLIPS) return null;
      if (clipKey && AUDIO_CLIPS[clipKey]) return AUDIO_CLIPS[clipKey];
      const raw = String(text || "").replace(/\s+/g, " ").trim();
      if (!raw) return null;
      if (AUDIO_CLIPS[raw]) return AUDIO_CLIPS[raw];
      const norm = normalizeAudioKey(raw);
      if (norm && AUDIO_CLIPS_PLAIN[norm]) return AUDIO_CLIPS_PLAIN[norm];
      return null;
    }

    function playOfflineAudioClip(url, slow = false) {
      try {
        if (activeAudioEl) {
          activeAudioEl.pause();
          activeAudioEl.currentTime = 0;
        }
        const a = new Audio(url);
        a.preload = "auto";
        a.preservesPitch = true;
        a.mozPreservesPitch = true;
        a.webkitPreservesPitch = true;
        a.playbackRate = slow ? 0.78 : 1.0;
        activeAudioEl = a;
        const p = a.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
        return true;
      } catch (_) {
        return false;
      }
    }

    function scoreArabicVoice(v) {
      const name = String(v && v.name || "").toLowerCase();
      const lang = String(v && v.lang || "").toLowerCase();
      let score = 0;
      if (/^ar[-_]sa\b/.test(lang)) score += 35;
      else if (/^ar[-_](ae|jo|kw|qa|bh|om|eg)\b/.test(lang)) score += 20;
      else if (/^ar\b/.test(lang)) score += 10;
      if (/(natural|neural|online|wavenet|studio)/.test(name)) score += 100;
      if (/(enhanced|premium|siri|google|hamed|zariyah|majed|maged|tarik|laila|salma)/.test(name)) score += 55;
      if (/(espeak|compact|robot|default)/.test(name)) score -= 60;
      return score;
    }

    function pickArabicVoice() {
      if (!("speechSynthesis" in window)) return null;
      const voices = window.speechSynthesis.getVoices() || [];
      if (!voices.length) return undefined; // Stimmen laden noch asynchron
      const arVoices = voices.filter((v) => /^ar([-_]|$)/i.test(v.lang || ""));
      if (!arVoices.length) return null;
      arVoices.sort((a, b) => scoreArabicVoice(b) - scoreArabicVoice(a));
      return arVoices[0];
    }

    function speakArabic(text, slow = false, clipKey = null) {
      if (typeof activeReadAlong !== "undefined" && activeReadAlong) stopReadAlong();
      const clipUrl = resolveOfflineAudioClip(text, clipKey);
      const mode = state.audioMode || "auto";

      // 1) Hochwertige neuronale Studio-MP3-Stimmen (Hamed & Zariyah) IMMER bevorzugen, ausser Nutzer waehlt explizit "tts"
      if (clipUrl && mode !== "tts") {
        if (playOfflineAudioClip(clipUrl, slow)) return;
      }

      // 2) Fallback: Beste verfuegbare Browser-TTS-Stimme (nach Qualitaet sortiert)
      const voice = pickArabicVoice();
      if ("speechSynthesis" in window && mode !== "offline") {
        try {
          window.speechSynthesis.cancel();
          if (voice !== null) {
            const u = new SpeechSynthesisUtterance(text);
            if (voice) { u.voice = voice; u.lang = voice.lang; } else { u.lang = "ar-SA"; }
            u.rate = slow ? 0.72 : 0.94;
            window.speechSynthesis.speak(u);
            return;
          }
        } catch (_) {}
      }

      // 3) Zweiter Studio-MP3-Versuch falls verfuegbar
      if (clipUrl && playOfflineAudioClip(clipUrl, slow)) return;

      // 4) Sanfter Klang-Fallback + einmaliger Hinweis
      playChime([493.88, 659.25]);
      if (!warnedNoArabicVoice) {
        warnedNoArabicVoice = true;
        showToast("Hinweis: Studio-Stimmen sind aktiv; fuer freie Texte ggf. Arabisch-Systemstimme aktivieren.");
      }
    }

    function shortPhrase(arText) {
      const clean = fmtAr(arText);
      const first = clean.split(/[!؟.]/)[0].trim();
      if (first.length >= 4 && first.replace(HARAKAT_RE, "").length <= 26) return first;
      const words = first.split(/\s+/);
      let out = words.slice(0, 3);
      if (words.length > 3 && out[out.length - 1].replace(HARAKAT_RE, "").length <= 3) out.push(words[3]);
      return out.join(" ");
    }

    // =========================================================================
    // AUTOMATISCHES VORLESEN ("VON SELBST") MIT LIVE-WORT-MARKIERUNG (v2.4.0)
    // =========================================================================
    let activeReadAlong = null;

    function escapeHtmlRa(s) {
      return String(s || "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[ch]));
    }

    function renderReadAlongHTML(displayText, vocalizedText = null) {
      const disp = String(displayText || "").trim();
      const voc = String(vocalizedText || displayText || "").trim();
      if (!disp) return "";
      const dispTokens = disp.split(/(\s+)/);
      const vocWords = voc.split(/\s+/).filter(Boolean);
      let wIdx = 0;
      return dispTokens.map((tok) => {
        if (!tok || /^\s+$/.test(tok)) return tok;
        const say = vocWords[wIdx] || tok;
        const html = `<span class="ra-word" data-ra-idx="${wIdx}" data-ra-say="${escapeHtmlRa(say)}">${escapeHtmlRa(tok)}</span>`;
        wIdx++;
        return html;
      }).join("");
    }

    function stopReadAlong() {
      if (!activeReadAlong) return;
      const prev = activeReadAlong;
      activeReadAlong = null;
      prev.cancelled = true;
      prev.timers.forEach((t) => clearTimeout(t));
      prev.timers = [];
      try { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); } catch (_) {}
      if (activeAudioEl) {
        try { activeAudioEl.pause(); activeAudioEl.currentTime = 0; } catch (_) {}
      }
      if (prev.container) {
        prev.container.querySelectorAll(".ra-word.ra-active").forEach((el) => el.classList.remove("ra-active"));
      }
      if (typeof prev.onStateChange === "function") {
        try { prev.onStateChange(false); } catch (_) {}
      }
    }

    function isReadAlongActive() {
      return Boolean(activeReadAlong && !activeReadAlong.cancelled);
    }

    function bindReadAlongClicks(containerEl) {
      if (!containerEl) return;
      containerEl.querySelectorAll(".ra-word").forEach((el) => {
        if (el.dataset.raBound) return;
        el.dataset.raBound = "1";
        el.addEventListener("click", (ev) => {
          ev.stopPropagation();
          stopReadAlong();
          const say = el.dataset.raSay || el.textContent || "";
          el.classList.add("ra-active");
          speakArabic(say, state.autoReadSpeed === "slow");
          setTimeout(() => el.classList.remove("ra-active"), 650);
        });
      });
    }

    function readAloudWithHighlight(containerEl, vocalizedText, opts = {}) {
      stopReadAlong();
      if (!containerEl) return null;
      bindReadAlongClicks(containerEl);

      const wordEls = Array.from(containerEl.querySelectorAll(".ra-word"));
      const rawText = String(vocalizedText || containerEl.textContent || "").trim();
      if (!wordEls.length || !rawText) return null;

      wordEls.forEach((el) => { el.classList.remove("ra-active", "ra-spoken"); });

      const slow = opts.slow !== undefined ? Boolean(opts.slow) : (state.autoReadSpeed === "slow");
      const session = {
        cancelled: false,
        container: containerEl,
        timers: [],
        onStateChange: opts.onStateChange || null,
        onDone: opts.onDone || null
      };
      activeReadAlong = session;
      if (typeof session.onStateChange === "function") session.onStateChange(true);

      // Woerter nur an echten Satzenden (. ! ? ؟ Zeilenvorschub) gruppieren -> natuerlicher Sprachfluss!
      const sentences = [];
      let cur = [];
      wordEls.forEach((el, idx) => {
        const w = String(el.dataset.raSay || el.textContent || "").trim();
        cur.push({ idx, el, word: w });
        if (/[.!?؟\n]$/.test(w)) {
          sentences.push(cur);
          cur = [];
        }
      });
      if (cur.length) sentences.push(cur);

      function setHighlight(wordIdx) {
        if (session.cancelled) return;
        wordEls.forEach((el, i) => {
          el.classList.toggle("ra-active", i === wordIdx);
          if (i < wordIdx) el.classList.add("ra-spoken");
        });
      }

      function scheduleWordSweep(sentWords, totalMs, onSweepDone) {
        const weights = sentWords.map((sw) => Math.max(2, sw.word.replace(HARAKAT_RE, "").length));
        const sumW = weights.reduce((a, b) => a + b, 0) || 1;
        let elapsed = 0;
        sentWords.forEach((sw, k) => {
          const tId = setTimeout(() => setHighlight(sw.idx), elapsed);
          session.timers.push(tId);
          elapsed += Math.max(180, Math.round((weights[k] / sumW) * totalMs));
        });
        if (typeof onSweepDone === "function") {
          const endId = setTimeout(() => {
            if (!session.cancelled) onSweepDone();
          }, elapsed + 140);
          session.timers.push(endId);
        }
      }

      function estimateSentenceMs(sentWords) {
        const perWord = slow ? 620 : 440;
        const base = sentWords.reduce((acc, sw) => acc + Math.max(perWord, sw.word.replace(HARAKAT_RE, "").length * (slow ? 115 : 82)), 0);
        return Math.max(550, base);
      }

      function finishAll() {
        if (session.cancelled) return;
        wordEls.forEach((el) => { el.classList.remove("ra-active"); el.classList.add("ra-spoken"); });
        const cbDone = session.onDone;
        const cbState = session.onStateChange;
        if (activeReadAlong === session) activeReadAlong = null;
        if (typeof cbState === "function") cbState(false);
        if (typeof cbDone === "function") cbDone();
      }

      function speakSentenceAt(sIdx) {
        if (session.cancelled) return;
        if (sIdx >= sentences.length) { finishAll(); return; }
        // Eventuelle Rest-Timer des vorigen Satzes sauber leeren
        session.timers.forEach((t) => clearTimeout(t));
        session.timers = [];

        const sentWords = sentences[sIdx];
        const sentText = sentWords.map((sw) => sw.word).join(" ");
        const estMs = estimateSentenceMs(sentWords);
        const clipUrl = resolveOfflineAudioClip(sentText, (sentences.length === 1 && opts.clipKey) ? opts.clipKey : null);
        const mode = state.audioMode || "auto";

        const advanceNext = () => {
          if (session.cancelled) return;
          const pauseId = setTimeout(() => speakSentenceAt(sIdx + 1), slow ? 280 : 180);
          session.timers.push(pauseId);
        };

        const runOfflineWordSweep = () => {
          if (session.cancelled) return;
          session.timers.forEach((t) => clearTimeout(t));
          session.timers = [];
          const weights = sentWords.map((sw) => Math.max(2, sw.word.replace(HARAKAT_RE, "").length));
          const sumW = weights.reduce((a, b) => a + b, 0) || 1;
          let elapsed = 0;
          sentWords.forEach((sw, k) => {
            const tId = setTimeout(() => {
              if (session.cancelled) return;
              setHighlight(sw.idx);
              const wClip = resolveOfflineAudioClip(sw.word, null);
              if (wClip) playOfflineAudioClip(wClip, slow);
            }, elapsed);
            session.timers.push(tId);
            elapsed += Math.max(280, Math.round((weights[k] / sumW) * estMs));
          });
          const endId = setTimeout(advanceNext, elapsed + 160);
          session.timers.push(endId);
        };

        // 1) Hochwertigen neuronalen Studio-MP3-Clip IMMER bevorzugen (ausser Nutzer erzwingt "tts")
        if (clipUrl && mode !== "tts") {
          try {
            if (activeAudioEl) { activeAudioEl.pause(); activeAudioEl.currentTime = 0; }
            const a = new Audio(clipUrl);
            a.preload = "auto";
            a.preservesPitch = true;
            a.mozPreservesPitch = true;
            a.webkitPreservesPitch = true;
            a.playbackRate = slow ? 0.78 : 1.0;
            activeAudioEl = a;
            let done = false;
            let sweepStarted = false;
            const onceDone = () => { if (!done) { done = true; advanceNext(); } };
            const startSweep = (durMs) => {
              if (sweepStarted || session.cancelled) return;
              sweepStarted = true;
              scheduleWordSweep(sentWords, durMs, null);
            };
            a.onended = onceDone;
            a.onerror = () => { if (!done) { done = true; runOfflineWordSweep(); } };
            a.onloadedmetadata = () => {
              if (session.cancelled) return;
              const durMs = (Number.isFinite(a.duration) && a.duration > 0.2) ? (a.duration * 1000) / a.playbackRate : estMs;
              startSweep(durMs);
            };
            const playP = a.play();
            if (playP && typeof playP.catch === "function") {
              playP.catch(() => { if (!done) { done = true; runOfflineWordSweep(); } });
            }
            const guard = setTimeout(onceDone, Math.max(estMs + 2800, 9000));
            session.timers.push(guard);
            const sweepGuard = setTimeout(() => {
              if (!session.cancelled && !sweepStarted) {
                startSweep(estMs);
              }
            }, 220);
            session.timers.push(sweepGuard);
            return;
          } catch (_) {}
        }

        // 2) Fallback: Beste verfuegbare Browser-TTS-Stimme
        const voice = pickArabicVoice();
        if ("speechSynthesis" in window && mode !== "offline" && voice) {
          try {
            window.speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(sentText);
            u.voice = voice;
            u.lang = voice.lang || "ar-SA";
            u.rate = slow ? 0.68 : 0.92;

            const charStarts = [];
            let cursor = 0;
            sentWords.forEach((sw) => {
              charStarts.push(cursor);
              cursor += sw.word.length + 1;
            });

            const startedAt = performance.now();
            let boundarySeen = false;
            let finished = false;
            const onSpeechDone = (isErr) => {
              if (finished || session.cancelled) return;
              finished = true;
              const dtMs = performance.now() - startedAt;
              if (isErr || dtMs < 240) {
                runOfflineWordSweep();
              } else {
                advanceNext();
              }
            };

            u.onboundary = (ev) => {
              if (session.cancelled) return;
              boundarySeen = true;
              const ci = Number(ev.charIndex) || 0;
              let best = 0;
              for (let k = 0; k < charStarts.length; k++) {
                if (charStarts[k] <= ci) best = k;
              }
              setHighlight(sentWords[best].idx);
            };
            u.onend = () => onSpeechDone(false);
            u.onerror = () => onSpeechDone(true);

            const fallbackStart = setTimeout(() => {
              if (!session.cancelled && !boundarySeen) {
                scheduleWordSweep(sentWords, estMs, null);
              }
            }, 140);
            session.timers.push(fallbackStart);
            const safetyEnd = setTimeout(() => onSpeechDone(false), estMs + 900);
            session.timers.push(safetyEnd);

            setHighlight(sentWords[0].idx);
            window.speechSynthesis.speak(u);
            return;
          } catch (_) {}
        }

        // 3) Reiner Offline-Mitlese-Takt (spielt Einzelwort-MP3s ab falls vorhanden!)
        runOfflineWordSweep();
      }

      speakSentenceAt(0);
      return { stop: stopReadAlong };
    }

    function toggleAutoRead() {
      state.autoRead = !state.autoRead;
      if (!state.autoRead) stopReadAlong();
      persistSave();
      updateUI();
      showToast(state.autoRead
        ? "🗣️ Auto-Vorlesen AN: Dialoge, Geschichten & 3D-Objekte werden von selbst vorgelesen!"
        : "🔇 Auto-Vorlesen AUS: Nur auf Klick vorlesen");
    }

    function toggleAutoReadSpeed() {
      state.autoReadSpeed = state.autoReadSpeed === "slow" ? "normal" : "slow";
      persistSave();
      updateUI();
      showToast(state.autoReadSpeed === "slow" ? "🐢 Vorlese-Tempo: Langsam (zum Mitlesen)" : "▶ Vorlese-Tempo: Normal");
    }


    const HIJAZ_NOTES = [146.83, 155.56, 185.00, 196.00, 220.00, 233.08, 277.18, 293.66];
    const NAHAWAND_NOTES = [146.83, 164.81, 174.61, 196.00, 220.00, 233.08, 277.18, 293.66];
    const REGION_SOUND_PROFILES = {
      hafen: { kind: "sea", label: "Meeresrauschen & Oud", scale: NAHAWAND_NOTES },
      insel: { kind: "sea", label: "Lagunenwellen & Oud", scale: NAHAWAND_NOTES },
      schmiede: { kind: "forge", label: "Kupfer-Amboss & Hijaz-Oud", scale: HIJAZ_NOTES },
      wueste: { kind: "wind", label: "Wuestenwind & Hijaz-Oud", scale: HIJAZ_NOTES },
      salzsee: { kind: "wind", label: "Salzsee-Brise & Oud", scale: HIJAZ_NOTES },
      schlucht: { kind: "wind", label: "Schlucht-Echo & Hijaz-Oud", scale: HIJAZ_NOTES },
      karawanserei: { kind: "wind", label: "Karawanen-Abend & Oud", scale: HIJAZ_NOTES },
      oase: { kind: "garden", label: "Oasen-Quelle & Oud", scale: NAHAWAND_NOTES },
      garten: { kind: "garden", label: "Garten-Brunnen & Oud", scale: NAHAWAND_NOTES },
      bergdorf: { kind: "garden", label: "Wolkenwind & Oud", scale: NAHAWAND_NOTES },
      himmelsbruecke: { kind: "garden", label: "Himmelswind & Oud", scale: NAHAWAND_NOTES }
    };
    function getAmbientProfile(rid) {
      return REGION_SOUND_PROFILES[rid] || { kind: "city", label: "Hijaz-Oud", scale: HIJAZ_NOTES };
    }
    function playOudPluck(freq) {
      try {
        const ctxA = ensureAudioCtx();
        const now = ctxA.currentTime;
        const osc = ctxA.createOscillator(), g = ctxA.createGain();
        osc.type = "triangle"; osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.042, now + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0008, now + 1.9);
        osc.connect(g); g.connect(ctxA.destination);
        osc.start(now); osc.stop(now + 2.0);
      } catch (_) {}
    }
    function playFilteredNoise(kind) {
      try {
        const ctxA = ensureAudioCtx();
        const dur = kind === "sea" ? 2.6 : 2.1;
        const bufLen = Math.floor(ctxA.sampleRate * dur);
        const buf = ctxA.createBuffer(1, bufLen, ctxA.sampleRate);
        const data = buf.getChannelData(0);
        let last = 0;
        for (let i = 0; i < bufLen; i++) {
          last = (last + 0.04 * (Math.random() * 2 - 1)) / 1.04;
          data[i] = last * 2.5;
        }
        const src = ctxA.createBufferSource();
        src.buffer = buf;
        const filt = ctxA.createBiquadFilter();
        filt.type = "bandpass";
        filt.frequency.value = kind === "sea" ? 360 : 540;
        filt.Q.value = kind === "sea" ? 0.9 : 1.6;
        const g = ctxA.createGain();
        const now = ctxA.currentTime;
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(kind === "sea" ? 0.032 : 0.024, now + dur * 0.45);
        g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
        src.connect(filt); filt.connect(g); g.connect(ctxA.destination);
        src.start(now);
      } catch (_) {}
    }
    function playForgeRing() {
      try {
        const ctxA = ensureAudioCtx();
        const now = ctxA.currentTime;
        [622.25, 933.33].forEach((f) => {
          const osc = ctxA.createOscillator(), g = ctxA.createGain();
          osc.type = "sine"; osc.frequency.setValueAtTime(f, now);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.018, now + 0.015);
          g.gain.exponentialRampToValueAtTime(0.0006, now + 1.1);
          osc.connect(g); g.connect(ctxA.destination);
          osc.start(now); osc.stop(now + 1.2);
        });
      } catch (_) {}
    }
    function startAmbientLoop() {
      if (ambientTimer) { clearInterval(ambientTimer); ambientTimer = null; }
      const prof = getAmbientProfile(state.regionId);
      let step = 0;
      const pattern = [0, 2, 4, 3, 2, 1, 0, 4, 7, 5, 4, 2];
      playOudPluck(prof.scale[0]);
      if (prof.kind === "sea" || prof.kind === "wind") playFilteredNoise(prof.kind);
      ambientTimer = setInterval(() => {
        if (!state.ambientOn) return;
        const curProf = getAmbientProfile(state.regionId);
        step = (step + 1) % pattern.length;
        playOudPluck(curProf.scale[pattern[step]]);
        if ((curProf.kind === "sea" || curProf.kind === "wind") && step % 2 === 0) playFilteredNoise(curProf.kind);
        else if (curProf.kind === "forge" && step % 3 === 1) playForgeRing();
        else if (curProf.kind === "garden" && step % 3 === 2) playOudPluck(curProf.scale[7] * 2);
      }, 1650);
    }
    function restartAmbientForRegion() {
      if (!state.ambientOn) return;
      startAmbientLoop();
      updateUI();
    }
    function toggleAmbientAudio() {
      state.ambientOn = !state.ambientOn;
      if (ambientTimer) { clearInterval(ambientTimer); ambientTimer = null; }
      if (state.ambientOn) {
        const prof = getAmbientProfile(state.regionId);
        startAmbientLoop();
        showToast(`🎵 Klangkulisse aktiviert: ${prof.label}`);
      } else {
        showToast("🔇 Atmosphaere-Klaenge pausiert");
      }
      updateUI();
    }

