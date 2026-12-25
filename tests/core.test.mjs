import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const source = /<script id="core">([\s\S]*?)<\/script>/.exec(html)[1];
const Core = new Function(source + '; return Core;')();
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} statt ${b}`);

test('Zahlen: deutsche und englische Schreibweise', () => {
  near(Core.num('1.234,5'), 1234.5); near(Core.num('0.9'), 0.9); near(Core.num('2,5e-5'), 2.5e-5);
  assert.equal(Core.num(''), null); assert.equal(Core.num('abc'), null); assert.equal(Core.num('0'), 0);
});
test('Regenhöhe in Regenspende', () => near(Core.spendeFromHeight(9, 15), 100));
test('Bemessung von Hand gerechnet', () => {
  // Zufluss (270+40)·1e-7·100 = 0,0031; Versickerung 40·2e-5/2 = 0,0004; V = 0,0027·30·60·1,2 = 5,832
  const d = Core.dimension({ Au: 270, As: 40, kf: 2e-5, fZ: 1.2, rain: [{ D: 30, r: 100 }] });
  near(d.V, 5.832); near(d.z, 0.1458); near(d.tE, 5.832 / 0.0004 / 3600);
});
test('größte Dauerstufe ist maßgebend, negatives Volumen wird 0', () => {
  const d = Core.dimension({ Au: 270, As: 40, kf: 2e-5, fZ: 1.2, rain: [{ D: 5, r: 300 }, { D: 60, r: 60 }, { D: 1440, r: 6 }] });
  assert.equal(d.max.D, 60);
  assert.equal(Core.dimension({ Au: 1, As: 100, kf: 1e-3, fZ: 1, rain: [{ D: 5, r: 10 }] }).V, 0);
});
test('kleinste Fläche hält beide Grenzen gerade ein', () => {
  const input = { Au: 270, kf: 1e-6, fZ: 1.2, rain: [{ D: 60, r: 60 }, { D: 1440, r: 6 }] };
  const limits = { zmax: 0.3, tmax: 24 };
  const As = Core.smallestArea(input, limits);
  const at = Core.dimension({ ...input, As }), below = Core.dimension({ ...input, As: As - 0.2 });
  assert.ok(at.z <= 0.3 && at.tE <= 24);
  assert.ok(below.z > 0.3 || below.tE > 24);
  assert.equal(Core.smallestArea({ ...input, kf: 0 }, limits), null);
});
test('Dauerstufen', () => {
  assert.deepEqual(['5', '15 Minuten', '1 h', '2 Stunden', '1 d', '3 Tage', '1 Tag', 'Dauer'].map(Core.duration), [5, 15, 60, 120, 1440, 4320, 1440, null]);
});
test('Tabelle mit Tabs, Kopfzeile und mehreren Jährlichkeiten', () => {
  const t = Core.parseRain('Dauerstufe\t1\t5\t10\n5 Minuten\t6,0\t9,0\t11,5\n1 Stunde\t15,1\t25,0\t30,2\n\nQuelle: eHYD');
  assert.deepEqual(t.columns, ['1', '5', '10']);
  assert.deepEqual(t.rows, [{ D: 5, values: [6, 9, 11.5] }, { D: 60, values: [15.1, 25, 30.2] }]);
  assert.equal(t.skipped, 1);
});
test('Tabelle nur mit Leerzeichen und mit Strichpunkt', () => {
  assert.deepEqual(Core.parseRain('15 Minuten 9,1 11,8\n30 12 14').rows, [{ D: 15, values: [9.1, 11.8] }, { D: 30, values: [12, 14] }]);
  assert.deepEqual(Core.parseRain('5;8,1\n10;12').rows.map((r) => r.values[0]), [8.1, 12]);
});
test('Link: hin und zurück, Unsinn wird abgelehnt', () => {
  const state = { fields: ['40', '2e-5'], areas: [['Dach "Süd" <b>', '200', '0,9']], rain: [['5', '300']] };
  assert.deepEqual(Core.decode(Core.encode(state)), state);
  assert.equal(Core.decode('%%%'), null);
  assert.equal(Core.decode(btoa('{"a":1}')), null);
});
