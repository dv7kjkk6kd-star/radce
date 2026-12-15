// node site/calc.test.js
const a = require('assert'), c = require('./calc.js');
const near = (x, y, e = 1e-6) => a.ok(Math.abs(x - y) < e, `${x} != ${y}`);
const zero = { duty: 0, fees: 0, refunds: 0 };

// the PDF's own example: $100 vs $40 fails 3x, $120 vs $40 passes both rules
let u = c.unit({ price: 100, cost: 30, ship: 10, ...zero });
a.ok(u.rule30 && !u.rule3x); near(u.markup, 2.5);
u = c.unit({ price: 120, cost: 30, ship: 10, ...zero });
a.ok(u.rule30 && u.rule3x); near(u.gross, 80);
u = c.unit({ price: 40, cost: 10, ship: 3, ...zero }); // 3x passes, but only $27 gross
a.ok(!u.rule30 && u.rule3x);

// breakeven with fees: 120*(1-.04-.05)-40 = 69.2
const i = { price: 120, cost: 30, ship: 10, duty: 0, fees: .04, refunds: .05 };
u = c.unit(i); near(u.beCPA, 69.2); near(u.beROAS, 120 / 69.2);
near(c.marginAt(i, u.beROAS), 0);
near(c.marginAt(i, c.roasFor(i, .3)), .3);
a.strictEqual(c.roasFor(i, .9), Infinity);
const d = c.day(i, 1000, 2, 0); near(d.ads, 500); near(d.profit, 1000 / 120 * 69.2 - 500);

// duty applies to product cost only
near(c.unit({ ...i, duty: .5 }).cogs, 55);

// ad verdicts
a.strictEqual(c.verdict({ spend: 30, buys: 0, rev: 0 }, u).s, 'WAIT');
a.strictEqual(c.verdict({ spend: 70, buys: 0, rev: 0 }, u).s, 'KILL');
near(c.verdict({ spend: 69.2, buys: 0, rev: 0 }, u).p0, Math.exp(-1));
a.strictEqual(c.verdict({ spend: 100, buys: 1, rev: 120 }, u).s, 'WAIT');   // ROAS 1.2 < 1.73, < 2x CPA
a.strictEqual(c.verdict({ spend: 200, buys: 2, rev: 240 }, u).s, 'KILL');
a.strictEqual(c.verdict({ spend: 100, buys: 1, rev: 240 }, u).s, 'KEEP');
a.strictEqual(c.verdict({ spend: 150, buys: 4, rev: 480 }, u).s, 'SCALE');

near(c.pWin(.02, 50), 1 - .98 ** 50);
console.log('calc ok');
