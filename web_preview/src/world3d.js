// ARABIA v2.0.0 – Walkable 3D Open-World Arabian Courtyard (Three.js + Blender 4.0.2 HQ GLBs, 100% Offline)
    const WORLD3D_PROPS = [
      { id: "w3d_fountain", file: "mod_caravanserai_fountain.glb", pos: [0, 0, 0], rotY: 0, scale: 1.0, ar: "نَافُورَةٌ", translit: "nāfūra", de: "Karawanserei-Hofbrunnen", lore: "Das plätschernde Herz des Hofes mit türkisen Zellige-Kacheln und Marmor-Lotusschale." },
      { id: "w3d_archway", file: "mod_sandstone_archway.glb", pos: [0, 0, -11.5], rotY: 0, scale: 1.15, ar: "قَوْسٌ حَجَرِيٌّ", translit: "qaws ḥaǧarī", de: "Sandstein-Torbogen", lore: "Ein echter arabischer Spitzbogen aus 23 Keilsteinen mit hängender Messing-Laterne." },
      { id: "w3d_stall", file: "mod_market_stall.glb", pos: [8.8, 0, -4.2], rotY: -Math.PI * 0.42, scale: 1.0, ar: "دُكَّانُ السُّوقِ", translit: "dukkān as-sūq", de: "Basar-Marktstand", lore: "Safran, Sumach, Kurkuma, Minze und Terrakotta-Amphoren unter dem gestreiften Stoffdach." },
      { id: "w3d_astrolabe", file: "mod_brass_astrolabe.glb", pos: [-8.2, 0, -4.4], rotY: Math.PI * 0.25, scale: 1.05, ar: "أَسْطُرْلَابٌ", translit: "asṭurlāb", de: "Messing-Astrolabium", lore: "Astronomisches Meisterwerk zur Bestimmung der Sterne, Gebetszeiten und Himmelsrichtungen." },
      { id: "w3d_karim", file: "char_scholar_karim.glb", pos: [-2.8, 0, 4.6], rotY: 0.42, scale: 1.05, ar: "الأُسْتَاذُ كَرِيم", translit: "al-ustāḏ karīm", de: "Meister Karim", lore: "Dein Lehrer der arabischen Sprache: 'أَهْلًا وَسَهْلًا – Willkommen im 3D-Hof von ARABIA!'" },
      { id: "w3d_camel", file: "char_arabian_camel.glb", pos: [7.6, 0, 5.4], rotY: -0.68, scale: 0.96, ar: "جَمَلٌ عَرَبِيٌّ", translit: "ǧamal ʿarabī", de: "Wüstenkamel", lore: "Das 'Schiff der Wüste' (سَفِينَةُ الصَّحْرَاءِ) mit gewebter Beduinen-Satteldecke." },
      { id: "w3d_horse", file: "char_arabian_horse.glb", pos: [-7.6, 0, 5.2], rotY: 0.72, scale: 0.98, ar: "حِصَانٌ عَرَبِيٌّ", translit: "ḥiṣān ʿarabī", de: "Arabisches Pferd", lore: "Stolzer Araberhengst mit königlicher Satteldecke für schnelle Reisen durch die Oase." },
      { id: "w3d_stele_alif", file: "mod_letter_stele.glb", pos: [4.2, 0, -7.4], rotY: -0.25, scale: 0.95, ar: "أَلِف (أ)", translit: "alif", de: "Buchstaben-Stele Alif", lore: "Der erste Buchstabe des arabischen Alphabets – gerade wie ein Sonnenstrahl." },
      { id: "w3d_stele_ba", file: "mod_letter_stele.glb", pos: [-4.2, 0, -7.4], rotY: 0.25, scale: 0.95, ar: "بَاء (ب)", translit: "bāʾ", de: "Buchstaben-Stele Ba", lore: "Ein Boot mit einem Punkt darunter – der Beginn von بَاب (Tor) und بَيْت (Haus)." },
      { id: "w3d_chest", file: "mod_treasure_chest.glb", pos: [10.4, 0, 1.4], rotY: -Math.PI * 0.5, scale: 1.05, ar: "صُنْدُوقُ الكَنْزِ", translit: "ṣundūq al-kanz", de: "Karawanen-Schatztruhe", lore: "Mit Messing beschlagene Zedernholz-Truhe voller Goldmünzen und alter Schriftrollen." },
      { id: "w3d_lectern", file: "mod_manuscript_lectern.glb", pos: [-10.2, 0, 1.2], rotY: Math.PI * 0.45, scale: 1.05, ar: "مِنَصَّةُ المَخْطُوطَاتِ", translit: "minaṣṣat al-maḫṭūṭāt", de: "Manuskript-Lesepult", lore: "Hier studieren die Gelehrten wertvolle arabische Handschriften (مَخْطُوطَات)." }
    ];

    const WORLD3D_DECO = [
      { file: "char_date_palm.glb", pos: [-13.5, 0, -11.0], rotY: 0.4, scale: 1.05 },
      { file: "char_date_palm.glb", pos: [13.5, 0, -11.0], rotY: 2.1, scale: 1.0 },
      { file: "char_date_palm.glb", pos: [-13.8, 0, 9.5], rotY: 1.2, scale: 0.95 },
      { file: "char_date_palm.glb", pos: [13.8, 0, 9.5], rotY: 3.4, scale: 1.08 },
      { file: "mod_arabian_lantern.glb", pos: [-5.5, 0, 2.2], rotY: 0.2, scale: 0.72, isLantern: true },
      { file: "mod_arabian_lantern.glb", pos: [5.5, 0, 2.2], rotY: 1.1, scale: 0.72, isLantern: true },
      { file: "mod_arabian_lantern.glb", pos: [-5.5, 0, -4.8], rotY: 2.0, scale: 0.72, isLantern: true },
      { file: "mod_arabian_lantern.glb", pos: [5.5, 0, -4.8], rotY: 2.8, scale: 0.72, isLantern: true }
    ];

    let world3d = null;

    function isWalk3DActive() {
      return Boolean(world3d && world3d.active);
    }

    function createSandstoneFloorTexture(THREE) {
      const c = document.createElement("canvas");
      c.width = 512; c.height = 512;
      const g = c.getContext("2d");
      g.fillStyle = "#c8ab82";
      g.fillRect(0, 0, 512, 512);
      // Dezentes Sandstein-Pflastermuster + Zellige-Akzentlinien
      const tile = 64;
      for (let y = 0; y < 512; y += tile) {
        const offset = ((y / tile) % 2) * (tile / 2);
        for (let x = -tile; x < 512 + tile; x += tile) {
          const v = (((x * 17 + y * 31) % 23) - 11) * 1.1;
          g.fillStyle = `rgb(${202 + v}, ${172 + v}, ${130 + v})`;
          g.fillRect(x + offset + 2, y + 2, tile - 4, tile - 4);
        }
      }
      g.strokeStyle = "rgba(116, 86, 54, 0.34)";
      g.lineWidth = 2;
      for (let i = 0; i <= 512; i += tile) {
        g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(9, 9);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    function syncWalk3DLighting() {
      if (!world3d || !window.ARABIA_THREE) return;
      const { THREE } = window.ARABIA_THREE;
      const idx = state.dayIdx % 4;
      const moods = [
        { bg: 0x89b7df, fog: 0xd9c29c, sunCol: 0xfff1d2, sunE: 2.75, hemiSky: 0xffeacc, hemiGnd: 0x765c40, hemiE: 1.05, lanternE: 0.4 },
        { bg: 0x62a4e2, fog: 0xe6d4b5, sunCol: 0xfff8e6, sunE: 3.15, hemiSky: 0xdff0ff, hemiGnd: 0x886d4c, hemiE: 1.15, lanternE: 0.15 },
        { bg: 0xd67c46, fog: 0xd18a58, sunCol: 0xffa652, sunE: 2.35, hemiSky: 0xffb97a, hemiGnd: 0x4b2f21, hemiE: 0.85, lanternE: 2.6 },
        { bg: 0x0e172b, fog: 0x121e36, sunCol: 0x8fb2ff, sunE: 0.85, hemiSky: 0x496ba8, hemiGnd: 0x1b1510, hemiE: 0.52, lanternE: 4.4 }
      ];
      const m = moods[idx] || moods[0];
      world3d.scene.background = new THREE.Color(m.bg);
      world3d.scene.fog = new THREE.FogExp2(m.fog, 0.017);
      world3d.sun.color.setHex(m.sunCol);
      world3d.sun.intensity = m.sunE;
      world3d.hemi.color.setHex(m.hemiSky);
      world3d.hemi.groundColor.setHex(m.hemiGnd);
      world3d.hemi.intensity = m.hemiE;
      world3d.lanternLights.forEach((l) => { l.intensity = m.lanternE; });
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

    function openWalk3DWorld() {
      if (dialog.open) dialog.close();
      closeSceneTask();
      if (isWalk3DActive()) { closeWalk3DWorld(); return; }
      document.body.classList.add("walk3d-active");

      const stage = document.getElementById("game-stage");
      const layer = document.createElement("div");
      layer.id = "walk3d-layer";
      layer.innerHTML = `
        <div id="walk3d-loading" class="walk3d-loading">
          <span>🏛️ Betrete begehbaren 3D-Hof von ARABIA …</span>
        </div>
        <div class="walk3d-topbar">
          <button id="btn-walk3d-exit" type="button" class="glass-pill walk3d-chip">← 2D/Panorama</button>
          <span class="glass-pill walk3d-chip" style="pointer-events:none">🏛️ Echter 3D-Hof · WASD / Joystick + Ziehen</span>
          <button id="btn-walk3d-day" type="button" class="glass-pill walk3d-chip">☀️ Tageszeit</button>
          <button id="btn-walk3d-atelier" type="button" class="glass-pill walk3d-chip">🧊 21 Modelle</button>
        </div>
        <div id="walk3d-prompt" class="walk3d-prompt hidden">
          <button id="btn-walk3d-inspect" type="button" class="gold-btn" style="padding:8px 16px;font-size:13px;border-radius:999px"></button>
        </div>
        <div id="walk3d-card" class="walk3d-card hidden"></div>
      `;
      stage.appendChild(layer);

      const loadingEl = layer.querySelector("#walk3d-loading");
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
      layer.querySelector("#btn-walk3d-atelier").addEventListener("click", () => {
        open3DAtelierModal();
      });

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
        const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.15, 160);

        const hemi = new THREE.HemisphereLight(0xffeacc, 0x765c40, 1.05);
        scene.add(hemi);
        const sun = new THREE.DirectionalLight(0xfff1d2, 2.75);
        sun.position.set(16, 24, 14);
        sun.castShadow = true;
        sun.shadow.mapSize.set(1024, 1024);
        sun.shadow.camera.left = -24; sun.shadow.camera.right = 24;
        sun.shadow.camera.top = 24; sun.shadow.camera.bottom = -24;
        sun.shadow.bias = -0.0005;
        scene.add(sun);

        // Sandstein-Hofboden + dekorative Hofmauern
        const floorTex = createSandstoneFloorTexture(THREE);
        const floor = new THREE.Mesh(
          new THREE.PlaneGeometry(52, 52),
          new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.88, metalness: 0.02 })
        );
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        scene.add(floor);

        const wallMat = new THREE.MeshStandardMaterial({ color: 0xc9a87c, roughness: 0.9 });
        const walls = [
          [0, 1.8, -19.5, 40, 3.6, 1.1],
          [0, 1.8, 19.5, 40, 3.6, 1.1],
          [-19.5, 1.8, 0, 1.1, 3.6, 40],
          [19.5, 1.8, 0, 1.1, 3.6, 40]
        ];
        walls.forEach(([x, y, z, w, h, d]) => {
          const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
          m.position.set(x, y, z);
          m.receiveShadow = true;
          scene.add(m);
        });

        const loader = new GLTFLoader();
        const interactables = [];
        const lanternLights = [];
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
              interactables.push({ meta, root: inst, pos: new THREE.Vector3(pos[0], pos[1], pos[2]) });
            }
            if (isLantern) {
              const pl = new THREE.PointLight(0xffb44a, 0.8, 12.0, 1.5);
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

        // Alle interaktiven HQ-Modelle + Deko-Palmen/Laternen laden
        WORLD3D_PROPS.forEach((p) => spawnGlb(p.file, p.pos, p.rotY, p.scale, p));
        WORLD3D_DECO.forEach((d) => spawnGlb(d.file, d.pos, d.rotY, d.scale, null, Boolean(d.isLantern)));

        // Kreisender 3D-Begleiter-Falke Shahin hoch ueber dem Hof (ohne Holzsockel im Flug!)
        let falconPivot = new THREE.Group();
        falconPivot.position.set(0, 6.2, 0);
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
          f.position.set(7.2, 0, 0);
          f.rotation.y = Math.PI;
          falconPivot.add(f);
        });

        Promise.allSettled(Array.from(loadedFiles.values())).then(() => {
          if (loadingEl) loadingEl.classList.add("hidden");
        });

        const playerPos = new THREE.Vector3(0, 1.72, 11.2);
        let yaw = 0.0;
        let pitch = -0.06;
        let nearestMeta = null;
        const wKeys = new Set();

        function open3DPropCard(meta) {
          if (!meta) return;
          const firstTime = !state.foundHotspots.has(meta.id);
          if (firstTime) {
            state.foundHotspots.add(meta.id);
            state.xp += 10;
            state.coins += 5;
            persistSave();
            updateUI();
            showToast(`+10 XP · +5 Münzen (${meta.de} entdeckt!)`);
          }
          speakArabic(meta.ar);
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
              <button id="btn-w3d-speak" type="button" class="gold-btn" style="font-size:12px;padding:6px 12px">🔊 Anhören</button>
              <button id="btn-w3d-inspect360" type="button" class="ghost-btn" style="font-size:12px;padding:6px 12px">🧊 360°-Inspektor</button>
            </div>
          `;
          cardEl.classList.remove("hidden");
          cardEl.querySelector("#btn-w3d-card-close").addEventListener("click", () => cardEl.classList.add("hidden"));
          cardEl.querySelector("#btn-w3d-speak").addEventListener("click", () => speakArabic(meta.ar));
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
          active: true, layer, renderer, scene, camera, hemi, sun, lanternLights,
          rafId: 0, onResize, onKeyDown, onKeyUp
        };
        syncWalk3DLighting();

        let lastT = performance.now();
        function step3D(now) {
          if (!world3d || !world3d.active) return;
          world3d.rafId = requestAnimationFrame(step3D);
          const dt = Math.min(0.05, (now - lastT) / 1000);
          lastT = now;

          // Bewegung via WASD / Pfeiltasten + bestehenden Touch-Joystick
          let fwd = 0, strafe = 0;
          if (wKeys.has("KeyW") || wKeys.has("ArrowUp")) fwd += 1;
          if (wKeys.has("KeyS") || wKeys.has("ArrowDown")) fwd -= 1;
          if (wKeys.has("KeyD") || wKeys.has("ArrowRight")) strafe += 1;
          if (wKeys.has("KeyA") || wKeys.has("ArrowLeft")) strafe -= 1;
          if (Math.abs(state.joyVec.y) > 0.12) fwd -= state.joyVec.y;
          if (Math.abs(state.joyVec.x) > 0.12) strafe += state.joyVec.x;

          const speed = 5.4 * dt;
          if (fwd !== 0 || strafe !== 0) {
            const sinY = Math.sin(yaw), cosY = Math.cos(yaw);
            const dx = (-sinY * fwd + cosY * strafe) * speed;
            const dz = (-cosY * fwd - sinY * strafe) * speed;
            const nx = Math.max(-16.5, Math.min(16.5, playerPos.x + dx));
            const nz = Math.max(-16.5, Math.min(16.5, playerPos.z + dz));
            // Einfache Brunnen-Kollision in der Mitte
            if (Math.hypot(nx, nz) > 2.65) {
              playerPos.x = nx;
              playerPos.z = nz;
            }
          }

          camera.position.copy(playerPos);
          camera.rotation.order = "YXZ";
          camera.rotation.y = yaw;
          camera.rotation.x = pitch;

          // Falke Shahin kreist sanft ueber dem Hof
          falconPivot.rotation.y += dt * 0.42;
          falconPivot.position.y = 6.2 + Math.sin(now * 0.002) * 0.35;

          // Naechstes interaktives 3D-Objekt ermitteln
          let best = null, bestD = 4.2;
          for (const it of interactables) {
            const d = Math.hypot(it.pos.x - playerPos.x, it.pos.z - playerPos.z);
            if (d < bestD) { bestD = d; best = it.meta; }
          }
          nearestMeta = best;
          if (best && cardEl.classList.contains("hidden")) {
            promptBtn.textContent = `[E] ${best.ar} · ${best.de}`;
            promptWrap.classList.remove("hidden");
          } else {
            promptWrap.classList.add("hidden");
          }

          renderer.render(scene, camera);
        }
        world3d.rafId = requestAnimationFrame(step3D);
      }).catch((err) => {
        loadingEl.textContent = String(err && err.message ? err.message : "3D-Hof konnte nicht geladen werden.");
      });
    }
