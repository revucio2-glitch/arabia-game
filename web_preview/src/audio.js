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
    const AUDIO_CLIPS_PLAIN = (() => {
      const m = {};
      if (typeof AUDIO_CLIPS === "object" && AUDIO_CLIPS) {
        for (const [k, v] of Object.entries(AUDIO_CLIPS)) {
          const stripped = String(k).replace(HARAKAT_RE, "").trim();
          if (stripped && !m[stripped]) m[stripped] = v;
        }
      }
      return m;
    })();

    function resolveOfflineAudioClip(text, clipKey = null) {
      if (typeof AUDIO_CLIPS !== "object" || !AUDIO_CLIPS) return null;
      if (clipKey && AUDIO_CLIPS[clipKey]) return AUDIO_CLIPS[clipKey];
      const raw = String(text || "").trim();
      if (!raw) return null;
      if (AUDIO_CLIPS[raw]) return AUDIO_CLIPS[raw];
      const stripped = raw.replace(HARAKAT_RE, "").trim();
      if (AUDIO_CLIPS_PLAIN[stripped]) return AUDIO_CLIPS_PLAIN[stripped];
      return null;
    }

    function playOfflineAudioClip(url, slow = false) {
      try {
        if (activeAudioEl) {
          activeAudioEl.pause();
          activeAudioEl.currentTime = 0;
        }
        const a = new Audio(url);
        a.playbackRate = slow ? 0.74 : 1.0;
        activeAudioEl = a;
        const p = a.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
        return true;
      } catch (_) {
        return false;
      }
    }

    function pickArabicVoice() {
      if (!("speechSynthesis" in window)) return null;
      const voices = window.speechSynthesis.getVoices() || [];
      if (!voices.length) return undefined; // Stimmen laden noch asynchron
      return voices.find((v) => /^ar[-_]SA/i.test(v.lang))
        || voices.find((v) => /^ar[-_]/i.test(v.lang))
        || voices.find((v) => v.lang.toLowerCase() === "ar")
        || null;
    }

    function speakArabic(text, slow = false, clipKey = null) {
      const clipUrl = resolveOfflineAudioClip(text, clipKey);
      const voice = pickArabicVoice();
      const mode = state.audioMode || "auto";

      // 1) Offline-MP3 bevorzugen wenn Modus "offline", oder fuer Echo-Hoerspiel, oder wenn keine ar-Systemstimme vorhanden
      if (clipUrl && (mode === "offline" || (clipKey && String(clipKey).startsWith("echo_")) || (mode === "auto" && !voice))) {
        if (playOfflineAudioClip(clipUrl, slow)) return;
      }

      // 2) Native Browser-TTS mit arabischer Stimme (oder wenn Nutzer "tts" erzwingt)
      if ("speechSynthesis" in window && mode !== "offline") {
        try {
          window.speechSynthesis.cancel();
          if (voice !== null) {
            const u = new SpeechSynthesisUtterance(text);
            if (voice) { u.voice = voice; u.lang = voice.lang; } else { u.lang = "ar-SA"; }
            u.rate = slow ? 0.65 : 0.92;
            window.speechSynthesis.speak(u);
            return;
          }
        } catch (_) {}
      }

      // 3) Zweiter Offline-Clip-Versuch falls verfuegbar
      if (clipUrl && playOfflineAudioClip(clipUrl, slow)) return;

      // 4) Sanfter Klang-Fallback + einmaliger Hinweis
      playChime([493.88, 659.25]);
      if (!warnedNoArabicVoice) {
        warnedNoArabicVoice = true;
        showToast("Hinweis: Offline-Audio fuer Basiswoerter aktiv; fuer lange Saetze ggf. Arabisch-Stimme aktivieren.");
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

