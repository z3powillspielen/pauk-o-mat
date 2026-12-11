// Gemeinsame Engine aller Lern-Apps (Übersicht, Lernseite, Quiz, Probe, Ergebnis, Selbsteinschätzung, Speichern).
// Ein Fach liefert nur Inhalt: lern('<id>', {topics, n?, probe?, keys?, std?, css?}), siehe CLAUDE.md "Neues Fach".
// shortcut: Im Repo liegt nur pruefe-wiederholungen.js; Paritäts-/Ablauftests (seeded Vergleich alt/neu, CDP-Flows) nur als Vorgehen in CLAUDE.md. Ablegen, sobald ein weiteres Fach oder eine größere Engine-Änderung ansteht.
// Die Helfer unten sind global und dürfen im Inhalt nicht neu deklariert werden (sonst SyntaxError).

// ---------- Helfer für den Inhalt ----------
const $ = s => document.querySelector(s);
const rnd = a => a[Math.floor(Math.random() * a.length)];
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = n => n.toLocaleString('de-DE', { maximumFractionDigits: 3 });   // Zahl mit Tausenderpunkt und Komma
const de = s => String(s).replace(/(\d)\.(\d)/g, '$1,$2');                 // nur Dezimalpunkt -> Komma (Achtung: nicht für 1.500)
// Multiple-Choice-Frage: richtige Antwort + falsche (doppelte fallen weg), gemischt. extra z. B. {fig:'<svg…>'}
const mc = (prompt, sub, right, wrongs, explain, extra) =>
  Object.assign({ prompt, sub, opts: shuffle([...new Set([right, ...wrongs])]), answer: right, explain }, extra || {});
const pickWrongs = (right, pool, n = 3) => shuffle(pool.filter(x => x !== right)).slice(0, n);

// ---------- Farbe: aus der Fachfarbe Hue, Button- und Dark-Mode-Akzent ableiten ----------
function lernTheme(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0, s = 0, l = (mx + mn) / 2;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = Math.round(h * 60); if (h < 0) h += 360;
  }
  const rgb = (h, s, l) => { const a = s * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return [f(0), f(8), f(4)]; };
  const lum = c => { const [R, G, B] = c.map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * R + .7152 * G + .0722 * B; };
  while (1.05 / (lum(rgb(h, s, l)) + .05) < 5.2 && l > .1) l -= .01;       // weißer Text auf --btn, mit Reserve für AA
  return { h, btn: `hsl(${h} ${Math.round(s * 100)}% ${Math.round(l * 100)}%)`, acc: `hsl(${h} 90% 72%)` };
}

const PROG = [['🌱', 'unsicher'], ['🌿', 'geht so'], ['🌳', 'sicher']];
const FOKUS = '⭐ Fokus: Das kommt nur für dich dazu, wenn du das Abitur nach 12 Jahren anstrebst.';

const L = {
  S: { screen: 'home' }, Q: null,

  // ----- Start -----
  init(id, cfg) {
    const sub = SUBJECTS.find(s => s.id === id);
    if (!sub) throw new Error('Fach fehlt in shared/subjects.js: ' + id);
    cfg.topics.forEach((t, i) => { if (['p', 'best', 'bestF', 'txt'].includes(t.id)) throw new Error('Themen-ID reserviert: ' + t.id); t.n = i + 1; });
    L.cfg = cfg; L.sub = sub; L.key = sub.key; L.N = cfg.n || 8;
    const th = lernTheme(sub.color), st = document.documentElement.style;
    st.setProperty('--h', th.h); st.setProperty('--btn', th.btn); st.setProperty('--acc', th.acc);
    document.title = `${sub.title} · ${monthLabel(sub)}`;
    const head = document.head;
    head.insertAdjacentHTML('beforeend',
      `<meta name="theme-color" content="${sub.color}"><link rel="icon" href="data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='${sub.color}'/><text x='50' y='68' font-size='56' text-anchor='middle'>${sub.icon}</text></svg>`)}">` +
      (cfg.css ? `<style>${cfg.css}</style>` : ''));
    L.render();
  },
  T: id => L.cfg.topics.find(t => t.id === id),

  // ----- Speicher: {<themaId>: Bestwert, best: Probe-Bestwert, p: {<themaId>: 1..3}} -----
  load() { try { return JSON.parse(localStorage.getItem(L.key)) || {}; } catch (e) { return {}; } },
  save(d) { try { localStorage.setItem(L.key, JSON.stringify(d)); } catch (e) { } },
  setP(id, v) { const d = L.load(); d.p = d.p || {}; if (d.p[id] === v) delete d.p[id]; else d.p[id] = v; L.save(d); L.render(); },
  rating: id => (L.load().p || {})[id] || 0,

  // ----- Rendern -----
  go(screen, extra) { Object.assign(L.S, { screen }, extra || {}); L.render(); window.scrollTo(0, 0); },
  render() {
    $('#app').innerHTML = L[L.S.screen]();
    if (L.S.screen === 'quiz') L.afterQuiz();
  },
  rate(id) {
    const p = L.rating(id);
    return `<div class="prog">${PROG.map(([ic, l], i) => `<button class="${p === i + 1 ? 'on' : ''}" aria-pressed="${p === i + 1}" aria-label="${l}" onclick="L.setP('${id}',${i + 1})"><b>${ic}</b>${l}</button>`).join('')}</div>`;
  },
  // Selbsteinschätzung neben dem Ergebnis (ab 80 % "sicher", ab 50 % "geht so")
  rel(id, ok, n) {
    const p = L.rating(id);
    if (!p) return 'Tipp: Schätze dich auf der Übersicht ein, dann vergleichen wir es mit deinem Ergebnis.';
    const lv = ok / n >= .8 ? 3 : ok / n >= .5 ? 2 : 1;
    const m = lv > p ? 'Du kannst mehr, als du denkst – trau dir was zu! 💪' : lv === p ? 'Deine Einschätzung passt gut zu deinem Ergebnis. 👍' : 'Hier ist noch Luft nach oben: Schau dir die Merkkarte an und übe die falschen Aufgaben nochmal. 🌱';
    return `Du hast dich mit ${PROG[p - 1][0]} eingeschätzt, Ergebnis: ${ok} von ${n}. ${m}`;
  },

  home() {
    const d = L.load(), p = d.p || {}, cnt = [0, 0, 0, 0], tp = L.cfg.topics, c = L.cfg;
    tp.forEach(t => cnt[p[t.id] || 0]++);
    const card = t => `<div class="card"><div><span class="num">${t.n}</span><b>${t.icon ? t.icon + ' ' : ''}${esc(t.title)}</b>${t.fokus ? ' <span class="tag">⭐ Fokus</span>' : ''}</div>
      <div class="kann sub">${esc(t.kann)}</div>${d[t.id] != null ? `<div class="sub" style="margin:-4px 0 8px">Bestwert ${d[t.id]}/${L.N}</div>` : ''}
      ${L.rate(t.id)}
      <div class="row"><button class="btn sec sm" onclick="L.go('learn',{tid:'${t.id}'})">📖 Merksätze</button><button class="btn sm" onclick="L.${t.write ? `go('write',{tid:'${t.id}'})">📝 Schreiben` : `startTopic('${t.id}')">✏️ Üben`}</button></div></div>`;
    const extra = tp.filter(t => t.fokus);
    return `<a class="back" href="../">‹ Alle Themen</a>
    <div class="hero"><div class="logo">${L.sub.icon}</div><div><h1>${esc(L.sub.title)} · ${monthLabel(L.sub)}</h1><div class="sub">${esc(L.sub.sub)}</div></div></div>
    ${c.probe ? `<button class="btn" onclick="L.startProbe()">📝 Probe-Arbeit (${c.probe} Fragen)${d.best != null ? ` · Bestwert ${d.best}/${c.probe}` : ''}</button>` : ''}${c.probe && extra.length ? `<button class="btn sec" onclick="L.startProbe(true)">⭐ Probe-Arbeit Fokus (${L.probeN(true)} Fragen)${d.bestF != null ? ` · Bestwert ${d.bestF}/${L.probeN(true)}` : ''}</button>` : ''}
    <div class="sub" style="margin:10px 0 0">Selbsteinschätzung: 🌳 ${cnt[3]} · 🌿 ${cnt[2]} · 🌱 ${cnt[1]} · offen ${cnt[0]}</div>
    <h2>Ich kann …</h2>
    ${tp.filter(t => !t.fokus).map(card).join('')}${extra.length ? `<h2>⭐ Fokus: zusätzlich</h2><div class="warn">${FOKUS}</div>${extra.map(card).join('')}` : ''}`;
  },
  learn() {
    const t = L.T(L.S.tid), v = x => typeof x === 'function' ? x() : x;
    const body = t.learn != null ? v(t.learn) : `<ul class="m">${t.merk.map(m => `<li>${v(m)}</li>`).join('')}</ul>`;
    return `<button class="back" onclick="L.go('home')">‹ Übersicht</button>
    <h1><span class="num">${t.n}</span>${esc(t.title)}</h1><div class="kann sub">${esc(t.kann)}</div>
    ${t.fokus ? `<div class="warn">${FOKUS}</div>` : ''}${t.std && L.cfg.std ? `<div class="warn">${L.cfg.std}</div>` : ''}
    <div class="card">${body}</div>
    <div class="card"><b>Wie sicher fühlst du dich bei diesem Thema?</b>${L.rate(t.id)}</div>
    <button class="btn" onclick="L.${t.write ? `go('write',{tid:'${t.id}'})">Jetzt schreiben` : `startTopic('${t.id}')">Jetzt üben`} →</button>`;
  },

  // ----- Schreibauftrag: wird nicht bewertet, Text bleibt auf dem Gerät. topic.write = {task, checks, min, max} -----
  write() {
    const t = L.T(L.S.tid), w = t.write, text = (L.load().txt || {})[t.id] || '', done = L.ticks[t.id] || (L.ticks[t.id] = []);
    return `<button class="back" onclick="L.go('home')">‹ Übersicht</button>
    <h1><span class="num">${t.n}</span>${esc(t.title)}</h1>${t.fokus ? `<div class="warn">${FOKUS}</div>` : ''}
    <div class="card"><b>1. Schreiben</b><p>${w.task}</p>
      <textarea class="ans" id="txt" rows="10" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Dein Text" oninput="L.typed()">${esc(text)}</textarea>
      <div class="sub" id="cnt">${L.count(text, w)}</div></div>
    <div class="card"><b>2. Untersuchen und 3. Verbessern</b><p class="sub">Lies deinen Text Punkt für Punkt durch und verbessere ihn oben.</p>
      ${w.checks.map((c, i) => `<label class="check"><input type="checkbox" ${done[i] ? 'checked' : ''} onchange="{ L.ticks['${t.id}'][${i}] = this.checked; }"><span>${c}</span></label>`).join('')}</div>
    <div class="card"><b>Wie sicher fühlst du dich beim Schreiben?</b>${L.rate(t.id)}</div>`;
  },
  ticks: {},
  count(text, w) { const n = (text.match(/[^.!?]+[.!?]+/g) || []).length; return `${n} Sätze (Ziel: ${w.min}–${w.max})`; },
  typed() {
    const v = $('#txt').value, d = L.load(); (d.txt = d.txt || {})[L.S.tid] = v; L.save(d);
    $('#cnt').textContent = L.count(v, L.T(L.S.tid).write);
  },

  // ----- Quiz -----
  gen(t) { const q = t.gen(); q.topic = t.id; return q; },
  // Antipp-Aufgaben zählen nach dem Text: andere eingebaute Fehler sind keine neue Aufgabe
  qKey: q => JSON.stringify(q.tap ? q.tap.map(x => x[1]) : [q.prompt, q.sub, q.answer, q.fig || '']),
  startTopic(id) {
    const t = L.T(id), qs = [], seen = new Set();
    for (let a = 0; a < 500 && qs.length < L.N; a++) { const q = L.gen(t), k = L.qKey(q); if (seen.has(k)) continue; seen.add(k); qs.push(q); }
    L.start({ mode: 'topic', tid: id, title: t.title, qs });
  },
  probeTopics: fokus => L.cfg.topics.filter(t => t.gen && (fokus || !t.fokus)),
  probeN: fokus => fokus ? Math.max(L.cfg.probe + 3, L.probeTopics(true).length) : L.cfg.probe,
  startProbe(fokus) {
    const tp = L.probeTopics(fokus), n = L.probeN(fokus), qs = tp.map(L.gen), seen = new Set(qs.map(L.qKey));
    for (let a = 0; qs.length < n && a < 500; a++) { const q = L.gen(rnd(tp)), k = L.qKey(q); if (seen.has(k)) continue; seen.add(k); qs.push(q); }
    L.start({ mode: 'probe', fokus: !!fokus, title: fokus ? 'Probe-Arbeit Fokus' : 'Probe-Arbeit', qs: shuffle(qs) });
  },
  startRetry() {   // nur die falschen Aufgaben; zählt nicht für Bestwerte
    const qs = shuffle(L.Q.wrong).map(q => Object.assign({}, q, { ok: undefined }));
    L.start({ mode: 'retry', title: 'Falsche nochmal', qs });
  },
  start(o) { L.Q = Object.assign({ i: 0, score: 0, done: false, wrong: [] }, o); L.go('quiz'); },
  quiz() {
    const Q = L.Q, q = Q.qs[Q.i], num = typeof q.answer === 'number';
    let body = `<div class="q">${q.prompt}</div>${q.fig ? `<div class="fig">${q.fig}</div>` : ''}<div class="qs">${q.sub || ''}</div>`;
    if (q.tap) body += `<div class="words">${q.tap.map(([w], k) => `<button class="w" id="w${k}" aria-pressed="false" onclick="L.tap(${k})">${esc(w)}</button>`).join('')}</div><button class="btn" id="chk" onclick="L.answerTap()">Prüfen</button>`;
    else if (q.opts) body += `<div class="opts${q.opts.length < 3 ? ' one' : ''}">${q.opts.map((o, k) => `<button class="opt" id="o${k}" onclick="L.answerChoice(${k})">${esc(o)}</button>`).join('')}</div>`;
    else body += `<input class="ans" id="inp" ${num ? 'inputmode="decimal"' : ''} autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="${q.unit ? 'Antwort in ' + q.unit : 'Antwort…'}">
      ${!num && L.cfg.keys ? `<div class="acc">${L.cfg.keys.map(c => `<button onclick="L.ins('${c}')">${c}</button>`).join('')}</div>` : ''}
      <button class="btn" id="chk" onclick="L.answerType()">Prüfen</button>`;
    return `<button class="back" onclick="{ if (confirm('Übung abbrechen?')) L.go('home'); }">‹ Abbrechen</button>
    <div class="sub">${L.T(q.topic).fokus ? '<span class="tag">⭐ Fokus</span> ' : ''}${esc(Q.title)} · Aufgabe ${Q.i + 1} von ${Q.qs.length} · ${Q.score} richtig</div>
    <div class="progress"><i style="width:${Q.i / Q.qs.length * 100}%"></i></div>
    <div class="card">${body}<div id="fb"></div></div>`;
  },
  afterQuiz() {
    const i = $('#inp'); if (!i) return;
    i.focus(); i.addEventListener('keydown', e => { if (e.key === 'Enter') { if (L.Q.done) L.next(); else L.answerType(); } });
  },
  ins(c) { const i = $('#inp'); if (i.disabled) return; i.value += c; i.focus(); },
  show: q => typeof q.answer === 'number' ? String(q.answer).replace('.', ',') + (q.unit ? ' ' + q.unit : '') : q.answer,
  feedback(ok, q, extra) {
    const Q = L.Q; Q.done = true; q.ok = ok; if (ok) Q.score++; else Q.wrong.push(q);
    const last = Q.i === Q.qs.length - 1;
    $('#fb').innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}">${ok ? '✅ Richtig!' : '❌ Leider falsch'}<span>${q.explain}${extra || ''}</span></div>
      <button class="btn" id="nx" onclick="L.next()">${last ? 'Ergebnis' : 'Weiter'} →</button>`;
    $('#nx').scrollIntoView({ block: 'nearest' });
  },
  answerChoice(k) {
    const Q = L.Q; if (Q.done) return;
    const q = Q.qs[Q.i], ok = q.opts[k] === q.answer;
    document.querySelectorAll('.opt').forEach((b, j) => { b.disabled = true; if (q.opts[j] === q.answer) b.classList.add('right'); });
    if (!ok) $('#o' + k).classList.add('wrong');
    L.feedback(ok, q);
  },
  // Antippen wechselt Groß-/Kleinschreibung des ersten Buchstabens; q.tap = [[gezeigt, richtig], …]
  flip: w => w.replace(/\p{L}/u, c => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()),
  tap(k) {
    if (L.Q.done) return;
    const b = $('#w' + k), on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', on); b.textContent = on ? L.flip(L.Q.qs[L.Q.i].tap[k][0]) : L.Q.qs[L.Q.i].tap[k][0];
  },
  answerTap() {
    const Q = L.Q; if (Q.done) return;
    const q = Q.qs[Q.i]; let ok = true;
    q.tap.forEach(([, right], k) => {
      const b = $('#w' + k), good = b.textContent === right;
      b.disabled = true; if (!good) ok = false;
      if (!good || b.getAttribute('aria-pressed') === 'true') b.classList.add(good ? 'right' : 'wrong');
    });
    $('#chk').style.display = 'none';
    L.feedback(ok, q);
  },
  answerType() {
    const Q = L.Q; if (Q.done) return;
    const q = Q.qs[Q.i], inp = $('#inp'), v = inp.value;
    if (!v.trim()) return;
    // shortcut: parseFloat akzeptiert "28 cm" als 28 (bewusst großzügig), Einheit wird nicht geprüft; strenger machen, falls Einheiten bewertet werden sollen.
    const ok = !!(q.check ? q.check(v) : Math.abs(parseFloat(String(v).replace(',', '.')) - q.answer) < 1e-9);
    inp.disabled = true; $('#chk').style.display = 'none';
    L.feedback(ok, q, ok && q.hint && q.hintIf && q.hintIf(v) ? `<br>💡 ${q.hint}` : '');
    if (!ok) $('#fb').insertAdjacentHTML('afterbegin', `<div class="sub">Deine Antwort: ${esc(v)} · Richtig: ${esc(L.show(q))}</div>`);
  },
  next() {
    const Q = L.Q;
    if (Q.i >= Q.qs.length - 1) {
      const d = L.load();
      if (Q.mode === 'probe') { const k = Q.fokus ? 'bestF' : 'best'; if (d[k] == null || Q.score > d[k]) d[k] = Q.score; L.save(d); }
      else if (Q.mode === 'topic') { d[Q.tid] = Math.max(d[Q.tid] || 0, Q.score); L.save(d); }
      return L.go('result');
    }
    Q.i++; Q.done = false; L.render();
  },
  result() {
    const Q = L.Q, s = Q.score, n = Q.qs.length, r = s / n;
    const msg = r === 1 ? 'Perfekt! 🎉' : r >= .8 ? 'Sehr gut! 👏' : r >= .5 ? 'Weiter so! 💪' : 'Übung macht den Meister 🌱';
    const per = {}; Q.qs.forEach(q => { const o = per[q.topic] || (per[q.topic] = { ok: 0, n: 0 }); o.n++; if (q.ok) o.ok++; });
    const ids = Object.keys(per), rt = id => L.rating(id) ? PROG[L.rating(id) - 1][0] : '';
    const rows = ids.map(id => `<tr><td>${per[id].ok === per[id].n ? '✅' : '⚠️'} ${L.T(id).fokus ? '⭐ ' : ''}${esc(L.T(id).title)}</td><td>${per[id].ok}/${per[id].n}</td><td>${rt(id)}</td><td>${per[id].ok < per[id].n ? `<button class="btn sec sm" onclick="L.startTopic('${id}')">Üben</button>` : ''}</td></tr>`).join('');
    const again = Q.mode === 'probe' ? `L.startProbe(${Q.fokus})` : Q.mode === 'topic' ? `L.startTopic('${Q.tid}')` : `L.go('home')`;
    return `<div class="big">${s} / ${n}</div><div class="q">${msg}</div>
    ${Q.mode === 'topic' ? `<div class="card">${L.rel(Q.tid, s, n)}</div>` : ''}
    ${ids.length > 1 ? `<h2>Ergebnis nach Thema</h2><div class="card"><table class="res" id="breakdown">${rows}</table></div>` : ''}
    ${Q.wrong.length ? `<h2>Nochmal anschauen</h2><div class="card mist">${Q.wrong.map(q => `<div>${q.explain}</div>`).join('')}</div><button class="btn" onclick="L.startRetry()">Falsche nochmal (${Q.wrong.length})</button>` : ''}
    <div class="row"><button class="btn" onclick="${again}">Nochmal 🔁</button><button class="btn sec" onclick="L.go('home')">Übersicht</button></div>`;
  },
};
const lern = (id, cfg) => L.init(id, cfg);
