/* Rekenregels zonder scherm, zodat ze apart te testen zijn. */
(function (wereld) {
  'use strict';
  const DAG = 86400000;
  const HERHAAL = [7, 21, 56]; // na 1, 3 en 8 weken
  const SOORTEN = ['kaggle', 'taken', 'gebruikers', 'bijdragen'];

  const leeg = () => ({ v: 1, instap: null, instapBezig: [], backup: null, lessen: {}, antwoorden: [], fouten: {}, dagen: {}, pauzes: [], bewijs: [], spel: {}, bazen: {}, verstuurd: [] });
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
    const tel = (soort) => st.bewijs.filter((b) => b.soort === soort).reduce((s, b) => s + b.aantal, 0);
    return {
      v: 1, week: w, datum: vandaag, vrij: vrijgesteld(st),
      lessen: Object.keys(st.lessen).filter((n) => gehaald(st, n)).map(Number).sort((a, b) => a - b),
      dezeWeek: { vragen: dezeWeek.length, juist: dezeWeek.reduce((s, a) => s + a.g, 0), dagen: Object.keys(st.dagen).filter((d) => week(d) === w).length, pauze: st.pauzes.includes(w) },
      foutenOpen: Object.keys(st.fouten).length, reeks: reeks(st, vandaag),
      kalibratie: kalibratie(st), bazen: Object.keys(st.bazen).filter((f) => st.bazen[f].klaar).map(Number),
      bewijs: Object.fromEntries(SOORTEN.map((s) => [s, tel(s)])),
      tekst: { af: String(tekst.af || '').slice(0, 500), lastig: String(tekst.lastig || '').slice(0, 500), volgende: String(tekst.volgende || '').slice(0, 500) },
    };
  }

  // Pas zeuren als er iets te verliezen is: 20 antwoorden, en 30 dagen geen back-up.
  const backupNodig = (st, vandaag) => st.antwoorden.length >= 20 && (!st.backup || plus(st.backup, 30) <= vandaag);

  const isDatum = (s) => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s);
  const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  /** Geeft een geldige kopie terug, of null. Een back-up kan van overal komen. */
  function controleer(x) {
    if (!isObj(x) || x.v !== 1) return null;
    const s = Object.assign(leeg(), x);
    const goed = ['lessen', 'fouten', 'dagen', 'spel', 'bazen'].every((k) => isObj(s[k]))
      && ['antwoorden', 'pauzes', 'bewijs', 'verstuurd', 'instapBezig'].every((k) => Array.isArray(s[k]))
      && s.antwoorden.every((a) => isObj(a) && typeof a.id === 'string' && isDatum(a.d) && [0, 1].includes(a.g) && [50, 75, 95].includes(a.z))
      && Object.values(s.fouten).every((f) => isObj(f) && [0, 1, 2].includes(f.stap) && isDatum(f.op))
      && Object.values(s.lessen).every(isObj) && Object.values(s.bazen).every((b) => isObj(b) && Array.isArray(b.vink))
      && Object.keys(s.dagen).every(isDatum)
      && s.bewijs.every((b) => isObj(b) && SOORTEN.includes(b.soort) && Number.isInteger(b.aantal) && b.aantal > 0 && typeof b.titel === 'string')
      && (s.backup === null || isDatum(s.backup))
      && s.instapBezig.length < 18 && s.instapBezig.every((a) => isObj(a) && typeof a.id === 'string' && typeof a.goed === 'boolean' && Number.isInteger(a.fase))
      && (s.instap === null || (isObj(s.instap) && Number.isInteger(s.instap.vrij) && s.instap.vrij >= 0 && s.instap.vrij <= 5));
    return goed ? s : null;
  }

  const api = { HERHAAL, SOORTEN, leeg, alsDatum, plus, week, reeks, gehaald, vrijgesteld, open, volgende, vrijeFasen, verwerk, klaarVoorHerhaling, kalibratie, weekverslag, backupNodig, controleer };
  if (typeof module !== 'undefined') module.exports = api;
  else wereld.Logica = api;
})(typeof window === 'undefined' ? globalThis : window);
