# ARABIA – Sprachwissenschaftlicher & Technischer QA-Bericht (Phase 5)

**Status:** BESTANDEN (0 kritische Fehler)

## Bestandsuebersicht (A0 bis C1)

| Bereich | Anzahl |
| :--- | :---: |
| Arabische Buchstaben (alle 4 Formen + RTL-Strichpfade) | 28 |
| Kuratierte MSA-Vokabeln (100 % vokalisiert + unvokalisiert) | 202 |
| Automatisch gruppierte 3-Konsonanten-Wortfamilien (الجذر) | 15 |
| Vertonbare NPC-Dialoge mit Fehlererklaerung | 16 |
| Zusammenhaengende Quests (A0–C1) | 20 |
| Interaktive arabische Kochrezepte | 3 |
| Platzierbare Oasenhaus-Moebel | 6 |
| Gestufte Bibliotheks-Texte (A1–C1) | 5 |
| Audio-Aufnahmeskript-Eintraege | 276 |

## CEFR-Verteilung im Wortschatz

| CEFR-Stufe | Vokabeln |
| :---: | :---: |
| **A0** | 31 |
| **A1** | 71 |
| **A2** | 33 |
| **B1** | 27 |
| **B2** | 24 |
| **C1** | 16 |

## Gepruefte Qualitaetskriterien
- 100 % der vokalisierten Vokabeln, Dialogzeilen und Bibliotheks-Texte enthalten gueltige arabische Harakat.
- 0 unerwuenschte oder fehlerhafte Unicode-Bidi-Steuerzeichen.
- 100 % der `audio_id`-Referenzen sind vollstaendig in `data/generated/recording_script_ar.csv` gelistet.
- Unvokalisierte B2/C1-Lesefassungen sind sauber von Harakat befreit.
- Android-Export ist strikt offline (`permissions/internet=false`).
