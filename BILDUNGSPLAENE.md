# Bildungspläne (Hamburg)

Referenz für Umfang, Niveau und Fachbegriffe der Lern-Apps. **Die PDFs liegen bewusst nicht im Repository** (siehe unten), sondern nur lokal in `bildungsplaene/` (gitignored). Dieses Verzeichnis nennt die offiziellen Quellen, damit man sie neu laden kann.

- Offizielle Übersicht: https://www.hamburg.de/politik-und-verwaltung/behoerden/bsfb/veroeffentlichungen/bildungsplaene
- Unsere Schulform: **Stadtteilschule, Jahrgangsstufen 5–11, Fassung 2022**: https://www.hamburg.de/politik-und-verwaltung/behoerden/bsfb/veroeffentlichungen/bildungsplaene/stadtteilschule-2022-122976
- Die Gymnasium-Pläne (Sekundarstufe I) gibt es separat und sind für uns **nicht** die Referenz: https://www.hamburg.de/politik-und-verwaltung/behoerden/bsfb/veroeffentlichungen/bildungsplaene/gym-seki-122942
- Heruntergeladen am 2026-12-03.

**Warum nicht im Repository?** In allen 37 Plänen steht im Impressum „Alle Rechte vorbehalten“, auf den hamburg.de-Seiten haben wir keine Angabe zu Lizenz oder Weitergabe gefunden, also keine Erlaubnis zur Weiterverbreitung. Außerdem würde GitHub Pages alles aus `main` öffentlich ausliefern.

**Neu laden** (aus dem Repo-Hauptordner):

```
mkdir -p bildungsplaene && grep -o 'https://dokumente\.hamburg\.de/[^ |]*\.pdf' BILDUNGSPLAENE.md | while read u; do curl -sLO --output-dir bildungsplaene "$u"; done
```

## Allgemeines

| Titel | Datei | Quelle |
|---|---|---|
| Allgemeiner Teil | `a-teil-dl-data.pdf` | https://dokumente.hamburg.de/resource/blob/123132/f4ec5d1f1348e96f16dc22d676c53ea2/a-teil-dl-data.pdf |
| Präambel | `praeambel-dl-data.pdf` | https://dokumente.hamburg.de/resource/blob/123144/288e13cc86e8acec1a0a51e5a12acbc4/praeambel-dl-data.pdf |

## Fächer und Aufgabengebiete (Stadtteilschule 2022)

Nicht alle sind für Klasse 7 relevant: Philosophie, Psychologie, Recht, Pädagogik, Seminar, Religion 9–11 u. a. richten sich an die Studienstufe.

| Titel | Datei | Quelle |
|---|---|---|
| Alte Sprachen: Latein | `alte-sprachen-latein-data.pdf` | https://dokumente.hamburg.de/resource/blob/798350/957db73ce8a5a0b44650ccd62beb4d33/alte-sprachen-latein-data.pdf |
| Aufgabengebiete | `aufgabengebiete-data.pdf` | https://dokumente.hamburg.de/resource/blob/798356/a7cf7d17252ce96e752200742b834428/aufgabengebiete-data.pdf |
| Berufliche Orientierung - Leben, Arbeit, Beruf | `berufliche-orientierung-leben-arbeit-beruf-data.pdf` | https://dokumente.hamburg.de/resource/blob/798360/6aff268bf4e31e9a9761304cbf3bca4c/berufliche-orientierung-leben-arbeit-beruf-data.pdf |
| Bildende Kunst | `bildende-kunst-data.pdf` | https://dokumente.hamburg.de/resource/blob/798366/3f3cf68c412eee6528fdfe09f99003e9/bildende-kunst-data.pdf |
| Biologie | `biologie-data.pdf` | https://dokumente.hamburg.de/resource/blob/798368/4a4ae47a31b14fb40d06d07b4ebfe405/biologie-data.pdf |
| Chemie | `chemie-data.pdf` | https://dokumente.hamburg.de/resource/blob/798370/d2ebe12ab087b60136959e18fc89074a/chemie-data.pdf |
| Deutsch | `deutsch-sts-2022-data.pdf` | https://dokumente.hamburg.de/resource/blob/122960/040b603ce22aae363c298d51757270ee/deutsch-sts-2022-data.pdf |
| Deutsch als Zweitsprache in Vorbereitungsklassen | `daz-data.pdf` | https://dokumente.hamburg.de/resource/blob/798372/8d67eedbd4723ce3499227b7925e7419/daz-data.pdf |
| Englisch | `englisch-sts-2022-data.pdf` | https://dokumente.hamburg.de/resource/blob/122964/3812266b9334c5b6d4e13c1971939d98/englisch-sts-2022-data.pdf |
| Geographie | `geographie-data.pdf` | https://dokumente.hamburg.de/resource/blob/798376/97b726a74293aa1ddd10c80e5955b864/geographie-data.pdf |
| Geschichte | `geschichte-data.pdf` | https://dokumente.hamburg.de/resource/blob/798378/25fe9509a2d564e855f56ef2e8a22813/geschichte-data.pdf |
| Informatik | `informatik-data.pdf` | https://dokumente.hamburg.de/resource/blob/798380/8e945876e1e47b59975f556ad58c53c9/informatik-data.pdf |
| Lernbereich Gesellschaftswissenschaften | `lernbereich-gesellschaftswissenschaften-data.pdf` | https://dokumente.hamburg.de/resource/blob/798386/792d22ae25846e083c16a64c49ea8e72/lernbereich-gesellschaftswissenschaften-data.pdf |
| Lernbereich Naturwissenschaften und Technik | `lernbereich-naturwissenschaften-und-technik-data.pdf` | https://dokumente.hamburg.de/resource/blob/798388/ce42b7add0ef79969800b00c0bccad09/lernbereich-naturwissenschaften-und-technik-data.pdf |
| Mathematik | `mathematik-sts-2022-data.pdf` | https://dokumente.hamburg.de/resource/blob/122968/91ab0af4949763ef650814c06a77d127/mathematik-sts-2022-data.pdf |
| Musik | `musik-data.pdf` | https://dokumente.hamburg.de/resource/blob/798390/7b4a8b25fc1a4e0f8937292920c7e7fd/musik-data.pdf |
| Naturwissenschaften/Technik | `naturwissenschaften-technik-data.pdf` | https://dokumente.hamburg.de/resource/blob/798394/033190c61a9908ff10401a5b66cedae9/naturwissenschaften-technik-data.pdf |
| Naturwissenschaftliches Praktikum | `naturwissenschaftliches-praktikum-data.pdf` | https://dokumente.hamburg.de/resource/blob/798398/f8b1f56b66dd08946a71c61758ebd1e8/naturwissenschaftliches-praktikum-data.pdf |
| Neuere Sprachen | `neuere-sprachen-data.pdf` | https://dokumente.hamburg.de/resource/blob/798400/d8dd00655fb6d5e306fa5eec20d60ae9/neuere-sprachen-data.pdf |
| Niederdeutsch | `niederdeutsch-data.pdf` | https://dokumente.hamburg.de/resource/blob/798402/dd08c464f35f7ae79c7b787414dd25a1/niederdeutsch-data.pdf |
| Philosophie | `philosophie-data.pdf` | https://dokumente.hamburg.de/resource/blob/798418/732d887455ec0d1ec5bbd1c13899ef03/philosophie-data.pdf |
| Physik | `physik-data.pdf` | https://dokumente.hamburg.de/resource/blob/798426/ba414a0ace36d17b7813a855db625c42/physik-data.pdf |
| Politik/Gesellschaft/Wirtschaft | `politik-gesellschaft-wirtschaft-data.pdf` | https://dokumente.hamburg.de/resource/blob/798428/2f747d8f3cfceca7c709e2cc81a03a61/politik-gesellschaft-wirtschaft-data.pdf |
| Psychologie | `psychologie-data.pdf` | https://dokumente.hamburg.de/resource/blob/798408/12ecdbb73f4c799cb8e8b318340f47bc/psychologie-data.pdf |
| Pädagogik | `paedagogik-data.pdf` | https://dokumente.hamburg.de/resource/blob/798414/9d7c20894d22242398a923e15e1b957e/paedagogik-data.pdf |
| Rahmenvorgaben für die berufliche Orientierung | `rahmenvorgaben-fuer-die-berufliche-orientierung-data.pdf` | https://dokumente.hamburg.de/resource/blob/798430/b9d70a3100d089d55244adadbb1d58cf/rahmenvorgaben-fuer-die-berufliche-orientierung-data.pdf |
| Recht | `recht-data.pdf` | https://dokumente.hamburg.de/resource/blob/798436/71c6270d069108cb2bc129ee29a749c2/recht-data.pdf |
| Religion | `religion-sts-2022-data.pdf` | https://dokumente.hamburg.de/resource/blob/122972/fc58a5e470ccb42d9bc5285603d3d108/religion-sts-2022-data.pdf |
| Religion - Hinweise und Erläuterungen | `rel-he-dl-neu-data.pdf` | https://dokumente.hamburg.de/resource/blob/123146/1c32c6dc03f3bb8191cdae026e4e18c0/rel-he-dl-neu-data.pdf |
| Seminar | `seminar-data.pdf` | https://dokumente.hamburg.de/resource/blob/798438/f6b426ab761c54362b846af5bdb75e33/seminar-data.pdf |
| Sport | `sport-data.pdf` | https://dokumente.hamburg.de/resource/blob/798440/5f256fdc0976c501e54635e14362d3c5/sport-data.pdf |
| Sprachbildung als Querschnittsaufgabe - Rahmenvorgaben | `sprabi-seki-sts-dl-data.pdf` | https://dokumente.hamburg.de/resource/blob/122956/7dc6bfd261308a69d4c779ccadf7685f/sprabi-seki-sts-dl-data.pdf |
| Teil C - Leistungsbewertung | `teil-c-leistungsbewertung-data.pdf` | https://dokumente.hamburg.de/resource/blob/798348/b90a28a8e27ba7b4169fedbc33474269/teil-c-leistungsbewertung-data.pdf |
| Theater | `theater-data.pdf` | https://dokumente.hamburg.de/resource/blob/798410/3be61f053ff38aceff202a2ed10f8873/theater-data.pdf |
| Wirtschaft | `wirtschaft-data.pdf` | https://dokumente.hamburg.de/resource/blob/798442/a1aa5711bae16bddfcfc3cc6760318cb/wirtschaft-data.pdf |

## Lehrplanbezug der Apps

Pro App: auf welchen Teil des Bildungsplans sie sich stützt. Nur Verweise, keine Kopien. Seitenzahlen sind die gedruckten Seitenzahlen.

| App | Bezug | Stand |
|---|---|---|
| Mathe 7 | Mathematik, Modul „8 Vierecke“ (Jahrgang 7/8), S. 89; Mindestanforderungen Kap. 2.2 | Themen verglichen (2026-12-04). Vom Nutzer bewusst nicht aufgenommen: zusammengesetzte Figuren, Koordinatensystem, Herleitung der Formeln, Konstruktionen, weitere Fachbegriffe (z. B. „Drachenviereck“) |
| Geographie 7 | Geographie | noch nicht abgeglichen |
| Deutsch 7 | Deutsch, B.1 „Richtig schreiben“ (satzinterne Großschreibung), S. 18; Kerncurriculum S. 39 | Themen aus der Lerncheckliste der Klasse (2026-12-11) |
