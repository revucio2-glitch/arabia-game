// ARABIA v1.8.0 – State, Save System & SM-2 Spaced Repetition
    const SAVE_KEY = "arabia_web_save_v2";
    const HARAKAT_RE = /[\u064B-\u065F\u0670\u06D6-\u06ED]/g;
    const LETTERS_BY_ID = Object.fromEntries(DATA.letters.map((l) => [l.id, l]));
    const DLG_BY_ID = Object.fromEntries(DATA.dialogues.map((d) => [d.id, d]));
    const VOCAB_BY_ID = Object.fromEntries(DATA.vocabulary.map((v) => [v.id, v]));
    const REGION_ORDER = Object.keys(REGIONS);
    const TOTAL_HOTSPOTS = Object.values(REGIONS).reduce((sum, r) => sum + (r.hotspots ? r.hotspots.length : 0), 0);
    const TODAY_ISO = new Date().toISOString().slice(0, 10);

    function daysBetweenIso(prevIso, currIso) {
      if (typeof prevIso !== "string" || typeof currIso !== "string") return NaN;
      const a = Date.parse(prevIso + "T00:00:00Z"), b = Date.parse(currIso + "T00:00:00Z");
      if (!Number.isFinite(a) || !Number.isFinite(b)) return NaN;
      return Math.round((b - a) / 86400000);
    }

    function addDaysIso(baseIso, days) {
      const ms = Date.parse(baseIso + "T00:00:00Z");
      if (!Number.isFinite(ms)) return TODAY_ISO;
      return new Date(ms + days * 86400000).toISOString().slice(0, 10);
    }

    const state = {
      regionId: "stadt",
      dayIdx: 0,
      mode: "explorer",
      harakat: "full",
      audioMode: "auto",
      autoRead: true,
      autoReadSpeed: "normal",
      adventurePath: false,
      immersion: false,
      xp: 0,
      coins: 45,
      streakDays: 1,
      dailyDate: TODAY_ISO,
      dailyProgress: { discover: 0, dialogue: 0, speak: 0 },
      srsCards: {},
      mounted: null,
      discovered: new Set(),
      written: new Set(),
      solvedDialogs: new Set(),
      answeredDlgNodes: new Set(),
      openGates: new Set(),
      cookedRecipes: new Set(),
      placedFurniture: new Set(),
      openedChests: new Set(),
      restoredStories: new Set(),
      solvedSentences: new Set(),
      solvedVerbs: new Set(),
      solvedConnector: new Set(),
      dictationSolved: new Set(),
      foundHotspots: new Set(),
      solvedMinigames: new Set(),
      spokenWords: new Set(),
      dailyClaimed: new Set(),
      dictationStreak: 0,
      player: { x: 0, y: 1.65, z: 10.2, yaw: 0 },
      cam: { panX: 0.25, panY: 0.5, zoom: 1.06, targetPanX: null, targetZoom: null, walkPhase: 0, moving: 0 },
      falcon: { diveNx: null, diveNy: null, diveT: 0, beamNx: null, beamNy: null, beamT: 0 },
      gateAnims: {},
      particles: [],
      ambientOn: false,
      keys: new Set(),
      joyVec: { x: 0, y: 0 },
      focusedObj: null,
      activeSceneTask: null,
      activeGateWord: [],
      clickableScreenItems: []
    };

    const SET_KEYS = [
      "discovered", "written", "solvedDialogs", "openGates",
      "cookedRecipes", "placedFurniture", "openedChests", "restoredStories",
      "solvedSentences", "solvedVerbs", "solvedConnector", "dictationSolved",
      "foundHotspots", "solvedMinigames", "spokenWords", "dailyClaimed"
    ];

    function isRegionCompleted(rid) {
      const r = REGIONS[rid];
      if (!r) return false;
      const anyDlg = (r.npcs || []).some((id) => state.solvedDialogs.has(id));
      const gateDone = r.gate ? state.openGates.has(r.gate.id) : false;
      return anyDlg || gateDone;
    }

    function isRegionUnlocked(rid) {
      if (!state.adventurePath) return true;
      const idx = REGION_ORDER.indexOf(rid);
      if (idx <= 0) return true;
      return isRegionCompleted(REGION_ORDER[idx - 1]);
    }

    function addToSrsDeck(vocabId) {
      if (!vocabId || !VOCAB_BY_ID[vocabId]) return;
      if (!state.srsCards[vocabId]) {
        state.srsCards[vocabId] = { interval: 0, ease: 2.5, reps: 0, dueDate: TODAY_ISO };
      }
    }

    function sm2ComputeNext(card, grade) {
      const c = card || { interval: 0, ease: 2.5, reps: 0, dueDate: TODAY_ISO };
      let ease = Number.isFinite(c.ease) ? c.ease : 2.5;
      let reps = Number.isFinite(c.reps) ? c.reps : 0;
      let interval = Number.isFinite(c.interval) ? c.interval : 0;
      if (grade < 3) {
        reps = 0;
        interval = 0;
        ease = Math.max(1.3, ease - 0.2);
      } else {
        reps += 1;
        if (reps === 1) interval = grade === 4 ? 2 : 1;
        else if (reps === 2) interval = grade === 4 ? 8 : 6;
        else interval = Math.max(1, Math.round(interval * ease * (grade === 4 ? 1.25 : 1.0)));
        ease = Math.max(1.3, Number((ease + (grade === 4 ? 0.15 : 0.0)).toFixed(2)));
      }
      return { interval, ease, reps, dueDate: addDaysIso(TODAY_ISO, interval) };
    }

    function sm2Review(vocabId, grade) {
      if (!VOCAB_BY_ID[vocabId]) return null;
      const next = sm2ComputeNext(state.srsCards[vocabId], grade);
      state.srsCards[vocabId] = next;
      return next;
    }

    function getDueSrsIds() {
      return Object.keys(state.srsCards).filter((vid) => {
        const c = state.srsCards[vid];
        return c && VOCAB_BY_ID[vid] && (!c.dueDate || c.dueDate <= TODAY_ISO);
      });
    }

    function pickNextSrsId(excludeId = null) {
      const due = getDueSrsIds().filter((id) => id !== excludeId);
      if (due.length) return due[0];
      const unseen = DATA.vocabulary.find((v) => !state.srsCards[v.id] && v.id !== excludeId);
      if (unseen) return unseen.id;
      const allKnown = Object.keys(state.srsCards).filter((id) => VOCAB_BY_ID[id] && id !== excludeId)
        .sort((a, b) => String(state.srsCards[a].dueDate).localeCompare(String(state.srsCards[b].dueDate)));
      return allKnown[0] || DATA.vocabulary[0].id;
    }

    function triggerFalconGuide(nx, ny) {
      state.falcon.beamNx = nx; state.falcon.beamNy = ny; state.falcon.beamT = 3.4;
      state.falcon.diveNx = nx; state.falcon.diveNy = ny; state.falcon.diveT = 1.6;
    }

    function triggerFalconCelebration(nx, ny) {
      state.falcon.diveNx = nx; state.falcon.diveNy = ny; state.falcon.diveT = 1.7;
    }

    function buildSavePayload() {
      const out = {
        format: "arabia-save-v1",
        saved_at_iso: new Date().toISOString(),
        xp: state.xp, coins: state.coins, mode: state.mode, harakat: state.harakat,
        audioMode: state.audioMode,
        autoRead: state.autoRead, autoReadSpeed: state.autoReadSpeed,
        adventurePath: state.adventurePath, immersion: state.immersion,
        streakDays: state.streakDays, dailyDate: state.dailyDate, dailyProgress: state.dailyProgress,
        srsCards: state.srsCards
      };
      for (const k of SET_KEYS) out[k] = [...state[k]];
      return out;
    }

    function applySaveObject(s) {
      if (!s || typeof s !== "object" || s.format !== "arabia-save-v1") {
        return { ok: false, error: "Ungueltiges Speicherformat (erwartet arabia-save-v1)." };
      }
      const xp = Number(s.xp), coins = Number(s.coins);
      if (!Number.isFinite(xp) || xp < 0 || !Number.isFinite(coins) || coins < 0) {
        return { ok: false, error: "Ungueltige XP- oder Muenzwerte im Backup." };
      }
      state.xp = Math.floor(xp);
      state.coins = Math.floor(coins);
      state.mode = s.mode === "scholar" ? "scholar" : "explorer";
      state.harakat = s.harakat === "off" ? "off" : "full";
      state.audioMode = (s.audioMode === "offline" || s.audioMode === "tts") ? s.audioMode : "auto";
      state.autoRead = s.autoRead === undefined ? true : Boolean(s.autoRead);
      state.autoReadSpeed = s.autoReadSpeed === "slow" ? "slow" : "normal";
      state.adventurePath = Boolean(s.adventurePath);
      state.immersion = Boolean(s.immersion);
      const savedStreak = (Number.isFinite(Number(s.streakDays)) && Number(s.streakDays) >= 1) ? Math.floor(Number(s.streakDays)) : 1;
      const deltaDays = daysBetweenIso(s.dailyDate, TODAY_ISO);
      let sameDay = false;
      if (deltaDays === 0 && s.dailyProgress && typeof s.dailyProgress === "object") {
        sameDay = true;
        state.streakDays = savedStreak;
        state.dailyDate = TODAY_ISO;
        state.dailyProgress = {
          discover: Math.max(0, Number(s.dailyProgress.discover) || 0),
          dialogue: Math.max(0, Number(s.dailyProgress.dialogue) || 0),
          speak: Math.max(0, Number(s.dailyProgress.speak) || 0)
        };
      } else {
        state.streakDays = deltaDays === 1 ? savedStreak + 1 : 1;
        state.dailyDate = TODAY_ISO;
        state.dailyProgress = { discover: 0, dialogue: 0, speak: 0 };
      }
      state.srsCards = {};
      if (s.srsCards && typeof s.srsCards === "object") {
        for (const [vid, c] of Object.entries(s.srsCards)) {
          if (VOCAB_BY_ID[vid] && c && typeof c === "object") {
            state.srsCards[vid] = {
              interval: Math.max(0, Number(c.interval) || 0),
              ease: Math.max(1.3, Number(c.ease) || 2.5),
              reps: Math.max(0, Number(c.reps) || 0),
              dueDate: typeof c.dueDate === "string" ? c.dueDate : TODAY_ISO
            };
          }
        }
      }
      SET_KEYS.forEach((k) => {
        state[k] = new Set(Array.isArray(s[k]) ? s[k].filter((x) => typeof x === "string") : []);
      });
      state.answeredDlgNodes.clear();
      if (!sameDay) state.dailyClaimed.clear();
      return { ok: true };
    }

    function importSaveJson(rawText) {
      try {
        const res = applySaveObject(JSON.parse(String(rawText)));
        if (!res.ok) return res;
        persistSave(); updateUI();
        return { ok: true };
      } catch (_) {
        return { ok: false, error: "Datei enthaelt kein gueltiges JSON." };
      }
    }

    function loadSave() {
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (raw) applySaveObject(JSON.parse(raw));
      } catch (_) {}
    }

    function persistSave() {
      try { localStorage.setItem(SAVE_KEY, JSON.stringify(buildSavePayload())); } catch (_) {}
    }

    const fmtAr = (txt) => state.harakat === "full" ? txt : String(txt).replace(HARAKAT_RE, "");

    let audioCtx = null;
