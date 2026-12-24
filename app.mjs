import { analyze, breakEven, profitPeak } from './model.mjs';

const form = document.querySelector('#inputs');
const slider = document.querySelector('#quantity');
const presets = {
  linear: { fixed: 1000, variable: 10, curvature: 0, price: 20, limit: 300, quantity: 100 },
  quadratic: { fixed: 100, variable: 2, curvature: 0.01, price: 6, limit: 420, quantity: 200 },
  loss: { fixed: 500, variable: 12, curvature: 0, price: 10, limit: 300, quantity: 100 },
};
const $ = (id) => document.getElementById(id);
const money = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(n);
const number = (n) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(n);

function inputs() {
  const values = Object.fromEntries(['fixed', 'variable', 'curvature', 'price', 'limit'].map((key) => [key, Number(form.elements[key].value)]));
  for (const key of ['fixed', 'variable', 'curvature', 'price', 'limit']) {
    if (form.elements[key].value.trim() === '' || !Number.isFinite(values[key]) || values[key] < (key === 'limit' ? 1 : 0)) {
      throw new RangeError('Enter a valid, nonnegative number in every field (graph limit must be at least 1).');
    }
  }
  if (!Number.isInteger(values.limit) || values.limit > 100000) {
    throw new RangeError('The graph limit must be a whole number from 1 to 100,000.');
  }
  slider.max = String(values.limit);
  slider.value = String(Math.min(Number(slider.value), values.limit));
  return { ...values, quantity: Number(slider.value) };
}

function svgChart(element, { limit, series, yMin, yMax, selected, roots = [] }) {
  const W = element.clientWidth || 540;
  const H = 270;
  const left = 56, right = 16, top = 16, bottom = 38;
  const width = W - left - right, height = H - top - bottom;
  const x = (q) => left + (q / limit) * width;
  const y = (n) => top + ((yMax - n) / (yMax - yMin)) * height;
  const fmt = (v) => Math.abs(v) >= 1000 ? `${number(v / 1000)}k` : number(v);
  const grid = Array.from({ length: 5 }, (_, i) => {
    const value = yMin + (yMax - yMin) * i / 4;
    return `<line x1="${left}" x2="${W - right}" y1="${y(value)}" y2="${y(value)}" stroke="#e4ebe6"/><text x="${left - 7}" y="${y(value) + 4}" text-anchor="end" fill="#677b75" font-size="11">${fmt(value)}</text>`;
  }).join('');
  const ticks = [0, .25, .5, .75, 1].map((t) => `<text x="${x(limit * t)}" y="${H - 15}" text-anchor="middle" fill="#677b75" font-size="11">${fmt(limit * t)}</text>`).join('');
  const rootLines = roots.filter((q) => q <= limit).map((q) => `<line x1="${x(q)}" x2="${x(q)}" y1="${top}" y2="${H-bottom}" stroke="#9aaea6" stroke-width="1.5" stroke-dasharray="5 4"/>`).join('');
  const zeroLine = yMin < 0 && yMax > 0 ? `<line x1="${left}" x2="${W-right}" y1="${y(0)}" y2="${y(0)}" stroke="#849c90" stroke-width="1.5" stroke-dasharray="4 4"/>` : '';
  const lines = series.map(({ fn, color, start = 0 }) => {
    const count = 160, points = [];
    for (let i = 0; i <= count; i++) {
      const q = start + (limit - start) * i / count;
      const value = fn(q);
      if (Number.isFinite(value)) points.push(`${points.length ? 'L' : 'M'}${x(q).toFixed(2)},${y(value).toFixed(2)}`);
    }
    const dotValue = selected >= start ? fn(selected) : NaN;
    const dot = Number.isFinite(dotValue) ? `<circle cx="${x(selected)}" cy="${y(dotValue)}" r="5" fill="${color}" stroke="white" stroke-width="2"/>` : '';
    return `<path d="${points.join(' ')}" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round"/>${dot}`;
  }).join('');
  element.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><rect x="${left}" y="${top}" width="${width}" height="${height}" fill="#fbfdfb"/>${grid}<line x1="${left}" x2="${left}" y1="${top}" y2="${H-bottom}" stroke="#aabbb1"/><line x1="${left}" x2="${W-right}" y1="${H-bottom}" y2="${H-bottom}" stroke="#aabbb1"/>${zeroLine}${rootLines}${lines}${ticks}<text x="${W-right}" y="${H-1}" text-anchor="end" fill="#677b75" font-size="11">Quantity (units)</text></svg>`;
}

function renderCharts(v, be) {
  const { fixed: F, variable: c, curvature: k, price: p, limit, quantity } = v;
  const C = (q) => F + c * q + k * q * q;
  const R = (q) => p * q;
  const maxTotal = Math.max(1, C(limit), R(limit)) * 1.08;
  const roots = be.kind === 'finite' ? be.roots : [];
  const total = $('total-chart');
  svgChart(total, { limit, selected: quantity, roots, yMin: 0, yMax: maxTotal,
    series: [{ fn: C, color: '#eb8151' }, { fn: R, color: '#287a69' }] });
  total.setAttribute('aria-label', `Cost and revenue plotted from zero to ${limit} units. Break-even quantities: ${be.kind === 'finite' ? be.roots.map(number).join(' and ') : be.kind === 'all' ? 'every quantity' : 'none'}.`);

  const unit = $('unit-chart');
  const minQ = Math.max(limit / 160, 0.001);
  const AC = (q) => C(q) / q;
  const MC = (q) => c + 2 * k * q;
  // Cap the near-zero average-cost asymptote so the useful part of the graph remains legible.
  const maxUnit = Math.max(1, AC(Math.max(1, limit * .08)), MC(limit)) * 1.15;
  svgChart(unit, { limit, selected: quantity, yMin: 0, yMax: maxUnit,
    series: [{ fn: (q) => Math.min(AC(q), maxUnit), color: '#6554ad', start: minQ }, { fn: MC, color: '#db8d42' }] });
  unit.setAttribute('aria-label', `Average and marginal cost plotted from zero to ${limit} units. At ${quantity} units, marginal cost is ${money(MC(quantity))} per unit${quantity ? ` and average cost is ${money(AC(quantity))} per unit` : '; average cost is undefined at zero'}.`);

  const P = (q) => R(q) - C(q);
  const possiblePeak = profitPeak(v);
  const values = [P(0), P(limit)];
  if (possiblePeak.kind === 'finite' && possiblePeak.quantity <= limit) values.push(possiblePeak.profit);
  const minProfit = Math.min(0, ...values), maxProfit = Math.max(0, ...values);
  const padding = Math.max(1, (maxProfit - minProfit) * .1);
  const profit = $('profit-chart');
  svgChart(profit, { limit, selected: quantity, roots, yMin: minProfit - padding, yMax: maxProfit + padding,
    series: [{ fn: P, color: '#146151' }] });
  profit.setAttribute('aria-label', `Profit plotted from zero to ${limit} units. At ${quantity} units, profit is ${money(P(quantity))}.`);
}

function render() {
  try {
    const v = inputs();
    $('input-error').hidden = true;
    $('quantity-label').textContent = `${number(v.quantity)} units`;
    const result = analyze(v), be = breakEven(v), peak = profitPeak(v);
    $('cost-value').textContent = money(result.cost);
    $('revenue-value').textContent = money(result.revenue);
    $('profit-value').textContent = money(result.profit);
    $('average-value').textContent = result.averageCost === null ? 'Undefined at Q = 0' : `${money(result.averageCost)}/unit`;
    $('marginal-value').textContent = `${money(result.marginalCost)}/unit`;
    $('mr-value').textContent = `${money(result.marginalRevenue)}/unit`;
    $('break-even').textContent = be.kind === 'all' ? 'Every quantity' : be.kind === 'none' ? 'No break-even quantity' : be.roots.map((r) => `${number(r)} units`).join(' and ');
    $('break-even-note').textContent = be.kind === 'finite' ? (be.roots.some((r) => r > v.limit) ? 'A dashed line appears for each break-even point within the graph range. Increase the graph limit to see the others.' : 'The dashed line marks each quantity where revenue equals total cost.') : be.kind === 'all' ? 'Cost and revenue are equal at every quantity.' : 'Revenue does not meet total cost at any nonnegative quantity.';
    $('peak').textContent = peak.kind === 'unbounded' ? 'No finite maximum' : peak.kind === 'flat' ? 'Same profit at every quantity' : `${number(peak.quantity)} units · ${money(peak.profit)}`;
    $('peak-note').textContent = peak.kind === 'unbounded' ? 'In this simplified linear model, profit keeps increasing as output rises.' : peak.kind === 'flat' ? 'Revenue and variable cost rise at the same rate.' : peak.quantity === 0 ? 'Producing additional units does not improve profit.' : 'At this quantity, marginal revenue equals marginal cost.';
    renderCharts(v, be);
  } catch (error) {
    $('input-error').textContent = error.message;
    $('input-error').hidden = false;
  }
}

form.addEventListener('input', render);
document.querySelectorAll('[data-preset]').forEach((button) => button.addEventListener('click', () => {
  const preset = presets[button.dataset.preset];
  for (const key of ['fixed', 'variable', 'curvature', 'price', 'limit']) form.elements[key].value = preset[key];
  slider.max = String(preset.limit);
  slider.value = String(preset.quantity);
  document.querySelectorAll('[data-preset]').forEach((b) => b.classList.toggle('active', b === button));
  render();
}));
window.addEventListener('resize', render);
render();
