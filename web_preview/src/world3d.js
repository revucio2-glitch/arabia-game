// ARABIA v2.1.0 – Seamless 4-Zone Walkable 3D Open World + Horse/Camel Riding (Three.js + 21 Blender 4.0.2 HQ GLBs, 100% Offline)
    const WORLD3D_ZONES = [
      { id: "courtyard", short: "Hof", de: "Hof der Buchstaben", ar: "سَاحَةُ الحُرُوفِ", spawn: [0, 1.72, 11.4], yaw: 0.0 },
      { id: "bazaar", short: "Basar", de: "Der Große Basar", ar: "السُّوقُ الكَبِيرُ", spawn: [0, 1.72, -16.5], yaw: 0.0 },
      { id: "oasis", short: "Oase", de: "Oasental & Reitstall", ar: "وَاحَةُ البَيْتِ", spawn: [-22.5, 1.72, 3.5], yaw: 0.65 },
      { id: "harbor", short: "Hafen", de: "Hafen der Seefahrer", ar: "مِينَاءُ البَحَّارَةِ", spawn: [22.0, 1.72, 2.5], yaw: -1.15 }
    ];

    const WORLD3D_PROPS = [
      // ZONE 1: HOF DER BUCHSTABEN (Mitte)
      { id: "w3d_fountain", zone: "courtyard", file: "mod_caravanserai_fountain.glb", pos: [0, 0, 0], rotY: 0, scale: 1.0, ar: "نَافُورَةٌ", translit: "nāfūra", de: "Karawanserei-Hofbrunnen", lore: "Das plätschernde Herz des Hofes mit türkisen Zellige-Kacheln und Marmor-Lotusschale." },
      { id: "w3d_archway", zone: "courtyard", file: "mod_sandstone_archway.glb", pos: [0, 0, -13.0], rotY: 0, scale: 1.25, ar: "قَوْسٌ حَجَرِيٌّ", translit: "qaws ḥaǧarī", de: "Tor zum Großen Basar", lore: "Geh einfach hindurch nach Norden, um direkt den Großen Basar (السُّوقُ الكَبِيرُ) zu betreten!" },
      { id: "w3d_astrolabe", zone: "courtyard", file: "mod_brass_astrolabe.glb", pos: [-8.2, 0, -4.4], rotY: Math.PI * 0.25, scale: 1.05, ar: "أَسْطُرْلَابٌ", translit: "asṭurlāb", de: "Messing-Astrolabium", lore: "Astronomisches Meisterwerk zur Bestimmung der Sterne und Himmelsrichtungen." },
      { id: "w3d_karim", zone: "courtyard", file: "char_scholar_karim.glb", pos: [-2.8, 0, 4.6], rotY: 0.42, scale: 1.05, ar: "الأُسْتَاذُ كَرِيم", translit: "al-ustāḏ karīm", de: "Meister Karim", lore: "'أَهْلًا وَسَهْلًا – Erkunde alle 4 3D-Zonen: Basar im Norden, Oase mit Reittieren im Westen, Hafen im Osten!'" },
      { id: "w3d_stele_alif", zone: "courtyard", file: "mod_letter_stele.glb", pos: [4.4, 0, -7.8], rotY: -0.25, scale: 0.95, ar: "أَلِف (أ)", translit: "alif", de: "Buchstaben-Stele Alif", lore: "Der erste Buchstabe des arabischen Alphabets – gerade wie ein Sonnenstrahl." },
      { id: "w3d_stele_ba", zone: "courtyard", file: "mod_letter_stele.glb", pos: [-4.4, 0, -7.8], rotY: 0.25, scale: 0.95, ar: "بَاء (ب)", translit: "bāʾ", de: "Buchstaben-Stele Ba", lore: "Ein Boot mit einem Punkt darunter – der Beginn von بَاب (Tor) und بَيْت (Haus)." },
      { id: "w3d_lectern", zone: "courtyard", file: "mod_manuscript_lectern.glb", pos: [8.4, 0, -4.6], rotY: -Math.PI * 0.45, scale: 1.05, ar: "مِنَصَّةُ المَخْطُوطَاتِ", translit: "minaṣṣat al-maḫṭūṭāt", de: "Manuskript-Lesepult", lore: "Hier studieren die Gelehrten wertvolle arabische Handschriften (مَخْطُوطَات)." },
      { id: "w3d_waystone", zone: "courtyard", file: "mod_fast_travel_waystone.glb", pos: [6.4, 0, 6.2], rotY: -0.4, scale: 1.0, ar: "حَجَرُ السَّفَرِ", translit: "ḥaǧar as-safar", de: "Schnellreise-Wegstein", lore: "Verbindet die 4 3D-Zonen mit einem Klick über die Schnellreise-Leiste oben." },

      // ZONE 2: DER GROSSE BASAR & STERNENWARTE (Norden: z = -16 bis -48)
      { id: "w3d_stall_spice", zone: "bazaar", file: "mod_market_stall.glb", pos: [7.4, 0, -23.0], rotY: -Math.PI * 0.5, scale: 1.05, ar: "دُكَّانُ التَّوَابِلِ", translit: "dukkān at-tawābil", de: "Gewürzstand im Basar", lore: "Safran (زَعْفَرَان), Sumach, Kurkuma und frische Minze duften über den gesamten Basar." },
      { id: "w3d_stall_silk", zone: "bazaar", file: "mod_market_stall.glb", pos: [-7.4, 0, -23.0], rotY: Math.PI * 0.5, scale: 1.05, ar: "دُكَّانُ الحَرِيرِ", translit: "dukkān al-ḥarīr", de: "Seiden- & Teppichstand", lore: "Handgewebte Karawanenteppiche und rot-goldene Stoffe aus Damaskus und Fès." },
      { id: "w3d_stall_pottery", zone: "bazaar", file: "mod_market_stall.glb", pos: [7.4, 0, -32.0], rotY: -Math.PI * 0.5, scale: 1.05, ar: "دُكَّانُ الفَخَّارِ", translit: "dukkān al-faḫḫār", de: "Töpfer- & Amphorenstand", lore: "Gebrannte Terrakotta-Amphoren und gehämmerte Messingschalen für die Karawanen." },
      { id: "w3d_bazaar_chest", zone: "bazaar", file: "mod_treasure_chest.glb", pos: [-7.2, 0, -32.0], rotY: Math.PI * 0.35, scale: 1.15, ar: "صُنْدُوقُ الكَنْزِ", translit: "ṣundūq al-kanz", de: "Basar-Schatztruhe", lore: "Mit Messing beschlagene Zedernholz-Truhe voller Goldmünzen und Gewürz-Gewichte." },
      { id: "w3d_sky_bridge", zone: "bazaar", file: "mod_sky_bridge_arch.glb", pos: [0, 0, -39.5], rotY: 0, scale: 1.18, ar: "جِسْرُ السَّمَاءِ", translit: "ǧisr as-samāʾ", de: "Wolkenbrücken-Bogen", lore: "Monumentaler Spitzbogen am Nordende des Basars mit Blick zur Sternwarten-Kuppel." },
      { id: "w3d_obs_dome", zone: "bazaar", file: "mod_observatory_dome.glb", pos: [0, 0, -48.5], rotY: 0, scale: 1.35, ar: "قُبَّةُ المَرْصَدِ", translit: "qubbat al-marṣad", de: "Sternwarten-Kuppel", lore: "Goldene Kuppel des Observatoriums – Symbol arabischer Astronomie und Wissenschaft." },
      { id: "w3d_obelisk", zone: "bazaar", file: "mod_master_obelisk.glb", pos: [-9.5, 0, -45.0], rotY: 0.2, scale: 1.15, ar: "مِسَلَّةُ الأَسَاتِذَةِ", translit: "misallat al-asātiḏa", de: "Meister-Obelisk", lore: "Erinnert an die C1-Meister der wiederhergestellten Sprache." },

      // ZONE 3: OASENTAL & REITSTALL (Westen: x = -18 bis -44)
      { id: "w3d_camel", zone: "oasis", file: "char_arabian_camel.glb", pos: [-26.5, 0, -3.2], rotY: 0.65, scale: 1.0, mountType: "camel", ar: "جَمَلٌ عَرَبِيٌّ", translit: "ǧamal ʿarabī", de: "Wüstenkamel (Reitbar!)", lore: "Das 'Schiff der Wüste' (سَفِينَةُ الصَّحْرَاءِ) – tippe auf 'Aufsitzen', um im 3D-Hof zu reiten!" },
      { id: "w3d_horse", zone: "oasis", file: "char_arabian_horse.glb", pos: [-26.2, 0, 5.4], rotY: 1.15, scale: 1.02, mountType: "horse", ar: "حِصَانٌ عَرَبِيٌّ", translit: "ḥiṣān ʿarabī", de: "Arabisches Pferd (Reitbar!)", lore: "Blitzschneller Araberhengst – sitze auf und galoppiere durch alle 4 3D-Zonen!" },
      { id: "w3d_oasis_well", zone: "oasis", file: "mod_desert_well.glb", pos: [-34.0, 0, -8.0], rotY: 0.4, scale: 1.15, ar: "البِئْرُ القَدِيمَةُ", translit: "al-biʾr al-qadīma", de: "Alter Oasenbrunnen", lore: "Kühles Quellwasser aus der Tiefe der Wüste für Reisende, Pferde und Kamele." },
      { id: "w3d_oasis_hearth", zone: "oasis", file: "mod_oasis_hearth.glb", pos: [-33.5, 0, 8.2], rotY: 0.9, scale: 1.2, ar: "مَوْقِدُ الوَاحَةِ", translit: "mauqid al-wāḥa", de: "Oasen-Kochstelle", lore: "Hier köcheln arabischer Kardamom-Kaffee, Fladenbrot und gewürzter Reis." },

      // ZONE 4: HAFEN DER SEEFAHRER (Osten: x = +18 bis +46)
      { id: "w3d_dhow_main", zone: "harbor", file: "mod_dhow_boat.glb", pos: [38.0, 0.02, -2.5], rotY: -0.18, scale: 1.55, isBoat: true, ar: "سَفِينَةُ الدَّاو", translit: "safīnat ad-dāw", de: "Arabische Dhau", lore: "Traditionelles arabisches Handelsschiff mit geschwungenem Zedernrumpf und weißem Lateinsegel." },
      { id: "w3d_dhow_south", zone: "harbor", file: "mod_dhow_boat.glb", pos: [40.0, 0.02, 11.0], rotY: 0.35, scale: 1.35, isBoat: true, ar: "قَارِبُ البَحَّارِ", translit: "qārib al-baḥḥār", de: "Seefahrer-Boot", lore: "Mit Hilfe von Sternen und Astrolabium segelten arabische Kapitäne über den Indischen Ozean." },
      { id: "w3d_harbor_sailor", zone: "harbor", file: "char_scholar_karim.glb", pos: [29.2, 0.44, 1.5], rotY: -1.45, scale: 1.05, ar: "القُبْطَانُ طَارِق", translit: "al-qubṭān ṭāriq", de: "Kapitän am Hafen", lore: "'البَحْرُ هَادِئٌ اليَوْم – Das Meer ist heute ruhig! Schau dir unsere Dhau-Segelschiffe an.'" },
      { id: "w3d_harbor_pillar", zone: "harbor", file: "mod_star_ruin_pillar.glb", pos: [31.2, 0.44, -11.5], rotY: 0.0, scale: 1.2, ar: "عَمُودُ المِينَاءِ", translit: "ʿamūd al-mīnāʾ", de: "Hafen-Leuchtsäule", lore: "Antike Sandstein-Säule, die den Schiffen bei Nacht die Einfahrt in den Hafen weist." }
    ];

    const WORLD3D_DECO = [
      // Hof-Torboegen West (zur Oase) & Ost (zum Hafen)
      { file: "mod_sandstone_archway.glb", pos: [-16.0, 0, 0], rotY: Math.PI * 0.5, scale: 1.2 },
      { file: "mod_sandstone_archway.glb", pos: [16.0, 0, 0], rotY: Math.PI * 0.5, scale: 1.2 },
      // Sternenruinen-Saeulen im Norden
      { file: "mod_star_ruin_pillar.glb", pos: [9.5, 0, -45.0], rotY: 0.6, scale: 1.15 },
      // Oasen- & Hof-Palmen
      { file: "char_date_palm.glb", pos: [-13.0, 0, -11.0], rotY: 0.4, scale: 1.05 },
      { file: "char_date_palm.glb", pos: [13.0, 0, -11.0], rotY: 2.1, scale: 1.0 },
      { file: "char_date_palm.glb", pos: [-13.2, 0, 10.5], rotY: 1.2, scale: 0.98 },
      { file: "char_date_palm.glb", pos: [13.2, 0, 10.5], rotY: 3.4, scale: 1.05 },
      { file: "char_date_palm.glb", pos: [-37.0, 0, -2.0], rotY: 0.8, scale: 1.15 },
      { file: "char_date_palm.glb", pos: [-31.0, 0, -13.5], rotY: 2.4, scale: 1.08 },
      { file: "char_date_palm.glb", pos: [-23.0, 0, 12.0], rotY: 1.9, scale: 1.02 },
      { file: "char_date_palm.glb", pos: [-40.0, 0, 11.0], rotY: 3.0, scale: 1.12 },
      { file: "char_date_palm.glb", pos: [24.0, 0, -12.0], rotY: 0.5, scale: 1.0 },
      { file: "char_date_palm.glb", pos: [24.0, 0, 12.5], rotY: 2.7, scale: 1.06 },
      // Leuchtende Arabische Laternen in allen 4 Zonen
      { file: "mod_arabian_lantern.glb", pos: [-5.5, 0, 2.2], rotY: 0.2, scale: 0.72, isLantern: true },
      { file: "mod_arabian_lantern.glb", pos: [5.5, 0, 2.2], rotY: 1.1, scale: 0.72, isLantern: true },
      { file: "mod_arabian_lantern.glb", pos: [-5.5, 0, -4.8], rotY: 2.0, scale: 0.72, isLantern: true },
      { file: "mod_arabian_lantern.glb", pos: [5.5, 0, -4.8], rotY: 2.8, scale: 0.72, isLantern: true },
      { file: "mod_arabian_lantern.glb", pos: [-4.6, 0, -23.0], rotY: 0.4, scale: 0.75, isLantern: true },
      { file: "mod_arabian_lantern.glb", pos: [4.6, 0, -23.0], rotY: 1.6, scale: 0.75, isLantern: true },
      { file: "mod_arabian_lantern.glb", pos: [-4.6, 0, -32.0], rotY: 2.4, scale: 0.75, isLantern: true },
      { file: "mod_arabian_lantern.glb", pos: [4.6, 0, -32.0], rotY: 0.9, scale: 0.75, isLantern: true },
      { file: "mod_arabian_lantern.glb", pos: [-24.5, 0, 0.5], rotY: 0.5, scale: 0.75, isLantern: true },
      { file: "mod_arabian_lantern.glb", pos: [30.2, 0.44, -6.5], rotY: 1.2, scale: 0.78, isLantern: true },
      { file: "mod_arabian_lantern.glb", pos: [30.2, 0.44, 6.5], rotY: 2.2, scale: 0.78, isLantern: true }
    ];

    let world3d = null;

    function isWalk3DActive() {
      return Boolean(world3d && world3d.active);
    }

    function detectWalk3DZone(x, z) {
      if (z < -13.5) return WORLD3D_ZONES[1]; // Basar
      if (x < -16.2) return WORLD3D_ZONES[2]; // Oasental
      if (x > 16.2) return WORLD3D_ZONES[3];  // Hafen
      return WORLD3D_ZONES[0];                // Hof der Buchstaben
    }

    function countWalk3DDiscoveries() {
      let n = 0;
      for (const p of WORLD3D_PROPS) {
        if (state.foundHotspots.has(p.id)) n++;
      }
      return n;
    }

    function createSandstoneFloorTexture(THREE) {
      const c = document.createElement("canvas");
      c.width = 512; c.height = 512;
      const g = c.getContext("2d");
      g.fillStyle = "#c8ab82";
      g.fillRect(0, 0, 512, 512);
      const tile = 64;
      for (let y = 0; y < 512; y += tile) {
        const offset = ((y / tile) % 2) * (tile / 2);
        for (let x = -tile; x < 512 + tile; x += tile) {
          const v = (((x * 17 + y * 31) % 23) - 11) * 1.1;
          g.fillStyle = `rgb(${202 + v}, ${172 + v}, ${130 + v})`;
          g.fillRect(x + offset + 2, y + 2, tile - 4, tile - 4);
        }
      }
      g.strokeStyle = "rgba(116, 86, 54, 0.30)";
      g.lineWidth = 2;
      for (let i = 0; i <= 512; i += tile) {
        g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(22, 22);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    function syncWalk3DLighting() {
      if (!world3d || !window.ARABIA_THREE) return;
      const { THREE } = window.ARABIA_THREE;
      const idx = state.dayIdx % 4;
      const moods = [
        { bg: 0x89b7df, fog: 0xd9c29c, sunCol: 0xfff1d2, sunE: 2.75, hemiSky: 0xffeacc, hemiGnd: 0x765c40, hemiE: 1.05, lanternE: 0.45, stars: false },
        { bg: 0x62a4e2, fog: 0xe6d4b5, sunCol: 0xfff8e6, sunE: 3.15, hemiSky: 0xdff0ff, hemiGnd: 0x886d4c, hemiE: 1.15, lanternE: 0.15, stars: false },
        { bg: 0xd67c46, fog: 0xd18a58, sunCol: 0xffa652, sunE: 2.35, hemiSky: 0xffb97a, hemiGnd: 0x4b2f21, hemiE: 0.85, lanternE: 2.8, stars: false },
        { bg: 0x0b1326, fog: 0x0e182e, sunCol: 0x8fb2ff, sunE: 0.85, hemiSky: 0x496ba8, hemiGnd: 0x1b1510, hemiE: 0.52, lanternE: 4.6, stars: true }
      ];
      const m = moods[idx] || moods[0];
      world3d.scene.background = new THREE.Color(m.bg);
      world3d.scene.fog = new THREE.FogExp2(m.fog, 0.0115);
      world3d.sun.color.setHex(m.sunCol);
      world3d.sun.intensity = m.sunE;
      world3d.hemi.color.setHex(m.hemiSky);
      world3d.hemi.groundColor.setHex(m.hemiGnd);
      world3d.hemi.intensity = m.hemiE;
      world3d.lanternLights.forEach((l) => { l.intensity = m.lanternE; });
      if (world3d.stars) world3d.stars.visible = m.stars;
    }

    function closeWalk3DWorld() {
      if (!world3d) return;
      world3d.active = false;
      if (world3d.rafId) cancelAnimationFrame(world3d.rafId);
      if (world3d.onResize) window.removeEventListener("resize", world3d.onResize);
      if (world3d.onKeyDown) window.removeEventListener("keydown", world3d.onKeyDown);
      if (world3d.onKeyUp) window.removeEventListener("keyup", world3d.onKeyUp);
      if (world3d.scene) {
        world3d.scene.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((m) => { if (m.dispose) m.dispose(); });
          }
        });
      }
      if (world3d.renderer) {
        try { world3d.renderer.dispose(); } catch (_) {}
      }
      if (world3d.layer && world3d.layer.parentNode) {
        world3d.layer.parentNode.removeChild(world3d.layer);
      }
      world3d = null;
      document.body.classList.remove("walk3d-active");
      const btn = document.getElementById("btn-walk-3d");
      if (btn) btn.classList.remove("active-glow");
      showToast("Zurück zur 18-Regionen-Ansicht");
    }

    function openWalk3DWorld(initialZoneId = "courtyard") {
      if (dialog.open) dialog.close();
      closeSceneTask();
      if (isWalk3DActive()) { closeWalk3DWorld(); return; }
      document.body.classList.add("walk3d-active");

      const startZone = WORLD3D_ZONES.find((z) => z.id === initialZoneId) || WORLD3D_ZONES[0];
      const stage = document.getElementById("game-stage");
      const layer = document.createElement("div");
      layer.id = "walk3d-layer";
      layer.innerHTML = `
        <div id="walk3d-loading" class="walk3d-loading">
          <span>🏛️ Lade 4 verbundene 3D-Zonen von ARABIA …</span>
        </div>
        <div class="walk3d-topbar">
          <button id="btn-walk3d-exit" type="button" class="glass-pill walk3d-chip">← 2D</button>
          <span id="walk3d-zone-pill" class="glass-pill walk3d-chip" style="pointer-events:none;color:#f6d482">
            ${startZone.de} · <span class="ar-text" lang="ar" dir="rtl">${startZone.ar}</span>
          </span>
          <div class="row-wrap" style="gap:4px">
            ${WORLD3D_ZONES.map((z) => `<button type="button" class="glass-pill walk3d-chip walk3d-zbtn ${z.id === startZone.id ? "active" : ""}" data-zid="${z.id}">${z.short}</button>`).join("")}
          </div>
          <button id="btn-walk3d-day" type="button" class="glass-pill walk3d-chip">☀️ Licht</button>
          <button id="btn-walk3d-ride" type="button" class="glass-pill walk3d-chip hidden" style="color:#ffe48f;border-color:#f6d482">🐎 Absteigen (R)</button>
          <span id="walk3d-count" class="glass-pill walk3d-chip" style="pointer-events:none">✦ ${countWalk3DDiscoveries()}/${WORLD3D_PROPS.length}</span>
          <button id="btn-walk3d-atelier" type="button" class="glass-pill walk3d-chip">🧊 21</button>
        </div>
        <div id="walk3d-prompt" class="walk3d-prompt hidden">
          <button id="btn-walk3d-inspect" type="button" class="gold-btn" style="padding:8px 16px;font-size:13px;border-radius:999px"></button>
        </div>
        <div id="walk3d-card" class="walk3d-card hidden"></div>
      `;
      stage.appendChild(layer);

      const loadingEl = layer.querySelector("#walk3d-loading");
      const zonePill = layer.querySelector("#walk3d-zone-pill");
      const countPill = layer.querySelector("#walk3d-count");
      const rideBtn = layer.querySelector("#btn-walk3d-ride");
      const zBtns = Array.from(layer.querySelectorAll(".walk3d-zbtn"));
      const promptWrap = layer.querySelector("#walk3d-prompt");
      const promptBtn = layer.querySelector("#btn-walk3d-inspect");
      const cardEl = layer.querySelector("#walk3d-card");

      layer.querySelector("#btn-walk3d-exit").addEventListener("click", closeWalk3DWorld);
      layer.querySelector("#btn-walk3d-day").addEventListener("click", () => {
        state.dayIdx = (state.dayIdx + 1) % DAY_PHASES.length;
        syncWalk3DLighting();
        showToast(`3D-Tageszeit: ${DAY_PHASES[state.dayIdx].de}`);
        updateUI();
      });
      layer.querySelector("#btn-walk3d-atelier").addEventListener("click", () => open3DAtelierModal());

      const hudBtn = document.getElementById("btn-walk-3d");
      if (hudBtn) hudBtn.classList.add("active-glow");

      ensureThreeLoaded().then(({ THREE, GLTFLoader }) => {
        if (!document.getElementById("walk3d-layer")) return;

        const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.08;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        layer.insertBefore(renderer.domElement, layer.firstChild);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.15, 220);

        const hemi = new THREE.HemisphereLight(0xffeacc, 0x765c40, 1.05);
        scene.add(hemi);
        const sun = new THREE.DirectionalLight(0xfff1d2, 2.75);
        sun.position.set(22, 32, 18);
        sun.castShadow = true;
        sun.shadow.mapSize.set(1024, 1024);
        sun.shadow.camera.left = -48; sun.shadow.camera.right = 48;
        sun.shadow.camera.top = 48; sun.shadow.camera.bottom = -48;
        sun.shadow.bias = -0.0006;
        scene.add(sun);

        // 400 funkelnde Sterne fuer Sternennacht-Atmosphaere
        const starPositions = new Float32Array(400 * 3);
        for (let i = 0; i < 400; i++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.random() * Math.PI * 0.42;
          const r = 115;
          starPositions[i * 3] = Math.cos(theta) * Math.cos(phi) * r;
          starPositions[i * 3 + 1] = Math.sin(phi) * r + 14;
          starPositions[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * r;
        }
        const starGeo = new THREE.BufferGeometry();
        starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
        const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xfff2cc, size: 0.9, sizeAttenuation: true }));
        stars.visible = false;
        scene.add(stars);

        // Weiter Sandstein- & Wuestenboden fuer alle 4 verbundenen Zonen
        const floorTex = createSandstoneFloorTexture(THREE);
        const floor = new THREE.Mesh(
          new THREE.PlaneGeometry(140, 140),
          new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.88, metalness: 0.02 })
        );
        floor.rotation.x = -Math.PI / 2;
        floor.position.set(0, 0, -14);
        floor.receiveShadow = true;
        scene.add(floor);

        // ZONE 3: Gruene Oasenwiese & tuerkise Oasen-Lagune (Westen)
        const oasisGrass = new THREE.Mesh(
          new THREE.CircleGeometry(15.5, 36),
          new THREE.MeshStandardMaterial({ color: 0x4b773c, roughness: 0.92 })
        );
        oasisGrass.rotation.x = -Math.PI / 2;
        oasisGrass.position.set(-31.0, 0.02, 0.5);
        oasisGrass.receiveShadow = true;
        scene.add(oasisGrass);

        const oasisLagoon = new THREE.Mesh(
          new THREE.CircleGeometry(6.8, 32),
          new THREE.MeshStandardMaterial({ color: 0x168d9b, roughness: 0.14, metalness: 0.12 })
        );
        oasisLagoon.rotation.x = -Math.PI / 2;
        oasisLagoon.position.set(-35.5, 0.05, 0.2);
        scene.add(oasisLagoon);

        // ZONE 4: Hoelzerner Hafen-Kai & schimmerndes Arabisches Meer (Osten)
        const quay = new THREE.Mesh(
          new THREE.BoxGeometry(12.5, 0.44, 34.0),
          new THREE.MeshStandardMaterial({ color: 0x7c5434, roughness: 0.82 })
        );
        quay.position.set(26.5, 0.22, 0.5);
        quay.receiveShadow = true;
        scene.add(quay);

        const seaMesh = new THREE.Mesh(
          new THREE.PlaneGeometry(54, 140),
          new THREE.MeshStandardMaterial({ color: 0x117e9c, roughness: 0.14, metalness: 0.24 })
        );
        seaMesh.rotation.x = -Math.PI / 2;
        seaMesh.position.set(59.6, 0.05, -10.0);
        scene.add(seaMesh);

        // Offene niedrige Hofmauern mit Durchgaengen nach Nord (Basar), West (Oase) & Ost (Hafen)
        const wallMat = new THREE.MeshStandardMaterial({ color: 0xc9a87c, roughness: 0.9 });
        const wallSegs = [
          [-9.5, 1.4, -13.0, 12.0, 2.8, 1.0],
          [9.5, 1.4, -13.0, 12.0, 2.8, 1.0],
          [-16.0, 1.4, -8.5, 1.0, 2.8, 9.0],
          [-16.0, 1.4, 8.5, 1.0, 2.8, 9.0],
          [16.0, 1.4, -8.5, 1.0, 2.8, 9.0],
          [16.0, 1.4, 8.5, 1.0, 2.8, 9.0],
          [0, 1.4, 15.5, 32.0, 2.8, 1.0]
        ];
        wallSegs.forEach(([x, y, z, w, h, d]) => {
          const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
          m.position.set(x, y, z);
          m.receiveShadow = true;
          scene.add(m);
        });

        const loader = new GLTFLoader();
        const interactables = [];
        const lanternLights = [];
        const boats = [];
        const mountRecords = {};
        const loadedFiles = new Map();

        function spawnGlb(file, pos, rotY, scale, meta = null, isLantern = false) {
          const onReady = (srcScene) => {
            if (!world3d || !world3d.active) return;
            const inst = srcScene.clone(true);
            inst.position.set(pos[0], pos[1], pos[2]);
            inst.rotation.y = rotY;
            inst.scale.setScalar(scale);
            inst.traverse((n) => {
              if (n.isMesh) {
                n.castShadow = true;
                n.receiveShadow = true;
                if (meta) n.userData.w3dMeta = meta;
              }
            });
            scene.add(inst);
            if (meta) {
              const rec = { meta, root: inst, pos: new THREE.Vector3(pos[0], pos[1], pos[2]) };
              interactables.push(rec);
              if (meta.isBoat) boats.push({ root: inst, baseY: pos[1], phase: pos[2] * 0.3 });
              if (meta.mountType) mountRecords[meta.mountType] = rec;
            }
            if (isLantern) {
              const pl = new THREE.PointLight(0xffb44a, 0.8, 14.0, 1.5);
              pl.position.set(pos[0], pos[1] + 1.4, pos[2]);
              scene.add(pl);
              lanternLights.push(pl);
              syncWalk3DLighting();
            }
          };

          if (loadedFiles.has(file)) {
            loadedFiles.get(file).then(onReady).catch(() => {});
            return;
          }
          const prom = new Promise((resolve, reject) => {
            loader.load(`./models/${file}`, (gltf) => resolve(gltf.scene), undefined, reject);
          });
          loadedFiles.set(file, prom);
          prom.then(onReady).catch(() => {});
        }

        WORLD3D_PROPS.forEach((p) => spawnGlb(p.file, p.pos, p.rotY, p.scale, p));
        WORLD3D_DECO.forEach((d) => spawnGlb(d.file, d.pos, d.rotY, d.scale, null, Boolean(d.isLantern)));

        // Kreisender 3D-Begleiter-Falke Shahin ueber dem Hof (ohne Holzsockel!)
        const falconPivot = new THREE.Group();
        falconPivot.position.set(0, 7.2, -5.0);
        scene.add(falconPivot);
        loader.load("./models/char_falcon_shahin.glb", (gltf) => {
          if (!world3d || !world3d.active) return;
          const f = gltf.scene;
          f.updateMatrixWorld(true);
          f.traverse((n) => {
            if (n.isMesh) {
              const b = new THREE.Box3().setFromObject(n);
              if (b.max.y < 0.43) n.visible = false;
            }
          });
          f.scale.setScalar(0.95);
          f.position.set(11.5, 0, 0);
          f.rotation.y = Math.PI;
          falconPivot.add(f);
        });

        Promise.allSettled(Array.from(loadedFiles.values())).then(() => {
          if (loadingEl) loadingEl.classList.add("hidden");
        });

        const playerPos = new THREE.Vector3(startZone.spawn[0], startZone.spawn[1], startZone.spawn[2]);
        let yaw = startZone.yaw;
        let pitch = -0.05;
        let nearestMeta = null;
        let activeZoneId = startZone.id;
        let activeMount = null; // null | "horse" | "camel"
        let rideBob = 0;
        const wKeys = new Set();

        function teleportToZone(zid) {
          const z = WORLD3D_ZONES.find((item) => item.id === zid);
          if (!z) return;
          playerPos.set(z.spawn[0], activeMount ? (activeMount === "camel" ? 2.95 : 2.65) : z.spawn[1], z.spawn[2]);
          yaw = z.yaw;
          pitch = -0.05;
          cardEl.classList.add("hidden");
          showToast(`3D-Zone: ${z.de} (${z.ar})`);
        }

        zBtns.forEach((b) => b.addEventListener("click", () => teleportToZone(b.dataset.zid)));

        function toggleMount(mType) {
          if (activeMount) {
            const prev = activeMount;
            activeMount = null;
            playerPos.y = 1.72;
            const rec = mountRecords[prev];
            if (rec) {
              rec.pos.copy(rec.root.position);
            }
            rideBtn.classList.add("hidden");
            showToast(prev === "camel" ? "Vom Kamel abgestiegen" : "Vom Araberpferd abgestiegen");
            return;
          }
          if (!mType || !mountRecords[mType]) return;
          activeMount = mType;
          cardEl.classList.add("hidden");
          playerPos.y = mType === "camel" ? 2.95 : 2.65;
          rideBtn.textContent = mType === "camel" ? "🐪 Absteigen (R)" : "🐎 Absteigen (R)";
          rideBtn.classList.remove("hidden");
          speakArabic(mType === "camel" ? "جَمَلٌ" : "حِصَانٌ");
          showToast(mType === "camel" ? "Du reitest auf dem Wüstenkamel (2× Tempo)!" : "Du galoppierst auf dem Araberpferd (2,2× Tempo)!");
        }

        rideBtn.addEventListener("click", () => toggleMount(null));

        function open3DPropCard(meta) {
          if (!meta) return;
          const firstTime = !state.foundHotspots.has(meta.id);
          if (firstTime) {
            state.foundHotspots.add(meta.id);
            state.xp += 10;
            state.coins += 5;
            persistSave();
            updateUI();
            countPill.textContent = `✦ ${countWalk3DDiscoveries()}/${WORLD3D_PROPS.length}`;
            showToast(`+10 XP · +5 Münzen (${meta.de} entdeckt!)`);
          }
          speakArabic(meta.ar);
          const mountBtnHtml = meta.mountType
            ? `<button id="btn-w3d-mount" type="button" class="gold-btn" style="font-size:12px;padding:6px 12px">${meta.mountType === "camel" ? "🐪 Aufsitzen & Reiten" : "🐎 Aufsitzen & Galoppieren"}</button>`
            : "";
          cardEl.innerHTML = `
            <div class="row-between" style="gap:8px">
              <div>
                <span class="ar-text" style="font-size:24px;color:#f6d482;font-weight:700" lang="ar" dir="rtl">${meta.ar}</span>
                <span style="font-size:12px;color:#c9bfa9;margin-left:6px">${meta.translit}</span>
              </div>
              <button id="btn-w3d-card-close" type="button" class="ghost-btn" style="font-size:11px;padding:4px 9px">✕</button>
            </div>
            <div style="font-size:14px;font-weight:700;color:#fbf5e6;margin-top:2px">${meta.de}</div>
            <p style="margin:5px 0 8px;font-size:12px;color:#d6ccb5;line-height:1.4">${meta.lore}</p>
            <div class="row-wrap" style="gap:6px">
              ${mountBtnHtml}
              <button id="btn-w3d-speak" type="button" class="${meta.mountType ? "ghost-btn" : "gold-btn"}" style="font-size:12px;padding:6px 12px">🔊 Anhören</button>
              <button id="btn-w3d-inspect360" type="button" class="ghost-btn" style="font-size:12px;padding:6px 12px">🧊 360°-Inspektor</button>
            </div>
          `;
          cardEl.classList.remove("hidden");
          cardEl.querySelector("#btn-w3d-card-close").addEventListener("click", () => cardEl.classList.add("hidden"));
          cardEl.querySelector("#btn-w3d-speak").addEventListener("click", () => speakArabic(meta.ar));
          const mBtn = cardEl.querySelector("#btn-w3d-mount");
          if (mBtn) mBtn.addEventListener("click", () => toggleMount(meta.mountType));
          cardEl.querySelector("#btn-w3d-inspect360").addEventListener("click", () => {
            const match = HQ_MODELS_3D.find((m) => m.file === meta.file);
            open3DAtelierModal(match ? match.key : null);
          });
        }

        promptBtn.addEventListener("click", () => { if (nearestMeta) open3DPropCard(nearestMeta); });

        // Maus-/Touch-Umschauen + direktes Antippen von 3D-Modellen per Raycaster
        const raycaster = new THREE.Raycaster();
        let lookDrag = false, lx = 0, ly = 0, moveSum = 0;
        renderer.domElement.addEventListener("pointerdown", (e) => {
          lookDrag = true; lx = e.clientX; ly = e.clientY; moveSum = 0;
          renderer.domElement.setPointerCapture(e.pointerId);
        });
        renderer.domElement.addEventListener("pointermove", (e) => {
          if (!lookDrag) return;
          const dx = e.clientX - lx, dy = e.clientY - ly;
          lx = e.clientX; ly = e.clientY;
          moveSum += Math.hypot(dx, dy);
          yaw -= dx * 0.0045;
          pitch = Math.max(-0.55, Math.min(0.45, pitch - dy * 0.0035));
        });
        renderer.domElement.addEventListener("pointerup", (e) => {
          if (!lookDrag) return;
          lookDrag = false;
          if (moveSum < 10) {
            const r = renderer.domElement.getBoundingClientRect();
            const ndc = new THREE.Vector2(
              ((e.clientX - r.left) / r.width) * 2 - 1,
              -((e.clientY - r.top) / r.height) * 2 + 1
            );
            raycaster.setFromCamera(ndc, camera);
            const hits = raycaster.intersectObjects(scene.children, true);
            for (const h of hits) {
              if (h.object.userData && h.object.userData.w3dMeta) {
                open3DPropCard(h.object.userData.w3dMeta);
                break;
              }
            }
          }
        });
        renderer.domElement.addEventListener("pointercancel", () => { lookDrag = false; });

        const onKeyDown = (e) => {
          if (!world3d || !world3d.active || dialog.open) return;
          if (e.code === "Escape") { closeWalk3DWorld(); return; }
          if (e.code === "KeyR") {
            if (activeMount) toggleMount(null);
            else if (nearestMeta && nearestMeta.mountType) toggleMount(nearestMeta.mountType);
            return;
          }
          if (e.code === "KeyE" && nearestMeta) { e.preventDefault(); open3DPropCard(nearestMeta); return; }
          wKeys.add(e.code);
        };
        const onKeyUp = (e) => wKeys.delete(e.code);
        window.addEventListener("keydown", onKeyDown);
        window.addEventListener("keyup", onKeyUp);

        const onResize = () => {
          if (!world3d || !world3d.active) return;
          camera.aspect = window.innerWidth / window.innerHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(window.innerWidth, window.innerHeight);
        };
        window.addEventListener("resize", onResize);

        world3d = {
          active: true, layer, renderer, scene, camera, hemi, sun, lanternLights, stars,
          rafId: 0, onResize, onKeyDown, onKeyUp, teleportToZone, toggleMount
        };
        syncWalk3DLighting();

        let lastT = performance.now();
        function step3D(now) {
          if (!world3d || !world3d.active) return;
          world3d.rafId = requestAnimationFrame(step3D);
          const dt = Math.min(0.05, (now - lastT) / 1000);
          lastT = now;

          let fwd = 0, strafe = 0;
          if (wKeys.has("KeyW") || wKeys.has("ArrowUp")) fwd += 1;
          if (wKeys.has("KeyS") || wKeys.has("ArrowDown")) fwd -= 1;
          if (wKeys.has("KeyD") || wKeys.has("ArrowRight")) strafe += 1;
          if (wKeys.has("KeyA") || wKeys.has("ArrowLeft")) strafe -= 1;
          if (Math.abs(state.joyVec.y) > 0.12) fwd -= state.joyVec.y;
          if (Math.abs(state.joyVec.x) > 0.12) strafe += state.joyVec.x;

          const baseSpeed = activeMount === "horse" ? 11.4 : (activeMount === "camel" ? 9.8 : 5.8);
          const speed = baseSpeed * dt;
          const isMoving = Math.abs(fwd) > 0.01 || Math.abs(strafe) > 0.01;
          if (isMoving) {
            const sinY = Math.sin(yaw), cosY = Math.cos(yaw);
            const dx = (-sinY * fwd + cosY * strafe) * speed;
            const dz = (-cosY * fwd - sinY * strafe) * speed;
            // Offene 4-Zonen-Grenzen (West-Oase -44 bis Ost-Hafenkai +32, Nord-Observatorium -46 bis Sued +14)
            const nx = Math.max(-42.5, Math.min(31.8, playerPos.x + dx));
            const nz = Math.max(-44.0, Math.min(13.8, playerPos.z + dz));
            // Brunnen- & Oasenlagunen-Kollision
            const clearFountain = Math.hypot(nx, nz) > 2.65;
            const clearLagoon = Math.hypot(nx + 35.5, nz - 0.2) > 6.6;
            if (clearFountain && clearLagoon) {
              playerPos.x = nx;
              playerPos.z = nz;
            }
            rideBob += dt * (activeMount ? 9.5 : 7.0);
          }

          // Aktives Reittier gleitet direkt unter dem Spieler mit
          const baseEyeY = activeMount === "camel" ? 2.95 : (activeMount === "horse" ? 2.65 : 1.72);
          const bobOffset = isMoving ? Math.sin(rideBob) * (activeMount ? 0.09 : 0.035) : 0.0;
          if (activeMount && mountRecords[activeMount]) {
            const mRec = mountRecords[activeMount];
            const sinY = Math.sin(yaw), cosY = Math.cos(yaw);
            // Positioniere Pferd/Kamel leicht vor & unter der Kamera, damit Kopf & Hals im Blickfeld sind
            mRec.root.position.set(playerPos.x - sinY * 0.55, Math.max(0, bobOffset * 0.5), playerPos.z - cosY * 0.55);
            mRec.root.rotation.y = yaw;
            mRec.pos.copy(mRec.root.position);
          }

          camera.position.set(playerPos.x, baseEyeY + bobOffset, playerPos.z);
          camera.rotation.order = "YXZ";
          camera.rotation.y = yaw;
          camera.rotation.x = pitch;

          // Lebendige Welt-Animationen: Falke kreist + Dhau-Schiffe schaukeln sanft auf den Wellen
          falconPivot.rotation.y += dt * 0.36;
          falconPivot.position.y = 7.2 + Math.sin(now * 0.002) * 0.4;
          const tSec = now * 0.0014;
          for (const b of boats) {
            b.root.position.y = b.baseY + Math.sin(tSec + b.phase) * 0.12;
            b.root.rotation.z = Math.sin(tSec * 0.8 + b.phase) * 0.035;
          }

          // Live-Zonen-Erkennung aktualisieren
          const curZone = detectWalk3DZone(playerPos.x, playerPos.z);
          if (curZone.id !== activeZoneId) {
            activeZoneId = curZone.id;
            zonePill.innerHTML = `${curZone.de} · <span class="ar-text" lang="ar" dir="rtl">${curZone.ar}</span>`;
            zBtns.forEach((b) => b.classList.toggle("active", b.dataset.zid === activeZoneId));
          }

          // Naechstes interaktives 3D-Objekt ermitteln
          let best = null, bestD = 4.8;
          for (const it of interactables) {
            if (activeMount && it.meta.mountType === activeMount) continue;
            const d = Math.hypot(it.pos.x - playerPos.x, it.pos.z - playerPos.z);
            if (d < bestD) { bestD = d; best = it.meta; }
          }
          nearestMeta = best;
          if (best && cardEl.classList.contains("hidden")) {
            promptBtn.textContent = best.mountType
              ? `[E/R] ${best.ar} · ${best.de}`
              : `[E] ${best.ar} · ${best.de}`;
            promptWrap.classList.remove("hidden");
          } else {
            promptWrap.classList.add("hidden");
          }

          renderer.render(scene, camera);
        }
        world3d.rafId = requestAnimationFrame(step3D);
      }).catch((err) => {
        loadingEl.textContent = String(err && err.message ? err.message : "3D-Open-World konnte nicht geladen werden.");
      });
    }
