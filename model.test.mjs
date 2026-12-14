import assert from 'node:assert/strict';
import test from 'node:test';
import { analyze, breakEven, profitPeak } from './model.mjs';

test('linear break-even and cost components', () => {
  const x = { fixed: 1000, variable: 10, curvature: 0, price: 20, quantity: 100 };
  assert.deepEqual(analyze(x), {
    cost: 2000, revenue: 2000, profit: 0, averageCost: 20,
    marginalCost: 10, marginalRevenue: 20,
  });
  assert.deepEqual(breakEven(x), { kind: 'finite', roots: [100] });
  assert.equal(profitPeak(x).kind, 'unbounded');
});

test('quadratic cost yields two break-even quantities and a profit peak', () => {
  const x = { fixed: 100, variable: 2, curvature: 0.01, price: 6, quantity: 200 };
  const roots = breakEven(x).roots;
  assert.equal(roots.length, 2);
  assert.ok(Math.abs(roots[0] - (200 - 100 * Math.sqrt(3))) < 1e-9);
  assert.ok(Math.abs(roots[1] - (200 + 100 * Math.sqrt(3))) < 1e-9);
  assert.deepEqual(profitPeak(x), { kind: 'finite', quantity: 200, profit: 300 });
  assert.equal(analyze(x).marginalCost, 6);
});

test('no profit zone, tangent break-even, and all-quantity equality', () => {
  assert.deepEqual(breakEven({ fixed: 500, variable: 12, curvature: 0, price: 10 }), { kind: 'none', roots: [] });
  assert.deepEqual(breakEven({ fixed: 100, variable: 2, curvature: 0.01, price: 4 }), { kind: 'finite', roots: [100] });
  assert.deepEqual(breakEven({ fixed: 0, variable: 10, curvature: 0, price: 10 }), { kind: 'all', roots: [] });
  assert.equal(analyze({ fixed: 10, variable: 2, curvature: 0, price: 3, quantity: 0 }).averageCost, null);
});
