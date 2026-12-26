// ARABIA v1.8.0 – 2.5D Parallax Canvas Renderer, Falcon FX & Simulation
    function getRegionObjects() {
      const reg = REGIONS[state.regionId];
      const anc = reg.anchors;
      const objs = [];

      // Zeige in der Szene immer die naechsten 2 Buchstaben (plus alle bereits entdeckten im Radar), damit die Welt ruhig & cineastisch bleibt
      (reg.letterIds || []).forEach((lid, i) => {
        const L = LETTERS_BY_ID[lid];
        if (!L) return;
        const [nx, ny] = anc.letters[i % anc.letters.length];
        objs.push({ kind: "letter", id: "letter_" + lid, letter: L, nx, ny, letterIdx: i, ar: L.form_isolated, de: L.name_de });
      });

      (reg.npcs || []).forEach((did, i) => {
        const D = DLG_BY_ID[did];
        if (!D) return;
        const [nx, ny] = anc.npcs[i % anc.npcs.length];
        const firstNode = D.nodes.find((n) => n.id === D.entry_node_id) || D.nodes[0];
        objs.push({
          kind: "npc", id: "dlg_" + did, dlg: D,
          greetAr: firstNode?.arabic_vocalized || D.npc_name_ar,
          greetDe: firstNode?.german_translation || D.npc_name_de,
          nx, ny, ar: D.npc_name_ar, de: D.npc_name_de
        });
      });

      const spMap = anc.special || {};
      if (reg.special?.includes("bargain")) objs.push({ kind: "special", id: "sp_bargain", nx: spMap.sp_bargain[0], ny: spMap.sp_bargain[1], ar: "المُسَاوَمَةُ", de: "Basar-Feilschen" });
      if (reg.special?.includes("cargo")) objs.push({ kind: "special", id: "sp_cargo", nx: spMap.sp_cargo[0], ny: spMap.sp_cargo[1], ar: "القَائِمَةُ", de: "Frachtliste" });
      if (reg.special?.includes("apothecary")) objs.push({ kind: "special", id: "sp_apothecary", nx: spMap.sp_apothecary[0], ny: spMap.sp_apothecary[1], ar: "المِيزَانُ", de: "Rezept-Waage" });
      if (reg.special?.includes("cooking")) objs.push({ kind: "special", id: "sp_cooking", nx: spMap.sp_cooking[0], ny: spMap.sp_cooking[1], ar: "المَطْبَخُ", de: "Kueche" });
      if (reg.special?.includes("house")) objs.push({ kind: "special", id: "sp_house", nx: spMap.sp_house[0], ny: spMap.sp_house[1], ar: "بَيْتُكَ", de: "Oasenhaus" });
      if (reg.special?.includes("mount_horse")) objs.push({ kind: "special", id: "sp_horse", nx: spMap.sp_horse[0], ny: spMap.sp_horse[1], ar: "حِصَانٌ", de: "Pferd" });
      if (reg.special?.includes("mount_camel")) objs.push({ kind: "special", id: "sp_camel", nx: spMap.sp_camel[0], ny: spMap.sp_camel[1], ar: "جَمَلٌ", de: "Kamel" });
      if (reg.special?.includes("harvest")) objs.push({ kind: "special", id: "sp_harvest", nx: spMap.sp_harvest[0], ny: spMap.sp_harvest[1], ar: "القَطْفُ", de: "Granatapfel-Ernte" });
      if (reg.special?.includes("compass")) objs.push({ kind: "special", id: "sp_compass", nx: spMap.sp_compass[0], ny: spMap.sp_compass[1], ar: "البُوصَلَةُ", de: "Kompass-Stele" });
      if (reg.special?.includes("weather")) objs.push({ kind: "special", id: "sp_weather", nx: spMap.sp_weather[0], ny: spMap.sp_weather[1], ar: "الطَّقْسُ", de: "Wetter-Chronik" });
      if (reg.special?.includes("pearls")) objs.push({ kind: "special", id: "sp_pearls", nx: spMap.sp_pearls[0], ny: spMap.sp_pearls[1], ar: "الغَوْصُ", de: "Perlentauchen" });
      if (reg.special?.includes("antonyms")) objs.push({ kind: "special", id: "sp_antonyms", nx: spMap.sp_antonyms[0], ny: spMap.sp_antonyms[1], ar: "الأَضْدَادُ", de: "Spiegel-Gegensaetze" });
      if (reg.special?.includes("chest_desert_north")) objs.push({ kind: "special", id: "sp_chest", nx: spMap.sp_chest[0], ny: spMap.sp_chest[1], ar: "كَنْزٌ", de: "Schatztruhe" });
      if (reg.special?.includes("engraving")) objs.push({ kind: "special", id: "sp_engraving", nx: spMap.sp_engraving[0], ny: spMap.sp_engraving[1], ar: "النَّقْشُ", de: "Kupfer-Gravur" });
      if (reg.special?.includes("library")) objs.push({ kind: "special", id: "sp_library", nx: spMap.sp_library[0], ny: spMap.sp_library[1], ar: "المَكْتَبَةُ", de: "Bibliothek" });
      if (reg.special?.includes("debate")) objs.push({ kind: "special", id: "sp_debate", nx: spMap.sp_debate[0], ny: spMap.sp_debate[1], ar: "المُنَاظَرَةُ", de: "Schriftrollen-Debatte" });
      if (reg.special?.includes("astrolabe")) objs.push({ kind: "special", id: "sp_astrolabe", nx: spMap.sp_astrolabe[0], ny: spMap.sp_astrolabe[1], ar: "الأَسْطُرْلَابُ", de: "Astrolabium" });
      if (reg.special?.includes("echo")) objs.push({ kind: "special", id: "sp_echo", nx: spMap.sp_echo[0], ny: spMap.sp_echo[1], ar: "الصَّدَى", de: "Echo-Hoerspiel" });
      if (reg.special?.includes("library_c1")) objs.push({ kind: "special", id: "sp_library_c1", nx: spMap.sp_library_c1[0], ny: spMap.sp_library_c1[1], ar: "مِيثَاقٌ", de: "C1-Urkunde" });
      if (reg.special?.includes("sentence_bridge")) objs.push({ kind: "special", id: "sp_sentence_bridge", nx: spMap.sp_sentence_bridge[0], ny: spMap.sp_sentence_bridge[1], ar: "جِسْرُ الجُمْلَةِ", de: "Satzbau-Bruecke" });

      if (reg.gate && anc.gate) {
        objs.push({ kind: "gate", id: "gate_" + reg.gate.id, gate: reg.gate, nx: anc.gate[0], ny: anc.gate[1], ar: reg.gate.vow, de: `Tor: ${reg.gate.de}` });
      }
      (reg.hotspots || []).forEach((hs) => {
        objs.push({ kind: "hotspot", id: "hs_" + hs.id, hs, nx: hs.nx, ny: hs.ny, ar: hs.ar, de: hs.de });
      });
      return objs;
    }

    function getWaypointTarget(objs) {
      for (const o of objs) {
        if (o.kind === "letter" && !state.discovered.has(o.letter.id)) return o;
        if (o.kind === "npc" && !state.solvedDialogs.has(o.dlg.id)) return o;
        if (o.kind === "gate" && !state.openGates.has(o.gate.id)) return o;
        if (o.kind === "special" && o.id === "sp_chest" && !state.openedChests.has("chest_desert_north")) return o;
        const mgMap = {
          sp_apothecary: "apothecary", sp_compass: "compass", sp_pearls: "pearls",
          sp_engraving: "engraving", sp_astrolabe: "astrolabe",
          sp_cargo: "cargo", sp_harvest: "harvest", sp_weather: "weather",
          sp_antonyms: "antonyms", sp_debate: "debate", sp_echo: "echo", sp_sentence_bridge: "sentence_bridge"
        };
        if (o.kind === "special" && mgMap[o.id] && !state.solvedMinigames.has(mgMap[o.id])) return o;
      }
      return objs.find((o) => o.kind !== "hotspot") || objs[0] || null;
    }

    // =========================================================================
    // FOTOREALISTISCHE 3D-PARALLAX-ENGINE + ECHTZEIT-LICHT & PARTIKEL-FX
    // =========================================================================
    const canvas = document.getElementById("world-canvas");
    const ctx = canvas.getContext("2d");
    const miniCanvas = document.getElementById("minimap-canvas");
    const mctx = miniCanvas.getContext("2d");

    const DUST_MOTES = Array.from({ length: 28 }, (_, i) => ({
      x: (i * 0.37) % 1, y: (i * 0.61) % 1,
      r: 1.2 + (i % 4) * 0.7, speed: 0.008 + (i % 5) * 0.004, phase: i * 1.3
    }));

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(320, window.innerWidth);
      const h = Math.max(320, window.innerHeight);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    window.addEventListener("resize", resizeCanvas);

    function computeSceneTransform(W, H) {
      const img = getSceneImage(state.regionId);
      const imgAspect = (img && img.naturalWidth > 0) ? (img.naturalWidth / img.naturalHeight) : (16 / 9);
      const vpAspect = W / H;
      const baseZoom = state.cam.zoom;
      let drawW, drawH;
      if (vpAspect < imgAspect) {
        drawH = H * baseZoom;
        drawW = drawH * imgAspect;
      } else {
        drawW = W * baseZoom;
        drawH = drawW / imgAspect;
      }
      const extraX = Math.max(0, drawW - W);
      const extraY = Math.max(0, drawH - H);
      const bobY = Math.sin(state.cam.walkPhase) * 5.5 * state.cam.moving;
      const bobX = Math.cos(state.cam.walkPhase * 0.5) * 2.5 * state.cam.moving;
      const offX = -extraX * state.cam.panX + bobX;
      const offY = -extraY * state.cam.panY + bobY;
      return { img, drawW, drawH, offX, offY };
    }

    function renderMinimap(objs, waypoint) {
      const mw = miniCanvas.width, mh = miniCanvas.height, cx = mw / 2, cy = mh / 2, r = mw / 2 - 2;
      mctx.clearRect(0, 0, mw, mh);
      mctx.save();
      mctx.beginPath(); mctx.arc(cx, cy, r, 0, Math.PI * 2); mctx.clip();

      const bg = mctx.createRadialGradient(cx, cy, 4, cx, cy, r);
      bg.addColorStop(0, "rgba(44, 38, 30, 0.90)");
      bg.addColorStop(1, "rgba(14, 16, 22, 0.96)");
      mctx.fillStyle = bg; mctx.fillRect(0, 0, mw, mh);

      // Goldene Radar-Kreise & Kompass-Kreuz (Design 1 & 4)
      mctx.strokeStyle = "rgba(229, 190, 109, 0.25)";
      mctx.lineWidth = 1;
      mctx.beginPath(); mctx.arc(cx, cy, r * 0.52, 0, Math.PI * 2); mctx.stroke();
      mctx.beginPath(); mctx.moveTo(cx, 6); mctx.lineTo(cx, mh - 6); mctx.moveTo(6, cy); mctx.lineTo(mw - 6, cy); mctx.stroke();

      // Objekte relativ zu Kamera-Pan & Zoom
      const pNormX = state.cam.panX;
      const pNormY = 0.85 - (state.cam.zoom - 1.0) * 1.1;
      objs.forEach((o) => {
        const rx = (o.nx - pNormX) * (r * 1.55);
        const ry = (o.ny - pNormY) * (r * 1.45);
        const d = Math.hypot(rx, ry);
        const cl = d > r - 11 ? (r - 11) / d : 1;
        const mx = cx + rx * cl, my = cy + ry * cl;
        if (waypoint && waypoint.id === o.id) {
          mctx.fillStyle = "#ffe282";
          mctx.beginPath();
          mctx.moveTo(mx, my - 5); mctx.lineTo(mx + 4.5, my); mctx.lineTo(mx, my + 5); mctx.lineTo(mx - 4.5, my);
          mctx.closePath(); mctx.fill();
        } else {
          mctx.fillStyle = o.kind === "letter" ? (state.discovered.has(o.letter.id) ? "#64e898" : "#f7c954")
            : o.kind === "npc" ? "#7cd0ff"
            : o.kind === "gate" ? "#64e8e0" : "#e3b3ff";
          mctx.beginPath(); mctx.arc(mx, my, 3, 0, Math.PI * 2); mctx.fill();
        }
      });

      // Himmelsrichtungen (N/O/S/W) sauber innerhalb des Goldrings
      mctx.fillStyle = "#f2cf7e";
      mctx.font = "700 9px sans-serif";
      mctx.textAlign = "center"; mctx.textBaseline = "middle";
      mctx.fillText("N", cx, 14);
      mctx.fillText("S", cx, mh - 14);
      mctx.fillText("W", 14, cy);
      mctx.fillText("O", mw - 14, cy);

      // Spieler-Pfeil mittig
      mctx.fillStyle = "#fff9e8";
      mctx.beginPath();
      mctx.moveTo(cx, cy - 6); mctx.lineTo(cx + 4.5, cy + 5); mctx.lineTo(cx, cy + 2.5); mctx.lineTo(cx - 4.5, cy + 5);
      mctx.closePath(); mctx.fill();
      mctx.restore();
    }

    function render3D() {
      const W = window.innerWidth, H = window.innerHeight;
      const t = performance.now() * 0.001;
      const reg = REGIONS[state.regionId];
      const day = DAY_PHASES[state.dayIdx];
      const { img, drawW, drawH, offX, offY } = computeSceneTransform(W, H);

      // 1. Fotorealistische 3D-Szene zeichnen (oder warmer Wuesten-Verlauf waehrend Dekodierung)
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, offX, offY, drawW, drawH);
      } else {
        const bg = ctx.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, "#315b8c"); bg.addColorStop(0.5, "#d8b482"); bg.addColorStop(1, "#7d5c3a");
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      }

      // 2. Echtzeit Tageszeiten-Lichtstimmung & Sternenhimmel
      if (!reg.twilightScene || day.night) {
        ctx.fillStyle = day.tint;
        ctx.fillRect(0, 0, W, H);
      }

      if (day.sunbeams && !reg.twilightScene) {
        ctx.save();
        const beamGrad = ctx.createLinearGradient(W * 0.15, 0, W * 0.65, H * 0.85);
        beamGrad.addColorStop(0, day.id === "golden" ? "rgba(255, 196, 102, 0.20)" : "rgba(255, 244, 198, 0.14)");
        beamGrad.addColorStop(1, "rgba(255, 224, 148, 0)");
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(W * 0.10, 0); ctx.lineTo(W * 0.36, 0); ctx.lineTo(W * 0.72, H); ctx.lineTo(W * 0.34, H);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }

      if (day.night || reg.twilightScene) {
        // Funkelnde Sterne im oberen Himmel
        for (let i = 0; i < 38; i++) {
          const sx = ((i * 113 + 29 - state.cam.panX * 140) % W + W) % W;
          const sy = 12 + (i * 37) % Math.max(40, Math.floor(H * 0.28));
          const tw = (reg.twilightScene && !day.night ? 0.3 : 0.4) + 0.6 * Math.abs(Math.sin(t * 2.1 + i));
          ctx.fillStyle = `rgba(255, 250, 224, ${tw.toFixed(2)})`;
          ctx.fillRect(sx, sy, i % 3 === 0 ? 2.2 : 1.5, i % 3 === 0 ? 2.2 : 1.5);
        }
      }

      // 3. Pulsierendes warmes Laternen-Licht direkt an den Messing-Laternen der Szene!
      const lanternStrength = Math.max(day.lanternGlow, reg.twilightScene ? 0.68 : 0);
      if (lanternStrength > 0.12) {
        (reg.anchors.lanterns || []).forEach(([lx, ly], idx) => {
          const sx = offX + lx * drawW, sy = offY + ly * drawH;
          if (sx < -80 || sx > W + 80) return;
          const pulse = 1 + Math.sin(t * 4.5 + idx * 1.9) * 0.09;
          const rad = Math.min(W, H) * (day.night || reg.twilightScene ? 0.17 : 0.11) * pulse;
          const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, rad);
          g.addColorStop(0, `rgba(255, 232, 146, ${(0.90 * lanternStrength).toFixed(2)})`);
          g.addColorStop(0.35, `rgba(255, 178, 68, ${(0.45 * lanternStrength).toFixed(2)})`);
          g.addColorStop(1, "rgba(255, 150, 40, 0)");
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(sx, sy, rad, 0, Math.PI * 2); ctx.fill();
        });
      }

      // 4. Schwebende goldene Staubpartikel / Gluehwuermchen
      for (const m of DUST_MOTES) {
        const px = ((m.x + t * m.speed * 0.35 - state.cam.panX * 0.2) % 1 + 1) % 1 * W;
        const py = ((m.y - t * m.speed) % 1 + 1) % 1 * H;
        const alpha = (day.night ? 0.55 : 0.35) * (0.5 + 0.5 * Math.sin(t * 2.5 + m.phase));
        ctx.fillStyle = `rgba(255, 232, 152, ${alpha.toFixed(2)})`;
        ctx.beginPath(); ctx.arc(px, py, m.r, 0, Math.PI * 2); ctx.fill();
      }

      // 5. Interaktive In-Scene-Elemente direkt an ihren echten Welt-Ankern zeichnen
      const objs = getRegionObjects();
      const waypoint = getWaypointTarget(objs);
      state.clickableScreenItems = [];

      // Buchstaben: immer den aktuellen naechsten unentdeckten Buchstaben gross ueber der Haupt-Stele + bis zu 2 weitere dezent
      const undiscoveredLetters = objs.filter((o) => o.kind === "letter" && !state.discovered.has(o.letter.id));
      const activeLetters = new Set(undiscoveredLetters.slice(0, 2).map((o) => o.id));
      if (!activeLetters.size) {
        const firstL = objs.find((o) => o.kind === "letter");
        if (firstL) activeLetters.add(firstL.id);
      }

      for (const o of objs) {
        const sx = offX + o.nx * drawW;
        const sy = offY + o.ny * drawH;
        if (sx < -60 || sx > W + 60 || sy < -60 || sy > H + 60) continue;
        const isWp = waypoint && waypoint.id === o.id;

        if (o.kind === "letter") {
          if (!activeLetters.has(o.id) && !state.discovered.has(o.letter.id)) continue;
          const found = state.discovered.has(o.letter.id);
          const bob = Math.sin(t * 2.6 + o.nx * 8) * 6;
          const r = isWp ? 36 : 24;
          const gl = ctx.createRadialGradient(sx, sy + bob, 3, sx, sy + bob, r * 1.9);
          gl.addColorStop(0, found ? "rgba(102, 236, 156, 0.85)" : "rgba(255, 218, 96, 0.95)");
          gl.addColorStop(0.5, found ? "rgba(62, 198, 120, 0.35)" : "rgba(245, 178, 52, 0.42)");
          gl.addColorStop(1, "rgba(255, 198, 66, 0)");
          ctx.fillStyle = gl;
          ctx.beginPath(); ctx.arc(sx, sy + bob, r * 1.9, 0, Math.PI * 2); ctx.fill();

          // Funkelnde Gold-Partikel um den schwebenden Buchstaben (Design 1!)
          for (let p = 0; p < 5; p++) {
            const ang = t * 1.6 + p * 1.25;
            const px = sx + Math.cos(ang) * r * 0.72;
            const py = sy + bob - ((t * 18 + p * 11) % 34) + 12;
            ctx.fillStyle = "rgba(255, 245, 196, 0.85)";
            ctx.beginPath(); ctx.arc(px, py, 1.8, 0, Math.PI * 2); ctx.fill();
          }

          ctx.save();
          ctx.shadowColor = found ? "rgba(92,235,148,0.9)" : "rgba(255,204,72,0.95)";
          ctx.shadowBlur = 16;
          ctx.fillStyle = found ? "#e8fff2" : "#fff7d6";
          ctx.font = `700 ${Math.round(r * 1.48)}px "Noto Naskh Arabic", serif`;
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText(o.letter.form_isolated, sx, sy + bob);
          ctx.restore();

          if (isWp) drawQuestDiamond(sx, sy + bob - r * 1.35, 10);
          state.clickableScreenItems.push({ id: o.id, x: sx, y: sy + bob, radius: Math.max(36, r * 1.4) });
        } else if (o.kind === "npc") {
          const solved = state.solvedDialogs.has(o.dlg.id);
          const arLine = shortPhrase(o.greetAr);
          const deLine = solved ? `✓ ${o.de.split(" (")[0]}` : o.de.split(" (")[0];
          drawFloatingBubble(sx, sy + Math.sin(t * 1.8 + o.nx * 5) * 3, arLine, deLine, isWp, "#fff4d2");
          state.clickableScreenItems.push({ id: o.id, x: sx, y: sy, radius: 52 });
        } else if (o.kind === "special") {
          drawFloatingBubble(sx, sy + Math.sin(t * 2.0 + o.nx * 6) * 3, fmtAr(o.ar), o.de, isWp, "#ffe494");
          state.clickableScreenItems.push({ id: o.id, x: sx, y: sy, radius: 48 });
        } else if (o.kind === "gate") {
          const isOpen = state.openGates.has(o.gate.id);
          const liveWord = (state.activeSceneTask === "gate" && state.activeGateWord.length) ? state.activeGateWord.join("") : null;
          const arText = isOpen ? fmtAr(o.gate.vow) : (liveWord || "؟ ؟ ؟");
          const gl = ctx.createRadialGradient(sx, sy, 4, sx, sy, 58);
          gl.addColorStop(0, isOpen ? "rgba(92,236,154,0.75)" : "rgba(80,236,228,0.82)");
          gl.addColorStop(1, "rgba(80,236,228,0)");
          ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(sx, sy, 58, 0, Math.PI * 2); ctx.fill();

          ctx.fillStyle = "rgba(12, 20, 32, 0.84)";
          ctx.beginPath(); ctx.roundRect(sx - 56, sy - 28, 112, 56, 16); ctx.fill();
          ctx.strokeStyle = isOpen ? "#7ce59f" : "#64e8e0"; ctx.lineWidth = 2; ctx.stroke();
          ctx.fillStyle = isOpen ? "#b6ffd8" : "#ddffff";
          ctx.font = `700 24px "Noto Naskh Arabic", serif`;
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText(arText, sx, sy - 5);
          ctx.fillStyle = "#f2d692"; ctx.font = "600 11px sans-serif";
          ctx.fillText(isOpen ? "Tor offen" : o.gate.de, sx, sy + 17);
          if (!isOpen) {
            if (isWp) drawQuestDiamond(sx, sy - 42, 9);
            state.clickableScreenItems.push({ id: o.id, x: sx, y: sy, radius: 56 });
          }
        } else if (o.kind === "hotspot") {
          const found = state.foundHotspots.has(o.hs.id);
          const pulse = 1 + Math.sin(t * 3.4 + o.nx * 14) * 0.16;
          const gr = found ? 16 : 22;
          const gl = ctx.createRadialGradient(sx, sy, 2, sx, sy, gr * pulse);
          gl.addColorStop(0, found ? "rgba(108, 238, 166, 0.72)" : "rgba(255, 224, 120, 0.88)");
          gl.addColorStop(1, "rgba(255, 210, 90, 0)");
          ctx.fillStyle = gl;
          ctx.beginPath(); ctx.arc(sx, sy, gr * pulse, 0, Math.PI * 2); ctx.fill();

          ctx.save();
          ctx.fillStyle = found ? "#b9ffd8" : "#fff7d0";
          ctx.strokeStyle = found ? "#34b876" : "#d49b35";
          ctx.lineWidth = 1.4;
          const sz = (found ? 6.5 : 9) * pulse;
          ctx.beginPath();
          ctx.moveTo(sx, sy - sz); ctx.lineTo(sx + sz * 0.36, sy - sz * 0.36);
          ctx.lineTo(sx + sz, sy); ctx.lineTo(sx + sz * 0.36, sy + sz * 0.36);
          ctx.lineTo(sx, sy + sz); ctx.lineTo(sx - sz * 0.36, sy + sz * 0.36);
          ctx.lineTo(sx - sz, sy); ctx.lineTo(sx - sz * 0.36, sy - sz * 0.36);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
          state.clickableScreenItems.push({ id: o.id, x: sx, y: sy, radius: 30 });
        }
      }

      // 5b. Begleiter-Falke "Shahin" (صَقْرٌ) mit Sturzflug-Animation & goldenem Ziel-Lichtband
      {
        let fx = W * (0.28 + 0.44 * (0.5 + 0.5 * Math.sin(t * 0.24)));
        let fy = Math.max(96, H * 0.16) + Math.sin(t * 1.4) * 11;
        if (state.falcon.diveT > 0 && state.falcon.diveNx !== null) {
          const tx = Math.max(40, Math.min(W - 40, offX + state.falcon.diveNx * drawW));
          const ty = Math.max(70, Math.min(H - 120, offY + state.falcon.diveNy * drawH));
          const p = Math.sin(Math.min(1, state.falcon.diveT / 1.7) * Math.PI);
          fx = fx + (tx - fx) * p * 0.85;
          fy = fy + (ty - fy) * p * 0.85;
          if (Math.random() < 0.35) {
            state.particles.push({ x: fx, y: fy, vx: (Math.random() - 0.5) * 18, vy: -12, r: 2.0, life: 0.45, maxLife: 0.45, color: "#ffe58c" });
          }
        }
        // Goldenes Ziel-Lichtband von Shahin zum Wegpunkt
        if (state.falcon.beamT > 0 && state.falcon.beamNx !== null) {
          const bx = offX + state.falcon.beamNx * drawW;
          const by = offY + state.falcon.beamNy * drawH;
          const alpha = Math.min(1, state.falcon.beamT / 0.8) * 0.72;
          ctx.save();
          const grad = ctx.createLinearGradient(fx, fy, bx, by);
          grad.addColorStop(0, `rgba(255, 232, 146, ${alpha.toFixed(2)})`);
          grad.addColorStop(1, `rgba(116, 238, 224, ${(alpha * 0.9).toFixed(2)})`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 3.2;
          ctx.setLineDash([10, 7]);
          ctx.lineDashOffset = -t * 48;
          ctx.beginPath();
          ctx.moveTo(fx, fy);
          ctx.quadraticCurveTo((fx + bx) * 0.5, Math.min(fy, by) - 48, bx, by);
          ctx.stroke();
          ctx.restore();
        }
        const flap = Math.sin(t * (state.falcon.diveT > 0 ? 11.5 : 5.2)) * 5;
        ctx.save();
        const fg = ctx.createRadialGradient(fx, fy, 2, fx, fy, 28);
        fg.addColorStop(0, "rgba(255, 224, 130, 0.52)");
        fg.addColorStop(1, "rgba(255, 210, 90, 0)");
        ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(fx, fy, 28, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#fff1c2"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(fx - 14, fy - flap * 0.7);
        ctx.quadraticCurveTo(fx - 6, fy - 7 - flap * 0.3, fx, fy);
        ctx.quadraticCurveTo(fx + 6, fy - 7 - flap * 0.3, fx + 14, fy - flap * 0.7);
        ctx.stroke();
        ctx.fillStyle = "#f5cf76";
        ctx.beginPath(); ctx.arc(fx, fy + 1, 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        state.clickableScreenItems.push({ id: "falcon_shahin", x: fx, y: fy, radius: 28 });
      }

      // 6. Schwebende goldene XP- & Entdeckungs-Partikel-Effekte direkt ueber der Szene
      if (state.particles.length) {
        ctx.save();
        for (const p of state.particles) {
          const a = Math.max(0, Math.min(1, p.life / p.maxLife));
          if (p.label) {
            ctx.globalAlpha = a;
            ctx.font = "700 15px system-ui, sans-serif";
            ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.fillStyle = "rgba(10, 14, 24, 0.78)";
            const tw = ctx.measureText(p.label).width + 20;
            ctx.beginPath(); ctx.roundRect(p.x - tw / 2, p.y - 13, tw, 26, 999); ctx.fill();
            ctx.strokeStyle = p.color || "#f6d482"; ctx.lineWidth = 1.3; ctx.stroke();
            ctx.fillStyle = p.color || "#ffe79c";
            ctx.fillText(p.label, p.x, p.y);
          } else {
            ctx.globalAlpha = a;
            ctx.fillStyle = p.color || "#ffe58c";
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
          }
        }
        ctx.restore();
      }

      // Sanfte Kino-Vignette an den Raendern fuer Fokus & Lesbarkeit des HUDs
      const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.34, W * 0.5, H * 0.5, Math.max(W, H) * 0.78);
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(8, 10, 16, 0.42)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);

      renderMinimap(objs, waypoint);
    }

    function drawFloatingBubble(sx, sy, arLine, deLine, highlight, arCol) {
      ctx.save();
      ctx.font = '700 16px "Noto Naskh Arabic", serif';
      const w1 = ctx.measureText(arLine).width;
      ctx.font = "500 11px system-ui, sans-serif";
      const w2 = ctx.measureText(deLine).width;
      const W = window.innerWidth;
      const bw = Math.min(W - 16, Math.max(96, Math.max(w1, w2) + 26)), bh = 48;
      const bx = Math.max(bw / 2 + 8, Math.min(W - bw / 2 - 8, sx));
      const tipX = Math.max(bx - bw / 2 + 12, Math.min(bx + bw / 2 - 12, sx));
      ctx.fillStyle = "rgba(14, 18, 28, 0.78)";
      ctx.beginPath(); ctx.roundRect(bx - bw / 2, sy - bh / 2, bw, bh, 12); ctx.fill();
      ctx.strokeStyle = highlight ? "rgba(246, 206, 114, 0.92)" : "rgba(229, 190, 109, 0.48)";
      ctx.lineWidth = highlight ? 1.8 : 1.2; ctx.stroke();
      // Kleiner Sprechblasen-Zeiger nach unten (Design 1!)
      ctx.fillStyle = "rgba(14, 18, 28, 0.78)";
      ctx.beginPath();
      ctx.moveTo(tipX - 6, sy + bh / 2); ctx.lineTo(tipX + 6, sy + bh / 2); ctx.lineTo(tipX, sy + bh / 2 + 7);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = arCol; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = '700 16px "Noto Naskh Arabic", serif';
      ctx.fillText(arLine, bx, sy - 8, bw - 14);
      ctx.fillStyle = "#ded5c0"; ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText(deLine, bx, sy + 12, bw - 14);
      if (highlight) drawQuestDiamond(bx, sy - bh / 2 - 14, 8);
      ctx.restore();
    }

    function drawQuestDiamond(x, y, s) {
      ctx.save();
      const g = ctx.createRadialGradient(x, y, 1, x, y, s * 2.2);
      g.addColorStop(0, "rgba(255, 224, 124, 0.92)");
      g.addColorStop(1, "rgba(255, 210, 90, 0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, s * 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffe68c"; ctx.strokeStyle = "#fff9e0"; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.72, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s * 0.72, y);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // =========================================================================
    // SIMULATION, IN-SCENE OVERLAY & DIALOGS
    // =========================================================================
    const dialog = document.getElementById("game-dialog");
    const dialogTitle = document.getElementById("dialog-title");
    const dialogBody = document.getElementById("dialog-body");
    const sceneLayer = document.getElementById("scene-task-layer");
    const sceneCard = document.getElementById("scene-card");
    let activeRecognition = null;
    let pearlDiveTimer = null;
    function stopPearlTimer() {
      if (pearlDiveTimer) { clearInterval(pearlDiveTimer); pearlDiveTimer = null; }
    }
    function stopSpeechRecognition() {
      if (activeRecognition) {
        try { activeRecognition.abort(); } catch (_) {}
        activeRecognition = null;
      }
    }

    if (!("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOut = (e) => { const r = dialog.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
      dialog.addEventListener("pointerdown", (e) => { pressedOutside = isOut(e); });
      dialog.addEventListener("pointerup", (e) => { if (pressedOutside && isOut(e)) dialog.close(); });
    }
    dialog.addEventListener("close", () => { stopSpeechRecognition(); if (typeof stopReadAlong === "function") stopReadAlong(); if (typeof stop3DViewer === "function") stop3DViewer(); dialog.returnValue = ""; state.keys.clear(); resetJoystick(); });
    window.addEventListener("blur", () => { state.keys.clear(); resetJoystick(); dragging = false; });

    function openDialogSafe() {
      closeSceneTask();
      state.keys.clear(); resetJoystick();
      if (!dialog.open) dialog.showModal();
    }

    function openSceneTask(kind, html) {
      if (dialog.open) dialog.close();
      stopPearlTimer();
      if (typeof stopReadAlong === "function") stopReadAlong();
      state.keys.clear(); resetJoystick();
      state.activeSceneTask = kind;
      sceneCard.innerHTML = html;
      sceneLayer.classList.remove("hidden");
      document.getElementById("center-prompt-wrap").classList.add("hidden");
    }

    function closeSceneTask() {
      stopPearlTimer();
      if (typeof stopReadAlong === "function") stopReadAlong();
      state.activeSceneTask = null;
      state.activeGateWord = [];
      sceneLayer.classList.add("hidden");
      sceneCard.innerHTML = "";
    }

    function showToast(msg) {
      const el = document.getElementById("toast-banner");
      el.textContent = msg;
      el.classList.remove("hidden");
      document.getElementById("live-status").textContent = msg;
      clearTimeout(showToast._t);
      showToast._t = setTimeout(() => el.classList.add("hidden"), 3400);
    }

    function spawnBurst(sx, sy, label, color = "#ffe58c") {
      for (let i = 0; i < 16; i++) {
        const ang = (Math.PI * 2 * i) / 16 + Math.random() * 0.3;
        const spd = 45 + Math.random() * 95;
        state.particles.push({
          x: sx, y: sy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 35,
          r: 2 + Math.random() * 2.4, life: 0.75 + Math.random() * 0.35, maxLife: 1.1, color
        });
      }
      if (label) {
        state.particles.push({ x: sx, y: sy - 14, vx: 0, vy: -38, r: 0, life: 1.45, maxLife: 1.45, label, color });
      }
    }

    function spawnAnchorBurst(nx, ny, label, color = "#ffe58c") {
      const W = window.innerWidth, H = window.innerHeight;
      const { drawW, drawH, offX, offY } = computeSceneTransform(W, H);
      const sx = Math.max(60, Math.min(W - 60, offX + nx * drawW));
      const sy = Math.max(90, Math.min(H - 120, offY + ny * drawH));
      spawnBurst(sx, sy, label, color);
    }

    function focusAnchor(nx, zoom = 1.12) {
      state.cam.targetPanX = Math.max(0.0, Math.min(1.0, nx));
      state.cam.targetZoom = Math.max(1.04, Math.min(1.36, zoom));
    }

    function updateSimulation(dt) {
      for (const gid of state.openGates) state.gateAnims[gid] = Math.min(1, (state.gateAnims[gid] || 0) + dt * 0.9);
      if (state.falcon.diveT > 0) state.falcon.diveT = Math.max(0, state.falcon.diveT - dt);
      if (state.falcon.beamT > 0) state.falcon.beamT = Math.max(0, state.falcon.beamT - dt);
      // Partikel auch waehrend In-Scene-Overlays sanft weiterlaufen lassen
      if (state.particles.length) {
        for (let i = state.particles.length - 1; i >= 0; i--) {
          const p = state.particles[i];
          p.life -= dt;
          if (p.life <= 0) { state.particles.splice(i, 1); continue; }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (!p.label) p.vy += 120 * dt;
        }
      }
      if (dialog.open || state.activeSceneTask) return;

      const speedMul = state.mounted ? 1.85 : 1.0;
      let fwd = -state.joyVec.y, side = state.joyVec.x;
      if (state.keys.has("KeyW") || state.keys.has("ArrowUp")) fwd += 1;
      if (state.keys.has("KeyS") || state.keys.has("ArrowDown")) fwd -= 1;
      if (state.keys.has("KeyA") || state.keys.has("ArrowLeft") || state.keys.has("KeyQ")) side -= 1;
      if (state.keys.has("KeyD") || state.keys.has("ArrowRight")) side += 1;

      const mag = Math.hypot(fwd, side);
      if (mag > 1) { fwd /= mag; side /= mag; }

      if (Math.abs(fwd) > 0.04 || Math.abs(side) > 0.04) {
        state.cam.targetPanX = null;
        state.cam.targetZoom = null;
        state.cam.panX = Math.max(0.0, Math.min(1.0, state.cam.panX + side * 0.42 * speedMul * dt));
        state.cam.zoom = Math.max(1.04, Math.min(1.42, state.cam.zoom + fwd * 0.24 * speedMul * dt));
        state.cam.walkPhase += dt * (state.mounted ? 11.0 : 7.5);
        state.cam.moving = Math.min(1, state.cam.moving + dt * 5);
        state.player.x = (state.cam.panX - 0.5) * 10.0;
        state.player.z = Math.max(-20.0, Math.min(12.2, state.player.z - fwd * 5.6 * speedMul * dt));
      } else {
        state.cam.moving = Math.max(0, state.cam.moving - dt * 5);
        if (state.cam.targetPanX !== null) {
          const dp = state.cam.targetPanX - state.cam.panX;
          state.cam.panX += dp * Math.min(1, dt * 4.5);
          state.player.x = (state.cam.panX - 0.5) * 10.0;
          if (Math.abs(dp) < 0.004) { state.cam.panX = state.cam.targetPanX; state.cam.targetPanX = null; }
        }
        if (state.cam.targetZoom !== null) {
          const dz = state.cam.targetZoom - state.cam.zoom;
          state.cam.zoom += dz * Math.min(1, dt * 4.0);
          if (Math.abs(dz) < 0.004) { state.cam.zoom = state.cam.targetZoom; state.cam.targetZoom = null; }
        }
      }

      // Fokussiere das naechste sichtbare Haupt-Objekt zur Bildschirmmitte (Design 4 Prompt)
      const W = window.innerWidth, H = window.innerHeight;
      const { drawW, drawH, offX, offY } = computeSceneTransform(W, H);
      const objs = getRegionObjects();
      const wp = getWaypointTarget(objs);
      let best = wp, bestD = 99999;
      for (const o of objs) {
        if (o.kind === "hotspot") continue;
        if (o.kind === "gate" && state.openGates.has(o.gate.id)) continue;
        const sx = offX + o.nx * drawW, sy = offY + o.ny * drawH;
        if (sx < 24 || sx > W - 24 || sy < 40 || sy > H - 80) continue;
        const d = Math.hypot(sx - W * 0.5, sy - H * 0.52);
        if (d < bestD) { bestD = d; best = o; }
      }
      state.focusedObj = best;
      const pw = document.getElementById("center-prompt-wrap");
      const orb = document.getElementById("btn-action-orb");
      if (best) {
        document.getElementById("prompt-ar").textContent = fmtAr(best.ar || "");
        document.getElementById("prompt-de").textContent = best.de.split(" (")[0];
        pw.classList.remove("hidden");
        orb.classList.add("has-target");
      } else {
        pw.classList.add("hidden");
        orb.classList.remove("has-target");
      }
    }

    function switchRegion(rid) {
      if (!REGIONS[rid]) return;
      getSceneImage(rid);
      closeSceneTask();
      if (dialog.open) dialog.close();
      state.regionId = rid;
      state.falcon.diveT = 0; state.falcon.beamT = 0;
      state.player = { x: 0, y: 1.65, z: 10.2, yaw: 0 };
      state.cam = { panX: REGIONS[rid].defaultPan ?? 0.5, panY: 0.5, zoom: 1.06, targetPanX: null, targetZoom: null, walkPhase: 0, moving: 0 };
      showToast(`${REGIONS[rid].name_de} (${REGIONS[rid].name_ar})`);
      if (state.ambientOn && typeof restartAmbientForRegion === "function") restartAmbientForRegion();
      updateUI();
    }

