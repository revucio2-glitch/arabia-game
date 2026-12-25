# ARABIA – Sprachwissenschaftlicher & Technischer QA-Bericht (Release v1.2.0)

**Status:** BESTANDEN (0 kritische Fehler)

## Bestandsuebersicht (A0 bis C1)

| Bereich | Anzahl |
| :--- | :---: |
| Arabische Buchstaben (alle 4 Formen + RTL-Strichpfade) | 28 |
| Kuratierte MSA-Vokabeln (100 % vokalisiert + unvokalisiert) | 558 |
| Automatisch gruppierte 3-Konsonanten-Wortfamilien (الجذر) | 106 |
| Vertonbare NPC-Dialoge mit Fehlererklaerung | 30 |
| Zusammenhaengende Quests (A0–C1) | 34 |
| Interaktive arabische Kochrezepte | 6 |
| Platzierbare Oasenhaus-Moebel | 6 |
| Gestufte Bibliotheks-Texte (A1–C1) | 10 |
| Verbkonjugations-Tabellen (Staemme I–X, Praesens & Vergangenheit) | 10 |
| Kontrast-Hoerpaare (Minimalpaare) | 6 |
| Audio-Aufnahmeskript-Eintraege | 669 |

## CEFR-Verteilung im Wortschatz

| CEFR-Stufe | Vokabeln |
| :---: | :---: |
| **A0** | 31 |
| **A1** | 135 |
| **A2** | 147 |
| **B1** | 120 |
| **B2** | 81 |
| **C1** | 44 |

## Gepruefte Qualitaetskriterien
- 100 % der vokalisierten Vokabeln, Dialogzeilen und Bibliotheks-Texte enthalten gueltige arabische Harakat.
- 0 unerwuenschte oder fehlerhafte Unicode-Bidi-Steuerzeichen.
- 100 % der `audio_id`-Referenzen sind vollstaendig in `data/generated/recording_script_ar.csv` gelistet.
- Unvokalisierte B2/C1-Lesefassungen sind sauber von Harakat befreit.
- Android-Export ist strikt offline (`permissions/internet=false`).
