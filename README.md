<div align="center">

<img src="public/images/university_crest.webp" alt="Daneshkade Omran — Civil Engineering Digital University Crest" width="96" height="96" />

# دانشگاه عمران · Daneshkade Omran
### Civil Engineering Digital University, Interactive Virtual Labs & Engineering Simulation Platform

**Trilingual (`FA / FA+EN / EN`) · 13 Academic Faculties · 28 Engineering Solvers & Virtual Labs · Three.js 3D Studio · Interactive Formula Intelligence**

[![CI](https://img.shields.io/badge/CI-GitHub%20Actions%20(Node%2022)-2088FF?logo=githubactions&logoColor=white)](.github/workflows/ci.yml)
![Version](https://img.shields.io/badge/version-4.1.0-0ea5e9)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict%200%20Errors-3178c6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![Checks](https://img.shields.io/badge/npm%20run%20check-8%2C701%20passed-16a34a)
![Unit Tests](https://img.shields.io/badge/node%3Atest-237%20passed-10b981)

[Overview](#-overview) · [13 Faculties](#-13-academic-faculties) · [Flagship Systems](#-flagship-engineering-systems) · [Architecture](#-repository-architecture) · [Quick Start](#-quick-start) · [Verification](#-testing--verification) · [Disclaimer](#-engineering-disclaimer)

</div>

---

## Overview

**Daneshkade Omran (دانشگاه عمران)** is a full-featured, browser-native digital university and computational laboratory for undergraduate and graduate **Civil Engineering**. Designed with full **Persian (RTL)**, **English (LTR)**, and **Bilingual (`FA+EN`)** modes, calibrated **Light / Sepia / Dark** reading themes, and **KaTeX** mathematical typesetting, the platform combines structured academic curricula with live engineering solvers.

Every analytical engine—from 2D $P\text{-}\Delta$ Frame Finite Element Analysis and Open-Channel Fluid Hydraulics to Structural Dynamics (Chopra 4e), AISC 360-22 Steel Connections 3D CAD, and ACI 318 Concrete Design—is written as **pure, DOM-independent TypeScript modules** under `src/lib/`, backed by automated numerical regression tests, SSR rendering checks, and strict schema validation.

---

## 13 Academic Faculties

| Code | Faculty (`FA / EN`) | Core Curriculum, Solvers & Virtual Labs |
|---|---|---|
| `CE-000` | **ریاضیات و محاسبات مهندسی عمران**<br>Engineering Math & Computation | Calculus, Linear Algebra, ODE/Fourier, Numerical Methods, Probability/Statistics, Optimization & Civil Modeling Engines |
| `CE-100` | **استاتیک و مقاومت مصالح**<br>Statics & Mechanics of Materials | Statics Lab, full 16-chapter MecMovies 4.1 core (**164 interactive modules**), **48 standard beams**, Stress–Strain Lab, Mohr's Circle, Torsion, Buckling & 18 Advanced Mechanics Topics |
| `CE-200` | **تحلیل سازه**<br>Structural Analysis | 171-topic curriculum, **22 Virtual Labs**, **2D Frame & Truss FEM Solver** ($P\text{-}\Delta$, springs, settlements, thermal), Influence Lines, Pushover, Mesh Convergence & 11 Integrated Capstones |
| `CE-300` | **مکانیک خاک و مهندسی پی**<br>Geotechnical & Foundation Eng. | `GeotechCoreHub`, USCS/Phase Relations, Seepage & Effective Stress, 1D Consolidation, Rankine Retaining Walls, Shallow/Deep Foundations, Slope Stability & Liquefaction |
| `CE-400` | **راهسازی و مهندسی حمل‌ونقل**<br>Highway & Transportation Eng. | `HighwayCoreHub` & 12-mode Highway Lab: Horizontal/Vertical Curves, AASHTO 93 Pavement, Marshall Mix, Greenshields Traffic, 4-Step Modeling, HSM Safety, Culverts & Transit |
| `CE-500` | **مهندسی بتن و بتن‌آرمه**<br>Concrete & Reinforced Concrete | Concrete Technology & ACI 211 Mix Design, Whitney Block Flexure, ACI 318 Shear & Stirrups, $P\text{-}M$ Column Interaction, Development Length, Deflection, Prestressing & RC Capstones |
| `CE-600` | **مهندسی فولاد**<br>Structural Steel Design | `SteelCoreHub`, AISC 360-22 Member & Connection Designers, W-Shape Catalog, Seismic Braced/Moment Frames, **19 Interactive Three.js 3D Steel Connections** & 14 Capstones |
| `CE-700` | **مهندسی زلزله و دینامیک سازه**<br>Earthquake Eng. & Dynamics | **Chopra 4e Interactive Studios** (Chapters 1–4 physics engines + Persian audio study tracks), SDOF/MDOF Modal & SRSS, Newmark-$\beta$, Response Spectra, Base Isolation & Dampers |
| `CE-800` | **مهندسی آب و محیط‌زیست**<br>Water & Environmental Eng. | `WaterCoreHub`, **CE-801 Civil Fluid Mechanics Course Hub** (14 chapters, 15 Virtual Labs, 12 Live SI Simulations, 20 Graded Problems, 3 Exams), Pipe/Hardy-Cross Networks, Open Channels (GVF/Manning), Hydrology & Streeter–Phelps |
| `CE-900` | **نقشه‌برداری و ژئوماتیک**<br>Surveying & Geomatics | Differential Leveling & Closure Control, Bowditch Closed Traverse, Curve Stakeout, Prismoidal Earthwork Volumes, Photogrammetry GSD & GNSS |
| `CE-950` | **مدیریت ساخت و اجرا**<br>Construction Management | CPM/PERT Scheduling, Earned Value Management (`CPI/SPI/EAC`), Quantity Takeoff, Earthmoving Fleet Productivity, HSE Safety & Concrete QC |
| `CE-990` | **سازه‌های خاص**<br>Special Structures | HL-93 Girder Bridges, Tunneling & Barton Q-System, Tall Building Drift/$P\text{-}\Delta$, Airy/Morison Offshore Wave Loads, Domes & Cable Systems |
| `ENG-000` | **زبان انگلیسی عمومی و تخصصی عمران**<br>General & Civil Engineering English | Placement Assessment, Civil Engineering ESP Glossary, Spaced-Repetition System (SRS), MSc 1264 Vocabulary Track & Interactive Speech/Reading Coach |

---

## Flagship Engineering Systems

- **Interactive Formula Intelligence (`src/lib/formula_intelligence/`):** Click any KaTeX formula across all 13 faculties to open a domain-aware inspector that disambiguates shared symbols (e.g., $p, H, \lambda, \zeta, F_y, L_p$) strictly within the active faculty, explains physical meaning & SI dimensions, and provides an interactive plug-in Quick Calculator.
- **2D Frame & Truss FEM Analyzer (`src/lib/frame2d_engine.ts`):** Direct stiffness solver supporting 6-DOF Euler–Bernoulli beam-columns, end-moment releases with static condensation, rotated elastic springs, prescribed settlements, axial/gradient thermal loads, iterative $P\text{-}\Delta / P\text{-}\delta$ analysis with $LDL^T$ positive-definiteness buckling detection, and XSS-safe HTML/Markdown calculation reports.
- **Civil Engineering Fluid Mechanics (`CE-801` · `src/data/fluids_course/`):** Complete 14-chapter SI curriculum featuring 3 learning tracks, clear scope boundaries against downstream Hydraulics/Hydraulic Structures, 15 virtual lab protocols with explicit synthetic educational datasets and Theory-vs-Experiment plots, 12 live simulations inside `FluidMechanicsStudio`, 20 auto-graded SI problems (supporting Persian/English numerals), and 3 full assessments. See [`docs/FLUID_MECHANICS_COURSE_ARCHITECTURE.md`](./docs/FLUID_MECHANICS_COURSE_ARCHITECTURE.md).
- **Three.js 3D Structural & Steel Connections Studio (`src/lib/steel_connections_3d/`):** 19 AISC steel connections with 3-stage staggered CAD explosion kinematics, 3D mechanics viewers, WebGL capability detection, and automatic software-WebGL throttling.
- **WCAG 2.2 AAA Academic Reader Mode (`src/lib/reader_mode_engine.ts`):** Distraction-free long-form lesson reader with Light, Sepia, and Dark palettes, fluid typography controls, bookmarks, and bilingual reading-time estimation.
- **Adaptive Liquid Glass UI (`src/components/university-glass/`):** Hardware-gated WebGL2 glass effects capped to a strict GPU surface budget with automatic CSS fallbacks for mobile, low-RAM, and reduced-motion environments.

---

## Repository Architecture

Computational engines (`src/lib/`) are strictly decoupled from React UI components (`src/components/`) so every numerical solver runs directly in Node/TSX without browser dependencies.

```text
.
├── .github/workflows/ci.yml      # GitHub Actions CI (Node 22 · npm run check + build)
├── docs/
│   └── FLUID_MECHANICS_COURSE_ARCHITECTURE.md  # CE-801 architecture & chapter authoring guide
├── public/
│   ├── _headers                  # Static security & cache headers
│   ├── assignments/              # Legacy assignment redirect routes
│   ├── assets/aistudio/*.m4a     # Chopra Ch. 1 audio study tracks
│   ├── favicon.ico               # University crest favicon
│   ├── fonts/                    # Self-hosted Vazirmatn variable font
│   └── images/                   # WebP crest, campus panorama & geotechnical/steel/mechanics figures
├── scripts/
│   ├── verify_calculators.ts     # Analytical solvers, stress-strain, Frame2D & Timoshenko P-Δ suite
│   ├── verify_all_16_chapters.ts # 164 MecMovies modules, 34 solved problems & 22 exams suite
│   ├── verify_ui_render.tsx      # React SSR rendering verification across all 13 faculties
│   ├── verify_schema_links.ts    # Bilingual schema, strict KaTeX, asset & CE-801 Phases 1–8 gate
│   └── verify_browser_e2e.mjs    # Headless Chromium CDP end-to-end check
├── server.ts                     # Express 4 server (Vite dev middleware, static prod, /healthz, /readyz, /api/chapters)
├── src/
│   ├── App.tsx                   # Hash router, faculty portal, global search & lazy Suspense boundaries
│   ├── components/               # 123 modular React UI, SVG diagram, KaTeX, 3D & virtual lab components
│   ├── data/                     # 13-faculty registries, lesson banks, fluids_course/ & mecmovies.json
│   ├── lib/                      # 89 pure TypeScript solvers, engines, formula_intelligence/ & 28 unit test suites
│   └── utils/                    # Advanced mechanics mathematical helpers & tests
├── index.html                    # SPA entry point & SEO/OpenGraph metadata
├── netlify.toml                  # Netlify static deployment configuration
├── package.json                  # Scripts & dependencies
└── vite.config.ts                # Vite 8 + Tailwind CSS 4 + manual code-splitting config
```

### Server Endpoints (`server.ts`)
- `GET /healthz` — Service health probe (`200 OK`)
- `GET /readyz` — Readiness probe verifying `src/data/mecmovies.json` availability (`200` / `503`)
- `GET /api/chapters` — Cached chapter catalog (`Cache-Control: public, max-age=300`)

---

## Quick Start

### Prerequisites
- **Node.js** `>= 20.0.0` (Node **22 LTS** recommended)
- **npm** `>= 10`

### 1. Install & Run Development Server
```bash
git clone <REPOSITORY_URL>
cd <PROJECT_DIR>
npm install
npm run dev
```
The app runs at **`http://localhost:3000`** with Express + Vite middleware.

### 2. Production Build & Serve
```bash
npm run build
NODE_ENV=production npm start
```

### 3. Optional Environment Variables
```env
PORT=3000
APP_URL="http://localhost:3000"
```
No external API keys or database credentials are required to run the full offline/client-side educational platform.

---

## Testing & Verification

All verification suites run locally and on GitHub Actions CI:

| Command | Scope | Verified Result |
|---|---|---|
| `npm run typecheck` | Strict TypeScript validation (`tsc --noEmit`) | `0 errors` |
| `npm run test:calculators` | 28 engineering solvers, `Frame2D` $P\text{-}\Delta$, Timoshenko buckling & capstones | `990 passed, 0 failed` |
| `npm run test:content` | 16 MecMovies chapters, 164 modules, 34 solved problems & 22 exams | `3,313 passed, 0 failed` |
| `npm run test:ui` | React SSR render verification across all 13 faculties (zero `NaN` / crashes) | `838 passed, 0 failed` |
| `npm run test:schema` | Unique IDs, bilingual completeness, strict KaTeX (`trust: false`), local assets & CE-801 Phases 1–8 | `3,560 passed, 0 failed` |
| **`npm run check`** | Full integrated CI gate (`typecheck` + all 4 suites above) | **`8,701 passed, 0 failed`** |
| `npx tsx --test $(find src -name "*.test.ts")` | 28 modular `node:test` suites (Formula Intelligence, CE-801 QA, Chopra, Steel 3D, Reader Mode, Perf) | **`237 passed, 0 failed`** |

Run the complete pre-PR validation:
```bash
npm run check && npm run build
```

---

## Tech Stack

`React 19` · `TypeScript` · `Vite 8` · `Tailwind CSS 4` · `Three.js` · `KaTeX` · `Motion` · `Lucide React` · `Express 4`

---

## Engineering Disclaimer

All equations, solvers, virtual laboratory datasets, and simulations in **Daneshkade Omran** are built strictly for **academic instruction, conceptual understanding, and numerical verification**. Synthetic lab tables are explicitly labeled (`داده آموزشی فرضی` / `Synthetic Educational Data`). This software must **never** replace licensed structural, geotechnical, hydraulic, or transportation engineering design or full compliance with governing codes (**ACI 318 · AISC 360 · AASHTO · Eurocode · Iranian National Building Code / Standard 2800**).

---

<div align="center">

Developed by **Morteza Abdi (مرتضی عبدی)** · [morteza.abdi@gmail.com](mailto:morteza.abdi@gmail.com)

</div>
