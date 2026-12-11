// Register aller Fächer. Hub, Seitentitel, <h1>, Favicon, Farben und Monatslabel entstehen alle aus diesem Eintrag.
// Neues Fach = eine Zeile hier + <id>/index.html (Schale) + <id>/inhalt.js (Inhalt), siehe CLAUDE.md.
//  color:  EINE Farbe (Hex). Die ganze Palette (hell/dunkel) wird daraus abgeleitet, Kontraste werden automatisch abgesichert.
//  key:    localStorage-Schlüssel (bei Altfächern unverändert lassen, sonst geht der Fortschritt verloren).
//  added:  Monat der Erstellung; bestimmt Label ("Dezember 2026") und Reihenfolge im Hub (neueste oben).
//  hidden: true = nicht im Hub (Entwurf oder archiviert); die Seite selbst bleibt per Adresse erreichbar.
//  lang:   optional, Sprache der Sprachausgabe (z. B. 'es-ES').
const SUBJECTS = [
  { id: 'geographie', key: 'geo7', title: 'Geographie 7', sub: 'Geographiearbeit 1: Karten, Maßstab, Gradnetz', desc: 'Karten, Maßstab, Höhenlinien und Gradnetz', icon: '🌍', color: '#0b7285', added: '2026-12-02' },
  { id: 'mathe', key: 'mathe7', title: 'Mathe 7', sub: 'Dreiecke & Vierecke', desc: 'Dreiecks- und Vierecksarten, Umfang, Höhe und Flächeninhalt', icon: '📐', color: '#7048e8', added: '2026-12-04' },
  { id: 'deutsch', key: 'deutsch7', title: 'Deutsch 7', sub: 'Groß oder klein?', desc: 'Nomen, Nominalisierungen, Adjektive und Zeitangaben', icon: '✏️', color: '#c2410c', added: '2026-12-11' },
];
const MONTHS = ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const monthLabel = s => { const [y, m] = s.added.split('-'); return `${MONTHS[+m - 1]} ${y}`; };
