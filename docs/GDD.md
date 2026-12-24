# Game Design Document (GDD): ARABIA – Die verlorene Sprache

> [!NOTE]
> **Projektstatus:** Vollversions-Konzept & Master-GDD  
> **Sprachrichtung:** Deutsch → Modernes Hocharabisch (الفصحى / MSA)  
> **Zielplattformen:** PC (Windows / Linux) & Android  
> **Betriebsmodus:** 100 % Offline, lokale Speicherung, kein Konto, keine Werbung, keine Bezahlschranken

---

## 1. Executive Summary & Kernentscheidungen

**ARABIA – Die verlorene Sprache** ist ein vollständiges **3D Open-World-Abenteuerspiel**, das systematischen Arabisch-Spracherwerb (CEFR **A0 bis C1**) nahtlos in eine frei erkundbare, realistisch gestaltete Spielwelt integriert. Statt isolierter Vokabeltests nutzt das Spiel Sprache als zentrales Spielwerkzeug: Wer Buchstaben, Wörter, Grammatik und Gespräche meistert, erschließt Orte, Rätsel, Handel, Geschichten und Fähigkeiten in der Welt.

### Verbindliche Design-Entscheidungen

| Entscheidung | Festlegung | Auswirkung auf Design & Technik |
| :--- | :--- | :--- |
| **3D-Grafikstil** | **Realistisch** | PBR-Materialien, authentische Architektur, natürliche Wüsten-/Oasen-/Stadt-Beleuchtung, realistische Proportionen – konsequent skalierbar über LODs und Qualitätsprofile für PC und Android. |
| **Zielgruppe** | **Kinder & Erwachsene** | Zwei umschaltbare Komfort-/Tiefe-Profile (Kindermodus & Erwachsenenmodus), gewaltfreies Abenteuer, klare visuelle Führung, tiefgehende Grammatik- und Kulturinhalte optional aufklappbar. |
| **Plattformen** | **PC & Android** | Einheitliche **Godot 4**-Codebasis mit getrennten Render-Profilen (Forward+ auf PC, Mobile-Renderer auf Android), adaptiver UI sowie Maus/Tastatur-, Gamepad- und Touch-Steuerung. |
| **Spielwelt** | **Große Open World** | Nahtlos zusammenhängende, frei erkundbare Spielwelt (Chunk-Streaming) mit 5 großen Regionen, dynamischem Tageszyklus und „sprachlichem Progressionsdesign“ statt harter unsichtbarer Wände. |
| **Sprachstandard** | **Modernes Hocharabisch (الفصحى)** | Korrekte Vokalisation (Tashkeel / Harakat), schrittweise ausblendbar ab B1, durchgehend muttersprachliche Audio-Aufnahmen, konsequentes Rechts-nach-Links-(RTL-)Text- und Schreibsystem. |
| **Betrieb & Monetarisierung** | **100 % Offline & Vollversion** | Keine Internetpflicht, kein Online-Konto, lokale Mehrprofil-Speicherung mit Datei-Backup, keine Mikrotransaktionen, keine Werbung. |
| **Entwicklung** | **Kostenlos & lokal** | 100 % Open-Source-Toolchain (Godot 4, Blender, Krita, Audacity, SQLite), optimiert für Entwicklung auf **RTX 3060 (12 GB VRAM) & 16 GB RAM**. |

---

## 2. Geschichte, Weltbild & Atmosphäre

### 2.1 Die Prämisse
Über ein altes, einst für seine Bibliotheken, Händler und Gelehrten berühmtes Königreich hat sich ein geheimnisvoller **Schleier des Vergessens** gelegt:
- Inschriften auf Wegweisern, Toren und Häusern sind verblasst oder unlesbar geworden.
- Bücher in der Großen Bibliothek bestehen aus leeren Seiten.
- Die Bewohner erinnern sich bruchstückhaft an ihre Alltagssprache, können aber komplexe Geschichten, Handelsverträge, Rezepte und historische Schriften nicht mehr zusammensetzen.

Die Spielerin oder der Spieler reist als **Sprachsucher** an, ausgerüstet mit einem noch leeren **Reisekodex** (dem persönlichen Wörterbuch, Grammatikbuch und Quest-Tagebuch). Mit jedem erlernten Buchstaben, jedem Wort und jedem gemeisterten Gespräch kehrt Sichtbarkeit, Klang und Leben in die Welt zurück:
- Verblasste Schilder werden nach und nach lesbar.
- Neue Gesprächsoptionen bei NPCs schalten sich frei.
- Verriegelte Mechanismen, alte Sternwarten, Basar-Stände und Bibliotheksflügel öffnen sich.

### 2.2 Tonalität für Kinder und Erwachsene
- **Warm, respektvoll, neugierig:** Realistische, lebendige Architektur (Sandstein, Zedernholz, Innenhöfe, Mosaike, Oasen, Küstenmärkte) ohne Klischees und ohne Kämpfe oder Gewalt.
- **Zwei wählbare Erlebnis-Profile (jederzeit im Menü änderbar):**
  - **Entdecker-Profil (kinderfreundlich, ab ca. 8 Jahren):** Größere Schrift, dauerhaft aktive Harakat (Vokalzeichen), vereinfachte deutsche Erklärungen, prominente visuelle Wegweiser, kürzere Dialogabschnitte, ermutigende Begleitfigur (z. B. ein zahmer Wüstenfalke oder Reisegefährte mit Hinweisfunktion).
  - **Gelehrten-Profil (Jugendliche & Erwachsene):** Kompakteres HUD, detaillierte linguistische Erklärungen (Wurzelsystem, Morphologie, Kasus/I'rab), konfigurierbare Vokalzeichen (voll / nur bei neuen Wörtern / aus), freiere Navigation ohne permanente Marker.

---

## 3. Die Open World – Geografie & Regionen

Die Spielwelt bildet eine zusammenhängende **ca. 2 km × 2 km große Open World** (kompakt, dicht gestaltet und auf Fuß- sowie Reitgeschwindigkeit abgestimmt – ideal für realistische Detaildichte ohne leere Flächen und innerhalb des Hardware-Budgets).

### 3.1 Weltstruktur & Verbindungen

```mermaid
flowchart TB
    Start["Hafen & Stadt der Buchstaben (A0–A1)"]
    Basar["Der große Basar & Handwerkerviertel (A1–A2)"]
    Oase["Oasental & Eigenes Haus (Hub / Kochen / Reiten)"]
    Wueste["Die Wüste der Geheimnisse & Ruinen (A2–B1)"]
    Palast["Der Palast des Wissens & Große Bibliothek (B1–B2)"]
    Koenigreich["Das Königreich der Meister / Zitadelle (B2–C1)"]

    Start --- Basar
    Start --- Oase
    Basar --- Oase
    Basar --- Wueste
    Oase --- Wueste
    Wueste --- Palast
    Basar --- Palast
    Palast --- Koenigreich
```

### 3.2 Prinzip der offenen Welt („Linguistisches Progressionsdesign“)
Alle 5 Regionen sind physisch über Straßen, Pässe, Brücken und Reitwege verbunden und bereits früh betretbar. Statt künstlicher Level-Sperren nutzt das Spiel **organische Sprach-Herausforderungen**:
- Man kann den Großen Basar oder den Rand der Wüste jederzeit besuchen.
- Schilder, Händlerpreise, Rätseltüren und anspruchsvolle NPC-Gespräche bleiben jedoch erst dann wirklich nutzbar, wenn die entsprechenden sprachlichen Grundlagen im Kodex freigeschaltet oder aktiv angewendet werden.
- So entsteht echtes Open-World-Erkunden bei gleichzeitig klarem rotem Faden.

### 3.3 Die fünf Hauptregionen

| Region | Zielstufe | Umgebung & Realistischer Stil | Zentrale Aktivitäten & Sprachfokus |
| :--- | :---: | :--- | :--- |
| **1. Die Stadt der Buchstaben** | A0–A1 | Sonnige Altstadt am Meer, Kalligrafie-Werkstätten, Schule, leuchtende Steintafeln, enge Gassen | Alphabet (28 Buchstaben & alle 4 Schreibformen), Aussprache, erste Begrüßungen, einfache Nomen |
| **2. Der große Basar** | A1–A2 | Überdachte Markthallen, Gewürz-, Stoff-, Obst- und Keramikstände, Brunnenplätze | Zahlen, Preise, Farben, Lebensmittel, Kleidung, Verhandeln, höfliche Fragen & Antworten |
| **3. Die Wüste der Geheimnisse** | A2–B1 | Realistische Dünenlandschaft, Felsbögen, Karawanenposten, Oasen, alte Sternenruinen | Himmelsrichtungen, Wegbeschreibungen, Tiere, Wetter, Natur, Zeitformen, Rätsel-Inschriften |
| **4. Der Palast des Wissens** | B1–B2 | Monumentale Innenhöfe, Wasserkanäle, Observatorium, Restaurationshallen, Große Bibliothek | Satzbau, längere Dialoge, Lesen echter kurzer Sachtexte & Erzählungen, Grammatik-Strukturen |
| **5. Das Königreich der Meister** | B2–C1 | Hochgelegene Bergzitadelle, Ratsversammlung, Archiv der Gelehrten, Theater/Debattenhof | Komplexe Gespräche, Argumentation, Redewendungen, unvokalisierte Texte, Abschlussprüfungen |

### 3.4 Nebenbereiche & Langzeit-Aktivitäten
- **Reiten & Erkunden:** Freischaltbare Reittiere (Pferd / Kamel) über eine Quest in der Oase; schnelleres Reisen, Erkunden abgelegener Ruinen und Karawanenrouten, Schnellreise über freigeschaltete Wegsteine.
- **Eigenes Haus (Oasental):** Ein restaurierbares Wohnhaus, das sich mit verdienten Münzen und abgeschlossenen Quests ausbauen lässt. Jeder Raum und jedes Möbelstück (z. B. `طَاوِلَة` Tisch, `كُرْسِيّ` Stuhl, `سَرِير` Bett) wird beim Platzieren benannt und gesprochen – aktives Raum-Vokabellernen.
- **Kochen:** Authentische arabische Gerichte anhand echter arabischer Rezeptkarten zubereiten. Der Spieler muss Zutaten (`طَمَاطِم`, `خُبْز`, `عَسَل`, `مِلْح`), Mengenangaben und Handlungsverben (`قَطِّعْ` schneide, `أَضِفْ` füge hinzu, `اطْبُخْ` koche) verstehen.
- **Persönliche Bibliothek & Kodex:** Zentrale Sammlung aller gelernten Buchstaben, Wörter (mit Audio, Beispielsatz, Wurzel, Bild), Grammatiktafeln, gesammelten Kurzgeschichten und persönlichen Lernstatistiken.

---

## 4. Core Gameplay Loop & Spielmechaniken

### 4.1 Der Spiel- und Lernkreislauf

```mermaid
flowchart LR
    A["1. Erkunden in 3D-Welt"] --> B["2. Begegnung: Schild, NPC, Rätsel oder Gegenstand"]
    B --> C["3. Verstehen & Hören (Audio + Kontext)"]
    C --> D["4. Aktiv anwenden (Sprechen, Schreiben, Auswählen, Handeln)"]
    D --> E["5. Sofortiges, hilfreiches Feedback"]
    E --> F["6. Welt reagiert: Tor öffnet sich, Quest geht weiter, Kodex wächst"]
    F --> G["7. Intelligente Wiederholung (SRS) in neuen Situationen"]
    G --> A
```

### 4.2 Bewegung, Kamera & Avatar
- **Third-Person-Perspektive** mit weicher Schulter-/Verfolgerkamera (optionaler Zoom in die Nähe von Inschriften/Gegenständen im „Lesemodus“).
- **Bewegung:** Gehen, Sprinten, Springen, leichtes Klettern an markierten Kanten/Leitern, Interagieren, Reiten.
- **Avatar-Anpassung:** Geschlecht, Altersanmutung (Kind/Jugendlicher/Erwachsener), Hautton, Haare/Kopfbedeckung und freischaltbare, kulturell stimmige Alltagskleidung (verdienbar im Basar).

### 4.3 Die fünf zentralen Sprachmechaniken

#### 1. Buchstaben- & Formen-Erkundung (A0–A1)
- Arabische Buchstaben sind als leuchtende Kalligrafie-Fragmente und gravierte Steinplatten in der Welt verteilt.
- Sobald ein Buchstabe entdeckt wird, zeigt der Kodex direkt alle **4 kontextabhängigen Formen** (isoliert, Anfang, Mitte, Ende) sowie die Aussprache mit allen kurzen Vokalen (Fatha `ـَ`, Kasra `ـِ`, Damma `ـُ`) und Sukun (`ـْ`).
- **Verbindungs-Mechanik:** Spieler setzen Buchstaben wie mechanische Stein- oder Holzblöcke zusammen und sehen in Echtzeit, welche Buchstaben nach links verbinden und welche nicht (`ا د ذ ر ز و`).

#### 2. Interaktive NPC-Dialoge
- Vollständig vertonte Alltagssituationen (z. B. Händler fragt: `مَاذَا تُرِيدُ؟` – *Was möchtest du?*).
- **Drei einstellbare Antwortmodi** (je nach Komfort & Hardware):
  1. **Auswahl-Dialog** (Multi-Choice mit optionalem Audio-Vorhören vor dem Absenden).
  2. **Satzbau-Dialog** (Wortbausteine in korrekter arabischer Reihenfolge zusammensetzen).
  3. **Sprechen per Mikrofon (optional, 100 % offline):** Der Spieler spricht die Antwort ein; das System prüft die Aussprache lokal und gibt visuelles Feedback zu erkannten Wörtern/Silben. Ein vollständiges Durchspielen ist jederzeit auch **ohne Mikrofon** möglich.
- **Lernhilfen direkt im Dialog:** Einzelne Wörter im Untertitel sind anklickbar/antippbar, um sie langsam erneut anzuhören oder die Übersetzung/Wurzel nachzuschlagen.

#### 3. Schreib- & Nachzeichnungs-System (Maus, Stift & Touch)
- Auf einer Kalligrafie-Tafel (Overlay in der Spielwelt, z. B. beim Öffnen von Siegeln oder in der Schreibwerkstatt) zeichnet der Spieler Buchstaben und Wörter von **rechts nach links**.
- **Bewertungssystem:**
  - Geführter Modus: Animierte Strichreihenfolge mit Richtungspfeilen und Punkten (Nuqta-Positionierung).
  - Freier Modus: Form- und Strichrichtungsprüfung (vektorbasiertes Template-/Dollar-Recognizer-Verfahren, vollständig offline, sehr tolerant bei kleinen Ungenauigkeiten, aber präzise bei Punktanzahl und Grundform).

#### 4. Umgebungs- & Sprachrätsel
- **Wort- & Satz-Tore:** Alte Mechanismen verlangen das richtige Gegenwort, den passenden Plural oder einen grammatikalisch korrekten Satz (z. B. richtiger Genus/Numerus).
- **Wegweiser- & Schatzsuchen:** Schriftliche Hinweise (`اتَّجِهْ شَمَالًا عِنْدَ البِئْرِ القَدِيمِ` – *Geh beim alten Brunnen nach Norden*) führen ohne blinkenden Pfeil zu versteckten Truhen und Artefakten.
- **Restaurations-Rätsel:** Fehlende Wörter oder zerstörte Satzteile in alten Buchseiten der Bibliothek sinnvoll ergänzen.

#### 5. Fehlerkultur & Adaptives Feedback
- **Kein „Game Over“, kein Punktabzug:** Falsche Antworten kosten keine Leben und sperren keine Quests.
- **Erklärendes Feedback:** Statt nur „Falsch“ erklärt das Spiel konkret den Grund (z. B. *„Du hast die maskuline Form ‚كَبِير‘ gewählt, aber ‚مَدِينَة‘ (Stadt) ist feminin – richtig ist ‚كَبِيرَة‘.“* oder *„Achte auf die Punkte: ‚ب‘ hat einen Punkt unten, ‚ت‘ zwei Punkte oben.“*).
- **Kontrast-Hören:** Bei typischen Verwechslungen (z. B. `س` vs. `ص`, `ت` vs. `ط`, `ح` vs. `ه`, `ق` vs. `ك`) bietet das Spiel direkt eine kurze Gegenüberstellung beider Laute zum Nachhören.

---

## 5. Detaillierter Lernplan (A0 bis C1 – Modernes Hocharabisch / الفصحى)

### 5.1 Didaktisches Gesamtkonzept
Das Lernsystem kombiniert **immersives Kontextlernen** mit bewährter kognitiver Sprachdidaktik:

1. **Hören:** Muttersprachliche Aussprache in normaler und langsamer Geschwindigkeit.
2. **Verknüpfen:** Direktes 3D-Objekt, Bild oder Szene in der Spielwelt + deutsche Bedeutung.
3. **Sprechen / Nachsprechen:** Shadowing-Phase (optional mit Mikrofon-Check).
4. **Lesen & Schreiben:** Visuelle Erkennung, Buchstabenverbindung und Nachzeichnen.
5. **Anwenden in Missionen:** Echte Nutzung im Handel, Dialog, Rezept oder Rätsel.
6. **Intelligente Wiederholung (Offline-SRS):** Ein lokal berechnetes Spaced-Repetition-System (FSRS-inspiriert) mischt fällige Wörter organisch wieder in Marktgespräche, Briefe, Kochen und optionale tägliche Kurzübungen im Kodex ein.

#### Tashkeel-Fading (Umgang mit Vokalzeichen)
Ein zentrales Problem vieler Arabisch-Lernender ist der Übergang von voll vokalisierten Lehrbuchtexten zu normalem unvokalisiertem Arabisch:
- **A0–A2:** Standardmäßig **voll vokalisiert** (alle Harakat sichtbar).
- **B1:** **Teil-Vokalisation** (Vokalzeichen bei neuen/mehrdeutigen Wörtern; per Tastendruck/Tipp jederzeit komplett einblendbar).
- **B2–C1:** Standardmäßig **alltagsnahe Schreibweise** (weitgehend ohne Harakat, aber jederzeit per „Leselupe“ einblendbar).

---

### 5.2 Curriculum-Übersicht nach CEFR-Stufen

| Stufe | Spielregion(en) | Ziel-Wortschatz (kumulativ) | Kernkompetenzen | Grammatik-Schwerpunkte |
| :---: | :--- | :---: | :--- | :--- |
| **A0** | Stadt der Buchstaben (Teil 1) | 0 – 150 | Alphabet lesen & schreiben, Lautsystem, Begrüßungen | 28 Buchstaben, 4 Verbindungsformen, Kurzvokale (Fatha/Kasra/Damma), Sukun, Shadda, Langvokale (`ا و ي`) |
| **A1** | Stadt der Buchstaben (Teil 2) & Basar (Einstieg) | 150 – 600 | Sich vorstellen, Zahlen, Farben, Gegenstände, einfache Einkäufe | Bestimmter Artikel `الـ` (Sonnen-/Mondbuchstaben), Genus (mask./fem. `ة`), Personalpronomen, Nominalsatz (`الجملة الاسمية`), einfache Fragewörter (`مَا، مَنْ، أَيْنَ، كَمْ`) |
| **A2** | Der große Basar & Oasental | 600 – 1.200 | Preise verhandeln, Wegbeschreibungen, Tagesablauf, Kochen, Familie & Haus | Possessivsuffixe, Dual (`ـان / ـين`), regelmäßige & häufige gebrochene Plurale, Präsens-Konjugation (Grundstamm I), Adjektiv-Kongruenz, Präpositionen |
| **B1** | Die Wüste der Geheimnisse & Palast (Einstieg) | 1.200 – 1.900 | Geschichten & Hinweise verstehen, über Vergangenheit/Zukunft sprechen, Alltagssituationen sicher meistern | Vergangenheit (`الماضي`), Zukunft (`سَـ / سَوْفَ`), Verneinung (`لا، لَمْ، لَنْ، لَيْسَ`), Idafa-Konstruktion (`الإضافة`), Einstieg ins 3-Konsonanten-Wurzelsystem (`الجذر`), Verbalsatz (`الجملة الفعلية`) |
| **B2** | Der Palast des Wissens | 1.900 – 2.500 | Sachtexte & Erzählungen lesen, Meinungen begründen, formelle & informelle Gespräche führen | Erweiterte Verbstämme (Formen II–X, besonders II, III, IV, V, VIII, X), Relativsätze (`الذي / التي`), Konjunktiv/Jussiv-Grundlagen, Partizipien (`اسم الفاعل / المفعول`) & Verbalnomen (`المصدر`) |
| **C1** | Das Königreich der Meister | 2.500 – 3.000+ | Komplexe Debatten, historische Texte, feine Bedeutungsnuancen, weitgehend unvokalisiertes Lesen | Differenzierte Kasusendungen (`الإعراب`) im Kontext, Passiv (`المبني للمجهول`), Bedingungssätze (`إِذَا، إِنْ، لَوْ`), idiomatische Wendungen, Stilregister des modernen Hocharabisch |

---

### 5.3 Detailaufbau der 6 Lernmodule im Spielverlauf

#### Modul A0 – Laute & Schrift (Level 1–5)
- **Buchstabengruppen nach Formähnlichkeit** (statt stumpfer alphabetischer Liste):
  1. Nicht-verbundene Grundbuchstaben & Langvokale (`ا و ي د ذ ر ز`)
  2. Boots-Gruppe (`ب ت ث ن`)
  3. Haken-Gruppe (`ج ح خ`)
  4. Zacken- & Schalen-Gruppe (`س ش ص ض`)
  5. Schleifen- & Hals-Gruppe (`ط ظ ع غ ف ق`)
  6. Restliche Kernbuchstaben (`ك ل م ه ء ة`)
- **Praxis-Missionen:** Wegweiser in der Altstadt wiederherstellen, eigene Namensplakette gravieren, 10 Alltagsbegrüßungen im Hafen anwenden (`السَّلَامُ عَلَيْكُمْ`, `مَرْحَبًا`, `شُكْرًا`, `مِنْ فَضْلِكَ`).

#### Modul A1 – Erste Welt & Orientierung (Level 6–12)
- **Themen:** Zahlen 0–100, Farben, Familie, Hausgegenstände, Berufe, Tage & Uhrzeiten.
- **Praxis-Missionen:** Erste Einkäufe am Marktstand, Einrichten des eigenen Hauses (Möbel bestellen & benennen), Personen in der Stadt finden anhand kurzer Beschreibungen.

#### Modul A2 – Alltag, Handel & Kochen (Level 13–22)
- **Themen:** Lebensmittel, Kleidung, Maße & Preise, Körper & Gesundheit, Wetter, Hobbys, Verkehr & Reisen.
- **Praxis-Missionen:** Verhandlungs-Quests im Großen Basar, 15 Kochrezepte nach arabischer Anleitung umsetzen, Einkaufsliste für eine Karawane zusammenstellen.

#### Modul B1 – Erkundung, Zeit & Zusammenhänge (Level 23–32)
- **Themen:** Natur, Wüste, Tiere, Navigation, Reiseberichte, Erinnerungen, Pläne, Kultur & Bräuche.
- **Praxis-Missionen:** Verlorene Karawanen-Tagebücher in der Wüste entschlüsseln, Wegweisungs-Rätsel ohne HUD-Kompass lösen, Zeitzeugen zu vergangenen Ereignissen befragen.

#### Modul B2 – Wissen, Lesen & Struktur (Level 33–42)
- **Themen:** Geschichte, Wissenschaft, Architektur, Astronomie, Literatur, gesellschaftliche Themen.
- **Praxis-Missionen:** Beschädigte Manuskripte in der Großen Bibliothek rekonstruieren (Wurzel-Muster-Erkennung nutzen), längere Dialoge mit Gelehrten führen, Vorträge im Observatorium zusammenfassen.

#### Modul C1 – Meisterschaft & freies Verständnis (Level 43–50)
- **Themen:** Argumentation, Diplomatie, Redekunst, Sprichwörter, moderne Sachtexte, unvokalisierte Quellen.
- **Praxis-Missionen:** Vermittlung in Streitgesprächen im Rat der Meister, Lesen unvokalisierter Archivtexte, abschließende 4-teilige **Meisterprüfung** (Hören, Lesen, Schreiben, Dialogführung) zur vollständigen Wiederherstellung der Sprache des Königreichs.

---

## 6. Inhaltsumfang & Progressionssystem (Vollversion)

### 6.1 Geplanter Gesamtumfang

| Kategorie | Zielumfang Vollversion |
| :--- | :--- |
| **Regionen** | 5 große, nahtlos verbundene Open-World-Regionen |
| **Missionen** | **200+** (ca. 60 Hauptstory-Quests, 90 Regions-/Alltags-Quests, 30 Schatzsuchen/Rätsel, 20+ Sprachprüfungen & Spezialaufträge) |
| **Wortschatz** | **2.500 – 3.000** kuratierte Einträge (Wörter + Kernphrasen), jeweils mit Audio, Wurzel, Beispielsatz und Plural/Konjugationsinfo |
| **Dialoge** | **300+** vertonte Alltags- und Story-Gesprächsszenarien |
| **NPCs** | ca. 80–100 benannte Charaktere (Händler, Lehrer, Handwerker, Reisende, Gelehrte) + lebendige Hintergrundbewohner |
| **Kochrezepte** | 25+ spielbare Rezepte |
| **Bibliotheks-Texte** | 40+ gestufte Kurzgeschichten & Sachtexte (A1–C1) |

### 6.2 Fortschritt ohne Pay-to-Win
- **Fähigkeits-Kompass (6 Säulen):** Lesen, Schreiben, Hören, Sprechen, Wortschatz, Grammatik – jede Säule wächst sichtbar durch tatsächliche Anwendung.
- **Kosmetische & spielerische Belohnungen:** Neue Kleidung, Reittier-Ausstattung, Möbel fürs eigene Haus, seltene Kalligrafie-Tinten und restaurierte Wahrzeichen in der Spielwelt.
- **Lokale Profile:** Bis zu 5 getrennte Spielerprofile auf demselben Gerät (ideal für Familien mit Kindern und Erwachsenen).

---

## 7. Technische Architektur & Offline-Umsetzung

### 7.1 Engine & Systemarchitektur (Godot 4)
**Godot 4.3+ (oder aktueller stabiler 4.x-Release)** ist ideal: 100 % kostenlos (MIT-Lizenz), ohne Umsatzbeteiligung, starkes 3D-Rendering, exzellenter **HarfBuzz/ICU-Support für Arabisch (RTL & Ligaturen)** sowie direkter Export für Windows, Linux und Android.

```mermaid
flowchart TB
    subgraph Presentation["Präsentation & Eingabe (Godot 4)"]
        World3D["3D Open World (Chunk Streaming + LOD + Lighting)"]
        UI["Adaptives UI (PC / Android Touch, RTL-TextServer)"]
        WritePad["Schreib-Overlay (Vektor-Erkennung RTL)"]
        Audio["Audio-Manager (OGG/Opus, Normal & Langsam)"]
    end

    subgraph Core["Spiel- & Lernlogik (GDScript / optional C++)"]
        QuestSys["Quest- & Dialog-Engine"]
        SRSEngine["Lokale SRS-Engine (FSRS-Algorithmus)"]
        GrammarEng["Feedback- & Fehleranalyse-Engine"]
        STT["Optional: Offline-STT (GDExtension: Vosk / whisper.cpp)"]
    end

    subgraph Data["Lokale Datenhaltung (100 % Offline)"]
        ContentDB["Statische Inhalts-DB (SQLite: Vokabeln, Quests, Dialoge)"]
        SaveDB["Lokale Spieler-Profile (SQLite / JSON + Backup-Export)"]
    end

    Presentation <--> Core
    Core <--> Data
```

### 7.2 Arabisches Text-Rendering & Typografie
- Aktivierung von Godots `TextServerAdvanced` (ICU + HarfBuzz) für fehlerfreie Buchstabenverbindung, bidirektionalen Text (Deutsch + Arabisch gemischt) und korrekte Platzierung der Harakat.
- **Freie, hochlesbare arabische Schriftarten** (OFL-Lizenz, im Spiel gebündelt):
  - *Noto Naskh Arabic* oder *Scheherazade New* für maximale Lesbarkeit von Harakat (besonders für Anfänger und Kinder).
  - *Amiri* für Bücher, Inschriften und Bibliotheks-Manuskripte.
- **Programmatische Vokal-Steuerung:** Jedes Wort wird sowohl vokalisiert (`مَدْرَسَةٌ`) als auch als reine Konsonantenform (`مدرسة`) gespeichert bzw. über Unicode-Harakat-Filter dynamisch umgeschaltet.

### 7.3 Realistische 3D-Grafik für PC & Android (und RTX 3060 / 16 GB RAM)
Realistische Grafik auf PC **und** Android gelingt nur mit strenger Asset-Disziplin und moderner Optimierung:

| Optimierungsbereich | PC-Profil (Forward+) | Android-Profil (Mobile Renderer) | Warum das auch bei 16 GB RAM / RTX 3060 wichtig ist |
| :--- | :--- | :--- | :--- |
| **Welt-Streaming** | 128 m × 128 m Chunks, Hintergrund-Laden | Kleinere Sichtweite, aggressiveres Unloading | Hält RAM-Verbrauch im Editor & Spiel niedrig (< 4–6 GB) |
| **Geometrie & LODs** | LOD0–LOD3 + Mesh-Instanzierung (MultiMesh) | Start ab LOD1, reduzierte Vegetationsdichte | Hohe FPS ohne GPU-Überlastung |
| **Materialien & Texturen** | Trim-Sheets & Tileable PBR (2K max), KTX2/BC7 | Gleiche Assets herunterskaliert (1K/512px, ASTC) | Spart massiv VRAM und hält die Android-APK/AAB klein |
| **Beleuchtung** | Dynamische Sonne + Baked LightmapGI (Innenräume) | Baked Lightmaps + vereinfachte Echtzeitschatten | Realistischer Look ohne teures Raytracing |
| **Ziel-Framerate** | 60 FPS @ 1080p (Mittelklasse-PC) | 30–60 FPS auf Mittelklasse-Android (Vulkan) | Flüssiges Spielgefühl auf beiden Plattformen |

> [!TIP]
> **Speichergröße im Griff behalten (wichtig für Android):**
> Audio-Aufnahmen für 3.000 Wörter und 300 Dialoge im **Opus-Format** (24–32 kbps Mono für Sprache) belegen nur ca. **150–300 MB** bei sehr klarer Sprachqualität. Gemeinsam mit modularen Trim-Sheet-3D-Assets lässt sich die Android-Version realistisch unter **1,5 – 2,5 GB** Gesamtgröße halten.

### 7.4 Offline-Daten, Speicherung & Privatsphäre
- **Kein Server, kein Tracking, kein Account.**
- **Speicherort:** Lokaler App-Ordner (`user://profiles/`).
- **Backup-Funktion:** Ein-Klick-Export/Import einer einzelnen `.arabia-save`-Datei, damit Lernfortschritte zwischen PC und Android manuell übertragen oder gesichert werden können.
- **Optionale Offline-Spracherkennung:** Als separates, lokal eingebundenes Sprachmodell (z. B. kleines arabisches Vosk-Modell ~50–100 MB oder Whisper-tiny/base quantisiert) per GDExtension. Standardmäßig deaktivierbar für ältere Android-Geräte mit wenig RAM.

---

## 8. Kostenlose lokale Entwicklungspipeline

Alle Werkzeuge laufen vollständig lokal, kostenlos und ohne Abo oder Cloud-Zwang auf einem PC mit **RTX 3060 (12 GB VRAM) & 16 GB RAM**:

| Aufgabe | Kostenloses lokales Tool | Einsatz im Projekt |
| :--- | :--- | :--- |
| **Spiel-Engine** | **Godot 4** | Gesamtes 3D-Spiel, Logik, UI, PC- & Android-Export |
| **3D-Modellierung & Animation** | **Blender 4.x** | Architektur-Module, Requisiten, Charaktere, Rigging, glTF 2.0 Export |
| **Terrain & Open World** | **Terrain3D (Godot-Addon)** | Performantes Open-World-Terrain mit Textur-Blending |
| **Texturen & PBR-Materialien** | **Material Maker** + **Krita** / **GIMP** + CC0-Quellen (AmbientCG, Poly Haven) | Realistische Sandstein-, Holz-, Stoff- und Keramik-Materialien |
| **2D-UI, Icons & Kalligrafie** | **Inkscape** & **Krita** | Kodex-UI, Karten, Buchstaben-Vorlagen, Strichpfade |
| **Audio & Vertonung** | **Audacity** + **FFmpeg** | Aufnahme, Rauschunterdrückung, Normalisierung, Opus-Konvertierung |
| **Datenbank & Lerninhalte** | **DB Browser for SQLite** + JSON/CSV-Importskripte | Pflege von Vokabeln, Grammatikregeln, Dialogen und Quests |
| **Versionskontrolle** | **Git** (+ lokales Git LFS / externes Backup) | Sichere Versionierung von Code und 3D-Assets |

### Hardware-Workflow-Tipps (RTX 3060 / 16 GB RAM)
- **Modulares Baukastensystem in Blender:** Gebäude nicht als riesige Einzel-Meshes bauen, sondern aus wiederverwendbaren Modulen (Wände, Bögen, Fenster, Türen, Dächer, Kuppeln) + gemeinsamen Trim-Sheets. Das spart sowohl Entwicklungszeit als auch RAM/VRAM.
- **Szenen-Aufteilung:** Jede Open-World-Kachel (Chunk) ist eine eigene `.tscn`-Szene, sodass im Godot-Editor immer nur die aktuell bearbeitete Region im Speicher liegt.
- **Android früh testen:** Ab Phase 1 regelmäßig Builds auf einem echten Android-Gerät prüfen, statt erst am Ende zu optimieren.

---

## 9. Produktions-Roadmap (Vollversion in realistischen Phasen)

Ein realistisches 3D Open-World-Lernspiel ist ein Großprojekt. Der Schlüssel zum Erfolg ist eine strikte **Vertical-Slice-Strategie** – jede Phase liefert eine spielbare, testbare Version.

### Phase 0: Fundament & Architektur (Wochen 1–4)
- Godot-4-Projektstruktur, Git-Setup, PC- und Android-Export-Pipeline verifizieren.
- Arabisches RTL-Rendering + Harakat-Toggle-System testen.
- SQLite-Datenbankschema für Wörterbuch, SRS, Dialoge und Quests aufsetzen.
- Third-Person-Steuerung (PC & Touch) in einer grauen Testszene implementieren.

### Phase 1: Vertical Slice – „Die Gasse der ersten Buchstaben“ (Monate 2–4)
- Ein kleiner, aber **vollständig realistisch ausgearbeiteter** Ausschnitt der *Stadt der Buchstaben*.
- Alle Kernmechaniken funktionierend: Erkunden, 6 Buchstaben sammeln & schreiben, 3 NPC-Dialoge, 1 Sprachrätsel-Tor, Kodex + SRS, Kind-/Erwachsenen-Profil.
- Performance-Benchmark auf PC und Android (Ziel: 60 FPS PC / ≥ 30 FPS Android).

### Phase 2: Kerninhalte A0 & A1 – Stadt der Buchstaben & Basar-Einstieg (Monate 5–9)
- Vollständige Region 1 (*Stadt der Buchstaben*) + Startbereich Region 2 (*Basar*).
- Komplettes Alphabet (28 Buchstaben, alle Schreibformen), erste 600 Vokabeln, erste ~50 Quests.
- Erste professionelle bzw. qualitätsgesicherte Muttersprachler-Audio-Welle.
- Spieltests mit Kindern **und** erwachsenen Anfängern (Usability & Verständlichkeit prüfen).

### Phase 3: Open-World-Ausbau A2 & B1 – Basar, Oase & Wüste (Monate 10–16)
- Fertigstellung *Der große Basar*, *Oasental* (Eigenes Haus, Kochen, Reiten) und *Wüste der Geheimnisse*.
- Ausbau auf ~1.900 Wörter, ~130 Quests, Wegweiser-Rätsel, Handels- und Kochsystem.
- Einführung des Tashkeel-Fadings und des Wurzelsystems im Kodex.
- Integration der optionalen Offline-Spracherkennung (Mikrofon-Modus).

### Phase 4: Fortgeschrittene Welt B2 & C1 – Palast & Königreich der Meister (Monate 17–22)
- Fertigstellung *Palast des Wissens* (Große Bibliothek, Observatorium) und *Königreich der Meister*.
- Ausbau auf 2.500–3.000 Wörter, 200+ Missionen, 40+ Bibliotheks-Texte, finale Meisterprüfungen.
- Vollständige Vertonung aller Dialoge und Texte.

### Phase 5: Optimierung, Barrierefreiheit & Vollversions-Release (Monate 23–24)
- Weltweites Performance-Profiling (LODs, Lightmaps, Memory Leaks auf Android mit 4–6 GB RAM).
- Sprachwissenschaftliches Lektorat (MSA-Korrektheit, Harakat-Prüfung, deutsche Erklärungen).
- End-to-End-Playtests für alle Stufen (A0–C1), Offline-Verifikation, Verpackung für PC (Windows/Linux) und Android (APK/AAB).

---

## 10. Risiken & konkrete Gegenmaßnahmen

| Risiko | Auswirkung | Gegenmaßnahme |
| :--- | :--- | :--- |
| **Zu großer 3D-Scope (Realismus + Open World)** | Entwicklungsstau bei Solo-/Kleinteam | Kompakte 2×2 km Welt, konsequente modulare Architektur, Trim-Sheets, CC0-Basistexturen (AmbientCG / Poly Haven) |
| **Fehlerhaftes Arabisch / falsche Harakat** | Lernende prägen sich Fehler ein | Datengetriebene Trennung von Inhalt (SQLite/CSV) und Code; frühes Review durch Arabisch-Muttersprachler/Lehrkräfte |
| **Android-Performance-Einbrüche** | Ruckeln oder Abstürze auf Mittelklasse-Handys | Separater Mobile-Renderer, frühe Geräte-Tests ab Phase 1, strikte Textur- und Draw-Call-Budgets |
| **Spagat Kinder vs. Erwachsene** | Zu kindlich für Erwachsene oder zu schwer für Kinder | Realistische, zeitlose Spielwelt + umschaltbares Entdecker-/Gelehrten-Profil für UI, Erklärungen und Hilfen |
| **Hoher Vertonungsaufwand** | Tausende Einzel-Audios aufwendig zu pflegen | Einheitliche Audio-ID-Pipeline (CSV → Aufnahmeskript → Batch-Normalisierung → Opus), Aufnahmen modular pro Region/CEFR-Stufe |
