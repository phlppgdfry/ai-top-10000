/* Rekenregels zonder scherm, zodat ze apart te testen zijn. */
(function (wereld) {
  'use strict';
  const DAG = 86400000;
  const HERHAAL = [7, 21, 56]; // na 1, 3 en 8 weken
  const SOORTEN = ['kaggle', 'taken', 'gebruikers', 'bijdragen'];

  const leeg = () => ({ v: 1, instap: null, instapBezig: [], backup: null, lessen: {}, antwoorden: [], fouten: {}, dagen: {}, pauzes: [], bewijs: [], spel: {}, bazen: {}, verstuurd: [], voorspellingen: [], niches: [], gewijzigd: null });
  const alsDatum = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const utc = (s) => { const [j, m, d] = s.split('-').map(Number); return new Date(Date.UTC(j, m - 1, d)); };
  const plus = (s, n) => new Date(utc(s).getTime() + n * DAG).toISOString().slice(0, 10);

  function week(s) { // ISO-week: de week van de donderdag
    const d = utc(s);
    d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
    const jaar = d.getUTCFullYear();
    const nr = Math.ceil(((d - Date.UTC(jaar, 0, 1)) / DAG + 1) / 7);
    return `${jaar}-W${String(nr).padStart(2, '0')}`;
  }

  function reeks(st, vandaag) {
    const actief = new Set(Object.keys(st.dagen).map(week));
    const pauze = new Set(st.pauzes);
    let n = 0;
    for (let i = 0, d = vandaag; i < 520; i++, d = plus(d, -7)) {
      const w = week(d);
      if (actief.has(w)) n++;
      else if (i > 0 && !pauze.has(w)) break; // de lopende week kan nog
    }
    return n;
  }

  const gehaald = (st, nr) => { const l = st.lessen[nr]; return !!(l && l.score >= 4 && l.gedaan); };
  const vrijgesteld = (st) => (st.instap ? st.instap.vrij : 0);
  const open = (st, nr) => nr <= vrijgesteld(st) * 4 + 1 || gehaald(st, nr) || gehaald(st, nr - 1);
  function volgende(st, aantal) {
    for (let nr = vrijgesteld(st) * 4 + 1; nr <= aantal; nr++) if (!gehaald(st, nr)) return nr;
    return null;
  }

  // Alleen aaneengesloten foutloze fases vanaf fase 1 mag je overslaan. De laatste fase nooit.
  function vrijeFasen(perFase) {
    let n = 0;
    while (n < 5 && perFase[n + 1] === 3) n++;
    return n;
  }

  function verwerk(st, id, goed, zeker, vandaag) {
    st.antwoorden.push({ id, g: goed ? 1 : 0, z: zeker, d: vandaag });
    if (id[0] !== 'L') return;
    const f = st.fouten[id];
    if (goed && zeker > 50) {
      if (!f || f.op > vandaag) return;
      const stap = f.stap + 1;
      if (stap >= HERHAAL.length) delete st.fouten[id];
      else st.fouten[id] = { stap, op: plus(vandaag, HERHAAL[stap]) };
    } else {
      st.fouten[id] = { stap: 0, op: plus(vandaag, HERHAAL[0]) };
    }
  }

  const klaarVoorHerhaling = (st, vandaag) => Object.keys(st.fouten).filter((id) => st.fouten[id].op <= vandaag).sort((a, b) => st.fouten[a].op.localeCompare(st.fouten[b].op));

  function kalibratie(st) {
    return [50, 75, 95].map((z) => {
      const a = st.antwoorden.filter((x) => x.z === z);
      return { zeker: z, aantal: a.length, juist: a.length ? Math.round((100 * a.reduce((s, x) => s + x.g, 0)) / a.length) : null };
    });
  }

  function weekverslag(st, vandaag, tekst) {
    const w = week(vandaag);
    const dezeWeek = st.antwoorden.filter((a) => week(a.d) === w);
    return {
      v: 1, week: w, datum: vandaag, vrij: vrijgesteld(st),
      lessen: Object.keys(st.lessen).filter((n) => gehaald(st, n)).map(Number).sort((a, b) => a - b),
      dezeWeek: { vragen: dezeWeek.length, juist: dezeWeek.reduce((s, a) => s + a.g, 0), dagen: Object.keys(st.dagen).filter((d) => week(d) === w).length, pauze: st.pauzes.includes(w) },
      foutenOpen: Object.keys(st.fouten).length, reeks: reeks(st, vandaag),
      kalibratie: kalibratie(st), bazen: Object.keys(st.bazen).filter((f) => st.bazen[f].klaar).map(Number),
      bewijs: Object.fromEntries(SOORTEN.map((s) => [s, telBewijs(st, s)])),
      tekst: { af: String(tekst.af || '').slice(0, 500), lastig: String(tekst.lastig || '').slice(0, 500), volgende: String(tekst.volgende || '').slice(0, 500) },
    };
  }

  // Pas zeuren als er iets te verliezen is: 20 antwoorden, en 30 dagen geen back-up.
  const backupNodig = (st, vandaag) => st.antwoorden.length >= 20 && (!st.backup || plus(st.backup, 30) <= vandaag);

  /** Wat past er in de tijd die je nu hebt? */
  function voorstel(st, minuten, vandaag, aantal) {
    const wacht = klaarVoorHerhaling(st, vandaag).length, nr = volgende(st, aantal);
    const begonnen = Object.values(st.lessen).some((l) => l.score != null);
    if (minuten <= 5) return wacht || begonnen ? { soort: 'herhaling', wacht } : { soort: 'spel' };
    if (!st.instap && !begonnen) return { soort: 'instaptest', bij: st.instapBezig.length };
    if (minuten < 60 && wacht >= 5) return { soort: 'herhaling', wacht };
    if (minuten >= 60) {
      for (let f = 1; f <= aantal / 4; f++) {
        const klaar = [3, 2, 1, 0].every((i) => gehaald(st, f * 4 - i));
        if (klaar && !(st.bazen[f] && st.bazen[f].klaar)) return { soort: 'eindbaas', nr: f };
      }
    }
    return nr ? { soort: 'les', nr } : { soort: 'nummer1' };
  }

  const telBewijs = (st, soort) => st.bewijs.filter((b) => b.soort === soort).reduce((s, b) => s + b.aantal, 0);
  /** Hoogste niveau waarvan ook alle vorige gehaald zijn (0 tot 5). */
  function niveau(st) {
    const n = Object.fromEntries(SOORTEN.map((s) => [s, telBewijs(st, s)]));
    const eisen = [
      vrijgesteld(st) >= 1 || [1, 2, 3, 4].every((i) => gehaald(st, i)),
      n.taken >= 20, n.gebruikers >= 10, n.bijdragen >= 3 || n.kaggle >= 2,
      n.taken >= 50 && n.gebruikers >= 50 && n.bijdragen >= 3,
    ];
    const mis = eisen.indexOf(false);
    return mis < 0 ? 5 : mis;
  }

  // ---------- rekenhulp ----------
  /** 95%-interval van Wilson, in hele procenten. */
  function wilson(goed, n) {
    if (!Number.isInteger(goed) || !Number.isInteger(n) || n < 1 || goed < 0 || goed > n) return null;
    const z = 1.96, f = goed / n, d = 1 + z * z / n, m = (f + z * z / (2 * n)) / d;
    const b = (z * Math.sqrt(f * (1 - f) / n + z * z / (4 * n * n))) / d;
    return { score: Math.round(100 * f), laag: Math.round(100 * Math.max(0, m - b)), hoog: Math.round(100 * Math.min(1, m + b)) };
  }
  const keten = (procent, stappen) => (procent >= 0 && procent <= 100 && Number.isInteger(stappen) && stappen >= 1 ? Math.round(100 * (procent / 100) ** stappen) : null);
  const perSucces = (kosten, procent) => (kosten >= 0 && procent > 0 && procent <= 100 ? kosten / (procent / 100) : null);
  /** Brier-score: 0 is perfect, 0,25 is altijd 50% zeggen. */
  function brier(lijst) {
    const af = lijst.filter((v) => v.uit !== null);
    return af.length ? { aantal: af.length, score: af.reduce((s, v) => s + (v.kans / 100 - v.uit) ** 2, 0) / af.length } : null;
  }
  function nicheUitslag(punten) {
    const totaal = punten.reduce((a, b) => a + b, 0);
    return { totaal, zwakste: totaal === punten.length * 2 ? null : punten.indexOf(Math.min(...punten)) };
  }
  /** Zet de velden om in een prompt. Lege velden vallen weg. */
  function bouwPrompt(v) {
    const t = Object.fromEntries(['resultaat', 'wie', 'waarom', 'materiaal', 'vorm', 'grenzen', 'klaar'].map((k) => [k, String(v[k] || '').trim()]));
    if (!t.resultaat) return { tekst: '', mist: ['het resultaat'] };
    const delen = [];
    if (t.materiaal) delen.push(`<materiaal>\n${t.materiaal}\n</materiaal>`);
    delen.push(`Maak: ${t.resultaat}`);
    if (t.wie) delen.push(`Voor: ${t.wie}`);
    if (t.waarom) delen.push(`Waarom: ${t.waarom}`);
    if (t.vorm) delen.push(`Vorm: ${t.vorm}`);
    if (t.grenzen) delen.push(`Grenzen: ${t.grenzen}`);
    if (t.klaar) delen.push(`Het is klaar als: ${t.klaar}`);
    delen.push(t.materiaal ? 'Gebruik alleen het materiaal hierboven. Ontbreekt er iets? Zeg dan wat, en raad niet.' : 'Weet je iets niet zeker? Zeg dat dan, en raad niet.');
    const mist = [['wie', 'voor wie het is'], ['waarom', 'waarom je het nodig hebt'], ['klaar', 'wanneer het klaar is']].filter(([k]) => !t[k]).map(([, n]) => n);
    return { tekst: delen.join('\n\n'), mist };
  }

  // ---------- twee toestellen samenvoegen ----------
  /** Wat alleen kan groeien wordt samengevoegd. Bij de rest wint de laatst gewijzigde kant. */
  function voegSamen(a, b) {
    const kopie = (x) => JSON.parse(JSON.stringify(x));
    const [nieuw, oud] = (a.gewijzigd || '') >= (b.gewijzigd || '') ? [a, b] : [b, a];
    const r = kopie(nieuw), o = kopie(oud);
    for (const [nr, l] of Object.entries(o.lessen)) {
      const n = r.lessen[nr] || {}, score = Math.max(n.score == null ? -1 : n.score, l.score == null ? -1 : l.score);
      r.lessen[nr] = Object.assign({}, l, n, score >= 0 ? { score } : {});
    }
    const sleutel = (x) => [x.id, x.g, x.z, x.d].join('|'), over = {};
    r.antwoorden.forEach((x) => { over[sleutel(x)] = (over[sleutel(x)] || 0) + 1; });
    o.antwoorden.forEach((x) => { const s = sleutel(x); if (over[s]) over[s]--; else r.antwoorden.push(x); });
    r.antwoorden.sort((x, y) => x.d.localeCompare(y.d));
    r.dagen = Object.assign(o.dagen, r.dagen);
    r.spel = Object.assign(o.spel, r.spel);
    r.bazen = Object.assign(o.bazen, r.bazen);
    r.verstuurd = [...new Set(o.verstuurd.concat(r.verstuurd))];
    r.instap = r.instap || o.instap;
    if (r.instap && !nieuw.instap) r.instapBezig = [];
    return r;
  }

  const isDatum = (s) => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s);
  const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  /** Geeft een geldige kopie terug, of null. Een back-up kan van overal komen. */
  function controleer(x) {
    if (!isObj(x) || x.v !== 1) return null;
    const s = Object.assign(leeg(), x);
    const goed = ['lessen', 'fouten', 'dagen', 'spel', 'bazen'].every((k) => isObj(s[k]))
      && ['antwoorden', 'pauzes', 'bewijs', 'verstuurd', 'instapBezig', 'voorspellingen', 'niches'].every((k) => Array.isArray(s[k]))
      && s.antwoorden.every((a) => isObj(a) && typeof a.id === 'string' && isDatum(a.d) && [0, 1].includes(a.g) && [50, 75, 95].includes(a.z))
      && Object.values(s.fouten).every((f) => isObj(f) && [0, 1, 2].includes(f.stap) && isDatum(f.op))
      && Object.values(s.lessen).every(isObj) && Object.values(s.bazen).every((b) => isObj(b) && Array.isArray(b.vink))
      && Object.keys(s.dagen).every(isDatum)
      && s.bewijs.every((b) => isObj(b) && SOORTEN.includes(b.soort) && Number.isInteger(b.aantal) && b.aantal > 0 && typeof b.titel === 'string')
      && (s.gewijzigd === null || (typeof s.gewijzigd === 'string' && s.gewijzigd.length < 40))
      && s.voorspellingen.every((x) => isObj(x) && typeof x.t === 'string' && Number.isInteger(x.kans) && x.kans >= 0 && x.kans <= 100 && isDatum(x.op) && [null, 0, 1].includes(x.uit))
      && s.niches.every((x) => isObj(x) && typeof x.naam === 'string' && Array.isArray(x.punten) && x.punten.length === 6 && x.punten.every((y) => [0, 1, 2].includes(y)))
      && (s.backup === null || isDatum(s.backup))
      && s.instapBezig.length < 18 && s.instapBezig.every((a) => isObj(a) && typeof a.id === 'string' && typeof a.goed === 'boolean' && Number.isInteger(a.fase))
      && (s.instap === null || (isObj(s.instap) && Number.isInteger(s.instap.vrij) && s.instap.vrij >= 0 && s.instap.vrij <= 5));
    return goed ? s : null;
  }

  const api = { HERHAAL, SOORTEN, leeg, alsDatum, plus, week, reeks, gehaald, vrijgesteld, open, volgende, vrijeFasen, verwerk, klaarVoorHerhaling, kalibratie, weekverslag, backupNodig, voorstel, telBewijs, niveau, wilson, keten, perSucces, brier, nicheUitslag, bouwPrompt, voegSamen, controleer };
  if (typeof module !== 'undefined') module.exports = api;
  else wereld.Logica = api;
})(typeof window === 'undefined' ? globalThis : window);
