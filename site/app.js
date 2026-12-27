(function () {
  'use strict';
  const L = window.Logica;
  const SLEUTEL = 'ai-top-10000';
  const COACH = 'ai-top-10000-coach';
  const main = document.getElementById('inhoud');
  const vandaag = () => L.alsDatum(new Date());
  let D, radar, st;

  // ---------- hulpjes ----------
  function el(naam, eig, ...kinderen) {
    const e = document.createElement(naam);
    for (const [k, v] of Object.entries(eig || {})) {
      if (v === false || v == null) continue;
      if (k === 'html') e.innerHTML = v; // alleen voor eigen, vooraf gebouwde lessen
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k in e && typeof v !== 'string') e[k] = v;
      else e.setAttribute(k === 'cls' ? 'class' : k, v === true ? '' : v);
    }
    for (const kind of kinderen.flat(9)) if (kind != null && kind !== false) e.append(kind);
    return e;
  }
  const p = (...k) => el('p', null, ...k);
  const knop = (tekst, onclick, cls) => el('button', { type: 'button', cls: cls || 'knop', onclick }, tekst);
  const naar = (tekst, href, cls) => el('a', { href, cls }, tekst);
  const buiten = (tekst, href) => (/^https:\/\//.test(href) ? el('a', { href, target: '_blank', rel: 'noopener noreferrer' }, tekst) : tekst);
  const mooi = (d) => new Date(d + 'T12:00:00').toLocaleDateString('nl-BE', { day: 'numeric', month: 'long' });
  const meervoud = (n, een, meer) => `${n} ${n === 1 ? een : meer}`;
  function hussel(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  let meldTimer;
  function meld(tekst) { const m = document.getElementById('melding'); m.textContent = tekst; m.className = 'zichtbaar'; clearTimeout(meldTimer); meldTimer = setTimeout(() => { m.className = ''; }, 4500); }

  function laad() {
    try { return L.controleer(JSON.parse(localStorage.getItem(SLEUTEL))) || L.leeg(); } catch (e) { return L.leeg(); }
  }
  function bewaar() {
    st.gewijzigd = new Date().toISOString(); plan();
    try { localStorage.setItem(SLEUTEL, JSON.stringify(st)); return true; } catch (e) { meld('Bewaren lukt niet. Sta opslag toe in je browser of maak een back-up.'); return false; }
  }
  // ---------- automatisch bewaren op GitHub ----------
  const SLEUTELPLEK = 'ai-top-10000-sleutel';
  let wekker, bezig = false, synctekst = '';
  function koppeling() {
    try { const repo = localStorage.getItem(COACH), sleutel = localStorage.getItem(SLEUTELPLEK); return repo && sleutel ? { repo, sleutel } : null; } catch (e) { return null; }
  }
  const klant = (k) => Sync.maak({ repo: k.repo, sleutel: k.sleutel, logica: L, fetch: (u, o) => fetch(u, o) });
  function plan() { if (koppeling()) { clearTimeout(wekker); wekker = setTimeout(synchroniseer, 15000); } }
  function zegSync(t) { synctekst = t; const v = document.getElementById('syncstand'); if (v) v.textContent = t; }
  async function synchroniseer() {
    const k = koppeling(); if (!k || bezig) return;
    clearTimeout(wekker); bezig = true; zegSync('Bezig met bewaren op GitHub.');
    const voor = Sync.vast(st);
    try {
      const nieuw = await klant(k).gelijk(JSON.parse(JSON.stringify(st)), vandaag());
      const intussen = Sync.vast(st) !== voor;
      if (Sync.vast(nieuw) !== voor) {
        st = intussen ? L.voegSamen(st, nieuw) : nieuw;
        localStorage.setItem(SLEUTEL, JSON.stringify(st));
        if (/^#?\/?$/.test(location.hash)) teken();
      }
      zegSync(`Bewaard op GitHub om ${new Date().toLocaleTimeString('nl-BE', { hour: '2-digit', minute: '2-digit' })}.`);
      if (intussen) plan();
    } catch (e) { zegSync(`Bewaren op GitHub lukte niet. ${e instanceof TypeError ? 'Geen verbinding.' : e.message} Alles staat nog wel in deze browser.`); }
    bezig = false;
  }
  const actief = () => { st.dagen[vandaag()] = 1; };
  const les = (nr) => D.lessen.find((l) => l.nr === nr);
  const fase = (nr) => D.fasen.find((f) => f.nr === nr);
  const vraagVan = (id) => { const nr = Number(id.slice(1).split('-')[0]); const l = les(nr); return l && l.vragen.find((v) => v.id === id); };
  async function kopieer(tekst) {
    try { await navigator.clipboard.writeText(tekst); meld('Gekopieerd.'); } catch (e) { meld('Kopiëren lukt niet. Selecteer de tekst zelf.'); }
  }

  // ---------- vragenronde ----------
  function ronde(vak, vragen, opties) {
    const uitslag = (opties.al || []).slice(); let i = uitslag.length;
    function toon() {
      vak.replaceChildren();
      if (i >= vragen.length) { opties.klaar(uitslag, vak); return; }
      const v = vragen[i]; let gekozen = null, zeker = null, nagekeken = false;
      const naamA = 'a' + v.id, naamZ = 'z' + v.id;
      const kijk = el('button', { type: 'button', cls: 'knop', disabled: true, onclick: nakijken }, 'Kijk na');
      const antwoorden = hussel(v.opties.map((t, n) => ({ t, n }))).map((o) => el('label', { cls: 'optie' }, el('input', { type: 'radio', name: naamA, onchange: () => { gekozen = o.n; klaar(); } }), el('span', null, o.t)));
      const zekerheid = [[50, 'Gok'], [75, 'Redelijk zeker'], [95, 'Heel zeker']].map(([w, t]) => el('label', { cls: 'pil' }, el('input', { type: 'radio', name: naamZ, onchange: () => { zeker = w; klaar(); } }), el('span', null, t)));
      const klaar = () => { kijk.disabled = gekozen === null || zeker === null; };
      const kop = el('h2', { tabindex: '-1' }, v.vraag);
      const kaart = el('section', { cls: 'vraag' }, el('p', { cls: 'klein' }, `Vraag ${i + 1} van ${vragen.length}`), el('progress', { cls: 'vol', max: String(vragen.length), value: String(i), 'aria-hidden': 'true' }), kop,
        el('fieldset', null, el('legend', null, 'Jouw antwoord'), antwoorden),
        el('fieldset', { cls: 'rij' }, el('legend', null, 'Hoe zeker ben je?'), zekerheid), kijk, el('p', { cls: 'klein toetsen' }, 'Sneller met toetsen: 1 tot 4 voor je antwoord, G, R of H voor je zekerheid, en Enter.'));
      const toets = (e) => {
        if (!kaart.isConnected) { document.removeEventListener('keydown', toets); return; }
        if (e.ctrlKey || e.metaKey || e.altKey || /^(TEXTAREA|SELECT)$/.test(e.target.tagName) || (e.target.tagName === 'INPUT' && e.target.type !== 'radio')) return;
        const nr = '1234'.indexOf(e.key), z = 'grh'.indexOf(e.key.toLowerCase());
        const doel = e.key.length !== 1 ? null : nr >= 0 ? antwoorden[nr] : z >= 0 ? zekerheid[z] : null;
        if (doel && !nagekeken) { e.preventDefault(); doel.querySelector('input').click(); } else if (e.key === 'Enter' && !nagekeken && !kijk.disabled && !/^(A|BUTTON)$/.test(e.target.tagName)) { e.preventDefault(); nakijken(); }
      };
      document.addEventListener('keydown', toets);
      function nakijken() {
        nagekeken = true; const goed = gekozen === v.goed;
        uitslag.push({ id: v.id, goed, zeker, fase: v.fase });
        L.verwerk(st, v.id, goed, zeker, vandaag()); actief(); if (opties.tussen) opties.tussen(uitslag); bewaar();
        kaart.querySelectorAll('input').forEach((x) => { x.disabled = true; });
        antwoorden.forEach((a) => { const t = a.textContent; if (t === v.opties[v.goed]) { a.classList.add('juist'); a.append(el('b', null, 'juist')); } else if (t === v.opties[gekozen]) { a.classList.add('fout'); a.append(el('b', null, 'jouw keuze')); } });
        const verder = knop(i + 1 < vragen.length ? 'Volgende vraag' : 'Bekijk je uitslag', () => { i++; toon(); });
        kijk.replaceWith(el('div', { cls: 'uitleg', role: 'status' }, el('strong', null, goed ? (zeker === 50 ? 'Juist, maar je gokte. Deze komt terug.' : 'Juist.') : (zeker === 95 ? 'Fout, terwijl je heel zeker was. Dit is een belangrijke.' : 'Niet juist.')), p(v.uitleg), verder));
        verder.focus();
      }
      vak.append(kaart);
      if (i > 0) kop.focus();
    }
    toon();
  }

  // ---------- pagina's ----------
  function route() {
    const nu = L.volgende(st, D.lessen.length);
    return el('div', { cls: 'route', 'aria-hidden': 'true' }, D.lessen.map((l) => {
      const s = L.gehaald(st, l.nr) ? 'af' : l.nr === nu ? 'nu' : L.open(st, l.nr) ? 'open' : 'dicht';
      return el('i', { cls: `h${l.nr} ${s}` });
    }));
  }

  let minuten = 25;
  /** Zet een voorstel om in titel, uitleg en knop. */
  function kaartje(v) {
    if (v.soort === 'instaptest') return v.bij ? ['Maak je instaptest af', `Je was bij vraag ${v.bij + 1} van de 18.`, naar('Ga verder', '#/instaptest', 'knop')] : ['Begin met de instaptest', '18 vragen, zonder AI. Daarna weet je bij welke les je start.', naar('Start de test', '#/instaptest', 'knop')];
    if (v.soort === 'herhaling') return [v.wacht ? `Herhaal ${meervoud(v.wacht, 'vraag', 'vragen')}` : 'Fris 5 vragen op', v.wacht ? 'Je had ze eerder fout of je gokte. Nu ophalen helpt je om ze te onthouden.' : 'Even ophalen wat je al leerde. Zonder terug te kijken.', naar('Start de herhaling', '#/herhaling', 'knop')];
    if (v.soort === 'spel') return ['Vind één fout', 'Lees een korte tekst en kies de zin die niet klopt.', naar('Speel een ronde', '#/oefenen', 'knop')];
    if (v.soort === 'eindbaas') return [`Eindbaas: ${D.bazen[v.nr].titel}`, D.bazen[v.nr].opdracht, naar('Ga de uitdaging aan', `#/eindbaas/${v.nr}`, 'knop')];
    if (v.soort === 'les') return [`Les ${v.nr}: ${les(v.nr).titel}`, les(v.nr).doel, naar(st.lessen[v.nr] ? 'Ga verder met de les' : 'Open de les', `#/les/${v.nr}`, 'knop')];
    return ['Alle lessen gehaald', 'Nu telt wat je naar buiten brengt. Werk aan je plan om de beste te worden in één ding.', naar('Open je plan', '#/nummer1', 'knop')];
  }

  function start() {
    const w = L.week(vandaag()), gedaan = D.lessen.filter((l) => L.gehaald(st, l.nr)).length;
    const doel = el('div', { cls: 'doen', 'aria-live': 'polite' });
    const toon = () => { const [titel, uitleg, actie] = kaartje(L.voorstel(st, minuten, vandaag(), D.lessen.length)); doel.replaceChildren(el('h1', null, titel), p(uitleg), actie); };
    const tijd = el('fieldset', { cls: 'keuze' }, el('legend', null, 'Hoeveel tijd heb je nu?'), [[5, '5 min'], [25, '25 min'], [60, '1 uur']].map(([m, t]) => el('label', null, el('input', { type: 'radio', name: 'tijd', checked: m === minuten, onchange: () => { minuten = m; toon(); } }), el('span', null, t))));
    toon();
    const r = L.reeks(st, vandaag()), pauze = st.pauzes.includes(w), nu = (new Date().getDay() + 6) % 7;
    const maandag = L.plus(vandaag(), -nu);
    const TAKEN = [[[0], 'Maandag', ['Lees de ', naar('radar', '#/radar'), ' en kies hoogstens 3 dingen.']], [[1, 2, 3], 'Dinsdag tot donderdag', ['Eén les en één opdracht. Eerst zelf proberen.']], [[4], 'Vrijdag', ['5 vragen ', naar('herhalen', '#/herhaling'), ', zonder AI.']], [[5, 6], 'Weekend', ['Maak je ', naar('weekverslag', '#/verslag'), ' en kies één taak voor volgende week.']]];
    const heeft = st.antwoorden.length > 0, niv = L.niveau(st);
    return ['AI Top 10.000', el('div', null,
      el('section', { cls: 'top' }, el('div', null, tijd, doel),
        el('div', null, route(), el('p', { cls: 'klein' }, `${gedaan} van de ${D.lessen.length} lessen gehaald.`, L.vrijgesteld(st) ? ` Fase 1 tot ${L.vrijgesteld(st)} mag je overslaan.` : ''))),
      L.backupNodig(st, vandaag()) && !koppeling() ? p('Je voortgang staat alleen in deze browser. ', naar('Maak een back-up of zet automatisch bewaren aan', '#/instellingen'), '.') : null,
      el('section', { cls: 'twee' },
        el('div', null, el('h2', null, 'Deze week'),
          el('ol', { cls: 'dagen' }, ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'].map((d, i) => { const aan = !!st.dagen[L.plus(maandag, i)]; return el('li', { cls: `${aan ? 'aan' : ''} ${i === nu ? 'nu' : ''}` }, el('span', { 'aria-hidden': 'true' }, d), el('span', { cls: 'verborgen' }, `${d}: ${aan ? 'geoefend' : 'niet geoefend'}${i === nu ? ', vandaag' : ''}`)); })),
          el('ol', { cls: 'week' }, TAKEN.map(([dagen, naam, tekst]) => el('li', { cls: dagen.includes(nu) ? 'nu' : '' }, el('b', null, naam, dagen.includes(nu) ? el('span', { cls: 'merkje' }, 'vandaag') : null), el('span', null, tekst)))),
          p(r ? `Je reeks: ${meervoud(r, 'week', 'weken')}. ` : 'Je reeks start zodra je één vraag beantwoordt. ', pauze ? 'Deze week staat op pauze. ' : '', knop(pauze ? 'Haal de pauze weg' : 'Pauzeer deze week', () => { st.pauzes = pauze ? st.pauzes.filter((x) => x !== w) : st.pauzes.concat(w); bewaar(); teken(); }, 'link'))),
        el('div', null, el('h2', null, niv ? `Niveau ${niv}: ${D.nummer1.niveaus[niv - 1].naam}` : 'Je weg naar de top'), niv < 5 ? p(`Volgend niveau: ${D.nummer1.niveaus[niv].naam}. Nodig: ${D.nummer1.niveaus[niv].eis.toLowerCase()}.`) : p('Je hebt alle niveaus gehaald. Blijf meten en publiceren.'),
          st.bewijs.length ? el('ul', { cls: 'kaal' }, [['taken', 'Eigen testtaken', 50], ['gebruikers', 'Echte gebruikers', 10], ['bijdragen', 'Aanvaarde bijdragen', 3], ['kaggle', 'Kaggle-wedstrijden', 2]].map(([s, t, d]) => el('li', null, balk(L.telBewijs(st, s), d, t)))) : p('Commits en likes tellen niet. Wel: testtaken, echte gebruikers en aanvaarde bijdragen.'),
          el('p', null, naar('Voeg bewijs toe', '#/bewijs'), ' of ', naar('bekijk het plan', '#/nummer1'), '.'))),
      heeft ? el('section', { cls: 'twee' },
        el('div', null, el('h2', null, 'Wat je kunt'), el('ul', { cls: 'kaal' }, D.fasen.map((f) => {
          const a = st.antwoorden.filter((x) => (x.id[0] === 'L' ? Math.ceil(Number(x.id.slice(1).split('-')[0]) / 4) : Number(x.id.slice(1).split('-')[0])) === f.nr).slice(-20);
          return el('li', null, a.length ? balk(a.reduce((s, x) => s + x.g, 0), a.length, f.naam, 'juist') : el('span', { cls: 'balkkop' }, el('b', null, f.naam), el('span', { cls: 'klein' }, 'nog geen vragen')));
        }))),
        el('div', null, el('h2', null, 'Ken je je eigen grenzen?'), p('Als je "heel zeker" bent, hoor je bijna altijd juist te zijn.'),
          el('ul', { cls: 'kaal' }, L.kalibratie(st).filter((k) => k.aantal).map((k) => el('li', null, balk(k.juist, 100, `${{ 50: 'Gok', 75: 'Redelijk zeker', 95: 'Heel zeker' }[k.zeker]} (${meervoud(k.aantal, 'vraag', 'vragen')})`, '% juist'), k.zeker === 95 && k.aantal >= 10 && k.juist < 85 ? 'Je overschat jezelf hier.' : null))),
          el('p', null, naar('Oefen met voorspellen', '#/voorspellen')))) : null)];
  }
  function balk(waarde, doel, naam, eenheid) {
    const stand = eenheid === '% juist' ? `${waarde}% juist` : `${waarde} van ${doel}${eenheid ? ' ' + eenheid : ''}`;
    return el('span', { cls: 'balkkop' }, el('b', null, naam), el('span', { cls: 'klein' }, stand), el('progress', { max: String(doel), value: String(Math.min(waarde, doel)), 'aria-label': `${naam}: ${stand}` }));
  }

  function pad() {
    return ['De route', el('div', null, el('h1', null, 'De route'), p('24 weken lessen, daarna 6 maanden met missies. Een les opent als je de vorige haalt met minstens 4 van de 5 vragen en je de opdracht hebt gedaan.'),
      D.fasen.map((f) => el('section', { cls: 'fase' }, el('h2', null, `Fase ${f.nr}: ${f.naam}`), p(f.belofte),
        el('ol', { cls: 'lessen', start: String((f.nr - 1) * 4 + 1) }, D.lessen.filter((l) => l.fase === f.nr).map((l) => {
          const o = L.open(st, l.nr), g = L.gehaald(st, l.nr);
          return el('li', { cls: g ? 'af' : o ? '' : 'dicht' }, o ? naar(l.titel, `#/les/${l.nr}`) : l.titel, el('span', { cls: 'klein' }, g ? `gehaald, ${st.lessen[l.nr].score}/5` : o ? 'open' : 'nog dicht'));
        })), naar(`Eindbaas: ${D.bazen[f.nr].titel}`, `#/eindbaas/${f.nr}`))),
      el('section', null, el('h2', null, 'Maand 7 tot 12: missies'), el('div', { cls: 'tabel' }, el('table', null, el('thead', null, el('tr', null, ['Maand', 'Missie', 'Bewijs'].map((t) => el('th', { scope: 'col' }, t)))), el('tbody', null, D.missies.map((m) => el('tr', null, el('td', null, String(m.maand)), el('td', null, el('b', null, m.naam), el('br'), m.doel), el('td', null, m.bewijs))))))),
      el('section', null, el('h2', null, 'Wat betekent top 10.000?'), p('Er bestaat geen wereldranglijst van AI-gebruikers. Deze route garandeert dus geen plaats. Je krijgt doelen die anderen kunnen nakijken: een testset, echte gebruikers, aanvaarde bijdragen en Kaggle.'), p('Kaggle is wel telbaar. In april 2025 waren er volgens ', buiten('Wikipedia', 'https://en.wikipedia.org/wiki/Kaggle'), ' 2.973 Masters en 612 Grandmasters op ruim 23 miljoen accounts. Master worden kost waarschijnlijk jaren en meet vooral machine learning.')))];
  }

  function lesPagina(nr) {
    const l = les(nr); if (!l) return nietGevonden();
    if (!L.open(st, nr)) { const n = L.volgende(st, D.lessen.length); return ['Les is nog dicht', el('div', null, el('h1', null, `Les ${nr} is nog dicht`), p('Haal eerst de vorige les. Zo bouw je geen gaten op.'), naar(`Ga naar les ${n}`, `#/les/${n}`, 'knop'))]; }
    const s = st.lessen[nr] || {};
    const zet = (x) => { st.lessen[nr] = Object.assign({}, st.lessen[nr], x); actief(); bewaar(); };
    const stand = el('div', { role: 'status' });
    function status() {
      const n = st.lessen[nr] || {};
      stand.replaceChildren(L.gehaald(st, nr)
        ? el('p', { cls: 'gelukt' }, el('b', null, 'Les gehaald. '), nr < D.lessen.length ? naar(`Door naar les ${nr + 1}`, `#/les/${nr + 1}`) : naar('Bekijk de missies', '#/route'), nr % 4 === 0 ? [' of versla de ', naar('eindbaas', `#/eindbaas/${l.fase}`)] : '')
        : p(`Nog nodig: ${[!n.gedaan && 'de opdracht', !(n.score >= 4) && 'minstens 4 van de 5 vragen juist'].filter(Boolean).join(' en ')}.`));
    }
    const notitie = el('textarea', { id: 'notitie', rows: '4', maxlength: '2000', onchange: (e) => zet({ notitie: e.target.value }) }); notitie.value = s.notitie || '';
    const vink = el('input', { type: 'checkbox', checked: !!s.gedaan, onchange: (e) => { zet({ gedaan: e.target.checked }); status(); } });
    const quiz = el('div');
    const begin = () => ronde(quiz, hussel(l.vragen), { klaar(u) {
      const score = u.filter((x) => x.goed).length; zet({ score: Math.max(score, (st.lessen[nr] || {}).score || 0), datum: vandaag() }); status();
      quiz.replaceChildren(el('section', { cls: 'vraag' }, el('h2', { tabindex: '-1' }, `${score} van de 5 juist`), p(score >= 4 ? 'Goed genoeg om verder te gaan.' : 'Lees de kern nog eens en probeer opnieuw. Je hebt 4 juiste nodig.'), p('Vragen die fout waren of gegokt, komen over een week terug.'), knop('Opnieuw proberen', begin, 'knop licht')));
      quiz.querySelector('h2').focus();
    } });
    quiz.append(p(s.score != null ? `Je beste score: ${s.score} van de 5.` : '5 vragen, zonder AI en zonder terug te kijken.'), knop(s.score != null ? 'Maak de vragen opnieuw' : 'Start de vragen', begin));
    status();
    const artikel = el('article', { cls: 'les' }, el('p', { cls: 'klein' }, naar(`Fase ${l.fase}: ${fase(l.fase).naam}`, '#/route'), ` · les ${nr} van ${D.lessen.length}`), el('h1', null, l.titel), el('p', { cls: 'doel' }, l.doel), el('div', { cls: 'tekst', html: l.html }),
      el('section', null, el('h2', null, 'Jouw opdracht'), el('label', { for: 'notitie' }, 'Wat deed je, en wat leerde je? Zet hier geen geheime gegevens.'), notitie, el('label', { cls: 'vink' }, vink, ' Ik heb de opdracht gedaan en eerst zelf geprobeerd')),
      el('section', null, el('h2', null, 'Test jezelf'), quiz), stand,
      nr === 1 && !L.open(st, 2) ? null : el('p', { cls: 'verder' }, nr > 1 ? naar(`Vorige: ${les(nr - 1).titel}`, `#/les/${nr - 1}`) : null, nr < D.lessen.length && L.open(st, nr + 1) ? naar(`Volgende: ${les(nr + 1).titel}`, `#/les/${nr + 1}`) : null));
    const koppen = [...artikel.querySelectorAll('h2')].map((h) => { h.tabIndex = -1; return el('li', null, knop(h.textContent, () => { h.scrollIntoView(); h.focus({ preventScroll: true }); }, 'link')); });
    return [`Les ${nr}: ${l.titel}`, el('div', { cls: 'metzij' }, artikel, el('nav', { cls: 'zij', 'aria-label': 'In deze les' }, el('b', null, 'In deze les'), el('ol', null, koppen)))];
  }

  function instaptest() {
    const vak = el('div'), bezig = st.instapBezig;
    const uitslag = (u) => { const per = {}; u.forEach((x) => { if (x.goed) per[x.fase] = (per[x.fase] || 0) + 1; }); st.instap = { datum: vandaag(), per, vrij: L.vrijeFasen(per) }; };
    const begin = (al) => ronde(vak, D.instap, { al, tussen(u) { st.instapBezig = u.length < D.instap.length ? u.slice() : []; if (u.length === D.instap.length) uitslag(u); }, klaar(u) {
      const per = st.instap.per;
      const n = L.volgende(st, D.lessen.length);
      vak.replaceChildren(el('section', { cls: 'vraag' }, el('h2', { tabindex: '-1' }, `${u.filter((x) => x.goed).length} van de 18 juist`),
        el('ul', { cls: 'kaal' }, D.fasen.map((f) => el('li', null, el('b', null, f.naam), `: ${per[f.nr] || 0} van 3`))),
        p(st.instap.vrij ? `Je mag de eerste ${meervoud(st.instap.vrij, 'fase', 'fases')} overslaan. Die lessen blijven wel open.` : 'Je start bij les 1. Fase 1 gaat snel als je er al veel van kent.'),
        p('Drie vragen per fase is een ruwe schatting. Voelt een les te moeilijk, ga dan gerust een fase terug.'), n && naar(`Start met les ${n}`, `#/les/${n}`, 'knop')));
      vak.querySelector('h2').focus();
    } });
    vak.append(p('Je krijgt 3 vragen per fase. Heb je een fase helemaal juist, dan mag je die overslaan. Je kunt tussendoor stoppen en later verdergaan. Gebruik geen AI en gok gerust als je het niet weet: geef dat dan ook aan.'), el('div', { cls: 'knoppen' }, bezig.length ? knop(`Ga verder bij vraag ${bezig.length + 1}`, () => begin(bezig)) : null, knop(bezig.length ? 'Begin opnieuw' : st.instap ? 'Doe de test opnieuw' : 'Start de test', () => { st.instapBezig = []; begin([]); }, bezig.length ? 'knop licht' : 'knop')));
    return ['Instaptest', el('div', null, el('h1', null, 'Instaptest'), vak)];
  }

  function herhaling() {
    const wacht = L.klaarVoorHerhaling(st, vandaag()).filter(vraagVan).slice(0, 10);
    const oud = hussel(D.lessen.filter((l) => (st.lessen[l.nr] || {}).score != null).flatMap((l) => l.vragen).filter((v) => !st.fouten[v.id]).map((v) => v.id));
    const ids = wacht.concat(oud.slice(0, Math.max(0, 5 - wacht.length)));
    const vak = el('div'), later = Object.values(st.fouten).filter((f) => f.op > vandaag()).map((f) => f.op).sort();
    if (!ids.length) vak.append(p('Er is nog niets om te herhalen. Maak eerst de vragen van een les.'), naar('Naar de route', '#/route', 'knop'));
    else vak.append(p(`${meervoud(ids.length, 'vraag', 'vragen')}: ${wacht.length} uit je foutenboek en ${ids.length - wacht.length} uit oudere lessen.`), knop('Start', () => ronde(vak, ids.map(vraagVan), { klaar(u) {
      vak.replaceChildren(el('section', { cls: 'vraag' }, el('h2', { tabindex: '-1' }, `${u.filter((x) => x.goed).length} van de ${u.length} juist`), p('Wat juist en zeker was, komt later terug. Wat fout was, over een week.'), naar('Terug naar start', '#/', 'knop'))); vak.querySelector('h2').focus();
    } })));
    return ['Herhalen', el('div', null, el('h1', null, 'Herhalen'), p('Een fout komt terug na 1, 3 en 8 weken. Jezelf testen en leren spreiden behoren tot de ', buiten('best onderbouwde leermethodes', 'https://www.aft.org/ae/fall2013/dunlosky'), '.'), vak, later.length ? el('p', { cls: 'klein' }, `In je foutenboek wachten nog ${later.length}. De eerste komt op ${mooi(later[0])}.`) : null)];
  }

  function oefenen() {
    const vak = el('div');
    let rij = D.vindfout.map((_, i) => i).filter((i) => !(i in st.spel)); if (!rij.length) rij = D.vindfout.map((_, i) => i);
    rij = hussel(rij); let k = 0;
    function toon(focus) {
      const goed = Object.values(st.spel).filter(Boolean).length;
      if (k >= rij.length) { vak.replaceChildren(p(`Alle rondes gespeeld. Je vond er ${goed} van de ${D.vindfout.length} in één keer.`), knop('Speel opnieuw', () => { st.spel = {}; bewaar(); teken(); })); return; }
      const n = rij[k], s = D.vindfout[n], kop = el('h2', { tabindex: '-1' }, s.titel), uit = el('div', { role: 'status' });
      const delen = s.delen.map((t, i) => knop(t, () => {
        const ok = i === s.fout; st.spel[n] = ok ? 1 : 0; actief(); bewaar();
        delen.forEach((b, j) => { b.disabled = true; if (j === s.fout) b.classList.add('juist'); else if (j === i) b.classList.add('fout'); });
        uit.replaceChildren(el('div', { cls: 'uitleg' }, el('strong', null, ok ? 'Gevonden.' : `Niet deze. De fout zit in zin ${s.fout + 1}.`), p(s.uitleg), knop('Volgende ronde', () => { k++; toon(true); })));
      }, 'zin'));
      vak.replaceChildren(el('section', { cls: 'vraag' }, el('p', { cls: 'klein' }, `Nog ${meervoud(rij.length - k, 'ronde', 'rondes')} · ${goed} gevonden`), kop, p(s.context), delen, uit)); if (focus) kop.focus();
    }
    toon(false);
    return ['Oefenen', el('div', null, el('h1', null, 'Vind de fout'), p('In elke tekst zit één zin die niet klopt of te ver gaat. Kies die zin.'), vak,
      el('p', null, naar('Herhaal vragen uit je lessen', '#/herhaling')),
      el('section', null, el('h2', null, 'Code-oefeningen'), p('8 kleine opdrachten in Python, van tokens tot attention. Je computer kijkt ze na, zonder AI en zonder internet.'), el('pre', null, el('code', null, 'git clone https://github.com/phlppgdfry/ai-top-10000\ncd ai-top-10000\npython3 oefen.py        # overzicht\npython3 oefen.py 02     # controleer oefening 2')), p(buiten('Bekijk de oefeningen op GitHub', 'https://github.com/phlppgdfry/ai-top-10000/tree/main/oefeningen'))))];
  }

  function prompts() {
    return ['Prompts', el('div', null, el('h1', null, 'Prompts die werken'), p('Een sjabloon is een begin. Haal weg wat je niet nodig hebt en test het op je eigen werk.'),
      el('section', null, el('h2', null, 'Van zwak naar sterk'), el('div', { cls: 'tabel' }, el('table', null, el('thead', null, el('tr', null, ['Techniek', 'Zwak', 'Sterk'].map((t) => el('th', { scope: 'col' }, t)))), el('tbody', null, D.technieken.map((t) => el('tr', null, el('th', { scope: 'row' }, t.naam), el('td', null, t.zwak), el('td', null, t.sterk)))))), el('p', { cls: 'klein' }, 'In eigen woorden, vooral gebaseerd op de ', buiten('promptgids van Anthropic', D.bronnen[0].items[0].url), '.')),
      el('section', null, el('h2', null, 'Sjablonen'), D.prompts.map((t) => el('details', null, el('summary', null, el('b', null, t.naam), ` ${t.wanneer}`), p(t.waarom), el('pre', { tabindex: '0' }, el('code', null, t.tekst)), knop('Kopieer', () => kopieer(t.tekst), 'knop licht')))))];
  }

  function radarPagina() {
    const soorten = [...new Set(radar.items.map((i) => i.soort))];
    return ['Radar', el('div', null, el('h1', null, 'Radar'), p('Koppen van een paar vaste bronnen, elke maandag automatisch opgehaald. Ze zijn niet nagekeken. Een kop is geen feit: open de bron.'),
      p(el('b', null, 'Je filter: '), 'verandert dit wat ik maandag doe? Zo nee, ga verder. Kies hoogstens 3 dingen.'),
      el('p', { cls: 'klein' }, `Bijgewerkt op ${mooi(radar.bijgewerkt)}.`, radar.mislukt.length ? ` Niet bereikbaar: ${radar.mislukt.join(', ')}.` : ''),
      radar.items.length ? soorten.map((s) => el('section', null, el('h2', null, s), el('ul', { cls: 'kaal' }, radar.items.filter((i) => i.soort === s).map((i) => el('li', { lang: 'en' }, buiten(i.titel, i.url), el('span', { cls: 'klein', lang: 'nl' }, ` ${i.bron}, ${mooi(i.datum)}`)))))) : p('Deze week was er niets nieuws bij deze bronnen.'),
      el('section', null, el('h2', null, 'Goede bronnen om van te leren'), D.bronnen.map((g) => [el('h3', null, g.groep), el('ul', { cls: 'kaal' }, g.items.map((i) => el('li', null, buiten(i.naam, i.url), el('span', { cls: 'klein' }, ` ${i.van}, fase ${i.fase}`), el('br'), i.waarom)))])))];
  }

  // ---------- hulpmiddelen ----------
  const HULP = [
    ['prompts', 'Promptsjablonen', '10 sjablonen en 12 technieken, klaar om te kopiëren.'],
    ['bouwer', 'Promptbouwer', 'Vul een paar vragen in en krijg een heldere opdracht.'],
    ['rekenen', 'Rekenhulp', 'Is model A echt beter? Wat kost een geslaagd antwoord?'],
    ['voorspellen', 'Voorspellen', 'Schrijf op wat je verwacht en kijk later of je gelijk had.'],
    ['radar', 'Radar', 'Elke maandag nieuwe koppen, plus bronnen om van te leren.'],
    ['bewijs', 'Bewijs', 'Je testtaken, gebruikers en bijdragen.'],
    ['verslag', 'Weekverslag', 'Kijk terug en kies één taak voor volgende week.'],
    ['instellingen', 'Instellingen', 'Automatisch bewaren, back-up en coach.'],
  ];
  function hulp() {
    const uit = el('div', { 'aria-live': 'polite' });
    const plat = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const kaal = D.lessen.map((l) => ({ l, tekst: plat(`${l.titel} ${l.doel} ${new DOMParser().parseFromString(l.html, 'text/html').body.textContent}`) }));
    const woord = (w) => el('li', null, el('b', null, w.woord), `: ${w.uitleg} `, L.open(st, w.les) ? naar(`Les ${w.les}`, `#/les/${w.les}`) : el('span', { cls: 'klein' }, `Les ${w.les}`));
    const zoek = el('input', { id: 'zoek', type: 'search', autocomplete: 'off', oninput: () => {
      const q = plat(zoek.value.trim()); if (q.length < 2) { uit.replaceChildren(); return; }
      const w = D.woorden.filter((x) => plat(x.woord + ' ' + x.uitleg).includes(q)).sort((a, b) => plat(b.woord).includes(q) - plat(a.woord).includes(q)).slice(0, 6);
      const ls = kaal.filter((x) => x.tekst.includes(q)).slice(0, 6), pr = D.prompts.filter((x) => plat(`${x.naam} ${x.wanneer}`).includes(q));
      uit.replaceChildren(w.length + ls.length + pr.length ? el('ul', { cls: 'kaal gevonden' }, w.map(woord), ls.map(({ l }) => el('li', null, L.open(st, l.nr) ? naar(`Les ${l.nr}: ${l.titel}`, `#/les/${l.nr}`) : [`Les ${l.nr}: ${l.titel} `, el('span', { cls: 'klein' }, 'nog dicht')])), pr.map((x) => el('li', null, naar(`Sjabloon: ${x.naam}`, '#/prompts')))) : p('Niets gevonden. Probeer een korter woord.'));
    } });
    return ['Hulpmiddelen', el('div', null, el('h1', null, 'Hulpmiddelen'),
      el('div', { cls: 'zoek' }, el('label', { for: 'zoek' }, 'Zoek een begrip, les of sjabloon'), zoek, uit),
      el('ul', { cls: 'hulp' }, HULP.map(([h, t, u]) => el('li', null, naar(t, `#/${h}`), el('span', null, u)))),
      el('details', null, el('summary', null, el('b', null, 'Woordenlijst'), ` ${D.woorden.length} begrippen in gewone taal`), el('ul', { cls: 'kaal' }, D.woorden.map(woord))))];
  }

  function bouwer() {
    const VELDEN = [['resultaat', 'Wat moet er gemaakt worden?', 'Een mail van 100 woorden aan klanten met een late levering', 0], ['wie', 'Voor wie is het?', 'Winkeliers die weinig tijd hebben', 0], ['waarom', 'Waarom heb je het nodig?', 'Ze bellen nu allemaal, en dat kost ons een halve dag', 0], ['materiaal', 'Welk materiaal mag de AI gebruiken?', 'Plak hier je tekst of cijfers, zonder geheime gegevens', 1], ['vorm', 'Welke vorm?', 'Korte alinea\'s, vriendelijk, in het Nederlands', 0], ['grenzen', 'Wat zijn de grenzen?', 'Beloof geen nieuwe leverdatum', 0], ['klaar', 'Wanneer is het klaar?', 'Oorzaak, nieuwe stap en telefoonnummer staan erin', 0]];
    const w = {}, tekst = el('code'), hint = el('p', { 'aria-live': 'polite' }), kop = knop('Kopieer de prompt', () => kopieer(tekst.textContent));
    const ververs = () => { const r = L.bouwPrompt(w); tekst.textContent = r.tekst || 'Begin met wat er gemaakt moet worden.'; kop.disabled = !r.tekst; hint.textContent = !r.tekst ? '' : r.mist.length ? `Sterker met: ${r.mist.join(', ')}.` : 'Doel, lezer, reden en controle staan erin. Goed zo.'; };
    ververs();
    return ['Promptbouwer', el('div', null, terug(), el('h1', null, 'Promptbouwer'), p('Alleen het eerste veld is nodig. Wat je hier typt, wordt niet bewaard.'),
      el('div', { cls: 'bouw' }, el('div', { cls: 'formulier' }, VELDEN.map(([k, t, v, groot]) => [el('label', { for: `b-${k}` }, t), el(groot ? 'textarea' : 'input', { id: `b-${k}`, type: groot ? null : 'text', rows: groot ? '4' : null, placeholder: v, autocomplete: 'off', oninput: (e) => { w[k] = e.target.value; ververs(); } })])),
        el('div', { cls: 'plak' }, el('h2', null, 'Jouw prompt'), el('pre', { tabindex: '0' }, tekst), hint, kop)))];
  }

  function rekenen() {
    const getal = (id, label, waarde, ververs, stap) => [el('label', { for: id }, label), el('input', { id, type: 'number', min: '0', step: stap || '1', value: String(waarde), inputmode: 'decimal', oninput: ververs })];
    const lees = (id) => { const v = document.getElementById(id).value; return v === '' ? NaN : Number(v); };
    const euro = (x) => x.toLocaleString('nl-BE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 4 });
    const blok = (titel, uitleg, velden, reken) => { const uit = el('p', { cls: 'uitkomst', 'aria-live': 'polite' }); const ververs = () => { uit.textContent = reken(); }; const s = el('section', { cls: 'formulier' }, el('h2', null, titel), p(uitleg), el('div', { cls: 'velden' }, velden.map((v) => el('div', null, getal(v[0], v[1], v[2], ververs, v[3])))), uit); setTimeout(() => { if (s.isConnected) ververs(); }); return s; };
    return ['Rekenhulp', el('div', null, terug(), el('h1', null, 'Rekenhulp'),
      blok('Hoe zeker is een testscore?', 'Een kleine test zegt minder dan je denkt.', [['r-goed', 'Aantal juist', 16], ['r-n', 'Aantal taken', 20]], () => { const r = L.wilson(lees('r-goed'), lees('r-n')); return r ? `Score: ${r.score}%. De echte score ligt waarschijnlijk tussen ${r.laag}% en ${r.hoog}%.` : 'Vul hele getallen in, met niet meer juist dan het aantal taken.'; }),
      blok('Houdt een agent het vol?', 'Elke stap moet lukken. We nemen aan dat de stappen los van elkaar staan.', [['r-p', 'Kans per stap in %', 95], ['r-k', 'Aantal stappen', 10]], () => { const r = L.keten(lees('r-p'), lees('r-k')); return r === null ? 'Vul een kans van 0 tot 100 en minstens 1 stap in.' : `Kans dat alles lukt: ongeveer ${r}%.${r < 80 ? ' Bouw een controle tussen de stappen.' : ''}`; }),
      blok('Wat kost een geslaagd antwoord?', 'Een goedkoper model dat vaker faalt, kan duurder zijn. De tijd om fouten te herstellen zit hier niet in.', [['r-ka', 'Model A: prijs per poging', 0.1, 'any'], ['r-pa', 'Model A: geslaagd in %', 50], ['r-kb', 'Model B: prijs per poging', 0.15, 'any'], ['r-pb', 'Model B: geslaagd in %', 90]], () => { const a = L.perSucces(lees('r-ka'), lees('r-pa')), b = L.perSucces(lees('r-kb'), lees('r-pb')); return a === null || b === null ? 'Vul bij allebei een prijs en een percentage boven 0 in.' : `A kost ${euro(a)} per succes en B ${euro(b)}. ${Math.abs(a - b) < 1e-9 ? 'Ze zijn even duur.' : `${a < b ? 'A' : 'B'} is goedkoper.`}`; }))];
  }

  function voorspellen() {
    const t = el('input', { id: 'v-t', type: 'text', maxlength: '160', placeholder: 'Mijn test haalt vrijdag minstens 16 van de 20' });
    const uit = el('output', { for: 'v-k' }, '70%');
    const k = el('input', { id: 'v-k', type: 'range', min: '0', max: '100', step: '5', value: '70', oninput: () => { uit.textContent = `${k.value}%`; } });
    const op = el('input', { id: 'v-op', type: 'date', min: vandaag(), value: L.plus(vandaag(), 7) });
    const b = L.brier(st.voorspellingen), zet = (v, x) => { v.uit = x; actief(); bewaar(); teken(); };
    const rij = (v) => el('li', null, el('b', null, `${v.kans}%`), ` ${v.t} `, el('span', { cls: 'klein' }, v.uit === null ? `op ${mooi(v.op)}` : v.uit ? 'kwam uit' : 'kwam niet uit'), el('div', { cls: 'knoppen' }, v.uit === null && v.op <= vandaag() ? [knop('Kwam uit', () => zet(v, 1), 'knop licht'), knop('Kwam niet uit', () => zet(v, 0), 'knop licht')] : null, knop('Verwijder', () => { st.voorspellingen = st.voorspellingen.filter((x) => x !== v); bewaar(); teken(); }, 'link')));
    const open = st.voorspellingen.filter((v) => v.uit === null).sort((x, y) => x.op.localeCompare(y.op)), af = st.voorspellingen.filter((v) => v.uit !== null).reverse();
    return ['Voorspellen', el('div', null, terug(), el('h1', null, 'Voorspellen'), p('Goed oordelen kun je oefenen. Schrijf vooraf op wat je verwacht en hoe zeker je bent. Kies iets wat je later met ja of nee kunt beantwoorden.'),
      b ? p(el('b', null, `Je score: ${b.score.toLocaleString('nl-BE', { maximumFractionDigits: 2 })}`), ` over ${meervoud(b.aantal, 'voorspelling', 'voorspellingen')}. Lager is beter: 0 is perfect en 0,25 haal je door altijd 50% te zeggen.`, b.aantal < 10 ? ' Vanaf 10 begint dit iets te zeggen.' : '') : null,
      el('section', { cls: 'formulier' }, el('label', { for: 'v-t' }, 'Wat verwacht je?'), t, el('label', { for: 'v-k' }, 'Hoe groot is de kans? ', uit), k, el('label', { for: 'v-op' }, 'Wanneer weet je het?'), op,
        knop('Schrijf op', () => { if (!t.value.trim() || !op.value) { meld('Vul in wat je verwacht en wanneer je het weet.'); return; } st.voorspellingen.push({ t: t.value.trim(), kans: Number(k.value), op: op.value, uit: null }); actief(); bewaar(); teken(); meld('Opgeschreven.'); })),
      open.length ? el('section', null, el('h2', null, 'Nog open'), el('ul', { cls: 'kaal' }, open.map(rij))) : null,
      af.length ? el('section', null, el('h2', null, 'Afgelopen'), el('ul', { cls: 'kaal' }, af.map(rij))) : null)];
  }

  function nummer1() {
    const N = D.nummer1, niv = L.niveau(st);
    const tabel = (koppen, rijen) => el('div', { cls: 'tabel', tabindex: '0', role: 'region', 'aria-label': 'Tabel' }, el('table', null, el('thead', null, el('tr', null, koppen.map((k) => el('th', { scope: 'col' }, k)))), el('tbody', null, rijen.map((r) => el('tr', null, r.map((c, i) => (i ? el('td', null, c) : el('th', { scope: 'row' }, c))))))));
    const naam = el('input', { id: 'n-naam', type: 'text', maxlength: '80', placeholder: 'Schadeclaims bij autotransport' });
    const punten = N.criteria.map(() => 0), uit = el('p', { cls: 'uitkomst', 'aria-live': 'polite' });
    const ververs = () => { const r = L.nicheUitslag(punten); uit.textContent = `${r.totaal} van de 12 punten.${r.zwakste === null ? ' Sterker kan niet. Begin.' : ` Zwakste punt: ${N.criteria[r.zwakste].tip}`}`; };
    ververs();
    return ['Nummer 1', el('div', null, el('h1', null, 'Word nummer 1 in één ding'),
      p('Er is geen lijst met "de beste in AI", dus dat kan niemand bewijzen. Wel kun je de beste zijn in iets kleins dat telbaar is. Kies klein genoeg om te winnen en belangrijk genoeg dat iemand ervoor betaalt.'),
      el('section', null, el('h2', null, 'Waar sta je?'), el('ol', { cls: 'trap' }, N.niveaus.map((x, i) => el('li', { cls: i < niv ? 'af' : i === niv ? 'nu' : '' }, el('b', null, x.naam), el('span', null, x.eis), i < niv ? el('span', { cls: 'merkje' }, 'gehaald') : i === niv ? el('span', { cls: 'merkje' }, 'nu') : null))), p(naar('Voeg bewijs toe', '#/bewijs'), ' om te stijgen.')),
      el('section', null, el('h2', null, 'Waar kun je winnen?'), el('ul', { cls: 'hulp ruim' }, N.arenas.map((a) => el('li', null, el('h3', null, a.naam), [['Gemeten door', a.meet], ['Past bij jou als', a.past], ['Eerste stap', a.start]].map(([k, v]) => p(el('b', null, `${k}: `), v))))), p('Mijn advies: begin met een test in een vak dat je kent. Daar is kennis van binnenuit je voorsprong, en die koop je niet met een duurder model.')),
      el('section', { cls: 'formulier' }, el('h2', null, 'Kies je niche'), p('Vergelijk er minstens drie voor je kiest. Wees streng voor jezelf.'), el('label', { for: 'n-naam' }, 'Welk vak of probleem?'), naam,
        N.criteria.map((c, i) => el('fieldset', { cls: 'keuze breed' }, el('legend', null, c.vraag), ['Nee', 'Beetje', 'Ja'].map((t, w) => el('label', null, el('input', { type: 'radio', name: `n-${i}`, checked: w === 0, onchange: () => { punten[i] = w; ververs(); } }), el('span', null, t))))),
        uit, knop('Bewaar en vergelijk', () => { if (!naam.value.trim()) { meld('Geef je niche eerst een naam.'); naam.focus(); return; } st.niches.push({ naam: naam.value.trim(), punten: punten.slice() }); actief(); bewaar(); teken(); meld('Niche bewaard.'); document.getElementById('niches').scrollIntoView(); }),
        el('div', { id: 'niches' }, st.niches.length ? el('ol', { cls: 'kaal' }, st.niches.map((n) => ({ n, r: L.nicheUitslag(n.punten) })).sort((a, b) => b.r.totaal - a.r.totaal).map(({ n, r }) => el('li', null, balk(r.totaal, 12, n.naam, 'punten'), r.zwakste === null ? null : el('span', { cls: 'klein' }, `Zwakste punt: ${N.criteria[r.zwakste].vraag.toLowerCase()}. `), knop('Verwijder', () => { st.niches = st.niches.filter((x) => x !== n); bewaar(); teken(); }, 'link')))) : null)),
      el('section', null, el('h2', null, 'Je plan voor 12 weken'), p('Reken op ongeveer 4 uur per week. Elke stap eindigt met iets wat je kunt laten zien.'), tabel(['Week', 'Doen', 'Af als'], N.plan.map((x) => [x.week, x.doe, x.af]))),
      el('section', null, el('h2', null, 'Wat de besten anders doen'), tabel(['Veel mensen', 'De besten'], N.verschil.map((x) => [x.veel, x.beste])), el('p', { cls: 'klein' }, 'Dit is advies uit de lessen en geen formule met garantie.')))];
  }
  const terug = () => el('p', { cls: 'klein' }, naar('Hulpmiddelen', '#/hulp'));

  function eindbaas(nr) {
    const b = D.bazen[nr]; if (!b) return nietGevonden();
    const s = st.bazen[nr] || { vink: [], klaar: false };
    const uit = el('div', { role: 'status' });
    const toon = () => uit.replaceChildren(s.klaar ? el('p', { cls: 'gelukt' }, el('b', null, 'Eindbaas verslagen.')) : p(`${s.vink.filter(Boolean).length} van de ${b.criteria.length + 1} voorwaarden gehaald.`));
    const zet = (i, aan) => { for (let j = 0; j <= b.criteria.length; j++) s.vink[j] = !!s.vink[j]; s.vink[i] = aan; s.klaar = s.vink.every(Boolean); st.bazen[nr] = s; actief(); bewaar(); toon(); };
    const tijd = el('b', { role: 'timer' }, '5:00'); let loopt = null;
    const klok = knop('Start 5 minuten', () => {
      if (loopt) { clearInterval(loopt); loopt = null; klok.textContent = 'Start 5 minuten'; tijd.textContent = '5:00'; return; }
      const einde = Date.now() + 300000; klok.textContent = 'Stop';
      loopt = setInterval(() => { const r = Math.max(0, Math.round((einde - Date.now()) / 1000)); tijd.textContent = `${Math.floor(r / 60)}:${String(r % 60).padStart(2, '0')}`; if (!r || !tijd.isConnected) { clearInterval(loopt); loopt = null; klok.textContent = 'Start 5 minuten'; if (tijd.isConnected) meld('De 5 minuten zijn om.'); } }, 250);
    }, 'knop licht');
    const vinkje = (t, i) => el('label', { cls: 'vink' }, el('input', { type: 'checkbox', checked: !!s.vink[i], onchange: (e) => zet(i, e.target.checked) }), ' ', t);
    toon();
    return [`Eindbaas: ${b.titel}`, el('div', null, el('p', { cls: 'klein' }, naar(`Fase ${nr}: ${fase(nr).naam}`, '#/route'), ` · ongeveer ${b.tijd} minuten`), el('h1', null, `Eindbaas: ${b.titel}`), p(b.opdracht),
      el('section', null, el('h2', null, 'Gehaald als'), b.criteria.map(vinkje)),
      el('section', null, el('h2', null, 'Mondeling, zonder AI'), p(b.mondeling), p('Neem jezelf op en luister terug. Waar je vaag wordt, zit je volgende les. ', tijd, ' ', klok), vinkje('Ik kon het 5 minuten helder uitleggen', b.criteria.length)), uit)];
  }

  function bewijs() {
    const NAMEN = { taken: 'Eigen testtaken', gebruikers: 'Echte gebruikers', bijdragen: 'Aanvaarde bijdragen', kaggle: 'Kaggle-wedstrijden' };
    const soort = el('select', { id: 'soort' }, Object.entries(NAMEN).map(([k, t]) => el('option', { value: k }, t)));
    const aantal = el('input', { id: 'aantal', type: 'number', min: '1', max: '1000', value: '1' });
    const titel = el('input', { id: 'titel', type: 'text', maxlength: '160' });
    return ['Bewijs', el('div', null, el('h1', null, 'Bewijs'), p('Voeg alleen toe wat iemand anders zou kunnen nakijken. Zet hier geen namen van klanten.'),
      el('section', { cls: 'formulier' }, el('label', { for: 'soort' }, 'Soort'), soort, el('label', { for: 'aantal' }, 'Aantal'), aantal, el('label', { for: 'titel' }, 'Wat is het? Link of korte omschrijving'), titel,
        knop('Voeg toe', () => { const n = Number(aantal.value); if (!titel.value.trim() || !Number.isInteger(n) || n < 1 || n > 1000) { meld('Vul een omschrijving en een geheel aantal in.'); return; } st.bewijs.push({ soort: soort.value, aantal: n, titel: titel.value.trim(), d: vandaag() }); bewaar(); teken(); meld('Bewijs toegevoegd.'); })),
      st.bewijs.length ? el('ul', { cls: 'kaal' }, st.bewijs.map((b, i) => el('li', null, el('b', null, `${b.aantal} × ${NAMEN[b.soort]}`), ' ', buiten(b.titel, b.titel), ' ', knop('Verwijder', () => { st.bewijs.splice(i, 1); bewaar(); teken(); }, 'link')))) : p('Nog geen bewijs. Je eerste testset van 20 taken telt al.'))];
  }

  function verslag() {
    const veld = (id, t) => { const a = el('textarea', { id, rows: '3', maxlength: '500' }); return [el('label', { for: id }, t), a]; };
    const maak = () => L.weekverslag(st, vandaag(), { af: document.getElementById('af').value, lastig: document.getElementById('lastig').value, volgende: document.getElementById('volg').value });
    const alsTekst = () => '```json\n' + JSON.stringify(maak()) + '\n```';
    let repo = ''; try { repo = localStorage.getItem(COACH) || ''; } catch (e) { /* geen opslag */ }
    const nu = L.weekverslag(st, vandaag(), {});
    return ['Weekverslag', el('div', null, el('h1', null, 'Weekverslag'), p(`Week ${nu.week.slice(6)}: ${meervoud(nu.dezeWeek.vragen, 'vraag', 'vragen')} beantwoord, ${nu.dezeWeek.juist} juist, op ${meervoud(nu.dezeWeek.dagen, 'dag', 'dagen')}.`),
      el('section', { cls: 'formulier' }, veld('af', 'Wat is echt af, en wie gebruikte het?'), veld('lastig', 'Wat snap je nog niet goed?'), veld('volg', 'Wat is de ene taak voor volgende week?'),
        el('div', { cls: 'knoppen' }, repo ? knop('Stuur naar mijn coach', () => {
          const url = `https://github.com/${repo}/issues/new?${new URLSearchParams({ title: `Weekverslag ${nu.week}`, body: alsTekst() })}`;
          if (url.length > 7500) { kopieer(alsTekst()); meld('Te lang voor een link. Het verslag is gekopieerd: plak het in een nieuw issue.'); window.open(`https://github.com/${repo}/issues/new?title=Weekverslag%20${nu.week}`, '_blank', 'noopener'); } else window.open(url, '_blank', 'noopener');
          if (!st.verstuurd.includes(nu.week)) { st.verstuurd.push(nu.week); bewaar(); }
        }) : null, knop('Kopieer het verslag', () => kopieer(alsTekst()), 'knop licht')),
        repo ? p('GitHub opent met een ingevuld bericht. Klik daar nog zelf op ', el('b', null, 'Create'), '. Pas dan is het verstuurd.') : p('Nog geen coach gekoppeld. Dat doe je bij ', naar('instellingen', '#/instellingen'), '.')))];
  }

  function syncBlok() {
    const k = koppeling(); let repo = ''; try { repo = localStorage.getItem(COACH) || ''; } catch (e) { /* geen opslag */ }
    if (k) return el('section', null, el('h2', null, 'Automatisch bewaren staat aan'), p('Je voortgang gaat naar ', el('b', null, k.repo), '. Zet dit ook aan op je andere toestellen, dan lopen ze gelijk.'), el('p', { id: 'syncstand', role: 'status' }, synctekst),
      el('div', { cls: 'knoppen' }, knop('Bewaar nu', synchroniseer), knop('Zet uit en wis de sleutel', () => { try { localStorage.removeItem(SLEUTELPLEK); } catch (e) { /* geen opslag */ } clearTimeout(wekker); synctekst = ''; teken(); meld('De sleutel is uit deze browser gewist.'); }, 'knop licht')));
    const veld = el('input', { id: 'sleutel', type: 'password', autocomplete: 'off', placeholder: 'github_pat_…' });
    const [eigenaar, naam] = repo.split('/');
    const maak = `https://github.com/settings/personal-access-tokens/new?${new URLSearchParams({ name: 'AI Top 10.000', description: 'Bewaart mijn voortgang in één privé-repo', target_name: eigenaar || '', expires_in: '90', contents: 'write' })}`;
    const aan = knop('Zet aan', async () => {
      const s = veld.value.trim();
      if (!Sync.geldigeSleutel(s)) { mis.textContent = 'Dit is geen beperkte sleutel. Die begint met github_pat_.'; return; }
      aan.disabled = true; mis.textContent = 'Even controleren.';
      try { await klant({ repo, sleutel: s }).controleer(); localStorage.setItem(SLEUTELPLEK, s); await synchroniseer(); teken(); meld(synctekst); } catch (e) { mis.textContent = e instanceof TypeError ? 'Geen verbinding met GitHub.' : e.message; aan.disabled = false; }
    });
    const mis = el('p', { cls: 'mis', role: 'alert' });
    return el('section', { cls: 'formulier' }, el('h2', null, 'Automatisch bewaren op GitHub'), p('Zo raak je niets kwijt en werk je verder op je telefoon.'),
      !repo ? p('Vul eerst hieronder je privé-repo in bij Coach.') : [
        el('ol', null, el('li', null, buiten('Maak een sleutel op GitHub', maak), '. Naam, duur en rechten zijn al ingevuld.'), el('li', null, 'Kies bij "Repository access" voor "Only select repositories" en vink dan ', el('b', null, naam), ' aan. Sla dit niet over: anders vindt de sleutel je repo niet.'), el('li', null, 'Kijk of bij "Permissions" staat: Contents, "Read and write".'), el('li', null, 'Klik op "Generate token", kopieer de sleutel en plak hem alleen hier. Deel hem nooit in een chat of mail.')),
        el('label', { for: 'sleutel' }, 'Sleutel'), veld, aan, mis,
        el('p', { cls: 'klein' }, 'De sleutel blijft in deze browser, werkt 90 dagen en opent alleen die ene repo als je stap 2 volgt. Andere sites op hetzelfde webadres (github.io van dezelfde eigenaar) zouden hem kunnen lezen als daar een lek in zit. Doe dit dus alleen op je eigen toestel.')]);
  }

  function instellingen() {
    let repo = ''; try { repo = localStorage.getItem(COACH) || ''; } catch (e) { /* geen opslag */ }
    const veld = el('input', { id: 'coach', type: 'text', placeholder: 'naam/repo', autocomplete: 'off' }); veld.value = repo;
    const bestand = el('input', { id: 'terug', type: 'file', accept: 'application/json', onchange: async (e) => {
      const f = e.target.files[0]; if (!f) return; let n = null; try { n = L.controleer(JSON.parse(await f.text())); } catch (x) { /* geen json */ }
      if (!n) { meld('Dit is geen geldige back-up. Er is niets veranderd.'); return; }
      st = n; if (bewaar()) { teken(); meld('Je voortgang is teruggezet.'); }
    } });
    let zeker = false;
    const wis = knop('Wis alles', () => { if (!zeker) { zeker = true; wis.textContent = 'Klik nog eens om echt alles te wissen'; return; } st = L.leeg(); try { localStorage.removeItem(SLEUTELPLEK); } catch (e) { /* geen opslag */ } bewaar(); teken(); meld('Alles in deze browser is gewist. Een kopie op GitHub blijft staan.'); }, 'knop licht');
    return ['Instellingen', el('div', null, el('h1', null, 'Back-up en instellingen'),
      el('section', null, el('h2', null, 'Back-up'), p('Wis je de browsergegevens, dan ben je je voortgang kwijt. Zet automatisch bewaren aan of maak af en toe een back-up.'), knop('Download back-up', () => { st.backup = vandaag(); bewaar(); const u = URL.createObjectURL(new Blob([JSON.stringify(st)], { type: 'application/json' })); const a = el('a', { href: u, download: `ai-top-10000-${vandaag()}.json` }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); }), el('div', { cls: 'formulier' }, el('label', { for: 'terug' }, 'Zet een back-up terug. Dit vervangt je huidige voortgang.'), bestand)),
      syncBlok(),
      el('section', { cls: 'formulier' }, el('h2', null, 'Coach'), el('label', { for: 'coach' }, 'Privé-repo op GitHub waar je weekverslag naartoe gaat'), veld, knop('Bewaar', () => { const w = veld.value.trim(); if (w && !zetCoach(w)) { meld('Schrijf het als naam/repo.'); return; } if (!w) { try { localStorage.removeItem(COACH); } catch (e) { /* geen opslag */ } } teken(); meld('Bewaard.'); })),
      el('section', null, el('h2', null, 'Opnieuw beginnen'), wis))];
  }
  function zetCoach(w) { if (!/^[A-Za-z0-9-]{1,39}\/[A-Za-z0-9._-]{1,100}$/.test(w)) return false; try { localStorage.setItem(COACH, w); return true; } catch (e) { return false; } }
  const nietGevonden = () => ['Niet gevonden', el('div', null, el('h1', null, 'Deze pagina bestaat niet'), naar('Naar start', '#/', 'knop'))];

  // ---------- navigatie ----------
  const MENU = [['Vandaag', '#/'], ['Route', '#/route'], ['Oefenen', '#/oefenen'], ['Hulp', '#/hulp'], ['Nummer 1', '#/nummer1']];
  const PAGINAS = { '': start, route: pad, instaptest, herhaling, oefenen, prompts, radar: radarPagina, bewijs, verslag, instellingen, hulp, bouwer, rekenen, voorspellen, nummer1, les: lesPagina, eindbaas };
  const HOORT = Object.assign({ les: 'route', eindbaas: 'route', instaptest: 'route', herhaling: 'oefenen' }, Object.fromEntries(HULP.map(([h]) => [h, 'hulp'])));
  function teken(focus) {
    const [naam, nr] = location.hash.replace(/^#\/?/, '').split('/');
    const f = Object.prototype.hasOwnProperty.call(PAGINAS, naam) ? PAGINAS[naam] : nietGevonden;
    const [titel, inhoud] = f(Number(nr));
    document.title = titel === 'AI Top 10.000' ? titel : `${titel} | AI Top 10.000`;
    main.replaceChildren(inhoud);
    const hier = '#/' + (HOORT[naam] || naam);
    document.getElementById('menu').replaceChildren(...MENU.map(([t, h]) => el('a', { href: h, 'aria-current': h === hier ? 'page' : null }, t)));
    if (focus) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
  }

  const haal = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(`${u}: ${r.status}`); return r.json(); });
  Promise.all([haal('data.json'), haal('radar.json')]).then(([d, r]) => {
    D = d; radar = r; D.bazen = Object.fromEntries(D.eindbazen.map((b) => [b.fase, b])); st = laad();
    const c = new URLSearchParams(location.search).get('coach');
    if (c) { if (zetCoach(c)) meld('Je coach is gekoppeld.'); history.replaceState(null, '', location.pathname + location.hash); }
    window.addEventListener('hashchange', () => teken(true));
    window.addEventListener('storage', (e) => { if (e.key === SLEUTEL) { st = laad(); meld('Je voortgang is in een ander tabblad gewijzigd.'); } });
    teken(false);
    synchroniseer();
    document.addEventListener('visibilitychange', () => { if (koppeling()) synchroniseer(); });
  }).catch((e) => { console.error(e); main.replaceChildren(el('h1', null, 'Laden is mislukt'), p('Vernieuw de pagina. Blijft het misgaan, lees de lessen dan op GitHub.')); });
})();
