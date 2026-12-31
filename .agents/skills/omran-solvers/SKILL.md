---
name: omran-solvers
description: Use for engineering calculators, numerical solvers, SI conversions, sign conventions, analytical benchmarks and regression tests (ماشین‌حساب، حل‌گر، محاسبات مهندسی).
---

# Check an engineering result independently

1. Follow the [faculty guide](../../../src/data/faculties/AGENTS.md) for the domain. Trace the [calculator catalog](../../../src/data/calculators_catalog.ts), [input helpers](../../../src/lib/calculators/calc_input_utils.ts), pure solver and displayed result. For a transfer between tools inspect [the engineering bench](../../../src/lib/calculators/engineering_bench.ts). Preserve calculator IDs and saved inputs.
2. Write down supports, material model, reference axes, load direction, sign conventions, units and validity range. Keep unit conversion at explicit boundaries and rounding in the display. Test Persian digits, decimal separators, intermediate input and invalid geometry.
3. Build an independent hand calculation or a cited benchmark. For example, a linear elastic simply supported Euler–Bernoulli beam with a central downward 12 kN point load, 6 m span, E = 200 GPa and I = 8×10⁻⁵ m⁴ gives 6 kN per support, peak moment magnitude PL/4 = 18 kN·m and midpoint deflection magnitude PL³/(48EI) = 3.375 mm. Verify the solver's signed output after mapping its axes.
4. Add a regression next to the domain engine. Check equilibrium, a limiting case, an invalid input and a scaling property. In the example, doubling E halves deflection while reactions stay unchanged. Choose absolute tolerance near zero and relative tolerance for nonzero reference values, with units and justification. Never derive expected values from the function under test.
5. Check diagrams, textual results and exports against the same case. Follow [catalog parity rules](../../../AGENTS.md) if the tool inventory changes.

Run the affected suite and `npm run test:calculators`. Example targeted command:

```sh
node --import tsx --test src/lib/calculators/*.test.ts src/lib/mechanics/mechanics_beam_mohr.benchmark.test.ts src/lib/civil_calculators/geotech_calculator.benchmark.test.ts
```

Report the input, reference, computed value, units, error and assumptions. Distinguish the verified range from untested modes.
