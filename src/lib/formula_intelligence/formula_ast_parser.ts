/**
 * Structured Recursive-Descent LaTeX AST Parser & Semantic Symbol Mapper
 * for Interactive Formula Intelligence (IFI).
 *
 * Pure deterministic module (zero DOM/React dependencies, zero fragile regex).
 * Handles:
 *  - Greek letters (lowercase/uppercase, \varepsilon, \varphi, etc.)
 *  - Accents & Calculus decorators (\dot, \ddot, \bar, \hat, \tilde, \vec, ', '')
 *  - Subscripts & Superscripts (compound variables like u_{\text{st}}, \omega_n^2, \sigma_y, f'_c)
 *  - Fractions (\frac, \dfrac, \tfrac), Radicals (\sqrt), Matrices (\begin{bmatrix}...\end{bmatrix})
 *  - Operators (\sum, \int, \partial, \nabla, \pm, \approx, \propto, \le, \ge, \infty, \times, \cdot, \otimes)
 *  - Implicit multi-symbol products (e.g. M = EI\kappa -> M, =, E, I, \kappa)
 *  - Exact source offsets for safe KaTeX highlight rendering
 */

import { unitAt } from './engineering_units';
import { BoundedCache } from '../../platform/math/math_cache';
import type {
  ParentConstructKind,
  ParsedFormulaResult,
  ParsedFormulaToken,
  SubscriptRoleKind,
  SymbolAccentKind,
  SymbolTokenKind,
} from './types';

const parsedFormulaCache = new BoundedCache<ParsedFormulaResult>(1500);

const GREEK_COMMANDS = new Set([
  '\\alpha', '\\beta', '\\gamma', '\\Gamma', '\\delta', '\\Delta',
  '\\epsilon', '\\varepsilon', '\\zeta', '\\eta', '\\theta', '\\vartheta', '\\Theta',
  '\\iota', '\\kappa', '\\lambda', '\\Lambda', '\\mu', '\\nu', '\\xi', '\\Xi',
  '\\pi', '\\Pi', '\\rho', '\\varrho', '\\sigma', '\\Sigma', '\\tau',
  '\\upsilon', '\\Upsilon', '\\phi', '\\varphi', '\\Phi', '\\chi', '\\psi', '\\Psi',
  '\\omega', '\\Omega',
]);

const UNICODE_GREEK_TO_TEX: Record<string, string> = {
  α: '\\alpha', β: '\\beta', γ: '\\gamma', Γ: '\\Gamma', δ: '\\delta', Δ: '\\Delta',
  ε: '\\varepsilon', ζ: '\\zeta', η: '\\eta', θ: '\\theta', Θ: '\\Theta',
  κ: '\\kappa', λ: '\\lambda', Λ: '\\Lambda', μ: '\\mu', ν: '\\nu', ξ: '\\xi', Ξ: '\\Xi',
  π: '\\pi', Π: '\\Pi', ρ: '\\rho', σ: '\\sigma', Σ: '\\Sigma', τ: '\\tau',
  φ: '\\varphi', Φ: '\\Phi', ψ: '\\psi', Ψ: '\\Psi', ω: '\\omega', Ω: '\\Omega',
};

const FUNCTION_COMMANDS = new Set([
  '\\sin', '\\cos', '\\tan', '\\cot', '\\sec', '\\csc',
  '\\arcsin', '\\arccos', '\\arctan', '\\sinh', '\\cosh', '\\tanh',
  '\\ln', '\\log', '\\exp', '\\max', '\\min', '\\lim', '\\det', '\\sup', '\\inf',
  '\\Pr', '\\arg', '\\dim', '\\coth', '\\sech', '\\csch', '\\gcd', '\\ker', '\\rank', '\\tr',
]);

const OPERATOR_COMMANDS = new Set([
  '\\sum', '\\int', '\\oint', '\\iint', '\\prod', '\\partial', '\\nabla',
  '\\pm', '\\mp', '\\times', '\\cdot', '\\otimes', '\\oplus', '\\div', '\\infty',
  '\\iiint', '\\cap', '\\cup', '\\dots', '\\cdots', '\\ldots', '\\vdots', '\\ddots', '\\prime',
]);

const RELATION_COMMANDS = new Set([
  '\\approx', '\\propto', '\\le', '\\leq', '\\ge', '\\geq',
  '\\ne', '\\neq', '\\equiv', '\\sim', '\\simeq', '\\cong',
  '\\ll', '\\gg', '\\to', '\\rightarrow', '\\longrightarrow',
  '\\longleftrightarrow', '\\rightleftharpoons', '\\Rightarrow', '\\implies', '\\iff', '\\in',
  '\\uparrow', '\\downarrow', '\\leftarrow', '\\leftrightarrow', '\\lesssim', '\\gtrsim',
  '\\mid', '\\parallel', '\\xrightarrow', '\\xleftarrow', '\\perp', '\\succ', '\\prec', '\\succeq', '\\preceq', '\\subset', '\\supset',
]);

const ACCENT_CMD_MAP: Record<string, SymbolAccentKind> = {
  '\\dot': 'dot',
  '\\ddot': 'ddot',
  '\\bar': 'bar',
  '\\overline': 'bar',
  '\\hat': 'hat',
  '\\widehat': 'hat',
  '\\tilde': 'tilde',
  '\\widetilde': 'tilde',
  '\\vec': 'vec',
  '\\overrightarrow': 'vec',
};

const LAYOUT_NOOP_COMMANDS = new Set([
  '\\,', '\\;', '\\:', '\\!', '\\ ', '\\quad', '\\qquad',
  '\\displaystyle', '\\textstyle', '\\scriptstyle', '\\scriptscriptstyle',
  '\\limits', '\\nolimits', '\\big', '\\Big', '\\bigg', '\\Bigg',
  '\\bigl', '\\bigr', '\\Bigl', '\\Bigr', '\\left', '\\right',
  '\\cr', '\\\\', '\\hline', '\\mathrel', '\\mathbin', '\\mathord', '\\mathop', '\\lceil', '\\rceil', '\\lfloor', '\\rfloor',
]);

const STYLE_WRAPPER_COMMANDS = new Set([
  '\\mathbf', '\\mathrm', '\\mathit', '\\mathcal', '\\mathbb', '\\boldsymbol', '\\bm', '\\operatorname',
]);

/**
 * Curated multi-letter civil engineering acronyms parsed atomically (never split into P·I or L·L).
 * Intentionally excludes implicit algebraic products like EI, EA, KL, AB, BC.
 */
const KNOWN_ENGINEERING_ACRONYMS = new Set([
  // Geotech & Soil Mechanics
  'PI', 'LL', 'PL', 'LI', 'SL', 'OCR', 'CBR', 'USCS', 'SPT', 'CPT', 'RQD', 'ZAV', 'CSR', 'CRR',
  // Steel & Concrete Codes / Design
  'LRFD', 'ASD', 'LTB', 'DCR', 'CEV', 'ACI', 'AISC', 'FEM', 'DF', 'CO', 'IL',
  // Highway, Traffic & Pavement
  'SSD', 'PSD', 'PHF', 'AADT', 'ESAL', 'LOS', 'SN', 'HCM', 'AASHTO', 'VMA', 'VMT', 'PC', 'PT', 'PVC', 'PVT', 'PVI',
  // Hydraulics, Hydrology & Environmental
  'Re', 'Fr', 'BOD', 'COD', 'DO', 'SOR', 'CN',
  // Surveying & Geomatics
  'BS', 'FS', 'HI', 'GSD', 'GNSS', 'UTM', 'BM',
  // Construction Management, CPM, PERT & Economics
  'TF', 'FF', 'ES', 'EF', 'LS', 'LF', 'BAC', 'EAC', 'ETC', 'VAC', 'CV', 'SV', 'EV', 'PV', 'AC',
  'SPI', 'CPI', 'NPV', 'IRR', 'BCR', 'EUAC', 'CPM', 'PERT', 'EVM', 'BIM', 'BCM', 'LCM', 'CCM',
  // Structural Dynamics & Safety
  'SF', 'PGA', 'PGV', 'PGD', 'SDOF', 'MDOF', 'DOF', 'DAF', 'DMF', 'TR', 'CQC', 'SRSS',
]);

/** Sorted longest-first for greedy prefix matching of bare multi-letter acronyms in LaTeX */
const SORTED_BARE_ACRONYMS = Array.from(KNOWN_ENGINEERING_ACRONYMS).sort((a, b) => b.length - a.length);

/** Known multi-character compound symbols whose base+sub represents a distinct canonical concept */
const CANONICAL_COMPOUND_KEYS = new Set([
  // Structural Dynamics & Earthquake
  '\\omega_n', '\\omega_d', '\\omega_D', '\\omega_p', '\\omega_0',
  'T_n', 'T_d', 'T_D', 'T_p', 'T_F', 'T_R', 'T_v',
  'u_{\\text{st}}', 'u_0', 'u_g', 'u_p', 'u_c', 'u_h', 'u_y', 'u^t', 'u_w', 'u_{\\max}',
  '\\ddot{u}_g', '\\dot{u}_g', '\\dot{u}_0',
  'p_{\\text{eff}}', 'F_0', 'p_0', 'p_o',
  'R_d', 'R_v', 'R_a', 'R_h', 'R_y', 'R_n', 'R_u',
  '\\Gamma_n', '\\Gamma_1', 'M_n^*', 'M_1^*', 'C_s',
  't_d', 't_r', 'V_b', 'V_n', 'V_c', 'V_s', 'V_u',
  'S_d', 'S_v', 'S_a', 'M_n', 'M_u', 'M_p', 'M_y', 'M_r', 'M_R', 'M_{cr}', 'M_{nt}', 'M_{lt}',
  'P_n', 'P_u', 'P_r', 'P_c', 'P_y', 'P_0', 'P_{cr}', 'P_e', 'P_{n,y}', 'P_{n,u}', 'P_{n,\\max}',
  '\\sigma_y', '\\sigma_u', '\\sigma_x', '\\sigma_1', '\\sigma_2', '\\sigma_{cr}', '\\sigma\'',
  '\\sigma\'_v', '\\sigma\'_p', '\\sigma\'_0', '\\sigma_v\'', '\\sigma_p\'', '\\sigma_0\'',
  '\\tau_{\\max}', '\\tau_{xy}', '\\tau_f',
  '\\varepsilon_y', '\\varepsilon_u', '\\varepsilon_t', '\\varepsilon_{ty}', '\\varepsilon_{cu}',
  // Reinforced Concrete (ACI 318)
  'f\'_c', 'f_c\'', 'f_y', 'f_u', 'f_r', 'f_{yt}', 'f_{ct}', 'f_{sp}', 'f_s', 'f_{HV}',
  'A_s', 'A_g', 'A_v', 'A_w', 'A_e', 'A_{s,\\min}', 'A_{st}', 'A_{sc}', 'A_c', 'A_{ch}', 'A_{cp}', 'p_{cp}',
  'E_s', 'E_c', 'E_D', 'E_{So}',
  'I_x', 'I_y', 'I_{xy}', 'I_g', 'I_{cr}', 'I_e', 'I_c',
  '\\zeta_{\\text{eq}}', '\\beta_1', '\\beta_d', '\\beta_{dns}',
  '\\lambda_s', '\\lambda_f', '\\lambda_w',
  'd_t', 'd\'', 'c_b', '\\rho_b', '\\rho_{\\max}', '\\rho_{\\min}',
  'l_d', 'l_{dh}', 'V_{ci}', 'V_{cw}', 'T_{th}', 'T_{cr}',
  '\\psi_t', '\\psi_e', '\\psi_s', '\\psi_g', '\\alpha_f', '\\delta_{ns}', '\\delta_s',
  // Geotech & Soil Mechanics
  'K_0', 'K_a', 'K_p', 'q_u', 'q_{\\text{ult}}', 'q_{\\text{all}}', 'q_a', 'q_c',
  'C_c', 'C_v', 'c_v', 'C_u', 'C_r', 'C_\\alpha', 'C_{\\alpha}', 'H_{dr}', 'D_f', 'D_r', 'D_h',
  'N_c', 'N_q', 'N_\\gamma', 'N_{\\gamma}', 'N_{60}', 'N_1',
  '\\gamma_d', '\\gamma_{\\text{sat}}', '\\gamma_w', '\\gamma_t', '\\gamma\'', 'S_r', 'G_s',
  'c\'', 'c_u', 's_u', '\\varphi\'', '\\phi\'', 'i_{cr}', 'e_0', 'e_{\\max}', 'e_{\\min}', 'B_q',
  'PI_A', 'PI_U',
  // Steel Design (AISC 360-22)
  'F_y', 'F_u', 'F_e', 'F_{cr}', 'b_w', 'b_f', 't_f', 't_w',
  'L_b', 'L_p', 'L_r', 'L_c', 'L_e', 'L_0', 'r_y', 'r_x', 'B_1', 'B_2', 'C_m', 'C_w', 'C_b', 'C_{v1}',
  '\\varphi_c', '\\varphi_b', '\\varphi_t', '\\varphi_v', '\\phi_c', '\\phi_b', '\\phi_t', '\\phi_v',
  '\\Omega_c', '\\Omega_b', '\\Omega_t', '\\Omega_v',
  'Z_x', 'S_x', 'K_I', 'K_t', 'K_f',
  // Transportation, Hydraulics, Surveying, Construction & Special Structures
  'W_{18}', 'y_c', 'y_1', 'y_2', 'S_0', 'h_f', 'h_L', 'h_{\\text{HW}}', 't_c', 'Q_p',
  'k_d', 'k_r', 'BOD_5', 'BOD_t', 'Fr_1', 'Fr_2',
  'C_{cr}', 'H_{\\text{AGL}}', 'H_{\\text{ortho}}', 'V_{\\text{prism}}', 'V_{\\text{end}}',
  'V_{\\text{BCM}}', 'V_{\\text{LCM}}', 'V_{\\text{CCM}}',
  't_e', 't_o', 't_m', 't_p', 'D_s', 'D_k', 'C_D', 'C_M',
  'a_0', 'a_{g0}', 'D_g', 'm_e', 'k_T',
  'E_k', 'E_p', 'S_c', 'H_0', 'R_A', 'R_B',
  // Cement & Concrete Chemistry (Bogue phases, Hydration heat, Oxides)
  '\\bar{S}', 'f_{C_3S}', 'f_{C_2S}', 'f_{C_3A}', 'f_{C_4AF}', 'H_{\\text{total}}',
]);

/**
 * Curated Civil Engineering Chemical Formulas, Cement Chemist's Phases, Oxides & Ions.
 * Maps normalized chemical spelling -> canonical knowledge-base key.
 * Parsed atomically BEFORE single-letter algebraic splitting so C_3S never splits into C_3 * S
 * and Ca(OH)_2 / SiO_2 / H_2O / SO_4^{2-} / Cl^- are recognized as complete chemical species.
 */
const CHEMICAL_SPECIES_MAP: Record<string, string> = {
  // Cement Chemist's Clinker Phases & Hydration Products
  'C_3S': 'C_3S',
  'C_{3}S': 'C_3S',
  'C3S': 'C_3S',
  'C_2S': 'C_2S',
  'C_{2}S': 'C_2S',
  'C2S': 'C_2S',
  'C_3A': 'C_3A',
  'C_{3}A': 'C_3A',
  'C3A': 'C_3A',
  'C_4AF': 'C_4AF',
  'C_{4}AF': 'C_4AF',
  'C4AF': 'C_4AF',
  'C-S-H': 'C-S-H',
  'C–S–H': 'C-S-H',
  'CSH': 'C-S-H',
  'AFt': 'AFt',
  'AFm': 'AFm',
  // Cement Oxides, Hydroxides, Carbonates & Salts
  'Ca(OH)_2': 'Ca(OH)_2',
  'Ca(OH)_{2}': 'Ca(OH)_2',
  'CaCO_3': 'CaCO_3',
  'CaCO_{3}': 'CaCO_3',
  'CaSO_4': 'CaSO_4',
  'CaSO_{4}': 'CaSO_4',
  'Ca(HCO_3)_2': 'Ca(HCO_3)_2',
  'CaO': 'CaO',
  'SiO_2': 'SiO_2',
  'SiO_{2}': 'SiO_2',
  'Al_2O_3': 'Al_2O_3',
  'Fe_2O_3': 'Fe_2O_3',
  'Fe_3O_4': 'Fe_2O_3',
  'SO_3': 'SO_3',
  'MgO': 'MgO',
  'Na_2O_{eq}': 'Na_2O_eq',
  'Na_2O_eq': 'Na_2O_eq',
  'Na_2O': 'Na_2O',
  'K_2O': 'K_2O',
  'H_2O': 'H_2O',
  'CO_2': 'CO_2',
  'O_2': 'O_2',
  'O_3': 'O_3',
  'N_2': 'N_2',
  'Cl_2': 'Cl_2',
  'CH_4': 'CH_4',
  'H_2S': 'H_2S',
  'NH_3': 'NH_3',
  'H_2SO_4': 'H_2SO_4',
  'H_2CO_3': 'H_2CO_3',
  'HOCl': 'HOCl',
  'NaCl': 'NaCl',
  'CaCl_2': 'CaCl_2',
  'Na_2SO_4': 'Na_2SO_4',
  'MgSO_4': 'MgSO_4',
  'Al_2(SO_4)_3': 'Al_2(SO_4)_3',
  'FeCl_3': 'FeCl_3',
  'Al(OH)_3': 'Al(OH)_3',
  'Fe(OH)_2': 'Fe(OH)_2',
  'Fe(OH)_3': 'Fe(OH)_3',
  // Ions & Water/Concrete Quality Chemical Parameters
  'Cl^-': 'Cl^-',
  'Cl^{-}': 'Cl^-',
  'SO_4^{2-}': 'SO_4^{2-}',
  'SO_4^{2−}': 'SO_4^{2-}',
  'OH^-': 'OH^-',
  'OH^{-}': 'OH^-',
  'H^+': 'H^+',
  'H^{+}': 'H^+',
  'Ca^{2+}': 'Ca^{2+}',
  'Mg^{2+}': 'Mg^{2+}',
  'Na^+': 'Na^+',
  'K^+': 'K^+',
  'Fe^{2+}': 'Fe^{2+}',
  'Fe^{3+}': 'Fe^{3+}',
  'HCO_3^-': 'HCO_3^-',
  'HCO_3^{-}': 'HCO_3^-',
  'CO_3^{2-}': 'CO_3^{2-}',
  'NH_4^+': 'NH_4^+',
  'NH_4^{+}': 'NH_4^+',
  'NO_3^-': 'NO_3^-',
  'NO_3^{-}': 'NO_3^-',
  'NO_2^-': 'NO_2^-',
  'NO_2^{-}': 'NO_2^-',
  'PO_4^{3-}': 'PO_4^{3-}',
  'OCl^-': 'OCl^-',
  'OCl^{-}': 'OCl^-',
  'pH': 'pH',
  'TDS': 'TDS',
  // Steel alloying elements (carbon-equivalent / mill-certificate chemistry).
  // Parsed atomically so Mo never splits into M·o.
  'Mo': 'Mo',
  'Cr': 'Cr',
  'Ni': 'Ni',
  'Cu': 'Cu',
  'Mn': 'Mn',
  'Nb': 'Nb',
};

/** Bare chemical formula patterns sorted longest-first for greedy prefix matching */
const SORTED_BARE_CHEMICALS = Object.keys(CHEMICAL_SPECIES_MAP).sort((a, b) => b.length - a.length);

function normalizeChemicalKey(raw: string): string {
  const collapsed = raw
    .replace(/\\(?:text|mathrm|textrm|textup)\{([^}]*)\}/g, '$1')
    .replace(/\u2212/g, '-')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\s+/g, '')
    .replace(/\{([0-9]+)\}/g, '$1')
    .replace(/\_\{eq\}/gi, '_eq')
    .replace(/\_\{secondary\}/gi, '')
    .replace(/\_\{primary\}/gi, '')
    .replace(/\^\{([+-])\}/g, '^$1');
  if (collapsed in CHEMICAL_SPECIES_MAP) return CHEMICAL_SPECIES_MAP[collapsed];
  // Check stripping trailing descriptive text subscript (e.g. C-S-H_{secondary} -> C-S-H)
  const strippedSub = collapsed.replace(/_[A-Za-z]{3,}$/, '');
  if (strippedSub in CHEMICAL_SPECIES_MAP) return CHEMICAL_SPECIES_MAP[strippedSub];
  return '';
}

function normalizeGreekVariant(cmd: string): string {
  if (cmd === '\\epsilon') return '\\varepsilon';
  if (cmd === '\\phi') return '\\varphi';
  if (cmd === '\\leq') return '\\le';
  if (cmd === '\\geq') return '\\ge';
  if (cmd === '\\neq') return '\\ne';
  if (cmd === '\\implies') return '\\Rightarrow';
  if (cmd === '\\rightarrow' || cmd === '\\longrightarrow') return '\\to';
  return cmd;
}

function classifySubscriptRole(sub: string): SubscriptRoleKind {
  const clean = sub.replace(/\\text\{([^}]*)\}/g, '$1').replace(/\\mathrm\{([^}]*)\}/g, '$1').trim();
  if (!clean) return 'none';
  if (/^[0-9]+(?:,[0-9]+)*$/.test(clean) || /^[ijknm]$/.test(clean) && !['n', 'm'].includes(clean)) {
    return 'index';
  }
  if (/^(x|y|z|xy|yz|xz|\\theta|1,2)$/.test(clean)) {
    return 'coordinate';
  }
  if (/^(0|o|max|min|cr|st|y|u|eq|eff|g|d|n|p|r|s|c|w|a|b|all|sat|imp|free|forced|exact|ramp|rise|rect|tri)$/i.test(clean)) {
    return 'physical_modifier';
  }
  if (/^[0-9]+$/.test(clean)) return 'index';
  return 'state';
}

interface RawSpanToken {
  tex: string;
  baseSymbol: string;
  subscript?: string;
  superscript?: string;
  accentKind: SymbolAccentKind;
  tokenKind: SymbolTokenKind;
  parentConstruct: ParentConstructKind;
  startOffset: number;
  endOffset: number;
}

class StructuredLatexParser {
  private pos = 0;
  private readonly len: number;
  public readonly rawTokens: RawSpanToken[] = [];
  public readonly features = {
    hasFraction: false,
    hasRadical: false,
    hasMatrix: false,
    hasIntegral: false,
    hasSummation: false,
    hasDerivative: false,
    hasGreek: false,
  };

  constructor(private readonly src: string) {
    this.len = src.length;
  }

  private skipSpaces(): void {
    while (this.pos < this.len && /\s/.test(this.src[this.pos])) {
      this.pos++;
    }
  }

  private readCommand(): string {
    const start = this.pos;
    this.pos++; // skip '\'
    if (this.pos >= this.len) return '\\';
    if (!/[A-Za-z]/.test(this.src[this.pos])) {
      this.pos++;
      return this.src.slice(start, this.pos);
    }
    while (this.pos < this.len && /[A-Za-z]/.test(this.src[this.pos])) {
      this.pos++;
    }
    return this.src.slice(start, this.pos);
  }

  /** Reads a brace-delimited group `{...}` returning inner text & advancing past `}` */
  private readBraceGroup(): { raw: string; inner: string; start: number; end: number } | null {
    this.skipSpaces();
    if (this.src[this.pos] !== '{') return null;
    const start = this.pos;
    let depth = 0;
    this.pos++;
    const innerStart = this.pos;
    while (this.pos < this.len) {
      const ch = this.src[this.pos];
      if (ch === '\\') {
        this.pos += 2;
        continue;
      }
      if (ch === '{') {
        depth++;
      } else if (ch === '}') {
        if (depth === 0) {
          const inner = this.src.slice(innerStart, this.pos);
          this.pos++;
          return { raw: this.src.slice(start, this.pos), inner, start, end: this.pos };
        }
        depth--;
      }
      this.pos++;
    }
    return { raw: this.src.slice(start), inner: this.src.slice(innerStart), start, end: this.len };
  }

  /** Reads an optional `[...]` bracket argument (e.g., `\sqrt[3]{x}`) */
  private readOptionalBracket(): string | null {
    this.skipSpaces();
    if (this.src[this.pos] !== '[') return null;
    const start = this.pos + 1;
    let depth = 0;
    this.pos++;
    while (this.pos < this.len) {
      const ch = this.src[this.pos];
      if (ch === '[') depth++;
      else if (ch === ']') {
        if (depth === 0) {
          const inner = this.src.slice(start, this.pos);
          this.pos++;
          return inner;
        }
        depth--;
      }
      this.pos++;
    }
    return null;
  }

  /** Reads a single TeX argument (either `{...}`, `\cmd`, or single char) */
  private readSingleArg(): { raw: string; inner: string; start: number; end: number } | null {
    this.skipSpaces();
    if (this.pos >= this.len) return null;
    if (this.src[this.pos] === '{') return this.readBraceGroup();
    const start = this.pos;
    if (this.src[this.pos] === '\\') {
      const cmd = this.readCommand();
      return { raw: cmd, inner: cmd, start, end: this.pos };
    }
    const ch = this.src[this.pos++];
    return { raw: ch, inner: ch, start, end: this.pos };
  }

  /** Consumes optional post-modifiers (`'`, `_sub`, `^sup`) in any order */
  private consumeScriptsAndPrimes(): {
    primes: number;
    subscript?: string;
    superscript?: string;
    rawSuffix: string;
    endOffset: number;
  } {
    const startSuffix = this.pos;
    let primes = 0;
    let subscript: string | undefined;
    let superscript: string | undefined;

    while (this.pos < this.len) {
      const saved = this.pos;
      this.skipSpaces();
      const ch = this.src[this.pos];
      if (ch === "'" || ch === '\u2032') {
        primes++;
        this.pos++;
        continue;
      }
      if (ch === '_' && subscript === undefined) {
        this.pos++;
        const arg = this.readSingleArg();
        if (arg) subscript = arg.inner.trim();
        continue;
      }
      if (ch === '^' && superscript === undefined) {
        this.pos++;
        const arg = this.readSingleArg();
        if (arg) superscript = arg.inner.trim();
        continue;
      }
      this.pos = saved;
      break;
    }

    return {
      primes,
      subscript,
      superscript,
      rawSuffix: this.src.slice(startSuffix, this.pos),
      endOffset: this.pos,
    };
  }

  private parseSubRange(subSrc: string, baseOffset: number, construct: ParentConstructKind): void {
    const subParser = new StructuredLatexParser(subSrc);
    subParser.parse(construct);
    for (const tok of subParser.rawTokens) {
      this.rawTokens.push({
        ...tok,
        startOffset: tok.startOffset + baseOffset,
        endOffset: tok.endOffset + baseOffset,
      });
    }
    this.features.hasFraction ||= subParser.features.hasFraction;
    this.features.hasRadical ||= subParser.features.hasRadical;
    this.features.hasMatrix ||= subParser.features.hasMatrix;
    this.features.hasIntegral ||= subParser.features.hasIntegral;
    this.features.hasSummation ||= subParser.features.hasSummation;
    this.features.hasDerivative ||= subParser.features.hasDerivative;
    this.features.hasGreek ||= subParser.features.hasGreek;
  }

  /**
   * Attempts to parse an atomic chemical compound, cement Bogue phase, oxide, or ion
   * at `this.pos` — supporting both `\text{...}`/`\mathrm{...}` chains (e.g.
   * `\text{Ca(OH)}_2`, `\text{H}_2\text{O}`, `\text{Na}_2\text{O}_{\text{eq}}`,
   * `\text{C–S–H}_{\text{secondary}}`, `\text{SO}_4^{2-}`) and bare LaTeX spellings
   * (e.g. `C_3S`, `C_4AF`, `Ca(OH)_2`, `SiO_2`, `Al_2O_3`, `Cl^-`, `SO_4^{2-}`).
   */
  private tryParseChemicalSpecies(construct: ParentConstructKind): boolean {
    const start = this.pos;

    // 1) \text{...} / \mathrm{...} chemical chain (handles \text{H}_2\text{O}, \text{Na}_2\text{O}_{\text{eq}}, \text{Ca(OH)}_2, \text{C–S–H}_{\text{secondary}})
    if (
      this.src.startsWith('\\text{', start) ||
      this.src.startsWith('\\mathrm{', start) ||
      this.src.startsWith('\\textrm{', start) ||
      this.src.startsWith('\\textup{', start)
    ) {
      let cursor = start;
      let bestMatch: { key: string; end: number; lastSup?: string; lastSub?: string } | null = null;
      let segments = 0;

      // Greedily consume up to 4 adjacent chemical \text/\mathrm + scripts/parentheses pieces
      while (cursor < this.len && segments < 4) {
        const segStart = cursor;
        if (
          this.src.startsWith('\\text{', cursor) ||
          this.src.startsWith('\\mathrm{', cursor) ||
          this.src.startsWith('\\textrm{', cursor) ||
          this.src.startsWith('\\textup{', cursor)
        ) {
          this.pos = cursor;
          this.readCommand();
          const grp = this.readBraceGroup();
          if (!grp) break;
          const mods = this.consumeScriptsAndPrimes();
          cursor = mods.endOffset;
          segments++;

          const slice = this.src.slice(start, cursor);
          const key = normalizeChemicalKey(slice);
          if (key) {
            bestMatch = { key, end: cursor, lastSup: mods.superscript, lastSub: mods.subscript };
          }
          // Stop if there is whitespace before next segment
          if (cursor < this.len && /\s/.test(this.src[cursor])) break;
          if (cursor === segStart) break;
        } else if (this.src[cursor] === '(' && segments > 0) {
          // Handle \text{Al}_2(\text{SO}_4)_3
          const closeIdx = this.src.indexOf(')', cursor + 1);
          if (closeIdx === -1) break;
          this.pos = closeIdx + 1;
          const mods = this.consumeScriptsAndPrimes();
          cursor = mods.endOffset;
          segments++;
          const slice = this.src.slice(start, cursor);
          const key = normalizeChemicalKey(slice);
          if (key) {
            bestMatch = { key, end: cursor, lastSup: mods.superscript, lastSub: mods.subscript };
          }
        } else {
          break;
        }
      }

      if (bestMatch) {
        this.pos = bestMatch.end;
        const fullTex = this.src.slice(start, bestMatch.end);
        // Extract ionic charge superscript if present (e.g. "2-", "-", "2+", "+")
        const chargeMatch = bestMatch.key.match(/\^\{?([0-9]*[+-])\}?$/);
        this.rawTokens.push({
          tex: fullTex,
          baseSymbol: bestMatch.key,
          superscript: chargeMatch ? chargeMatch[1] : undefined,
          accentKind: 'none',
          tokenKind: 'chemical',
          parentConstruct: construct,
          startOffset: start,
          endOffset: bestMatch.end,
        });
        return true;
      }

      // Restore pos if no known chemical species matched
      this.pos = start;
      return false;
    }

    // 2) Bare LaTeX chemical species (e.g. C_3S, C_2S, C_3A, C_4AF, Ca(OH)_2, SiO_2, Al_2O_3, Fe_2O_3, SO_4^{2-}, Cl^-, Na_2O_{eq}, pH)
    const ch = this.src[start];
    if (/[A-Za-z]/.test(ch)) {
      const prevCh = start > 0 ? this.src[start - 1] : '';
      if (/[A-Za-z]/.test(prevCh)) return false;

      for (const pattern of SORTED_BARE_CHEMICALS) {
        if (!this.src.startsWith(pattern, start)) continue;
        const endPos = start + pattern.length;
        const afterCh = this.src[endPos] ?? '';
        // Ensure clean boundary (don't match "CaO" inside "CaOH" or "pH" inside "pHa")
        if (/[A-Za-z]/.test(afterCh)) continue;
        // Guard against matching "C_3" inside steel "C_3 E_c" — already safe because pattern is "C_3S"/"C_3A"
        // Also guard against matching "Cl^-" if followed immediately by another letter
        const canonical = CHEMICAL_SPECIES_MAP[pattern];
        this.pos = endPos;
        const chargeMatch = canonical.match(/\^\{?([0-9]*[+-])\}?$/);
        this.rawTokens.push({
          tex: this.src.slice(start, endPos),
          baseSymbol: canonical,
          superscript: chargeMatch ? chargeMatch[1] : undefined,
          accentKind: 'none',
          tokenKind: 'chemical',
          parentConstruct: construct,
          startOffset: start,
          endOffset: endPos,
        });
        return true;
      }
    }

    return false;
  }

  public parse(construct: ParentConstructKind = 'root'): void {
    while (this.pos < this.len) {
      this.skipSpaces();
      if (this.pos >= this.len) break;

      const start = this.pos;
      const ch = this.src[this.pos];

      if (ch === '\\' || /[a-zA-Z]/.test(ch)) {
        const unit = unitAt(this.src, start);
        if (unit) {
          this.pos = unit.end;
          this.rawTokens.push({
            tex: this.src.slice(start, unit.end),
            baseSymbol: 'unit:' + unit.symbol,
            accentKind: 'none',
            tokenKind: 'unit',
            parentConstruct: construct,
            startOffset: start,
            endOffset: unit.end,
          });
          continue;
        }
      }

      // Attempt atomic chemical compound/phase/ion parsing before splitting into single variables
      if (this.tryParseChemicalSpecies(construct)) {
        continue;
      }

      // Brace group
      if (ch === '{') {
        const grp = this.readBraceGroup();
        if (grp) {
          this.parseSubRange(grp.inner, grp.start + 1, construct);
        }
        continue;
      }

      // Standalone script after a group, e.g. (u_{st})_o or (AB)^T: the script
      // annotates the preceding group, it is not a separate variable.
      if (ch === '_' || ch === '^') {
        const mods = this.consumeScriptsAndPrimes();
        const last = this.rawTokens[this.rawTokens.length - 1];
        if (last) {
          last.tex = this.src.slice(last.startOffset, mods.endOffset);
          last.endOffset = mods.endOffset;
          if (mods.subscript && !last.subscript) last.subscript = mods.subscript;
          if (mods.superscript && !last.superscript) last.superscript = mods.superscript;
        }
        continue;
      }

      // Skip stray closing brace or alignment markers
      if (ch === '}' || ch === '&') {
        this.pos++;
        continue;
      }

      // LaTeX command
      if (ch === '\\') {
        const cmd = this.readCommand();

        // A row break can carry a typesetting length, e.g. \\[4pt].
        if (cmd === '\\\\') {
          this.readOptionalBracket();
          continue;
        }

        // Environment: \begin{bmatrix}...\end{bmatrix} or cases
        if (cmd === '\\begin') {
          const envGrp = this.readBraceGroup();
          const envName = envGrp?.inner.trim() ?? '';
          if (/matrix|array|cases/i.test(envName)) {
            this.features.hasMatrix = true;
          }
          const endMarker = `\\end{${envName}}`;
          const endIdx = this.src.indexOf(endMarker, this.pos);
          if (endIdx !== -1) {
            const innerStart = this.pos;
            const inner = this.src.slice(innerStart, endIdx);
            this.pos = endIdx + endMarker.length;
            this.parseSubRange(inner, innerStart, /matrix|array/i.test(envName) ? 'matrix' : construct);
          }
          continue;
        }
        if (cmd === '\\end') {
          this.readBraceGroup();
          continue;
        }

        // Fractions: \frac{num}{den}, \dfrac{num}{den}, \tfrac{num}{den}
        if (cmd === '\\frac' || cmd === '\\dfrac' || cmd === '\\tfrac') {
          this.features.hasFraction = true;
          const num = this.readSingleArg();
          const den = this.readSingleArg();
          if (num) {
            // Check for Leibniz derivative d/dt or \partial/\partial x
            const numClean = num.inner.trim();
            const denClean = den?.inner.trim() ?? '';
            if (/^(\\partial|d)/.test(numClean) && /^(\\partial|d)/.test(denClean)) {
              this.features.hasDerivative = true;
            }
            const innerOffset = num.raw.startsWith('{') ? num.start + 1 : num.start;
            this.parseSubRange(num.inner, innerOffset, 'fraction_num');
          }
          if (den) {
            const innerOffset = den.raw.startsWith('{') ? den.start + 1 : den.start;
            this.parseSubRange(den.inner, innerOffset, 'fraction_den');
          }
          continue;
        }

        // Radicals: \sqrt[n]{expr}
        if (cmd === '\\sqrt') {
          this.features.hasRadical = true;
          const optIdx = this.readOptionalBracket();
          const arg = this.readSingleArg();
          this.rawTokens.push({
            tex: optIdx ? `\\sqrt[${optIdx}]{\\cdot}` : '\\sqrt{\\cdot}',
            baseSymbol: '\\sqrt',
            accentKind: 'none',
            tokenKind: 'operator',
            parentConstruct: construct,
            startOffset: start,
            endOffset: arg?.end ?? this.pos,
          });
          if (arg) {
            const innerOffset = arg.raw.startsWith('{') ? arg.start + 1 : arg.start;
            this.parseSubRange(arg.inner, innerOffset, 'radical');
          }
          continue;
        }

        if (cmd === '\\texttt') {
          this.readBraceGroup();
          continue;
        }

        // Text labels (\text{PI}, \text{FS}, \text{BOD}, \text{rad/s}, \text{valid for ...})
        if (cmd === '\\text' || cmd === '\\textrm' || cmd === '\\textup') {
          const grp = this.readBraceGroup();
          const word = grp?.inner.trim() ?? '';
          // Keep recognized engineering acronyms across all 13 faculties, skip prose annotations/units
          if (KNOWN_ENGINEERING_ACRONYMS.has(word)) {
            const mods = this.consumeScriptsAndPrimes();
            this.rawTokens.push({
              tex: this.src.slice(start, mods.endOffset),
              baseSymbol: word,
              subscript: mods.subscript,
              superscript: mods.superscript,
              accentKind: mods.primes === 2 ? 'dprime' : mods.primes === 1 ? 'prime' : 'none',
              tokenKind: 'compound',
              parentConstruct: construct,
              startOffset: start,
              endOffset: mods.endOffset,
            });
          }
          continue;
        }

        // Color/box wrappers: skip styling command and parse body
        if (cmd === '\\textcolor' || cmd === '\\color' || cmd === '\\colorbox') {
          this.readBraceGroup(); // color name
          const body = this.readBraceGroup();
          if (body) this.parseSubRange(body.inner, body.start + 1, construct);
          continue;
        }
        if (cmd === '\\boxed' || STYLE_WRAPPER_COMMANDS.has(cmd)) {
          const body = this.readSingleArg();
          if (body) {
            const innerTrimmed = body.inner.trim();
            if (cmd !== '\\boxed' && KNOWN_ENGINEERING_ACRONYMS.has(innerTrimmed)) {
              const mods = this.consumeScriptsAndPrimes();
              this.rawTokens.push({
                tex: this.src.slice(start, mods.endOffset),
                baseSymbol: innerTrimmed,
                subscript: mods.subscript,
                superscript: mods.superscript,
                accentKind: mods.primes === 2 ? 'dprime' : mods.primes === 1 ? 'prime' : 'none',
                tokenKind: 'compound',
                parentConstruct: construct,
                startOffset: start,
                endOffset: mods.endOffset,
              });
              continue;
            }
            const innerOffset = body.raw.startsWith('{') ? body.start + 1 : body.start;
            this.parseSubRange(body.inner, innerOffset, construct);
          }
          continue;
        }

        // Layout spacing or sizing commands
        if (LAYOUT_NOOP_COMMANDS.has(cmd)) {
          // Consume delimiter immediately following \left or \right
          if (cmd === '\\left' || cmd === '\\right') {
            this.skipSpaces();
            if (this.pos < this.len) {
              if (this.src[this.pos] === '\\') {
                this.readCommand();
              } else {
                this.pos++;
              }
            }
          }
          continue;
        }

        // Accents: \dot{u}, \ddot{u}_g, \bar{x}, \hat{\theta}, \vec{v}
        if (cmd in ACCENT_CMD_MAP) {
          const accentKind = ACCENT_CMD_MAP[cmd];
          if (accentKind === 'dot' || accentKind === 'ddot') {
            this.features.hasDerivative = true;
          }
          const arg = this.readSingleArg();
          // Accent over a powered symbol, e.g. \overline{u^2} (mean-square velocity):
          // base is u, superscript is 2 — not a symbol literally named "u^2".
          const innerRaw = arg ? arg.inner.trim() : '';
          const innerPow = innerRaw.match(/^(.+?)\^\{?([^{}]+)\}?$/);
          const innerBase = normalizeGreekVariant(innerPow ? innerPow[1].trim() : innerRaw);
          const mods = this.consumeScriptsAndPrimes();
          if (innerPow && !mods.superscript) mods.superscript = innerPow[2].trim();
          if (innerBase) {
            if (GREEK_COMMANDS.has(innerBase)) this.features.hasGreek = true;
            const fullTex = this.src.slice(start, mods.endOffset);
            this.rawTokens.push({
              tex: fullTex,
              baseSymbol: innerBase,
              subscript: mods.subscript,
              superscript: mods.superscript,
              accentKind,
              tokenKind: accentKind === 'dot' || accentKind === 'ddot' ? 'compound' : 'variable',
              parentConstruct: construct,
              startOffset: start,
              endOffset: mods.endOffset,
            });
          }
          continue;
        }

        // Greek letters
        if (GREEK_COMMANDS.has(cmd)) {
          this.features.hasGreek = true;
          const normCmd = normalizeGreekVariant(cmd);
          const mods = this.consumeScriptsAndPrimes();
          const fullTex = this.src.slice(start, mods.endOffset);
          this.rawTokens.push({
            tex: fullTex,
            baseSymbol: normCmd,
            subscript: mods.subscript,
            superscript: mods.superscript,
            accentKind: mods.primes === 2 ? 'dprime' : mods.primes === 1 ? 'prime' : 'none',
            tokenKind: mods.subscript || mods.primes > 0 ? 'compound' : 'greek',
            parentConstruct: construct,
            startOffset: start,
            endOffset: mods.endOffset,
          });
          continue;
        }

        // Named functions (\sin, \cos, \exp, \ln, ...)
        if (FUNCTION_COMMANDS.has(cmd)) {
          const mods = this.consumeScriptsAndPrimes();
          this.rawTokens.push({
            tex: this.src.slice(start, mods.endOffset),
            baseSymbol: cmd,
            subscript: mods.subscript,
            superscript: mods.superscript,
            accentKind: 'none',
            tokenKind: 'function',
            parentConstruct: construct,
            startOffset: start,
            endOffset: mods.endOffset,
          });
          continue;
        }

        // Mathematical operators (\sum, \int, \partial, \nabla, \pm, \times, \cdot, \infty)
        if (OPERATOR_COMMANDS.has(cmd)) {
          if (cmd === '\\sum') this.features.hasSummation = true;
          if (cmd === '\\int' || cmd === '\\oint' || cmd === '\\iint') this.features.hasIntegral = true;
          if (cmd === '\\partial') this.features.hasDerivative = true;
          const opEnd = this.pos;
          // Consume limits on \sum or \int so inner limit symbols remain parseable
          if (cmd === '\\sum' || cmd === '\\int' || cmd === '\\oint' || cmd === '\\prod') {
            this.rawTokens.push({
              tex: cmd,
              baseSymbol: cmd,
              accentKind: 'none',
              tokenKind: 'operator',
              parentConstruct: construct,
              startOffset: start,
              endOffset: opEnd,
            });
            // Parse limit expressions inside _ and ^ without hiding variables like t or t_d
            for (let k = 0; k < 2; k++) {
              const saved = this.pos;
              this.skipSpaces();
              if (this.src[this.pos] === '_' || this.src[this.pos] === '^') {
                this.pos++;
                const limArg = this.readSingleArg();
                if (limArg) {
                  const innerOffset = limArg.raw.startsWith('{') ? limArg.start + 1 : limArg.start;
                  this.parseSubRange(limArg.inner, innerOffset, 'limits');
                }
              } else {
                this.pos = saved;
                break;
              }
            }
          } else {
            this.rawTokens.push({
              tex: cmd,
              baseSymbol: cmd,
              accentKind: 'none',
              tokenKind: cmd === '\\infty' ? 'constant' : 'operator',
              parentConstruct: construct,
              startOffset: start,
              endOffset: opEnd,
            });
          }
          continue;
        }

        // Relations (\approx, \propto, \le, \ge, \ne, \Rightarrow, \to)
        if (RELATION_COMMANDS.has(cmd)) {
          const normRel = normalizeGreekVariant(cmd);
          this.rawTokens.push({
            tex: cmd,
            baseSymbol: normRel,
            accentKind: 'none',
            tokenKind: 'relation',
            parentConstruct: construct,
            startOffset: start,
            endOffset: this.pos,
          });
          continue;
        }

        // Escaped percent or norm delimiter \|
        if (cmd === '\\|' || cmd === '\\lvert' || cmd === '\\rvert' || cmd === '\\lVert' || cmd === '\\rVert') {
          this.rawTokens.push({
            tex: cmd,
            baseSymbol: cmd === '\\|' || cmd === '\\lVert' || cmd === '\\rVert' ? '\\|' : '|',
            accentKind: 'none',
            tokenKind: 'delimiter',
            parentConstruct: construct,
            startOffset: start,
            endOffset: this.pos,
          });
          continue;
        }

        // Unknown LaTeX command (e.g. \aleph): keep it as an unverified symbol
        // token instead of silently dropping it from the formula.
        if (/^\\[A-Za-z]+$/.test(cmd)) {
          const mods = this.consumeScriptsAndPrimes();
          this.rawTokens.push({
            tex: this.src.slice(start, mods.endOffset),
            baseSymbol: cmd,
            subscript: mods.subscript,
            superscript: mods.superscript,
            accentKind: mods.primes === 2 ? 'dprime' : mods.primes === 1 ? 'prime' : 'none',
            tokenKind: 'variable',
            parentConstruct: construct,
            startOffset: start,
            endOffset: mods.endOffset,
          });
        }
        continue;
      }

      // Unicode Greek letter directly in source
      if (ch in UNICODE_GREEK_TO_TEX) {
        this.features.hasGreek = true;
        const normCmd = UNICODE_GREEK_TO_TEX[ch];
        this.pos++;
        const mods = this.consumeScriptsAndPrimes();
        this.rawTokens.push({
          tex: `${normCmd}${mods.rawSuffix}`,
          baseSymbol: normCmd,
          subscript: mods.subscript,
          superscript: mods.superscript,
          accentKind: mods.primes === 2 ? 'dprime' : mods.primes === 1 ? 'prime' : 'none',
          tokenKind: mods.subscript || mods.primes > 0 ? 'compound' : 'greek',
          parentConstruct: construct,
          startOffset: start,
          endOffset: mods.endOffset,
        });
        continue;
      }

      // Latin letter variable, multi-letter engineering acronym, or differential (`dt`, `d\tau`, `dx`)
      if (/[A-Za-z]/.test(ch)) {
        // 0) Plain (backslash-less) function names in lesson TeX, e.g. cos\alpha, sin(x), log n.
        // Without this, "cos" splits into c/o/s variables and "o" has no meaning.
        const prevChFn = this.pos > 0 ? this.src[this.pos - 1] : '';
        if (!/[A-Za-z\\]/.test(prevChFn)) {
          const plainFn = ['arcsin','arccos','arctan','sinh','cosh','tanh','sin','cos','tan','cot','sec','csc','ln','log','exp','max','min','lim','det']
            .find((fn) => this.src.startsWith(fn, this.pos) && !/[A-Za-z]/.test(this.src[this.pos + fn.length] ?? ''));
          if (plainFn) {
            this.pos += plainFn.length;
            const mods = this.consumeScriptsAndPrimes();
            this.rawTokens.push({
              tex: this.src.slice(start, mods.endOffset),
              baseSymbol: `\\${plainFn}`,
              subscript: mods.subscript,
              superscript: mods.superscript,
              accentKind: 'none',
              tokenKind: 'function',
              parentConstruct: construct,
              startOffset: start,
              endOffset: mods.endOffset,
            });
            continue;
          }
        }
        // 0b) Plain English words inside a formula (e.g. Hold Points, Total, Required)
        // are prose labels, not products of single-letter variables.
        const wordMatch = this.src.slice(this.pos).match(/^[A-Za-z]{3,}/);
        if (wordMatch && /[a-z]/.test(wordMatch[0]) && !/[A-Za-z]/.test(prevChFn)) {
          this.pos += wordMatch[0].length;
          continue;
        }
        // 1) Check multi-letter engineering acronym boundary (e.g., PI, LL, PL, OCR, BOD_5, TF, EAC, DCR)
        const prevCh = this.pos > 0 ? this.src[this.pos - 1] : '';
        if (!/[A-Za-z]/.test(prevCh)) {
          let matchedAcronym: string | null = null;
          for (const acr of SORTED_BARE_ACRONYMS) {
            if (this.src.startsWith(acr, this.pos)) {
              const afterCh = this.src[this.pos + acr.length] ?? '';
              if (!/[A-Za-z]/.test(afterCh)) {
                matchedAcronym = acr;
                break;
              }
            }
          }
          if (matchedAcronym) {
            this.pos += matchedAcronym.length;
            const mods = this.consumeScriptsAndPrimes();
            this.rawTokens.push({
              tex: this.src.slice(start, mods.endOffset),
              baseSymbol: matchedAcronym,
              subscript: mods.subscript,
              superscript: mods.superscript,
              accentKind: mods.primes === 2 ? 'dprime' : mods.primes === 1 ? 'prime' : 'none',
              tokenKind: 'compound',
              parentConstruct: construct,
              startOffset: start,
              endOffset: mods.endOffset,
            });
            continue;
          }
        }

        // 2) Check differential pattern: `d` followed immediately by single letter or `\tau`/`\xi`/`\theta`
        if (ch === 'd' && this.pos + 1 < this.len) {
          const nextCh = this.src[this.pos + 1];
          if (nextCh === '\\') {
            const saved = this.pos;
            this.pos++;
            const nextCmd = this.readCommand();
            if (nextCmd === '\\tau' || nextCmd === '\\xi' || nextCmd === '\\theta' || nextCmd === '\\omega') {
              this.rawTokens.push({
                tex: this.src.slice(start, this.pos),
                baseSymbol: `d${nextCmd}`,
                accentKind: 'none',
                tokenKind: 'differential',
                parentConstruct: construct,
                startOffset: start,
                endOffset: this.pos,
              });
              continue;
            }
            this.pos = saved;
          } else if ((nextCh === 't' || nextCh === 'x' || nextCh === 'y' || nextCh === 'z' || nextCh === 's' || nextCh === 'r' || nextCh === 'A' || nextCh === 'V') && !/[A-Za-z]/.test(this.src[this.pos + 2] ?? '') && this.features.hasIntegral) {
            this.pos += 2;
            this.rawTokens.push({
              tex: `d${nextCh}`,
              baseSymbol: `d${nextCh}`,
              accentKind: 'none',
              tokenKind: 'differential',
              parentConstruct: construct,
              startOffset: start,
              endOffset: this.pos,
            });
            continue;
          }
        }

        const letter = this.src[this.pos++];
        // Check Unicode combining accents right after letter (u̇, ü, x̄, θ̂, v⃗)
        let combAccent: SymbolAccentKind = 'none';
        if (this.pos < this.len) {
          const cNext = this.src[this.pos];
          if (cNext === '\u0307') { combAccent = 'dot'; this.pos++; this.features.hasDerivative = true; }
          else if (cNext === '\u0308') { combAccent = 'ddot'; this.pos++; this.features.hasDerivative = true; }
          else if (cNext === '\u0304') { combAccent = 'bar'; this.pos++; }
          else if (cNext === '\u0302') { combAccent = 'hat'; this.pos++; }
          else if (cNext === '\u0303') { combAccent = 'tilde'; this.pos++; }
          else if (cNext === '\u20d7') { combAccent = 'vec'; this.pos++; }
        }

        const mods = this.consumeScriptsAndPrimes();
        const finalAccent: SymbolAccentKind =
          combAccent !== 'none'
            ? combAccent
            : mods.primes === 2
              ? 'dprime'
              : mods.primes === 1
                ? 'prime'
                : 'none';
        if (finalAccent === 'prime' || finalAccent === 'dprime') {
          this.features.hasDerivative = true;
        }
        const fullTex = this.src.slice(start, mods.endOffset);
        this.rawTokens.push({
          tex: fullTex,
          baseSymbol: letter,
          subscript: mods.subscript,
          superscript: mods.superscript,
          accentKind: finalAccent,
          tokenKind:
            letter === 'e' && mods.superscript
              ? 'constant'
              : mods.subscript || finalAccent !== 'none'
                ? 'compound'
                : 'variable',
          parentConstruct: construct,
          startOffset: start,
          endOffset: mods.endOffset,
        });
        continue;
      }

      // Single-character relations & operators
      if (ch === '=' || ch === '<' || ch === '>') {
        this.pos++;
        this.rawTokens.push({
          tex: ch,
          baseSymbol: ch,
          accentKind: 'none',
          tokenKind: 'relation',
          parentConstruct: construct,
          startOffset: start,
          endOffset: this.pos,
        });
        continue;
      }

      if (ch === '+' || ch === '-' || ch === '±' || ch === '×' || ch === '·') {
        this.pos++;
        const mapped = ch === '±' ? '\\pm' : ch === '×' ? '\\times' : ch === '·' ? '\\cdot' : ch;
        this.rawTokens.push({
          tex: mapped,
          baseSymbol: mapped,
          accentKind: 'none',
          tokenKind: 'operator',
          parentConstruct: construct,
          startOffset: start,
          endOffset: this.pos,
        });
        continue;
      }

      // Skip digits/punctuation/brackets cleanly (we keep parentheses structural without cluttering the variable explorer, except |x|)
      if (ch === '|') {
        this.pos++;
        this.rawTokens.push({
          tex: '|',
          baseSymbol: '|',
          accentKind: 'none',
          tokenKind: 'delimiter',
          parentConstruct: construct,
          startOffset: start,
          endOffset: this.pos,
        });
        continue;
      }

      // Numeric literal (consume whole number so it doesn't break offsets)
      if (/[0-9]/.test(ch)) {
        while (this.pos < this.len && /[0-9.]/.test(this.src[this.pos])) {
          this.pos++;
        }
        continue;
      }

      // Any other punctuation (parentheses, commas, semicolons, etc.)
      this.pos++;
    }
  }
}

function buildCanonicalKey(tok: RawSpanToken): string {
  // Accented forms like \ddot{u}_g or \dot{u} or \bar{x}
  let core = tok.baseSymbol;
  if (tok.accentKind === 'dot') core = `\\dot{${core}}`;
  else if (tok.accentKind === 'ddot') core = `\\ddot{${core}}`;
  else if (tok.accentKind === 'bar') core = `\\bar{${core}}`;
  else if (tok.accentKind === 'hat') core = `\\hat{${core}}`;
  else if (tok.accentKind === 'tilde') core = `\\tilde{${core}}`;
  else if (tok.accentKind === 'vec') core = `\\vec{${core}}`;

  const primeSuffix = tok.accentKind === 'dprime' ? "''" : tok.accentKind === 'prime' ? "'" : '';
  const subNorm = tok.subscript ? tok.subscript.replace(/\s+/g, '') : '';
  const supNorm = tok.superscript ? tok.superscript.replace(/\s+/g, '') : '';

  // Check exact compound match with prime + sub (e.g. f'_c, \sigma')
  if (primeSuffix && subNorm) {
    const k1 = `${core}${primeSuffix}_${subNorm.length === 1 ? subNorm : `{${subNorm}}`}`;
    if (CANONICAL_COMPOUND_KEYS.has(k1)) return k1;
  }
  if (subNorm) {
    const subFmt = subNorm.length === 1 ? `_${subNorm}` : `_{${subNorm}}`;
    const withSub = `${core}${subFmt}`;
    if (CANONICAL_COMPOUND_KEYS.has(withSub)) return withSub;
    // Also check normalized plain-text subscript e.g. u_{st} -> u_{\text{st}}
    const withTextSub = `${core}_{\\text{${subNorm.replace(/\\text\{([^}]*)\}/g, '$1')}}}`;
    if (CANONICAL_COMPOUND_KEYS.has(withTextSub)) return withTextSub;
  }
  if (supNorm === 't' && core === 'u') {
    return 'u^t';
  }
  if (primeSuffix) {
    const withPrime = `${core}${primeSuffix}`;
    if (CANONICAL_COMPOUND_KEYS.has(withPrime)) return withPrime;
  }
  if (tok.accentKind !== 'none') {
    return `${core}${primeSuffix}`;
  }
  return core;
}

/**
 * Parses a LaTeX formula string into an ordered, deduplicated list of semantic tokens
 * with occurrence linking, structural metadata, and exact source offsets.
 */
export function parseFormulaAst(rawTex: string): ParsedFormulaResult {
  const cleaned = rawTex
    .trim()
    .replace(/^\$\$?|^\\\(|^\\\[|\$\$?$|\\\)$|\\\]$/g, '')
    .trim();

  const cached = parsedFormulaCache.get(cleaned);
  if (cached) return cached;

  const parser = new StructuredLatexParser(cleaned);
  parser.parse('root');

  // Filter out redundant +/-/= noise from primary selectable symbols while preserving meaningful math operators
  const meaningfulRaw = parser.rawTokens.filter((t) => {
    if (t.tokenKind === 'operator' && (t.baseSymbol === '+' || t.baseSymbol === '-')) {
      return false;
    }
    if (t.tokenKind === 'relation' && t.baseSymbol === '=') {
      return false;
    }
    if (t.tokenKind === 'delimiter') {
      return false;
    }
    return true;
  });

  // Compute group keys & total occurrences
  const counts = new Map<string, number>();
  const groupKeys = meaningfulRaw.map((t) => {
    const canonical = buildCanonicalKey(t);
    const groupKey = t.subscript && !canonical.includes('_')
      ? `${canonical}_${t.subscript}`
      : canonical;
    counts.set(groupKey, (counts.get(groupKey) ?? 0) + 1);
    return { canonical, groupKey };
  });

  const seenCount = new Map<string, number>();
  const tokens: ParsedFormulaToken[] = meaningfulRaw.map((t, idx) => {
    const { canonical, groupKey } = groupKeys[idx];
    const occ = (seenCount.get(groupKey) ?? 0) + 1;
    seenCount.set(groupKey, occ);
    return {
      id: `tok_${idx}`,
      tex: t.tex,
      canonicalKey: canonical,
      groupKey,
      baseSymbol: t.baseSymbol,
      subscript: t.subscript,
      superscript: t.superscript,
      subscriptRole: t.subscript ? classifySubscriptRole(t.subscript) : 'none',
      accentKind: t.accentKind,
      tokenKind: t.tokenKind,
      parentConstruct: t.parentConstruct,
      occurrenceIndex: occ,
      totalOccurrences: counts.get(groupKey) ?? 1,
      startOffset: t.startOffset,
      endOffset: t.endOffset,
    };
  });

  // Deduplicate by groupKey preserving first-appearance visual order
  const uniqueMap = new Map<string, ParsedFormulaToken>();
  for (const tok of tokens) {
    if (!uniqueMap.has(tok.groupKey)) {
      uniqueMap.set(tok.groupKey, tok);
    }
  }

  const result: ParsedFormulaResult = {
    rawTex: cleaned,
    tokens,
    uniqueSymbols: Array.from(uniqueMap.values()),
    features: parser.features,
  };

  parsedFormulaCache.set(cleaned, result);
  return result;
}

/**
 * Produces a KaTeX-safe highlighted LaTeX string where ALL occurrences of `activeGroupKey`
 * are visually highlighted using `\textcolor{#0066D6}{\underline{...}}` (works cleanly with
 * KaTeX `trust: false` and `output: 'html'`). Falls back cleanly to rawTex on nested edges.
 */
export function buildHighlightedFormulaTex(
  parsed: ParsedFormulaResult,
  activeGroupKey: string | null,
  isDark = false
): string {
  if (!activeGroupKey || !parsed.rawTex) return parsed.rawTex;

  const matching = parsed.tokens
    .filter((t) => t.groupKey === activeGroupKey)
    .filter((t) => t.startOffset >= 0 && t.endOffset <= parsed.rawTex.length && t.endOffset > t.startOffset)
    .sort((a, b) => b.startOffset - a.startOffset);

  if (matching.length === 0) return parsed.rawTex;

  // Guard against overlapping spans
  const nonOverlapping: ParsedFormulaToken[] = [];
  let minAllowedEnd = Infinity;
  for (const tok of matching) {
    if (tok.endOffset <= minAllowedEnd) {
      nonOverlapping.push(tok);
      minAllowedEnd = tok.startOffset;
    }
  }

  const colorHex = isDark ? '#38BDF8' : '#0066D6';
  let out = parsed.rawTex;

  for (const tok of nonOverlapping) {
    const slice = out.slice(tok.startOffset, tok.endOffset);
    // Verify slice has balanced braces so highlighting can never create invalid KaTeX
    let depth = 0;
    let balanced = true;
    for (let k = 0; k < slice.length; k++) {
      if (slice[k] === '\\') {
        k++;
        continue;
      }
      if (slice[k] === '{') depth++;
      else if (slice[k] === '}') {
        depth--;
        if (depth < 0) {
          balanced = false;
          break;
        }
      }
    }
    if (!balanced || depth !== 0) continue;
    const before = out.slice(0, tok.startOffset);
    const after = out.slice(tok.endOffset);
    // Skip if slice starts immediately after bare _ or ^ without braces
    const trimmedBefore = before.trimEnd();
    if (trimmedBefore.endsWith('_') || trimmedBefore.endsWith('^')) continue;
    const wrapped =
      tok.tokenKind === 'operator' || tok.tokenKind === 'relation' || tok.tokenKind === 'function'
        ? `{\\textcolor{${colorHex}}{${slice}}}`
        : `{\\textcolor{${colorHex}}{\\underline{${slice}}}}`;
    out = `${before}${wrapped}${after}`;
  }

  return out;
}

/**
 * Maps a clicked text glyph from KaTeX DOM (e.g. "κ", "σ", "u", "ω") to the best matching
 * parsed token in the formula so clicking directly on a symbol selects that exact symbol.
 */
export function matchDomGlyphToToken(
  parsed: ParsedFormulaResult,
  clickedText: string
): ParsedFormulaToken | null {
  const clean = clickedText.trim();
  if (!clean || parsed.uniqueSymbols.length === 0) return null;

  const unit = parsed.uniqueSymbols.find(t =>
    t.tokenKind === 'unit' && t.baseSymbol.slice(5) === clean
  );
  if (unit && !parsed.uniqueSymbols.some(t => t.baseSymbol === clean)) return unit;

  // A rendered index is inline text (e.g. σ2), without TeX's underscore.
  const compact = (value: string) => value.replace(/\\(?:text|mathrm)|[{}_\s]/g, '');
  const rendered = Array.from(clean, ch => UNICODE_GREEK_TO_TEX[ch] ?? ch).join('');
  const indexed = parsed.uniqueSymbols.find(t =>
    t.subscript && compact(t.baseSymbol + t.subscript) === rendered
  );
  if (indexed) return indexed;

  const mappedGreek = UNICODE_GREEK_TO_TEX[clean];
  if (mappedGreek) {
    const exact = parsed.uniqueSymbols.find(
      (t) => t.baseSymbol === mappedGreek || t.canonicalKey === mappedGreek
    );
    if (exact) return exact;
  }

  // Exact single character or function match
  const exactSym = parsed.uniqueSymbols.find(
    (t) =>
      t.baseSymbol === clean ||
      t.baseSymbol === `\\${clean}` ||
      t.canonicalKey === clean ||
      t.tex.replace(/\\text\{([^}]*)\}/g, '$1') === clean
  );
  if (exactSym) return exactSym;

  // Subscript match fallback (e.g. clicking "st" inside u_{st} selects u_{st})
  const bySub = parsed.uniqueSymbols.find(
    (t) =>
      t.subscript &&
      t.subscript.replace(/\\text\{([^}]*)\}/g, '$1').includes(clean)
  );
  if (bySub) return bySub;

  // Acronym & chemical compound glyph fallback (e.g. clicking "P" in PI or "C"/"a"/"S" in Ca(OH)_2 / C_3S)
  if (/^[A-Za-z0-9+-]{1,6}$/.test(clean)) {
    const byCompound = parsed.uniqueSymbols.find((t) => {
      if (t.tokenKind === 'chemical') {
        const plain = t.baseSymbol.replace(/[_^{}()-]/g, '');
        return plain.includes(clean);
      }
      return t.baseSymbol.length > 1 && t.baseSymbol.includes(clean);
    });
    if (byCompound) return byCompound;
  }

  return null;
}
