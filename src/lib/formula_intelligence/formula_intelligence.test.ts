import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import {
  buildHighlightedFormulaTex,
  matchDomGlyphToToken,
  parseFormulaAst,
} from './formula_ast_parser';
import {
  detectFormulaDomain,
  resolveFormulaOverview,
  resolveSymbolExplanation,
} from './context_and_explanation';
import {
  analyzeFormulaDimensions,
  formatDimensionVector,
  parseDimensionString,
} from './dimensional_analysis';
import {
  resolveQuickCalculator,
} from './quick_calculator';
import {
  FORMULA_OVERVIEW_CATALOG,
  SYMBOL_KNOWLEDGE_MAP,
  lookupSymbolKnowledge,
} from './symbol_knowledge_base';
import {
  renderSafeStaticKatex,
  segmentProseMath,
} from './prose_math_formatter';
import { FAC08_GROUP_A_LESSONS } from '../../data/faculties/fac08/fac08_group_a_lessons';
import {
  enhanceKatexPersianHtml,
  sanitizeUnicodeInLatex,
  splitFormulaClauses,
} from '../../components/lesson/TextbookMath';

describe('Interactive Formula Intelligence — AST Parser & Semantic Mapper', () => {
  it('parses implicit multi-symbol products such as M = EI\\kappa accurately', () => {
    const parsed = parseFormulaAst('M = EI\\kappa');
    const keys = parsed.uniqueSymbols.map((t) => t.canonicalKey);
    assert.deepEqual(keys, ['M', 'E', 'I', '\\kappa']);
    assert.equal(parsed.features.hasGreek, true);
  });

  it('distinguishes Greek uppercase vs lowercase and calculus accents', () => {
    const parsed = parseFormulaAst('\\Sigma F = m\\ddot{u} + c\\dot{u} + ku + \\sigma \\Delta');
    const keys = parsed.uniqueSymbols.map((t) => t.canonicalKey);
    assert.ok(keys.includes('\\Sigma'));
    assert.ok(keys.includes('\\sigma'));
    assert.ok(keys.includes('\\Delta'));
    assert.ok(keys.includes('\\ddot{u}'));
    assert.ok(keys.includes('\\dot{u}'));
    assert.equal(parsed.features.hasDerivative, true);
    assert.equal(parsed.features.hasGreek, true);
  });

  it('parses fractions, radicals, integrals, differentials, and matrices structurally', () => {
    const duhamel = parseFormulaAst('u(t) = \\frac{1}{m\\omega_d}\\int_0^t p(\\tau) e^{-\\zeta\\omega_n(t-\\tau)}\\sin\\omega_d(t-\\tau)\\,d\\tau');
    assert.equal(duhamel.features.hasFraction, true);
    assert.equal(duhamel.features.hasIntegral, true);
    assert.equal(duhamel.features.hasGreek, true);

    const denTokens = duhamel.tokens.filter((t) => t.parentConstruct === 'fraction_den').map((t) => t.canonicalKey);
    assert.ok(denTokens.includes('m'));
    assert.ok(denTokens.includes('\\omega_d'));
    assert.ok(duhamel.uniqueSymbols.some((t) => t.canonicalKey === 'd\\tau'));

    const rad = parseFormulaAst('\\omega_d = \\omega_n \\sqrt{1 - \\zeta^2}');
    assert.equal(rad.features.hasRadical, true);
    const zetaTok = rad.uniqueSymbols.find((t) => t.canonicalKey === '\\zeta');
    assert.ok(zetaTok);
    assert.equal(zetaTok.parentConstruct, 'radical');
    assert.equal(zetaTok.superscript, '2');

    const mat = parseFormulaAst('\\begin{bmatrix} m_1 & 0 \\\\ 0 & m_2 \\end{bmatrix}');
    assert.equal(mat.features.hasMatrix, true);
    assert.ok(mat.tokens.every((t) => t.parentConstruct === 'matrix'));
  });

  it('links repeated symbol occurrences and renders valid highlighted KaTeX without errors', () => {
    const parsed = parseFormulaAst('m\\ddot{u} + c\\dot{u} + ku = -m\\ddot{u}_g(t)');
    const mOccurrences = parsed.tokens.filter((t) => t.groupKey === 'm');
    assert.equal(mOccurrences.length, 2);
    assert.equal(mOccurrences[0].totalOccurrences, 2);
    assert.equal(mOccurrences[1].occurrenceIndex, 2);

    const highlighted = buildHighlightedFormulaTex(parsed, 'm', false);
    assert.ok(highlighted.includes('\\textcolor{#0066D6}{\\underline{m}}'));
    // Must render cleanly in KaTeX with throwOnError: true and output: 'html'
    const html = katex.renderToString(highlighted, {
      output: 'html',
      throwOnError: true,
      trust: false,
    });
    assert.ok(html.includes('katex-html'));
  });

  it('maps clicked KaTeX DOM glyphs back to exact parsed tokens', () => {
    const parsed = parseFormulaAst('M = EI\\kappa');
    const tokKappa = matchDomGlyphToToken(parsed, 'κ');
    assert.equal(tokKappa?.canonicalKey, '\\kappa');
    const tokI = matchDomGlyphToToken(parsed, 'I');
    assert.equal(tokI?.canonicalKey, 'I');
  });
});

describe('Interactive Formula Intelligence — Context Disambiguation & Scientific Governance', () => {
  it('disambiguates \\sigma across Mechanics of Materials, Geotech, and Statistics', () => {
    const mechFormula = '\\sigma = \\frac{My}{I}';
    const mechParsed = parseFormulaAst(mechFormula);
    const mechSigma = mechParsed.uniqueSymbols.find((t) => t.canonicalKey === '\\sigma')!;
    const mechExp = resolveSymbolExplanation(mechSigma, mechParsed, {
      fullTex: mechFormula,
      facultyId: 'fac01',
    });
    assert.equal(mechExp.primaryContext?.domain, 'statics_mechanics');
    assert.ok(mechExp.primaryContext?.units?.includes('MPa'));

    const geoFormula = "\\sigma' = \\sigma - u_w";
    const geoParsed = parseFormulaAst(geoFormula);
    const geoSigma = geoParsed.uniqueSymbols.find((t) => t.canonicalKey === '\\sigma')!;
    const geoExp = resolveSymbolExplanation(geoSigma, geoParsed, {
      fullTex: geoFormula,
      facultyId: 'fac05',
      surroundingText: 'اصل تنش مؤثر ترزاقی در خاک اشباع',
    });
    assert.equal(geoExp.primaryContext?.domain, 'geotech');
    assert.ok(geoExp.primaryContext?.units?.includes('kPa'));

    const statFormula = 'Z = \\frac{X - \\mu}{\\sigma}';
    const statParsed = parseFormulaAst(statFormula);
    const statSigma = statParsed.uniqueSymbols.find((t) => t.canonicalKey === '\\sigma')!;
    const statExp = resolveSymbolExplanation(statSigma, statParsed, {
      fullTex: statFormula,
      surroundingText: 'توزیع نرمال و انحراف معیار داده‌ها',
    });
    assert.equal(statExp.primaryContext?.domain, 'probability_stats');
  });

  it('disambiguates I between Moment of Inertia (Mechanics) and Impulse (Chopra Ch. 4)', () => {
    const bendParsed = parseFormulaAst('M = EI\\kappa');
    const bendI = bendParsed.uniqueSymbols.find((t) => t.canonicalKey === 'I')!;
    const bendExp = resolveSymbolExplanation(bendI, bendParsed, {
      fullTex: 'M = EI\\kappa',
      facultyId: 'fac01',
    });
    assert.equal(bendExp.primaryContext?.domain, 'statics_mechanics');
    assert.equal(bendExp.primaryContext?.dimensions, 'L⁴');

    const impFormula = 'I = \\int_0^{t_d} p(t)\\,dt';
    const impParsed = parseFormulaAst(impFormula);
    const impI = impParsed.uniqueSymbols.find((t) => t.canonicalKey === 'I')!;
    const impExp = resolveSymbolExplanation(impI, impParsed, {
      fullTex: impFormula,
      facultyId: 'fac07',
      lessonId: 'f7_ch04',
      surroundingText: 'تکانه کل بار ضربه‌ای پالس کوتاه',
    });
    assert.equal(impExp.primaryContext?.domain, 'structural_dynamics');
    assert.ok(impExp.primaryContext?.units?.includes('N·s'));
  });

  it('strictly marks unknown symbols as unverified without fabricating meanings or units', () => {
    const parsed = parseFormulaAst('Y_{\\text{custom}} = \\aleph + j');
    const unknownTok = parsed.tokens.find((t) => t.canonicalKey.includes('aleph'))!;
    const exp = resolveSymbolExplanation(unknownTok, parsed, { fullTex: parsed.rawTex });
    assert.equal(exp.verificationStatus, 'unverified');
    assert.equal(exp.entry, null);
    assert.equal(exp.primaryContext, null);
    assert.equal(exp.pronunciationFa, null);
    assert.equal(exp.speechText, null);
  });

  it('recognizes canonical civil engineering equations in expanded 24-entry Formula Overview', () => {
    assert.ok(FORMULA_OVERVIEW_CATALOG.length >= 24);
    assert.ok(lookupSymbolKnowledge('R_y', 'R'));
    assert.ok(lookupSymbolKnowledge('q_u', 'q'));
    assert.ok(lookupSymbolKnowledge('\\Gamma_n', '\\Gamma'));
    assert.ok(lookupSymbolKnowledge('T_v', 'T'));
    assert.ok(lookupSymbolKnowledge('R_h', 'R'));

    const eom = parseFormulaAst('m\\ddot{u} + c\\dot{u} + ku = -m\\ddot{u}_g(t)');
    const dom = detectFormulaDomain(eom, { fullTex: eom.rawTex, facultyId: 'fac07' });
    const overview = resolveFormulaOverview(eom, dom);
    assert.equal(overview?.id, 'eq_sdof_eom_seismic');

    const bend = parseFormulaAst('M = EI\\kappa');
    const bendOverview = resolveFormulaOverview(bend, 'statics_mechanics');
    assert.equal(bendOverview?.id, 'eq_moment_curvature');

    const terz = parseFormulaAst("q_u = c'N_c + \\gamma D_f N_q + 0.5\\gamma B N_\\gamma");
    const terzOverview = resolveFormulaOverview(terz, 'geotech');
    assert.equal(terzOverview?.id, 'eq_terzaghi_bearing_capacity');
  });
});

describe('Interactive Formula Intelligence — Automatic Dimensional Consistency Engine', () => {
  it('parses SI base dimension strings accurately', () => {
    const stress = parseDimensionString('M·L⁻¹·T⁻²');
    assert.deepEqual(stress, { M: 1, L: -1, T: -2, Theta: 0 });
    assert.equal(formatDimensionVector(stress), 'M·L⁻¹·T⁻²');
    assert.deepEqual(parseDimensionString('1'), { M: 0, L: 0, T: 0, Theta: 0 });
  });

  it('verifies SDOF equation of motion m\\ddot{u} + c\\dot{u} + ku = p(t) as consistent [M·L·T⁻²]', () => {
    const tex = 'm\\ddot{u} + c\\dot{u} + ku = p(t)';
    const parsed = parseFormulaAst(tex);
    const report = analyzeFormulaDimensions(parsed, { fullTex: tex, facultyId: 'fac07' });
    assert.equal(report.status, 'consistent');
    assert.equal(report.additiveHomogeneous, true);
    assert.equal(report.lhsFormatted, 'M·L·T⁻²');
    assert.equal(report.rhsFormatted, 'M·L·T⁻²');
  });

  it('verifies natural period T_n = 2\\pi\\sqrt{\\frac{m}{k}} as consistent [T]', () => {
    const tex = 'T_n = 2\\pi\\sqrt{\\frac{m}{k}}';
    const parsed = parseFormulaAst(tex);
    const report = analyzeFormulaDimensions(parsed, { fullTex: tex, facultyId: 'fac07' });
    assert.equal(report.status, 'consistent');
    assert.equal(report.lhsFormatted, 'T');
    assert.equal(report.rhsFormatted, 'T');
  });

  it('verifies Navier flexure \\sigma = \\frac{My}{I} as consistent [M·L⁻¹·T⁻²]', () => {
    const tex = '\\sigma = \\frac{My}{I}';
    const parsed = parseFormulaAst(tex);
    const report = analyzeFormulaDimensions(parsed, { fullTex: tex, facultyId: 'fac01' });
    assert.equal(report.status, 'consistent');
    assert.equal(report.lhsFormatted, 'M·L⁻¹·T⁻²');
    assert.equal(report.rhsFormatted, 'M·L⁻¹·T⁻²');
  });

  it('detects dimensional mismatch on intentionally inconsistent M = EI', () => {
    const tex = 'M = EI';
    const parsed = parseFormulaAst(tex);
    const report = analyzeFormulaDimensions(parsed, { fullTex: tex, facultyId: 'fac01' });
    assert.equal(report.status, 'mismatch');
    assert.equal(report.lhsFormatted, 'M·L²·T⁻²');
    assert.equal(report.rhsFormatted, 'M·L³·T⁻²');
  });

  it('strictly returns incomplete without inventing dimensions for unknown symbols', () => {
    const tex = '\\aleph = m k';
    const parsed = parseFormulaAst(tex);
    const report = analyzeFormulaDimensions(parsed, { fullTex: tex });
    assert.equal(report.status, 'incomplete');
    assert.ok(report.missingSymbols.length > 0);
  });
});

describe('Interactive Formula Intelligence — Quick Value Plug-in Calculator', () => {
  it('evaluates Tier 1 canonical calculators accurately with physical validation guards', () => {
    // 1) Natural Period T_n = 2*pi*sqrt(m/k)
    const tnParsed = parseFormulaAst('T_n = 2\\pi\\sqrt{\\frac{m}{k}}');
    const tnCalc = resolveQuickCalculator(tnParsed, 'structural_dynamics', { fullTex: tnParsed.rawTex, facultyId: 'fac07' });
    assert.equal(tnCalc?.id, 'eq_natural_period');
    const tnOut = tnCalc!.evaluate({ m: 1000, k: 4000 });
    assert.equal(tnOut.valid, true);
    assert.ok(Math.abs(tnOut.value! - Math.PI) < 1e-6);
    assert.equal(tnCalc!.evaluate({ m: -5, k: 4000 }).valid, false);

    // 2) Harmonic DAF R_d
    const rdParsed = parseFormulaAst('R_d = \\frac{1}{\\sqrt{(1 - r^2)^2 + (2\\zeta r)^2}}');
    const rdCalc = resolveQuickCalculator(rdParsed, 'structural_dynamics', { fullTex: rdParsed.rawTex, facultyId: 'fac07' });
    assert.equal(rdCalc?.id, 'eq_harmonic_rd');
    const rdRes = rdCalc!.evaluate({ r: 1, zeta: 0.05 });
    assert.equal(rdRes.valid, true);
    assert.ok(Math.abs(rdRes.value! - 10) < 1e-6);
    // Undamped resonance singularity guard
    assert.equal(rdCalc!.evaluate({ r: 1, zeta: 0 }).valid, false);

    // 3) Navier Flexural Stress
    const navParsed = parseFormulaAst('\\sigma = \\frac{My}{I}');
    const navCalc = resolveQuickCalculator(navParsed, 'statics_mechanics', { fullTex: navParsed.rawTex, facultyId: 'fac01' });
    assert.equal(navCalc?.id, 'eq_flexure_stress');
    const navRes = navCalc!.evaluate({ M: 100, y: 200, I: 100 });
    assert.equal(navRes.valid, true);
    assert.equal(navRes.value, 200);

    // 4) Pushover R_y = sqrt(2*mu - 1)
    const ryParsed = parseFormulaAst('R_y = \\sqrt{2\\mu - 1}');
    const ryCalc = resolveQuickCalculator(ryParsed, 'structural_dynamics', { fullTex: ryParsed.rawTex, facultyId: 'fac07' });
    assert.equal(ryCalc?.id, 'eq_inelastic_ry_mu');
    const ryRes = ryCalc!.evaluate({ mu: 5 });
    assert.equal(ryRes.valid, true);
    assert.equal(ryRes.value, 3);
    assert.equal(ryCalc!.evaluate({ mu: 0.5 }).valid, false);

    // 5) Terzaghi Ultimate Bearing Capacity
    const terzParsed = parseFormulaAst("q_u = c'N_c + \\gamma D_f N_q + 0.5\\gamma B N_\\gamma");
    const terzCalc = resolveQuickCalculator(terzParsed, 'geotech', { fullTex: terzParsed.rawTex, facultyId: 'fac05' });
    assert.equal(terzCalc?.id, 'eq_terzaghi_bearing_capacity');
    const terzRes = terzCalc!.evaluate({ c: 15, phi: 30, gamma: 18, Df: 1.5, B: 2.0 });
    assert.equal(terzRes.valid, true);
    assert.ok(terzRes.value! > 1000);
  });

  it('evaluates Tier 2 generic algebraic equations safely and guards division by zero', () => {
    const genParsed = parseFormulaAst('y = \\frac{2x + 3z}{w}');
    const genCalc = resolveQuickCalculator(genParsed, 'general_math', { fullTex: genParsed.rawTex });
    assert.equal(genCalc?.mode, 'generic_algebraic');
    const ok = genCalc!.evaluate({ x: 4, z: 2, w: 7 });
    assert.equal(ok.valid, true);
    assert.ok(Math.abs(ok.value! - 2) < 1e-9);
    const divZero = genCalc!.evaluate({ x: 4, z: 2, w: 0 });
    assert.equal(divZero.valid, false);
  });
});

describe('KaTeX Typesetting Bug Fixes — Unicode Normalization, Clause Splitting, Persian RTL', () => {
  it('normalizes stray Unicode math symbols outside \\text{...} while preserving Persian inside \\text{...}', () => {
    const raw = '\\sigma² ≤ 250 × 10⁶ + \\text{تنش مجاز}';
    const clean = sanitizeUnicodeInLatex(raw);
    assert.ok(clean.includes('^2'));
    assert.ok(clean.includes('\\le '));
    assert.ok(clean.includes('\\times '));
    assert.ok(clean.includes('\\text{تنش مجاز}'));
    // Must compile cleanly with KaTeX throwOnError: true
    const html = katex.renderToString(clean, { output: 'html', throwOnError: true, strict: false });
    assert.ok(html.includes('katex-html'));
  });

  it('wraps Persian \\text{...} spans with dir="rtl" and katex-fa-text class', () => {
    const rawHtml = katex.renderToString('V = \\text{برش پایه}', {
      output: 'html',
      throwOnError: true,
      strict: false,
    });
    const enhanced = enhanceKatexPersianHtml(rawHtml);
    assert.ok(enhanced.includes('katex-fa-text'));
    assert.ok(enhanced.includes('dir="rtl"'));
  });

  it('splits formula clauses only at top-level commas without breaking \\left...\\right or \\begin{cases}', () => {
    const paired = 'a = 1 , b = \\left( x , y \\right) , c = \\begin{cases} 1 & t > 0 , \\\\ 0 & t \\le 0 \\end{cases}';
    const clauses = splitFormulaClauses(paired);
    assert.equal(clauses.length, 3);
    assert.equal(clauses[0], 'a = 1');
    assert.equal(clauses[1], 'b = \\left( x , y \\right)');
    assert.ok(clauses[2].startsWith('c = \\begin{cases}'));
  });
});

describe('Interactive Formula Intelligence — University-Wide Coverage (All 13 Faculties + Physics + Math)', () => {
  it('routes every single one of the 13 faculties to its exact academic domain', () => {
    const neutral = parseFormulaAst('x = y');
    const expected: [string, string][] = [
      ['fac01', 'statics_mechanics'],
      ['fac02', 'structural_analysis'],
      ['fac03', 'geotech'],
      ['fac04', 'transportation'],
      ['fac05', 'concrete_design'],
      ['fac06', 'steel_design'],
      ['fac07', 'structural_dynamics'],
      ['fac08', 'hydraulics_water'],
      ['fac09', 'surveying'],
      ['fac10', 'construction_mgmt'],
      ['fac11', 'special_structures'],
      ['fac12', 'general_math'],
      ['fac13', 'general_math'],
    ];
    for (const [facId, domain] of expected) {
      assert.equal(
        detectFormulaDomain(neutral, { fullTex: 'x = y', facultyId: facId }),
        domain,
        `Faculty ${facId} must route to ${domain}`
      );
    }
  });

  it('disambiguates multi-domain symbols (w, q, R, C, i, Z, H) accurately across Civil, Physics, and Math', () => {
    // w: distributed load in Structural Analysis vs moisture content in Geotech
    const beamP = parseFormulaAst('M = \\frac{wL^2}{8}');
    const wBeam = beamP.uniqueSymbols.find((t) => t.canonicalKey === 'w')!;
    const wBeamExp = resolveSymbolExplanation(wBeam, beamP, { fullTex: beamP.rawTex, facultyId: 'fac02' });
    assert.equal(wBeamExp.primaryContext?.domain, 'structural_analysis');

    const soilP = parseFormulaAst('S_r e = w G');
    const wSoil = soilP.uniqueSymbols.find((t) => t.canonicalKey === 'w')!;
    const wSoilExp = resolveSymbolExplanation(wSoil, soilP, { fullTex: soilP.rawTex, facultyId: 'fac03' });
    assert.equal(wSoilExp.primaryContext?.domain, 'geotech');

    // Z: plastic section modulus in Steel vs standard normal Z-score in Stats
    const steelP = parseFormulaAst('M_p = F_y Z');
    const zSteel = steelP.uniqueSymbols.find((t) => t.canonicalKey === 'Z')!;
    const zSteelExp = resolveSymbolExplanation(zSteel, steelP, { fullTex: steelP.rawTex, facultyId: 'fac06' });
    assert.equal(zSteelExp.primaryContext?.domain, 'steel_design');

    const statsP = parseFormulaAst('Z = \\frac{X - \\mu}{\\sigma}');
    const zStats = statsP.uniqueSymbols.find((t) => t.canonicalKey === 'Z')!;
    const zStatsExp = resolveSymbolExplanation(zStats, statsP, { fullTex: statsP.rawTex, facultyId: 'fac12', surroundingText: 'توزیع نرمال و آمار' });
    assert.equal(zStatsExp.primaryContext?.domain, 'probability_stats');

    // i: hydraulic gradient in Geotech vs interest rate in Construction Mgmt
    const darcyP = parseFormulaAst('v = k i');
    const iDarcy = darcyP.uniqueSymbols.find((t) => t.canonicalKey === 'i')!;
    const iDarcyExp = resolveSymbolExplanation(iDarcy, darcyP, { fullTex: darcyP.rawTex, facultyId: 'fac03' });
    assert.equal(iDarcyExp.primaryContext?.domain, 'geotech');

    const econP = parseFormulaAst('F = P(1 + i)^n');
    const iEcon = econP.uniqueSymbols.find((t) => t.canonicalKey === 'i')!;
    const iEconExp = resolveSymbolExplanation(iEcon, econP, { fullTex: econP.rawTex, facultyId: 'fac10' });
    assert.equal(iEconExp.primaryContext?.domain, 'construction_mgmt');
  });

  it('verifies SI dimensional consistency across Physics, Hydraulics, Concrete, Steel, Geotech, and multi-clause formulas', () => {
    const cases: [string, string, string][] = [
      ['F = m a', 'fac12', 'M·L·T⁻²'],
      ['E_k = \\frac{1}{2} m v^2', 'fac12', 'M·L²·T⁻²'],
      ['P = \\rho g h', 'fac08', 'M·L⁻¹·T⁻²'],
      ['p = \\gamma h', 'fac08', 'M·L⁻¹·T⁻²'],
      ['\\rho = m / V', 'fac03', 'M·L⁻³'],
      ['\\text{Re} = \\frac{\\rho V D}{\\mu}', 'fac08', '1'],
      ['h_f = f \\frac{L}{D} \\frac{V^2}{2g}', 'fac08', 'L'],
      ['M_p = F_y Z_x', 'fac06', 'M·L²·T⁻²'],
      ['V_s = \\frac{A_v f_{yt} d}{s}', 'fac05', 'M·L·T⁻²'],
      ['T_v = \\frac{c_v t}{H_{dr}^2}', 'fac03', '1'],
      ['H = \\frac{w L^2}{8 f}', 'fac11', 'M·L·T⁻²'],
      ['F = m a \\implies a = \\frac{F}{m}', 'fac12', 'M·L·T⁻²'],
    ];

    for (const [tex, facultyId, expectedDim] of cases) {
      const parsed = parseFormulaAst(tex);
      const rep = analyzeFormulaDimensions(parsed, { fullTex: tex, facultyId });
      assert.equal(rep.status, 'consistent', `Expected consistent for ${tex}, got ${rep.status} (LHS=${rep.lhsFormatted}, RHS=${rep.rhsFormatted}, missing=${rep.missingSymbols.join(',')})`);
      assert.equal(rep.lhsFormatted, expectedDim, `Expected LHS dim ${expectedDim} for ${tex}`);
    }
  });

  it('provides 50+ canonical equation overviews and Tier 1 Quick Calculators across all disciplines', () => {
    assert.ok(FORMULA_OVERVIEW_CATALOG.length >= 50, `Expected >= 50 canonical equations, got ${FORMULA_OVERVIEW_CATALOG.length}`);

    // Geotech: Mohr-Coulomb
    const mcP = parseFormulaAst("\\tau_f = c' + \\sigma'\\tan\\varphi'");
    const mcCalc = resolveQuickCalculator(mcP, 'geotech', { fullTex: mcP.rawTex, facultyId: 'fac03' });
    assert.equal(mcCalc?.id, 'eq_mohr_coulomb');
    assert.ok(Math.abs(mcCalc!.evaluate({ c: 10, sigma: 100, phi: 45 }).value! - 110) < 1e-6);

    // Transportation: AASHTO SSD
    const ssdP = parseFormulaAst('\\text{SSD} = 0.278 V t + \\frac{V^2}{254(a/9.81 + G)}');
    const ssdCalc = resolveQuickCalculator(ssdP, 'transportation', { fullTex: ssdP.rawTex, facultyId: 'fac04' });
    assert.equal(ssdCalc?.id, 'eq_aashto_ssd');
    assert.equal(ssdCalc!.evaluate({ V: 90, t: 2.5, a: 3.4, G: 0 }).valid, true);

    // Concrete: ACI E_c & V_s
    const ecP = parseFormulaAst("E_c = 4700\\sqrt{f'_c}");
    const ecCalc = resolveQuickCalculator(ecP, 'concrete_design', { fullTex: ecP.rawTex, facultyId: 'fac05' });
    assert.equal(ecCalc?.id, 'eq_aci_ec');
    assert.ok(Math.abs(ecCalc!.evaluate({ fc: 25 }).value! - 23500) < 1e-6);

    // Steel: Plastic Moment M_p = F_y Z_x
    const mpP = parseFormulaAst('M_p = F_y Z_x');
    const mpCalc = resolveQuickCalculator(mpP, 'steel_design', { fullTex: mpP.rawTex, facultyId: 'fac06' });
    assert.equal(mpCalc?.id, 'eq_steel_mp');
    assert.equal(mpCalc!.evaluate({ Fy: 250, Zx: 1000 }).value, 250);

    // Hydraulics: Reynolds & Darcy-Weisbach
    const reP = parseFormulaAst('\\text{Re} = \\frac{\\rho V D}{\\mu}');
    const reCalc = resolveQuickCalculator(reP, 'hydraulics_water', { fullTex: reP.rawTex, facultyId: 'fac08' });
    assert.equal(reCalc?.id, 'eq_reynolds');
    assert.equal(reCalc!.evaluate({ rho: 1000, V: 2, D: 0.1, mu: 0.001 }).value, 200000);

    // Construction Mgmt: EVM SPI & Compound Interest
    const spiP = parseFormulaAst('\\text{SPI} = \\frac{\\text{EV}}{\\text{PV}}');
    const spiCalc = resolveQuickCalculator(spiP, 'construction_mgmt', { fullTex: spiP.rawTex, facultyId: 'fac10' });
    assert.equal(spiCalc?.id, 'eq_evm_spi');
    assert.equal(spiCalc!.evaluate({ EV: 450, PV: 500 }).value, 0.9);

    // Special Structures: Parabolic Cable Tension H = wL² / 8f
    const cabP = parseFormulaAst('H = \\frac{wL^2}{8f}');
    const cabCalc = resolveQuickCalculator(cabP, 'special_structures', { fullTex: cabP.rawTex, facultyId: 'fac11' });
    assert.equal(cabCalc?.id, 'eq_cable_tension');
    assert.equal(cabCalc!.evaluate({ w: 40, L: 100, f: 10 }).value, 5000);

    // Physics: Kinetic Energy & Normal Z-Score
    const ekP = parseFormulaAst('E_k = \\frac{1}{2} m v^2');
    const ekCalc = resolveQuickCalculator(ekP, 'physics_mechanics', { fullTex: ekP.rawTex, facultyId: 'fac12' });
    assert.equal(ekCalc?.id, 'eq_kinetic_energy');
    assert.equal(ekCalc!.evaluate({ m: 10, v: 4 }).value, 80);

    const zP = parseFormulaAst('Z = \\frac{X - \\mu}{\\sigma}');
    const zCalc = resolveQuickCalculator(zP, 'probability_stats', { fullTex: zP.rawTex, facultyId: 'fac12' });
    assert.equal(zCalc?.id, 'eq_normal_zscore');
    assert.equal(zCalc!.evaluate({ X: 36, mu: 30, sigma: 3 }).value, 2);
  });

  it('parses engineering acronyms atomically without splitting into single letters (e.g., PI != P * I)', () => {
    // Geotech Atterberg limits: PI = LL - PL
    const piAst = parseFormulaAst('PI = LL - PL');
    const piKeys = piAst.uniqueSymbols.map((t) => t.canonicalKey);
    assert.deepEqual(piKeys, ['PI', 'LL', 'PL']);
    assert.ok(!piKeys.includes('P'), 'PI must never split into P (axial load)');
    assert.ok(!piKeys.includes('I'), 'PI must never split into I (inertia)');

    // Clicking 'P' glyph inside KaTeX-rendered PI must resolve back to atomic PI token
    const clickedP = matchDomGlyphToToken(piAst, 'P');
    assert.equal(clickedP?.canonicalKey, 'PI');

    // Liquidity Index
    const liAst = parseFormulaAst('\\text{LI} = \\frac{w - \\text{PL}}{\\text{PI}}');
    assert.deepEqual(liAst.uniqueSymbols.map((t) => t.canonicalKey), ['LI', 'w', 'PL', 'PI']);

    // CPM & EVM acronyms
    const tfAst = parseFormulaAst('TF = LS - ES');
    assert.deepEqual(tfAst.uniqueSymbols.map((t) => t.canonicalKey), ['TF', 'LS', 'ES']);

    const eacAst = parseFormulaAst('EAC = \\frac{BAC}{CPI}');
    assert.deepEqual(eacAst.uniqueSymbols.map((t) => t.canonicalKey), ['EAC', 'BAC', 'CPI']);

    // Steel LRFD DCR & Environmental BOD_5
    const dcrAst = parseFormulaAst('DCR = \\frac{P_u}{\\varphi_c P_n}');
    assert.ok(dcrAst.uniqueSymbols.some((t) => t.canonicalKey === 'DCR'));
    assert.ok(dcrAst.uniqueSymbols.some((t) => t.canonicalKey === '\\varphi_c'));

    const bodAst = parseFormulaAst('BOD_5 = L_0(1 - e^{-k_d t})');
    assert.ok(bodAst.uniqueSymbols.some((t) => t.canonicalKey === 'BOD_5' || t.baseSymbol === 'BOD'));
  });

  it('prevents Structural Dynamics context leakage across Geotech, Concrete, Steel, Transportation, Surveying & Structural Analysis', () => {
    const assertDomainAndNotDynamics = (
      tex: string,
      symbolKey: string,
      facultyId: string,
      expectedDomain: string,
      expectedTitleFragment: string
    ) => {
      const ast = parseFormulaAst(tex);
      const tok = ast.uniqueSymbols.find((t) => t.canonicalKey === symbolKey || t.baseSymbol === symbolKey);
      assert.ok(tok, `Symbol ${symbolKey} must be parsed in ${tex}`);
      const exp = resolveSymbolExplanation(tok, ast, { fullTex: tex, facultyId });
      assert.notEqual(exp.verificationStatus, 'unverified', `${symbolKey} in ${facultyId} must be verified or context_dependent`);
      assert.equal(exp.primaryContext?.domain, expectedDomain, `${symbolKey} in ${facultyId} leaked to ${exp.primaryContext?.domain}`);
      assert.notEqual(exp.primaryContext?.domain, 'structural_dynamics', `${symbolKey} in ${facultyId} leaked to structural_dynamics`);
      assert.ok(
        exp.titleFa.includes(expectedTitleFragment),
        `Expected titleFa of ${symbolKey} in ${facultyId} ("${exp.titleFa}") to contain "${expectedTitleFragment}"`
      );
    };

    // Geotech (fac03): PI, c, u, k, \varphi, C_s
    assertDomainAndNotDynamics('PI = LL - PL', 'PI', 'fac03', 'geotech', 'خمیری');
    assertDomainAndNotDynamics("\\tau_f = c' + \\sigma' \\tan\\varphi'", 'c', 'fac03', 'geotech', 'چسبندگی');
    assertDomainAndNotDynamics("\\sigma' = \\sigma - u", 'u', 'fac03', 'geotech', 'حفره‌ای');
    assertDomainAndNotDynamics('v = k i', 'k', 'fac03', 'geotech', 'نفوذپذیری');
    assertDomainAndNotDynamics("\\tau_f = c' + \\sigma' \\tan\\varphi'", '\\varphi', 'fac03', 'geotech', 'اصطکاک');
    assertDomainAndNotDynamics('S_c = \\frac{C_s H}{1 + e_0}', 'C_s', 'fac03', 'geotech', 'تورم');

    // Concrete (fac05): f_r, c, f, \varphi, \Delta
    assertDomainAndNotDynamics("f_r = 0.62 \\lambda \\sqrt{f'_c}", 'f_r', 'fac05', 'concrete_design', 'مدول گسیختگی');
    assertDomainAndNotDynamics('a = \\beta_1 c', 'c', 'fac05', 'concrete_design', 'تار خنثی');
    assertDomainAndNotDynamics('f = E_s \\varepsilon_s', 'f', 'fac05', 'concrete_design', 'تنش');
    assertDomainAndNotDynamics('\\varphi M_n \\ge M_u', '\\varphi', 'fac05', 'concrete_design', 'کاهش مقاومت');
    assertDomainAndNotDynamics('\\Delta = \\frac{5 w L^4}{384 E_c I_e}', '\\Delta', 'fac05', 'concrete_design', 'خیز');

    // Steel (fac06): F_e, \varphi_c, \Omega, t
    assertDomainAndNotDynamics('F_e = \\frac{\\pi^2 E}{(L_c / r)^2}', 'F_e', 'fac06', 'steel_design', 'اویلر');
    assertDomainAndNotDynamics('P_u \\le \\varphi_c P_n', '\\varphi_c', 'fac06', 'steel_design', 'کاهش مقاومت');
    assertDomainAndNotDynamics('P_a \\le P_n / \\Omega', '\\Omega', 'fac06', 'steel_design', 'ضریب اطمینان');
    assertDomainAndNotDynamics('A_n = (b - d_h) t', 't', 'fac06', 'steel_design', 'ضخامت');

    // Transportation (fac04): c, e, f, t, t_r
    assertDomainAndNotDynamics('v / c \\le 1', 'c', 'fac04', 'transportation', 'ظرفیت');
    assertDomainAndNotDynamics('e + f = \\frac{V^2}{127 R}', 'e', 'fac04', 'transportation', 'بربلندی');
    assertDomainAndNotDynamics('e + f = \\frac{V^2}{127 R}', 'f', 'fac04', 'transportation', 'اصطکاک');
    assertDomainAndNotDynamics('SSD = 0.278 V t', 't', 'fac04', 'transportation', 'عکس‌العمل');
    assertDomainAndNotDynamics('d_r = 0.278 V t_r', 't_r', 'fac04', 'transportation', 'عکس‌العمل');

    // Surveying (fac09): FS, BS, HI, \Delta
    assertDomainAndNotDynamics('HI = BM + BS', 'HI', 'fac09', 'surveying', 'ارتفاع خط دید');
    assertDomainAndNotDynamics('Elev = HI - FS', 'FS', 'fac09', 'surveying', 'قرائت جلو');
    assertDomainAndNotDynamics('T = R \\tan(\\Delta / 2)', '\\Delta', 'fac09', 'surveying', 'انحراف');

    // Structural Analysis (fac02): k, u, \Delta
    assertDomainAndNotDynamics('k = \\frac{4EI}{L}', 'k', 'fac02', 'structural_analysis', 'سختی');
    assertDomainAndNotDynamics('P = k u', 'u', 'fac02', 'structural_analysis', 'تغییرمکان');
    assertDomainAndNotDynamics('\\Delta = \\frac{P L^3}{48 E I}', '\\Delta', 'fac02', 'structural_analysis', 'خیز');
  });

  it('resolves and accurately evaluates newly expanded canonical overviews and Tier 1 calculators across all faculties', () => {
    assert.ok(FORMULA_OVERVIEW_CATALOG.length >= 80, `Expected >= 80 canonical overviews, got ${FORMULA_OVERVIEW_CATALOG.length}`);

    // Geotech: PI, LI, gamma_d, i_cr, OCR
    const piAst = parseFormulaAst('PI = LL - PL');
    const piCalc = resolveQuickCalculator(piAst, 'geotech', { fullTex: piAst.rawTex, facultyId: 'fac03' });
    assert.equal(piCalc?.id, 'eq_geotech_pi');
    assert.equal(piCalc!.evaluate({ LL: 48, PL: 22 }).value, 26);
    assert.equal(piCalc!.evaluate({ LL: 20, PL: 30 }).valid, false);

    const liAst = parseFormulaAst('LI = \\frac{w - PL}{PI}');
    const liCalc = resolveQuickCalculator(liAst, 'geotech', { fullTex: liAst.rawTex, facultyId: 'fac03' });
    assert.equal(liCalc?.id, 'eq_geotech_li');
    assert.ok(Math.abs(liCalc!.evaluate({ w: 35, PL: 20, LL: 50 }).value! - 0.5) < 1e-9);
    assert.equal(liCalc!.evaluate({ w: 35, PL: 20, LL: 20 }).valid, false);

    const gdAst = parseFormulaAst('\\gamma_d = \\frac{\\gamma}{1 + w}');
    const gdCalc = resolveQuickCalculator(gdAst, 'geotech', { fullTex: gdAst.rawTex, facultyId: 'fac03' });
    assert.equal(gdCalc?.id, 'eq_geotech_gamma_d');
    assert.ok(Math.abs(gdCalc!.evaluate({ gamma: 19.8, wPct: 10 }).value! - 18) < 1e-6);

    const icrAst = parseFormulaAst('i_{cr} = \\frac{G_s - 1}{1 + e}');
    const icrCalc = resolveQuickCalculator(icrAst, 'geotech', { fullTex: icrAst.rawTex, facultyId: 'fac03' });
    assert.equal(icrCalc?.id, 'eq_geotech_icr');
    assert.ok(Math.abs(icrCalc!.evaluate({ Gs: 2.65, e: 0.65 }).value! - 1.0) < 1e-6);

    const ocrAst = parseFormulaAst("OCR = \\frac{\\sigma'_p}{\\sigma'_v}");
    const ocrCalc = resolveQuickCalculator(ocrAst, 'geotech', { fullTex: ocrAst.rawTex, facultyId: 'fac03' });
    assert.equal(ocrCalc?.id, 'eq_geotech_ocr');
    assert.equal(ocrCalc!.evaluate({ sp: 240, s0: 80 }).value, 3);

    // Concrete ACI 318: f_r, M_cr, lambda_s
    const frAst = parseFormulaAst("f_r = 0.62 \\lambda \\sqrt{f'_c}");
    const frCalc = resolveQuickCalculator(frAst, 'concrete_design', { fullTex: frAst.rawTex, facultyId: 'fac05' });
    assert.equal(frCalc?.id, 'eq_aci_fr');
    assert.ok(Math.abs(frCalc!.evaluate({ lambda: 1, fc: 25 }).value! - 3.1) < 1e-6);

    const mcrAst = parseFormulaAst('M_{cr} = \\frac{f_r I_g}{y_t}');
    const mcrCalc = resolveQuickCalculator(mcrAst, 'concrete_design', { fullTex: mcrAst.rawTex, facultyId: 'fac05' });
    assert.equal(mcrCalc?.id, 'eq_aci_mcr');
    assert.equal(mcrCalc!.evaluate({ fr: 3.1, Ig: 3125, yt: 250 }).valid, true);

    const lsAst = parseFormulaAst('\\lambda_s = \\sqrt{\\frac{2}{1 + 0.004 d}}');
    const lsCalc = resolveQuickCalculator(lsAst, 'concrete_design', { fullTex: lsAst.rawTex, facultyId: 'fac05' });
    assert.equal(lsCalc?.id, 'eq_aci_lambda_s');
    assert.equal(lsCalc!.evaluate({ d: 250 }).value, 1);
    assert.ok(lsCalc!.evaluate({ d: 750 }).value! < 1);

    // Steel AISC 360: F_e, L_p, B_1
    const feAst = parseFormulaAst('F_e = \\frac{\\pi^2 E}{(KL/r)^2}');
    const feCalc = resolveQuickCalculator(feAst, 'steel_design', { fullTex: feAst.rawTex, facultyId: 'fac06' });
    assert.equal(feCalc?.id, 'eq_aisc_fe');
    assert.ok(feCalc!.evaluate({ E: 200000, slenderness: 100 }).value! > 190);

    const lpAst = parseFormulaAst('L_p = 1.76 r_y \\sqrt{\\frac{E}{F_y}}');
    const lpCalc = resolveQuickCalculator(lpAst, 'steel_design', { fullTex: lpAst.rawTex, facultyId: 'fac06' });
    assert.equal(lpCalc?.id, 'eq_aisc_lp');
    assert.equal(lpCalc!.evaluate({ ry: 40, E: 200000, Fy: 250 }).valid, true);

    const b1Ast = parseFormulaAst('B_1 = \\frac{C_m}{1 - \\alpha P_r / P_{e1}}');
    const b1Calc = resolveQuickCalculator(b1Ast, 'steel_design', { fullTex: b1Ast.rawTex, facultyId: 'fac06' });
    assert.equal(b1Calc?.id, 'eq_aisc_b1');
    assert.equal(b1Calc!.evaluate({ Cm: 0.85, Pr: 500, Pe1: 2000 }).valid, true);
    assert.equal(b1Calc!.evaluate({ Cm: 0.85, Pr: 2500, Pe1: 2000 }).valid, false);

    // Hydraulics, Surveying, Construction Mgmt
    const jumpAst = parseFormulaAst('\\frac{y_2}{y_1} = \\frac{1}{2}(\\sqrt{1 + 8 Fr_1^2} - 1)');
    const jumpCalc = resolveQuickCalculator(jumpAst, 'hydraulics_water', { fullTex: jumpAst.rawTex, facultyId: 'fac08' });
    assert.equal(jumpCalc?.id, 'eq_hydraulics_jump');
    assert.equal(jumpCalc!.evaluate({ y1: 0.5, Fr1: 3 }).valid, true);
    assert.equal(jumpCalc!.evaluate({ y1: 0.5, Fr1: 0.8 }).valid, false);

    const bodAst = parseFormulaAst('BOD_5 = L_0 (1 - e^{-k_d t})');
    const bodCalc = resolveQuickCalculator(bodAst, 'hydraulics_water', { fullTex: bodAst.rawTex, facultyId: 'fac08' });
    assert.equal(bodCalc?.id, 'eq_hydraulics_bod5');
    assert.equal(bodCalc!.evaluate({ L0: 300, kd: 0.23, t: 5 }).valid, true);

    const crAst = parseFormulaAst('C_{cr} = 0.0675 K^2');
    const crCalc = resolveQuickCalculator(crAst, 'surveying', { fullTex: crAst.rawTex, facultyId: 'fac09' });
    assert.equal(crCalc?.id, 'eq_srv_curv_refr');
    assert.ok(Math.abs(crCalc!.evaluate({ K: 2 }).value! - 0.27) < 1e-6);

    const eacAst = parseFormulaAst('EAC = \\frac{BAC}{CPI}');
    const eacCalc = resolveQuickCalculator(eacAst, 'construction_mgmt', { fullTex: eacAst.rawTex, facultyId: 'fac10' });
    assert.equal(eacCalc?.id, 'eq_evm_eac');
    assert.equal(eacCalc!.evaluate({ BAC: 1000, CPI: 0.8 }).value, 1250);
    assert.equal(eacCalc!.evaluate({ BAC: 1000, CPI: 0 }).valid, false);

    const pertAst = parseFormulaAst('t_e = \\frac{t_o + 4 t_m + t_p}{6}');
    const pertCalc = resolveQuickCalculator(pertAst, 'construction_mgmt', { fullTex: pertAst.rawTex, facultyId: 'fac10' });
    assert.equal(pertCalc?.id, 'eq_pert_te');
    assert.equal(pertCalc!.evaluate({ to: 4, tm: 7, tp: 16 }).value, 8);
  });
});

describe('Popup Prose-Math KaTeX Formatter — All 13 Faculties & Full KB Sweep', () => {
  it('converts embedded inline equations, subscripts, superscripts, primes, and radicals in Persian prose cleanly', () => {
    const samples: [string, string[]][] = [
      [
        'حداکثر تنش کششی در دورترین تار کششی تیر بتنی در لحظه آغاز ترک‌خوردگی خمشی؛ تعیین‌کننده لنگر ترک‌خوردگی M_{cr} = f_r I_g / y_t و کنترل خیز تیرها و دال‌ها.',
        ['M_{', 'f_r'],
      ],
      [
        'در تسلیم سطح ناخالص: Ω_t = 1.67؛ در گسیختگی سطح خالص مؤثر: Ω_t = 2.00.',
        ['\\Omega_t = 1.67', '\\Omega_t = 2.00'],
      ],
      [
        'شدت بار گسترده بر واحد طول تیر: dV/dx = −w(x) و M_max = wL²/8.',
        ['\\frac{d V}{d x}', 'M_{\\text{max}}'],
      ],
      [
        'عرض از مبدأ خط پوش گسیختگی موهر–کولمب: τ_f = c′ + σ′ tan φ′.',
        ['\\tau_f = c\' + \\sigma\''],
      ],
      [
        'مستقیماً کرنش کششی فولاد ε_t = 0.003(d_t − c)/c، شکل‌پذیری مقطع و ضریب φ را در ACI 318 تعیین می‌کند.',
        ['\\varepsilon_t', '\\varphi'],
      ],
      [
        'مخرج معادله مانینگ جریان یکنواخت (SI): V = (1/n) R^{2/3} S_0^{1/2}.',
        ['R^{2/3}', 'S_0^{1/2}'],
      ],
      [
        'ضریب جمله اول نشست تحکیم خاک‌های OC: S_c = [C_s H / (1+e_0)] log(σ′_p / σ′_0).',
        ['S_c =', '\\log'],
      ],
      [
        'اگر u_y = 25 mm و تغییرمکان بیشینه بام u_m = 100 mm باشد، شکل‌پذیری μ = 4.0 است.',
        ['u_y = 25\\,\\text{mm}', 'u_m = 100\\,\\text{mm}', '\\mu = 4.0'],
      ],
      [
        'شاخص خمیری خاک‌های ریزدانه: PI = LL − PL و شاخص روانی LI = (w − PL)/PI.',
        ['\\text{PI} = \\text{LL} - \\text{PL}', '\\text{LI}'],
      ],
    ];

    for (const [text, expectedSnippets] of samples) {
      const segs = segmentProseMath(text);
      const mathSegs = segs.filter((s) => s.kind === 'math');
      assert.ok(mathSegs.length >= 1, `Expected at least 1 math segment for: ${text}`);
      const allTex = mathSegs.map((s) => (s.kind === 'math' ? s.tex : '')).join(' | ');
      for (const snippet of expectedSnippets) {
        assert.ok(
          allTex.includes(snippet),
          `Expected rendered TeX "${allTex}" to include "${snippet}" for input: ${text}`
        );
      }
      for (const m of mathSegs) {
        if (m.kind === 'math') {
          const html = renderSafeStaticKatex(m.tex, Boolean(m.displayMode));
          assert.ok(html && html.includes('katex-html') && !html.includes('katex-error'), `Invalid KaTeX HTML for: ${m.tex}`);
        }
      }
      const plainText = segs.filter((s) => s.kind === 'text').map((s) => (s.kind === 'text' ? s.value : '')).join(' ');
      assert.ok(!/_[A-Za-z0-9{]/.test(plainText), `Raw underscore leaked in plain text "${plainText}" for: ${text}`);
    }
  });

  it('preserves standard codes, English prose, units, and currency while supporting explicit LaTeX delimiters', () => {
    const codeText = 'مقاومت فشاری f′_c = 25 MPa در ACI 318-19 Table 19.2.3.1 و AISC 360-22 (20°C، 95%).';
    const codeSegs = segmentProseMath(codeText);
    const plain = codeSegs.filter((s) => s.kind === 'text').map((s) => (s.kind === 'text' ? s.value : '')).join('');
    assert.ok(plain.includes('ACI 318-19 Table 19.2.3.1'), `Code ref must remain untouched in prose: ${plain}`);
    assert.ok(plain.includes('AISC 360-22'), `Steel code ref must remain untouched: ${plain}`);
    assert.ok(plain.includes('20°C'), `Temperature must remain untouched: ${plain}`);
    const math = codeSegs.filter((s) => s.kind === 'math');
    assert.equal(math.length, 1);
    assert.ok(math[0].kind === 'math' && math[0].tex.includes('\\text{MPa}'));

    const mixed = 'هزینه پروژه از $500 تا $1,000 است اما تنش $\\sigma = \\frac{My}{I}$ از معادله ناویه به دست می‌آید.';
    const mixedSegs = segmentProseMath(mixed);
    const mixedMath = mixedSegs.filter((s) => s.kind === 'math');
    assert.equal(mixedMath.length, 1, 'Currency amounts must not be misparsed as LaTeX math');
    assert.ok(mixedMath[0].kind === 'math' && mixedMath[0].tex.includes('\\frac{My}{I}'));
  });

  it('sweeps 100% of SYMBOL_KNOWLEDGE_MAP and FORMULA_OVERVIEW_CATALOG with zero KaTeX errors and zero leaked underscores', () => {
    const uniqueEntries = new Set(SYMBOL_KNOWLEDGE_MAP.values());
    const leakedSamples: string[] = [];
    let totalStringsChecked = 0;
    let totalMathSegmentsRendered = 0;

    const inspectText = (label: string, text?: string) => {
      if (!text) return;
      totalStringsChecked++;
      const segs = segmentProseMath(text);
      for (const seg of segs) {
        if (seg.kind === 'math') {
          totalMathSegmentsRendered++;
          const html = renderSafeStaticKatex(seg.tex, Boolean(seg.displayMode));
          assert.ok(
            html && html.includes('katex-html') && !html.includes('katex-error'),
            `KaTeX error on ${label}: tex="${seg.tex}" raw="${seg.raw}"`
          );
        } else {
          if (/(?:_[A-Za-z0-9{]|\^\{|\\(?:frac|sqrt|varphi|sigma|Delta|Omega|tau|varepsilon|beta|lambda|mu)\b)/.test(seg.value)) {
            leakedSamples.push(`${label} => "${seg.value}" (in "${text}")`);
          }
        }
      }
    };

    for (const entry of uniqueEntries) {
      const id = entry.symbol_id;
      inspectText(`${id}.persian_name`, entry.persian_name);
      inspectText(`${id}.english_name`, entry.english_name);
      inspectText(`${id}.case_note_fa`, entry.case_note_fa);
      inspectText(`${id}.case_note_en`, entry.case_note_en);
      inspectText(`${id}.mathematical_meaning_fa`, entry.mathematical_meaning_fa);
      inspectText(`${id}.mathematical_meaning_en`, entry.mathematical_meaning_en);
      for (const ctx of entry.contexts) {
        inspectText(`${id}.${ctx.domain}.eng_fa`, ctx.engineering_meaning_fa);
        inspectText(`${id}.${ctx.domain}.eng_en`, ctx.engineering_meaning_en);
        inspectText(`${id}.${ctx.domain}.math_fa`, ctx.mathematical_meaning_fa);
        inspectText(`${id}.${ctx.domain}.math_en`, ctx.mathematical_meaning_en);
        inspectText(`${id}.${ctx.domain}.phys_fa`, ctx.physical_interpretation_fa);
        inspectText(`${id}.${ctx.domain}.phys_en`, ctx.physical_interpretation_en);
        inspectText(`${id}.${ctx.domain}.role_fa`, ctx.role_in_equation_fa);
        inspectText(`${id}.${ctx.domain}.role_en`, ctx.role_in_equation_en);
        inspectText(`${id}.${ctx.domain}.ex_fa`, ctx.example_fa);
        inspectText(`${id}.${ctx.domain}.ex_en`, ctx.example_en);
        inspectText(`${id}.${ctx.domain}.err_fa`, ctx.common_mistakes_fa);
        inspectText(`${id}.${ctx.domain}.err_en`, ctx.common_mistakes_en);
      }
      for (const sim of entry.similar_symbols) {
        inspectText(`${id}.sim.nameFa`, sim.nameFa);
        inspectText(`${id}.sim.nameEn`, sim.nameEn);
        inspectText(`${id}.sim.diffFa`, sim.diffFa);
        inspectText(`${id}.sim.diffEn`, sim.diffEn);
      }
    }

    for (const ov of FORMULA_OVERVIEW_CATALOG) {
      inspectText(`ov.${ov.id}.titleFa`, ov.titleFa);
      inspectText(`ov.${ov.id}.titleEn`, ov.titleEn);
      inspectText(`ov.${ov.id}.overviewFa`, ov.overviewFa);
      inspectText(`ov.${ov.id}.overviewEn`, ov.overviewEn);
    }

    assert.ok(totalStringsChecked > 500, `Expected >500 KB strings checked, got ${totalStringsChecked}`);
    assert.ok(totalMathSegmentsRendered > 200, `Expected >200 math segments rendered, got ${totalMathSegmentsRendered}`);
    assert.deepEqual(
      leakedSamples.slice(0, 10),
      [],
      `Found ${leakedSamples.length} leaked raw math fragments:\n${leakedSamples.slice(0, 10).join('\n')}`
    );
  });
});

describe('Civil Engineering Chemical Formulas — Concrete, Corrosion & Water Chemistry', () => {
  it('atomically parses Bogue clinker equations and disambiguates C, S, A, F oxides without breaking Steel/Mechanics', () => {
    const bogueTex =
      'C_3S = 4.071\\,C - 7.600\\,S - 6.718\\,A - 1.430\\,F - 2.852\\,\\bar{S}, \\qquad C_3A = 2.650\\,A - 1.692\\,F';
    const parsed = parseFormulaAst(bogueTex);
    const keys = parsed.uniqueSymbols.map((t) => t.canonicalKey);

    assert.ok(keys.includes('C_3S'), `Expected atomic C_3S token, got ${keys.join(', ')}`);
    assert.ok(keys.includes('C_3A'), `Expected atomic C_3A token, got ${keys.join(', ')}`);
    assert.ok(keys.includes('\\bar{S}'), `Expected \\bar{S} token, got ${keys.join(', ')}`);
    assert.ok(!keys.includes('C_3'), `C_3S/C_3A must NOT split into C_3`);

    const ctx = { fullTex: bogueTex, facultyId: 'fac05' };
    const c3sTok = parsed.uniqueSymbols.find((t) => t.canonicalKey === 'C_3S')!;
    const cTok = parsed.uniqueSymbols.find((t) => t.canonicalKey === 'C')!;
    const sTok = parsed.uniqueSymbols.find((t) => t.canonicalKey === 'S')!;
    const aTok = parsed.uniqueSymbols.find((t) => t.canonicalKey === 'A')!;
    const fTok = parsed.uniqueSymbols.find((t) => t.canonicalKey === 'F')!;
    const sBarTok = parsed.uniqueSymbols.find((t) => t.canonicalKey === '\\bar{S}')!;

    assert.equal(c3sTok.tokenKind, 'chemical');
    const c3sExp = resolveSymbolExplanation(c3sTok, parsed, ctx);
    assert.equal(c3sExp.verificationStatus, 'verified');
    assert.match(c3sExp.titleEn, /Alite|Tricalcium Silicate/i);
    assert.ok(c3sExp.structural.subscriptNoteFa?.includes('استوکیومتری'), 'Expected chemical stoichiometric subscript note');

    // Bogue oxides C, S, A, F resolve to CaO, SiO2, Al2O3, Fe2O3 inside Bogue equations
    assert.match(resolveSymbolExplanation(cTok, parsed, ctx).titleEn, /CaO|Calcium Oxide/i);
    assert.match(resolveSymbolExplanation(sTok, parsed, ctx).titleEn, /SiO|Silica/i);
    assert.match(resolveSymbolExplanation(aTok, parsed, ctx).titleEn, /Al.*O|Alumina/i);
    assert.match(resolveSymbolExplanation(fTok, parsed, ctx).titleEn, /Fe.*O|Ferric/i);
    assert.match(resolveSymbolExplanation(sBarTok, parsed, ctx).titleEn, /Sulfur Trioxide|SO/i);

    // Non-regression: Steel composite (EI)_eff = E_s I_s + C_3 E_c I_c must still parse algebraic C_3, NOT chemical C_3S
    const steelComp = parseFormulaAst('(EI)_{eff} = E_s I_s + C_3 E_c I_c');
    const c3Tok = steelComp.uniqueSymbols.find((t) => t.tex === 'C_3');
    assert.ok(c3Tok && c3Tok.tokenKind !== 'chemical', 'Steel composite C_3 must remain algebraic C_3');

    // Non-regression: Steel M_n = F_y S_x still resolves S in steel_design as Section Modulus, NOT Silica
    const steelFlex = parseFormulaAst('M = F_y S');
    const steelSTok = steelFlex.uniqueSymbols.find((t) => t.canonicalKey === 'S')!;
    const steelSExp = resolveSymbolExplanation(steelSTok, steelFlex, { fullTex: 'M = F_y S', facultyId: 'fac06' });
    assert.doesNotMatch(steelSExp.titleEn, /Silica/i, 'Steel S must never resolve to Bogue Silica');
  });

  it('atomically parses Pozzolanic, Calcination, Carbonation, Hydration Heat, and Concrete Durability chemistry', () => {
    // 1. Pozzolanic reaction verbatim from fac05_concrete_lessons.ts
    const pozTex =
      '\\text{Ca(OH)}_2 + \\text{SiO}_2\\;(\\text{amorphous}) + \\text{H}_2\\text{O} \\longrightarrow \\text{C–S–H}_{\\text{secondary}}';
    const pozParsed = parseFormulaAst(pozTex);
    const pozKeys = pozParsed.uniqueSymbols.map((t) => t.canonicalKey);
    assert.ok(pozKeys.includes('Ca(OH)_2'), `Missing Ca(OH)_2 in ${pozKeys.join(', ')}`);
    assert.ok(pozKeys.includes('SiO_2'), `Missing SiO_2 in ${pozKeys.join(', ')}`);
    assert.ok(pozKeys.includes('H_2O'), `Missing H_2O in ${pozKeys.join(', ')}`);
    assert.ok(pozKeys.includes('C-S-H'), `Missing C-S-H in ${pozKeys.join(', ')}`);

    const pozCtx = { fullTex: pozTex, facultyId: 'fac05' };
    for (const k of ['Ca(OH)_2', 'SiO_2', 'H_2O', 'C-S-H']) {
      const tok = pozParsed.uniqueSymbols.find((t) => t.canonicalKey === k)!;
      assert.equal(tok.tokenKind, 'chemical');
      const exp = resolveSymbolExplanation(tok, pozParsed, pozCtx);
      assert.notEqual(exp.verificationStatus, 'unverified', `Expected ${k} verified/context_dependent`);
      assert.ok(exp.entry !== null && exp.primaryContext !== null, `Expected KB entry & context for ${k}`);
    }
    const pozOv = resolveFormulaOverview(pozParsed, 'concrete_design');
    assert.equal(pozOv?.id, 'eq_pozzolanic_reaction');

    // Dimensional analysis handles chemical reaction gracefully without reporting broken mismatch/incomplete
    const pozDim = analyzeFormulaDimensions(pozParsed, pozCtx);
    assert.equal(pozDim.status, 'expression_only');
    assert.match(pozDim.summaryFa, /واکنش شیمیایی|استوکیومتری/);

    // 2. Calcination verbatim
    const calcTex = '\\text{CaCO}_3 \\to \\text{CaO} + \\text{CO}_2';
    const calcParsed = parseFormulaAst(calcTex);
    const calcKeys = calcParsed.uniqueSymbols.map((t) => t.canonicalKey);
    assert.ok(calcKeys.includes('CaCO_3') && calcKeys.includes('CaO') && calcKeys.includes('CO_2'));
    assert.equal(resolveFormulaOverview(calcParsed, 'concrete_design')?.id, 'eq_limestone_calcination');

    // 3. Carbonation verbatim
    const carbTex = '\\text{Ca(OH)}_2 + \\text{CO}_2 \\to \\text{CaCO}_3 + \\text{H}_2\\text{O}';
    const carbParsed = parseFormulaAst(carbTex);
    assert.equal(resolveFormulaOverview(carbParsed, 'concrete_design')?.id, 'eq_concrete_carbonation');

    // 4. Hydration Heat verbatim
    const heatTex =
      'H_{\\text{total}} \\approx 500\\,f_{C_3S} + 260\\,f_{C_2S} + 865\\,f_{C_3A} + 420\\,f_{C_4AF}\\;\\;(\\text{kJ/kg})';
    const heatParsed = parseFormulaAst(heatTex);
    const heatKeys = heatParsed.uniqueSymbols.map((t) => t.canonicalKey);
    for (const k of ['H_{\\text{total}}', 'f_{C_3S}', 'f_{C_2S}', 'f_{C_3A}', 'f_{C_4AF}']) {
      assert.ok(heatKeys.includes(k), `Missing ${k} in ${heatKeys.join(', ')}`);
    }
    assert.equal(resolveFormulaOverview(heatParsed, 'concrete_design')?.id, 'eq_hydration_heat_bogue');

    // 5. Durability Ions & Alkali Equivalent
    const durTex = '\\text{Na}_2\\text{O}_{\\text{eq}} = \\text{Na}_2\\text{O} + 0.658\\,\\text{K}_2\\text{O}';
    const durParsed = parseFormulaAst(durTex);
    const durKeys = durParsed.uniqueSymbols.map((t) => t.canonicalKey);
    assert.ok(durKeys.includes('Na_2O_eq') && durKeys.includes('Na_2O') && durKeys.includes('K_2O'));
    assert.equal(resolveFormulaOverview(durParsed, 'concrete_design')?.id, 'eq_equivalent_alkali');

    const ionTex = 'Cl^- + SO_4^{2-} + Ca^{2+} + OH^- + NH_4^+ + HCO_3^- + Al_2(SO_4)_3';
    const ionParsed = parseFormulaAst(ionTex);
    const ionKeys = ionParsed.uniqueSymbols.map((t) => t.canonicalKey);
    for (const k of ['Cl^-', 'SO_4^{2-}', 'Ca^{2+}', 'OH^-', 'NH_4^+', 'HCO_3^-', 'Al_2(SO_4)_3']) {
      assert.ok(ionKeys.includes(k), `Missing ion/salt ${k} in ${ionKeys.join(', ')}`);
      const tok = ionParsed.uniqueSymbols.find((t) => t.canonicalKey === k)!;
      const exp = resolveSymbolExplanation(tok, ionParsed, { fullTex: ionTex, facultyId: 'fac08' });
      assert.notEqual(exp.verificationStatus, 'unverified', `Expected ${k} verified`);
    }

    // Verify ionic charge superscript is explained as anion/cation, NOT math exponent
    const so4Tok = ionParsed.uniqueSymbols.find((t) => t.canonicalKey === 'SO_4^{2-}')!;
    const so4Exp = resolveSymbolExplanation(so4Tok, ionParsed, { fullTex: ionTex, facultyId: 'fac05' });
    assert.match(so4Exp.structural.superscriptNoteFa ?? '', /بار الکتریکی|آنیون/);
    assert.match(so4Exp.structural.superscriptNoteEn ?? '', /Ionic charge|anion/i);
  });

  it('evaluates Tier 1 Civil Chemistry Quick Calculators (Bogue C_3S/C_3A, Hydration Heat, Equivalent Alkali)', () => {
    // 1. Bogue C_3S + C_3A
    const bogueTex =
      'C_3S = 4.071\\,C - 7.600\\,S - 6.718\\,A - 1.430\\,F - 2.852\\,\\bar{S}';
    const bogueCalc = resolveQuickCalculator(parseFormulaAst(bogueTex), 'concrete_design', { fullTex: bogueTex, facultyId: 'fac05' });
    assert.equal(bogueCalc?.id, 'eq_bogue_c3s');
    const bogueRes = bogueCalc!.evaluate({ C: 64.0, S: 21.0, A: 5.2, F: 3.3, Sbar: 2.5 });
    assert.equal(bogueRes.valid, true);
    assert.ok(Math.abs(bogueRes.value! - 54.1614) < 0.05, `Unexpected C_3S = ${bogueRes.value}`);

    // 2. Bogue C_3A
    const c3aTex = 'C_3A = 2.650\\,A - 1.692\\,F';
    const c3aCalc = resolveQuickCalculator(parseFormulaAst(c3aTex), 'concrete_design', { fullTex: c3aTex, facultyId: 'fac05' });
    assert.equal(c3aCalc?.id, 'eq_bogue_c3a');
    const c3aRes = c3aCalc!.evaluate({ A: 5.0, F: 3.8 });
    assert.equal(c3aRes.valid, true);
    assert.ok(Math.abs(c3aRes.value! - 6.8204) < 0.05, `Unexpected C_3A = ${c3aRes.value}`);

    // 3. Total Heat of Hydration
    const heatTex = 'H_{\\text{total}} \\approx 500\\,f_{C_3S} + 260\\,f_{C_2S} + 865\\,f_{C_3A} + 420\\,f_{C_4AF}';
    const heatCalc = resolveQuickCalculator(parseFormulaAst(heatTex), 'concrete_design', { fullTex: heatTex, facultyId: 'fac05' });
    assert.equal(heatCalc?.id, 'eq_hydration_heat_bogue');
    const heatRes = heatCalc!.evaluate({ fC3S: 0.54, fC2S: 0.2, fC3A: 0.08, fC4AF: 0.1 });
    assert.equal(heatRes.valid, true);
    assert.ok(Math.abs(heatRes.value! - 433.2) < 0.1, `Unexpected H_total = ${heatRes.value}`);

    // 4. Equivalent Alkali Na_2O_eq
    const alkTex = '\\text{Na}_2\\text{O}_{\\text{eq}} = \\text{Na}_2\\text{O} + 0.658\\,\\text{K}_2\\text{O}';
    const alkCalc = resolveQuickCalculator(parseFormulaAst(alkTex), 'concrete_design', { fullTex: alkTex, facultyId: 'fac05' });
    assert.equal(alkCalc?.id, 'eq_equivalent_alkali');
    const alkRes = alkCalc!.evaluate({ Na2O: 0.25, K2O: 0.7 });
    assert.equal(alkRes.valid, true);
    assert.ok(Math.abs(alkRes.value! - 0.7106) < 0.01, `Unexpected Na_2O_eq = ${alkRes.value}`);
  });
});

describe('Water & Environment Faculty (fac08) — Hydraulics Formula Intelligence Full Compatibility', () => {
  it('resolves all core Hydraulics & Water symbols in fac08 with zero cross-domain leakage', () => {
    const cases: [string, string, string][] = [
      ['Q = \\frac{1}{n} A R^{2/3} S_0^{1/2}', 'S_0', 'شیب'],
      ['E = y + \\frac{V^2}{2g}', 'E', 'انرژی مخصوص'],
      ['E = y + \\frac{V^2}{2g}', 'y', 'عمق'],
      ['\\Delta H_{\\max} = \\frac{c \\Delta V}{g}', 'c', 'موج'],
      ['G = \\sqrt{\\frac{P}{\\mu V}}', 'G', 'گرادیان'],
      ['C_r = \\frac{(V + \\sqrt{g y})\\Delta t}{\\Delta x} \\le 1', 'C_r', 'کورانت'],
      ['\\theta_* = \\frac{\\tau_0}{(G_s - 1)\\gamma d_{50}}', 'G_s', 'رسوب'],
      ['T = K b = \\frac{Q}{2\\pi(s_1 - s_2)}\\ln\\left(\\frac{r_2}{r_1}\\right)', 'T', 'آبخوان'],
      ['R = 1 - (1 - 1/T_R)^N', 'T_R', 'بازگشت'],
      ['\\text{SOR} = \\frac{Q}{L \\cdot W}, \\quad t_d = \\frac{V}{Q}', 't_d', 'ماند'],
    ];

    for (const [tex, key, expectedFragment] of cases) {
      const ast = parseFormulaAst(tex);
      const tok = ast.uniqueSymbols.find((t) => t.canonicalKey === key || t.baseSymbol === key);
      assert.ok(tok, `Expected token ${key} in ${tex}`);
      const exp = resolveSymbolExplanation(tok, ast, { fullTex: tex, facultyId: 'fac08' });
      assert.notEqual(exp.verificationStatus, 'unverified', `${key} must be verified in fac08`);
      assert.equal(exp.primaryContext?.domain, 'hydraulics_water', `${key} leaked to ${exp.primaryContext?.domain}`);
      assert.ok(exp.titleFa.includes(expectedFragment), `Expected "${exp.titleFa}" to include "${expectedFragment}"`);
    }
  });

  it('recognizes and accurately evaluates canonical Hydraulics & Water Tier 1 Quick Calculators', () => {
    // 1) Manning open-channel discharge
    const manTex = 'Q = \\frac{1}{n} A R^{2/3} S_0^{1/2}';
    const manCalc = resolveQuickCalculator(parseFormulaAst(manTex), 'hydraulics_water', { fullTex: manTex, facultyId: 'fac08' });
    assert.equal(manCalc?.id, 'eq_manning_discharge');
    const manOut = manCalc!.evaluate({ b: 3, y: 1.2, z: 1.5, n: 0.015, S0: 0.001 });
    assert.equal(manOut.valid, true);
    assert.ok(manOut.value! > 10 && manOut.value! < 16);

    // 2) Specific energy & critical depth
    const seTex = 'E = y + \\frac{V^2}{2g}, \\quad y_c = \\left(\\frac{q^2}{g}\\right)^{1/3}';
    const seCalc = resolveQuickCalculator(parseFormulaAst(seTex), 'hydraulics_water', { fullTex: seTex, facultyId: 'fac08' });
    assert.equal(seCalc?.id, 'eq_specific_energy');
    const seOut = seCalc!.evaluate({ q: 3, y: 1.4 });
    assert.equal(seOut.valid, true);
    assert.ok(Math.abs(seOut.value! - (1.4 + (3 / 1.4) ** 2 / (2 * 9.81))) < 1e-4);

    // 3) Hazen-Williams SI head loss
    const hwTex = 'h_{\\text{HW}} = 10.67 \\frac{L Q^{1.852}}{C^{1.852} D^{4.87}}';
    const hwCalc = resolveQuickCalculator(parseFormulaAst(hwTex), 'hydraulics_water', { fullTex: hwTex, facultyId: 'fac08' });
    assert.equal(hwCalc?.id, 'eq_hazen_williams_headloss');
    assert.equal(hwCalc!.evaluate({ L: 1000, Q: 0.1, C: 130, D: 0.3 }).valid, true);

    // 4) Shields bed shear & mobility
    const shTex = '\\tau_0 = \\gamma R S_0, \\quad \\theta_* = \\frac{\\tau_0}{(G_s - 1)\\gamma d_{50}}';
    const shCalc = resolveQuickCalculator(parseFormulaAst(shTex), 'hydraulics_water', { fullTex: shTex, facultyId: 'fac08' });
    assert.equal(shCalc?.id, 'eq_shields_bed_shear');
    assert.equal(shCalc!.evaluate({ R: 1.5, S0: 0.0012, d50mm: 12, Gs: 2.65 }).valid, true);

    // 5) SCS-CN direct runoff
    const scsTex = 'Q = \\frac{(P - 0.2S)^2}{P + 0.8S}, \\quad S = \\frac{25400}{\\text{CN}} - 254';
    const scsCalc = resolveQuickCalculator(parseFormulaAst(scsTex), 'hydraulics_water', { fullTex: scsTex, facultyId: 'fac08' });
    assert.equal(scsCalc?.id, 'eq_scs_cn_runoff');
    assert.ok(scsCalc!.evaluate({ P: 85, CN: 78 }).value! > 30);

    // 6) Courant CFL
    const cflTex = 'C_r = \\frac{(V + \\sqrt{g y})\\Delta t}{\\Delta x} \\le 1';
    const cflCalc = resolveQuickCalculator(parseFormulaAst(cflTex), 'hydraulics_water', { fullTex: cflTex, facultyId: 'fac08' });
    assert.equal(cflCalc?.id, 'eq_courant_cfl');
    const cflOut = cflCalc!.evaluate({ V: 2.2, y: 2.5, dt: 10, dx: 80 });
    assert.equal(cflOut.valid, true);
    assert.ok(cflOut.value! < 1.0);
  });

  it('achieves 100% curated overview, Tier-1 calculator, and zero-leak symbol accuracy across all 8 Fluid Mechanics (CE-801) formulas', () => {
    const lesson = FAC08_GROUP_A_LESSONS['f8_fluids'];
    assert.ok(lesson, 'f8_fluids lesson must exist');
    assert.equal(lesson.formulas.length, 8);

    const expectedOverviews = [
      'eq_fluid_viscosity_capillarity',
      'eq_hydrostatic_gate_force',
      'eq_fluid_metacentric_gm',
      'eq_fluid_rtt_kinematics',
      'eq_fluid_venturi_meter',
      'eq_fluid_cv_momentum',
      'eq_fluid_navier_blasius',
      'eq_fluid_drag_similitude',
    ];
    const expectedCalcs: (string | null)[] = [
      'eq_fluid_viscosity_capillarity',
      'eq_hydrostatic_gate_force',
      'eq_fluid_metacentric_gm',
      null, // RTT vector integral theorem
      'eq_fluid_venturi_meter',
      'eq_fluid_cv_momentum',
      'eq_fluid_navier_blasius',
      'eq_fluid_drag_similitude',
    ];

    for (let i = 0; i < lesson.formulas.length; i++) {
      const f = lesson.formulas[i];
      const tex = typeof f === 'string' ? f : f.latex;
      const ast = parseFormulaAst(tex);
      const ctxInput = { fullTex: tex, facultyId: 'fac08', lessonTitleFa: lesson.titleFa };
      const dom = detectFormulaDomain(ast, ctxInput);
      assert.equal(dom, 'hydraulics_water', `F${i} must detect hydraulics_water`);
      const ov = resolveFormulaOverview(ast, dom);
      assert.equal(ov?.id, expectedOverviews[i], `F${i} overview mismatch`);
      const calc = resolveQuickCalculator(ast, dom, ctxInput);
      if (expectedCalcs[i] !== null) {
        assert.equal(calc?.id, expectedCalcs[i], `F${i} calculator mismatch`);
        const defaults: Record<string, number> = {};
        for (const inp of calc!.inputs) defaults[inp.key] = inp.defaultValue;
        const out = calc!.evaluate(defaults);
        assert.equal(out.valid, true, `F${i} calculator must evaluate validly on defaults`);
        assert.ok(out.value !== null && Number.isFinite(out.value), `F${i} calculator value must be finite`);
      }
    }

    // Verify critical cross-domain disambiguations in Fluid Mechanics vs. other faculties:
    // 1) BM in fac08 -> Metacentric Radius, BM in fac09 -> Surveying Benchmark
    const gmAst = parseFormulaAst('GM = BM - BG');
    const bmTok = gmAst.uniqueSymbols.find((t) => t.canonicalKey === 'BM');
    assert.ok(bmTok, 'BM token must parse atomically');
    const bmFluid = resolveSymbolExplanation(bmTok, gmAst, { fullTex: gmAst.rawTex, facultyId: 'fac08' });
    assert.equal(bmFluid.primaryContext?.domain, 'hydraulics_water');
    assert.ok(bmFluid.titleFa.includes('متاسنتریک'), `Expected BM in fac08 to mean Metacentric Radius, got "${bmFluid.titleFa}"`);

    const lvlAst = parseFormulaAst('HI = BM + BS');
    const bmSurvTok = lvlAst.uniqueSymbols.find((t) => t.canonicalKey === 'BM');
    assert.ok(bmSurvTok);
    const bmSurv = resolveSymbolExplanation(bmSurvTok, lvlAst, { fullTex: lvlAst.rawTex, facultyId: 'fac09' });
    assert.equal(bmSurv.primaryContext?.domain, 'surveying');
    assert.ok(bmSurv.titleFa.includes('بنچمارک'), `Expected BM in fac09 to remain Benchmark, got "${bmSurv.titleFa}"`);

    // 2) CV in fac08 -> Control Volume (NOT Cost Variance)
    const rttAst = parseFormulaAst('\\int_{CV} \\rho b\\,d\\forall');
    const cvTok = rttAst.uniqueSymbols.find((t) => t.canonicalKey === 'CV');
    assert.ok(cvTok);
    const cvFluid = resolveSymbolExplanation(cvTok, rttAst, { fullTex: rttAst.rawTex, facultyId: 'fac08' });
    assert.equal(cvFluid.primaryContext?.domain, 'hydraulics_water');
    assert.ok(cvFluid.titleFa.includes('حجم کنترل'));

    // 3) L_r in fac08 -> Froude Scale Ratio (NOT Steel LTB length)
    const lrAst = parseFormulaAst('Q_r = L_r^{5/2}');
    const lrTok = lrAst.uniqueSymbols.find((t) => t.canonicalKey === 'L_r');
    assert.ok(lrTok);
    const lrFluid = resolveSymbolExplanation(lrTok, lrAst, { fullTex: lrAst.rawTex, facultyId: 'fac08' });
    assert.equal(lrFluid.primaryContext?.domain, 'hydraulics_water');
    assert.ok(lrFluid.titleFa.includes('مقیاس'));

    // 4) \nu in fac08 -> Kinematic Viscosity (NOT Poisson's Ratio)
    const nuAst = parseFormulaAst('Re = \\frac{V D}{\\nu}');
    const nuTok = nuAst.uniqueSymbols.find((t) => t.canonicalKey === '\\nu');
    assert.ok(nuTok);
    const nuFluid = resolveSymbolExplanation(nuTok, nuAst, { fullTex: nuAst.rawTex, facultyId: 'fac08' });
    assert.equal(nuFluid.primaryContext?.domain, 'hydraulics_water');
    assert.ok(nuFluid.titleFa.includes('ویسکوزیته سینماتیکی'));
  });
});





