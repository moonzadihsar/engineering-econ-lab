# Engineering Economy Lab

Interactive calculators and visualizations for learning engineering economy, including cost analysis, cash flows, and project evaluation.

## Module 1: Cost and profit analysis

Explore total cost, revenue, profit, average cost, marginal cost, break-even quantities, and the profit-maximizing quantity. The browser version has three example scenarios and interactive graphs. A standalone Python model contains the same calculations for coding practice.

The model assumes nonnegative fixed cost `F`, base variable cost per unit `v`, curvature `k`, selling price per unit `p`, and quantity `Q`:

```text
Cost:             C(Q) = F + vQ + kQ²
Revenue:          R(Q) = pQ
Profit:           π(Q) = R(Q) − C(Q)
Average cost:     AC(Q) = C(Q)/Q, for Q > 0
Marginal cost:    MC(Q) = v + 2kQ
Marginal revenue: MR(Q) = p
```

The model treats quantity as continuous when finding marginal cost and break-even roots. Whole-unit decisions should check nearby integers.

### Open the browser version

Use a local web server from the repository folder, then open the displayed URL:

```sh
python -m http.server 8000
```

Open `http://localhost:8000/`. GitHub Pages can also serve these static files directly. The browser's calculations run in `model.mjs`, the interface in `index.html` and `app.mjs`, and the styling in `styles.css`.

### Use the Python version

Run the built-in example:

```sh
python python/cost_model.py
```

Or use it in a Python script or notebook:

```python
from python.cost_model import Scenario

model = Scenario(fixed=100, variable=2, curvature=0.01, price=6)
print(model.at(200))
print(model.break_even())
print(model.profit_peak())
```

No third-party Python packages are required.

### Check the calculations

```sh
node --test model.test.mjs
python -m unittest discover -s python -p 'test_*.py'
```

## Planned topics

Cash-flow diagrams, time value of money, present and annual worth, rate of return, and comparison of alternatives can be added as separate modules.
