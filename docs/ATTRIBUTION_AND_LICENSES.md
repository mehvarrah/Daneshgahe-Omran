# Attribution, Open-Source Licenses & Academic References

> **Project:** Daneshgahe Omran (دانشگاه عمران — Civil Engineering Digital University)  
> **Primary Application License:** GNU General Public License v3.0 (`SPDX-License-Identifier: GPL-3.0-only`, see [`../LICENSE`](../LICENSE))<br>
> **Maintainer / Developer:** Morteza Abdi (`morteza.abdi@gmail.com`)

This document is the single source of truth for third-party software licenses, typography licenses, visual assets, and academic/code attributions used across **Daneshgahe Omran**.

---

## 1. Open-Source Software & Runtime Libraries

All runtime and build dependencies are declared in `package.json`:

| Package / Component | Purpose | License | Upstream / Copyright |
|---|---|---|---|
| **[Sprigo](https://github.com/ozerozdas/sprigo/tree/234e988)** | Adaptations of the path connector, local calendar and FSRS scheduling from `src/screens/Learn.tsx`, `src/progress.ts` and `src/srs.ts` in the learning journey | [MIT](licenses/Sprigo-MIT.txt) | Copyright (c) 2026 Mehmet Özer Özdaş |
| **ts-fsrs** | Spaced repetition for journey questions | [MIT](licenses/ts-fsrs-MIT.txt) | Copyright (c) 2026 Open Spaced Repetition |
| **React & React DOM** (`react`, `react-dom`) | UI component runtime | MIT | Meta Platforms, Inc. |
| **TypeScript** (`typescript`) | Static type system | Apache-2.0 | Microsoft Corporation |
| **Vite** (`vite`, `@vitejs/plugin-react`) | Build tool & dev server | MIT | Evan You & Vite Contributors |
| **Tailwind CSS** (`tailwindcss`, `@tailwindcss/vite`) | Utility-first styling engine | MIT | Tailwind Labs, Inc. |
| **Three.js** (`three`) | Interactive WebGL 3D labs & viewers | MIT | Three.js Authors |
| **KaTeX** (`katex`) | Fast client-side LaTeX math typesetting | MIT | Khan Academy |
| **Lucide React** (`lucide-react`) | Engineering & UI vector icon set | ISC | Lucide Contributors |
| **Motion** (`motion`) | Declarative UI transitions | MIT | Framer / Motion Authors |
| **Express** (`express`) | Local SPA / API static server | MIT | OpenJS Foundation & Contributors |
| **@ui-sdk/core & @ui-sdk/react** | UI primitive utilities | MIT | UI SDK Contributors |
| **Liquid Glass Kit** (`src/components/liquid-glass/`) | Verbatim vendored WebGL2 glass controls | MIT | Copyright (c) 2026 Bilal Abdullah Gürşen (`bilalgursen/liquid-glass`; full license preserved in `src/components/liquid-glass/LICENSE`) |

---

## 2. Self-Hosted Fonts & Typography

To guarantee fast, privacy-preserving first paint with zero third-party font requests on boot, typography is self-hosted:

| Font Family | Location | License | Attribution |
|---|---|---|---|
| **Vazirmatn Variable** (`Vazirmatn-Variable.woff2`) | `public/fonts/Vazirmatn-Variable.woff2` | SIL Open Font License 1.1 (OFL-1.1) | Saber Rastikerdar (`rastikerdar/vazirmatn`) |
| **KaTeX Math Fonts** (`*.woff2`) | Bundled via `katex` npm package | MIT / SIL OFL-1.1 | Khan Academy / AMS Computer Modern derivatives |

---

## 3. Visual, Mascot & Procedural 3D Assets

- **Brand Crest & Hero Imagery** (`public/images/university_crest.webp`, `public/images/omran-c/*.webp`, and WebP campus imagery): Original project assets prepared specifically for Daneshgahe Omran and delivered strictly in modern WebP format.
- **Procedural 3D Models & Simulation Rigs**: All Three.js geometries in the 3D Soil Mechanics Laboratory (`src/components/soil-lab/`), 3D Steel Connections Studio (`src/lib/steel_connections_3d/`), Structural Animation Studio (`src/components/structural/StructuralAnimationStudio.tsx`), and Chopra 3D Viewport (`src/components/chopra/Chopra3DViewport.tsx`) are generated procedurally in TypeScript without unlicensed third-party meshes.

---

## 4. Academic Textbooks, Open Courseware & Engineering Standards

### Educational vs. Code-Design Boundary Notice
All engineering calculators, finite-element solvers, and interactive lessons in Daneshgahe Omran are **original educational implementations** written in TypeScript/SI units for academic instruction and conceptual verification. They do **not** reproduce copyrighted building-code text verbatim and do **not** substitute for official building codes or sealed calculations by a licensed professional engineer.

### Primary Standards & Academic References Cited Across the 13 Faculties

| Domain | Standards & Codes Referenced | Canonical Textbooks & Open References |
|---|---|---|
| **Statics & Mechanics of Materials (`CE-100`)** | International System of Units (SI) | R. C. Hibbeler (*Engineering Mechanics: Statics*, *Mechanics of Materials*); Beer, Johnston, DeWolf & Mazurek; Gere & Goodno |
| **Structural Analysis & 2D FEM (`CE-200`)** | Direct Stiffness Method (SI) | R. C. Hibbeler (*Structural Analysis*); A. Kassimali (*Matrix Analysis of Structures*); R. D. Cook (*Concepts and Applications of Finite Element Analysis*) |
| **Soil Mechanics & Foundations (`CE-300`)** | ASTM D422, D698, D1557, D2435, D2850, D3080, D4318; USCS | B. M. Das (*Principles of Geotechnical Engineering*, *Principles of Foundation Engineering*); Terzaghi, Peck & Mesri; Holtz, Kovacs & Sheahan |
| **Highway & Transportation (`CE-400`)** | AASHTO Green Book, HCM | Garber & Hoel (*Traffic and Highway Engineering*); Mannering & Washburn |
| **Concrete & Reinforced Concrete (`CE-500`)** | ACI 318-19, ACI 211.1, Eurocode 2, Iranian National Building Code (Mabhas 9) | Wight & MacGregor (*Reinforced Concrete: Mechanics and Design*); A. M. Neville (*Properties of Concrete*) |
| **Structural Steel Design (`CE-600`)** | AISC 360-22 (LRFD/ASD), Eurocode 3, Iranian National Building Code (Mabhas 10) | Segui (*Steel Design*); Salmon, Johnson & Malhas (*Steel Structures*) |
| **Earthquake & Structural Dynamics (`CE-700`)** | ASCE 7, Eurocode 8, Iranian Seismic Code (Standard 2800) | Anil K. Chopra (*Dynamics of Structures*, 4th ed.); Newmark & Hall |
| **Water, Fluids & Hydraulics (`CE-800`)** | SI Fluid Mechanics & Open-Channel Hydraulics | Munson, Young & Okiishi; Frank M. White (*Fluid Mechanics*); Çengel & Cimbala; Chow (*Open-Channel Hydraulics*); MIT OCW 1.060 (CC BY-NC-SA 4.0 reference) |
| **Engineering Mathematics (`CE-000`)** | SI Scientific Computing | MIT OpenCourseWare 18.01SC, 18.02SC, 18.03, 18.06 (CC BY-NC-SA 4.0 reference); Kreyszig (*Advanced Engineering Mathematics*); Strang (*Linear Algebra*) |
| **Civil Engineering English (`ENG-000`)** | CEFR (Pre-A1 to C2), Iranian M.Sc. Civil Exam (Code 1264) | Academic ESP & Civil Engineering Terminology corpora |

---

## 5. Trilingual Display Specification (`RM-07`)

Daneshgahe Omran translates content across **2 languages** (Persian `fa` and English `en`) and offers **3 standardized display modes** governed by `src/platform/i18n/bilingual.ts`:

1. **`fa` (فارسی):** Full RTL Persian experience.
2. **`bi` (دوزبانه — Academic Bilingual):** RTL Persian primary layout paired with standardized LTR English (`dir="ltr" lang="en"`) technical headings, faculty/section titles, and key engineering terminology via `<BilingualSubtitle />`, keeping body prose single-language for clean readability.
3. **`en` (English):** Full LTR English experience.
