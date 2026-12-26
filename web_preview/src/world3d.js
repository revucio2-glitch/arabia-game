// ARABIA v3.0.0 – Sunlit 5-Zone 3D Open World + Gradient Sky, Fluffy Clouds, Oasis Home, Wall Collisions & Spatial WebAudio (100% Offline)
    const WORLD3D_ZONES = [
      { id: "courtyard", short: "Hof", de: "Hof der Buchstaben", ar: "سَاحَةُ الحُرُوفِ", spawn: [0, 1.72, 11.4], yaw: 0.0 },
      { id: "bazaar", short: "Basar", de: "Der Große Basar", ar: "السُّوقُ الكَبِيرُ", spawn: [0, 1.72, -17.5], yaw: 0.0 },
      { id: "oasis", short: "Oase", de: "Oasental & Reitstall", ar: "وَاحَةُ البَيْتِ", spawn: [-22.5, 1.72, 3.5], yaw: 0.65 },
      { id: "oasis_home", short: "Haus", de: "Dein Oasenhaus", ar: "بَيْتُكَ فِي الوَاحَةِ", spawn: [-31.5, 1.72, 10.6], yaw: Math.PI },
      { id: "harbor", short: "Hafen", de: "Hafen der Seefahrer", ar: "مِينَاءُ البَحَّارَةِ", spawn: [22.0, 1.72, 2.5], yaw: -1.15 }
    ];

    const OASIS_HOME_FURN_3D = [
      { id: "furn_carpet", file: "mod_oasis_furniture_set.glb", pos: [-31.5, 0.24, 18.8], rotY: Math.PI, scale: 1.32, price: 30, ar: "مَجْلِسٌ وَسَجَّادَةٌ", translit: "maǧlis wa-saǧǧāda", de: "Arabisches Majlis-Set & Teppich" },
      { id: "furn_lamp", file: "mod_arabian_lantern.glb", pos: [-27.6, 0.24, 17.0], rotY: 0.4, scale: 0.95, isLantern: true, price: 20, ar: "مِصْبَاحٌ", translit: "miṣbāḥ", de: "Messing-Laterne (warmes Licht)" },
      { id: "furn_desk", file: "mod_manuscript_lectern.glb", pos: [-35.2, 0.24, 17.6], rotY: Math.PI * 0.5, scale: 1.12, price: 35, ar: "مَكْتَبٌ", translit: "maktab", de: "Gelehrten-Lesepult" },
      { id: "furn_table", file: "mod_treasure_chest.glb", pos: [-34.8, 0.24, 21.0], rotY: 0.55, scale: 1.15, price: 25, ar: "صُنْدُوقُ البَيْتِ", translit: "ṣundūq al-bayt", de: "Schatztruhe & Zederntisch" }
    ];

    const WORLD3D_QUESTS = [
      { id: "w3d_q_gate", zone: "courtyard", title_de: "Tor der Buchstaben öffnen", title_ar: "اِفْتَحْ بَابَ السُّوقِ", rewardXp: 35, rewardCoins: 20, targetPos: [0, 0, -13.0] },
      { id: "w3d_q_bazaar", zone: "bazaar", title_de: "Gewürz-Bestellung im Basar", title_ar: "طَلَبُ التَّوَابِلِ", rewardXp: 40, rewardCoins: 25, targetPos: [7.4, 0, -23.0] },
      { id: "w3d_q_compass", zone: "oasis", title_de: "Kompass-Schatzsuche", title_ar: "كَنْزُ البُوصَلَةِ", rewardXp: 45, rewardCoins: 30, targetPos: [-34.0, 0, -8.0] },
      { id: "w3d_q_harbor", zone: "harbor", title_de: "Seefahrer-Prüfung am Hafen", title_ar: "اِخْتِبَارُ البَحَّارَةِ", rewardXp: 45, rewardCoins: 30, targetPos: [29.2, 0.44, 1.5] }
    ];

    const BAZAAR_ORDERS_3D = [
      { ar: "زَعْفَرَانٌ", translit: "zaʿfarān", de: "Safran (goldenes Gewürz)", opts: ["Safran", "Minze", "Salz", "Brot"], ans: "Safran" },
      { ar: "نَعْنَاعٌ", translit: "naʿnāʿ", de: "Frische Minze", opts: ["Kaffee", "Minze", "Zimt", "Honig"], ans: "Minze" },
      { ar: "قَهْوَةٌ عَرَبِيَّةٌ", translit: "qahwa ʿarabiyya", de: "Arabischer Kaffee", opts: ["Arabischer Kaffee", "Olivenöl", "Wasser", "Datteln"], ans: "Arabischer Kaffee" }
    ];

    const HARBOR_QUIZ_3D = [
      { ar: "البَحْرُ هَادِئٌ اليَوْمَ", translit: "al-baḥru hādiʾun al-yaum", prompt: "Was meldet Kapitän Tariq über das Wetter?", opts: ["Das Meer ist heute ruhig", "Der Sturm kommt aus Norden", "Die Wüste ist sehr heiß", "Das Tor ist geschlossen"], ans: "Das Meer ist heute ruhig" },
      { ar: "سَفِينَةٌ", translit: "safīna", prompt: "Welches Wort bezeichnet das große Segelschiff (Dhau)?", opts: ["سَفِينَةٌ (Schiff)", "بِئْرٌ (Brunnen)", "حِصَانٌ (Pferd)", "كِتَابٌ (Buch)"], ans: "سَفِينَةٌ (Schiff)" },
      { ar: "نَجْمُ الشَّمَالِ", translit: "naǧmu š-šamāl", prompt: "Woran orientieren sich die Seefahrer bei Nacht?", opts: ["Nordstern (نَجْمُ الشَّمَالِ)", "Wüstenbrunnen", "Marktstand", "Oasen-Palme"], ans: "Nordstern (نَجْمُ الشَّمَالِ)" }
    ];

    const WORLD3D_PROPS = [
      // ZONE 1: HOF DER BUCHSTABEN (Mitte)
      { id: "w3d_fountain", zone: "courtyard", file: "mod_caravanserai_fountain.glb", pos: [0, 0, 0], rotY: 0, scale: 1.0, ar: "نَافُورَةٌ", translit: "nāfūra", de: "Karawanserei-Hofbrunnen", lore: "Das plätschernde Herz des Hofes mit türkisen Zellige-Kacheln und Marmor-Lotusschale." },
      { id: "w3d_archway", zone: "courtyard", questId: "w3d_q_gate", file: "mod_sandstone_archway.glb", pos: [0, 0, -13.0], rotY: 0, scale: 1.25, ar: "بَابُ السُّوقِ", translit: "bāb as-sūq", de: "Wort-Tor zum Basar", lore: "Löse das arabische Buchstaben-Rätsel (ب + ا + ب = بَاب), damit sich die goldenen 3D-Tortüren öffnen!" },
      { id: "w3d_astrolabe", zone: "courtyard", file: "mod_brass_astrolabe.glb", pos: [-8.2, 0, -4.4], rotY: Math.PI * 0.25, scale: 1.05, ar: "أَسْطُرْلَابٌ", translit: "asṭurlāb", de: "Messing-Astrolabium", lore: "Astronomisches Meisterwerk zur Bestimmung der Sterne und Himmelsrichtungen." },
      { id: "w3d_karim", zone: "courtyard", file: "char_scholar_karim.glb", pos: [-2.8, 0, 4.6], rotY: 0.42, scale: 1.05, isNpc: true, ar: "الأُسْتَاذُ كَرِيم", translit: "al-ustāḏ karīm", de: "Meister Karim", lore: "'أَهْلًا وَسَهْلًا – Löse alle 4 3D-Quests und richte dein eigenes Oasenhaus (بَيْتُكَ) mit Majlis-Möbeln ein!'" },
      { id: "w3d_stele_alif", zone: "courtyard", file: "mod_letter_stele.glb", pos: [4.4, 0, -7.8], rotY: -0.25, scale: 0.95, ar: "أَلِف (أ)", translit: "alif", de: "Buchstaben-Stele Alif", lore: "Der erste Buchstabe des arabischen Alphabets – gerade wie ein Sonnenstrahl." },
      { id: "w3d_stele_ba", zone: "courtyard", file: "mod_letter_stele.glb", pos: [-4.4, 0, -7.8], rotY: 0.25, scale: 0.95, ar: "بَاء (ب)", translit: "bāʾ", de: "Buchstaben-Stele Ba", lore: "Ein Boot mit einem Punkt darunter – der Beginn von بَاب (Tor) und بَيْت (Haus)." },
      { id: "w3d_lectern", zone: "courtyard", file: "mod_manuscript_lectern.glb", pos: [8.4, 0, -4.6], rotY: -Math.PI * 0.45, scale: 1.05, ar: "مِنَصَّةُ المَخْطُوطَاتِ", translit: "minaṣṣat al-maḫṭūṭāt", de: "Manuskript-Lesepult", lore: "Hier studieren die Gelehrten wertvolle arabische Handschriften (مَخْطُوطَات)." },
      { id: "w3d_waystone", zone: "courtyard", file: "mod_fast_travel_waystone.glb", pos: [6.4, 0, 6.2], rotY: -0.4, scale: 1.0, ar: "حَجَرُ السَّفَرِ", translit: "ḥaǧar as-safar", de: "Schnellreise-Wegstein", lore: "Verbindet alle 5 3D-Zonen (Hof, Basar, Oase, Oasenhaus & Hafen) mit einem Klick." },

      // ZONE 2: DER GROSSE BASAR & STERNENWARTE (Norden: z = -16 bis -48)
      { id: "w3d_stall_spice", zone: "bazaar", questId: "w3d_q_bazaar", file: "mod_market_stall.glb", pos: [7.4, 0, -23.0], rotY: -Math.PI * 0.5, scale: 1.05, ar: "دُكَّانُ التَّوَابِلِ", translit: "dukkān at-tawābil", de: "Gewürzstand (Quest!)", lore: "Hör dir 3 arabische Gewürz-Bestellungen an und reiche den Kunden die richtige Schale!" },
      { id: "w3d_stall_silk", zone: "bazaar", file: "mod_market_stall.glb", pos: [-7.4, 0, -23.0], rotY: Math.PI * 0.5, scale: 1.05, ar: "دُكَّانُ الحَرِيرِ", translit: "dukkān al-ḥarīr", de: "Seiden- & Teppichstand", lore: "Handgewebte Karawanenteppiche und rot-goldene Stoffe aus Damaskus und Fès." },
      { id: "w3d_stall_pottery", zone: "bazaar", file: "mod_market_stall.glb", pos: [7.4, 0, -32.0], rotY: -Math.PI * 0.5, scale: 1.05, ar: "دُكَّانُ الفَخَّارِ", translit: "dukkān al-faḫḫār", de: "Töpfer- & Amphorenstand", lore: "Gebrannte Terrakotta-Amphoren und gehämmerte Messingschalen für die Karawanen." },
      { id: "w3d_bazaar_chest", zone: "bazaar", file: "mod_treasure_chest.glb", pos: [-7.2, 0, -32.0], rotY: Math.PI * 0.35, scale: 1.15, ar: "صُنْدُوقُ الكَنْزِ", translit: "ṣundūq al-kanz", de: "Basar-Schatztruhe", lore: "Mit Messing beschlagene Zedernholz-Truhe voller Goldmünzen und Gewürz-Gewichte." },
      { id: "w3d_sky_bridge", zone: "bazaar", file: "mod_sky_bridge_arch.glb", pos: [0, 0, -39.5], rotY: 0, scale: 1.18, ar: "جِسْرُ السَّمَاءِ", translit: "ǧisr as-samāʾ", de: "Wolkenbrücken-Bogen", lore: "Monumentaler Spitzbogen am Nordende des Basars mit Blick zur Sternwarten-Kuppel." },
      { id: "w3d_obs_dome", zone: "bazaar", file: "mod_observatory_dome.glb", pos: [0, 0, -48.5], rotY: 0, scale: 1.35, ar: "قُبَّةُ المَرْصَدِ", translit: "qubbat al-marṣad", de: "Sternwarten-Kuppel", lore: "Goldene Kuppel des Observatoriums – Symbol arabischer Astronomie und Wissenschaft." },
      { id: "w3d_obelisk", zone: "bazaar", file: "mod_master_obelisk.glb", pos: [-9.5, 0, -45.0], rotY: 0.2, scale: 1.15, ar: "مِسَلَّةُ الأَسَاتِذَةِ", translit: "misallat al-asātiḏa", de: "Meister-Obelisk", lore: "Erinnert an die C1-Meister der wiederhergestellten Sprache." },

      // ZONE 3: OASENTAL & REITSTALL (Westen: x = -18 bis -44)
      { id: "w3d_camel", zone: "oasis", file: "char_arabian_camel.glb", pos: [-26.5, 0, -3.2], rotY: 0.65, scale: 1.0, mountType: "camel", ar: "جَمَلٌ عَرَبِيٌّ", translit: "ǧamal ʿarabī", de: "Wüstenkamel (Reitbar!)", lore: "Das 'Schiff der Wüste' (سَفِينَةُ الصَّحْرَاءِ) – tippe auf 'Aufsitzen', um im 3D-Hof zu reiten!" },
      { id: "w3d_horse", zone: "oasis", file: "char_arabian_horse.glb", pos: [-26.2, 0, 5.4], rotY: 1.15, scale: 1.02, mountType: "horse", ar: "حِصَانٌ عَرَبِيٌّ", translit: "ḥiṣān ʿarabī", de: "Arabisches Pferd (Reitbar!)", lore: "Blitzschneller Araberhengst – sitze auf und galoppiere durch alle 5 3D-Zonen!" },
      { id: "w3d_oasis_well", zone: "oasis", questId: "w3d_q_compass", file: "mod_desert_well.glb", pos: [-34.0, 0, -8.0], rotY: 0.4, scale: 1.15, ar: "البِئْرُ القَدِيمَةُ", translit: "al-biʾr al-qadīma", de: "Oasenbrunnen (Schatz-Quest!)", lore: "Am alten Brunnen wartet eine arabische Kompass-Schatzsuche: Folge شَمَال / جَنُوب / شَرْق / غَرْب zum goldenen Relikt!" },
      { id: "w3d_oasis_hearth", zone: "oasis", file: "mod_oasis_hearth.glb", pos: [-33.5, 0, 8.2], rotY: 0.9, scale: 1.2, ar: "مَوْقِدُ الوَاحَةِ", translit: "mauqid al-wāḥa", de: "Oasen-Kochstelle", lore: "Hier köcheln arabischer Kardamom-Kaffee, Fladenbrot und gewürzter Reis." },

      // ZONE 4: DEIN OASENHAUS (Suedwest-Oase: x = -37.5..-25.5, z = 13.7..23.3)
      { id: "w3d_oasis_home", zone: "oasis_home", isHomeStation: true, file: "mod_arabian_lantern.glb", pos: [-28.2, 0.24, 14.8], rotY: 0.3, scale: 0.88, ar: "بَيْتُكَ فِي الوَاحَةِ", translit: "baytuka fī l-wāḥa", de: "Dein Oasenhaus (Einrichten!)", lore: "Richte deine eigene 3D-Oasenvilla live mit Majlis-Sofa, Messing-Laterne, Lesepult & Schatztruhe ein!" },

      // ZONE 5: HAFEN DER SEEFAHRER (Osten: x = +18 bis +46)
      { id: "w3d_dhow_main", zone: "harbor", file: "mod_dhow_boat.glb", pos: [38.0, 0.02, -2.5], rotY: -0.18, scale: 1.55, isBoat: true, ar: "سَفِينَةُ الدَّاو", translit: "safīnat ad-dāw", de: "Arabische Dhau", lore: "Traditionelles arabisches Handelsschiff mit geschwungenem Zedernrumpf und weißem Lateinsegel." },
      { id: "w3d_dhow_south", zone: "harbor", file: "mod_dhow_boat.glb", pos: [40.0, 0.02, 11.0], rotY: 0.35, scale: 1.35, isBoat: true, ar: "قَارِبُ البَحَّارِ", translit: "qārib al-baḥḥār", de: "Seefahrer-Boot", lore: "Mit Hilfe von Sternen und Astrolabium segelten arabische Kapitäne über den Indischen Ozean." },
      { id: "w3d_harbor_sailor", zone: "harbor", questId: "w3d_q_harbor", file: "char_scholar_karim.glb", pos: [29.2, 0.44, 1.5], rotY: -1.45, scale: 1.05, isNpc: true, ar: "القُبْطَانُ طَارِق", translit: "al-qubṭān ṭāriq", de: "Kapitän Tariq (Quest!)", lore: "Bestehe die 3-teilige Seefahrer- & Sternen-Prüfung direkt vor den Dhau-Segelschiffen!" },
      { id: "w3d_harbor_pillar", zone: "harbor", file: "mod_star_ruin_pillar.glb", pos: [31.2, 0.44, -11.5], rotY: 0.0, scale: 1.2, ar: "عَمُودُ المِينَاءِ", translit: "ʿamūd al-mīnāʾ", de: "Hafen-Leuchtsäule", lore: "Antike Sandstein-Säule, die den Schiffen bei Nacht die Einfahrt in den Hafen weist." }
    ];

    const WORLD3D_DECO = [
      { file: "mod_sandstone_archway.glb", pos: [-16.0, 0, 0], rotY: Math.PI * 0.5, scale: 1.2 },
      { file: "mod_sandstone_archway.glb", pos: [16.0, 0, 0], rotY: Math.PI * 0.5, scale: 1.2 },
      { file: "mod_star_ruin_pillar.glb", pos: [9.5, 0, -45.0], rotY: 0.6, scale: 1.15 },
      // Arabische Stadthaus-Skyline mit Mashrabiya-Erkern rund um Hof, Basar & Oasenhaus
      { file: "mod_arabian_house.glb", pos: [-20.5, 0, 12.2], rotY: Math.PI * 0.5, scale: 1.15 },
      { file: "mod_arabian_house.glb", pos: [-10.2, 0, 20.0], rotY: Math.PI, scale: 1.22 },
      { file: "mod_arabian_house.glb", pos: [10.2, 0, 20.0], rotY: Math.PI, scale: 1.18 },
      { file: "mod_arabian_house.glb", pos: [-14.8, 0, -27.5], rotY: Math.PI * 0.5, scale: 1.2 },
      { file: "mod_arabian_house.glb", pos: [14.8, 0, -27.5], rotY: -Math.PI * 0.5, scale: 1.18 },
      { file: "mod_arabian_house.glb", pos: [-41.8, 0, 18.8], rotY: Math.PI * 0.5, scale: 1.22 },
      // Dattelpalmen (wiegen sich sanft im Wuestenwind)
      { file: "char_date_palm.glb", pos: [-13.0, 0, -11.0], rotY: 0.4, scale: 1.05, isPalm: true },
      { file: "char_date_palm.glb", pos: [13.0, 0, -11.0], rotY: 2.1, scale: 1.0, isPalm: true },
      { file: "char_date_palm.glb", pos: [-13.2, 0, 10.5], rotY: 1.2, scale: 0.98, isPalm: true },
      { file: "char_date_palm.glb", pos: [13.2, 0, 10.5], rotY: 3.4, scale: 1.05, isPalm: true },
      { file: "char_date_palm.glb", pos: [-37.0, 0, -2.0], rotY: 0.8, scale: 1.15, isPalm: true },
      { file: "char_date_palm.glb", pos: [-31.0, 0, -13.5], rotY: 2.4, scale: 1.08, isPalm: true },
      { file: "char_date_palm.glb", pos: [-23.0, 0, 11.6], rotY: 1.9, scale: 1.02, isPalm: true },
      { file: "char_date_palm.glb", pos: [-40.0, 0, 11.0], rotY: 3.0, scale: 1.12, isPalm: true },
      { file: "char_date_palm.glb", pos: [24.0, 0, -12.0], rotY: 0.5, scale: 1.0, isPalm: true },
      { file: "char_date_palm.glb", pos: [24.0, 0, 12.5], rotY: 2.7, scale: 1.06, isPalm: true },
      // Arabische Messing-Laternen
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

    function is3DQuestDone(qid) {
      if (qid === "w3d_q_gate") return state.openGates.has("gate_bab") || state.solvedMinigames.has(qid);
      return state.solvedMinigames.has(qid);
    }

    function count3DQuestsDone() {
      return WORLD3D_QUESTS.filter((q) => is3DQuestDone(q.id)).length;
    }

    function detectWalk3DZone(x, z) {
      if (z < -13.5) return WORLD3D_ZONES[1];
      if (x < -21.0 && z > 10.5) return WORLD3D_ZONES[3];
      if (x < -16.2) return WORLD3D_ZONES[2];
      if (x > 16.2) return WORLD3D_ZONES[4];
      return WORLD3D_ZONES[0];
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

    function paintSkyDomeCanvas(canvas, topHex, midHex, horHex, gndHex) {
      const g = canvas.getContext("2d");
      const grad = g.createLinearGradient(0, 0, 0, canvas.height);
      grad.addColorStop(0.0, topHex);
      grad.addColorStop(0.36, midHex);
      grad.addColorStop(0.56, horHex);
      grad.addColorStop(0.75, gndHex);
      grad.addColorStop(1.0, gndHex);
      g.fillStyle = grad;
      g.fillRect(0, 0, canvas.width, canvas.height);
    }

    function syncWalk3DLighting() {
      if (!world3d || !window.ARABIA_THREE) return;
      const { THREE } = window.ARABIA_THREE;
      const idx = state.dayIdx % 4;
      const moods = [
        { bg: 0x56b8e6, fog: 0xf0d7ab, skyTop: "#1a78cc", skyMid: "#59c0eb", skyHor: "#ffe2a8", skyGnd: "#e6c997", sunCol: 0xfff3d4, sunOrb: 0xffe88a, cloudCol: 0xfffaf0, sunE: 2.95, hemiSky: 0xfff0d4, hemiGnd: 0x8b6c48, hemiE: 1.15, lanternE: 0.45, stars: false },
        { bg: 0x45a8e6, fog: 0xf4e4c1, skyTop: "#1269c9", skyMid: "#62c5f2", skyHor: "#fff1c7", skyGnd: "#ebd2a2", sunCol: 0xfffaf0, sunOrb: 0xfff4b8, cloudCol: 0xffffff, sunE: 3.25, hemiSky: 0xe6f5ff, hemiGnd: 0x997c56, hemiE: 1.22, lanternE: 0.15, stars: false },
        { bg: 0xe07a4c, fog: 0xe89c68, skyTop: "#2c2459", skyMid: "#e3694f", skyHor: "#ffc26b", skyGnd: "#b87449", sunCol: 0xffa652, sunOrb: 0xff9a3c, cloudCol: 0xffd7b0, sunE: 2.55, hemiSky: 0xffc082, hemiGnd: 0x5c3726, hemiE: 0.92, lanternE: 2.9, stars: false },
        { bg: 0x0b1530, fog: 0x101d3b, skyTop: "#060b1f", skyMid: "#13234a", skyHor: "#223b6b", skyGnd: "#121b2e", sunCol: 0x9ec0ff, sunOrb: 0xe8f1ff, cloudCol: 0x2d436e, sunE: 0.95, hemiSky: 0x5a7ec2, hemiGnd: 0x221a14, hemiE: 0.58, lanternE: 4.8, stars: true }
      ];
      const m = moods[idx] || moods[0];
      world3d.scene.background = new THREE.Color(m.bg);
      world3d.scene.fog = new THREE.FogExp2(m.fog, 0.0082);
      world3d.sun.color.setHex(m.sunCol);
      world3d.sun.intensity = m.sunE;
      world3d.hemi.color.setHex(m.hemiSky);
      world3d.hemi.groundColor.setHex(m.hemiGnd);
      world3d.hemi.intensity = m.hemiE;
      world3d.lanternLights.forEach((l) => { l.intensity = m.lanternE; });
      if (world3d.stars) world3d.stars.visible = m.stars;
      if (world3d.skyCanvas && world3d.skyTex) {
        paintSkyDomeCanvas(world3d.skyCanvas, m.skyTop, m.skyMid, m.skyHor, m.skyGnd);
        world3d.skyTex.needsUpdate = true;
      }
      if (world3d.sunOrbMat) world3d.sunOrbMat.color.setHex(m.sunOrb);
      if (world3d.cloudMat) world3d.cloudMat.color.setHex(m.cloudCol);
    }

    // 100% Offline Spatial WebAudio 3D Soundscape (Brunnen, Meer, Schritte/Galopp, Hijaz-Oud)
    function createSpatialAudio3D() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      let ctx = null, fountainGain = null, seaGain = null, enabled = false, wavePhase = 0;

      function ensureCtx() {
        if (ctx) return ctx;
        ctx = new AC();
        // Rauschpuffer fuer Wasser & Wellen
        const sr = ctx.sampleRate;
        const buf = ctx.createBuffer(1, sr * 2, sr);
        const ch = buf.getChannelData(0);
        for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;

        // 1. Hofbrunnen-Plaetschern (Bandpass 1400 Hz)
        const fSrc = ctx.createBufferSource();
        fSrc.buffer = buf; fSrc.loop = true;
        const fFilt = ctx.createBiquadFilter();
        fFilt.type = "bandpass"; fFilt.frequency.value = 1450; fFilt.Q.value = 1.6;
        fountainGain = ctx.createGain(); fountainGain.gain.value = 0;
        fSrc.connect(fFilt).connect(fountainGain).connect(ctx.destination);
        fSrc.start();

        // 2. Arabisches Meeresrauschen am Hafen (Lowpass 360 Hz)
        const sSrc = ctx.createBufferSource();
        sSrc.buffer = buf; sSrc.loop = true;
        const sFilt = ctx.createBiquadFilter();
        sFilt.type = "lowpass"; sFilt.frequency.value = 380;
        seaGain = ctx.createGain(); seaGain.gain.value = 0;
        sSrc.connect(sFilt).connect(seaGain).connect(ctx.destination);
        sSrc.start();
        return ctx;
      }

      return {
        isEnabled() { return enabled; },
        toggle() {
          enabled = !enabled;
          if (enabled) {
            const c = ensureCtx();
            if (c.state === "suspended") c.resume().catch(() => {});
          } else if (ctx && fountainGain && seaGain) {
            fountainGain.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
            seaGain.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
          }
          return enabled;
        },
        updateSpatial(px, pz, dt) {
          if (!enabled || !ctx || !fountainGain || !seaGain) return;
          wavePhase += dt * 0.9;
          const distF = Math.hypot(px, pz);
          const fVol = Math.max(0, 1 - distF / 18.0) * 0.11;
          const distSea = Math.max(0, 34.0 - px);
          const waveMod = 0.72 + Math.sin(wavePhase) * 0.28;
          const sVol = Math.max(0, 1 - distSea / 24.0) * 0.15 * waveMod;
          fountainGain.gain.setTargetAtTime(fVol, ctx.currentTime, 0.12);
          seaGain.gain.setTargetAtTime(sVol, ctx.currentTime, 0.18);
        },
        playStep(isMounted) {
          if (!enabled || !ctx || ctx.state !== "running") return;
          const now = ctx.currentTime;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = isMounted ? "triangle" : "sine";
          osc.frequency.setValueAtTime(isMounted ? 185 : 120, now);
          osc.frequency.exponentialRampToValueAtTime(isMounted ? 68 : 48, now + (isMounted ? 0.065 : 0.045));
          g.gain.setValueAtTime(isMounted ? 0.095 : 0.04, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + (isMounted ? 0.075 : 0.055));
          osc.connect(g).connect(ctx.destination);
          osc.start(now); osc.stop(now + 0.08);
        },
        playOudChime() {
          if (!enabled || !ctx || ctx.state !== "running") return;
          // Hijaz-Skala Arpeggio (D4, Eb4, F#4, G4, A4, D5)
          const freqs = [293.66, 311.13, 369.99, 392.0, 440.0, 587.33];
          freqs.forEach((f, idx) => {
            const t = ctx.currentTime + idx * 0.085;
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = "triangle";
            osc.frequency.setValueAtTime(f, t);
            g.gain.setValueAtTime(0.09, t);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
            osc.connect(g).connect(ctx.destination);
            osc.start(t); osc.stop(t + 0.38);
          });
        },
        dispose() {
          enabled = false;
          if (ctx) { try { ctx.close(); } catch (_) {} ctx = null; }
        }
      };
    }

    function closeWalk3DWorld() {
      if (!world3d) return;
      world3d.active = false;
      if (world3d.rafId) cancelAnimationFrame(world3d.rafId);
      if (typeof stopReadAlong === "function") stopReadAlong();
      if (world3d.audio3d) world3d.audio3d.dispose();
      if (world3d.onResize) window.removeEventListener("resize", world3d.onResize);
      if (world3d.onKeyDown) window.removeEventListener("keydown", world3d.onKeyDown);
      if (world3d.onKeyUp) window.removeEventListener("keyup", world3d.onKeyUp);
      if (world3d.onBlur) window.removeEventListener("blur", world3d.onBlur);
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
          <span>🏛️ Lade 5 verbundene 3D-Zonen, Oasenhaus &amp; Skyline …</span>
        </div>
        <div class="walk3d-topbar">
          <button id="btn-walk3d-exit" type="button" class="glass-pill walk3d-chip">← 2D</button>
          <span id="walk3d-zone-pill" class="glass-pill walk3d-chip" style="pointer-events:none;color:#9e5700">
            ${startZone.de} · <span class="ar-text" lang="ar" dir="rtl">${startZone.ar}</span>
          </span>
          <div class="row-wrap" style="gap:4px">
            ${WORLD3D_ZONES.map((z) => `<button type="button" class="glass-pill walk3d-chip walk3d-zbtn ${z.id === startZone.id ? "active" : ""}" data-zid="${z.id}">${z.short}</button>`).join("")}
          </div>
          <button id="btn-walk3d-furnish" type="button" class="glass-pill walk3d-chip" style="color:#097c55;border-color:#7ce0ba">🏠 Möbel ${OASIS_HOME_FURN_3D.filter((f) => state.placedFurniture.has(f.id)).length}/${OASIS_HOME_FURN_3D.length}</button>
          <button id="btn-walk3d-quests" type="button" class="glass-pill walk3d-chip" style="color:#9e5700;border-color:#f0c45d">📜 Quests ${count3DQuestsDone()}/4</button>
          <button id="btn-walk3d-autoread" type="button" class="glass-pill walk3d-chip" style="${state.autoRead ? "color:#087281;border-color:#6ed8e6" : ""}">${state.autoRead ? "🗣️ Auto-Lesen" : "🔇 Auto-Lesen"}</button>
          <button id="btn-walk3d-audio" type="button" class="glass-pill walk3d-chip">🔇 3D-Ton</button>
          <button id="btn-walk3d-day" type="button" class="glass-pill walk3d-chip">☀️ Licht</button>
          <button id="btn-walk3d-ride" type="button" class="glass-pill walk3d-chip hidden" style="color:#9e5700;border-color:#f5ab1e">🐎 Absteigen (R)</button>
          <span id="walk3d-count" class="glass-pill walk3d-chip" style="pointer-events:none">✦ ${countWalk3DDiscoveries()}/${WORLD3D_PROPS.length}</span>
          <button id="btn-walk3d-atelier" type="button" class="glass-pill walk3d-chip">🧊 23</button>
        </div>
        <div id="walk3d-compass-clue" class="glass-pill walk3d-compass-clue hidden"></div>
        <canvas id="walk3d-radar" class="walk3d-radar" width="96" height="96" aria-label="Arabischer 3D-Kompass-Radar"></canvas>
        <div id="walk3d-readbar" class="walk3d-readbar hidden" aria-live="polite"></div>
        <div id="walk3d-prompt" class="walk3d-prompt hidden">
          <button id="btn-walk3d-inspect" type="button" class="gold-btn" style="padding:8px 16px;font-size:13px;border-radius:999px"></button>
        </div>
        <div id="walk3d-card" class="walk3d-card hidden"></div>
      `;
      stage.appendChild(layer);

      const loadingEl = layer.querySelector("#walk3d-loading");
      const zonePill = layer.querySelector("#walk3d-zone-pill");
      const countPill = layer.querySelector("#walk3d-count");
      const furnishBtn = layer.querySelector("#btn-walk3d-furnish");
      const questsBtn = layer.querySelector("#btn-walk3d-quests");
      const autoReadBtn = layer.querySelector("#btn-walk3d-autoread");
      const audioBtn = layer.querySelector("#btn-walk3d-audio");
      const rideBtn = layer.querySelector("#btn-walk3d-ride");
      const clueEl = layer.querySelector("#walk3d-compass-clue");
      const readBarEl = layer.querySelector("#walk3d-readbar");
      const radarCanvas = layer.querySelector("#walk3d-radar");
      const radarCtx = radarCanvas.getContext("2d");
      const zBtns = Array.from(layer.querySelectorAll(".walk3d-zbtn"));
      const promptWrap = layer.querySelector("#walk3d-prompt");
      const promptBtn = layer.querySelector("#btn-walk3d-inspect");
      const cardEl = layer.querySelector("#walk3d-card");

      if (autoReadBtn) {
        autoReadBtn.addEventListener("click", () => {
          toggleAutoRead();
          autoReadBtn.textContent = state.autoRead ? "🗣️ Auto-Lesen" : "🔇 Auto-Lesen";
          autoReadBtn.style.borderColor = state.autoRead ? "#6ed8e6" : "";
          autoReadBtn.style.color = state.autoRead ? "#087281" : "";
          if (!state.autoRead && readBarEl) readBarEl.classList.add("hidden");
        });
      }

      const audio3d = createSpatialAudio3D();
      if (audioBtn) {
        audioBtn.addEventListener("click", () => {
          if (!audio3d) return;
          const on = audio3d.toggle();
          audioBtn.textContent = on ? "🔊 3D-Ton" : "🔇 3D-Ton";
          audioBtn.style.borderColor = on ? "#7ce0ba" : "";
          audioBtn.style.color = on ? "#097c55" : "";
          showToast(on ? "🔊 Spatial 3D-Ton aktiv (Brunnen, Wellen & Hufschlag)" : "🔇 3D-Ton stummgeschaltet");
        });
      }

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
        renderer.toneMappingExposure = 1.12;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        layer.insertBefore(renderer.domElement, layer.firstChild);

        const scene = new THREE.Scene();
        const initAspect = window.innerWidth / Math.max(1, window.innerHeight);
        const camera = new THREE.PerspectiveCamera(initAspect < 0.85 ? 78 : 60, initAspect, 0.15, 260);

        const hemi = new THREE.HemisphereLight(0xfff0d4, 0x8b6c48, 1.15);
        scene.add(hemi);
        const sun = new THREE.DirectionalLight(0xfff3d4, 2.95);
        sun.position.set(22, 32, 18);
        sun.castShadow = true;
        sun.shadow.mapSize.set(1024, 1024);
        sun.shadow.camera.left = -52; sun.shadow.camera.right = 52;
        sun.shadow.camera.top = 52; sun.shadow.camera.bottom = -52;
        sun.shadow.bias = -0.0006;
        scene.add(sun);

        // Gemalte Monument-Valley/Genshin Himmelskuppel (Gradient Sky Dome)
        const skyCanvas = document.createElement("canvas");
        skyCanvas.width = 128; skyCanvas.height = 256;
        paintSkyDomeCanvas(skyCanvas, "#1a78cc", "#59c0eb", "#ffe2a8", "#e6c997");
        const skyTex = new THREE.CanvasTexture(skyCanvas);
        skyTex.colorSpace = THREE.SRGBColorSpace;
        const skyDome = new THREE.Mesh(
          new THREE.SphereGeometry(180, 24, 18),
          new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, depthWrite: false })
        );
        scene.add(skyDome);

        // Strahlende Wuestensonne + Halo am Himmel
        const sunOrbMat = new THREE.MeshBasicMaterial({ color: 0xffe88a, fog: false });
        const sunOrb = new THREE.Mesh(new THREE.SphereGeometry(5.8, 20, 16), sunOrbMat);
        sunOrb.position.set(52, 62, -78);
        scene.add(sunOrb);
        const sunHalo = new THREE.Mesh(
          new THREE.SphereGeometry(10.5, 20, 16),
          new THREE.MeshBasicMaterial({ color: 0xfff3b8, transparent: true, opacity: 0.28, fog: false, depthWrite: false })
        );
        sunHalo.position.copy(sunOrb.position);
        scene.add(sunHalo);

        // 14 sanft ziehende stilisierte Wolken (hell & sonnig wie Monument Valley)
        const cloudMat = new THREE.MeshStandardMaterial({ color: 0xfffcf5, emissive: 0xffeeda, emissiveIntensity: 0.45, roughness: 1.0, metalness: 0.0, fog: false });
        const clouds = [];
        for (let i = 0; i < 14; i++) {
          const cg = new THREE.Group();
          const puffs = [[-2.4, 0, 0, 2.2], [0, 0.7, 0.2, 3.0], [2.6, 0.1, -0.2, 2.3], [0.6, -0.2, 1.3, 1.9]];
          puffs.forEach(([px, py, pz, pr]) => {
            const pm = new THREE.Mesh(new THREE.SphereGeometry(pr, 10, 8), cloudMat);
            pm.position.set(px, py, pz);
            pm.scale.set(1.25, 0.62, 0.9);
            cg.add(pm);
          });
          const sc = 0.85 + (i % 4) * 0.35;
          cg.scale.setScalar(sc);
          const ang = (i / 14) * Math.PI * 2;
          const rad = 42 + (i % 3) * 26;
          cg.position.set(Math.cos(ang) * rad, 28 + (i % 4) * 4.5, Math.sin(ang) * rad - 12);
          scene.add(cg);
          clouds.push({ group: cg, speed: 0.55 + (i % 3) * 0.28 });
        }

        // 180 schwebende goldene Sonnenstaub-Partikel in der 3D-Welt
        const DUST_COUNT = 180;
        const dustArr = new Float32Array(DUST_COUNT * 3);
        const dustPhases = [];
        for (let i = 0; i < DUST_COUNT; i++) {
          dustArr[i * 3] = (Math.random() - 0.5) * 86;
          dustArr[i * 3 + 1] = 0.8 + Math.random() * 6.5;
          dustArr[i * 3 + 2] = -42 + Math.random() * 68;
          dustPhases.push(Math.random() * Math.PI * 2);
        }
        const dustGeo = new THREE.BufferGeometry();
        dustGeo.setAttribute("position", new THREE.BufferAttribute(dustArr, 3));
        const sunDust = new THREE.Points(
          dustGeo,
          new THREE.PointsMaterial({ color: 0xffe48a, size: 0.16, transparent: true, opacity: 0.78 })
        );
        scene.add(sunDust);

        // 400 funkelnde Sterne fuer Sternennacht
        const starPositions = new Float32Array(400 * 3);
        for (let i = 0; i < 400; i++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.random() * Math.PI * 0.42;
          const r = 135;
          starPositions[i * 3] = Math.cos(theta) * Math.cos(phi) * r;
          starPositions[i * 3 + 1] = Math.sin(phi) * r + 16;
          starPositions[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * r;
        }
        const starGeo = new THREE.BufferGeometry();
        starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
        const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xfff2cc, size: 1.1, sizeAttenuation: true, fog: false }));
        stars.visible = false;
        scene.add(stars);

        // Boden, Oasenwiese, Lagune, Kai & Arabisches Meer
        const floorTex = createSandstoneFloorTexture(THREE);
        const floor = new THREE.Mesh(
          new THREE.PlaneGeometry(150, 150),
          new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.88, metalness: 0.02 })
        );
        floor.rotation.x = -Math.PI / 2;
        floor.position.set(0, 0, -10);
        floor.receiveShadow = true;
        scene.add(floor);

        const oasisGrass = new THREE.Mesh(
          new THREE.CircleGeometry(18.5, 36),
          new THREE.MeshStandardMaterial({ color: 0x4b773c, roughness: 0.92 })
        );
        oasisGrass.rotation.x = -Math.PI / 2;
        oasisGrass.position.set(-31.5, 0.02, 5.5);
        oasisGrass.receiveShadow = true;
        scene.add(oasisGrass);

        const oasisLagoon = new THREE.Mesh(
          new THREE.CircleGeometry(6.8, 32),
          new THREE.MeshStandardMaterial({ color: 0x168d9b, roughness: 0.14, metalness: 0.12 })
        );
        oasisLagoon.rotation.x = -Math.PI / 2;
        oasisLagoon.position.set(-35.5, 0.05, 0.2);
        scene.add(oasisLagoon);

        // ZONE 4: Begehbare 3D-Oasenvilla (بَيْتُكَ فِي الوَاحَةِ) mit Pergola & Zellige-Fries!
        const villaFloorMat = new THREE.MeshStandardMaterial({ color: 0xdfd0b2, roughness: 0.78 });
        const villaWallMat = new THREE.MeshStandardMaterial({ color: 0xd4b990, roughness: 0.88 });
        const villaZelligeMat = new THREE.MeshStandardMaterial({ color: 0x1e8f96, roughness: 0.32, metalness: 0.18 });
        const villaWoodMat = new THREE.MeshStandardMaterial({ color: 0x5c361e, roughness: 0.76 });

        const villaPad = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.24, 9.8), villaFloorMat);
        villaPad.position.set(-31.5, 0.12, 18.6);
        villaPad.receiveShadow = true;
        scene.add(villaPad);

        const villaTrim = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.14, 10.0), villaZelligeMat);
        villaTrim.position.set(-31.5, 0.07, 18.6);
        scene.add(villaTrim);

        // Rueck-, West- und Ostwand der offenen Oasenvilla (Norden offen zur Oase!)
        [
          [-31.5, 1.95, 23.3, 12.6, 3.5, 0.45],
          [-37.6, 1.95, 18.6, 0.45, 3.5, 9.8],
          [-25.4, 1.95, 18.6, 0.45, 3.5, 9.8]
        ].forEach(([x, y, z, w, h, d]) => {
          const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), villaWallMat);
          m.position.set(x, y, z);
          m.castShadow = true;
          m.receiveShadow = true;
          scene.add(m);
        });
        // Tuerkises Zellige-Friesband oben an den Villa-Waenden
        const friezeS = new THREE.Mesh(new THREE.BoxGeometry(12.7, 0.26, 0.52), villaZelligeMat);
        friezeS.position.set(-31.5, 3.58, 23.3);
        scene.add(friezeS);
        // 4 Zedernholz-Saeulen + Pergola-Balken ueber dem offenen Wohnraum
        [-37.3, -33.4, -29.6, -25.7].forEach((px) => {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.6, 0.28), villaWoodMat);
          post.position.set(px, 1.92, 13.9);
          post.castShadow = true;
          scene.add(post);
        });
        const frontBeam = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.26, 0.28), villaWoodMat);
        frontBeam.position.set(-31.5, 3.72, 13.9);
        scene.add(frontBeam);
        for (let bz = 14.8; bz <= 22.4; bz += 1.52) {
          const slat = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.14, 0.16), villaWoodMat);
          slat.position.set(-31.5, 3.74, bz);
          slat.castShadow = true;
          scene.add(slat);
        }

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

        // Niedrige Hofmauern mit Durchgaengen
        const wallMat = new THREE.MeshStandardMaterial({ color: 0xc9a87c, roughness: 0.9 });
        [
          [-9.5, 1.4, -13.0, 12.0, 2.8, 1.0],
          [9.5, 1.4, -13.0, 12.0, 2.8, 1.0],
          [-16.0, 1.4, -8.5, 1.0, 2.8, 9.0],
          [-16.0, 1.4, 8.5, 1.0, 2.8, 9.0],
          [16.0, 1.4, -8.5, 1.0, 2.8, 9.0],
          [16.0, 1.4, 8.5, 1.0, 2.8, 9.0],
          [0, 1.4, 15.5, 32.0, 2.8, 1.0]
        ].forEach(([x, y, z, w, h, d]) => {
          const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
          m.position.set(x, y, z);
          m.receiveShadow = true;
          scene.add(m);
        });

        // LEBENDIGE 3D-BRUNNEN-WASSERTROPFEN (96 funkelnde Partikel im Hofbrunnen)
        const DROP_COUNT = 96;
        const dropPos = new Float32Array(DROP_COUNT * 3);
        const dropVel = [];
        for (let i = 0; i < DROP_COUNT; i++) {
          const ang = (i % 8) * (Math.PI * 0.25) + (Math.random() - 0.5) * 0.22;
          const spd = 0.58 + Math.random() * 0.45;
          const life = Math.random();
          dropVel.push({ vx: Math.cos(ang) * spd, vy: 1.9 + Math.random() * 0.9, vz: Math.sin(ang) * spd, life });
          dropPos[i * 3] = 0; dropPos[i * 3 + 1] = 1.9; dropPos[i * 3 + 2] = 0;
        }
        const dropGeo = new THREE.BufferGeometry();
        dropGeo.setAttribute("position", new THREE.BufferAttribute(dropPos, 3));
        const fountainDrops = new THREE.Points(
          dropGeo,
          new THREE.PointsMaterial({ color: 0xbcf6ff, size: 0.14, transparent: true, opacity: 0.88 })
        );
        scene.add(fountainDrops);

        // QUEST 1: Echte animierte 3D-Tortueren im Nordbogen (بَاب)!
        const gateDoorMat = new THREE.MeshStandardMaterial({
          color: 0x1a486e, emissive: 0x1e6b8a, emissiveIntensity: 0.55,
          roughness: 0.35, metalness: 0.45
        });
        const gateTrimMat = new THREE.MeshStandardMaterial({
          color: 0xe6b84c, emissive: 0xb67a16, emissiveIntensity: 0.45,
          roughness: 0.25, metalness: 0.85
        });
        const gateHingeL = new THREE.Group();
        gateHingeL.position.set(-1.95, 0, -13.0);
        const leafL = new THREE.Mesh(new THREE.BoxGeometry(1.9, 4.3, 0.22), gateDoorMat);
        leafL.position.set(0.95, 2.15, 0);
        const trimL = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.18, 0.28), gateTrimMat);
        trimL.position.set(0.95, 2.35, 0);
        gateHingeL.add(leafL, trimL);
        scene.add(gateHingeL);

        const gateHingeR = new THREE.Group();
        gateHingeR.position.set(1.95, 0, -13.0);
        const leafR = new THREE.Mesh(new THREE.BoxGeometry(1.9, 4.3, 0.22), gateDoorMat);
        leafR.position.set(-0.95, 2.15, 0);
        const trimR = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.18, 0.28), gateTrimMat);
        trimR.position.set(-0.95, 2.35, 0);
        gateHingeR.add(leafR, trimR);
        scene.add(gateHingeR);

        let gateOpenAmount = is3DQuestDone("w3d_q_gate") ? 1.0 : 0.0;
        let gateTargetOpen = gateOpenAmount;

        // QUEST 3: Leuchtendes 3D-Kompass-Relikt + goldene Lichtsaeule (spawnt wenn Schatzsuche aktiv!)
        const relicPos = new THREE.Vector3(-23.0, 0, -13.5);
        const relicGroup = new THREE.Group();
        relicGroup.position.copy(relicPos);
        const relicCrystal = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.68, 0),
          new THREE.MeshStandardMaterial({ color: 0xffd562, emissive: 0xffa822, emissiveIntensity: 1.4, metalness: 0.85, roughness: 0.15 })
        );
        relicCrystal.position.y = 1.65;
        const relicBeam = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.72, 16.0, 16, 1, true),
          new THREE.MeshBasicMaterial({ color: 0xffd870, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
        );
        relicBeam.position.y = 8.0;
        const relicLight = new THREE.PointLight(0xffbe42, 3.2, 14.0);
        relicLight.position.y = 2.0;
        relicGroup.add(relicCrystal, relicBeam, relicLight);
        relicGroup.visible = false;
        scene.add(relicGroup);
        let compassHuntActive = false;

        // Schwebende goldene Quest-Markierungsringe ueber offenen Quest-Stationen
        const questBeacons = {};
        const beaconMat = new THREE.MeshStandardMaterial({ color: 0xffd562, emissive: 0xffaa22, emissiveIntensity: 1.1, metalness: 0.7, roughness: 0.25 });
        WORLD3D_QUESTS.forEach((q) => {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 10, 24), beaconMat);
          ring.position.set(q.targetPos[0], 4.2, q.targetPos[2]);
          ring.visible = !is3DQuestDone(q.id);
          scene.add(ring);
          questBeacons[q.id] = ring;
        });

        const loader = new GLTFLoader();
        const interactables = [];
        const lanternLights = [];
        const boats = [];
        const palms = [];
        const livingNpcs = [];
        const mountRecords = {};
        const spawnedFurniture = new Set();
        const loadedFiles = new Map();

        function spawnGlb(file, pos, rotY, scale, meta = null, opts = {}) {
          const isLantern = Boolean(opts && opts.isLantern);
          const isPalm = Boolean(opts && opts.isPalm);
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
              const rec = { meta, root: inst, pos: new THREE.Vector3(pos[0], pos[1], pos[2]), baseScale: scale, baseRotY: rotY };
              interactables.push(rec);
              if (meta.isBoat) boats.push({ root: inst, baseY: pos[1], phase: pos[2] * 0.3 });
              if (meta.mountType) mountRecords[meta.mountType] = rec;
              if (meta.isNpc) livingNpcs.push(rec);
            }
            if (isPalm) {
              palms.push({ root: inst, phase: pos[0] * 0.37 + pos[2] * 0.23 });
            }
            if (isLantern) {
              const pl = new THREE.PointLight(0xffb44a, 0.9, 14.0, 1.5);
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

        function spawnOasisFurniture3D(fItem) {
          if (!fItem || spawnedFurniture.has(fItem.id)) return;
          spawnedFurniture.add(fItem.id);
          spawnGlb(fItem.file, fItem.pos, fItem.rotY, fItem.scale, {
            id: `w3d_furn_${fItem.id}`,
            zone: "oasis_home",
            isHomeStation: true,
            file: fItem.file,
            ar: fItem.ar,
            translit: fItem.translit,
            de: fItem.de,
            lore: "Dein eigenes 3D-Möbelstück im Oasenhaus (بَيْتُكَ فِي الوَاحَةِ)!"
          }, { isLantern: Boolean(fItem.isLantern) });
        }

        WORLD3D_PROPS.forEach((p) => spawnGlb(p.file, p.pos, p.rotY, p.scale, p, { isLantern: Boolean(p.isHomeStation) }));
        WORLD3D_DECO.forEach((d) => spawnGlb(d.file, d.pos, d.rotY, d.scale, null, { isLantern: Boolean(d.isLantern), isPalm: Boolean(d.isPalm) }));
        // Bereits gekaufte Oasenhaus-Moebel direkt in 3D laden!
        OASIS_HOME_FURN_3D.forEach((f) => {
          if (state.placedFurniture.has(f.id)) spawnOasisFurniture3D(f);
        });

        // Kreisender Falke Shahin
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
        let activeMount = null;
        let rideBob = 0;
        let lastStepPhase = 0;
        let sailCelebrateT = 0;
        const wKeys = new Set();

        function refreshQuestHUD() {
          const done = count3DQuestsDone();
          questsBtn.textContent = `📜 Quests ${done}/4`;
          WORLD3D_QUESTS.forEach((q) => {
            if (questBeacons[q.id]) questBeacons[q.id].visible = !is3DQuestDone(q.id);
          });
        }

        function refreshFurnishHUD() {
          if (!furnishBtn) return;
          const owned = OASIS_HOME_FURN_3D.filter((f) => state.placedFurniture.has(f.id)).length;
          furnishBtn.textContent = `🏠 Möbel ${owned}/${OASIS_HOME_FURN_3D.length}`;
        }

        function open3DFurnishCard() {
          const ownedCount = OASIS_HOME_FURN_3D.filter((f) => state.placedFurniture.has(f.id)).length;
          cardEl.innerHTML = `
            <div class="row-between" style="margin-bottom:6px">
              <div style="font-size:14px;font-weight:700;color:#f6d482">🏡 Oasenhaus einrichten (${ownedCount}/${OASIS_HOME_FURN_3D.length}) · 🪙 ${state.coins}</div>
              <button id="btn-w3d-fclose" type="button" class="ghost-btn" style="font-size:11px;padding:4px 9px">✕</button>
            </div>
            <p style="margin:0 0 8px;font-size:12px;color:#d6ccb5">Kaufe arabische 3D-Möbel – sie erscheinen sofort live in deiner Oasenvilla (<span class="ar-text" lang="ar" dir="rtl">بَيْتُكَ</span>)!</p>
            <div class="stack-sm">
              ${OASIS_HOME_FURN_3D.map((f) => {
                const placed = state.placedFurniture.has(f.id);
                return `
                  <div class="row-between" style="padding:7px 9px;border-radius:11px;background:rgba(255,248,230,0.06);border:1px solid ${placed ? "rgba(120,235,165,0.45)" : "rgba(229,190,109,0.28)"}">
                    <div>
                      <div style="font-size:12px;font-weight:700;color:${placed ? "#9ff2bf" : "#fbf5e6"}">${placed ? "✓" : "✦"} ${f.de}</div>
                      <div style="font-size:11px;color:#cbbda2"><span class="ar-text" lang="ar" dir="rtl">${f.ar}</span> (${f.translit})</div>
                    </div>
                    <button type="button" class="${placed ? "ghost-btn" : "gold-btn"} w3d-fbuy" data-fid="${f.id}" style="font-size:11px;padding:5px 10px">${placed ? "🔊 Hören" : `🪙 ${f.price}`}</button>
                  </div>
                `;
              }).join("")}
            </div>
          `;
          cardEl.classList.remove("hidden");
          cardEl.querySelector("#btn-w3d-fclose").addEventListener("click", () => cardEl.classList.add("hidden"));
          cardEl.querySelectorAll(".w3d-fbuy").forEach((btn) => {
            btn.addEventListener("click", () => {
              const f = OASIS_HOME_FURN_3D.find((item) => item.id === btn.dataset.fid);
              if (!f) return;
              if (state.placedFurniture.has(f.id)) {
                speakArabic(f.ar);
                return;
              }
              if (state.coins < f.price) {
                showToast(`Du brauchst ${f.price} Münzen (aktuell ${state.coins}) – löse 3D-Quests für mehr Münzen!`);
                return;
              }
              state.coins -= f.price;
              state.placedFurniture.add(f.id);
              state.xp += 35;
              spawnOasisFurniture3D(f);
              if (audio3d) audio3d.playOudChime();
              if (typeof spawnConfettiBurst === "function") spawnConfettiBurst(28);
              speakArabic(f.ar);
              persistSave();
              updateUI();
              refreshFurnishHUD();
              showToast(`🏡 ${f.de} live in deinem 3D-Oasenhaus platziert! (+35 XP)`);
              open3DFurnishCard();
            });
          });
        }

        if (furnishBtn) {
          furnishBtn.addEventListener("click", () => {
            if (activeZoneId !== "oasis_home") teleportToZone("oasis_home");
            open3DFurnishCard();
          });
        }

        function complete3DQuest(qid) {
          const q = WORLD3D_QUESTS.find((item) => item.id === qid);
          if (!q) return;
          const already = is3DQuestDone(qid);
          if (qid === "w3d_q_gate") {
            state.openGates.add("gate_bab");
            gateTargetOpen = 1.0;
          }
          state.solvedMinigames.add(qid);
          if (audio3d) audio3d.playOudChime();
          if (typeof spawnConfettiBurst === "function") spawnConfettiBurst(34);
          if (!already) {
            state.xp += q.rewardXp;
            state.coins += q.rewardCoins;
            // Meister-Bonus beim Abschluss aller 4 3D-Quests!
            if (count3DQuestsDone() === WORLD3D_QUESTS.length && !state.solvedMinigames.has("w3d_master_bonus")) {
              state.solvedMinigames.add("w3d_master_bonus");
              state.xp += 100;
              state.coins += 50;
              showToast(`🏆 ALLE 4 3D-QUESTS GELÖST! +${q.rewardXp + 100} XP · +${q.rewardCoins + 50} Münzen!`);
            } else {
              showToast(`✓ 3D-Quest gelöst: ${q.title_de} (+${q.rewardXp} XP, +${q.rewardCoins} Münzen)`);
            }
            persistSave();
            updateUI();
          }
          refreshQuestHUD();
        }

        function teleportToZone(zid) {
          const z = WORLD3D_ZONES.find((item) => item.id === zid);
          if (!z) return;
          if (typeof stopReadAlong === "function") stopReadAlong();
          if (typeof hide3DReadBar === "function") hide3DReadBar();
          nearestMeta = null;
          lastAutoReadAt.clear();
          playerPos.set(z.spawn[0], activeMount ? (activeMount === "camel" ? 2.95 : 2.65) : z.spawn[1], z.spawn[2]);
          yaw = z.yaw;
          pitch = -0.05;
          cardEl.classList.add("hidden");
          showToast(`3D-Zone: ${z.de} (${z.ar})`);
        }

        zBtns.forEach((b) => b.addEventListener("click", () => teleportToZone(b.dataset.zid)));

        function openQuestTrackerCard() {
          const done = count3DQuestsDone();
          cardEl.innerHTML = `
            <div class="row-between" style="margin-bottom:6px">
              <div style="font-size:14px;font-weight:700;color:#f6d482">📜 3D-Abenteuer-Quests (${done}/4)</div>
              <button id="btn-w3d-qclose" type="button" class="ghost-btn" style="font-size:11px;padding:4px 9px">✕</button>
            </div>
            <div class="stack-sm">
              ${WORLD3D_QUESTS.map((q) => {
                const ok = is3DQuestDone(q.id);
                const z = WORLD3D_ZONES.find((item) => item.id === q.zone);
                return `
                  <div class="row-between" style="padding:7px 9px;border-radius:11px;background:rgba(255,248,230,0.06);border:1px solid ${ok ? "rgba(120,235,165,0.45)" : "rgba(229,190,109,0.28)"}">
                    <div>
                      <div style="font-size:12px;font-weight:700;color:${ok ? "#9ff2bf" : "#fbf5e6"}">${ok ? "✓" : "✦"} ${q.title_de}</div>
                      <div style="font-size:11px;color:#cbbda2"><span class="ar-text" lang="ar" dir="rtl">${q.title_ar}</span> · +${q.rewardXp} XP</div>
                    </div>
                    <button type="button" class="${ok ? "ghost-btn" : "gold-btn"} w3d-qjump" data-zid="${q.zone}" data-qid="${q.id}" style="font-size:11px;padding:5px 10px">${ok ? z.short : "Starten"}</button>
                  </div>
                `;
              }).join("")}
            </div>
          `;
          cardEl.classList.remove("hidden");
          cardEl.querySelector("#btn-w3d-qclose").addEventListener("click", () => cardEl.classList.add("hidden"));
          cardEl.querySelectorAll(".w3d-qjump").forEach((btn) => {
            btn.addEventListener("click", () => {
              teleportToZone(btn.dataset.zid);
              start3DQuest(btn.dataset.qid);
            });
          });
        }

        questsBtn.addEventListener("click", openQuestTrackerCard);

        // --- QUEST 1: 3D-Wort-Tor بَاب ---
        function open3DGateQuest() {
          const target = ["ب", "ا", "ب"];
          const tiles = ["ب", "ا", "ب", "ت", "س", "د"];
          let picked = [];
          function renderGate() {
            const word = picked.map((i) => tiles[i]).join("");
            cardEl.innerHTML = `
              <div class="row-between">
                <div style="font-size:14px;font-weight:700;color:#f6d482">🚪 3D-Wort-Tor öffnen: „Tor“ (بَاب)</div>
                <button id="btn-w3d-c" type="button" class="ghost-btn" style="font-size:11px;padding:4px 9px">✕</button>
              </div>
              <p style="margin:4px 0 8px;font-size:12px;color:#d6ccb5">Tippe die 3 arabischen Buchstaben von rechts nach links (RTL): <strong>ب + ا + ب</strong></p>
              <div class="gate-slot-box" style="margin-bottom:8px">
                <span class="ar-text" style="font-size:28px;color:#ffe69b;letter-spacing:2px" lang="ar" dir="rtl">${word || "ـ ـ ـ"}</span>
              </div>
              <div class="row-center" style="gap:8px;margin-bottom:8px">
                ${tiles.map((ch, idx) => `<button type="button" class="gold-btn w3d-gtile" data-idx="${idx}" ${picked.includes(idx) ? "disabled style='opacity:0.35'" : ""} style="min-width:44px;font-size:20px;padding:6px 10px"><span class="ar-text" lang="ar">${ch}</span></button>`).join("")}
              </div>
              <div class="row-between">
                <button id="btn-w3d-ghear" type="button" class="ghost-btn" style="font-size:11px;padding:5px 10px">🔊 بَاب anhören</button>
                <button id="btn-w3d-greset" type="button" class="ghost-btn" style="font-size:11px;padding:5px 10px">↺ Zurücksetzen</button>
              </div>
            `;
            cardEl.classList.remove("hidden");
            cardEl.querySelector("#btn-w3d-c").addEventListener("click", () => cardEl.classList.add("hidden"));
            cardEl.querySelector("#btn-w3d-ghear").addEventListener("click", () => speakArabic("بَابٌ"));
            cardEl.querySelector("#btn-w3d-greset").addEventListener("click", () => { picked = []; renderGate(); });
            cardEl.querySelectorAll(".w3d-gtile").forEach((b) => {
              b.addEventListener("click", () => {
                const i = Number(b.dataset.idx);
                if (picked.includes(i) || picked.length >= 3) return;
                picked.push(i);
                const cur = picked.map((k) => tiles[k]);
                if (cur.length === 3) {
                  if (cur.join("") === target.join("")) {
                    speakArabic("بَابٌ");
                    complete3DQuest("w3d_q_gate");
                    cardEl.classList.add("hidden");
                  } else {
                    showToast("Fast! بَاب beginnt mit ب, dann ا (langes a), dann ب.");
                    picked = [];
                    renderGate();
                  }
                } else {
                  renderGate();
                }
              });
            });
          }
          speakArabic("بَابٌ");
          renderGate();
        }

        // --- QUEST 2: Basar Gewuerz-Bestellung ---
        function open3DBazaarQuest() {
          let step = 0;
          function renderOrder() {
            const ord = BAZAAR_ORDERS_3D[step];
            speakArabic(ord.ar);
            cardEl.innerHTML = `
              <div class="row-between">
                <div style="font-size:14px;font-weight:700;color:#f6d482">🌿 Basar-Bestellung (${step + 1}/${BAZAAR_ORDERS_3D.length})</div>
                <button id="btn-w3d-c" type="button" class="ghost-btn" style="font-size:11px;padding:4px 9px">✕</button>
              </div>
              <div style="text-align:center;margin:6px 0">
                <div class="ar-text" style="font-size:28px;color:#ffe69b;font-weight:700" lang="ar" dir="rtl">${ord.ar}</div>
                <div style="font-size:12px;color:#cbbda2">${ord.translit}</div>
              </div>
              <div class="grid-2" style="margin-bottom:8px">
                ${ord.opts.map((o) => `<button type="button" class="ghost-btn w3d-bopt" data-opt="${o}" style="padding:8px;font-size:12px">${o}</button>`).join("")}
              </div>
              <button id="btn-w3d-bhear" type="button" class="gold-btn" style="width:100%;font-size:12px;padding:6px">🔊 Bestellung wiederholen</button>
            `;
            cardEl.classList.remove("hidden");
            cardEl.querySelector("#btn-w3d-c").addEventListener("click", () => cardEl.classList.add("hidden"));
            cardEl.querySelector("#btn-w3d-bhear").addEventListener("click", () => speakArabic(ord.ar));
            cardEl.querySelectorAll(".w3d-bopt").forEach((b) => {
              b.addEventListener("click", () => {
                if (b.dataset.opt === ord.ans) {
                  step++;
                  if (step >= BAZAAR_ORDERS_3D.length) {
                    complete3DQuest("w3d_q_bazaar");
                    cardEl.classList.add("hidden");
                  } else {
                    showToast(`✓ Richtig: ${ord.de}!`);
                    renderOrder();
                  }
                } else {
                  showToast(`Nicht ganz – hör genau auf „${ord.translit}“!`);
                  speakArabic(ord.ar);
                }
              });
            });
          }
          renderOrder();
        }

        // --- QUEST 3: Arabische 3D-Kompass-Schatzsuche ---
        function start3DCompassQuest() {
          compassHuntActive = true;
          relicGroup.visible = true;
          cardEl.classList.add("hidden");
          clueEl.innerHTML = `🧭 Schatzsuche: Folge dem Kompass nach <strong style="color:#ffe48f">شَمَال-شَرْق (Nordost)</strong> zur goldenen Lichtsäule!`;
          clueEl.classList.remove("hidden");
          speakArabic("شَمَالٌ");
          showToast("🧭 Goldene 3D-Lichtsäule erschienen – reite oder laufe nach Nordost (شَمَال-شَرْق)!");
        }

        // --- QUEST 4: Kapitaen Tariqs Seefahrer-Pruefung ---
        function open3DHarborQuest() {
          let step = 0;
          function renderQuiz() {
            const q = HARBOR_QUIZ_3D[step];
            speakArabic(q.ar);
            cardEl.innerHTML = `
              <div class="row-between">
                <div style="font-size:14px;font-weight:700;color:#f6d482">⛵ Seefahrer-Prüfung (${step + 1}/${HARBOR_QUIZ_3D.length})</div>
                <button id="btn-w3d-c" type="button" class="ghost-btn" style="font-size:11px;padding:4px 9px">✕</button>
              </div>
              <div style="margin:6px 0;text-align:center">
                <div class="ar-text" style="font-size:23px;color:#ffe69b;font-weight:700" lang="ar" dir="rtl">${q.ar}</div>
                <div style="font-size:11px;color:#cbbda2">${q.translit}</div>
                <div style="font-size:12px;color:#f4ebd4;margin-top:4px">${q.prompt}</div>
              </div>
              <div class="stack-sm">
                ${q.opts.map((o) => `<button type="button" class="ghost-btn w3d-hopt" data-opt="${o}" style="padding:7px 10px;font-size:12px;text-align:left">${o}</button>`).join("")}
              </div>
            `;
            cardEl.classList.remove("hidden");
            cardEl.querySelector("#btn-w3d-c").addEventListener("click", () => cardEl.classList.add("hidden"));
            cardEl.querySelectorAll(".w3d-hopt").forEach((b) => {
              b.addEventListener("click", () => {
                if (b.dataset.opt === q.ans) {
                  step++;
                  if (step >= HARBOR_QUIZ_3D.length) {
                    sailCelebrateT = 4.0;
                    complete3DQuest("w3d_q_harbor");
                    cardEl.classList.add("hidden");
                  } else {
                    showToast("✓ Ahoi! Korrekte Navigation!");
                    renderQuiz();
                  }
                } else {
                  showToast("Versuch es nochmal – lies das arabische Schlüsselwort oben!");
                  speakArabic(q.ar);
                }
              });
            });
          }
          renderQuiz();
        }

        function start3DQuest(qid) {
          if (qid === "w3d_q_gate") open3DGateQuest();
          else if (qid === "w3d_q_bazaar") open3DBazaarQuest();
          else if (qid === "w3d_q_compass") start3DCompassQuest();
          else if (qid === "w3d_q_harbor") open3DHarborQuest();
        }

        function toggleMount(mType) {
          if (activeMount) {
            const prev = activeMount;
            activeMount = null;
            playerPos.y = 1.72;
            const rec = mountRecords[prev];
            if (rec) rec.pos.copy(rec.root.position);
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

        const lastAutoReadAt = new Map();
        let readBarHideTimer = null;

        function hide3DReadBar() {
          if (readBarHideTimer) { clearTimeout(readBarHideTimer); readBarHideTimer = null; }
          if (readBarEl) readBarEl.classList.add("hidden");
        }

        function triggerProximityAutoRead(meta) {
          if (!meta || !state.autoRead || !readBarEl || !cardEl.classList.contains("hidden")) return;
          const nowMs = performance.now();
          const prevMs = lastAutoReadAt.get(meta.id);
          if (prevMs !== undefined && nowMs - prevMs < 14000) return;
          lastAutoReadAt.set(meta.id, nowMs);
          if (readBarHideTimer) { clearTimeout(readBarHideTimer); readBarHideTimer = null; }
          readBarEl.innerHTML = `
            <span style="font-size:17px">🗣️</span>
            <div>
              <div id="w3d-rb-ar" class="ar-text" style="font-size:20px;font-weight:700;color:#211408;line-height:1.5" lang="ar" dir="rtl">${renderReadAlongHTML(fmtAr(meta.ar), meta.ar)}</div>
              <div style="font-size:11px;font-weight:700;color:#634f3a">${meta.de} · <span style="color:#9e5700">${meta.translit}</span></div>
            </div>
            <button id="btn-w3d-rb-close" type="button" class="ghost-btn" style="font-size:10px;padding:3px 7px;margin-left:auto">✕</button>
          `;
          readBarEl.classList.remove("hidden");
          const rbAr = readBarEl.querySelector("#w3d-rb-ar");
          readBarEl.querySelector("#btn-w3d-rb-close")?.addEventListener("click", () => {
            stopReadAlong();
            hide3DReadBar();
          });
          readAloudWithHighlight(rbAr, meta.ar, {
            onDone() {
              readBarHideTimer = setTimeout(hide3DReadBar, 1400);
            }
          });
        }

        function open3DPropCard(meta) {
          if (!meta) return;
          hide3DReadBar();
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
          const homeBtnHtml = meta.isHomeStation
            ? `<button id="btn-w3d-openhome" type="button" class="gold-btn" style="font-size:12px;padding:6px 12px">🏠 Oasenhaus einrichten</button>`
            : "";
          const mountBtnHtml = meta.mountType
            ? `<button id="btn-w3d-mount" type="button" class="gold-btn" style="font-size:12px;padding:6px 12px">${meta.mountType === "camel" ? "🐪 Aufsitzen & Reiten" : "🐎 Aufsitzen & Galoppieren"}</button>`
            : "";
          const questBtnHtml = meta.questId
            ? `<button id="btn-w3d-startq" type="button" class="gold-btn" style="font-size:12px;padding:6px 12px">${is3DQuestDone(meta.questId) ? "↻ 3D-Quest wiederholen" : "✦ 3D-Quest starten"}</button>`
            : "";
          const primaryAction = Boolean(meta.mountType || meta.questId || meta.isHomeStation);
          cardEl.innerHTML = `
            <div class="row-between" style="gap:8px">
              <div>
                <span id="w3d-card-ar" class="ar-text" style="font-size:24px;color:#f6d482;font-weight:700" lang="ar" dir="rtl">${renderReadAlongHTML(fmtAr(meta.ar), meta.ar)}</span>
                <span style="font-size:12px;color:#c9bfa9;margin-left:6px">${meta.translit}</span>
              </div>
              <button id="btn-w3d-card-close" type="button" class="ghost-btn" style="font-size:11px;padding:4px 9px">✕</button>
            </div>
            <div style="font-size:14px;font-weight:700;color:#fbf5e6;margin-top:2px">${meta.de}</div>
            <p style="margin:5px 0 8px;font-size:12px;color:#d6ccb5;line-height:1.4">${meta.lore}</p>
            <div class="row-wrap" style="gap:6px">
              ${homeBtnHtml}
              ${questBtnHtml}
              ${mountBtnHtml}
              <button id="btn-w3d-speak" type="button" class="${primaryAction ? "ghost-btn" : "gold-btn"}" style="font-size:12px;padding:6px 12px">🔊 Anhören</button>
              <button id="btn-w3d-inspect360" type="button" class="ghost-btn" style="font-size:12px;padding:6px 12px">🧊 360°-Inspektor</button>
            </div>
          `;
          cardEl.classList.remove("hidden");
          const cardArEl = cardEl.querySelector("#w3d-card-ar");
          const spkBtn = cardEl.querySelector("#btn-w3d-speak");
          bindReadAlongClicks(cardArEl);
          function readCardAr() {
            readAloudWithHighlight(cardArEl, meta.ar, {
              onStateChange(playing) { if (spkBtn) spkBtn.textContent = playing ? "⏹ Stopp" : "🔊 Anhören"; }
            });
          }
          cardEl.querySelector("#btn-w3d-card-close").addEventListener("click", () => { stopReadAlong(); cardEl.classList.add("hidden"); });
          spkBtn.addEventListener("click", () => { if (isReadAlongActive()) stopReadAlong(); else readCardAr(); });
          const hBtn = cardEl.querySelector("#btn-w3d-openhome");
          if (hBtn) hBtn.addEventListener("click", open3DFurnishCard);
          const qBtn = cardEl.querySelector("#btn-w3d-startq");
          if (qBtn) qBtn.addEventListener("click", () => start3DQuest(meta.questId));
          const mBtn = cardEl.querySelector("#btn-w3d-mount");
          if (mBtn) mBtn.addEventListener("click", () => toggleMount(meta.mountType));
          cardEl.querySelector("#btn-w3d-inspect360").addEventListener("click", () => {
            stopReadAlong();
            const match = HQ_MODELS_3D.find((m) => m.file === meta.file);
            open3DAtelierModal(match ? match.key : null);
          });
          if (state.autoRead) readCardAr();
        }

        promptBtn.addEventListener("click", () => { if (nearestMeta) open3DPropCard(nearestMeta); });

        // Arabischer 3D-Kompass & Mini-Radar
        function draw3DRadar(nowMs) {
          const ctx = radarCtx;
          const W = 96, R = 44, cx = 48, cy = 48;
          ctx.clearRect(0, 0, W, W);
          ctx.save();
          ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(16, 20, 32, 0.78)";
          ctx.fill();
          ctx.lineWidth = 2; ctx.strokeStyle = "rgba(229, 190, 109, 0.65)";
          ctx.stroke();
          ctx.clip();

          // Welt relativ zum Spieler, gedreht nach Blickrichtung
          ctx.translate(cx, cy);
          ctx.rotate(yaw);

          const scale = 0.85;
          // Oase (gruen), Oasenhaus (gold-braun) & Meer (tuerkis) auf dem Radar
          ctx.fillStyle = "rgba(75, 130, 65, 0.42)";
          ctx.beginPath();
          ctx.arc((-31.5 - playerPos.x) * scale, (5.5 - playerPos.z) * scale, 15.5 * scale, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "rgba(235, 192, 115, 0.75)";
          ctx.fillRect((-37.6 - playerPos.x) * scale, (13.7 - playerPos.z) * scale, 12.2 * scale, 9.8 * scale);

          ctx.fillStyle = "rgba(25, 150, 180, 0.45)";
          ctx.fillRect((33.0 - playerPos.x) * scale, (-50 - playerPos.z) * scale, 40, 110);

          // Offene Quest-Punkte (gold) & aktives Kompass-Relikt (pulsierend tuerkis)
          WORLD3D_QUESTS.forEach((q) => {
            if (is3DQuestDone(q.id)) return;
            const qx = (q.targetPos[0] - playerPos.x) * scale;
            const qz = (q.targetPos[2] - playerPos.z) * scale;
            ctx.fillStyle = "#ffd662";
            ctx.beginPath(); ctx.arc(qx, qz, 3.6, 0, Math.PI * 2); ctx.fill();
          });
          if (compassHuntActive) {
            const rx = (relicPos.x - playerPos.x) * scale;
            const rz = (relicPos.z - playerPos.z) * scale;
            const pulse = 4.2 + Math.sin(nowMs * 0.008) * 1.5;
            ctx.fillStyle = "#54f2e8";
            ctx.beginPath(); ctx.arc(rx, rz, pulse, 0, Math.PI * 2); ctx.fill();
          }

          // Arabische Himmelsrichtungen am Rand (ش = Nord, ج = Sued, ق = Ost, غ = West)
          ctx.fillStyle = "#f6d482";
          ctx.font = "bold 11px sans-serif";
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText("ش", 0, -R + 10);
          ctx.fillStyle = "rgba(246, 232, 200, 0.72)";
          ctx.fillText("ج", 0, R - 10);
          ctx.fillText("ق", R - 10, 0);
          ctx.fillText("غ", -R + 10, 0);
          ctx.restore();

          // Spieler-Pfeil in der Mitte (zeigt immer nach oben = Blickrichtung)
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.moveTo(cx, cy - 6);
          ctx.lineTo(cx - 4.5, cy + 4.5);
          ctx.lineTo(cx + 4.5, cy + 4.5);
          ctx.closePath();
          ctx.fill();
        }

        // Maus-/Touch-Umschauen + direktes Antippen von 3D-Modellen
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
          if (e.code === "Escape") {
            if (!cardEl.classList.contains("hidden")) {
              if (typeof stopReadAlong === "function") stopReadAlong();
              cardEl.classList.add("hidden");
              return;
            }
            if (readBarEl && !readBarEl.classList.contains("hidden")) {
              if (typeof stopReadAlong === "function") stopReadAlong();
              hide3DReadBar();
              return;
            }
            closeWalk3DWorld();
            return;
          }
          if (e.code === "KeyR") {
            if (activeMount) toggleMount(null);
            else if (nearestMeta && nearestMeta.mountType) toggleMount(nearestMeta.mountType);
            return;
          }
          if (e.code === "KeyE" && nearestMeta) { e.preventDefault(); open3DPropCard(nearestMeta); return; }
          wKeys.add(e.code);
        };
        const onKeyUp = (e) => wKeys.delete(e.code);
        const onBlur = () => { wKeys.clear(); lookDrag = false; };
        window.addEventListener("keydown", onKeyDown);
        window.addEventListener("keyup", onKeyUp);
        window.addEventListener("blur", onBlur);

        const onResize = () => {
          if (!world3d || !world3d.active) return;
          const asp = window.innerWidth / Math.max(1, window.innerHeight);
          camera.aspect = asp;
          camera.fov = asp < 0.85 ? 78 : 60;
          camera.updateProjectionMatrix();
          renderer.setSize(window.innerWidth, window.innerHeight);
        };
        window.addEventListener("resize", onResize);

        // Solide AABB-Wandkollisionen fuer Hofmauern & Oasenvilla (Durchgaenge bleiben frei!)
        const WALL_COLLIDERS = [
          [-15.5, -3.5, -13.5, -12.5], // Nordmauer West
          [3.5, 15.5, -13.5, -12.5],   // Nordmauer Ost
          [-16.5, -15.5, -13.0, -3.4], // Westmauer Nord
          [-16.5, -15.5, 3.4, 15.5],   // Westmauer Sued
          [15.5, 16.5, -13.0, -3.4],   // Ostmauer Nord
          [15.5, 16.5, 3.4, 15.5],     // Ostmauer Sued
          [-38.0, -37.2, 13.7, 23.6],  // Oasenvilla Westwand
          [-25.8, -25.0, 13.7, 23.6],  // Oasenvilla Ostwand
          [-38.0, -25.0, 22.9, 23.7]   // Oasenvilla Rueckwand
        ];

        function canStandAt(x, z) {
          if (Math.hypot(x, z) <= 2.65) return false;
          if (Math.hypot(x + 35.5, z - 0.2) <= 6.6) return false;
          if (gateOpenAmount < 0.7 && Math.abs(x) < 2.25 && playerPos.z > -12.4 && z <= -12.2) return false;
          const pad = 0.62;
          for (const [x0, x1, z0, z1] of WALL_COLLIDERS) {
            if (x > x0 - pad && x < x1 + pad && z > z0 - pad && z < z1 + pad) return false;
          }
          return true;
        }

        world3d = {
          active: true, layer, renderer, scene, camera, hemi, sun, lanternLights, stars, audio3d,
          skyCanvas, skyTex, sunOrbMat, cloudMat,
          rafId: 0, onResize, onKeyDown, onKeyUp, onBlur, teleportToZone, toggleMount, start3DQuest, open3DFurnishCard
        };
        syncWalk3DLighting();

        let lastT = performance.now();
        function step3D(now) {
          if (!world3d || !world3d.active) return;
          world3d.rafId = requestAnimationFrame(step3D);
          const dt = Math.min(0.05, (now - lastT) / 1000);
          lastT = now;

          // Ziehende Wolken + schwebender goldener Sonnenstaub
          for (const c of clouds) {
            c.group.position.x += c.speed * dt;
            if (c.group.position.x > 88) c.group.position.x = -88;
          }
          const mArr = dustGeo.attributes.position.array;
          for (let i = 0; i < DUST_COUNT; i++) {
            mArr[i * 3 + 1] += dt * 0.22;
            mArr[i * 3] += Math.sin(now * 0.0007 + dustPhases[i]) * dt * 0.14;
            if (mArr[i * 3 + 1] > 7.4) mArr[i * 3 + 1] = 0.8;
          }
          dustGeo.attributes.position.needsUpdate = true;

          if (dialog.open) wKeys.clear();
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
            const nx = Math.max(-42.5, Math.min(31.8, playerPos.x + dx));
            const maxZ = (nx < -25.8 && nx > -37.2) ? 22.0 : 13.8;
            const nz = Math.max(-44.0, Math.min(maxZ, playerPos.z + dz));
            if (canStandAt(nx, nz)) {
              playerPos.x = nx;
              playerPos.z = nz;
            } else {
              // Sanftes Entlanggleiten an Waenden (X und Z getrennt pruefen)
              if (canStandAt(nx, playerPos.z)) playerPos.x = nx;
              if (canStandAt(playerPos.x, nz)) playerPos.z = nz;
            }
            rideBob += dt * (activeMount ? 9.5 : 7.0);
            const stepPhase = Math.floor(rideBob / Math.PI);
            if (stepPhase !== lastStepPhase) {
              lastStepPhase = stepPhase;
              if (audio3d) audio3d.playStep(Boolean(activeMount));
            }
          }

          if (audio3d) audio3d.updateSpatial(playerPos.x, playerPos.z, dt);

          // Funkelnde 3D-Brunnen-Wassertropfen animieren
          const dArr = dropGeo.attributes.position.array;
          for (let i = 0; i < DROP_COUNT; i++) {
            const v = dropVel[i];
            v.life += dt * 0.92;
            if (v.life >= 1.0) v.life -= 1.0;
            const t = v.life;
            dArr[i * 3] = v.vx * t * 1.35;
            dArr[i * 3 + 1] = Math.max(0.72, 1.92 + v.vy * t - 3.9 * t * t);
            dArr[i * 3 + 2] = v.vz * t * 1.35;
          }
          dropGeo.attributes.position.needsUpdate = true;

          // Sanfte 3D-Tor-Oeffnungsanimation
          if (Math.abs(gateTargetOpen - gateOpenAmount) > 0.002) {
            gateOpenAmount += (gateTargetOpen - gateOpenAmount) * Math.min(1.0, dt * 3.2);
          }
          gateHingeL.rotation.y = -gateOpenAmount * (Math.PI * 0.56);
          gateHingeR.rotation.y = gateOpenAmount * (Math.PI * 0.56);

          // Kompass-Schatzsuche: Entfernung pruefen & Relikt einsammeln!
          if (compassHuntActive) {
            relicCrystal.rotation.y += dt * 1.8;
            relicCrystal.position.y = 1.65 + Math.sin(now * 0.004) * 0.25;
            const distRelic = Math.hypot(playerPos.x - relicPos.x, playerPos.z - relicPos.z);
            if (distRelic < 3.4) {
              compassHuntActive = false;
              relicGroup.visible = false;
              clueEl.classList.add("hidden");
              speakArabic("مُمْتَازٌ");
              complete3DQuest("w3d_q_compass");
            }
          }

          // Schwebende Quest-Ringe sanft drehen
          Object.values(questBeacons).forEach((ring, idx) => {
            if (!ring.visible) return;
            ring.rotation.y = now * 0.0018 + idx;
            ring.position.y = 4.2 + Math.sin(now * 0.003 + idx) * 0.22;
          });

          // Lebendige Dattelpalmen im Wuestenwind
          const breezeT = now * 0.0012;
          for (const p of palms) {
            p.root.rotation.z = Math.sin(breezeT + p.phase) * 0.026;
            p.root.rotation.x = Math.cos(breezeT * 0.78 + p.phase) * 0.018;
          }

          // Lebendige NPCs (sanftes Atmen + drehen sich zum Spieler)
          for (const npc of livingNpcs) {
            const breathe = 1.0 + Math.sin(now * 0.0024 + npc.pos.x) * 0.014;
            npc.root.scale.set(npc.baseScale, npc.baseScale * breathe, npc.baseScale);
            const dNpc = Math.hypot(playerPos.x - npc.pos.x, playerPos.z - npc.pos.z);
            if (dNpc < 8.5) {
              const targetRot = Math.atan2(playerPos.x - npc.pos.x, playerPos.z - npc.pos.z);
              let diff = targetRot - npc.root.rotation.y;
              while (diff > Math.PI) diff -= Math.PI * 2;
              while (diff < -Math.PI) diff += Math.PI * 2;
              npc.root.rotation.y += diff * Math.min(1.0, dt * 3.5);
            }
          }

          // Sanft atmende Reittiere im Stand
          Object.entries(mountRecords).forEach(([mKey, mRec]) => {
            if (activeMount === mKey) return;
            const br = 1.0 + Math.sin(now * 0.0022 + (mKey === "horse" ? 1.5 : 0)) * 0.012;
            mRec.root.scale.set(mRec.baseScale, mRec.baseScale * br, mRec.baseScale);
          });

          // Aktives Reittier gleitet mit + sanfte Villa-Terrassenhoehe
          const onVilla = playerPos.x < -25.4 && playerPos.x > -37.6 && playerPos.z > 13.7 && playerPos.z < 23.3;
          const onQuay = playerPos.x > 20.2 && playerPos.z > -16.5 && playerPos.z < 17.5;
          const floorLift = onQuay ? 0.44 : (onVilla ? 0.24 : 0.0);
          const baseEyeY = (activeMount === "camel" ? 2.95 : (activeMount === "horse" ? 2.65 : 1.72)) + floorLift;
          const bobOffset = isMoving ? Math.sin(rideBob) * (activeMount ? 0.09 : 0.035) : 0.0;
          if (activeMount && mountRecords[activeMount]) {
            const mRec = mountRecords[activeMount];
            const sinY = Math.sin(yaw), cosY = Math.cos(yaw);
            mRec.root.position.set(playerPos.x - sinY * 0.55, floorLift + Math.max(0, bobOffset * 0.5), playerPos.z - cosY * 0.55);
            mRec.root.rotation.y = yaw;
            mRec.pos.copy(mRec.root.position);
          }

          camera.position.set(playerPos.x, baseEyeY + bobOffset, playerPos.z);
          camera.rotation.order = "YXZ";
          camera.rotation.y = yaw;
          camera.rotation.x = pitch;

          // Falke + schaukelnde Dhau-Boote
          falconPivot.rotation.y += dt * 0.36;
          falconPivot.position.y = 7.2 + Math.sin(now * 0.002) * 0.4;
          if (sailCelebrateT > 0) sailCelebrateT = Math.max(0, sailCelebrateT - dt);
          const tSec = now * 0.0014;
          const boost = sailCelebrateT > 0 ? 2.4 : 1.0;
          for (const b of boats) {
            b.root.position.y = b.baseY + Math.sin(tSec * boost + b.phase) * 0.12 * boost;
            b.root.rotation.z = Math.sin(tSec * 0.8 * boost + b.phase) * 0.035 * boost;
          }

          const curZone = detectWalk3DZone(playerPos.x, playerPos.z);
          if (curZone.id !== activeZoneId) {
            activeZoneId = curZone.id;
            zonePill.innerHTML = `${curZone.de} · <span class="ar-text" lang="ar" dir="rtl">${curZone.ar}</span>`;
            zBtns.forEach((b) => b.classList.toggle("active", b.dataset.zid === activeZoneId));
          }

          let best = null, bestD = 4.8;
          for (const it of interactables) {
            if (activeMount && it.meta.mountType === activeMount) continue;
            const d = Math.hypot(it.pos.x - playerPos.x, it.pos.z - playerPos.z);
            if (d < bestD) { bestD = d; best = it.meta; }
          }
          const prevNearest = nearestMeta;
          nearestMeta = best;
          if (best && cardEl.classList.contains("hidden")) {
            promptBtn.textContent = best.isHomeStation
              ? `[E] 🏠 ${best.ar} · ${best.de}`
              : (best.questId
                ? `[E] ✦ ${best.ar} · ${best.de}`
                : (best.mountType ? `[E/R] ${best.ar} · ${best.de}` : `[E] ${best.ar} · ${best.de}`));
            promptWrap.classList.remove("hidden");
            if (!prevNearest || prevNearest.id !== best.id) {
              triggerProximityAutoRead(best);
            }
          } else {
            promptWrap.classList.add("hidden");
          }

          draw3DRadar(now);
          renderer.render(scene, camera);
        }
        world3d.rafId = requestAnimationFrame(step3D);
      }).catch((err) => {
        loadingEl.textContent = String(err && err.message ? err.message : "3D-Open-World konnte nicht geladen werden.");
      });
    }
