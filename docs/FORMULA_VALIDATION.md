# Formula Explorer validation · 2026-12-21

This snapshot covers the static faculty data after the first scientific review following `d3eec28`. A row counts distinct normalized TeX strings within a faculty. Shared material is counted separately. Runtime-only JSX is outside the scan.

## Reproduce the checks

From the repository root, run

```sh
node_modules/.bin/tsx --import ./scripts/node_asset_loader.mjs --test src/lib/formula_intelligence/*.test.ts
FACULTY=1 node_modules/.bin/tsx --import ./scripts/node_asset_loader.mjs scripts/verify_formula_coverage.ts
```

For a review queue, use `FAST=1 DETAIL=1` instead of `FACULTY=1`. Each JSON array contains faculty, TeX, first calculator ID, symbol keys and dimensional status. FAST skips rendering. The final JSON object contains overall counts.

For arithmetic triage, run the same coverage command with `FAST=1 REVIEW=1`. Each flagged JSON record includes faculty, original TeX, the evaluated expression, computed and printed values, plus an optional conversion hypothesis. Compare against the lesson before making corrections.

## First scientific review

- Recomputed the final numerical operation in the first eligible equality chain for 2,919 entries. Of these, 2,802 agree within half a unit of the last printed decimal. Of the 117 remaining, 32 admit a unique candidate input unit in the converter. This is a hypothesis only. Earlier rounding, implicit scale changes and omitted assumptions require manual review.
- CE-802 now reports 5.51 m over 600 m (9.19 m/km). CE-809 now reports 2.35 m by hand. The supplied 1.54 m software result is about 34.5% lower. A model audit is needed to identify the cause. The tests read the actual bilingual examples and compare both against the SI calculator.
- Dimension warnings changed from 5,143 to 3,951. Incomplete checks increased from 13,024 to 14,785. Substitutions without units are now separated from symbolic comparisons. Nested sums are checked even inside products, radicals and fractions. The changes include reclassifications and newly detected conflicts.
- One generic scalar option was removed because it interpreted time histories as multiplication by time. The corpus size changed after revising the two bilingual hydraulics examples and the friction-model explanation.

## Coverage by faculty

Numeric includes calculators, related examples and supported imports into the numerical tools. Inverse counts expressions with input selection. Whether a solution exists depends on values, model constraints and the chosen interval. A warning means the inferred dimensions disagree. Incomplete means the evaluator lacks enough information for a comparison. Neither count establishes that a lesson contains an error.

| Faculty | Total | Numeric | Inverse | Recomputed | Review | Warnings | Incomplete |
|---|---:|---:|---:|---:|---:|---:|---:|
| Shared | 2948 | 511 | 493 | 178 | 6 | 496 | 995 |
| 01 | 497 | 73 | 66 | 37 | 0 | 38 | 186 |
| 02 | 3869 | 324 | 270 | 388 | 13 | 345 | 1687 |
| 03 | 3108 | 329 | 245 | 254 | 13 | 269 | 1274 |
| 04 | 3397 | 287 | 213 | 289 | 6 | 427 | 1469 |
| 05 | 2704 | 170 | 161 | 187 | 8 | 237 | 1231 |
| 06 | 3266 | 249 | 233 | 372 | 22 | 241 | 1571 |
| 07 | 6001 | 630 | 553 | 309 | 17 | 631 | 2386 |
| 08 | 2993 | 261 | 240 | 334 | 18 | 298 | 1368 |
| 09 | 337 | 34 | 33 | 16 | 0 | 36 | 93 |
| 10 | 1004 | 53 | 48 | 166 | 3 | 77 | 520 |
| 11 | 1351 | 99 | 88 | 131 | 10 | 113 | 561 |
| 12 | 3907 | 423 | 360 | 258 | 1 | 733 | 1434 |
| 13 | 35 | 20 | 20 | 0 | 0 | 10 | 10 |
| Total | 35417 | 3463 | 3023 | 2919 | 117 | 3951 | 14785 |

## Reference exercises

| Faculty | Example | Reading |
|---|---|---|
| 01 | Axial elongation, 1 mm | Hibbeler, Mechanics of Materials |
| 02 | Average axial stress, 40 MPa | Hibbeler, Mechanics of Materials |
| 03 | Effective stress, 105 kPa | Terzaghi, Peck & Mesri, Soil Mechanics in Engineering Practice |
| 04 | Kinetic energy, 60 kJ | Hibbeler, Engineering Mechanics, Dynamics |
| 04 | Space mean speed × density, 1800 veh/h | Roess, Prassas & McShane, Traffic Engineering, 5th ed. |
| 05 | Normalweight concrete modulus, 23500 MPa | ACI 318M-19, Table 19.2.2.1(b) |
| 06 | Plastic moment, 200 kN·m | AISC 360-16, F2-1 |
| 07 | Undamped angular frequency, 3 rad/s | Chopra, Dynamics of Structures |
| 07 | Cantilever stiffness, 3 MN/m | Chopra, Dynamics of Structures, Ch. 1, Appendix 1 |
| 08 | Volume flow, 1.2 m³/s | Çengel & Cimbala, Fluid Mechanics |
| 08 | Hazen–Williams head loss, 5.51 m | CE-802 HDPE main and EPANET 2.2 User Manual §3.1 |
| 09 | Orthometric height, 130 m | Ghilani & Wolf, Elementary Surveying |
| 10 | PERT duration, 5 days | PMBOK Guide, 6th ed., §6.4.2.4 |
| 11 | Horizontal cable tension, 1000 kN | Hibbeler, Structural Analysis |
| 12 | Rectangular second moment, 16 m⁴ | Hibbeler, Engineering Mechanics, Statics |
| 12 | Semicircle of radius 5 m, 5π m | OpenStax Precalculus 2e, §5.1 |
| 13 | Simply supported beam moment, 24 kN·m | Hibbeler, Structural Analysis |

The readings identify the topics. The inputs and expected results are locally constructed examples. See `src/lib/formula_intelligence/faculty_benchmarks.ts` for assumptions, ordered units and independent SI calculations. The audit requires a matching model in each faculty. These 17 cases apply to 33 static entries including variants and compound cards. Matching a sample cannot certify other formulas, design-code compliance or all parameter ranges.

## Numerical limits and follow-up

- Inverse mode uses bisection and checks the forward residual. Choose one continuous branch with a sign change. Tangential roots and multiple roots need separate analysis. Commentary-only inputs are excluded.
- Differentiation and definite integration are numerical estimates for smooth single-variable functions. Sampling can miss oscillations and singularities. The matrix tools support square matrices of order 2–6 and one right-hand side. Use consistent units.
- The generic scalar evaluator traces arithmetic and displays inferred dimensions. Compatible unit selectors use explicit model units. Only the listed benchmarks include independent SI recomputation.
- Prioritize arithmetic review in faculties 06, 08 and 07, and dimensional warnings in 12, 07 and 04. Check symbol meaning, subscript, unit-bearing empirical constants and whether the expression is an intermediate substitution. For each confirmed model, add an independent worked example and a failing counterexample before expanding matching rules.
