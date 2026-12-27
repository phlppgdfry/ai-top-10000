const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../site/logica.js');
const S = require('../site/sync.js');

const DAG = '2027-01-05';
/** Nagemaakte GitHub met één bestand. */
function nep({ prive = true, status } = {}) {
  const g = { bestand: null, sha: 0, puts: 0, voorPut: null };
  g.fetch = async (url, o) => {
    const antwoord = (s, d) => ({ status: s, ok: s < 300, json: async () => d });
    if (status) return antwoord(status);
    if (!url.includes('/contents/')) return antwoord(200, { private: prive });
    if (!o.method) return g.bestand ? antwoord(200, { content: g.bestand, sha: String(g.sha) }) : antwoord(404);
    if (g.voorPut) { const f = g.voorPut; g.voorPut = null; f(); }
    const b = JSON.parse(o.body);
    if (g.bestand && b.sha !== String(g.sha)) return antwoord(409);
    g.bestand = b.content; g.sha++; g.puts++;
    return antwoord(200, {});
  };
  g.stand = () => JSON.parse(S.vanB64(g.bestand)).stand;
  return g;
}
const klant = (g) => S.maak({ repo: 'a/b', sleutel: 'x', logica: L, fetch: g.fetch });
const met = (x) => Object.assign(L.leeg(), x);
const antw = (id) => ({ id, g: 1, z: 75, d: DAG });

test('alleen beperkte sleutels', () => {
  assert.equal(S.geldigeSleutel('github_pat_' + 'a'.repeat(40)), true);
  assert.equal(S.geldigeSleutel('ghp_' + 'a'.repeat(40)), false);
});

test('é en emoji overleven de reis', () => assert.equal(S.vanB64(S.naarB64('één ✓ 🎯')), 'één ✓ 🎯'));

test('weigert een openbare repo', async () => {
  await klant(nep()).controleer();
  await assert.rejects(klant(nep({ prive: false })).controleer(), /openbaar/);
  await assert.rejects(klant(nep({ status: 401 })).controleer(), /verlopen/);
});

test('schrijft één keer en daarna niet meer als er niets verandert', async () => {
  const g = nep(), st = met({ antwoorden: [antw('L1-1')], gewijzigd: '2027-01-05T10:00' });
  await klant(g).gelijk(st, DAG); await klant(g).gelijk(st, DAG);
  assert.equal(g.puts, 1);
});

test('nieuw leeg toestel krijgt de oude voortgang', async () => {
  const g = nep();
  await klant(g).gelijk(met({ lessen: { 1: { score: 5, gedaan: true } }, gewijzigd: '2027-01-05T10:00' }), DAG);
  const r = await klant(g).gelijk(L.leeg(), DAG);
  assert.equal(r.lessen[1].score, 5);
  assert.equal(g.puts, 1);
});

test('ander toestel schrijft net ertussen: niets gaat verloren', async () => {
  const g = nep();
  await klant(g).gelijk(met({ antwoorden: [antw('L1-1')], gewijzigd: '2027-01-05T10:00' }), DAG);
  g.voorPut = () => { g.bestand = S.naarB64(JSON.stringify({ stand: met({ antwoorden: [antw('L1-1'), antw('L1-2')], gewijzigd: '2027-01-05T10:05' }) })); g.sha++; };
  await klant(g).gelijk(met({ antwoorden: [antw('L1-1'), antw('L1-3')], gewijzigd: '2027-01-05T10:06' }), DAG);
  assert.deepEqual(g.stand().antwoorden.map((a) => a.id).sort(), ['L1-1', 'L1-2', 'L1-3']);
});

test('onleesbaar bestand wordt nooit overschreven', async () => {
  const g = nep(); g.bestand = S.naarB64('kapot');
  await assert.rejects(klant(g).gelijk(L.leeg(), DAG), /niets overschreven/);
  assert.equal(g.puts, 0);
});
