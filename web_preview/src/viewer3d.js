// ARABIA v1.9.0 – Interactive Live WebGL 3D-Atelier (Three.js + GLTFLoader, 100% Offline)
    const HQ_MODELS_3D = [
      { key: "archway", file: "mod_sandstone_archway.glb", ar: "قَوْسٌ حَجَرِيٌّ", translit: "qaws ḥaǧarī", de: "Sandstein-Torbogen", cefr: "A0", region: "stadt", tris: "12.100", lore: "Arabischer Spitzbogen aus 23 Keilsteinen mit Zellige-Zwickeln, Stufenzinnen & hängender Laterne." },
      { key: "fountain", file: "mod_caravanserai_fountain.glb", ar: "نَافُورَةٌ", translit: "nāfūra", de: "Karawanserei-Hofbrunnen", cefr: "A1", region: "karawanserei", tris: "9.604", lore: "Achteckiger Marmor-Brunnen mit türkisen Zellige-Kacheln, Lotusschale & 4 Messing-Speiern." },
      { key: "astrolabe", file: "mod_brass_astrolabe.glb", ar: "أَسْطُرْلَابٌ", translit: "asṭurlāb", de: "Messing-Astrolabium", cefr: "B2", region: "observatorium", tris: "24.028", lore: "Armillarsphäre aus gehämmertem Messing & Gold mit 16 Gradnieten auf Marmor-Zellige-Sockel." },
      { key: "stall", file: "mod_market_stall.glb", ar: "دُكَّانُ السُّوقِ", translit: "dukkān as-sūq", de: "Basar-Marktstand", cefr: "A1", region: "basar", tris: "14.200", lore: "Zedernholz-Tresen mit gewelltem Stoffdach, 4 Gewürzschalen, Terrakotta-Amphoren & Laterne." },
      { key: "lantern", file: "mod_arabian_lantern.glb", ar: "فَانُوسٌ", translit: "fānūs", de: "Arabische Laterne", cefr: "A1", region: "basar", tris: "1.652", lore: "Achteckige Messing-Laterne mit gehämmerter Oberfläche & warmem Bernsteinglas.", preferNight: true },
      { key: "stele", file: "mod_letter_stele.glb", ar: "لَوْحُ الحُرُوفِ", translit: "lauḥ al-ḥurūf", de: "Buchstaben-Stele", cefr: "A0", region: "stadt", tris: "3.980", lore: "Sandstein-Stele mit Zellige-Inlay und goldenem Ring für die 28 arabischen Buchstaben." },
      { key: "dhow", file: "mod_dhow_boat.glb", ar: "سَفِينَةُ الدَّاو", translit: "safīnat ad-dāw", de: "Arabische Dhau", cefr: "B1", region: "hafen", tris: "2.280", lore: "Traditionelles arabisches Handelsschiff mit geschwungenem Zedernholz-Rumpf & Lateinsegel." },
      { key: "sky_bridge", file: "mod_sky_bridge_arch.glb", ar: "جِسْرُ السَّمَاءِ", translit: "ǧisr as-samāʾ", de: "Wolkenbrücken-Bogen", cefr: "C1", region: "himmelsbruecke", tris: "6.220", lore: "Monumentaler Spitzbogen mit Zellige-Fries und zwei krönenden Messing-Laternen." },
      { key: "dome", file: "mod_observatory_dome.glb", ar: "قُبَّةُ المَرْصَدِ", translit: "qubbat al-marṣad", de: "Sternwarten-Kuppel", cefr: "B2", region: "observatorium", tris: "4.152", lore: "Goldene Observatoriums-Kuppel mit Mondsichel-Krönung auf weißem Marmor-Tambour." },
      { key: "lectern", file: "mod_manuscript_lectern.glb", ar: "مِنَصَّةُ المَخْطُوطَاتِ", translit: "minaṣṣat al-maḫṭūṭāt", de: "Manuskript-Lesepult", cefr: "B2", region: "palast", tris: "1.024", lore: "Geschnitztes Zedernholz-Lesepult der Großen Bibliothek mit Pergament-Manuskript." },
      { key: "chest", file: "mod_treasure_chest.glb", ar: "صُنْدُوقُ الكَنْزِ", translit: "ṣundūq al-kanz", de: "Karawanen-Schatztruhe", cefr: "B1", region: "wueste", tris: "3.128", lore: "Gewölbte Zedernholz-Truhe mit gehämmerten Messing-Bändern aus der Wüste der Geheimnisse." },
      { key: "well", file: "mod_desert_well.glb", ar: "البِئْرُ القَدِيمَةُ", translit: "al-biʾr al-qadīma", de: "Alter Wüstenbrunnen", cefr: "B1", region: "wueste", tris: "2.228", lore: "Sandstein-Wüstenbrunnen mit Zedernholz-Winde, Seil und kupfernem Wassereimer." },
      { key: "hearth", file: "mod_oasis_hearth.glb", ar: "مَوْقِدُ الوَاحَةِ", translit: "mauqid al-wāḥa", de: "Oasen-Kochstelle", cefr: "A2", region: "oase", tris: "620", lore: "Gemauerte Kochstelle mit glühendem Feuerbett und gedrechseltem Kupferkessel." },
      { key: "waystone", file: "mod_fast_travel_waystone.glb", ar: "حَجَرُ السَّفَرِ", translit: "ḥaǧar as-safar", de: "Schnellreise-Wegstein", cefr: "A2", region: "bergdorf", tris: "2.952", lore: "Zellige-verzierter Wegstein mit leuchtendem Kompassring zur Schnellreise zwischen Regionen." },
      { key: "obelisk", file: "mod_master_obelisk.glb", ar: "مِسَلَّةُ الأَسَاتِذَةِ", translit: "misallat al-asātiḏa", de: "Meister-Obelisk", cefr: "C1", region: "zitadelle", tris: "432", lore: "Goldener Obelisk in der Halle der wiederhergestellten Sprache für C1-Meister." },
      { key: "pillar", file: "mod_star_ruin_pillar.glb", ar: "عَمُودُ النُّجُومِ", translit: "ʿamūd an-nuǧūm", de: "Sternenruinen-Säule", cefr: "B1", region: "schlucht", tris: "2.052", lore: "Kannelierte Sandstein-Säule mit Messing-Kapitellringen aus den antiken Sternenruinen." },
      { key: "falcon", file: "char_falcon_shahin.glb", ar: "صَقْرٌ شَاهِينٌ", translit: "ṣaqr šāhīn", de: "Falke Shahin", cefr: "A0", region: "stadt", tris: "6.420", lore: "Dein treuer Begleiter-Falke mit ausgebreiteten Schwingen, Hakenschnabel & Falknerblock." },
      { key: "karim", file: "char_scholar_karim.glb", ar: "الأُسْتَاذُ كَرِيم", translit: "al-ustāḏ karīm", de: "Meister Karim", cefr: "A0", region: "stadt", tris: "8.840", lore: "Weiser arabischer Gelehrter mit gewickeltem Turban, Gelehrtenstab & leuchtender Schriftrolle." },
      { key: "camel", file: "char_arabian_camel.glb", ar: "جَمَلٌ عَرَبِيٌّ", translit: "ǧamal ʿarabī", de: "Wüstenkamel", cefr: "A2", region: "oase", tris: "9.680", lore: "Wüstendromedar mit gewebter Beduinen-Satteldecke, Satteltaschen & Messing-Steigbügeln." },
      { key: "horse", file: "char_arabian_horse.glb", ar: "حِصَانٌ عَرَبِيٌّ", translit: "ḥiṣān ʿarabī", de: "Arabisches Pferd", cefr: "A2", region: "oase", tris: "10.120", lore: "Edler Araberhengst mit stolz gewölbtem Hals, schwarzer Mähne & königlicher Satteldecke." },
      { key: "palm", file: "char_date_palm.glb", ar: "نَخْلَةُ الوَاحَةِ", translit: "naḫlat al-wāḥa", de: "Oasen-Dattelpalme", cefr: "A1", region: "oase", tris: "7.850", lore: "Geschwungene Dattelpalme mit 12 gefächerten Wedeln, Rindenringen & goldenen Dattelrispen." },
      { key: "house", file: "mod_arabian_house.glb", ar: "بَيْتٌ عَرَبِيٌّ", translit: "bayt ʿarabī", de: "Arabisches Stadthaus", cefr: "A1", region: "stadt", tris: "6.840", lore: "Zweistöckiges Sandstein-Stadthaus mit geschnitztem Mashrabiya-Holzerker, Zellige-Fries, Messing-Laterne & Dachterrasse." },
      { key: "majlis", file: "mod_oasis_furniture_set.glb", ar: "مَجْلِسُ الوَاحَةِ", translit: "maǧlis al-wāḥa", de: "Arabisches Majlis-Set", cefr: "A2", region: "oase", tris: "5.420", lore: "Gemütliche Oasen-Sitzgruppe mit rotem Kelim-Teppich, Zedernholz-Sofa, türkisen Kissen, Zellige-Teetisch & goldener Kaffeekanne (Dallah)." }
    ];

    const REGION_DEFAULT_3D_MODEL = {
      stadt: "archway",
      basar: "stall",
      karawanserei: "fountain",
      apotheke: "lantern",
      oase: "camel",
      garten: "palm",
      hafen: "dhow",
      bergdorf: "waystone",
      insel: "dhow",
      salzsee: "waystone",
      wueste: "well",
      schmiede: "lantern",
      palast: "lectern",
      universitaet: "karim",
      observatorium: "astrolabe",
      schlucht: "pillar",
      zitadelle: "obelisk",
      himmelsbruecke: "sky_bridge"
    };

    let threeLoadPromise = null;
    function ensureThreeLoaded() {
      if (window.ARABIA_THREE && window.ARABIA_THREE.THREE) {
        return Promise.resolve(window.ARABIA_THREE);
      }
      if (!threeLoadPromise) {
        threeLoadPromise = new Promise((resolve, reject) => {
          const s = document.createElement("script");
          s.src = "./vendor/arabia_three.min.js";
          s.async = true;
          s.onload = () => {
            if (window.ARABIA_THREE && window.ARABIA_THREE.THREE) resolve(window.ARABIA_THREE);
            else reject(new Error("Three.js Bundle wurde geladen, aber ARABIA_THREE fehlt."));
          };
          s.onerror = () => {
            threeLoadPromise = null;
            reject(new Error("Offline-3D-Engine (./vendor/arabia_three.min.js) konnte nicht geladen werden."));
          };
          document.head.appendChild(s);
        });
      }
      return threeLoadPromise;
    }

    let active3D = null;

    function stop3DViewer() {
      if (!active3D) return;
      if (active3D.rafId) cancelAnimationFrame(active3D.rafId);
      if (active3D.resizeObserver) {
        try { active3D.resizeObserver.disconnect(); } catch (_) {}
      }
      if (active3D.controls) {
        try { active3D.controls.dispose(); } catch (_) {}
      }
      if (active3D.currentModel) {
        disposeObject3D(active3D.currentModel);
      }
      if (active3D.renderer) {
        try {
          active3D.renderer.dispose();
          if (active3D.renderer.domElement && active3D.renderer.domElement.parentNode) {
            active3D.renderer.domElement.parentNode.removeChild(active3D.renderer.domElement);
          }
        } catch (_) {}
      }
      active3D = null;
    }

    function disposeObject3D(root) {
      if (!root) return;
      root.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            ["map", "normalMap", "roughnessMap", "metalnessMap", "emissiveMap", "aoMap"].forEach((k) => {
              if (m[k] && m[k].dispose) m[k].dispose();
            });
            if (m.dispose) m.dispose();
          });
        }
      });
    }

    function apply3DMood(ctx, isNight) {
      if (!ctx || !window.ARABIA_THREE) return;
      const { THREE } = window.ARABIA_THREE;
      ctx.isNight = isNight;
      if (isNight) {
        ctx.scene.background = new THREE.Color(0x101829);
        ctx.hemi.color.setHex(0x6d92cf);
        ctx.hemi.groundColor.setHex(0x2a1d14);
        ctx.hemi.intensity = 0.72;
        ctx.sun.color.setHex(0x9ab8ff);
        ctx.sun.intensity = 1.1;
        ctx.rim.color.setHex(0xffae4a);
        ctx.rim.intensity = 1.65;
        ctx.lanternLight.intensity = 3.2;
        ctx.pedestal.material.color.setHex(0x25211d);
      } else {
        ctx.scene.background = new THREE.Color(0x231d17);
        ctx.hemi.color.setHex(0xffe9c2);
        ctx.hemi.groundColor.setHex(0x523b26);
        ctx.hemi.intensity = 1.15;
        ctx.sun.color.setHex(0xfff0d2);
        ctx.sun.intensity = 2.65;
        ctx.rim.color.setHex(0x7ac3ff);
        ctx.rim.intensity = 1.0;
        ctx.lanternLight.intensity = 0.65;
        ctx.pedestal.material.color.setHex(0x6e5a44);
      }
      const btn = document.getElementById("btn-3d-mood");
      if (btn) btn.textContent = isNight ? "🌙 Nachtlicht" : "☀️ Wüstensonne";
    }

    function open3DAtelierModal(requestedKey = null) {
      stop3DViewer();
      const defaultKey = requestedKey || REGION_DEFAULT_3D_MODEL[state.regionId] || "archway";
      const initialItem = HQ_MODELS_3D.find((m) => m.key === defaultKey) || HQ_MODELS_3D[0];
      const initialNight = Boolean(initialItem.preferNight || state.dayIdx >= 2);

      dialogTitle.textContent = `🧊 3D-Atelier – ${HQ_MODELS_3D.length} Blender 4.0.2 HQ-PBR Modelle`;
      dialogBody.innerHTML = `
        <div class="viewer3d-wrap">
          <div id="viewer3d-stage" class="viewer3d-stage" aria-label="Interaktiver 3D-WebGL-Viewer. Ziehen zum Drehen, Mausrad oder Pinch zum Zoomen.">
            <div id="viewer3d-status" class="viewer3d-status">Lade 3D-Engine &amp; PBR-Modell …</div>
            <div class="viewer3d-overlay-top">
              <span id="viewer3d-badge" class="pill-chip" style="font-size:11px;pointer-events:none">${initialItem.cefr} · ${initialItem.tris} Tris · PBR</span>
              <div class="row-wrap" style="gap:6px">
                <button id="btn-3d-walk" type="button" class="gold-btn" style="font-size:11px;padding:4px 9px">🏛️ 3D-Hof begehen</button>
                <button id="btn-3d-mood" type="button" class="ghost-btn" style="font-size:11px;padding:4px 9px">${initialNight ? "🌙 Nachtlicht" : "☀️ Wüstensonne"}</button>
                <button id="btn-3d-spin" type="button" class="gold-btn" style="font-size:11px;padding:4px 9px">↻ Auto</button>
                <button id="btn-3d-reset" type="button" class="ghost-btn" style="font-size:11px;padding:4px 9px">⌖ Reset</button>
              </div>
            </div>
            <div class="viewer3d-hint">Ziehen = 360° drehen · Scrollen/Pinch = Zoom</div>
          </div>

          <div id="viewer3d-info" class="viewer3d-info-card"></div>

          <div class="viewer3d-pills" id="viewer3d-pills" role="tablist" aria-label="Alle 23 3D-Modelle">
            ${HQ_MODELS_3D.map((m) => `
              <button type="button" class="viewer3d-pill ${m.key === initialItem.key ? "active" : ""}" data-mkey="${m.key}" role="tab" aria-selected="${m.key === initialItem.key ? "true" : "false"}">
                <span>${m.de}</span>
              </button>
            `).join("")}
          </div>
        </div>
      `;

      openDialogSafe();
      const btnWalk = document.getElementById("btn-3d-walk");
      if (btnWalk) btnWalk.addEventListener("click", () => {
        dialog.close();
        if (typeof isWalk3DActive === "function" && isWalk3DActive()) return;
        openWalk3DWorld();
      });

      const stageEl = document.getElementById("viewer3d-stage");
      const statusEl = document.getElementById("viewer3d-status");
      const infoEl = document.getElementById("viewer3d-info");
      const badgeEl = document.getElementById("viewer3d-badge");
      const pills = Array.from(document.querySelectorAll(".viewer3d-pill"));

      let currentItem = initialItem;
      let loadToken = 0;

      function updateInfoCard(item) {
        const reg = REGIONS[item.region];
        const unlocked = reg ? isRegionUnlocked(reg.id) : false;
        badgeEl.textContent = `${item.cefr} · ${item.tris} Tris · PBR`;
        infoEl.innerHTML = `
          <div class="row-between" style="flex-wrap:wrap;gap:8px">
            <div>
              <div class="row-wrap" style="gap:8px;align-items:baseline">
                <span class="ar-text" style="font-size:24px;color:#f6d482;font-weight:700" lang="ar" dir="rtl">${item.ar}</span>
                <span style="font-size:12px;color:#c9bfa9">${item.translit}</span>
              </div>
              <div style="font-size:14px;font-weight:700;color:#fbf5e6">${item.de}</div>
            </div>
            <div class="row-wrap" style="gap:6px">
              <button id="btn-3d-speak" type="button" class="gold-btn" style="font-size:12px;padding:6px 11px">🔊 Anhören</button>
              ${reg && unlocked && reg.id !== state.regionId ? `<button id="btn-3d-travel" type="button" class="ghost-btn" style="font-size:12px;padding:6px 11px">🧭 ${reg.name_de}</button>` : ""}
            </div>
          </div>
          <p style="margin:6px 0 0;font-size:12px;color:#d6ccb5;line-height:1.45">${item.lore}</p>
        `;
        const spk = document.getElementById("btn-3d-speak");
        if (spk) spk.addEventListener("click", () => speakArabic(item.ar));
        const trv = document.getElementById("btn-3d-travel");
        if (trv && reg) {
          trv.addEventListener("click", () => {
            if (typeof isWalk3DActive === "function" && isWalk3DActive()) closeWalk3DWorld();
            switchRegion(reg.id);
          });
        }
      }

      updateInfoCard(initialItem);

      ensureThreeLoaded().then(({ THREE, GLTFLoader, OrbitControls }) => {
        if (!dialog.open || !document.getElementById("viewer3d-stage")) return;

        const width = Math.max(280, stageEl.clientWidth || 560);
        const height = Math.max(240, stageEl.clientHeight || 330);

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.12;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        stageEl.insertBefore(renderer.domElement, stageEl.firstChild);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(40, width / height, 0.08, 120);
        camera.position.set(2.9, 2.1, 3.6);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.07;
        controls.autoRotate = true;
        controls.autoRotateSpeed = 1.6;
        controls.minDistance = 1.4;
        controls.maxDistance = 10.5;
        controls.maxPolarAngle = Math.PI * 0.495;
        controls.target.set(0, 0.95, 0);

        const hemi = new THREE.HemisphereLight(0xffe9c2, 0x523b26, 1.15);
        scene.add(hemi);

        const sun = new THREE.DirectionalLight(0xfff0d2, 2.65);
        sun.position.set(5.5, 8.0, 5.2);
        sun.castShadow = true;
        sun.shadow.mapSize.set(1024, 1024);
        sun.shadow.bias = -0.0005;
        scene.add(sun);

        const rim = new THREE.DirectionalLight(0x7ac3ff, 1.0);
        rim.position.set(-5.0, 4.5, -4.5);
        scene.add(rim);

        const lanternLight = new THREE.PointLight(0xffb44c, 0.8, 10.0, 1.5);
        lanternLight.position.set(0.0, 1.5, 0.4);
        scene.add(lanternLight);

        const pedGeo = new THREE.CylinderGeometry(1.75, 1.92, 0.14, 32);
        const pedMat = new THREE.MeshStandardMaterial({ color: 0x6e5a44, roughness: 0.86, metalness: 0.06 });
        const pedestal = new THREE.Mesh(pedGeo, pedMat);
        pedestal.position.y = -0.07;
        pedestal.receiveShadow = true;
        scene.add(pedestal);

        const loader = new GLTFLoader();
        const ctx = {
          renderer, scene, camera, controls, hemi, sun, rim, lanternLight, pedestal,
          currentModel: null, isNight: initialNight, rafId: 0, resizeObserver: null
        };
        active3D = ctx;
        apply3DMood(ctx, initialNight);

        function loadModel(item) {
          currentItem = item;
          updateInfoCard(item);
          pills.forEach((p) => {
            const on = p.dataset.mkey === item.key;
            p.classList.toggle("active", on);
            p.setAttribute("aria-selected", on ? "true" : "false");
          });
          statusEl.textContent = `Lade ${item.de} (${item.file}) …`;
          statusEl.classList.remove("hidden");

          const myToken = ++loadToken;
          loader.load(
            `./models/${item.file}`,
            (gltf) => {
              if (!active3D || myToken !== loadToken) {
                disposeObject3D(gltf.scene);
                return;
              }
              if (ctx.currentModel) {
                scene.remove(ctx.currentModel);
                disposeObject3D(ctx.currentModel);
              }
              const model = gltf.scene;
              model.traverse((n) => {
                if (n.isMesh) {
                  n.castShadow = true;
                  n.receiveShadow = true;
                }
              });

              // Auf einheitliche Praesentationsgroesse normalisieren & auf Sockel zentrieren
              const box = new THREE.Box3().setFromObject(model);
              const size = box.getSize(new THREE.Vector3());
              const center = box.getCenter(new THREE.Vector3());
              const maxDim = Math.max(size.x, size.y, size.z, 0.01);
              const scale = 2.35 / maxDim;
              model.scale.setScalar(scale);

              const scaledMinY = box.min.y * scale;
              model.position.set(-center.x * scale, -scaledMinY, -center.z * scale);
              scene.add(model);
              ctx.currentModel = model;

              const finalH = size.y * scale;
              controls.target.set(0, finalH * 0.48, 0);
              camera.position.set(2.85, Math.max(1.25, finalH * 0.72), 3.45);
              controls.update();

              if (item.preferNight && !ctx.isNight) apply3DMood(ctx, true);
              statusEl.classList.add("hidden");
            },
            undefined,
            () => {
              if (!active3D || myToken !== loadToken) return;
              statusEl.textContent = `Modell ./models/${item.file} nicht erreichbar (offline noch nicht gecacht).`;
              statusEl.classList.remove("hidden");
            }
          );
        }

        const btnMood = document.getElementById("btn-3d-mood");
        if (btnMood) btnMood.addEventListener("click", () => apply3DMood(ctx, !ctx.isNight));

        const btnSpin = document.getElementById("btn-3d-spin");
        if (btnSpin) {
          btnSpin.addEventListener("click", () => {
            controls.autoRotate = !controls.autoRotate;
            btnSpin.className = controls.autoRotate ? "gold-btn" : "ghost-btn";
            btnSpin.textContent = controls.autoRotate ? "↻ Auto" : "⏸ Pause";
          });
        }

        const btnReset = document.getElementById("btn-3d-reset");
        if (btnReset) {
          btnReset.addEventListener("click", () => {
            camera.position.set(2.85, 1.85, 3.45);
            controls.update();
          });
        }

        pills.forEach((p) => {
          p.addEventListener("click", () => {
            const next = HQ_MODELS_3D.find((m) => m.key === p.dataset.mkey);
            if (next) loadModel(next);
          });
        });

        if (typeof ResizeObserver !== "undefined") {
          ctx.resizeObserver = new ResizeObserver(() => {
            if (!active3D) return;
            const w = Math.max(240, stageEl.clientWidth);
            const h = Math.max(220, stageEl.clientHeight);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
          });
          ctx.resizeObserver.observe(stageEl);
        }

        function animate3D() {
          if (!active3D) return;
          ctx.rafId = requestAnimationFrame(animate3D);
          controls.update();
          renderer.render(scene, camera);
        }
        animate3D();
        loadModel(initialItem);
      }).catch((err) => {
        statusEl.textContent = String(err && err.message ? err.message : "3D-Viewer konnte nicht gestartet werden.");
      });
    }
