# Formula Explorer validation · 2026-12-21

This snapshot covers the static faculty data at `db6a648` with the phase 3–6 changes. A row counts distinct normalized TeX strings within a faculty. Shared material is counted separately. Runtime-only JSX is outside the scan.

## Reproduce the checks

From the repository root, run

```sh
node_modules/.bin/tsx --import ./scripts/node_asset_loader.mjs --test src/lib/formula_intelligence/*.test.ts
FACULTY=1 node_modules/.bin/tsx --import ./scripts/node_asset_loader.mjs scripts/verify_formula_coverage.ts
```

For a review queue, use `FAST=1 DETAIL=1` instead of `FACULTY=1`. Each JSON array contains faculty, TeX, first calculator ID, symbol keys and dimensional status. FAST skips rendering. The final JSON object contains overall counts.

## Coverage by faculty

Numeric includes calculators, related examples and supported imports into the numerical tools. Inverse counts expressions with input selection. Whether a solution exists depends on values, model constraints and the chosen interval. A warning means the inferred dimensions disagree. Incomplete means the evaluator lacks enough information for a comparison. Neither count establishes that a lesson contains an error.

| Faculty | Total | Numeric | Inverse | Warnings | Incomplete | Reference exercise | Reading |
|---|---:|---:|---:|---:|---:|---|---|
| Shared | 2948 | 511 | 493 | 584 | 861 | — | — |
| 01 | 497 | 73 | 66 | 54 | 163 | Axial elongation, 1 mm | Hibbeler, Mechanics of Materials |
| 02 | 3869 | 324 | 270 | 464 | 1513 | Average axial stress, 40 MPa | Hibbeler, Mechanics of Materials |
| 03 | 3108 | 329 | 245 | 363 | 1112 | Effective stress, 105 kPa | Terzaghi, Peck & Mesri, Soil Mechanics in Engineering Practice |
| 04 | 3397 | 287 | 213 | 625 | 1205 | Kinetic energy, 60 kJ | Hibbeler, Engineering Mechanics, Dynamics |
| 05 | 2704 | 170 | 161 | 337 | 1088 | Normalweight concrete modulus, 23500 MPa | ACI 318M-19, Table 19.2.2.1(b) |
| 06 | 3266 | 249 | 233 | 343 | 1391 | Plastic moment, 200 kN·m | AISC 360-16, F2-1 |
| 07 | 6001 | 631 | 554 | 759 | 2224 | Undamped angular frequency, 3 rad/s | Chopra, Dynamics of Structures |
| 08 | 2996 | 261 | 240 | 442 | 1194 | Volume flow, 1.2 m³/s | Çengel & Cimbala, Fluid Mechanics |
| 09 | 337 | 34 | 33 | 39 | 79 | Orthometric height, 130 m | Ghilani & Wolf, Elementary Surveying |
| 10 | 1004 | 53 | 48 | 167 | 391 | PERT duration, 5 days | PMBOK Guide, 6th ed., §6.4.2.4 |
| 11 | 1351 | 99 | 88 | 168 | 479 | Horizontal cable tension, 1000 kN | Hibbeler, Structural Analysis |
| 12 | 3907 | 423 | 360 | 789 | 1314 | Rectangular second moment, 16 m⁴ | Hibbeler, Engineering Mechanics, Statics |
| 13 | 35 | 20 | 20 | 9 | 10 | Simply supported beam moment, 24 kN·m | Hibbeler, Structural Analysis |
| Total | 35420 | 3464 | 3024 | 5143 | 13024 | 13 cases | |

The readings identify the topics. The inputs and expected results are locally constructed examples. See `src/lib/formula_intelligence/faculty_benchmarks.ts` for assumptions, ordered units and independent SI calculations. The audit requires a matching model in each faculty. These 13 cases apply to 26 static entries including variants and compound cards. Matching a sample cannot certify other formulas, design-code compliance or all parameter ranges.

## Numerical limits and follow-up

- Inverse mode uses bisection and checks the forward residual. Choose one continuous branch with a sign change. Tangential roots and multiple roots need separate analysis. Commentary-only inputs are excluded.
- Differentiation and definite integration are numerical estimates for smooth single-variable functions. Sampling can miss oscillations and singularities. The matrix tools support square matrices of order 2–6 and one right-hand side. Use consistent units.
- The generic scalar evaluator traces arithmetic and displays inferred dimensions. Compatible unit selectors use explicit model units. Only the listed benchmarks include independent SI recomputation.
- Prioritize lesson-context review of warnings in faculties 12, 07 and 04. Check symbol meaning, subscript, unit-bearing empirical constants and whether the expression is an intermediate substitution. For each confirmed model, add an independent worked example and a failing counterexample before expanding matching rules.
