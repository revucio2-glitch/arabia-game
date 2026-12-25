// ARABIA v1.8.0 – Regions, Scenes & Data Bootstrap
    const DATA = __ARABIA_BUNDLE_JSON__;
    const SCENE_URLS = __ARABIA_SCENES_JSON__;
    const AUDIO_CLIPS = __ARABIA_AUDIO_JSON__;
    const SCENE_IMAGES = {};
    function getSceneImage(rid) {
      if (!SCENE_IMAGES[rid] && SCENE_URLS[rid]) {
        const img = new Image();
        img.decoding = "async";
        img.src = SCENE_URLS[rid];
        SCENE_IMAGES[rid] = img;
      }
      return SCENE_IMAGES[rid];
    }
    getSceneImage("stadt");

    const REGIONS = {
      stadt: {
        id: "stadt", cefr: "A0–A1", group: "A0-A2", name_de: "Stadt der Buchstaben", name_ar: "مَدِينَةُ الحُرُوفِ",
        desc: "Entdecke goldene Buchstaben ueber der Stele, sprich mit Meister Karim und oeffne das Tor بَاب.",
        defaultPan: 0.25,
        npcs: ["dlg_karim_intro", "dlg_layla_stand", "dlg_nadia_calligraphy", "dlg_salma_exam"],
        letterIds: ["alif", "ba", "ta", "dal", "ra", "sin"],
        gate: { id: "gate_bab", word: "باب", vow: "بَاب", de: "Tor", tiles: ["ب", "ا", "ب", "ت", "د", "س"] },
        hotspots: [
          { id: "hs_stadt_fanus", nx: 0.228, ny: 0.25, vocabId: "voc_v12_fanus", ar: "فَانُوسٌ", de: "Laterne" },
          { id: "hs_stadt_jarra", nx: 0.16, ny: 0.78, vocabId: "voc_v15_jarra", ar: "جَرَّةٌ", de: "Tonkrug" },
          { id: "hs_stadt_tawabil", nx: 0.74, ny: 0.62, vocabId: "voc_v15_tawabil", ar: "تَوَابِلُ", de: "Gewuerze" }
        ],
        anchors: {
          letters: [[0.322, 0.585], [0.48, 0.62], [0.18, 0.58], [0.64, 0.64], [0.42, 0.53], [0.27, 0.68]],
          npcs: [[0.86, 0.41], [0.24, 0.44], [0.58, 0.44], [0.10, 0.46]],
          gate: [0.365, 0.41],
          lanterns: [[0.238, 0.22], [0.742, 0.24], [0.51, 0.34]]
        }
      },
      basar: {
        id: "basar", cefr: "A1–A2", group: "A0-A2", name_de: "Der grosse Basar", name_ar: "السُّوقُ الكَبِيرُ",
        desc: "Gewuerze, Farben, Zahlen & In-Scene Basar-Feilschen (المُسَاوَمَةُ).",
        defaultPan: 0.50,
        npcs: ["dlg_yusuf_bazaar", "dlg_hakim_bargain"],
        letterIds: ["jim", "ha_sharp", "kha", "shin", "sad", "dad"],
        special: ["bargain"],
        gate: { id: "gate_kitab", word: "كتاب", vow: "كِتَاب", de: "Buch", tiles: ["ك", "ت", "ا", "ب", "م", "ر"] },
        hotspots: [
          { id: "hs_basar_zaafaran", nx: 0.11, ny: 0.74, vocabId: "voc_v12_zaafaran", ar: "زَعْفَرَانٌ", de: "Safran" },
          { id: "hs_basar_ibtiq", nx: 0.22, ny: 0.85, vocabId: "voc_v15_ibtiq", ar: "إِبْرِيقٌ", de: "Kupferkanne" },
          { id: "hs_basar_harir", nx: 0.88, ny: 0.75, vocabId: "voc_v12_harir", ar: "حَرِيرٌ", de: "Seide" }
        ],
        anchors: {
          letters: [[0.23, 0.62], [0.77, 0.63], [0.35, 0.72], [0.66, 0.72], [0.46, 0.65], [0.55, 0.65]],
          npcs: [[0.38, 0.50], [0.61, 0.50]],
          special: { sp_bargain: [0.16, 0.67] },
          gate: [0.50, 0.41],
          lanterns: [[0.405, 0.26], [0.59, 0.21], [0.43, 0.40], [0.59, 0.40], [0.82, 0.39]]
        }
      },
      karawanserei: {
        id: "karawanserei", cefr: "A1–A2", group: "A0-A2", name_de: "Die Karawanserei", name_ar: "خَانُ القَافِلَةِ",
        desc: "Seidenstrassen-Hof mit Frachtliste (قَائِمَةُ القَافِلَةِ), Gastwirt Bilal & 5-Zug-Story bei Harith.",
        defaultPan: 0.50,
        npcs: ["dlg_bilal_caravanserai", "dlg_story_karawanserei_arc"],
        letterIds: [],
        special: ["cargo"],
        gate: { id: "gate_safar", word: "سفر", vow: "سَفَر", de: "Reise", tiles: ["س", "ف", "ر", "خ", "ا", "ن"] },
        hotspots: [
          { id: "hs_kar_qafila", nx: 0.21, ny: 0.67, vocabId: "voc_v16_qafila", ar: "قَافِلَةٌ", de: "Karawane" },
          { id: "hs_kar_khan", nx: 0.50, ny: 0.68, vocabId: "voc_v16_khan", ar: "خَانٌ", de: "Karawanserei" },
          { id: "hs_kar_haqiba", nx: 0.14, ny: 0.87, vocabId: "voc_v16_haqiba", ar: "حَقِيبَةٌ", de: "Reisetasche" }
        ],
        anchors: {
          letters: [],
          npcs: [[0.79, 0.50], [0.64, 0.56]],
          special: { sp_cargo: [0.34, 0.72] },
          gate: [0.495, 0.42],
          lanterns: [[0.11, 0.41], [0.23, 0.46], [0.89, 0.42], [0.77, 0.46]]
        }
      },
      apotheke: {
        id: "apotheke", cefr: "A2", group: "A0-A2", name_de: "Die Gewuerz-Apotheke", name_ar: "دُكَّانُ العَطَّارِ",
        desc: "Leuchtende Glasflakons, Kupfermoerser, Rezept-Waage (المِيزَانُ) & Kraeuterkundige Zainab.",
        defaultPan: 0.50,
        npcs: ["dlg_zainab_apothecary"],
        letterIds: [],
        special: ["apothecary"],
        gate: { id: "gate_dawa", word: "دواء", vow: "دَوَاء", de: "Medizin", tiles: ["د", "و", "ا", "ء", "ع", "ط"] },
        hotspots: [
          { id: "hs_apo_mizan", nx: 0.15, ny: 0.68, vocabId: "voc_v15_mizan", ar: "مِيزَانٌ", de: "Waage" },
          { id: "hs_apo_hawan", nx: 0.25, ny: 0.72, vocabId: "voc_v16_hawan", ar: "هَاوُنٌ", de: "Moerser" },
          { id: "hs_apo_qarura", nx: 0.11, ny: 0.44, vocabId: "voc_v16_qarura", ar: "قَارُورَةٌ", de: "Glasflakon" }
        ],
        anchors: {
          letters: [],
          npcs: [[0.80, 0.46]],
          special: { sp_apothecary: [0.34, 0.64] },
          gate: [0.57, 0.43],
          lanterns: [[0.39, 0.30], [0.49, 0.40], [0.67, 0.40], [0.73, 0.27]]
        }
      },
      oase: {
        id: "oase", cefr: "A2", group: "A0-A2", name_de: "Oasental", name_ar: "وَاحَةُ البَيْتِ",
        desc: "Arabische Kueche (6 Rezepte), dein eigenes Oasenhaus, Baumeister Tariq & Reiten.",
        defaultPan: 0.46,
        npcs: ["dlg_amina_kitchen", "dlg_zayd_stables", "dlg_tariq_house"],
        letterIds: ["ta_emph", "za_emph", "ayn", "ghayn", "fa", "qaf"],
        special: ["cooking", "house", "mount_horse", "mount_camel"],
        hotspots: [
          { id: "hs_oase_nakhla", nx: 0.48, ny: 0.24, vocabId: "voc_v15_nakhla", ar: "نَخْلَةٌ", de: "Dattelpalme" },
          { id: "hs_oase_zill", nx: 0.66, ny: 0.72, vocabId: "voc_v15_zill", ar: "ظِلٌّ", de: "Schatten" },
          { id: "hs_oase_qahwa", nx: 0.35, ny: 0.76, vocabId: "voc_v12_qahwa", ar: "قَهْوَةٌ", de: "Kaffee" }
        ],
        anchors: {
          letters: [[0.53, 0.56], [0.63, 0.61], [0.43, 0.58], [0.36, 0.52], [0.71, 0.54], [0.56, 0.69]],
          npcs: [[0.46, 0.48], [0.27, 0.42], [0.74, 0.44]],
          special: { sp_cooking: [0.29, 0.72], sp_house: [0.86, 0.47], sp_horse: [0.11, 0.47], sp_camel: [0.21, 0.52] },
          lanterns: [[0.70, 0.63], [0.80, 0.65], [0.82, 0.46]]
        }
      },
      garten: {
        id: "garten", cefr: "A2", group: "A0-A2", name_de: "Garten der Granataepfel", name_ar: "حَدِيقَةُ الرُّمَّانِ",
        desc: "Tuerkise Wasserrinne, Granatapfel-Ernte (Singular/Plural) & Gaertnerin Yasmin.",
        defaultPan: 0.50,
        npcs: ["dlg_yasmin_garden"],
        letterIds: [],
        special: ["harvest"],
        gate: { id: "gate_shajar", word: "شجر", vow: "شَجَر", de: "Baeume", tiles: ["ش", "ج", "ر", "ز", "ه", "ن"] },
        hotspots: [
          { id: "hs_gar_rumman", nx: 0.24, ny: 0.14, vocabId: "voc_v12_rumman", ar: "رُمَّانٌ", de: "Granatapfel" },
          { id: "hs_gar_yasamin", nx: 0.85, ny: 0.70, vocabId: "voc_v16_yasamin", ar: "يَاسَمِينٌ", de: "Jasmin" },
          { id: "hs_gar_qanat", nx: 0.49, ny: 0.78, vocabId: "voc_v16_qanat", ar: "قَنَاةٌ", de: "Wasserkanal" }
        ],
        anchors: {
          letters: [],
          npcs: [[0.75, 0.43]],
          special: { sp_harvest: [0.31, 0.68] },
          gate: [0.495, 0.41],
          lanterns: [[0.05, 0.39], [0.435, 0.39], [0.50, 0.38], [0.56, 0.39]]
        }
      },
      hafen: {
        id: "hafen", cefr: "A2–B1", group: "B1-B2", name_de: "Hafen der Seefahrer", name_ar: "مِينَاءُ البَحَّارَةِ",
        desc: "Segelschiffe, Leuchtturm, Kapitaen Tariq & interaktive Kompass-Navigation (المِلَاحَةُ).",
        defaultPan: 0.45,
        npcs: ["dlg_tariq_harbor", "dlg_salma_navigation"],
        letterIds: [],
        special: ["compass"],
        gate: { id: "gate_bahr", word: "بحر", vow: "بَحْر", de: "Meer", tiles: ["ب", "ح", "ر", "ش", "م", "ن"] },
        hotspots: [
          { id: "hs_hafen_manara", nx: 0.63, ny: 0.19, vocabId: "voc_v12_manara", ar: "مَنَارَةٌ", de: "Leuchtturm" },
          { id: "hs_hafen_shira", nx: 0.46, ny: 0.48, vocabId: "voc_v15_shira", ar: "شِرَاعٌ", de: "Segel" },
          { id: "hs_hafen_sunduq", nx: 0.08, ny: 0.73, vocabId: "voc_v15_sunduq", ar: "صُنْدُوقٌ", de: "Frachtkiste" }
        ],
        anchors: {
          letters: [],
          npcs: [[0.85, 0.44], [0.66, 0.50]],
          special: { sp_compass: [0.29, 0.62] },
          gate: [0.90, 0.30],
          lanterns: [[0.72, 0.265], [0.75, 0.32], [0.60, 0.21], [0.655, 0.21]]
        }
      },
      bergdorf: {
        id: "bergdorf", cefr: "A2–B1", group: "A0-A2", name_de: "Bergdorf der Wolken", name_ar: "قَرْيَةُ الجَبَلِ",
        desc: "Steindorf ueber den Wolken mit Wetter-Chronik (طَقْسُ الجَبَلِ), Omar & 5-Zug-Story bei Amira.",
        defaultPan: 0.50,
        npcs: ["dlg_omar_mountain", "dlg_story_bergdorf_arc"],
        letterIds: [],
        special: ["weather"],
        gate: { id: "gate_jabal", word: "جبل", vow: "جَبَل", de: "Berg", tiles: ["ج", "ب", "ل", "ق", "م", "ة"] },
        hotspots: [
          { id: "hs_berg_dabab", nx: 0.64, ny: 0.46, vocabId: "voc_v16_dabab", ar: "ضَبَابٌ", de: "Nebel" },
          { id: "hs_berg_qarya", nx: 0.14, ny: 0.32, vocabId: "voc_v16_qarya", ar: "قَرْيَةٌ", de: "Bergdorf" },
          { id: "hs_berg_hajar", nx: 0.44, ny: 0.71, vocabId: "voc_v16_hajar", ar: "حَجَرٌ", de: "Naturstein" }
        ],
        anchors: {
          letters: [],
          npcs: [[0.76, 0.41], [0.62, 0.60]],
          special: { sp_weather: [0.27, 0.62] },
          gate: [0.43, 0.39],
          lanterns: [[0.77, 0.32], [0.32, 0.44], [0.055, 0.65]]
        }
      },
      insel: {
        id: "insel", cefr: "B1", group: "B1-B2", name_de: "Die Perlen-Insel", name_ar: "جَزِيرَةُ اللُّؤْلُؤِ",
        desc: "Tuerkise Korallenlagune, Perlentauchen-Minispiel (الغَوْصُ) & Taucher Rashid.",
        defaultPan: 0.50,
        npcs: ["dlg_rashid_island"],
        letterIds: [],
        special: ["pearls"],
        gate: { id: "gate_shams", word: "شمس", vow: "شَمْس", de: "Sonne", tiles: ["ش", "م", "س", "ب", "ح", "ر"] },
        hotspots: [
          { id: "hs_ins_qarib", nx: 0.22, ny: 0.75, vocabId: "voc_v16_qarib", ar: "قَارِبٌ", de: "Holzboot" },
          { id: "hs_ins_mahar", nx: 0.38, ny: 0.82, vocabId: "voc_v16_mahar", ar: "مَحَارٌ", de: "Muscheln" },
          { id: "hs_ins_marjan", nx: 0.49, ny: 0.56, vocabId: "voc_v15_marjan", ar: "مَرْجَانٌ", de: "Korallen" }
        ],
        anchors: {
          letters: [],
          npcs: [[0.75, 0.39]],
          special: { sp_pearls: [0.34, 0.65] },
          gate: [0.57, 0.32],
          lanterns: [[0.11, 0.43], [0.25, 0.45]]
        }
      },
      salzsee: {
        id: "salzsee", cefr: "B1", group: "B1-B2", name_de: "Der Spiegel-Salzsee", name_ar: "بُحَيْرَةُ المِلْحِ",
        desc: "Abendrot-Spiegelung, Spiegel-Gegensaetze (مِرْآةُ الأَضْدَادِ), Layth & 5-Zug-Story bei Khalid.",
        defaultPan: 0.50,
        npcs: ["dlg_layth_saltlake", "dlg_story_salzsee_arc"],
        letterIds: [],
        special: ["antonyms"],
        gate: { id: "gate_milh", word: "ملح", vow: "مِلْح", de: "Salz", tiles: ["م", "ل", "ح", "ب", "ص", "ر"] },
        hotspots: [
          { id: "hs_salz_khayma", nx: 0.16, ny: 0.56, vocabId: "voc_v16_khayma", ar: "خَيْمَةٌ", de: "Nomadenzelt" },
          { id: "hs_salz_milh", nx: 0.44, ny: 0.73, vocabId: "voc_v16_milh", ar: "مِلْحٌ", de: "Salz" },
          { id: "hs_salz_mirat", nx: 0.65, ny: 0.50, vocabId: "voc_v16_mirat", ar: "مِرْآةٌ", de: "Spiegel" }
        ],
        anchors: {
          letters: [],
          npcs: [[0.75, 0.35], [0.85, 0.56]],
          special: { sp_antonyms: [0.32, 0.64] },
          gate: [0.535, 0.35],
          lanterns: [[0.04, 0.41], [0.115, 0.40], [0.16, 0.40], [0.195, 0.42], [0.305, 0.42]]
        }
      },
      wueste: {
        id: "wueste", cefr: "B1", group: "B1-B2", name_de: "Wueste der Geheimnisse", name_ar: "صَحْرَاءُ الأَسْرَارِ",
        desc: "Himmelsrichtungen am Brunnen, Karawanenschatz & Wortwurzeln.",
        defaultPan: 0.50,
        npcs: ["dlg_mariam_desert", "dlg_hassan_ruins"],
        letterIds: ["kaf", "lam", "mim", "nun", "waw", "ya"],
        special: ["chest_desert_north"],
        gate: { id: "gate_waha", word: "واحة", vow: "وَاحَة", de: "Oase", tiles: ["و", "ا", "ح", "ة", "س", "ر"] },
        hotspots: [
          { id: "hs_wueste_kathib", nx: 0.14, ny: 0.44, vocabId: "voc_v15_kathib", ar: "كَثِيبٌ", de: "Sandduene" },
          { id: "hs_wueste_sahr", nx: 0.88, ny: 0.52, vocabId: "voc_v15_sahr", ar: "صَخْرَةٌ", de: "Felsen" },
          { id: "hs_wueste_ufuq", nx: 0.49, ny: 0.18, vocabId: "voc_v15_ufuq", ar: "أُفُقٌ", de: "Horizont" }
        ],
        anchors: {
          letters: [[0.42, 0.68], [0.57, 0.68], [0.20, 0.64], [0.67, 0.58], [0.36, 0.52], [0.61, 0.50]],
          npcs: [[0.29, 0.48], [0.76, 0.37]],
          special: { sp_chest: [0.82, 0.72] },
          gate: [0.49, 0.30],
          lanterns: [[0.44, 0.39], [0.54, 0.39]]
        }
      },
      schmiede: {
        id: "schmiede", cefr: "B1–B2", group: "B1-B2", name_de: "Die Kupferschmiede", name_ar: "وَرْشَةُ النُّحَاسِ",
        desc: "Gluehende Esse, Kalligrafie-Gravur (النَّقْشُ) & Meisterschmied Dawud.",
        defaultPan: 0.50,
        npcs: ["dlg_dawud_smithy"],
        letterIds: [],
        special: ["engraving"],
        gate: { id: "gate_nur", word: "نور", vow: "نُور", de: "Licht", tiles: ["ن", "و", "ر", "ف", "ح", "س"] },
        hotspots: [
          { id: "hs_sch_nar", nx: 0.16, ny: 0.62, vocabId: "voc_v16_nar", ar: "نَارٌ", de: "Glut / Feuer" },
          { id: "hs_sch_siniyya", nx: 0.84, ny: 0.18, vocabId: "voc_v16_siniyya", ar: "صِينِيَّةٌ", de: "Kupfertablett" },
          { id: "hs_sch_mitraqa", nx: 0.72, ny: 0.74, vocabId: "voc_v16_mitraqa", ar: "مِطْرَقَةٌ", de: "Hammer" }
        ],
        anchors: {
          letters: [],
          npcs: [[0.78, 0.41]],
          special: { sp_engraving: [0.33, 0.66] },
          gate: [0.48, 0.46],
          lanterns: [[0.34, 0.16], [0.42, 0.11], [0.53, 0.16], [0.46, 0.31], [0.505, 0.27]]
        }
      },
      palast: {
        id: "palast", cefr: "B2", group: "B1-B2", name_de: "Palast des Wissens", name_ar: "قَصْرُ المَعْرِفَةِ",
        desc: "Grosse Bibliothek (10 Manuskripte mit Harakat-Leselupe) & Marmor-Innenhof.",
        defaultPan: 0.48,
        npcs: ["dlg_farida_library", "dlg_samira_observatory"],
        letterIds: ["tha", "dhal", "zay", "ha_soft"],
        special: ["library"],
        gate: { id: "gate_marifa", word: "معرفة", vow: "مَعْرِفَة", de: "Erkenntnis", tiles: ["م", "ع", "ر", "ف", "ة", "ك", "س"] },
        hotspots: [
          { id: "hs_palast_qubba", nx: 0.43, ny: 0.16, vocabId: "voc_v12_qubba", ar: "قُبَّةٌ", de: "Kuppel" },
          { id: "hs_palast_rukham", nx: 0.16, ny: 0.76, vocabId: "voc_v15_rukham", ar: "رُخَامٌ", de: "Marmor" },
          { id: "hs_palast_nafura", nx: 0.49, ny: 0.77, vocabId: "voc_v12_nafura", ar: "نَافُورَةٌ", de: "Wasserkanal" }
        ],
        anchors: {
          letters: [[0.24, 0.68], [0.76, 0.68], [0.35, 0.64], [0.61, 0.64]],
          npcs: [[0.52, 0.56], [0.68, 0.56]],
          special: { sp_library: [0.43, 0.49] },
          gate: [0.43, 0.33],
          lanterns: [[0.07, 0.30], [0.15, 0.40], [0.30, 0.50], [0.76, 0.53], [0.91, 0.46]]
        }
      },
      universitaet: {
        id: "universitaet", cefr: "B2", group: "B1-B2", name_de: "Die Alte Universitaet", name_ar: "جَامِعَةُ القَرَوِيِّينَ",
        desc: "Zellige-Mosaik, Schriftrollen-Debatte (مُنَاظَرَةٌ), Fatima & 5-Zug-Disputation bei Sulaiman.",
        defaultPan: 0.52,
        npcs: ["dlg_fatima_university", "dlg_story_universitaet_arc"],
        letterIds: [],
        special: ["debate"],
        gate: { id: "gate_ilm", word: "علم", vow: "عِلْم", de: "Wissen", tiles: ["ع", "ل", "م", "ج", "ا", "ق"] },
        hotspots: [
          { id: "hs_uni_bahth", nx: 0.16, ny: 0.67, vocabId: "voc_v16_bahth", ar: "بَحْثٌ", de: "Forschung" },
          { id: "hs_uni_jamia", nx: 0.56, ny: 0.68, vocabId: "voc_v16_jamia", ar: "جَامِعَةٌ", de: "Universitaet" },
          { id: "hs_uni_mosaik", nx: 0.89, ny: 0.26, vocabId: "voc_v16_fasaifisa", ar: "فُسَيْفِسَاءُ", de: "Mosaik" }
        ],
        anchors: {
          letters: [],
          npcs: [[0.89, 0.47], [0.73, 0.55]],
          special: { sp_debate: [0.34, 0.62] },
          gate: [0.575, 0.42],
          lanterns: [[0.135, 0.32], [0.27, 0.39], [0.35, 0.42], [0.81, 0.41], [0.915, 0.41]]
        }
      },
      observatorium: {
        id: "observatorium", cefr: "B2–C1", group: "C1", name_de: "Sternen-Observatorium", name_ar: "مَرْصَدُ النُّجُومِ",
        desc: "Messing-Astrolabium, Mondsichel, Sternenmeister Jabir & wissenschaftliches Arabisch.",
        defaultPan: 0.46,
        twilightScene: true,
        npcs: ["dlg_jabir_astrolabe", "dlg_layla_stars"],
        letterIds: [],
        special: ["astrolabe"],
        gate: { id: "gate_najm", word: "نجم", vow: "نَجْم", de: "Stern", tiles: ["ن", "ج", "م", "ق", "ف", "ل"] },
        hotspots: [
          { id: "hs_obs_hilal", nx: 0.525, ny: 0.17, vocabId: "voc_v12_hilal", ar: "هِلَالٌ", de: "Mondsichel" },
          { id: "hs_obs_asturlab", nx: 0.415, ny: 0.58, vocabId: "voc_v15_asturlab", ar: "أَسْطُرْلَابٌ", de: "Astrolabium" },
          { id: "hs_obs_majarra", nx: 0.28, ny: 0.15, vocabId: "voc_v15_majarra", ar: "مَجَرَّةٌ", de: "Milchstrasse" }
        ],
        anchors: {
          letters: [],
          npcs: [[0.85, 0.43], [0.72, 0.60]],
          special: { sp_astrolabe: [0.295, 0.50] },
          gate: [0.47, 0.35],
          lanterns: [[0.715, 0.36], [0.82, 0.345], [0.86, 0.25]]
        }
      },
      schlucht: {
        id: "schlucht", cefr: "B2–C1", group: "C1", name_de: "Die Rote Felsschlucht", name_ar: "وَادِي الصُّخُورِ الحَمْرَاءِ",
        desc: "Rote Felsfassade, Echo-Hoerspiel (صَدَى الوَادِي) & Archaeologe Khalid.",
        defaultPan: 0.55,
        npcs: ["dlg_khalid_canyon"],
        letterIds: [],
        special: ["echo"],
        gate: { id: "gate_tarikh", word: "تاريخ", vow: "تَارِيخ", de: "Geschichte", tiles: ["ت", "ا", "ر", "ي", "خ", "ن"] },
        hotspots: [
          { id: "hs_schl_wajiha", nx: 0.63, ny: 0.28, vocabId: "voc_v16_wajiha", ar: "وَاجِهَةٌ", de: "Felsfassade" },
          { id: "hs_schl_naqsh", nx: 0.24, ny: 0.73, vocabId: "voc_v16_naqsh", ar: "نَقْشٌ", de: "Inschrift" },
          { id: "hs_schl_tarikh", nx: 0.17, ny: 0.60, vocabId: "voc_v16_tarikh", ar: "تَارِيخٌ", de: "Geschichte" }
        ],
        anchors: {
          letters: [],
          npcs: [[0.77, 0.51]],
          special: { sp_echo: [0.42, 0.66] },
          gate: [0.635, 0.45],
          lanterns: [[0.135, 0.43], [0.31, 0.50]]
        }
      },
      zitadelle: {
        id: "zitadelle", cefr: "C1", group: "C1", name_de: "Koenigreich der Meister", name_ar: "مَمْلَكَةُ الأَسَاتِذَةِ",
        desc: "Diplomatie im Rat, Archiv & finale C1-Meisterpruefung bei Al-Hakima.",
        defaultPan: 0.46,
        npcs: ["dlg_ibrahim_council", "dlg_mansur_archive", "dlg_hakima_final_exam"],
        letterIds: [],
        special: ["library_c1"],
        hotspots: [
          { id: "hs_zit_amud", nx: 0.18, ny: 0.58, vocabId: "voc_v15_amud", ar: "عَمُودٌ", de: "Saeule" },
          { id: "hs_zit_zukhruf", nx: 0.80, ny: 0.48, vocabId: "voc_v15_zukhruf", ar: "زُخْرُفٌ", de: "Ornament" },
          { id: "hs_zit_turath", nx: 0.49, ny: 0.72, vocabId: "voc_v15_turath", ar: "تُرَاثٌ", de: "Kulturerbe" }
        ],
        anchors: {
          letters: [],
          npcs: [[0.30, 0.54], [0.63, 0.55], [0.47, 0.46]],
          special: { sp_library_c1: [0.60, 0.25] },
          lanterns: [[0.15, 0.14], [0.11, 0.36], [0.16, 0.37], [0.85, 0.17]]
        }
      },
      himmelsbruecke: {
        id: "himmelsbruecke", cefr: "C1", group: "C1", name_de: "Himmelsbruecke der Weisen", name_ar: "جِسْرُ السَّحَابِ",
        desc: "Steinbruecke ueber Wolken, Satzbau-Bruecke (جِسْرُ الجُمْلَةِ), Sulayman & C1-Finale bei al-Ulya.",
        defaultPan: 0.50,
        npcs: ["dlg_sulayman_skybridge", "dlg_story_himmelsbruecke_arc"],
        letterIds: [],
        special: ["sentence_bridge"],
        gate: { id: "gate_salam", word: "سلام", vow: "سَلَام", de: "Frieden", tiles: ["س", "ل", "ا", "م", "ح", "ك"] },
        hotspots: [
          { id: "hs_him_sahab", nx: 0.18, ny: 0.62, vocabId: "voc_v16_sahab", ar: "سَحَابٌ", de: "Wolkenmeer" },
          { id: "hs_him_raya", nx: 0.35, ny: 0.41, vocabId: "voc_v16_raya", ar: "رَايَةٌ", de: "Banner" },
          { id: "hs_him_hikma", nx: 0.50, ny: 0.80, vocabId: "voc_v16_hikma", ar: "حِكْمَةٌ", de: "Weisheit" }
        ],
        anchors: {
          letters: [],
          npcs: [[0.63, 0.49], [0.79, 0.56]],
          special: { sp_sentence_bridge: [0.31, 0.66] },
          gate: [0.50, 0.40],
          lanterns: [[0.095, 0.29], [0.905, 0.29], [0.41, 0.46], [0.59, 0.46]]
        }
      }
    };

    const DAY_PHASES = [
      { id: "morning", de: "Morgen", night: false, tint: "rgba(255, 224, 155, 0.06)", sunbeams: true, lanternGlow: 0.22 },
      { id: "noon", de: "Mittag", night: false, tint: "rgba(255, 250, 232, 0.03)", sunbeams: false, lanternGlow: 0.08 },
      { id: "golden", de: "Goldene Stunde", night: false, tint: "rgba(218, 96, 30, 0.26)", sunbeams: true, lanternGlow: 0.72 },
      { id: "night", de: "Sternennacht", night: true, tint: "rgba(8, 16, 46, 0.62)", sunbeams: false, lanternGlow: 1.0 }
    ];

    const SENTENCE_PUZZLES = (DATA.sentences && DATA.sentences.length ? DATA.sentences : [
      { id: "sent_a1_1", cefr: "A1", structure_de: "Nominalsatz", german: "Das Buch ist neu.", tokens_ar: ["الكِتَابُ", "جَدِيدٌ"], grammar_tip_de: "Arabischer Nominalsatz ohne 'ist'." }
    ]).map((s, idx) => {
      const exp = s.tokens_ar || [];
      const tiles = exp.slice();
      // Deterministisches Mischen, sodass Zielreihenfolge nie trivial gleich ist
      if (tiles.length >= 2) {
        const rot = (idx % (tiles.length - 1)) + 1;
        for (let r = 0; r < rot; r++) tiles.push(tiles.shift());
        if (tiles.join(" ") === exp.join(" ")) tiles.reverse();
      }
      return {
        id: s.id,
        cefr: s.cefr,
        region_id: s.region_id || "",
        structure_de: s.structure_de || "Arabischer Satzbau",
        de: s.german,
        expected: exp,
        tiles,
        tip_de: s.grammar_tip_de || ""
      };
    });


