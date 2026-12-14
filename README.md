# Engineering Economy Lab

Interactive calculators and visualizations for learning engineering economy, including cost analysis, cash flows, and project evaluation.

## Structure

The root `index.html` is the lab home page. Each topic has its own page under `modules/`, so new modules can be added without replacing the home page. Module 1 is at `modules/cost-revenue/index.html`.

## Module 1: Understanding costs, revenue, and break-even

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

Open `http://localhost:8000/` for the home page or `http://localhost:8000/modules/cost-revenue/` for Module 1. GitHub Pages can also serve these static files directly. The browser's calculations run in `model.mjs`, Module 1's interface is in `modules/cost-revenue/index.html` and `app.mjs`, and the shared styling is in `styles.css`.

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

## Add another module

Create a new folder under `modules/` with its own `index.html`, then add a link to that folder on the home page. Shared styles can stay in `styles.css`; each module can add its own calculation and interface files as needed.
