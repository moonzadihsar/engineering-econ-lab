/** Core calculations for the cost and profit explorer. Quantities are nonnegative. */
export function analyze({ fixed, variable, curvature, price, quantity }) {
  const inputs = [fixed, variable, curvature, price, quantity];
  if (inputs.some((x) => !Number.isFinite(x) || x < 0)) {
    throw new RangeError('All inputs must be finite, nonnegative numbers.');
  }
  const q = quantity;
  const cost = fixed + variable * q + curvature * q * q;
  const revenue = price * q;
  return {
    cost,
    revenue,
    profit: revenue - cost,
    averageCost: q > 0 ? cost / q : null,
    marginalCost: variable + 2 * curvature * q,
    marginalRevenue: price,
  };
}

export function breakEven({ fixed, variable, curvature, price }) {
  const values = [fixed, variable, curvature, price];
  if (values.some((x) => !Number.isFinite(x) || x < 0)) {
    throw new RangeError('All inputs must be finite, nonnegative numbers.');
  }
  const margin = price - variable;
  if (curvature === 0) {
    if (margin === 0) return fixed === 0 ? { kind: 'all', roots: [] } : { kind: 'none', roots: [] };
    const root = fixed / margin;
    return root >= 0 ? { kind: 'finite', roots: [root] } : { kind: 'none', roots: [] };
  }
  const discriminant = margin * margin - 4 * curvature * fixed;
  if (discriminant < 0) return { kind: 'none', roots: [] };
  const root1 = (margin - Math.sqrt(discriminant)) / (2 * curvature);
  const root2 = (margin + Math.sqrt(discriminant)) / (2 * curvature);
  const roots = [root1, root2].filter((x) => x >= 0);
  if (roots.length === 2 && Math.abs(roots[0] - roots[1]) < 1e-9) roots.pop();
  return roots.length ? { kind: 'finite', roots } : { kind: 'none', roots: [] };
}

export function profitPeak({ fixed, variable, curvature, price }) {
  if (curvature === 0) {
    if (price > variable) return { kind: 'unbounded' };
    if (price === variable) return { kind: 'flat', profit: -fixed };
    return { kind: 'finite', quantity: 0, profit: -fixed };
  }
  const quantity = Math.max(0, (price - variable) / (2 * curvature));
  return {
    kind: 'finite',
    quantity,
    profit: analyze({ fixed, variable, curvature, price, quantity }).profit,
  };
}
