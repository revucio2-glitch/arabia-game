# ARABIA – Sprachwissenschaftlicher & Technischer QA-Bericht (Phase 5)

**Status:** BESTANDEN (0 kritische Fehler)

## Bestandsuebersicht (A0 bis C1)

| Bereich | Anzahl |
| :--- | :---: |
| Arabische Buchstaben (alle 4 Formen + RTL-Strichpfade) | 28 |
| Kuratierte MSA-Vokabeln (100 % vokalisiert + unvokalisiert) | 302 |
| Automatisch gruppierte 3-Konsonanten-Wortfamilien (الجذر) | 28 |
| Vertonbare NPC-Dialoge mit Fehlererklaerung | 16 |
| Zusammenhaengende Quests (A0–C1) | 20 |
| Interaktive arabische Kochrezepte | 6 |
| Platzierbare Oasenhaus-Moebel | 6 |
| Gestufte Bibliotheks-Texte (A1–C1) | 8 |
| Audio-Aufnahmeskript-Eintraege | 383 |

## CEFR-Verteilung im Wortschatz

| CEFR-Stufe | Vokabeln |
| :---: | :---: |
| **A0** | 31 |
| **A1** | 93 |
| **A2** | 67 |
| **B1** | 44 |
| **B2** | 40 |
| **C1** | 27 |

## Gepruefte Qualitaetskriterien
- 100 % der vokalisierten Vokabeln, Dialogzeilen und Bibliotheks-Texte enthalten gueltige arabische Harakat.
- 0 unerwuenschte oder fehlerhafte Unicode-Bidi-Steuerzeichen.
- 100 % der `audio_id`-Referenzen sind vollstaendig in `data/generated/recording_script_ar.csv` gelistet.
- Unvokalisierte B2/C1-Lesefassungen sind sauber von Harakat befreit.
- Android-Export ist strikt offline (`permissions/internet=false`).
