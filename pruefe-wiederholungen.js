// Prüft: Jeder Übungsdurchlauf hat n Fragen und keine doppelte (Antipp-Aufgaben: kein Text doppelt).
// Aufruf im Repo-Wurzelordner: node pruefe-wiederholungen.js
const fs = require('fs');
const read = f => fs.readFileSync(f, 'utf8');
let fehler = 0;
for (const fach of fs.readdirSync('.').filter(d => fs.existsSync(d + '/inhalt.js'))) {
  const stub = `L.init = (id, cfg) => { L.cfg = cfg; L.N = cfg.n || 8; L.start = o => L.Q = o; };`;
  new Function('check', read('shared/subjects.js') + read('shared/lern.js') + stub + read(fach + '/inhalt.js') + 'check(L)')(L => {
    for (const t of L.cfg.topics.filter(t => t.gen)) {
      let kurz = 0, doppelt = 0;
      for (let r = 0; r < 2000; r++) {
        L.startTopic(t.id);
        // bewusst unabhängig von L.qKey, damit ein Fehler dort auffällt
        const keys = L.Q.qs.map(q => JSON.stringify(q.tap ? q.tap.map(x => x[1]) : [q.prompt, q.sub, q.answer, q.fig]));
        if (keys.length < L.N) kurz++;
        if (new Set(keys).size < keys.length) doppelt++;
      }
      if (kurz || doppelt) fehler++;
      console.log(fach, t.id, kurz || doppelt ? `FEHLER: ${kurz}x zu kurz, ${doppelt}x doppelt` : 'OK');
    }
  });
}
process.exitCode = fehler ? 1 : 0;
