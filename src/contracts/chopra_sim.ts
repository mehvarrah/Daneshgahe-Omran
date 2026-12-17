/**
 * Chopra 4th Edition Structural Dynamics simulation parameter contracts.
 * Shared between multimedia scenario catalogs and the numerical physics solver.
 */

export type ChopraScenarioId =
  | 'sdof_free_eq'
  | 'sdof_harmonic_pulse'
  | 'newmark_spectra_inelastic'
  | 'mdof_torsion_modes'
  | 'nonclassical_state_space'
  | 'ritz_newmark_mdof'
  | 'continuous_fem_tower'
  | 'elastic_inelastic_mpa'
  | 'base_isolation_3d'
  | 'frequency_domain_fft';

export interface SimParams {
  // Common SDOF / MDOF
  Tn: number;        // Fundamental natural period (s)
  zeta: number;      // Viscous damping ratio (0..0.5)
  beta: number;      // Frequency ratio omega / omega_n (0.1..3.0)
  u0: number;        // Initial displacement (cm)
  v0: number;        // Initial velocity (cm/s)
  pulseRatio: number;// td / Tn for Ch. 4 pulse loading (0.1..3.0)
  pulseType: number; // 0: Half-Sine, 1: Rectangular, 2: Triangular
  // Inelastic / Newmark (Ch. 5, 6, 7)
  Ry: number;        // Strength reduction factor (1..8)
  alpha: number;     // Post-yield stiffness ratio (0..0.25)
  pga: number;       // Peak ground acceleration (g)
  // MDOF / Torsion / Rayleigh (Ch. 9-13)
  modeIdx: number;   // Active mode 1..3 (or 0 = combined seismic)
  eccRatio: number;  // Plan eccentricity e / r (0..0.6)
  omegaRatio: number;// Torsional-to-lateral freq ratio Omega (0.5..2.0)
  tmdMassRatio: number; // Tuned Mass Damper ratio (0..0.08)
  // Nonclassical Damping (Ch. 14)
  damperStory1: number; // Extra viscous damping c1 factor (0..0.45)
  // Ritz / Numerical Stability (Ch. 15-16)
  dtRatio: number;   // dt / TN for stability test (0.05..0.55)
  ritzCount: number; // Number of Ritz vectors (1..5)
  // Continuous / FEM (Ch. 17-18)
  beamMode: number;  // Continuous beam mode 1..3
  femElements: number;// 1, 2, 4, or 8 beam finite elements
  // Frame-Wall & MPA / Pushover (Ch. 19, 20, 23)
  rho: number;       // Beam-to-column stiffness ratio rho (0..10)
  targetDrift: number;// Roof drift pushover level (%) (0.2..4.0)
  // Base Isolation & Codes (Ch. 21, 22)
  Tb: number;        // Isolation period (s) (1.2..4.0)
  zetaB: number;     // Isolator effective damping (0.05..0.30)
  codeType: number;  // 0: ASCE 7 / IBC, 1: NBCC, 2: Eurocode 8
  // Frequency Domain & FFT (App. A, C)
  zeroPadRatio: number; // Quiet zone T_quiet / Tn (0..4.0)
  harmonicMix: number;  // Multi-harmonic richness (0..1)
}

export const DEFAULT_SIM_PARAMS: SimParams = {
  Tn: 1.0,
  zeta: 0.05,
  beta: 0.85,
  u0: 5.0,
  v0: 0.0,
  pulseRatio: 0.5,
  pulseType: 0,
  Ry: 3.0,
  alpha: 0.05,
  pga: 0.35,
  modeIdx: 1,
  eccRatio: 0.25,
  omegaRatio: 1.15,
  tmdMassRatio: 0.0,
  damperStory1: 0.28,
  dtRatio: 0.18,
  ritzCount: 2,
  beamMode: 1,
  femElements: 4,
  rho: 0.25,
  targetDrift: 1.8,
  Tb: 2.5,
  zetaB: 0.15,
  codeType: 0,
  zeroPadRatio: 1.5,
  harmonicMix: 0.4,
};
