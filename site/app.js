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
    try { localStorage.setItem(SLEUTEL, JSON.stringify(st)); return true; } catch (e) { meld('Bewaren lukt niet. Sta opslag toe in je browser of maak een back-up.'); return false; }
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
      const v = vragen[i]; let gekozen = null, zeker = null;
      const naamA = 'a' + v.id, naamZ = 'z' + v.id;
      const kijk = el('button', { type: 'button', cls: 'knop', disabled: true, onclick: nakijken }, 'Kijk na');
      const antwoorden = hussel(v.opties.map((t, n) => ({ t, n }))).map((o) => el('label', { cls: 'optie' }, el('input', { type: 'radio', name: naamA, onchange: () => { gekozen = o.n; klaar(); } }), el('span', null, o.t)));
      const zekerheid = [[50, 'Gok'], [75, 'Redelijk zeker'], [95, 'Heel zeker']].map(([w, t]) => el('label', { cls: 'pil' }, el('input', { type: 'radio', name: naamZ, onchange: () => { zeker = w; klaar(); } }), el('span', null, t)));
      const klaar = () => { kijk.disabled = gekozen === null || zeker === null; };
      const kop = el('h2', { tabindex: '-1' }, v.vraag);
      const kaart = el('section', { cls: 'vraag' }, el('p', { cls: 'klein' }, `Vraag ${i + 1} van ${vragen.length}`), kop,
        el('fieldset', null, el('legend', null, 'Jouw antwoord'), antwoorden),
        el('fieldset', { cls: 'rij' }, el('legend', null, 'Hoe zeker ben je?'), zekerheid), kijk);
      function nakijken() {
        const goed = gekozen === v.goed;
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

  function start() {
    const nu = L.volgende(st, D.lessen.length), wacht = L.klaarVoorHerhaling(st, vandaag()), w = L.week(vandaag());
    const gedaan = D.lessen.filter((l) => L.gehaald(st, l.nr)).length;
    let titel, uitleg, actie;
    if (!st.instap && !gedaan) { titel = 'Begin met de instaptest'; uitleg = '18 vragen, ongeveer 15 minuten, zonder AI. Daarna weet je bij welke les je start.'; actie = naar('Start de test', '#/instaptest', 'knop'); }
    else if (wacht.length) { titel = `Herhaal eerst ${meervoud(wacht.length, 'vraag', 'vragen')}`; uitleg = 'Je had ze eerder fout of je gokte. Nu ophalen helpt je om ze te onthouden.'; actie = naar('Start de herhaling', '#/herhaling', 'knop'); }
    else if (nu) { titel = `Les ${nu}: ${les(nu).titel}`; uitleg = les(nu).doel; actie = naar(st.lessen[nu] ? 'Ga verder met de les' : 'Open de les', `#/les/${nu}`, 'knop'); }
    else { titel = 'Alle lessen gehaald'; uitleg = 'Nu telt wat je naar buiten brengt. Kies je missie voor deze maand.'; actie = naar('Bekijk de missies', '#/route', 'knop'); }
    const r = L.reeks(st, vandaag()), pauze = st.pauzes.includes(w);
    const tel = (s) => st.bewijs.filter((b) => b.soort === s).reduce((a, b) => a + b.aantal, 0);
    return ['AI Top 10.000', el('div', null,
      el('section', { cls: 'top' },
        el('div', null, el('h1', null, titel), p(uitleg), actie),
        el('div', null, route(), el('p', { cls: 'klein' }, `${gedaan} van de ${D.lessen.length} lessen gehaald.`, L.vrijgesteld(st) ? ` Fase 1 tot ${L.vrijgesteld(st)} mag je overslaan.` : ''))),
      L.backupNodig(st, vandaag()) ? p('Je voortgang staat alleen in deze browser. ', naar('Maak een back-up', '#/instellingen'), '.') : null,
      el('section', null, el('h2', null, 'Deze week'),
        el('ol', { cls: 'week' },
          el('li', null, el('b', null, 'Maandag'), ' Lees de ', naar('radar', '#/radar'), ' en kies hoogstens 3 dingen.'),
          el('li', null, el('b', null, 'Dinsdag tot donderdag'), ' Eén les, één opdracht. Eerst zelf proberen.'),
          el('li', null, el('b', null, 'Vrijdag'), ' 5 vragen ', naar('herhalen', '#/herhaling'), ', zonder AI.'),
          el('li', null, el('b', null, 'Zondag'), ' Maak je ', naar('weekverslag', '#/verslag'), '.')),
        p(r ? `Je reeks: ${meervoud(r, 'week', 'weken')}. ` : 'Je reeks start zodra je één vraag beantwoordt. ', pauze ? 'Deze week staat op pauze. ' : '', knop(pauze ? 'Haal de pauze weg' : 'Pauzeer deze week', () => { st.pauzes = pauze ? st.pauzes.filter((x) => x !== w) : st.pauzes.concat(w); bewaar(); teken(); }, 'link'))),
      el('section', null, el('h2', null, 'Wat je kunt'),
        el('div', { cls: 'tabel' }, el('table', null, el('thead', null, el('tr', null, ['Fase', 'Lessen', 'Vragen juist'].map((t) => el('th', { scope: 'col' }, t)))), el('tbody', null, D.fasen.map((f) => {
          const n = D.lessen.filter((l) => l.fase === f.nr), k = n.filter((l) => L.gehaald(st, l.nr)).length;
          const a = st.antwoorden.filter((x) => (x.id[0] === 'L' ? Math.ceil(Number(x.id.slice(1).split('-')[0]) / 4) : Number(x.id.slice(1).split('-')[0])) === f.nr).slice(-20);
          return el('tr', null, el('th', { scope: 'row' }, f.naam), el('td', null, el('progress', { max: String(n.length), value: String(k), 'aria-label': `${f.naam}: ${k} van ${n.length} lessen` }), ` ${k}/${n.length}`), el('td', null, a.length ? `${a.reduce((s, x) => s + x.g, 0)} van de laatste ${a.length}` : 'nog geen'));
        }))))),
      el('section', { cls: 'twee' },
        el('div', null, el('h2', null, 'Ken je je eigen grenzen?'), p('Als je "heel zeker" bent, hoor je bijna altijd juist te zijn.'),
          el('ul', { cls: 'kaal' }, L.kalibratie(st).map((k) => el('li', null, el('b', null, { 50: 'Gok', 75: 'Redelijk zeker', 95: 'Heel zeker' }[k.zeker]), k.aantal ? `: ${k.juist}% juist (${meervoud(k.aantal, 'vraag', 'vragen')})` : ': nog geen vragen', k.zeker === 95 && k.aantal >= 10 && k.juist < 85 ? '. Je overschat jezelf hier.' : '')))),
        el('div', null, el('h2', null, 'Bewijs dat telt'), p('Commits en likes tellen hier niet mee.'),
          el('ul', { cls: 'kaal' }, [['taken', 'Eigen testtaken', 50], ['gebruikers', 'Echte gebruikers', 10], ['bijdragen', 'Aanvaarde bijdragen', 3], ['kaggle', 'Kaggle-wedstrijden', 2]].map(([s, t, d]) => el('li', null, el('b', null, t), `: ${tel(s)} van ${d}`))), naar('Voeg bewijs toe', '#/bewijs'))))];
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
    return [`Les ${nr}: ${l.titel}`, el('article', { cls: 'les' }, el('p', { cls: 'klein' }, naar(`Fase ${l.fase}: ${fase(l.fase).naam}`, '#/route'), ` · les ${nr} van ${D.lessen.length}`), el('h1', null, l.titel), el('p', { cls: 'doel' }, l.doel), el('div', { cls: 'tekst', html: l.html }),
      el('section', null, el('h2', null, 'Jouw opdracht'), el('label', { for: 'notitie' }, 'Wat deed je, en wat leerde je? Dit blijft in deze browser.'), notitie, el('label', { cls: 'vink' }, vink, ' Ik heb de opdracht gedaan en eerst zelf geprobeerd')),
      el('section', null, el('h2', null, 'Test jezelf'), quiz), stand)];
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

  function instellingen() {
    let repo = ''; try { repo = localStorage.getItem(COACH) || ''; } catch (e) { /* geen opslag */ }
    const veld = el('input', { id: 'coach', type: 'text', placeholder: 'naam/repo', autocomplete: 'off' }); veld.value = repo;
    const bestand = el('input', { id: 'terug', type: 'file', accept: 'application/json', onchange: async (e) => {
      const f = e.target.files[0]; if (!f) return; let n = null; try { n = L.controleer(JSON.parse(await f.text())); } catch (x) { /* geen json */ }
      if (!n) { meld('Dit is geen geldige back-up. Er is niets veranderd.'); return; }
      st = n; if (bewaar()) { teken(); meld('Je voortgang is teruggezet.'); }
    } });
    let zeker = false;
    const wis = knop('Wis alles', () => { if (!zeker) { zeker = true; wis.textContent = 'Klik nog eens om echt alles te wissen'; return; } st = L.leeg(); bewaar(); teken(); meld('Alles is gewist.'); }, 'knop licht');
    return ['Instellingen', el('div', null, el('h1', null, 'Back-up en instellingen'),
      el('section', null, el('h2', null, 'Back-up'), p('Je voortgang staat alleen in deze browser. Wis je de browsergegevens, dan ben je haar kwijt. Maak dus af en toe een back-up, ook om van toestel te wisselen.'), knop('Download back-up', () => { st.backup = vandaag(); bewaar(); const u = URL.createObjectURL(new Blob([JSON.stringify(st)], { type: 'application/json' })); const a = el('a', { href: u, download: `ai-top-10000-${vandaag()}.json` }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); }), el('div', { cls: 'formulier' }, el('label', { for: 'terug' }, 'Zet een back-up terug. Dit vervangt je huidige voortgang.'), bestand)),
      el('section', { cls: 'formulier' }, el('h2', null, 'Coach'), el('label', { for: 'coach' }, 'Privé-repo op GitHub waar je weekverslag naartoe gaat'), veld, knop('Bewaar', () => { const w = veld.value.trim(); if (w && !zetCoach(w)) { meld('Schrijf het als naam/repo.'); return; } if (!w) { try { localStorage.removeItem(COACH); } catch (e) { /* geen opslag */ } } meld('Bewaard.'); })),
      el('section', null, el('h2', null, 'Opnieuw beginnen'), wis))];
  }
  function zetCoach(w) { if (!/^[A-Za-z0-9-]{1,39}\/[A-Za-z0-9._-]{1,100}$/.test(w)) return false; try { localStorage.setItem(COACH, w); return true; } catch (e) { return false; } }
  const nietGevonden = () => ['Niet gevonden', el('div', null, el('h1', null, 'Deze pagina bestaat niet'), naar('Naar start', '#/', 'knop'))];

  // ---------- navigatie ----------
  const MENU = [['Start', '#/'], ['Route', '#/route'], ['Herhalen', '#/herhaling'], ['Oefenen', '#/oefenen'], ['Prompts', '#/prompts'], ['Radar', '#/radar'], ['Verslag', '#/verslag']];
  const PAGINAS = { '': start, route: pad, instaptest, herhaling, oefenen, prompts, radar: radarPagina, bewijs, verslag, instellingen, les: lesPagina, eindbaas };
  function teken(focus) {
    const [naam, nr] = location.hash.replace(/^#\/?/, '').split('/');
    const f = Object.prototype.hasOwnProperty.call(PAGINAS, naam) ? PAGINAS[naam] : nietGevonden;
    const [titel, inhoud] = f(Number(nr));
    document.title = titel === 'AI Top 10.000' ? titel : `${titel} | AI Top 10.000`;
    main.replaceChildren(inhoud);
    const hier = '#/' + (naam === 'les' || naam === 'eindbaas' ? 'route' : naam);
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
  }).catch((e) => { console.error(e); main.replaceChildren(el('h1', null, 'Laden is mislukt'), p('Vernieuw de pagina. Blijft het misgaan, lees de lessen dan op GitHub.')); });
})();
