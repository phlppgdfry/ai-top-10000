const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../site/logica.js');

test('ISO-weken rond nieuwjaar', () => {
  assert.equal(L.week('2026-12-27'), '2026-W52');
  assert.equal(L.week('2026-12-28'), '2026-W53');
  assert.equal(L.week('2027-01-03'), '2026-W53');
  assert.equal(L.week('2027-01-04'), '2027-W01');
});

test('reeks: lopende week mag nog leeg zijn, pauze breekt niet', () => {
  const st = L.leeg();
  st.dagen = { '2026-12-01': 1, '2026-12-15': 1 };
  assert.equal(L.reeks(st, '2026-12-22'), 1);
  st.pauzes = [L.week('2026-12-08')];
  assert.equal(L.reeks(st, '2026-12-22'), 2);
  assert.equal(L.reeks(st, '2027-01-12'), 0);
});

test('lessen openen pas na score én opdracht', () => {
  const st = L.leeg();
  assert.equal(L.open(st, 1), true);
  st.lessen[1] = { score: 5 };
  assert.equal(L.open(st, 2), false);
  st.lessen[1].gedaan = true;
  assert.equal(L.open(st, 2), true);
  assert.equal(L.volgende(st, 24), 2);
});

test('instaptest stelt alleen aaneengesloten foutloze fases vrij', () => {
  assert.equal(L.vrijeFasen({ 1: 3, 2: 3, 3: 2, 4: 3 }), 2);
  assert.equal(L.vrijeFasen({ 2: 3 }), 0);
  assert.equal(L.vrijeFasen({ 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 3 }), 5);
  const st = L.leeg(); st.instap = { vrij: 2 };
  assert.equal(L.volgende(st, 24), 9);
  assert.equal(L.open(st, 9), true);
  assert.equal(L.open(st, 10), false);
});

test('foutenboek: na 1, 3 en 8 weken, daarna eruit', () => {
  const st = L.leeg();
  L.verwerk(st, 'L1-1', false, 75, '2026-01-01');
  assert.deepEqual(st.fouten['L1-1'], { stap: 0, op: '2026-01-08' });
  L.verwerk(st, 'L1-1', true, 95, '2026-01-02'); // te vroeg telt niet
  assert.equal(st.fouten['L1-1'].stap, 0);
  L.verwerk(st, 'L1-1', true, 95, '2026-01-08');
  assert.deepEqual(st.fouten['L1-1'], { stap: 1, op: '2026-01-29' });
  L.verwerk(st, 'L1-1', true, 95, '2026-01-29');
  assert.deepEqual(st.fouten['L1-1'], { stap: 2, op: '2026-03-26' });
  L.verwerk(st, 'L1-1', true, 95, '2026-03-26');
  assert.equal(st.fouten['L1-1'], undefined);
});

test('juist gokken telt als nog niet gekend; instapvragen niet', () => {
  const st = L.leeg();
  L.verwerk(st, 'L2-1', true, 50, '2026-01-01');
  assert.ok(st.fouten['L2-1']);
  L.verwerk(st, 'I1-1', false, 95, '2026-01-01');
  assert.equal(st.fouten['I1-1'], undefined);
  assert.equal(st.antwoorden.length, 2);
});

test('back-up: heen en terug goed, rommel geweigerd', () => {
  const st = L.leeg();
  L.verwerk(st, 'L1-1', false, 75, '2026-01-01');
  assert.deepEqual(L.controleer(JSON.parse(JSON.stringify(st))), st);
  for (const x of [null, [], { v: 2 }, { v: 1, lessen: [] }, { v: 1, antwoorden: [{}] }, { v: 1, fouten: { a: { stap: 9, op: 'x' } } }, { v: 1, bewijs: [{ soort: 'x' }] }]) assert.equal(L.controleer(x), null);
});

test('weekverslag telt en kapt lange tekst af', () => {
  const st = L.leeg();
  L.verwerk(st, 'L1-1', true, 95, '2026-12-22'); st.dagen['2026-12-22'] = 1;
  st.bewijs.push({ soort: 'taken', aantal: 20, titel: 'set' });
  const v = L.weekverslag(st, '2026-12-27', { af: 'x'.repeat(900) });
  assert.equal(v.week, '2026-W52');
  assert.equal(v.dezeWeek.juist, 1);
  assert.equal(v.bewijs.taken, 20);
  assert.equal(v.tekst.af.length, 500);
});

test('back-up: pas herinneren als er iets te verliezen is', () => {
  const st = L.leeg();
  assert.equal(L.backupNodig(st, '2027-01-01'), false);
  st.antwoorden = Array(20).fill({ id: 'L1-1', g: 1, z: 75, d: '2027-01-01' });
  assert.equal(L.backupNodig(st, '2027-01-01'), true);
  st.backup = '2027-01-01';
  assert.equal(L.backupNodig(st, '2027-01-30'), false);
  assert.equal(L.backupNodig(st, '2027-01-31'), true);
});

test('oude voortgang zonder nieuwe velden blijft geldig, een halve test met rommel niet', () => {
  const oud = L.leeg(); delete oud.instapBezig; delete oud.backup;
  assert.deepEqual(L.controleer(oud).instapBezig, []);
  assert.equal(L.controleer(Object.assign(L.leeg(), { instapBezig: [{ id: 1 }] })), null);
});
