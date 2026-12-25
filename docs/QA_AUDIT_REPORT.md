# ARABIA – Sprachwissenschaftlicher & Technischer QA-Bericht (Release v1.2.0)

**Status:** BESTANDEN (0 kritische Fehler)

## Bestandsuebersicht (A0 bis C1)

| Bereich | Anzahl |
| :--- | :---: |
| Arabische Buchstaben (alle 4 Formen + RTL-Strichpfade) | 28 |
| Kuratierte MSA-Vokabeln (100 % vokalisiert + unvokalisiert) | 708 |
| Automatisch gruppierte 3-Konsonanten-Wortfamilien (الجذر) | 150 |
| Vertonbare NPC-Dialoge mit Fehlererklaerung | 35 |
| Zusammenhaengende Quests (A0–C1) | 39 |
| Interaktive arabische Kochrezepte | 6 |
| Platzierbare Oasenhaus-Moebel | 6 |
| Gestufte Bibliotheks-Texte (A1–C1) | 10 |
| Verbkonjugations-Tabellen (Staemme I–X, Praesens & Vergangenheit) | 50 |
| Kontrast-Hoerpaare (Minimalpaare) | 6 |
| Audio-Aufnahmeskript-Eintraege | 844 |

## CEFR-Verteilung im Wortschatz

| CEFR-Stufe | Vokabeln |
| :---: | :---: |
| **A0** | 31 |
| **A1** | 160 |
| **A2** | 196 |
| **B1** | 165 |
| **B2** | 108 |
| **C1** | 48 |

## Gepruefte Qualitaetskriterien
- 100 % der vokalisierten Vokabeln, Dialogzeilen und Bibliotheks-Texte enthalten gueltige arabische Harakat.
- 0 unerwuenschte oder fehlerhafte Unicode-Bidi-Steuerzeichen.
- 100 % der `audio_id`-Referenzen sind vollstaendig in `data/generated/recording_script_ar.csv` gelistet.
- Unvokalisierte B2/C1-Lesefassungen sind sauber von Harakat befreit.
- Android-Export ist strikt offline (`permissions/internet=false`).
