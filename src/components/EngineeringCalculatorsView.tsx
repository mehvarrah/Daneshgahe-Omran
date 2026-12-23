import React, { Suspense, createContext, lazy, memo, useCallback, useContext, useDeferredValue, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  PanelRight,
  RotateCcw,
  Search,
  Sigma,
  X,
} from 'lucide-react';
import type { LangMode } from './ChapterSandbox';
import { RichMathText } from './TextbookMath';
import { LessonEquation } from './LessonEquation';
import { LabDiagramPanel, LabModeSelect } from './LabControls';
import { MobileLabPicker } from './MobileLabPicker';
import { MobileStudyNav, useStudySection } from './MobileStudyNav';
import './mobile-labs.css';
import { UniversityFilterStrip } from './UniversityUiPrimitives';
import { UniversityGlassButton } from './university-glass';
import {
  LAB_CATEGORIES,
  filterCalculators,
  formatCalcReport,
  getLabCategory,
  parseCalcNumber,
  resetPreservingSubMode,
  sanitizeLiveDecimalInput,
  type LabCategoryId,
} from '../lib/calc_input_utils';
import { EngineeringDiagram } from './EngineeringDiagram';
const Frame2DAnalyzer = lazy(() =>
  import('./Frame2DAnalyzer').then((m) => ({ default: m.Frame2DAnalyzer }))
);
const ChopraDynamicsStudio = lazy(() =>
  import('./ChopraDynamicsStudio').then((m) => ({ default: m.ChopraDynamicsStudio }))
);
const StaticsLessonDiagram = lazy(() =>
  import('./StaticsLessonDiagram').then((m) => ({ default: m.StaticsLessonDiagram }))
);
const StructuralDiagram = lazy(() =>
  import('./StructuralDiagram').then((m) => ({ default: m.StructuralDiagram }))
);
const GeotechDiagram = lazy(() =>
  import('./GeotechDiagram').then((m) => ({ default: m.GeotechDiagram }))
);
const HighwayDiagram = lazy(() =>
  import('./HighwayDiagram').then((m) => ({ default: m.HighwayDiagram }))
);
const ConcreteDiagram = lazy(() =>
  import('./ConcreteDiagram').then((m) => ({ default: m.ConcreteDiagram }))
);
const SteelDiagram = lazy(() =>
  import('./SteelDiagram').then((m) => ({ default: m.SteelDiagram }))
);
const SeismicDiagram = lazy(() =>
  import('./SeismicDiagram').then((m) => ({ default: m.SeismicDiagram }))
);
const WaterEnvDiagram = lazy(() =>
  import('./WaterEnvDiagram').then((m) => ({ default: m.WaterEnvDiagram }))
);
const SurveyingDiagram = lazy(() =>
  import('./SurveyingDiagram').then((m) => ({ default: m.SurveyingDiagram }))
);
const ConstructionDiagram = lazy(() =>
  import('./ConstructionDiagram').then((m) => ({ default: m.ConstructionDiagram }))
);
const SpecialStructuresDiagram = lazy(() =>
  import('./SpecialStructuresDiagram').then((m) => ({ default: m.SpecialStructuresDiagram }))
);
import { calcStaticsLab, type StaticsModeId } from '../lib/mechanics/statics_calculator';
import { calcStructuralLab, type StructuralLabModeId } from '../lib/structural/structural_analysis_calculator';
import { calcGeotechLab, type GeotechModeId } from '../lib/civil_calculators/geotech_calculator';
import { calcHighwayLab, type HighwayModeId } from '../lib/civil_calculators/highway_calculator';
import { calcConcreteLab, type ConcreteModeId } from '../lib/concrete/concrete_calculator';
import { calcSteelLab, type SteelModeId } from '../lib/steel/steel_calculator';
import { calcSeismicLab, type SeismicModeId } from '../lib/chopra/seismic_calculator';
import { calcWaterEnvLab, type WaterEnvModeId } from '../lib/fluids/water_env_calculator';
import { calcSurveyingLab, type SurveyingModeId } from '../lib/civil_calculators/surveying_calculator';
import { calcConstructionLab, type ConstructionModeId } from '../lib/construction/construction_calculator';
import { calcSpecialStructuresLab, type SpecialStructuresModeId } from '../lib/civil_calculators/special_structures_calculator';
import type { DiagramType } from '../data/module_specs';
import {
  calcAxialStress,
  calcStrain,
  calcAxialDeformation,
  calcTorsionAngle,
  calcTorsionShear,
  calcSectionInertia,
  calcBendingStress,
  calcTransverseShear,
  calcBeamReactions,
  calcBeamDeflection,
  calcStressTransformation,
  calcPressureVessel,
  calcCombinedLoading,
  calcFactorOfSafety,
  calcColumnBuckling,
  CalcOutput,
  InertiaShapeType,
  BeamReactionType,
  DeflectionCaseId,
  VesselType,
} from '../lib/mechanics/mechanics_calculators';

import { CALCULATORS, type CalcMeta, type CalculatorId } from '../data/calculators_catalog';
export { CALCULATORS, type CalcMeta, type CalculatorId };

interface CalcFieldContextValue {
  inputs: Record<string, number | string>;
  uiLang: 'fa' | 'en';
  setVal: (key: string, val: number | string) => void;
}

const CalcFieldContext = createContext<CalcFieldContextValue | null>(null);

const NumberField: React.FC<{ k: string; fa: string; en: string; unit: string; step?: number }> = React.memo(
  ({ k, fa, en, unit, step }) => {
    const ctx = useContext(CalcFieldContext);
    if (!ctx) return null;
    const { inputs, uiLang, setVal } = ctx;
    const rawVal = inputs[k];
    const displayVal =
      rawVal === undefined || (typeof rawVal === 'number' && Number.isNaN(rawVal)) ? '' : String(rawVal);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      const cur = parseCalcNumber(rawVal);
      if (!Number.isFinite(cur)) return;
      e.preventDefault();
      const delta = step ?? 1;
      const next = e.key === 'ArrowUp' ? cur + delta : cur - delta;
      // Avoid floating-point artifacts like 0.30000000000000004
      const rounded = Number(next.toPrecision(10));
      setVal(k, String(rounded));
    };

    return (
      <label className="lab-number block space-y-1.5">
        <div className="flex items-center justify-between text-xs gap-2">
          <span className="font-semibold text-[#173B59] dark:text-[#E6EDF3]">
            {uiLang === 'fa' ? fa : en}
          </span>
          {unit && (
            <span dir="ltr" className="font-mono-tabular text-[11px] text-[#647783] dark:text-[#94A8B6] shrink-0">
              {unit}
            </span>
          )}
        </div>
        <input
          type="text"
          inputMode="decimal"
          aria-invalid={!Number.isFinite(parseCalcNumber(rawVal))}
          autoComplete="off"
          spellCheck={false}
          value={displayVal}
          onKeyDown={handleKeyDown}
          onChange={(e) => {
            setVal(k, sanitizeLiveDecimalInput(e.target.value));
          }}
          dir="ltr"
          className="uni-input font-mono-tabular"
        />
      </label>
    );
  }
);
NumberField.displayName = 'NumberField';

interface EngineeringCalculatorsViewProps {
  langMode: LangMode;
  initialCalcId?: CalculatorId;
  initialBenchSeed?: import('../lib/engineering_bench').BenchSeed;
  initialFrameProjectId?: string | null;
  initialStaticsMode?: StaticsModeId;
  initialStructuralMode?: StructuralLabModeId;
  initialGeotechMode?: GeotechModeId;
  initialHighwayMode?: HighwayModeId;
  initialConcreteMode?: ConcreteModeId;
  initialSteelMode?: SteelModeId;
  initialSeismicMode?: SeismicModeId;
  initialWaterMode?: WaterEnvModeId;
  initialSurveyingMode?: SurveyingModeId;
  initialConstructionMode?: ConstructionModeId;
  initialSpecialMode?: SpecialStructuresModeId;
}

export const EngineeringCalculatorsView: React.FC<EngineeringCalculatorsViewProps> = memo(({
  langMode,
  initialCalcId = 'axial_stress',
  initialBenchSeed,
  initialFrameProjectId,
  initialStaticsMode,
  initialStructuralMode,
  initialGeotechMode,
  initialHighwayMode,
  initialConcreteMode,
  initialSteelMode,
  initialSeismicMode,
  initialWaterMode,
  initialSurveyingMode,
  initialConstructionMode,
  initialSpecialMode,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const [activeId, setActiveId] = useState<CalculatorId>(initialCalcId);
  const [labCategory, setLabCategory] = useState<LabCategoryId>('all');
  const [labSearch, setLabSearch] = useState<string>('');
  const [copiedReport, setCopiedReport] = useState<boolean>(false);
  const [showCalcRail, setShowCalcRail] = useState<boolean>(() => {
    if (initialCalcId === 'frame_2d' || initialCalcId === 'chopra_dynamics') return false;
    if (typeof window !== 'undefined') return window.innerWidth >= 1024;
    return true;
  });
  const activeMeta = useMemo(() => CALCULATORS.find((c) => c.id === activeId) || CALCULATORS[0], [activeId]);
  const [inputs, setInputs] = useState<Record<string, number | string>>(() => {
    const base = { ...(CALCULATORS.find((c) => c.id === initialCalcId) || CALCULATORS[0]).defaults };
    if (initialCalcId === 'statics_lab' && initialStaticsMode) {
      base.staticsMode = initialStaticsMode;
    }
    if (initialCalcId === 'structural_lab' && initialStructuralMode) {
      base.structuralMode = initialStructuralMode;
    }
    if (initialCalcId === 'geotech_lab' && initialGeotechMode) {
      base.geotechMode = initialGeotechMode;
    }
    if (initialCalcId === 'highway_lab' && initialHighwayMode) {
      base.highwayMode = initialHighwayMode;
    }
    if (initialCalcId === 'concrete_lab' && initialConcreteMode) {
      base.concreteMode = initialConcreteMode;
    }
    if (initialCalcId === 'steel_lab' && initialSteelMode) {
      base.steelMode = initialSteelMode;
    }
    if (initialCalcId === 'seismic_lab' && initialSeismicMode) {
      base.seismicMode = initialSeismicMode;
    }
    if (initialCalcId === 'water_env_lab' && initialWaterMode) {
      base.waterMode = initialWaterMode;
    }
    if (initialCalcId === 'surveying_lab' && initialSurveyingMode) {
      base.surveyingMode = initialSurveyingMode;
    }
    if (initialCalcId === 'construction_lab' && initialConstructionMode) {
      base.constructionMode = initialConstructionMode;
    }
    if (initialCalcId === 'special_structures_lab' && initialSpecialMode) {
      base.specialMode = initialSpecialMode;
    }
    return { ...base, ...initialBenchSeed?.inputs };
  });

  const handleSelectCalc = useCallback((id: CalculatorId) => {
    if (id === activeId) return;
    const meta = CALCULATORS.find((c) => c.id === id) || CALCULATORS[0];
    setActiveId(id);
    setInputs({ ...meta.defaults });
    setCopiedReport(false);
    if (id === 'frame_2d' || id === 'chopra_dynamics') {
      setShowCalcRail(false);
    }
  }, [activeId]);

  const handleReset = () => {
    setInputs((prev) => resetPreservingSubMode(prev, activeMeta.defaults));
  };

  // Strict validation: cleared or incomplete inputs propagate NaN to engines rather than silently using 0!
  const num = (key: string): number => parseCalcNumber(inputs[key]);
  const safeDiagramNum = (key: string, fallback = 0): number => {
    const v = num(key);
    return Number.isFinite(v) ? v : fallback;
  };
  const str = (key: string): string => String(inputs[key] ?? '');
  const setVal = useCallback((key: string, val: number | string) => {
    setInputs((prev) => ({ ...prev, [key]: val }));
  }, []);

  const fieldCtx = useMemo(() => ({ inputs, uiLang, setVal }), [inputs, uiLang, setVal]);

  const deferredLabSearch = useDeferredValue(labSearch);

  const filteredCalcs = useMemo(
    () => filterCalculators(CALCULATORS, labCategory, deferredLabSearch),
    [labCategory, deferredLabSearch]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<LabCategoryId, number> = {
      all: CALCULATORS.length,
      mechanics: 0,
      structures: 0,
      geo_infra: 0,
      mgmt_special: 0,
    };
    for (const c of CALCULATORS) {
      counts[getLabCategory(c.id)] += 1;
    }
    return counts;
  }, []);

  const output: CalcOutput = useMemo(() => {
    switch (activeId) {
      case 'axial_stress':
        return calcAxialStress(num('P_kN'), num('A_mm2'), num('dHole_mm'), num('t_mm'));
      case 'strain':
        return calcStrain(num('deltaL_mm'), num('L0_mm'), num('nu'), num('deltaS_mm'), num('h_mm'));
      case 'axial_deform':
        return calcAxialDeformation(
          num('N1_kN'), num('L1_m'), num('A1_mm2'),
          num('N2_kN'), num('L2_m'), num('A2_mm2'),
          num('E_GPa'), num('alpha_1e6'), num('dT_C'),
          {
            mode: (str('mode_axial') as 'free' | 'restrained') || 'free',
            E2_GPa: num('E2_GPa'),
            alpha2_1e6: num('alpha2_1e6'),
            dT2_C: num('dT2_C'),
          }
        );
      case 'torsion_angle':
        return calcTorsionAngle(num('T_Nm'), num('L_m'), num('dOut_mm'), num('dIn_mm'), num('G_GPa'));
      case 'torsion_shear':
        return calcTorsionShear((str('mode') as 'torque' | 'power') || 'torque', num('T_Nm'), num('power_kW'), num('rpm'), num('dOut_mm'), num('dIn_mm'), num('rho_mm'));
      case 'section_inertia':
        return calcSectionInertia((str('shape') as InertiaShapeType) || 'tee', num('b_mm'), num('h_mm'), num('t1_mm'), num('t2_mm'));
      case 'bending_stress':
        return calcBendingStress(num('M_kNm'), num('I_1e6mm4'), num('c_mm'), num('y_mm'));
      case 'transverse_shear':
        return calcTransverseShear(
          num('V_kN'),
          num('Q_1e3mm3'),
          num('I_1e6mm4'),
          num('t_mm'),
          {
            mode: (str('shearGeom') as 'manual' | 'rect' | 'circle') || 'manual',
            b_mm: num('b_mm'),
            h_mm: num('h_mm'),
            d_mm: num('d_mm'),
            y_mm: num('y_mm'),
          }
        );
      case 'beam_reactions':
        return calcBeamReactions((str('beamType') as BeamReactionType) || 'ss_point_udl', num('L_m'), num('a_m'), num('P_kN'), num('w_kNm'));
      case 'beam_deflection':
        return calcBeamDeflection((str('caseId') as DeflectionCaseId) || 'ss_udl', num('loadVal'), num('L_m'), num('E_GPa'), num('I_1e6mm4'));
      case 'stress_transform':
        return calcStressTransformation(num('sx_MPa'), num('sy_MPa'), num('txy_MPa'), num('theta_deg'));
      case 'pressure_vessel':
        return calcPressureVessel((str('vesselType') as VesselType) || 'cylinder', num('p_MPa'), num('rIn_mm'), num('t_mm'), num('weldBeta_deg'));
      case 'combined_load':
        return calcCombinedLoading(num('N_kN'), num('M_kNm'), num('T_Nm'), num('V_kN'), num('d_mm'));
      case 'factor_safety':
        return calcFactorOfSafety(num('P_kN'), num('sigmaFail_MPa'), num('targetFS'), num('actualArea_mm2'));
      case 'column_buckling':
        return calcColumnBuckling(num('E_GPa'), num('Imin_1e6mm4'), num('A_mm2'), num('L_m'), num('K'), num('sigmaY_MPa'));
      case 'frame_2d':
      case 'chopra_dynamics':
        return { ok: true, results: [], steps: [], warningsFa: [], warningsEn: [] };
      case 'statics_lab':
        return calcStaticsLab((str('staticsMode') as StaticsModeId) || 'resultant', {
          F1_kN: num('F1_kN'),
          theta1_deg: num('theta1_deg'),
          F2_kN: num('F2_kN'),
          theta2_deg: num('theta2_deg'),
          F3_kN: num('F3_kN'),
          theta3_deg: num('theta3_deg'),
          Fx_kN: num('Fx_kN'),
          Fy_kN: num('Fy_kN'),
          x_m: num('x_m'),
          y_m: num('y_m'),
          Fc_kN: num('Fc_kN'),
          dCouple_m: num('dCouple_m'),
          L_m: num('L_m'),
          a_m: num('a_m'),
          P_kN: num('P_kN'),
          alpha_deg: num('alpha_deg'),
          w_kNm: num('w_kNm'),
          mass_kg: num('mass_kg'),
          theta_slope_deg: num('theta_slope_deg'),
          mu_s: num('mu_s'),
          mu_k: num('mu_k'),
          P_pull_kN: num('P_pull_kN'),
          rx_m: num('rx_m'),
          ry_m: num('ry_m'),
          rz_m: num('rz_m'),
          Fx3_kN: num('Fx3_kN'),
          Fy3_kN: num('Fy3_kN'),
          Fz3_kN: num('Fz3_kN'),
          ax_u: num('ax_u'),
          ay_u: num('ay_u'),
          az_u: num('az_u'),
          webW_mm: num('webW_mm'),
          webH_mm: num('webH_mm'),
          flangeW_mm: num('flangeW_mm'),
          flangeT_mm: num('flangeT_mm'),
          trussM: num('trussM'),
          trussR: num('trussR'),
          trussJ: num('trussJ'),
          T1_kN: num('T1_kN'),
          muBelt: num('muBelt'),
          beta_deg: num('beta_deg'),
          W_vw_kN: num('W_vw_kN'),
          L_vw_m: num('L_vw_m'),
          theta_vw_deg: num('theta_vw_deg'),
          k_rot_kNm: num('k_rot_kNm'),
        });
      case 'structural_lab': {
        const sMode = (str('structuralMode') as StructuralLabModeId) || 'slope_deflection';
        return calcStructuralLab(sMode, {
          L1_m: num('L1_m'),
          L2_m: num('L2_m'),
          EI1_MNm2: sMode === 'moment_dist' ? num('I1_rel') : num('EI1_MNm2'),
          EI2_MNm2: sMode === 'moment_dist' ? num('I2_rel') : num('EI2_MNm2'),
          w1_kNm: num('w1_kNm'),
          P2_kN: num('P2_kN'),
          deltaB_mm: num('deltaB_mm'),
          supportC: str('supportC') || 'fixed',
          L_m: num('L_m'),
          x0_m: num('x0_m'),
          P_live_kN: num('P_live_kN'),
          w_live_kNm: num('w_live_kNm'),
        });
      }
      case 'geotech_lab': {
        const gMode = (str('geotechMode') as GeotechModeId) || 'phase_uscs';
        return calcGeotechLab(gMode, {
          Gs: num('Gs'),
          e: num('e'),
          w_pct: num('w_pct'),
          LL: num('LL'),
          PL: num('PL'),
          H1_m: num('H1_m'),
          gamma1_kNm3: num('gamma1_kNm3'),
          H2_m: num('H2_m'),
          gammaSat_kNm3: num('gammaSat_kNm3'),
          q_kPa: num('q_kPa'),
          H_clay_m: num('H_clay_m'),
          drainage: str('drainage') || 'double',
          e0: num('e0'),
          Cc: num('Cc'),
          Cs: num('Cs'),
          sigma0_kPa: num('sigma0_kPa'),
          sigmaP_kPa: num('sigmaP_kPa'),
          deltaSigma_kPa: num('deltaSigma_kPa'),
          Cv_m2yr: num('Cv_m2yr'),
          t_yr: num('t_yr'),
          H_wall_m: num('H_wall_m'),
          phi_deg: num('phi_deg'),
          c_kPa: num('c_kPa'),
          gamma_kNm3: num('gamma_kNm3'),
          GWT_depth_m: num('GWT_depth_m'),
          shape: str('shape') || 'square',
          B_m: num('B_m'),
          Df_m: num('Df_m'),
          FS: num('FS'),
        });
      }
      case 'highway_lab': {
        const hMode = (str('highwayMode') as HighwayModeId) || 'horizontal_curve';
        return calcHighwayLab(hMode, {
          V_kmh: num('V_kmh'),
          e_pct: num('e_pct'),
          fs: num('fs'),
          R_m: num('R_m'),
          Delta_deg: num('Delta_deg'),
          laneW_m: num('laneW_m'),
          jerk_mps3: num('jerk_mps3'),
          t_react_s: num('t_react_s'),
          decel_mps2: num('decel_mps2'),
          G_grade_pct: num('G_grade_pct'),
          g1_pct: num('g1_pct'),
          g2_pct: num('g2_pct'),
          W18_M: num('W18_M'),
          ZR: num('ZR'),
          S0: num('S0'),
          deltaPSI: num('deltaPSI'),
          MR_MPa: num('MR_MPa'),
          a1: num('a1'),
          D1_cm: num('D1_cm'),
          a2: num('a2'),
          D2_cm: num('D2_cm'),
          m2: num('m2'),
          a3: num('a3'),
          D3_cm: num('D3_cm'),
          m3: num('m3'),
          P_axle_kN: num('P_axle_kN'),
          h_rigid_cm: num('h_rigid_cm'),
          k_sub_MPam: num('k_sub_MPam'),
          E_c_GPa: num('E_c_GPa'),
          uf_kmh: num('uf_kmh'),
          kj_vpkpl: num('kj_vpkpl'),
          k_vpkpl: num('k_vpkpl'),
          PHF: num('PHF'),
          lanes: num('lanes'),
          V_hr: num('V_hr'),
          HV_pct: num('HV_pct'),
          C_cycle_s: num('C_cycle_s'),
          g_eff_s: num('g_eff_s'),
          sat_flow: num('sat_flow'),
          Ac1_m2: num('Ac1_m2'),
          Ac2_m2: num('Ac2_m2'),
          Af1_m2: num('Af1_m2'),
          Af2_m2: num('Af2_m2'),
          L_st_m: num('L_st_m'),
          f_shrink: num('f_shrink'),
          C_runoff: num('C_runoff'),
          I_mmhr: num('I_mmhr'),
          A_ha: num('A_ha'),
          mat_Gmb: num('mat_Gmb'),
          mat_Gmm: num('mat_Gmm'),
          mat_Gsb: num('mat_Gsb'),
          mat_Gb: num('mat_Gb'),
          mat_Pb_pct: num('mat_Pb_pct'),
          mat_pen_dmm: num('mat_pen_dmm'),
          mat_TRB_C: num('mat_TRB_C'),
          mat_p25_MPa: num('mat_p25_MPa'),
          mat_LA_pct: num('mat_LA_pct'),
          plan_Pi: num('plan_Pi'),
          plan_A1: num('plan_A1'),
          plan_A2: num('plan_A2'),
          plan_t1_min: num('plan_t1_min'),
          plan_t2_min: num('plan_t2_min'),
          plan_gamma: num('plan_gamma'),
          plan_U_car: num('plan_U_car'),
          plan_U_transit: num('plan_U_transit'),
          plan_Q_od: num('plan_Q_od'),
          plan_r1_t0: num('plan_r1_t0'),
          plan_r1_cap: num('plan_r1_cap'),
          plan_r2_t0: num('plan_r2_t0'),
          plan_r2_cap: num('plan_r2_cap'),
          saf_L_km: num('saf_L_km'),
          saf_AADT: num('saf_AADT'),
          saf_years: num('saf_years'),
          saf_obs_crashes: num('saf_obs_crashes'),
          saf_fatal_crashes: num('saf_fatal_crashes'),
          saf_spf_per_yr: num('saf_spf_per_yr'),
          saf_k_disp: num('saf_k_disp'),
          saf_cmf_counter: num('saf_cmf_counter'),
          saf_v_kmh: num('saf_v_kmh'),
          saf_lane_w: num('saf_lane_w'),
          drn_A_ha: num('drn_A_ha'),
          drn_C_rational: num('drn_C_rational'),
          drn_I_mmhr: num('drn_I_mmhr'),
          drn_L_basin_m: num('drn_L_basin_m'),
          drn_S_basin_pct: num('drn_S_basin_pct'),
          drn_CN: num('drn_CN'),
          drn_P24_mm: num('drn_P24_mm'),
          drn_ditch_b_m: num('drn_ditch_b_m'),
          drn_ditch_y_m: num('drn_ditch_y_m'),
          drn_S0_pct: num('drn_S0_pct'),
          drn_n_ditch: num('drn_n_ditch'),
          drn_culv_D_m: num('drn_culv_D_m'),
          con_Ac1_m2: num('con_Ac1_m2'),
          con_Ac2_m2: num('con_Ac2_m2'),
          con_Af1_m2: num('con_Af1_m2'),
          con_Af2_m2: num('con_Af2_m2'),
          con_L_st_m: num('con_L_st_m'),
          con_swell_pct: num('con_swell_pct'),
          con_shrink_pct: num('con_shrink_pct'),
          con_haul_dist_m: num('con_haul_dist_m'),
          con_free_haul_m: num('con_free_haul_m'),
          con_truck_cap_m3: num('con_truck_cap_m3'),
          con_cycle_min: num('con_cycle_min'),
          con_exc_m3hr: num('con_exc_m3hr'),
          con_pci_now: num('con_pci_now'),
          con_lcca_cap_k: num('con_lcca_cap_k'),
          con_lcca_rate_pct: num('con_lcca_rate_pct'),
          con_lcca_life_yr: num('con_lcca_life_yr'),
          trn_demand_pphpd: num('trn_demand_pphpd'),
          trn_veh_cap: num('trn_veh_cap'),
          trn_load_factor: num('trn_load_factor'),
          trn_cycle_min: num('trn_cycle_min'),
          trn_berths: num('trn_berths'),
          trn_dwell_s: num('trn_dwell_s'),
          trn_gC_ratio: num('trn_gC_ratio'),
          trn_rail_v_kmh: num('trn_rail_v_kmh'),
          trn_rail_r_m: num('trn_rail_r_m'),
          trn_gauge_mm: num('trn_gauge_mm'),
          trn_rail_cant_mm: num('trn_rail_cant_mm'),
          trn_v2x_pen_pct: num('trn_v2x_pen_pct'),
          trn_base_cap_vphpl: num('trn_base_cap_vphpl'),
          eco_capex_m: num('eco_capex_m'),
          eco_om_m_yr: num('eco_om_m_yr'),
          eco_aadt: num('eco_aadt'),
          eco_tt_save_min: num('eco_tt_save_min'),
          eco_vott_hr: num('eco_vott_hr'),
          eco_crash_red_yr: num('eco_crash_red_yr'),
          eco_crash_cost_k: num('eco_crash_cost_k'),
          eco_rate_pct: num('eco_rate_pct'),
          eco_life_yr: num('eco_life_yr'),
          eco_noise_src_db: num('eco_noise_src_db'),
          eco_dist_m: num('eco_dist_m'),
          eco_barrier_atten_db: num('eco_barrier_atten_db'),
          eco_rap_pct: num('eco_rap_pct'),
          eco_flood_return_yr: num('eco_flood_return_yr'),
        });
      }
      case 'concrete_lab': {
        const cMode = (str('concreteMode') as ConcreteModeId) || 'rc_beam_flexure';
        return calcConcreteLab(cMode, {
          fc_MPa: num('fc_MPa'),
          wc_ratio: num('wc_ratio'),
          W_water_kg: num('W_water_kg'),
          W_CA_kg: num('W_CA_kg'),
          air_pct: num('air_pct'),
          Gc: num('Gc'),
          G_CA: num('G_CA'),
          G_FA: num('G_FA'),
          b_mm: num('b_mm'),
          d_mm: num('d_mm'),
          fy_MPa: num('fy_MPa'),
          As_mm2: num('As_mm2'),
          Mu_kNm: num('Mu_kNm'),
          Vu_kN: num('Vu_kN'),
          Av_mm2: num('Av_mm2'),
          h_mm: num('h_mm'),
          dPrime_mm: num('dPrime_mm'),
          Ast_mm2: num('Ast_mm2'),
          c_na_mm: num('c_na_mm'),
          db_mm: num('db_mm'),
          psi_t: num('psi_t'),
          psi_e: num('psi_e'),
          confinement: num('confinement'),
          Ig_1e6mm4: num('Ig_1e6mm4'),
          L_span_m: num('L_span_m'),
          w_ser_kNm: num('w_ser_kNm'),
          xi_time: num('xi_time'),
          rho_prime: num('rho_prime'),
          Pi_kN: num('Pi_kN'),
          ep_mm: num('ep_mm'),
          Ac_mm2: num('Ac_mm2'),
        });
      }
      case 'steel_lab': {
        const stMode = (str('steelMode') as SteelModeId) || 'tension_member';
        return calcSteelLab(stMode, {
          Fy_MPa: num('Fy_MPa'),
          Fu_MPa: num('Fu_MPa'),
          E_GPa: num('E_GPa'),
          Ag_mm2: num('Ag_mm2'),
          t_plate_mm: num('t_plate_mm'),
          n_bolts_sec: num('n_bolts_sec'),
          d_bolt_mm: num('d_bolt_mm'),
          U_lag: num('U_lag'),
          Agv_mm2: num('Agv_mm2'),
          Anv_mm2: num('Anv_mm2'),
          Ant_mm2: num('Ant_mm2'),
          Ubs: num('Ubs'),
          Tu_kN: num('Tu_kN'),
          KL_m: num('KL_m'),
          r_min_mm: num('r_min_mm'),
          bf_mm: num('bf_mm'),
          tf_mm: num('tf_mm'),
          Pu_kN: num('Pu_kN'),
          Zx_1e3mm3: num('Zx_1e3mm3'),
          Sx_1e3mm3: num('Sx_1e3mm3'),
          ry_mm: num('ry_mm'),
          J_1e3mm4: num('J_1e3mm4'),
          ho_mm: num('ho_mm'),
          rts_mm: num('rts_mm'),
          Lb_m: num('Lb_m'),
          Cb: num('Cb'),
          d_beam_mm: num('d_beam_mm'),
          tw_mm: num('tw_mm'),
          Mu_kNm: num('Mu_kNm'),
          Fnv_MPa: num('Fnv_MPa'),
          shear_planes: num('shear_planes'),
          N_bolts_tot: num('N_bolts_tot'),
          Lc_mm: num('Lc_mm'),
          Fexx_MPa: num('Fexx_MPa'),
          w_weld_mm: num('w_weld_mm'),
          L_weld_mm: num('L_weld_mm'),
          hw_mm: num('hw_mm'),
          a_stiff_mm: num('a_stiff_mm'),
          fc_MPa: num('fc_MPa'),
          As_comp_mm2: num('As_comp_mm2'),
          Ac_mm2: num('Ac_mm2'),
          Is_1e6mm4: num('Is_1e6mm4'),
          Ic_1e6mm4: num('Ic_1e6mm4'),
        });
      }
      case 'seismic_lab': {
        const seisMode = (str('seismicMode') as SeismicModeId) || 'sdof_vibration';
        return calcSeismicLab(seisMode, {
          mass_t: num('mass_t'),
          stiff_kNm: num('stiff_kNm'),
          zeta_pct: num('zeta_pct'),
          u0_mm: num('u0_mm'),
          v0_mps: num('v0_mps'),
          F0_kN: num('F0_kN'),
          omega_exc_rads: num('omega_exc_rads'),
          m1_t: num('m1_t'),
          m2_t: num('m2_t'),
          k1_kNm: num('k1_kNm'),
          k2_kNm: num('k2_kNm'),
          Sa1_g: num('Sa1_g'),
          Sa2_g: num('Sa2_g'),
          W_total_kN: num('W_total_kN'),
          H_m: num('H_m'),
          Ct_coeff: num('Ct_coeff'),
          x_exp: num('x_exp'),
          PGA_g: num('PGA_g'),
          T0_s: num('T0_s'),
          Ts_s: num('Ts_s'),
          B_max: num('B_max'),
          R_factor: num('R_factor'),
          I_imp: num('I_imp'),
          Vy_kN: num('Vy_kN'),
          Ve_el_kN: num('Ve_el_kN'),
          delta_y_mm: num('delta_y_mm'),
          delta_u_mm: num('delta_u_mm'),
          T_struct_s: num('T_struct_s'),
          B_plan_m: num('B_plan_m'),
          e_inherent_m: num('e_inherent_m'),
          V_story_kN: num('V_story_kN'),
          W_super_kN: num('W_super_kN'),
          Kd_kNm: num('Kd_kNm'),
          Qy_kN: num('Qy_kN'),
          D_design_mm: num('D_design_mm'),
          zeta_sup_pct: num('zeta_sup_pct'),
        });
      }
      case 'water_env_lab': {
        const wMode = (str('waterMode') as WaterEnvModeId) || 'pipe_hydraulics';
        return calcWaterEnvLab(wMode, {
          D_mm: num('D_mm'),
          L_m: num('L_m'),
          Q_Ls: num('Q_Ls'),
          eps_mm: num('eps_mm'),
          nu_1e6m2s: num('nu_1e6m2s'),
          C_hw: num('C_hw'),
          sumK_minor: num('sumK_minor'),
          b_m: num('b_m'),
          y_m: num('y_m'),
          z_side: num('z_side'),
          S0_slope: num('S0_slope'),
          n_manning: num('n_manning'),
          C_runoff: num('C_runoff'),
          i_mmhr: num('i_mmhr'),
          A_ha: num('A_ha'),
          L_watershed_m: num('L_watershed_m'),
          S_basin: num('S_basin'),
          y1_jump_m: num('y1_jump_m'),
          v1_jump_mps: num('v1_jump_mps'),
          Q_m3d: num('Q_m3d'),
          L_tank_m: num('L_tank_m'),
          W_tank_m: num('W_tank_m'),
          H_tank_m: num('H_tank_m'),
          P_mix_W: num('P_mix_W'),
          V_rapid_m3: num('V_rapid_m3'),
          mu_mPas: num('mu_mPas'),
          BOD5_mgL: num('BOD5_mgL'),
          k_bod_d: num('k_bod_d'),
          k_d_d: num('k_d_d'),
          k_r_d: num('k_r_d'),
          DO_sat_mgL: num('DO_sat_mgL'),
          DO0_mgL: num('DO0_mgL'),
          t_travel_d: num('t_travel_d'),
          BOD_out_mgL: num('BOD_out_mgL'),
          Q_gvf_m3s: num('Q_gvf_m3s'),
          y_ctrl_m: num('y_ctrl_m'),
          Q_in_Ls: num('Q_in_Ls'),
          D_main_mm: num('D_main_mm'),
          D_branch_mm: num('D_branch_mm'),
          L_loop_m: num('L_loop_m'),
          c_wave_mps: num('c_wave_mps'),
          t_close_s: num('t_close_s'),
        });
      }
      case 'surveying_lab': {
        const svMode = (str('surveyingMode') as SurveyingModeId) || 'diff_leveling';
        return calcSurveyingLab(svMode, {
          BM_A_m: num('BM_A_m'),
          sum_BS_m: num('sum_BS_m'),
          sum_FS_m: num('sum_FS_m'),
          true_BM_B_m: num('true_BM_B_m'),
          dist_km: num('dist_km'),
          allow_k_mm: num('allow_k_mm'),
          N_start: num('N_start'),
          E_start: num('E_start'),
          az1_deg: num('az1_deg'),
          d1_m: num('d1_m'),
          az2_deg: num('az2_deg'),
          d2_m: num('d2_m'),
          az3_deg: num('az3_deg'),
          d3_m: num('d3_m'),
          R_m: num('R_m'),
          Delta_deg: num('Delta_deg'),
          PI_stat_m: num('PI_stat_m'),
          chord_sub_m: num('chord_sub_m'),
          A1_m2: num('A1_m2'),
          A2_m2: num('A2_m2'),
          Am_m2: num('Am_m2'),
          L_seg_m: num('L_seg_m'),
          swell_pct: num('swell_pct'),
          shrink_pct: num('shrink_pct'),
          f_mm: num('f_mm'),
          H_agl_m: num('H_agl_m'),
          h_obj_m: num('h_obj_m'),
          r_img_mm: num('r_img_mm'),
          px_um: num('px_um'),
          base_km: num('base_km'),
          gnss_a_mm: num('gnss_a_mm'),
          gnss_b_ppm: num('gnss_b_ppm'),
        });
      }
      case 'construction_lab': {
        const cMode = (str('constructionMode') as ConstructionModeId) || 'cpm_pert';
        return calcConstructionLab(cMode, {
          t_opt: num('t_opt'),
          t_likely: num('t_likely'),
          t_pess: num('t_pess'),
          ES_day: num('ES_day'),
          LS_day: num('LS_day'),
          path_mean_days: num('path_mean_days'),
          path_sd_days: num('path_sd_days'),
          target_days: num('target_days'),
          BAC_k: num('BAC_k'),
          PV_k: num('PV_k'),
          EV_k: num('EV_k'),
          AC_k: num('AC_k'),
          n_cols: num('n_cols'),
          b_col_m: num('b_col_m'),
          h_col_m: num('h_col_m'),
          H_col_m: num('H_col_m'),
          L_beam_tot_m: num('L_beam_tot_m'),
          b_beam_m: num('b_beam_m'),
          d_beam_m: num('d_beam_m'),
          rebar_kg_m3: num('rebar_kg_m3'),
          waste_pct: num('waste_pct'),
          bucket_m3: num('bucket_m3'),
          fill_factor: num('fill_factor'),
          cycle_sec: num('cycle_sec'),
          eff_min_hr: num('eff_min_hr'),
          swell_pct: num('swell_pct'),
          truck_cap_m3: num('truck_cap_m3'),
          haul_round_min: num('haul_round_min'),
          hours_worked: num('hours_worked'),
          recordables: num('recordables'),
          lost_time_cases: num('lost_time_cases'),
          fc_spec_MPa: num('fc_spec_MPa'),
          mean_fc_MPa: num('mean_fc_MPa'),
          std_dev_MPa: num('std_dev_MPa'),
        });
      }
      case 'special_structures_lab': {
        const spMode = (str('specialMode') as SpecialStructuresModeId) || 'bridge_girder';
        return calcSpecialStructuresLab(spMode, {
          L_span_m: num('L_span_m'),
          S_girder_m: num('S_girder_m'),
          w_dead_kNm: num('w_dead_kNm'),
          w_lane_kNm: num('w_lane_kNm'),
          P_axle_heavy_kN: num('P_axle_heavy_kN'),
          IM_pct: num('IM_pct'),
          df_moment: num('df_moment'),
          RQD_pct: num('RQD_pct'),
          Jn: num('Jn'),
          Jr: num('Jr'),
          Ja: num('Ja'),
          Jw: num('Jw'),
          SRF: num('SRF'),
          B_span_m: num('B_span_m'),
          ESR: num('ESR'),
          t_liner_mm: num('t_liner_mm'),
          fc_liner_MPa: num('fc_liner_MPa'),
          H_bldg_m: num('H_bldg_m'),
          B_plan_m: num('B_plan_m'),
          D_plan_m: num('D_plan_m'),
          w_wind_kPa: num('w_wind_kPa'),
          EI_eff_GNm2: num('EI_eff_GNm2'),
          GA_shear_GN: num('GA_shear_GN'),
          W_gravity_MN: num('W_gravity_MN'),
          H_wave_m: num('H_wave_m'),
          T_wave_s: num('T_wave_s'),
          d_water_m: num('d_water_m'),
          D_pile_m: num('D_pile_m'),
          Cd_drag: num('Cd_drag'),
          Cm_inertia: num('Cm_inertia'),
          rho_sea_kgm3: num('rho_sea_kgm3'),
          R_dome_m: num('R_dome_m'),
          phi_edge_deg: num('phi_edge_deg'),
          t_shell_mm: num('t_shell_mm'),
          q_surf_kPa: num('q_surf_kPa'),
          E_shell_GPa: num('E_shell_GPa'),
          L_cable_m: num('L_cable_m'),
          sag_f_m: num('sag_f_m'),
          w_cable_kNm: num('w_cable_kNm'),
          A_cable_mm2: num('A_cable_mm2'),
        });
      }
    }
  }, [activeId, inputs]);

  const fa = uiLang === 'fa';
  const { active: pane, select: selectPane } = useStudySection(activeId + ':' + output.ok, 'lab-inputs');
  const primaryResult = output.results.find(r => r.highlight) ?? output.results[0];
  const Next = fa ? ChevronLeft : ChevronRight;
  const warnings = fa ? output.warningsFa : output.warningsEn;
  const error = fa ? output.errorFa : output.errorEn;
  const copyLabel = copiedReport ? (fa ? 'کپی شد' : 'Copied') : (fa ? 'کپی خلاصه' : 'Copy report');
  const handleCopyReport = async () => {
    const text = formatCalcReport(activeMeta, output, uiLang);
    let copied = false;
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch {
        // Fall through to execCommand fallback (e.g., inside restricted iframes)
      }
    }
    if (!copied && typeof document !== 'undefined') {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        ta.style.pointerEvents = 'none';
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        copied = false;
      }
    }
    if (copied) {
      setCopiedReport(true);
      window.setTimeout(() => setCopiedReport(false), 1800);
    }
  };

  return (
    <div className="space-y-3 lg:space-y-5">
      <MobileLabPicker active={activeMeta} langMode={langMode} onSelect={handleSelectCalc} />
      {/* Unified Header & Tool Switcher Bar */}
      <section className={activeId === 'frame_2d' ? 'hidden lg:block print:block px-1 space-y-2' : 'hidden lg:block print:block uni-panel p-4 sm:p-6 space-y-4'}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {activeId === 'frame_2d' ? (
            <h1 className="uni-h2">{fa ? 'تحلیل قاب و خرپای دوبعدی' : '2D Frame & Truss Analysis'}</h1>
          ) : (
          <div className="space-y-1.5 min-w-0">
            <div className="uni-kicker flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="uni-kicker-code" dir="ltr">SI LABS · {CALCULATORS.length}</span>
              <span aria-hidden="true" className="opacity-50">·</span>
              <span className="font-semibold text-[#173B59] dark:text-[#64B5FF]">
                {uiLang === 'fa' ? 'مرکز آزمایشگاه‌های محاسباتی دانشگاه عمران' : 'Civil Engineering Computational Labs'}
              </span>
            </div>
            <h1 className="uni-h1">
              {langMode === 'en'
                ? 'Civil Engineering Calculators & Interactive Labs'
                : 'آزمایشگاه‌ها و ماشین‌حساب‌های مهندسی عمران'}
            </h1>
            <p className="uni-lead">
              {uiLang === 'fa'
                ? `${CALCULATORS.length} ابزار محاسباتی استاندارد SI با رسم نمودار هم‌زمان و حل تشریحی گام‌به‌گام`
                : `${CALCULATORS.length} validated SI engineering solvers with live schematics and step-by-step derivations`}
            </p>
          </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 shrink-0 w-full lg:w-auto">
            {activeId !== 'frame_2d' && <select
              value={activeId}
              onChange={(e) => handleSelectCalc(e.target.value as CalculatorId)}
              aria-label={uiLang === 'fa' ? 'انتخاب ماشین‌حساب' : 'Select Calculator'}
              className="uni-select sm:w-auto sm:max-w-[310px] font-semibold cursor-pointer"
            >
              {LAB_CATEGORIES.filter((cat) => cat.id !== 'all').map((cat) => (
                <optgroup key={cat.id} label={uiLang === 'fa' ? cat.fa : cat.en}>
                  {CALCULATORS.filter((c) => getLabCategory(c.id) === cat.id).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.num}. {langMode === 'en' ? c.en : c.fa} ({c.chapterRef})
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>}

            <UniversityGlassButton
              size="md"
              material={showCalcRail ? 'tinted' : 'clear'}
              tint={showCalcRail ? undefined : 0.35}
              onClick={() => setShowCalcRail((v) => !v)}
              className={showCalcRail ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#0A84FF] dark:hover:bg-[#3291FF] dark:text-white font-bold' : ''}
            >
              <PanelRight className={`w-4 h-4 ${showCalcRail ? 'text-current' : 'text-[#647783] dark:text-[#94A8B6]'}`} />
              <span>
                {uiLang === 'fa'
                  ? showCalcRail
                    ? 'بستن فهرست'
                    : `فهرست ${CALCULATORS.length} ابزار`
                  : showCalcRail
                  ? 'Hide List'
                  : `All ${CALCULATORS.length} Tools`}
              </span>
            </UniversityGlassButton>
          </div>
        </div>

        {/* Discipline Filter Strip */}
        {(activeId !== 'frame_2d' || showCalcRail) && <UniversityFilterStrip
          activeId={labCategory}
          onChange={(id) => {
            setLabCategory(id as LabCategoryId);
            if (!showCalcRail) setShowCalcRail(true);
          }}
          ariaLabel={uiLang === 'fa' ? 'فیلتر گروه آزمایشگاه‌ها' : 'Filter lab discipline'}
          options={LAB_CATEGORIES.map((cat) => ({
            id: cat.id,
            label: (
              <span className="inline-flex items-center gap-1.5">
                <span>{uiLang === 'fa' ? cat.fa : cat.en}</span>
                <span className="font-mono-tabular text-[11px] opacity-75">
                  ({categoryCounts[cat.id]})
                </span>
              </span>
            ),
          }))}
        />}
      </section>

      {/* Main Split: Collapsible Compact Selector Rail + Full-Breathing Stage */}
      <div className={showCalcRail ? 'grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)] gap-5 items-start' : 'space-y-4'}>
        {showCalcRail && (
          <aside className="hidden lg:block uni-panel p-3 space-y-2.5 lg:sticky lg:top-20">
            <div className="relative">
              <Search className="w-4 h-4 text-[#647783] dark:text-[#94A8B6] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="text"
                value={labSearch}
                onChange={(e) => setLabSearch(e.target.value)}
                placeholder={uiLang === 'fa' ? 'جستجوی سریع ابزار (مور، بتن، قاب...)' : 'Filter labs (Mohr, RC, Frame...)'}
                aria-label={uiLang === 'fa' ? 'جستجو در فهرست آزمایشگاه‌ها' : 'Search labs list'}
                className="uni-input !ps-9 !pe-8 !rounded-full sm:text-xs"
              />
              {labSearch && (
                <button
 type="button"
 onClick={() => setLabSearch('')}
 aria-label={uiLang === 'fa' ? 'پاک کردن جستجو' : 'Clear search'}
 className="absolute top-1/2 -translate-y-1/2 end-2 p-1 rounded-lg text-[#647783] hover:text-[#173B59] dark:hover:text-white cursor-pointer"
 >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="space-y-1 max-h-[55vh] lg:max-h-[68vh] overflow-y-auto sidebar-scroll">
              {filteredCalcs.length === 0 ? (
                <div className="py-8 px-3 text-center text-xs text-[#647783] dark:text-[#94A8B6] space-y-2">
                  <p>{uiLang === 'fa' ? 'ابزاری با این عبارت یافت نشد.' : 'No matching calculators found.'}</p>
                  <UniversityGlassButton
 size="sm"
 material="clear"
 tint={0.35}
 onClick={() => {
 setLabSearch('');
 setLabCategory('all');
 }}
 className="mx-auto"
 >
                    {uiLang === 'fa' ? 'نمایش همهٔ ابزارها' : 'Show all tools'}
                  </UniversityGlassButton>
                </div>
              ) : (
                filteredCalcs.map((c) => {
                  const active = c.id === activeId;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        handleSelectCalc(c.id);
                        if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                          setShowCalcRail(false);
                        }
                      }}
                      className={`ios-tab-press w-full min-h-[42px] text-start px-3 py-2 rounded-xl text-[13px] flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#173B59] text-white font-semibold dark:bg-[#1F4E75] border border-[#007AFF]/45 shadow-xs'
                          : 'text-[#1A242D] dark:text-[#CBD6DF] hover:bg-[#173B59]/[0.06] dark:hover:bg-white/[0.06]'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span className={`font-mono-tabular text-xs shrink-0 ${active ? 'text-[#7CC4FF]' : 'text-[#173B59] dark:text-[#64B5FF] font-bold'}`}>
                          {c.num}.
                        </span>
                        <span className="truncate">
                          {langMode === 'en' ? c.en : c.fa}
                        </span>
                      </span>
                      <span className={`text-[11px] font-mono-tabular shrink-0 ${active ? 'text-white/80' : 'text-[#647783] dark:text-[#94A8B6]'}`}>
                        {c.chapterRef}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </aside>
        )}

        {/* Active Calculator Stage */}
        <div className="min-w-0 space-y-5">
          {activeId === 'frame_2d' ? (
            <Suspense
              fallback={
                <div className="uni-panel p-10 text-center space-y-3">
                  <div className="w-8 h-8 mx-auto rounded-full border-2 border-[#173B59]/25 border-t-[#007AFF] animate-spin" />
                  <p className="text-sm text-[#4A6170] dark:text-[#B9C8D3]">
                    {uiLang === 'fa' ? 'در حال بارگذاری تحلیلگر قاب دوبعدی (FEM)...' : 'Loading 2D Frame FEM Analyzer...'}
                  </p>
                </div>
              }
            >
              <Frame2DAnalyzer
                langMode={langMode}
                initialModel={initialBenchSeed?.frame}
                initialCloudProjectId={initialFrameProjectId}
              />
            </Suspense>
          ) : activeId === 'chopra_dynamics' ? (
            <Suspense
              fallback={
                <div className="uni-panel p-10 text-center space-y-3">
                  <div className="w-8 h-8 mx-auto rounded-full border-2 border-[#173B59]/25 border-t-[#007AFF] animate-spin" />
                  <p className="text-sm text-[#4A6170] dark:text-[#B9C8D3]">
                    {uiLang === 'fa' ? 'در حال بارگذاری استودیو دینامیک چوپرا...' : 'Loading Chopra Dynamics Studio...'}
                  </p>
                </div>
              }
            >
              <ChopraDynamicsStudio langMode={langMode} />
            </Suspense>
          ) : (
          <div className="lab-workspace uni-panel p-3 sm:p-6 space-y-3 lg:space-y-6">
            <div className="hidden lg:flex print:flex flex-wrap items-start justify-between gap-3 border-b uni-divider pb-4">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-[#007AFF] shrink-0" />
                  <h2 className="uni-h2">
                    <span className="font-mono-tabular text-[#007AFF] me-1.5" dir="ltr">{activeMeta.num}.</span>
                    {langMode === 'bi' ? `${activeMeta.fa} · ${activeMeta.en}` : langMode === 'fa' ? activeMeta.fa : activeMeta.en}
                  </h2>
                </div>
                <p className="uni-muted">
                  {uiLang === 'fa' ? 'تحلیل آموزشی و مهندسی با واحدهای استاندارد SI · پشتیبانی از اعداد فارسی و کلیدهای ↑↓' : 'Educational engineering analysis in SI units · Supports ↑↓ keyboard stepping'}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <UniversityGlassButton
 size="sm"
 material="clear"
 tint={0.35}
 onClick={handleCopyReport}
 >
                  {copiedReport ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-[#173B59] dark:text-[#173B59] dark:text-[#64B5FF]" />
                  )}
                  <span>{copyLabel}</span>
                </UniversityGlassButton>
                <UniversityGlassButton
 size="sm"
 material="clear"
 tint={0.35}
 onClick={handleReset}
 >
                  <RotateCcw className="w-3.5 h-3.5 text-[#173B59] dark:text-[#64B5FF]" />
                  <span>{uiLang === 'fa' ? 'بازنشانی' : 'Reset'}</span>
                </UniversityGlassButton>
              </div>
            </div>

            <MobileStudyNav label={fa ? 'بخش‌های آزمایشگاه' : 'Lab sections'} active={pane} select={selectPane}
              items={[
                { id: 'lab-inputs', label: fa ? 'ورودی‌ها' : 'Inputs' },
                { id: 'lab-results', label: fa ? 'نتایج' : 'Results', disabled: !output.ok },
                { id: 'lab-diagram', label: fa ? 'شکل' : 'Diagram', disabled: !output.ok },
                { id: 'lab-steps', label: fa ? 'مراحل حل' : 'Steps', disabled: !output.ok || !output.steps.length },
              ]} />

            <div id="lab-inputs" className="lab-pane space-y-3" data-inactive={pane !== 'lab-inputs'} tabIndex={-1}>
            <div className="lg:hidden print:hidden" aria-live="polite" aria-atomic="true">
              {!output.ok ? (
                <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/60 p-3 flex items-start gap-2 text-sm leading-6 text-rose-800 dark:text-rose-200">
                  <AlertTriangle size={18} aria-hidden="true" className="shrink-0 mt-0.5" />
                  {error}
                </div>
              ) : primaryResult && (
                <button type="button" onClick={() => selectPane('lab-results')} aria-controls="lab-results"
                  className="w-full flex items-center gap-2 rounded-2xl px-3 py-2 text-start bg-[#e6f2ff] dark:bg-[#123555] text-[#114878] dark:text-[#d4ebff] cursor-pointer">
                  <span className="flex-1 min-w-0 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                    <span className="text-sm font-semibold">
                      <RichMathText text={fa ? primaryResult.labelFa : primaryResult.labelEn} disableInteractive />
                    </span>
                    <bdi dir="ltr" className="font-mono-tabular text-lg font-bold">
                      {Number.isFinite(primaryResult.value) ? primaryResult.value.toFixed(primaryResult.decimals ?? 2) : '—'} {primaryResult.unit}
                    </bdi>
                    {!!warnings.length && <span className="w-full flex items-center gap-1.5 text-sm font-medium">
                      <AlertTriangle size={15} aria-hidden="true" />{fa ? 'نکات مهم در نتایج' : 'See notes in results'}
                    </span>}
                  </span>
                  <Next size={20} aria-hidden="true" className="shrink-0" />
                </button>
              )}
            </div>
            {/* Dynamic Inputs per Calculator */}
            <CalcFieldContext.Provider value={fieldCtx}>
            <div className="lab-fields grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 lg:gap-4">
              {activeId === 'axial_stress' && (
                <>
                  <NumberField k="P_kN" fa="نیروی محوری P" en="Axial Load P" unit="kN" />
                  <NumberField k="A_mm2" fa="مساحت مقطع ناخالص A" en="Gross Area A" unit="mm²" />
                  <NumberField k="dHole_mm" fa="قطر سوراخ پین d (۰=بدون سوراخ)" en="Pin Hole Dia d" unit="mm" />
                  <NumberField k="t_mm" fa="ضخامت ورق t" en="Plate Thickness t" unit="mm" />
                </>
              )}

              {activeId === 'strain' && (
                <>
                  <NumberField k="deltaL_mm" fa="تغییرطول ΔL" en="Elongation ΔL" unit="mm" step={0.1} />
                  <NumberField k="L0_mm" fa="طول اولیه L₀" en="Initial Length L₀" unit="mm" />
                  <NumberField k="nu" fa="نسبت پواسون ν" en="Poisson Ratio ν" unit="" step={0.01} />
                  <NumberField k="deltaS_mm" fa="لغزش برشی δ_s" en="Shear Disp δ_s" unit="mm" step={0.05} />
                  <NumberField k="h_mm" fa="ارتفاع المان برشی h" en="Shear Height h" unit="mm" />
                </>
              )}

              {activeId === 'axial_deform' && (
                <>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3]">
                      {uiLang === 'fa' ? 'شرط مرزی عضو' : 'Boundary Mode'}
                    </span>
                    <LabModeSelect
                      value={str('mode_axial') || 'free'}
                      onChange={(e) => setVal('mode_axial', e.target.value)}
                    >
                      <option value="free">{uiLang === 'fa' ? 'یک‌سر آزاد (انبساط و تغییرطول آزاد)' : 'Free End (Unrestrained)'}</option>
                      <option value="restrained">{uiLang === 'fa' ? 'دوسرگیردار (سازگاری و نیروی واکنش R)' : 'Fixed-Fixed (Restrained Thermal/Axial)'}</option>
                    </LabModeSelect>
                  </label>
                  <NumberField k="N1_kN" fa="نیروی قطعه ۱ (N₁)" en="Force N₁" unit="kN" />
                  <NumberField k="L1_m" fa="طول قطعه ۱ (L₁)" en="Length L₁" unit="m" step={0.1} />
                  <NumberField k="A1_mm2" fa="مساحت قطعه ۱ (A₁)" en="Area A₁" unit="mm²" />
                  <NumberField k="N2_kN" fa="نیروی قطعه ۲ / مشترک (N₂)" en="Force N₂" unit="kN" />
                  <NumberField k="L2_m" fa="طول قطعه ۲ (L₂)" en="Length L₂" unit="m" step={0.1} />
                  <NumberField k="A2_mm2" fa="مساحت قطعه ۲ (A₂)" en="Area A₂" unit="mm²" />
                  <NumberField k="E_GPa" fa="مدول یانگ قطعه ۱ (E₁)" en="Modulus E₁" unit="GPa" />
                  <NumberField k="E2_GPa" fa="مدول یانگ قطعه ۲ (E₂)" en="Modulus E₂" unit="GPa" />
                  <NumberField k="alpha_1e6" fa="ضریب انبساط α₁" en="Thermal α₁" unit="10⁻⁶/°C" />
                  <NumberField k="alpha2_1e6" fa="ضریب انبساط α₂" en="Thermal α₂" unit="10⁻⁶/°C" />
                  <NumberField k="dT_C" fa="تغییر دما ΔT₁" en="Temp Change ΔT₁" unit="°C" />
                  <NumberField k="dT2_C" fa="تغییر دما ΔT₂" en="Temp Change ΔT₂" unit="°C" />
                </>
              )}

              {activeId === 'torsion_angle' && (
                <>
                  <NumberField k="T_Nm" fa="گشتاور پیچشی T" en="Torque T" unit="N·m" />
                  <NumberField k="L_m" fa="طول شفت L" en="Shaft Length L" unit="m" step={0.1} />
                  <NumberField k="dOut_mm" fa="قطر خارجی d_o" en="Outer Dia d_o" unit="mm" />
                  <NumberField k="dIn_mm" fa="قطر داخلی d_i (۰=توپر)" en="Inner Dia d_i" unit="mm" />
                  <NumberField k="G_GPa" fa="مدول برشی G" en="Shear Modulus G" unit="GPa" />
                </>
              )}

              {activeId === 'torsion_shear' && (
                <>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3]">{uiLang === 'fa' ? 'ورودی گشتاور یا توان' : 'Input Mode'}</span>
                    <LabModeSelect
                      value={str('mode')}
                      onChange={(e) => setVal('mode', e.target.value)}
                    >
                      <option value="torque">{uiLang === 'fa' ? 'گشتاور مستقیم T (N·m)' : 'Direct Torque T'}</option>
                      <option value="power">{uiLang === 'fa' ? 'توان و دور (kW + rpm)' : 'Power & Speed (kW + rpm)'}</option>
                    </LabModeSelect>
                  </label>
                  {str('mode') === 'power' ? (
                    <>
                      <NumberField k="power_kW" fa="توان انتقالی P" en="Power P" unit="kW" />
                      <NumberField k="rpm" fa="دور شفت N" en="Speed (rpm)" unit="rpm" />
                    </>
                  ) : (
                    <NumberField k="T_Nm" fa="گشتاور پیچشی T" en="Torque T" unit="N·m" />
                  )}
                  <NumberField k="dOut_mm" fa="قطر خارجی d_o" en="Outer Dia d_o" unit="mm" />
                  <NumberField k="dIn_mm" fa="قطر داخلی d_i" en="Inner Dia d_i" unit="mm" />
                  <NumberField k="rho_mm" fa="شعاع بررسی ρ" en="Radius ρ" unit="mm" />
                </>
              )}

              {activeId === 'section_inertia' && (
                <>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3]">{uiLang === 'fa' ? 'هندسه مقطع' : 'Cross Section'}</span>
                    <LabModeSelect
                      value={str('shape')}
                      onChange={(e) => {
                        const nextShape = e.target.value;
                        setInputs((prev) => {
                          const next: Record<string, number | string> = { ...prev, shape: nextShape };
                          const bCur = Number(prev.b_mm);
                          const hCur = Number(prev.h_mm);
                          const t1Cur = Number(prev.t1_mm);
                          if (nextShape === 'hollow_circle' && Number.isFinite(bCur) && bCur > 0 && (!Number.isFinite(hCur) || hCur >= bCur)) {
                            next.h_mm = Math.round(bCur * 0.7);
                          } else if (nextShape === 'hollow_rect' && Number.isFinite(bCur) && Number.isFinite(hCur) && Number.isFinite(t1Cur)) {
                            const maxT = Math.min(bCur, hCur) / 2;
                            if (t1Cur >= maxT && maxT > 2) {
                              next.t1_mm = Math.max(1, Math.round(maxT * 0.35));
                            }
                          }
                          return next;
                        });
                      }}
                    >
                      <option value="rect">{uiLang === 'fa' ? 'مستطیل (b × h)' : 'Rectangle'}</option>
                      <option value="hollow_rect">{uiLang === 'fa' ? 'قوطی توخالی' : 'Hollow Box'}</option>
                      <option value="circle">{uiLang === 'fa' ? 'دایره توپر (b = قطر)' : 'Solid Circle (b=d)'}</option>
                      <option value="hollow_circle">{uiLang === 'fa' ? 'لوله دایره‌ای (b=d_o, h=d_i)' : 'Hollow Pipe (b=do, h=di)'}</option>
                      <option value="triangle">{uiLang === 'fa' ? 'مثلث متساوی‌الساقین (قاعده b، ارتفاع h)' : 'Isosceles Triangle (b, h)'}</option>
                      <option value="tee">{uiLang === 'fa' ? 'مقطع سپری (T-Section)' : 'T-Section'}</option>
                      <option value="ibeam">{uiLang === 'fa' ? 'تیرآهن متقارن (I-Beam)' : 'I-Beam'}</option>
                    </LabModeSelect>
                  </label>
                  <NumberField k="b_mm" fa={str('shape').includes('circle') ? 'قطر خارجی d_o' : 'عرض b / b_f'} en="Width / Outer Dia" unit="mm" />
                  {str('shape') !== 'circle' && (
                    <NumberField k="h_mm" fa={str('shape') === 'hollow_circle' ? 'قطر داخلی d_i' : str('shape') === 'tee' || str('shape') === 'ibeam' ? 'ارتفاع جان h_w' : 'ارتفاع h'} en="Height / Inner Dia" unit="mm" />
                  )}
                  {(str('shape') === 'hollow_rect' || str('shape') === 'tee' || str('shape') === 'ibeam') && (
                    <NumberField k="t1_mm" fa={str('shape') === 'hollow_rect' ? 'ضخامت دیواره t' : 'ضخامت بال t_f'} en="Flange / Wall Thick" unit="mm" />
                  )}
                  {(str('shape') === 'tee' || str('shape') === 'ibeam') && (
                    <NumberField k="t2_mm" fa="ضخامت جان t_w" en="Web Thick t_w" unit="mm" />
                  )}
                </>
              )}

              {activeId === 'bending_stress' && (
                <>
                  <NumberField k="M_kNm" fa="لنگر خمشی M" en="Bending Moment M" unit="kN·m" />
                  <NumberField k="I_1e6mm4" fa="ممان اینرسی I" en="Moment of Inertia I" unit="×10⁶ mm⁴" />
                  <NumberField k="c_mm" fa="فاصله دورترین تار c" en="Extreme Fiber c" unit="mm" />
                  <NumberField k="y_mm" fa="تراز بررسی y (+ بالا، − پایین)" en="Fiber Position y" unit="mm" />
                </>
              )}

              {activeId === 'transverse_shear' && (
                <>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3]">{uiLang === 'fa' ? 'نحوه تعیین Q, I, t' : 'Geometry Mode'}</span>
                    <LabModeSelect
                      value={str('shearGeom') || 'manual'}
                      onChange={(e) => setVal('shearGeom', e.target.value)}
                    >
                      <option value="manual">{uiLang === 'fa' ? 'ورودی مستقیم دستی Q, I, t' : 'Manual Q, I, t Inputs'}</option>
                      <option value="rect">{uiLang === 'fa' ? 'محاسبه خودکار مقطع مستطیلی' : 'Auto Rectangular Cross Section'}</option>
                      <option value="circle">{uiLang === 'fa' ? 'محاسبه خودکار مقطع دایره‌ای توپر' : 'Auto Solid Circular Section'}</option>
                    </LabModeSelect>
                  </label>
                  <NumberField k="V_kN" fa="نیروی برشی V" en="Shear Force V" unit="kN" />
                  {(str('shearGeom') || 'manual') === 'manual' ? (
                    <>
                      <NumberField k="Q_1e3mm3" fa="گشتاور اول سطح Q" en="First Moment Q" unit="×10³ mm³" />
                      <NumberField k="I_1e6mm4" fa="ممان اینرسی کل I" en="Moment of Inertia I" unit="×10⁶ mm⁴" />
                      <NumberField k="t_mm" fa="ضخامت مقطع در برش t" en="Section Width t" unit="mm" />
                    </>
                  ) : str('shearGeom') === 'rect' ? (
                    <>
                      <NumberField k="b_mm" fa="عرض مستطیل b" en="Width b" unit="mm" />
                      <NumberField k="h_mm" fa="ارتفاع مستطیل h" en="Height h" unit="mm" />
                      <NumberField k="y_mm" fa="فاصله از محور خنثی y" en="Cut Level y" unit="mm" />
                    </>
                  ) : (
                    <>
                      <NumberField k="d_mm" fa="قطر دایره d" en="Diameter d" unit="mm" />
                      <NumberField k="y_mm" fa="فاصله از محور خنثی y" en="Cut Level y" unit="mm" />
                    </>
                  )}
                </>
              )}

              {activeId === 'beam_reactions' && (
                <>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3]">{uiLang === 'fa' ? 'نوع تیر و بارگذاری' : 'Beam Configuration'}</span>
                    <LabModeSelect
                      value={str('beamType')}
                      onChange={(e) => setVal('beamType', e.target.value)}
                    >
                      <option value="ss_point_udl">{uiLang === 'fa' ? 'دوسر ساده (بار متمرکز + گسترده)' : 'Simply Supported (P + w)'}</option>
                      <option value="cantilever_point_udl">{uiLang === 'fa' ? 'طره یک‌سرگیردار (P در a + گسترده)' : 'Cantilever (P at a + w)'}</option>
                      <option value="overhang_end_load">{uiLang === 'fa' ? 'تیر با کنسول انتهایی a (P در نوک + w)' : 'Overhanging Beam (a + P + w)'}</option>
                    </LabModeSelect>
                  </label>
                  <NumberField k="L_m" fa="طول دهانه اصلی L" en="Main Span L" unit="m" step={0.5} />
                  <NumberField k="a_m" fa={str('beamType') === 'overhang_end_load' ? 'طول کنسول آزاد a' : 'فاصله بار متمرکز a'} en="Distance a" unit="m" step={0.25} />
                  <NumberField k="P_kN" fa="بار متمرکز P" en="Point Load P" unit="kN" />
                  <NumberField k="w_kNm" fa="بار گسترده یکنواخت w" en="Uniform Load w" unit="kN/m" />
                </>
              )}

              {activeId === 'beam_deflection' && (
                <>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3]">{uiLang === 'fa' ? 'مدل تکیه‌گاهی تیر' : 'Support & Load Case'}</span>
                    <LabModeSelect
                      value={str('caseId')}
                      onChange={(e) => setVal('caseId', e.target.value)}
                    >
                      <option value="ss_udl">{uiLang === 'fa' ? 'دوسر ساده · بار گسترده w' : 'SS · UDL (5wL⁴/384EI)'}</option>
                      <option value="ss_center_P">{uiLang === 'fa' ? 'دوسر ساده · بار وسط P' : 'SS · Center P (PL³/48EI)'}</option>
                      <option value="cant_end_P">{uiLang === 'fa' ? 'طره‌ای · بار انتهایی P' : 'Cantilever · Tip P (PL³/3EI)'}</option>
                      <option value="cant_udl">{uiLang === 'fa' ? 'طره‌ای · بار گسترده w' : 'Cantilever · UDL (wL⁴/8EI)'}</option>
                      <option value="fixed_udl">{uiLang === 'fa' ? 'دوسر گیردار · بار گسترده w' : 'Fixed-Fixed · UDL (wL⁴/384EI)'}</option>
                    </LabModeSelect>
                  </label>
                  <NumberField k="loadVal" fa={str('caseId').includes('_P') ? 'بار متمرکز P' : 'بار گسترده w'} en={str('caseId').includes('_P') ? 'Point Load P' : 'Distributed w'} unit={str('caseId').includes('_P') ? 'kN' : 'kN/m'} />
                  <NumberField k="L_m" fa="طول دهانه L" en="Span L" unit="m" step={0.5} />
                  <NumberField k="E_GPa" fa="مدول الاستیسیته E" en="Modulus E" unit="GPa" />
                  <NumberField k="I_1e6mm4" fa="ممان اینرسی I" en="Inertia I" unit="×10⁶ mm⁴" />
                </>
              )}

              {activeId === 'stress_transform' && (
                <>
                  <NumberField k="sx_MPa" fa="تنش نرمال افقی σ_x" en="Normal Stress σ_x" unit="MPa" />
                  <NumberField k="sy_MPa" fa="تنش نرمال عمودی σ_y" en="Normal Stress σ_y" unit="MPa" />
                  <NumberField k="txy_MPa" fa="تنش برشی τ_xy" en="Shear Stress τ_xy" unit="MPa" />
                  <NumberField k="theta_deg" fa="زاویه دوران صفحه θ (+پادساعتگرد)" en="Plane Angle θ (CCW+)" unit="°" />
                </>
              )}

              {activeId === 'pressure_vessel' && (
                <>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3]">{uiLang === 'fa' ? 'هندسه مخزن' : 'Vessel Geometry'}</span>
                    <LabModeSelect
                      value={str('vesselType')}
                      onChange={(e) => setVal('vesselType', e.target.value)}
                    >
                      <option value="cylinder">{uiLang === 'fa' ? 'مخزن استوانه‌ای دوسربسته' : 'Closed-End Cylinder'}</option>
                      <option value="cylinder_open">{uiLang === 'fa' ? 'لوله / استوانه سر باز (σ_axial = 0)' : 'Open-Ended Cylinder (σ_axial = 0)'}</option>
                      <option value="sphere">{uiLang === 'fa' ? 'مخزن کروی' : 'Spherical Vessel'}</option>
                    </LabModeSelect>
                  </label>
                  <NumberField k="p_MPa" fa="فشار داخلی پیمانه‌ای p" en="Internal Pressure p" unit="MPa" step={0.2} />
                  <NumberField k="rIn_mm" fa="شعاع داخلی r" en="Inner Radius r" unit="mm" />
                  <NumberField k="t_mm" fa="ضخامت جداره t" en="Wall Thickness t" unit="mm" />
                  {str('vesselType') !== 'sphere' && (
                    <NumberField k="weldBeta_deg" fa="زاویه درز جوش β" en="Helical Weld Angle β" unit="°" />
                  )}
                </>
              )}

              {activeId === 'combined_load' && (
                <>
                  <NumberField k="N_kN" fa="نیروی محوری N" en="Axial Force N" unit="kN" />
                  <NumberField k="M_kNm" fa="لنگر خمشی M" en="Bending Moment M" unit="kN·m" step={0.2} />
                  <NumberField k="T_Nm" fa="گشتاور پیچشی T" en="Torque T" unit="N·m" />
                  <NumberField k="V_kN" fa="برش عرضی V" en="Transverse Shear V" unit="kN" />
                  <NumberField k="d_mm" fa="قطر شفت توپر d" en="Solid Shaft Dia d" unit="mm" />
                </>
              )}

              {activeId === 'factor_safety' && (
                <>
                  <NumberField k="P_kN" fa="نیروی سرویس P" en="Service Load P" unit="kN" />
                  <NumberField k="sigmaFail_MPa" fa="مقاومت تسلیم/گسیختگی σ_fail" en="Failure Strength σ_fail" unit="MPa" />
                  <NumberField k="targetFS" fa="ضریب اطمینان هدف FS" en="Target Factor of Safety" unit="" step={0.1} />
                  <NumberField k="actualArea_mm2" fa="مساحت مقطع موجود A_actual" en="Actual Area A_actual" unit="mm²" />
                </>
              )}

              {activeId === 'column_buckling' && (
                <>
                  <NumberField k="E_GPa" fa="مدول یانگ E" en="Modulus E" unit="GPa" />
                  <NumberField k="Imin_1e6mm4" fa="حداقل ممان اینرسی I_min" en="Min Inertia I_min" unit="×10⁶ mm⁴" step={0.5} />
                  <NumberField k="A_mm2" fa="مساحت مقطع A" en="Area A" unit="mm²" />
                  <NumberField k="L_m" fa="طول واقعی ستون L" en="Column Length L" unit="m" step={0.25} />
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3]">{uiLang === 'fa' ? 'شرایط تکیه‌گاهی (ضریب K)' : 'End Conditions (Factor K)'}</span>
                    <LabModeSelect
                      value={String(inputs.K ?? 1.0)}
                      onChange={(e) => setVal('K', parseFloat(e.target.value))}
                    >
                      <option value="1">K = 1.0 ({uiLang === 'fa' ? 'دوسر مفصلی Pinned-Pinned' : 'Pinned-Pinned'})</option>
                      <option value="0.5">K = 0.5 ({uiLang === 'fa' ? 'دوسر گیردار Fixed-Fixed' : 'Fixed-Fixed'})</option>
                      <option value="0.7">K = 0.7 ({uiLang === 'fa' ? 'یک‌سر گیردار-مفصل Fixed-Pinned' : 'Fixed-Pinned'})</option>
                      <option value="2">K = 2.0 ({uiLang === 'fa' ? 'ستون طره‌ای آزاد Fixed-Free' : 'Fixed-Free'})</option>
                    </LabModeSelect>
                  </label>
                  <NumberField k="sigmaY_MPa" fa="تنش تسلیم ماده σ_Y" en="Yield Strength σ_Y" unit="MPa" />
                </>
              )}

              {activeId === 'statics_lab' && (
                <>
                  <label className="block space-y-1 sm:col-span-2 lg:col-span-3">
                    <span className="text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3]">
                      {uiLang === 'fa' ? 'ماژول محاسباتی استاتیک' : 'Statics Analysis Mode'}
                    </span>
                    <LabModeSelect
                      value={str('staticsMode') || 'resultant'}
                      onChange={(e) => setVal('staticsMode', e.target.value)}
                    >
                      <option value="resultant">{uiLang === 'fa' ? '۱. بردارها و برآیند نیروهای صفحه‌ای' : '1. 2D Force Resultant & Equilibrant'}</option>
                      <option value="moment_couple">{uiLang === 'fa' ? '۲. گشتاور نیرو (وارینیون) و زوج نیرو' : '2. Varignon Moment & Force Couple'}</option>
                      <option value="rigid_eq">{uiLang === 'fa' ? '۳. تعادل جسم صلب (تیر مفصل–غلتک با بار مایل)' : '3. Rigid-Body Equilibrium (Pin + Roller)'}</option>
                      <option value="friction">{uiLang === 'fa' ? '۴. اصطکاک خشک کولمب روی سطح شیب‌دار' : '4. Coulomb Dry Friction on Incline'}</option>
                      <option value="moment_3d">{uiLang === 'fa' ? '۵. گشتاور سه‌بعدی (r × F) و گشتاور حول محور دلخواه' : '5. 3D Cross-Product Moment (r × F) & Axis Projection'}</option>
                      <option value="composite_inertia">{uiLang === 'fa' ? '۶. مرکز سطح و ممان اینرسی مقطع مرکب T (قضیه اشتاینر)' : '6. Composite T-Section Centroid & Moment of Inertia'}</option>
                      <option value="truss_determinacy">{uiLang === 'fa' ? '۷. کنترل معینی و پایداری خرپای صفحه‌ای (m + r در برابر 2j)' : '7. Planar Truss Determinacy Check (m + r vs 2j)'}</option>
                      <option value="belt_friction">{uiLang === 'fa' ? '۸. اصطکاک تسمه و طناب (فرمول اویلر–ایتلواین)' : '8. Capstan / Belt Friction (T₂ = T₁ e^{μβ})'}</option>
                      <option value="virtual_work">{uiLang === 'fa' ? '۹. اصل کار مجازی و پایداری انرژی پتانسیل (d²V/dθ²)' : '9. Virtual Work & Potential Energy Stability'}</option>
                    </LabModeSelect>
                  </label>
                  {(str('staticsMode') || 'resultant') === 'resultant' && (
                    <>
                      <NumberField k="F1_kN" fa="نیروی اول F₁" en="Force F₁" unit="kN" />
                      <NumberField k="theta1_deg" fa="زاویه θ₁" en="Angle θ₁" unit="°" />
                      <NumberField k="F2_kN" fa="نیروی دوم F₂" en="Force F₂" unit="kN" />
                      <NumberField k="theta2_deg" fa="زاویه θ₂" en="Angle θ₂" unit="°" />
                      <NumberField k="F3_kN" fa="نیروی سوم F₃" en="Force F₃" unit="kN" />
                      <NumberField k="theta3_deg" fa="زاویه θ₃" en="Angle θ₃" unit="°" />
                    </>
                  )}
                  {str('staticsMode') === 'moment_couple' && (
                    <>
                      <NumberField k="Fx_kN" fa="مؤلفه Fx" en="Force Fx" unit="kN" />
                      <NumberField k="Fy_kN" fa="مؤلفه Fy" en="Force Fy" unit="kN" />
                      <NumberField k="x_m" fa="مختص x نقطه اثر" en="Coord x" unit="m" step={0.5} />
                      <NumberField k="y_m" fa="مختص y نقطه اثر" en="Coord y" unit="m" step={0.5} />
                      <NumberField k="Fc_kN" fa="نیروی زوج Fc" en="Couple Force Fc" unit="kN" />
                      <NumberField k="dCouple_m" fa="بازوی زوج d" en="Couple Arm d" unit="m" step={0.1} />
                    </>
                  )}
                  {str('staticsMode') === 'rigid_eq' && (
                    <>
                      <NumberField k="L_m" fa="طول دهانه L" en="Span L" unit="m" step={0.5} />
                      <NumberField k="a_m" fa="فاصله بار P از A" en="Position a" unit="m" step={0.5} />
                      <NumberField k="P_kN" fa="اندازه بار P" en="Point Load P" unit="kN" />
                      <NumberField k="alpha_deg" fa="زاویه P (+x پادساعتگرد؛ −۹۰ قائم پایین)" en="Angle α (−90° down)" unit="°" />
                      <NumberField k="w_kNm" fa="بار گسترده گرانشی w" en="Uniform Load w" unit="kN/m" />
                    </>
                  )}
                  {str('staticsMode') === 'friction' && (
                    <>
                      <NumberField k="mass_kg" fa="جرم جسم m" en="Body Mass m" unit="kg" />
                      <NumberField k="theta_slope_deg" fa="شیب سطح θ" en="Incline Slope θ" unit="°" />
                      <NumberField k="mu_s" fa="ضریب اصطکاک ایستایی μ_s" en="Static Friction μ_s" unit="" step={0.05} />
                      <NumberField k="mu_k" fa="ضریب اصطکاک جنبشی μ_k" en="Kinetic Friction μ_k" unit="" step={0.05} />
                      <NumberField k="P_pull_kN" fa="نیروی کشش موازی سطح (+رو به بالا) P" en="Uphill Pull P" unit="kN" step={0.05} />
                    </>
                  )}
                  {str('staticsMode') === 'moment_3d' && (
                    <>
                      <NumberField k="rx_m" fa="مؤلفه مکان r_x" en="Position r_x" unit="m" step={0.5} />
                      <NumberField k="ry_m" fa="مؤلفه مکان r_y" en="Position r_y" unit="m" step={0.5} />
                      <NumberField k="rz_m" fa="مؤلفه مکان r_z" en="Position r_z" unit="m" step={0.5} />
                      <NumberField k="Fx3_kN" fa="مؤلفه نیرو F_x" en="Force F_x" unit="kN" />
                      <NumberField k="Fy3_kN" fa="مؤلفه نیرو F_y" en="Force F_y" unit="kN" />
                      <NumberField k="Fz3_kN" fa="مؤلفه نیرو F_z" en="Force F_z" unit="kN" />
                      <NumberField k="ax_u" fa="جهت محور u_x" en="Axis Dir u_x" unit="" step={0.5} />
                      <NumberField k="ay_u" fa="جهت محور u_y" en="Axis Dir u_y" unit="" step={0.5} />
                      <NumberField k="az_u" fa="جهت محور u_z" en="Axis Dir u_z" unit="" step={0.5} />
                    </>
                  )}
                  {str('staticsMode') === 'composite_inertia' && (
                    <>
                      <NumberField k="webW_mm" fa="ضخامت جان b_w" en="Web Width b_w" unit="mm" step={5} />
                      <NumberField k="webH_mm" fa="ارتفاع جان h_w" en="Web Height h_w" unit="mm" step={10} />
                      <NumberField k="flangeW_mm" fa="عرض بال بالایی b_f" en="Top Flange Width b_f" unit="mm" step={10} />
                      <NumberField k="flangeT_mm" fa="ضخامت بال بالایی t_f" en="Top Flange Thick t_f" unit="mm" step={5} />
                    </>
                  )}
                  {str('staticsMode') === 'truss_determinacy' && (
                    <>
                      <NumberField k="trussM" fa="تعداد اعضای خرپا (m)" en="Members (m)" unit="" step={1} />
                      <NumberField k="trussR" fa="تعداد واکنش‌های تکیه‌گاهی (r)" en="Reactions (r)" unit="" step={1} />
                      <NumberField k="trussJ" fa="تعداد گره‌های مفصلی (j)" en="Joints (j)" unit="" step={1} />
                    </>
                  )}
                  {str('staticsMode') === 'belt_friction' && (
                    <>
                      <NumberField k="T1_kN" fa="کشش سمت شل T₁" en="Slack-Side Tension T₁" unit="kN" step={1} />
                      <NumberField k="muBelt" fa="ضریب اصطکاک تسمه μ_s" en="Belt Friction μ_s" unit="" step={0.05} />
                      <NumberField k="beta_deg" fa="زاویه تماس β" en="Wrap Angle β" unit="°" step={15} />
                    </>
                  )}
                  {str('staticsMode') === 'virtual_work' && (
                    <>
                      <NumberField k="W_vw_kN" fa="وزن میله همگن W" en="Uniform Bar Weight W" unit="kN" step={2} />
                      <NumberField k="L_vw_m" fa="طول میله L" en="Bar Length L" unit="m" step={0.5} />
                      <NumberField k="theta_vw_deg" fa="زاویه میله با افق θ" en="Inclination Angle θ" unit="°" step={5} />
                      <NumberField k="k_rot_kNm" fa="سختی فنر پیچشی k_θ (پایداری)" en="Rotational Spring k_θ" unit="kN·m/rad" step={5} />
                    </>
                  )}
                </>
              )}

              {activeId === 'structural_lab' && (
                <>
                  <label className="block space-y-1.5 sm:col-span-2 lg:col-span-3">
                    <span className="text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3]">
                      {uiLang === 'fa' ? 'ماژول تحلیل سازه کلاسیک' : 'Classical Structural Method'}
                    </span>
                    <LabModeSelect
                      value={str('structuralMode') || 'slope_deflection'}
                      onChange={(e) => setVal('structuralMode', e.target.value)}
                    >
                      <option value="slope_deflection">{uiLang === 'fa' ? '۱. روش شیب و افت (با نشست Δ_B)' : '1. Slope-Deflection Method (with Δ_B)'}</option>
                      <option value="moment_dist">{uiLang === 'fa' ? '۲. روش توزیع لنگر هاردی کراس' : '2. Moment Distribution (Hardy Cross)'}</option>
                      <option value="influence_line">{uiLang === 'fa' ? '۳. خطوط تأثیر و پوش بار زنده' : '3. Influence Lines & Live Load Envelope'}</option>
                    </LabModeSelect>
                  </label>

                  {(str('structuralMode') === 'slope_deflection' || !str('structuralMode')) && (
                    <>
                      <NumberField k="L1_m" fa="طول دهانه اول L₁" en="Span L₁ (AB)" unit="m" step={0.5} />
                      <NumberField k="L2_m" fa="طول دهانه دوم L₂" en="Span L₂ (BC)" unit="m" step={0.5} />
                      <NumberField k="EI1_MNm2" fa="سختی خمشی دهانه اول EI₁" en="Rigidity EI₁" unit="MN·m²" />
                      <NumberField k="EI2_MNm2" fa="سختی خمشی دهانه دوم EI₂" en="Rigidity EI₂" unit="MN·m²" />
                      <NumberField k="w1_kNm" fa="بار گسترده روی دهانه AB (w₁)" en="UDL w₁ on AB" unit="kN/m" />
                      <NumberField k="P2_kN" fa="بار متمرکز وسط دهانه BC (P₂)" en="Midspan P₂ on BC" unit="kN" />
                      <NumberField k="deltaB_mm" fa="نشست رو به پایین تکیه‌گاه B" en="Support B Settlement Δ_B" unit="mm" />
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3]">
                          {uiLang === 'fa' ? 'شرط مرزی انتهای C' : 'Far-End C Support'}
                        </span>
                        <LabModeSelect
                          value={str('supportC') || 'fixed'}
                          onChange={(e) => setVal('supportC', e.target.value)}
                        >
                          <option value="fixed">{uiLang === 'fa' ? 'گیردار کامل (Fixed C)' : 'Fixed Support at C'}</option>
                          <option value="pinned">{uiLang === 'fa' ? 'مفصلی / غلتکی (M_CB = 0)' : 'Pinned / Roller at C'}</option>
                        </LabModeSelect>
                      </label>
                    </>
                  )}

                  {str('structuralMode') === 'moment_dist' && (
                    <>
                      <NumberField k="L1_m" fa="طول دهانه AB (L₁)" en="Span L₁ (AB)" unit="m" step={0.5} />
                      <NumberField k="L2_m" fa="طول دهانه BC (L₂)" en="Span L₂ (BC)" unit="m" step={0.5} />
                      <NumberField k="I1_rel" fa="ممان اینرسی نسبی دهانه AB (I₁)" en="Relative Inertia I₁" unit="" step={0.1} />
                      <NumberField k="I2_rel" fa="ممان اینرسی نسبی دهانه BC (I₂)" en="Relative Inertia I₂" unit="" step={0.1} />
                      <NumberField k="w1_kNm" fa="بار گسترده روی AB (w₁)" en="UDL w₁ on AB" unit="kN/m" />
                      <NumberField k="P2_kN" fa="بار متمرکز وسط BC (P₂)" en="Midspan P₂ on BC" unit="kN" />
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3]">
                          {uiLang === 'fa' ? 'شرط مرزی انتهای C' : 'Far-End C Support'}
                        </span>
                        <LabModeSelect
                          value={str('supportC') || 'fixed'}
                          onChange={(e) => setVal('supportC', e.target.value)}
                        >
                          <option value="fixed">{uiLang === 'fa' ? 'گیردار کامل (k = I₂/L₂)' : 'Fixed C (k = I₂/L₂)'}</option>
                          <option value="pinned">{uiLang === 'fa' ? 'مفصلی/غلتکی (سختی 3/4)' : 'Pinned C (3/4 Modified k)'}</option>
                        </LabModeSelect>
                      </label>
                    </>
                  )}

                  {str('structuralMode') === 'influence_line' && (
                    <>
                      <NumberField k="L_m" fa="طول دهانه تیر ساده L" en="Simple Span L" unit="m" step={0.5} />
                      <NumberField k="x0_m" fa="مختصه مقطع بررسی x₀" en="Section Position x₀" unit="m" step={0.5} />
                      <NumberField k="P_live_kN" fa="بار متمرکز زنده متحرک P" en="Moving Point Load P" unit="kN" />
                      <NumberField k="w_live_kNm" fa="بار گسترده زنده الگویی w" en="Pattern Uniform Live w" unit="kN/m" />
                    </>
                  )}
                </>
              )}

              {activeId === 'geotech_lab' && (
                <>
                  <label className="block space-y-1.5 sm:col-span-2 lg:col-span-3">
                    <span className="text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3]">
                      {uiLang === 'fa' ? 'ماژول مکانیک خاک و پی' : 'Geotechnical Solver Mode'}
                    </span>
                    <LabModeSelect
                      value={str('geotechMode') || 'phase_uscs'}
                      onChange={(e) => setVal('geotechMode', e.target.value)}
                    >
                      <option value="phase_uscs">{uiLang === 'fa' ? '۱. روابط فازی خاک و اتربرگ (USCS)' : '1. Phase Relations & Atterberg'}</option>
                      <option value="effective_stress">{uiLang === 'fa' ? '۲. تنش کل، منفذی و مؤثر + گرادیان بحرانی' : '2. Effective Stress & Critical Gradient'}</option>
                      <option value="consolidation">{uiLang === 'fa' ? '۳. تحکیم یک‌بعدی و زمان نشست' : '3. 1D Consolidation Settlement & Rate'}</option>
                      <option value="lateral_earth">{uiLang === 'fa' ? '۴. فشار جانبی رانکین دیوار حائل' : '4. Rankine Lateral Earth Pressure'}</option>
                      <option value="bearing_capacity">{uiLang === 'fa' ? '۵. ظرفیت باربری پی سطحی' : '5. Shallow Footing Bearing Capacity'}</option>
                    </LabModeSelect>
                  </label>

                  {(str('geotechMode') === 'phase_uscs' || !str('geotechMode')) && (
                    <>
                      <NumberField k="Gs" fa="چگالی ویژه دانه جامد G_s" en="Specific Gravity G_s" unit="" step={0.01} />
                      <NumberField k="e" fa="نسبت پوکی e" en="Void Ratio e" unit="" step={0.02} />
                      <NumberField k="w_pct" fa="درصد رطوبت وزنی w" en="Water Content w" unit="%" step={0.5} />
                      <NumberField k="LL" fa="حد روانی LL" en="Liquid Limit LL" unit="%" />
                      <NumberField k="PL" fa="حد خمیری PL" en="Plastic Limit PL" unit="%" />
                    </>
                  )}

                  {str('geotechMode') === 'effective_stress' && (
                    <>
                      <NumberField k="q_kPa" fa="سربار سطحی یکنواخت q" en="Surface Surcharge q" unit="kPa" />
                      <NumberField k="H1_m" fa="ضخامت لایه بالای سطح آب H₁" en="Moist Layer H₁" unit="m" step={0.5} />
                      <NumberField k="gamma1_kNm3" fa="وزن مخصوص مرطوب γ₁" en="Moist Unit Weight γ₁" unit="kN/m³" step={0.2} />
                      <NumberField k="H2_m" fa="ضخامت لایه زیر سطح آب H₂" en="Saturated Layer H₂" unit="m" step={0.5} />
                      <NumberField k="gammaSat_kNm3" fa="وزن مخصوص اشباع γ_sat" en="Sat. Unit Weight γ_sat" unit="kN/m³" step={0.2} />
                      <NumberField k="Gs" fa="چگالی دانه G_s" en="Specific Gravity G_s" unit="" step={0.01} />
                      <NumberField k="e" fa="نسبت پوکی e" en="Void Ratio e" unit="" step={0.02} />
                    </>
                  )}

                  {str('geotechMode') === 'consolidation' && (
                    <>
                      <NumberField k="H_clay_m" fa="ضخامت کل لایه رس H" en="Clay Thickness H" unit="m" step={0.5} />
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3]">
                          {uiLang === 'fa' ? 'شرایط زهکشی' : 'Drainage Condition'}
                        </span>
                        <LabModeSelect
                          value={str('drainage') || 'double'}
                          onChange={(e) => setVal('drainage', e.target.value)}
                        >
                          <option value="double">{uiLang === 'fa' ? 'دوطرفه (H_dr = H/2)' : 'Double Drainage (H/2)'}</option>
                          <option value="single">{uiLang === 'fa' ? 'یک‌طرفه (H_dr = H)' : 'Single Drainage (H)'}</option>
                        </LabModeSelect>
                      </label>
                      <NumberField k="e0" fa="نسبت پوکی اولیه e₀" en="Initial Void Ratio e₀" unit="" step={0.02} />
                      <NumberField k="Cc" fa="شاخص فشردگی بکر C_c" en="Compression Index C_c" unit="" step={0.02} />
                      <NumberField k="Cs" fa="شاخص تورم / فشردگی مجدد C_s" en="Recompression Index C_s" unit="" step={0.01} />
                      <NumberField k="sigma0_kPa" fa="تنش مؤثر اولیه σ′₀" en="Initial Eff. Stress σ′₀" unit="kPa" />
                      <NumberField k="sigmaP_kPa" fa="تنش پیش‌تحکیمی σ′_p" en="Preconsolidation σ′_p" unit="kPa" />
                      <NumberField k="deltaSigma_kPa" fa="افزایش تنش در میانه لایه Δσ" en="Stress Increment Δσ" unit="kPa" />
                      <NumberField k="Cv_m2yr" fa="ضریب تحکیم C_v" en="Consolidation Coeff C_v" unit="m²/yr" step={0.2} />
                      <NumberField k="t_yr" fa="زمان بررسی t" en="Elapsed Time t" unit="yr" step={0.25} />
                    </>
                  )}

                  {str('geotechMode') === 'lateral_earth' && (
                    <>
                      <NumberField k="H_wall_m" fa="ارتفاع دیوار حائل H" en="Wall Height H" unit="m" step={0.5} />
                      <NumberField k="phi_deg" fa="زاویه اصطکاک خاکریز φ′" en="Backfill Friction φ′" unit="°" />
                      <NumberField k="c_kPa" fa="چسبندگی مؤثر خاکریز c′" en="Backfill Cohesion c′" unit="kPa" />
                      <NumberField k="gamma_kNm3" fa="وزن مخصوص خاکریز γ" en="Unit Weight γ" unit="kN/m³" step={0.2} />
                      <NumberField k="q_kPa" fa="سربار سطحی پشت دیوار q" en="Surface Surcharge q" unit="kPa" />
                      <NumberField k="GWT_depth_m" fa="عمق تراز آب زیرزمینی از تاج" en="Water Table Depth" unit="m" step={0.5} />
                    </>
                  )}

                  {str('geotechMode') === 'bearing_capacity' && (
                    <>
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3]">
                          {uiLang === 'fa' ? 'شکل هندسی پی سطحی' : 'Footing Shape'}
                        </span>
                        <LabModeSelect
                          value={str('shape') || 'square'}
                          onChange={(e) => setVal('shape', e.target.value)}
                        >
                          <option value="strip">{uiLang === 'fa' ? 'پی نواری (Strip)' : 'Strip Footing'}</option>
                          <option value="square">{uiLang === 'fa' ? 'پی مربعی (Square B×B)' : 'Square Footing'}</option>
                          <option value="circle">{uiLang === 'fa' ? 'پی دایره‌ای (Diameter B)' : 'Circular Footing'}</option>
                        </LabModeSelect>
                      </label>
                      <NumberField k="B_m" fa="عرض یا قطر پی B" en="Footing Width / Dia B" unit="m" step={0.2} />
                      <NumberField k="Df_m" fa="عمق استقرار پی D_f" en="Embedment Depth D_f" unit="m" step={0.2} />
                      <NumberField k="gamma_kNm3" fa="وزن مخصوص خاک γ" en="Soil Unit Weight γ" unit="kN/m³" step={0.2} />
                      <NumberField k="phi_deg" fa="زاویه اصطکاک خاک φ′" en="Friction Angle φ′" unit="°" />
                      <NumberField k="c_kPa" fa="چسبندگی خاک c" en="Cohesion c" unit="kPa" />
                      <NumberField k="FS" fa="ضریب اطمینان برشی FS" en="Factor of Safety FS" unit="" step={0.25} />
                    </>
                  )}
                </>
              )}

              {activeId === 'highway_lab' && (
                <>
                  <label className="block space-y-1.5 sm:col-span-2 lg:col-span-3">
                    <span className="text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3]">
                      {uiLang === 'fa' ? 'ماژول راهسازی و مهندسی ترافیک' : 'Highway & Transportation Solver Mode'}
                    </span>
                    <LabModeSelect
                      value={str('highwayMode') || 'horizontal_curve'}
                      onChange={(e) => setVal('highwayMode', e.target.value)}
                    >
                      <option value="horizontal_curve">{uiLang === 'fa' ? '۱. قوس افقی دایره‌ای و دوربرگرد' : '1. Horizontal Circular Curve & Superelevation'}</option>
                      <option value="vertical_sight">{uiLang === 'fa' ? '۲. مسافت دید توقف (SSD) و قوس قائم' : '2. Stopping Sight Distance & Vertical Curve'}</option>
                      <option value="pavement_sn">{uiLang === 'fa' ? '۳. طراحی روسازی انعطاف‌پذیر AASHTO 93' : '3. Flexible Pavement SN (AASHTO 93)'}</option>
                      <option value="traffic_flow">{uiLang === 'fa' ? '۴. جریان ترافیک گرین‌شیلدز، ظرفیت و LOS' : '4. Greenshields Traffic Flow & LOS'}</option>
                      <option value="earthwork_drainage">{uiLang === 'fa' ? '۵. عملیات خاکی جرم و رواناب زهکشی (روش منطقی)' : '5. Earthwork Mass Balance & Rational Runoff'}</option>
                      <option value="materials_lab">{uiLang === 'fa' ? '۶. آزمایشگاه مصالح: مارشال، شاخص قیر PI و CBR بستر' : '6. Materials Lab: HMA Volumetrics, Bitumen PI & CBR'}</option>
                      <option value="planning_demand">{uiLang === 'fa' ? '۷. برنامه‌ریزی حمل‌ونقل: مدل گرانشی، لوجیت و تعادل کاربر BPR' : '7. Transport Planning: Gravity, Logit & Wardrop BPR'}</option>
                      <option value="safety_audit">{uiLang === 'fa' ? '۸. ایمنی راه: نرخ تصادف، بیز تجربی HSM، اقدام CMF و تیپر کارگاه' : '8. Road Safety: Crash Rate, Empirical Bayes, CMF & Work Zone'}</option>
                      <option value="drainage_culvert">{uiLang === 'fa' ? '۹. زهکشی راه: بارش، حوضه (منطقی/SCS)، قنو مانینگ و کالورت' : '9. Highway Drainage: Rational/SCS Hydrology, Ditch & Culvert HW/D'}</option>
                      <option value="construction_maintenance">{uiLang === 'fa' ? '۱۰. ساخت و نگهداری راه: دیاگرام جرم، ناوگان خاکی، PCI و LCCA' : '10. Construction & Asset Management: Mass Haul, Fleet, PCI & LCCA'}</option>
                      <option value="transit_rail_its">{uiLang === 'fa' ? '۱۱. حمل‌ونقل عمومی (BRT/مترو)، مهندسی راه‌آهن و سامانه هوشمند ITS/V2X' : '11. Public Transit (BRT/Rail), Track Cant & Smart Mobility (ITS/V2X)'}</option>
                      <option value="econ_env_resilience">{uiLang === 'fa' ? '۱۲. اقتصاد حمل‌ونقل (CBA/B/C)، صدا و کربن، راه سبز و تاب‌آوری اقلیمی' : '12. Transport Economics (NPV/B-C), Noise/CO₂, Green RAP & Resilience'}</option>
                    </LabModeSelect>
                  </label>

                  {(str('highwayMode') === 'horizontal_curve' || !str('highwayMode')) && (
                    <>
                      <NumberField k="V_kmh" fa="سرعت طرح V" en="Design Speed V" unit="km/h" step={5} />
                      <NumberField k="e_pct" fa="دوربرگرد (بربلندی) e" en="Superelevation e" unit="%" step={0.5} />
                      <NumberField k="fs" fa="ضریب اصطکاک جانبی f_s" en="Side Friction f_s" unit="" step={0.01} />
                      <NumberField k="R_m" fa="شعاع انتخابی قوس R" en="Selected Radius R" unit="m" step={10} />
                      <NumberField k="Delta_deg" fa="زاویه انحراف کل Δ" en="Deflection Angle Δ" unit="°" step={1} />
                      <NumberField k="laneW_m" fa="عرض خط عبور w (محاسبه L_r)" en="Lane Width w (Runoff)" unit="m" step={0.05} />
                      <NumberField k="jerk_mps3" fa="نرخ راحتی کلوتوئید C" en="Spiral Jerk Rate C" unit="m/s³" step={0.1} />
                    </>
                  )}

                  {str('highwayMode') === 'vertical_sight' && (
                    <>
                      <NumberField k="V_kmh" fa="سرعت طرح V" en="Design Speed V" unit="km/h" step={5} />
                      <NumberField k="t_react_s" fa="زمان ادراک و واکنش t_r" en="Reaction Time t_r" unit="s" step={0.1} />
                      <NumberField k="decel_mps2" fa="شتاب ترمز راحت a" en="Deceleration Rate a" unit="m/s²" step={0.1} />
                      <NumberField k="G_grade_pct" fa="شیب مسیر در محل ترمز G" en="Braking Grade G" unit="%" step={0.5} />
                      <NumberField k="g1_pct" fa="شیب ورودی قوس قائم g₁" en="Incoming Grade g₁" unit="%" step={0.5} />
                      <NumberField k="g2_pct" fa="شیب خروجی قوس قائم g₂" en="Outgoing Grade g₂" unit="%" step={0.5} />
                    </>
                  )}

                  {str('highwayMode') === 'pavement_sn' && (
                    <>
                      <NumberField k="W18_M" fa="ترافیک معادل طرح W₁₈" en="Design ESALs W₁₈" unit="M-ESAL" step={0.5} />
                      <NumberField k="ZR" fa="انحراف استاندارد قابلیت اطمینان Z_R" en="Reliability Z_R" unit="" step={0.05} />
                      <NumberField k="S0" fa="انحراف معیار کلی S₀" en="Overall Std Dev S₀" unit="" step={0.02} />
                      <NumberField k="deltaPSI" fa="افت سرویس‌دهی طراحی ΔPSI" en="Serviceability Loss ΔPSI" unit="" step={0.1} />
                      <NumberField k="MR_MPa" fa="مدول ارتجاعی بستر M_R" en="Subgrade Modulus M_R" unit="MPa" step={5} />
                      <NumberField k="D1_cm" fa="ضخامت لایه آسفالت D₁" en="HMA Thickness D₁" unit="cm" step={1} />
                      <NumberField k="a1" fa="ضریب لایه آسفالت a₁" en="HMA Coeff a₁" unit="" step={0.02} />
                      <NumberField k="D2_cm" fa="ضخامت لایه اساس D₂" en="Base Thickness D₂" unit="cm" step={1} />
                      <NumberField k="a2" fa="ضریب لایه اساس a₂" en="Base Coeff a₂" unit="" step={0.01} />
                      <NumberField k="m2" fa="ضریب زهکشی اساس m₂" en="Base Drainage m₂" unit="" step={0.05} />
                      <NumberField k="D3_cm" fa="ضخامت لایه زیراساس D₃" en="Subbase Thickness D₃" unit="cm" step={1} />
                      <NumberField k="a3" fa="ضریب لایه زیراساس a₃" en="Subbase Coeff a₃" unit="" step={0.01} />
                      <NumberField k="m3" fa="ضریب زهکشی زیراساس m₃" en="Subbase Drainage m₃" unit="" step={0.05} />
                      <NumberField k="P_axle_kN" fa="بار محوری آزمایشی کنترل آسیب (P)" en="Check Axle Load P (vs 80 kN)" unit="kN" step={5} />
                      <NumberField k="h_rigid_cm" fa="ضخامت دال صلب بتنی مقایسه (h)" en="Rigid PCC Slab Thickness h" unit="cm" step={1} />
                      <NumberField k="k_sub_MPam" fa="مدول عکس‌العمل بستر وینکلر k" en="Winkler Subgrade k-value" unit="MPa/m" step={5} />
                      <NumberField k="E_c_GPa" fa="مدول الاستیسیته بتن دال E_c" en="Concrete Elastic Modulus E_c" unit="GPa" step={1} />
                    </>
                  )}

                  {str('highwayMode') === 'traffic_flow' && (
                    <>
                      <NumberField k="uf_kmh" fa="سرعت جریان آزاد u_f" en="Free-Flow Speed u_f" unit="km/h" step={5} />
                      <NumberField k="kj_vpkpl" fa="چگالی انسداد k_j" en="Jam Density k_j" unit="veh/km/ln" step={5} />
                      <NumberField k="k_vpkpl" fa="چگالی جریان بررسی k" en="Operating Density k" unit="veh/km/ln" step={2} />
                      <NumberField k="V_hr" fa="حجم ساعتی یک جهت V" en="Directional Volume V" unit="veh/h" step={100} />
                      <NumberField k="PHF" fa="ضریب ساعت اوج PHF" en="Peak Hour Factor PHF" unit="" step={0.02} />
                      <NumberField k="lanes" fa="تعداد خط عبور هر جهت N" en="Lanes per Direction N" unit="" step={1} />
                      <NumberField k="HV_pct" fa="درصد وسایل نقلیه سنگین HV" en="Heavy Vehicles HV" unit="%" step={1} />
                      <NumberField k="C_cycle_s" fa="طول چرخه چراغ تقاطع C" en="Signal Cycle Length C" unit="s" step={5} />
                      <NumberField k="g_eff_s" fa="زمان سبز مؤثر تقاطع g" en="Effective Green g" unit="s" step={2} />
                      <NumberField k="sat_flow" fa="نرخ جریان اشباع تقاطع s" en="Saturation Flow s" unit="veh/h/ln" step={50} />
                    </>
                  )}

                  {str('highwayMode') === 'earthwork_drainage' && (
                    <>
                      <NumberField k="Ac1_m2" fa="سطح خاک‌برداری ایستگاه ۱ (Ac₁)" en="Cut Area Station 1" unit="m²" />
                      <NumberField k="Ac2_m2" fa="سطح خاک‌برداری ایستگاه ۲ (Ac₂)" en="Cut Area Station 2" unit="m²" />
                      <NumberField k="Af1_m2" fa="سطح خاک‌ریزی ایستگاه ۱ (Af₁)" en="Fill Area Station 1" unit="m²" />
                      <NumberField k="Af2_m2" fa="سطح خاک‌ریزی ایستگاه ۲ (Af₂)" en="Fill Area Station 2" unit="m²" />
                      <NumberField k="L_st_m" fa="فاصله بین دو ایستگاه L_st" en="Station Spacing L_st" unit="m" step={5} />
                      <NumberField k="f_shrink" fa="ضریب تبدیل تراکم خاک‌برداری f_c" en="Compaction Shrink Factor f_c" unit="" step={0.02} />
                      <NumberField k="C_runoff" fa="ضریب رواناب حوضه C" en="Rational Runoff Coeff C" unit="" step={0.02} />
                      <NumberField k="I_mmhr" fa="شدت بارش طراحی I" en="Rainfall Intensity I" unit="mm/h" step={5} />
                      <NumberField k="A_ha" fa="مساحت حوضه آبریز A" en="Catchment Area A" unit="ha" step={0.25} />
                    </>
                  )}

                  {str('highwayMode') === 'materials_lab' && (
                    <>
                      <NumberField k="mat_Gmb" fa="چگالی ویژه توده‌ای نمونه آسفالت G_mb" en="Compacted HMA Bulk Gravity G_mb" unit="" step={0.005} />
                      <NumberField k="mat_Gmm" fa="حداکثر چگالی تئوری بدون هوا G_mm" en="Max Theoretical Gravity G_mm" unit="" step={0.005} />
                      <NumberField k="mat_Gsb" fa="چگالی ویژه توده‌ای سنگدانه G_sb" en="Aggregate Bulk Gravity G_sb" unit="" step={0.01} />
                      <NumberField k="mat_Gb" fa="چگالی ویژه قیر مصرفی G_b" en="Binder Specific Gravity G_b" unit="" step={0.005} />
                      <NumberField k="mat_Pb_pct" fa="درصد وزنی کل قیر مخلوط P_b" en="Total Binder Content P_b" unit="%" step={0.1} />
                      <NumberField k="mat_pen_dmm" fa="درجه نفوذ قیر در ۲۵°C (Pen)" en="Bitumen Penetration @ 25°C" unit="0.1mm" step={5} />
                      <NumberField k="mat_TRB_C" fa="نقطه نرمی حلقه و گلوله T_R&B" en="Softening Point T_R&B" unit="°C" step={1} />
                      <NumberField k="mat_p25_MPa" fa="تنش پیستون CBR در نفوذ ۲.۵۴ mm" en="CBR Piston Stress @ 2.54 mm" unit="MPa" step={0.05} />
                      <NumberField k="mat_LA_pct" fa="درصد سایش سنگدانه لس‌آنجلس LA" en="Los Angeles Abrasion Loss" unit="%" step={1} />
                    </>
                  )}

                  {str('highwayMode') === 'planning_demand' && (
                    <>
                      <NumberField k="plan_Pi" fa="کل تولید سفر ناحیه مبدأ P_i" en="Origin Zone Trip Productions P_i" unit="trips/h" step={100} />
                      <NumberField k="plan_A1" fa="شاخص جذب مقصد ۱ (A₁)" en="Destination 1 Attractions A₁" unit="jobs" step={100} />
                      <NumberField k="plan_A2" fa="شاخص جذب مقصد ۲ (A₂)" en="Destination 2 Attractions A₂" unit="jobs" step={100} />
                      <NumberField k="plan_t1_min" fa="زمان سفر به مقصد ۱ (t_i1)" en="Travel Time to Zone 1 (t_i1)" unit="min" step={1} />
                      <NumberField k="plan_t2_min" fa="زمان سفر به مقصد ۲ (t_i2)" en="Travel Time to Zone 2 (t_i2)" unit="min" step={1} />
                      <NumberField k="plan_gamma" fa="توان اصطکاک مدل گرانشی (γ)" en="Gravity Friction Exponent γ" unit="" step={0.2} />
                      <NumberField k="plan_U_car" fa="مطلوبیت خودروی شخصی (U_auto)" en="Auto Utility U_auto" unit="utils" step={0.1} />
                      <NumberField k="plan_U_transit" fa="مطلوبیت حمل‌ونقل عمومی/BRT (U_transit)" en="Transit/BRT Utility U_transit" unit="utils" step={0.1} />
                      <NumberField k="plan_Q_od" fa="جریان خودرویی کریدور دو مسیره (Q_OD)" en="Corridor Two-Route Auto Flow Q_OD" unit="veh/h" step={100} />
                      <NumberField k="plan_r1_t0" fa="زمان سفر آزاد مسیر ۱ (t₀,₁)" en="Route 1 Free-Flow Time t₀,₁" unit="min" step={1} />
                      <NumberField k="plan_r1_cap" fa="ظرفیت مسیر ۱ (C₁)" en="Route 1 Capacity C₁" unit="veh/h" step={100} />
                      <NumberField k="plan_r2_t0" fa="زمان سفر آزاد مسیر ۲ (t₀,₂)" en="Route 2 Free-Flow Time t₀,₂" unit="min" step={1} />
                      <NumberField k="plan_r2_cap" fa="ظرفیت مسیر ۲ (C₂)" en="Route 2 Capacity C₂" unit="veh/h" step={100} />
                    </>
                  )}

                  {str('highwayMode') === 'safety_audit' && (
                    <>
                      <NumberField k="saf_L_km" fa="طول قطعه مورد بررسی L" en="Segment Length L" unit="km" step={0.5} />
                      <NumberField k="saf_AADT" fa="میانگین تردد روزانه سالانه AADT" en="Traffic AADT" unit="veh/day" step={500} />
                      <NumberField k="saf_years" fa="طول دوره آماری T" en="Study Period T" unit="years" step={1} />
                      <NumberField k="saf_obs_crashes" fa="کل تصادفات مشاهده‌شده فرضی (N_obs)" en="Observed Crashes (Hypothetical)" unit="crashes" step={2} />
                      <NumberField k="saf_fatal_crashes" fa="تصادفات شدید و فوتی (K+A)" en="Fatal + Severe Crashes (K+A)" unit="crashes" step={1} />
                      <NumberField k="saf_spf_per_yr" fa="پیش‌بینی پایه مدل SPF سالانه" en="Baseline SPF Predicted / yr" unit="cr/yr" step={0.5} />
                      <NumberField k="saf_k_disp" fa="پارامتر پراکندگی منفی‌دوجمله‌ای بیز k" en="Negative Binomial Overdispersion k" unit="" step={0.05} />
                      <NumberField k="saf_cmf_counter" fa="ضریب تعدیل تصادف اقدام اصلاحی CMF" en="Countermeasure CMF Factor" unit="" step={0.02} />
                      <NumberField k="saf_v_kmh" fa="سرعت بهره‌برداری کنترل تیپر کارگاه V" en="Operating Speed V (Work Zone)" unit="km/h" step={5} />
                      <NumberField k="saf_lane_w" fa="عرض انحراف خط در کارگاه جاده‌ای W" en="Work-Zone Lane Shift W" unit="m" step={0.1} />
                    </>
                  )}

                  {str('highwayMode') === 'drainage_culvert' && (
                    <>
                      <NumberField k="drn_A_ha" fa="مساحت حوضه آبریز A" en="Catchment Area A" unit="ha" step={0.5} />
                      <NumberField k="drn_C_rational" fa="ضریب رواناب وزنی منطقی C" en="Weighted Rational Runoff Coeff C" unit="" step={0.02} />
                      <NumberField k="drn_I_mmhr" fa="شدت بارش طراحی در زمان تمرکز I" en="Design Rainfall Intensity I" unit="mm/h" step={2} />
                      <NumberField k="drn_L_basin_m" fa="طول جریان آبراهه اصلی حوضه L" en="Main Flow Path Length L (Kirpich)" unit="m" step={20} />
                      <NumberField k="drn_S_basin_pct" fa="شیب متوسط حوضه آبریز S_b" en="Average Basin Slope S_b" unit="%" step={0.5} />
                      <NumberField k="drn_CN" fa="شماره منحنی SCS حوضه (CN)" en="SCS Curve Number (CN)" unit="" step={1} />
                      <NumberField k="drn_P24_mm" fa="بارش طراحی ۲۴ ساعته P₂₄" en="24-h Design Storm Precipitation P₂₄" unit="mm" step={5} />
                      <NumberField k="drn_ditch_b_m" fa="عرض کف قنو ذوزنقه‌ای b (شیب 1V:2H)" en="Ditch Bottom Width b (1V:2H)" unit="m" step={0.1} />
                      <NumberField k="drn_ditch_y_m" fa="عمق آب طراحی قنو y" en="Ditch Design Water Depth y" unit="m" step={0.05} />
                      <NumberField k="drn_S0_pct" fa="شیب طولی قنو و کالورت S₀" en="Longitudinal Slope S₀ (Ditch & Pipe)" unit="%" step={0.1} />
                      <NumberField k="drn_n_ditch" fa="ضریب زبری مانینگ قنو n" en="Ditch Manning Roughness n" unit="" step={0.002} />
                      <NumberField k="drn_culv_D_m" fa="قطر لوله کالورت بتنی D" en="Circular Concrete Culvert Dia D" unit="m" step={0.1} />
                    </>
                  )}

                  {str('highwayMode') === 'construction_maintenance' && (
                    <>
                      <NumberField k="con_Ac1_m2" fa="مساحت خاک‌برداری مقطع ۱ (Ac₁)" en="Cut Area Section 1 (Ac₁)" unit="m²" step={2} />
                      <NumberField k="con_Ac2_m2" fa="مساحت خاک‌برداری مقطع ۲ (Ac₂)" en="Cut Area Section 2 (Ac₂)" unit="m²" step={2} />
                      <NumberField k="con_Af1_m2" fa="مساحت خاک‌ریزی مقطع ۱ (Af₁)" en="Fill Area Section 1 (Af₁)" unit="m²" step={2} />
                      <NumberField k="con_Af2_m2" fa="مساحت خاک‌ریزی مقطع ۲ (Af₂)" en="Fill Area Section 2 (Af₂)" unit="m²" step={2} />
                      <NumberField k="con_L_st_m" fa="طول بازه عملیات خاکی L_st" en="Station Spacing L_st" unit="m" step={10} />
                      <NumberField k="con_swell_pct" fa="درصد تورم برداشت خاک (Swell)" en="Bank-to-Loose Swell %" unit="%" step={1} />
                      <NumberField k="con_shrink_pct" fa="درصد انقباض تراکم (Shrinkage)" en="Bank-to-Compacted Shrinkage %" unit="%" step={1} />
                      <NumberField k="con_haul_dist_m" fa="فاصله متوسط حمل خاکریز L_haul" en="Average Haul Distance L_haul" unit="m" step={20} />
                      <NumberField k="con_free_haul_m" fa="حد فاصله حمل رایگان L_free" en="Free-Haul Limit L_free" unit="m" step={25} />
                      <NumberField k="con_truck_cap_m3" fa="ظرفیت شل دامپتراک (LCM)" en="Dump Truck Capacity (LCM)" unit="m³" step={1} />
                      <NumberField k="con_cycle_min" fa="زمان رفت‌وبرگشت چرخه کامیون" en="Truck Round-Trip Cycle Time" unit="min" step={1} />
                      <NumberField k="con_exc_m3hr" fa="بازده بارگیری بیل/لودر (LCM/h)" en="Excavator / Loader Output" unit="LCM/h" step={10} />
                      <NumberField k="con_pci_now" fa="شاخص وضعیت فعلی روسازی (PCI)" en="Current Pavement Condition Index (PCI)" unit="" step={2} />
                      <NumberField k="con_lcca_cap_k" fa="هزینه مداخله نگهداری (k/km)" en="Treatment Capital Cost (k-units/km)" unit="k/km" step={20} />
                      <NumberField k="con_lcca_rate_pct" fa="نرخ تنزیل واقعی LCCA (r)" en="Real Discount Rate r" unit="%" step={0.5} />
                      <NumberField k="con_lcca_life_yr" fa="عمر مفید گزینه بهسازی (n)" en="Treatment Service Life n" unit="yr" step={1} />
                    </>
                  )}

                  {str('highwayMode') === 'transit_rail_its' && (
                    <>
                      <NumberField k="trn_demand_pphpd" fa="تقاضای مسافر اوج جهت غالب (PPHPD)" en="Peak Directional Demand (PPHPD)" unit="pass/h" step={500} />
                      <NumberField k="trn_veh_cap" fa="ظرفیت اسمی ناوگان (اتوبوس/قطار)" en="Vehicle / Trainset Design Capacity" unit="pass" step={10} />
                      <NumberField k="trn_load_factor" fa="ضریب اشغال مجاز اوج (LF)" en="Peak Load Factor (LF)" unit="" step={0.05} />
                      <NumberField k="trn_cycle_min" fa="زمان دور کامل رفت‌وبرگشت خط (T_c)" en="Round-Trip Cycle Time T_c" unit="min" step={2} />
                      <NumberField k="trn_berths" fa="تعداد جایگاه مؤثر ایستگاه (N_eff)" en="Effective Station Berths N_eff" unit="" step={0.1} />
                      <NumberField k="trn_dwell_s" fa="زمان متوسط توقف مسافرگیری در ایستگاه (t_d)" en="Mean Station Dwell Time t_d" unit="s" step={2} />
                      <NumberField k="trn_gC_ratio" fa="نسبت سبز چراغ یا حق عبور اختصاصی (g/C)" en="Transit Green / Priority Ratio (g/C)" unit="" step={0.05} />
                      <NumberField k="trn_rail_v_kmh" fa="سرعت بهره‌برداری قطار در قوس ریلی (V_rail)" en="Railway Curve Design Speed V_rail" unit="km/h" step={5} />
                      <NumberField k="trn_rail_r_m" fa="شعاع قوس افقی خط آهن (R_rail)" en="Railway Horizontal Curve Radius R_rail" unit="m" step={50} />
                      <NumberField k="trn_gauge_mm" fa="عرض استاندارد/عریض خط آهن (Gauge)" en="Track Gauge Width G" unit="mm" step={5} />
                      <NumberField k="trn_rail_cant_mm" fa="بربلندی اجراشده ریل خارجی (E_a)" en="Applied Track Cant / Superelevation E_a" unit="mm" step={5} />
                      <NumberField k="trn_v2x_pen_pct" fa="درصد نفوذ خودروهای متصل و خودران V2X/CACC" en="Connected / CACC Vehicle Penetration" unit="%" step={5} />
                      <NumberField k="trn_base_cap_vphpl" fa="ظرفیت پایه خط با راننده انسانی (۰٪ V2X)" en="Baseline Human-Driven Lane Capacity" unit="veh/h/ln" step={50} />
                    </>
                  )}

                  {str('highwayMode') === 'econ_env_resilience' && (
                    <>
                      <NumberField k="eco_capex_m" fa="هزینه سرمایه‌گذاری اولیه پروژه (C₀)" en="Initial Project Capital Cost (C₀)" unit="M" step={5} />
                      <NumberField k="eco_om_m_yr" fa="هزینه نگهداری و بهره‌برداری سالانه (O&M)" en="Annual O&M Expenditure (M)" unit="M/yr" step={0.2} />
                      <NumberField k="eco_aadt" fa="میانگین تردد روزانه کریدور (AADT)" en="Corridor Design AADT" unit="veh/day" step={1000} />
                      <NumberField k="eco_tt_save_min" fa="صرفه‌جویی زمان سفر هر خودرو (Δt)" en="Travel-Time Saving per Vehicle" unit="min" step={0.5} />
                      <NumberField k="eco_vott_hr" fa="ارزش اقتصادی هر ساعت زمان سفر (VOTT)" en="Value of Travel Time (VOTT)" unit="/veh-hr" step={0.5} />
                      <NumberField k="eco_crash_red_yr" fa="کاهش مورد انتظار تصادفات جرحی/فوتی سالانه" en="Expected Crash Reduction (HSM)" unit="crash/yr" step={0.5} />
                      <NumberField k="eco_crash_cost_k" fa="ارزش اجتماعی میانگین هر تصادف (هزار واحد)" en="Unit Crash Social Value (k)" unit="k" step={10} />
                      <NumberField k="eco_rate_pct" fa="نرخ تنزیل اجتماعی سالانه (r)" en="Social Real Discount Rate (r)" unit="%" step={0.5} />
                      <NumberField k="eco_life_yr" fa="افق ارزیابی اقتصادی و اقلیمی طرح (T)" en="Economic Evaluation Horizon (T)" unit="yr" step={5} />
                      <NumberField k="eco_noise_src_db" fa="تراز صدای مرجع ترافیک در ۱۵ متری (L_eq,15m)" en="Reference Traffic Noise @ 15 m" unit="dBA" step={1} />
                      <NumberField k="eco_dist_m" fa="فاصله گیرنده مسکونی تا محور جاده (d)" en="Receptor Distance from Roadway (d)" unit="m" step={5} />
                      <NumberField k="eco_barrier_atten_db" fa="کاهش صدای دیوار آکوستیک / خاکریز (ΔL_b)" en="Acoustic Barrier Attenuation (ΔL_b)" unit="dBA" step={1} />
                      <NumberField k="eco_rap_pct" fa="درصد آسفالت بازیافتی در مخلوط راه سبز (RAP)" en="Green Pavement RAP Share" unit="%" step={5} />
                      <NumberField k="eco_flood_return_yr" fa="دوره بازگشت سیلاب طرح آبروها (T_r)" en="Drainage Flood Return Period (T_r)" unit="yr" step={10} />
                    </>
                  )}
                </>
              )}

              {activeId === 'concrete_lab' && (
                <>
                  <label className="block space-y-1.5 sm:col-span-2 lg:col-span-3">
                    <span className="text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3]">
                      {uiLang === 'fa' ? 'ماژول تکنولوژی بتن و بتن‌آرمه' : 'Concrete & RC Solver Mode'}
                    </span>
                    <LabModeSelect
                      value={str('concreteMode') || 'rc_beam_flexure'}
                      onChange={(e) => setVal('concreteMode', e.target.value)}
                    >
                      <option value="mix_design">{uiLang === 'fa' ? '۱. طرح اختلاط حجم مطلق ACI 211' : '1. ACI 211 Absolute-Volume Mix Design'}</option>
                      <option value="rc_beam_flexure">{uiLang === 'fa' ? '۲. تحلیل و طراحی خمشی تیر (ویتنی)' : '2. RC Beam Flexure (Whitney Block)'}</option>
                      <option value="rc_beam_shear">{uiLang === 'fa' ? '۳. طراحی برشی خاموت تیر (ACI 318)' : '3. RC Beam Shear Stirrup Design'}</option>
                      <option value="rc_column_pm">{uiLang === 'fa' ? '۴. ستون بتن‌آرمه و نقطه اندرکنش P-M' : '4. RC Column P-M Interaction Point'}</option>
                      <option value="rc_anchorage_service">{uiLang === 'fa' ? '۵. طول مهاری، خیز بلندمدت و پیش‌تنیده' : '5. Anchorage, Creep Deflection & Prestress'}</option>
                    </LabModeSelect>
                  </label>

                  {str('concreteMode') === 'mix_design' && (
                    <>
                      <NumberField k="fc_MPa" fa="مقاومت مشخصه بتن f′c" en="Concrete Strength f′c" unit="MPa" step={1} />
                      <NumberField k="wc_ratio" fa="نسبت آب به سیمان w/c" en="Water/Cement Ratio w/c" unit="" step={0.01} />
                      <NumberField k="W_water_kg" fa="وزن آب مخلوط در ۱ مترمکعب W_w" en="Mixing Water W_w" unit="kg/m³" step={5} />
                      <NumberField k="W_CA_kg" fa="وزن شن (سنگدانه درشت) W_CA" en="Coarse Aggregate W_CA" unit="kg/m³" step={10} />
                      <NumberField k="air_pct" fa="درصد هوای محبوس / حباب" en="Entrapped Air Content" unit="%" step={0.2} />
                      <NumberField k="Gc" fa="چگالی ویژه سیمان G_c" en="Cement Spec. Gravity G_c" unit="" step={0.01} />
                      <NumberField k="G_CA" fa="چگالی ویژه شن (SSD) G_CA" en="Coarse Agg. Spec. Gravity" unit="" step={0.01} />
                      <NumberField k="G_FA" fa="چگالی ویژه ماسه (SSD) G_FA" en="Fine Agg. Spec. Gravity" unit="" step={0.01} />
                    </>
                  )}

                  {(str('concreteMode') === 'rc_beam_flexure' || !str('concreteMode')) && (
                    <>
                      <NumberField k="b_mm" fa="عرض جان/تیر b" en="Beam Width b" unit="mm" step={25} />
                      <NumberField k="d_mm" fa="عمق مؤثر کششی d" en="Effective Depth d" unit="mm" step={10} />
                      <NumberField k="fc_MPa" fa="مقاومت فشاری بتن f′c" en="Concrete f′c" unit="MPa" step={1} />
                      <NumberField k="fy_MPa" fa="تنش تسلیم میلگرد f_y" en="Rebar Yield f_y" unit="MPa" step={20} />
                      <NumberField k="As_mm2" fa="مساحت میلگرد کششی A_s" en="Tension Steel Area A_s" unit="mm²" step={50} />
                      <NumberField k="Mu_kNm" fa="لنگر خمشی ضریب‌دار تقاضا M_u" en="Factored Moment M_u" unit="kN·m" step={10} />
                    </>
                  )}

                  {str('concreteMode') === 'rc_beam_shear' && (
                    <>
                      <NumberField k="b_mm" fa="عرض جان تیر b_w" en="Web Width b_w" unit="mm" step={25} />
                      <NumberField k="d_mm" fa="عمق مؤثر d" en="Effective Depth d" unit="mm" step={10} />
                      <NumberField k="fc_MPa" fa="مقاومت فشاری بتن f′c" en="Concrete f′c" unit="MPa" step={1} />
                      <NumberField k="fy_MPa" fa="تنش تسلیم خاموت f_yt" en="Stirrup Yield f_yt" unit="MPa" step={20} />
                      <NumberField k="Vu_kN" fa="نیروی برشی ضریب‌دار V_u" en="Factored Shear V_u" unit="kN" step={10} />
                      <NumberField k="Av_mm2" fa="مساحت شاخه‌های یک خاموت A_v" en="Stirrup Legs Area A_v" unit="mm²" step={10} />
                    </>
                  )}

                  {str('concreteMode') === 'rc_column_pm' && (
                    <>
                      <NumberField k="b_mm" fa="عرض ستون b" en="Column Width b" unit="mm" step={25} />
                      <NumberField k="h_mm" fa="ارتفاع مقطع ستون h" en="Column Depth h" unit="mm" step={25} />
                      <NumberField k="dPrime_mm" fa="فاصله مرکز میلگرد تا لبه d′" en="Steel Cover Centroid d′" unit="mm" step={5} />
                      <NumberField k="fc_MPa" fa="مقاومت بتن f′c" en="Concrete f′c" unit="MPa" step={1} />
                      <NumberField k="fy_MPa" fa="تنش تسلیم میلگرد f_y" en="Rebar Yield f_y" unit="MPa" step={20} />
                      <NumberField k="Ast_mm2" fa="مساحت کل آرماتور طولی A_st" en="Total Longitudinal Steel A_st" unit="mm²" step={100} />
                      <NumberField k="c_na_mm" fa="عمق مفروض تار خنثی c" en="Trial Neutral Axis Depth c" unit="mm" step={10} />
                    </>
                  )}

                  {str('concreteMode') === 'rc_anchorage_service' && (
                    <>
                      <NumberField k="db_mm" fa="قطر میلگرد طولی d_b" en="Bar Diameter d_b" unit="mm" step={2} />
                      <NumberField k="fc_MPa" fa="مقاومت فشاری بتن f′c" en="Concrete f′c" unit="MPa" step={1} />
                      <NumberField k="fy_MPa" fa="تنش تسلیم میلگرد f_y" en="Rebar Yield f_y" unit="MPa" step={20} />
                      <NumberField k="psi_t" fa="ضریب موقعیت میلگرد ψ_t" en="Top-Bar Factor ψ_t" unit="" step={0.1} />
                      <NumberField k="psi_e" fa="ضریب پوشش اپوکسی ψ_e" en="Epoxy Coating Factor ψ_e" unit="" step={0.1} />
                      <NumberField k="confinement" fa="عامل محصورشدگی (c_b+K_tr)/d_b" en="Confinement Term" unit="" step={0.1} />
                      <NumberField k="Ig_1e6mm4" fa="ممان اینرسی خام مقطع I_g" en="Gross Moment of Inertia I_g" unit="×10⁶ mm⁴" step={100} />
                      <NumberField k="L_span_m" fa="طول دهانه تیر L" en="Beam Span L" unit="m" step={0.5} />
                      <NumberField k="w_ser_kNm" fa="بار گسترده سرویس ماندگار w" en="Sustained Service Load w" unit="kN/m" step={2} />
                      <NumberField k="xi_time" fa="ضریب وابسته به زمان خزش ξ" en="Time-Dependent Factor ξ" unit="" step={0.2} />
                      <NumberField k="rho_prime" fa="نسبت آرماتور فشاری ρ′" en="Compression Steel Ratio ρ′" unit="" step={0.001} />
                      <NumberField k="Pi_kN" fa="نیروی اولیه پیش‌تنیدگی P_i" en="Initial Prestress Force P_i" unit="kN" step={25} />
                      <NumberField k="ep_mm" fa="خروج از مرکزیت کابل e_p" en="Tendon Eccentricity e_p" unit="mm" step={10} />
                      <NumberField k="Ac_mm2" fa="سطح مقطع بتن پیش‌تنیده A_c" en="Prestress Concrete Area A_c" unit="mm²" step={5000} />
                    </>
                  )}
                </>
              )}

              {activeId === 'steel_lab' && (
                <>
                  <label className="block space-y-1.5 sm:col-span-2 lg:col-span-3">
                    <span className="text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3]">
                      {uiLang === 'fa' ? 'ماژول مهندسی سازه‌های فولادی' : 'Structural Steel Solver Mode'}
                    </span>
                    <LabModeSelect
                      value={str('steelMode') || 'tension_member'}
                      onChange={(e) => setVal('steelMode', e.target.value)}
                    >
                      <option value="tension_member">{uiLang === 'fa' ? '۱. عضو کششی، مقطع خالص و برش بلوکی' : '1. Tension Member & Block Shear'}</option>
                      <option value="compression_member">{uiLang === 'fa' ? '۲. عضو فشاری و منحنی کمانش ستون AISC' : '2. Compression Column Buckling (AISC)'}</option>
                      <option value="beam_ltb">{uiLang === 'fa' ? '۳. کمانش جانبی–پیچشی تیر (LTB) و برش جان' : '3. Beam Lateral-Torsional Buckling (LTB)'}</option>
                      <option value="bolted_weld">{uiLang === 'fa' ? '۴. اتصالات پیچی (برش/لهیدگی) و جوش گوشه' : '4. Bolted & Fillet-Welded Connections'}</option>
                      <option value="composite_plate">{uiLang === 'fa' ? '۵. تیرورق سخت‌کننده‌دار و ستون مرکب' : '5. Plate Girder Web & Composite Column'}</option>
                    </LabModeSelect>
                  </label>

                  <NumberField k="Fy_MPa" fa="تنش تسلیم فولاد F_y" en="Steel Yield Stress F_y" unit="MPa" step={10} />
                  <NumberField k="Fu_MPa" fa="مقاومت نهایی فولاد F_u" en="Steel Ultimate Stress F_u" unit="MPa" step={10} />
                  <NumberField k="E_GPa" fa="مدول ارتجاعی فولاد E" en="Steel Elastic Modulus E" unit="GPa" step={5} />

                  {(str('steelMode') === 'tension_member' || !str('steelMode')) && (
                    <>
                      <NumberField k="Ag_mm2" fa="مساحت ناخالص عضو A_g" en="Gross Area A_g" unit="mm²" step={100} />
                      <NumberField k="t_plate_mm" fa="ضخامت ورق/بال متصل t" en="Plate Thickness t" unit="mm" step={1} />
                      <NumberField k="n_bolts_sec" fa="تعداد سوراخ پیچ در مقطع خطی n" en="Bolts in Cross Section n" unit="" step={1} />
                      <NumberField k="d_bolt_mm" fa="قطر پیچ d_bolt" en="Bolt Diameter d_bolt" unit="mm" step={2} />
                      <NumberField k="U_lag" fa="ضریب تاخیر برشی U" en="Shear Lag Factor U" unit="" step={0.05} />
                      <NumberField k="Agv_mm2" fa="سطح برش ناخالص بلوکی A_gv" en="Gross Shear Area A_gv" unit="mm²" step={50} />
                      <NumberField k="Anv_mm2" fa="سطح برش خالص بلوکی A_nv" en="Net Shear Area A_nv" unit="mm²" step={50} />
                      <NumberField k="Ant_mm2" fa="سطح کشش خالص بلوکی A_nt" en="Net Tension Area A_nt" unit="mm²" step={50} />
                      <NumberField k="Ubs" fa="ضریب یکنواختی تنش بلوکی U_bs" en="Block Shear Uniformity U_bs" unit="" step={0.1} />
                      <NumberField k="Tu_kN" fa="نیروی کششی ضریب‌دار تقاضا T_u" en="Factored Tension Demand T_u" unit="kN" step={25} />
                    </>
                  )}

                  {str('steelMode') === 'compression_member' && (
                    <>
                      <NumberField k="Ag_mm2" fa="مساحت مقطع ستون A_g" en="Gross Column Area A_g" unit="mm²" step={100} />
                      <NumberField k="KL_m" fa="طول مؤثر کمانش KL" en="Effective Length KL" unit="m" step={0.2} />
                      <NumberField k="r_min_mm" fa="حداقل شعاع ژیراسیون r_min" en="Min Radius of Gyration r_min" unit="mm" step={2} />
                      <NumberField k="bf_mm" fa="عرض بال پروفیل b_f" en="Flange Width b_f" unit="mm" step={10} />
                      <NumberField k="tf_mm" fa="ضخامت بال پروفیل t_f" en="Flange Thickness t_f" unit="mm" step={0.5} />
                      <NumberField k="Pu_kN" fa="نیروی فشاری ضریب‌دار تقاضا P_u" en="Factored Axial Demand P_u" unit="kN" step={50} />
                    </>
                  )}

                  {str('steelMode') === 'beam_ltb' && (
                    <>
                      <NumberField k="Zx_1e3mm3" fa="مدول پلاستیک Z_x" en="Plastic Modulus Z_x" unit="×10³ mm³" step={20} />
                      <NumberField k="Sx_1e3mm3" fa="مدول الاستیک S_x" en="Elastic Modulus S_x" unit="×10³ mm³" step={20} />
                      <NumberField k="ry_mm" fa="شعاع ژیراسیون محور ضعیف r_y" en="Weak-Axis Radius r_y" unit="mm" step={2} />
                      <NumberField k="J_1e3mm4" fa="ثابت پیچشی J" en="Torsional Constant J" unit="×10³ mm⁴" step={20} />
                      <NumberField k="ho_mm" fa="فاصله بین مراکز دو بال h_o" en="Flange Centroid Dist. h_o" unit="mm" step={10} />
                      <NumberField k="rts_mm" fa="شعاع مؤثر LTB (r_ts)" en="Effective Radius r_ts" unit="mm" step={2} />
                      <NumberField k="Lb_m" fa="طول مهار نشده جانبی L_b" en="Unbraced Length L_b" unit="m" step={0.25} />
                      <NumberField k="Cb" fa="ضریب اصلاح گرادیان لنگر C_b" en="Moment Gradient Factor C_b" unit="" step={0.05} />
                      <NumberField k="d_beam_mm" fa="ارتفاع کل تیر d" en="Beam Depth d" unit="mm" step={10} />
                      <NumberField k="tw_mm" fa="ضخامت جان t_w" en="Web Thickness t_w" unit="mm" step={0.5} />
                      <NumberField k="Mu_kNm" fa="لنگر خمشی تقاضا M_u" en="Factored Moment M_u" unit="kN·m" step={10} />
                    </>
                  )}

                  {str('steelMode') === 'bolted_weld' && (
                    <>
                      <NumberField k="d_bolt_mm" fa="قطر اسمی پیچ d" en="Bolt Diameter d" unit="mm" step={2} />
                      <NumberField k="Fnv_MPa" fa="تنش برش اسمی پیچ F_nv" en="Bolt Nominal Shear F_nv" unit="MPa" step={10} />
                      <NumberField k="shear_planes" fa="تعداد صفحه برش (۱ یا ۲)" en="Shear Planes m" unit="" step={1} />
                      <NumberField k="N_bolts_tot" fa="تعداد کل پیچ‌های اتصال" en="Total Number of Bolts" unit="" step={1} />
                      <NumberField k="t_plate_mm" fa="ضخامت ورق متصل t" en="Connected Plate Thick t" unit="mm" step={1} />
                      <NumberField k="Lc_mm" fa="فاصله آزاد پارگی ورق L_c" en="Clear Tearout Dist. L_c" unit="mm" step={2} />
                      <NumberField k="Fexx_MPa" fa="مقاومت کششی الکترود F_EXX" en="Weld Electrode F_EXX" unit="MPa" step={10} />
                      <NumberField k="w_weld_mm" fa="اندازه ساق جوش گوشه w" en="Fillet Weld Leg w" unit="mm" step={1} />
                      <NumberField k="L_weld_mm" fa="طول کل مؤثر جوش L_w" en="Total Weld Length L_w" unit="mm" step={20} />
                      <NumberField k="Pu_kN" fa="نیروی برشی ضریب‌دار اتصال V_u" en="Applied Connection Shear V_u" unit="kN" step={20} />
                    </>
                  )}

                  {str('steelMode') === 'composite_plate' && (
                    <>
                      <NumberField k="hw_mm" fa="ارتفاع آزاد جان تیرورق h_w" en="Girder Web Depth h_w" unit="mm" step={50} />
                      <NumberField k="tw_mm" fa="ضخامت جان تیرورق t_w" en="Girder Web Thick t_w" unit="mm" step={1} />
                      <NumberField k="a_stiff_mm" fa="فاصله سخت‌کننده‌های عرضی a" en="Stiffener Spacing a" unit="mm" step={50} />
                      <NumberField k="bf_mm" fa="عرض ورق بال تیرورق b_f" en="Girder Flange Width b_f" unit="mm" step={20} />
                      <NumberField k="tf_mm" fa="ضخامت ورق بال تیرورق t_f" en="Girder Flange Thick t_f" unit="mm" step={2} />
                      <NumberField k="fc_MPa" fa="مقاومت فشاری بتن مرکب f′c" en="Composite Concrete f′c" unit="MPa" step={2} />
                      <NumberField k="As_comp_mm2" fa="سطح مقطع پروفیل فولادی ستون A_s" en="Steel Core Area A_s" unit="mm²" step={200} />
                      <NumberField k="Ac_mm2" fa="سطح مقطع هسته بتن ستون A_c" en="Concrete Core Area A_c" unit="mm²" step={5000} />
                      <NumberField k="Is_1e6mm4" fa="ممان اینرسی فولاد ستون مرکب I_s" en="Steel Inertia I_s" unit="×10⁶ mm⁴" step={10} />
                      <NumberField k="Ic_1e6mm4" fa="ممان اینرسی بتن ستون مرکب I_c" en="Concrete Inertia I_c" unit="×10⁶ mm⁴" step={100} />
                    </>
                  )}
                </>
              )}

              {activeId === 'seismic_lab' && (
                <>
                  <label className="block space-y-1.5 sm:col-span-2 lg:col-span-3">
                    <span className="text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3]">
                      {uiLang === 'fa' ? 'ماژول مهندسی زلزله و دینامیک سازه' : 'Earthquake & Structural Dynamics Mode'}
                    </span>
                    <LabModeSelect
                      value={str('seismicMode') || 'sdof_vibration'}
                      onChange={(e) => setVal('seismicMode', e.target.value)}
                    >
                      <option value="sdof_vibration">{uiLang === 'fa' ? '۱. سیستم یک درجه آزادی (SDOF) و تشدید DAF' : '1. SDOF Free/Forced Vibration & Resonance'}</option>
                      <option value="mdof_modal">{uiLang === 'fa' ? '۲. تحلیل مودال ۲طبقه MDOF و ترکیب SRSS' : '2. 2-Story MDOF Modal Eigenvalues & SRSS'}</option>
                      <option value="equiv_static">{uiLang === 'fa' ? '۳. طیف طرح و برش پایه استاتیکی معادل (ELF)' : '3. Design Spectrum & Equivalent Static ELF'}</option>
                      <option value="ductility_torsion">{uiLang === 'fa' ? '۴. شکل‌پذیری، ضریب رفتار Rμ و پیچش اتفاقی' : '4. Ductility μ, Rμ & Story Plan Torsion'}</option>
                      <option value="base_isolation_damping">{uiLang === 'fa' ? '۵. جداساز پایه لرزه‌ای (LRB) و میرایی معادل' : '5. Base Isolation LRB & Equivalent Damping'}</option>
                    </LabModeSelect>
                  </label>

                  {(str('seismicMode') === 'sdof_vibration' || !str('seismicMode')) && (
                    <>
                      <NumberField k="mass_t" fa="جرم مؤثر لرزه‌ای m" en="SDOF Mass m" unit="t (Mg)" step={5} />
                      <NumberField k="stiff_kNm" fa="سختی جانبی فنر سازه k" en="Lateral Stiffness k" unit="kN/m" step={500} />
                      <NumberField k="zeta_pct" fa="نسبت میرایی بحرانی ζ" en="Damping Ratio ζ" unit="%" step={0.5} />
                      <NumberField k="u0_mm" fa="تغییرمکان اولیه آزاد u₀" en="Initial Displacement u₀" unit="mm" step={2} />
                      <NumberField k="v0_mps" fa="سرعت اولیه آزاد v₀" en="Initial Velocity v₀" unit="m/s" step={0.05} />
                      <NumberField k="F0_kN" fa="دامنه نیروی هارمونیک F₀" en="Harmonic Force Amplitude F₀" unit="kN" step={10} />
                      <NumberField k="omega_exc_rads" fa="بسامد دایره‌ای تحریک ω" en="Forcing Frequency ω" unit="rad/s" step={0.5} />
                    </>
                  )}

                  {str('seismicMode') === 'mdof_modal' && (
                    <>
                      <NumberField k="m1_t" fa="جرم طبقه اول m₁" en="Story 1 Mass m₁" unit="t" step={10} />
                      <NumberField k="m2_t" fa="جرم طبقه دوم (بام) m₂" en="Story 2 Mass m₂" unit="t" step={10} />
                      <NumberField k="k1_kNm" fa="سختی برشی طبقه اول k₁" en="Story 1 Stiffness k₁" unit="kN/m" step={1000} />
                      <NumberField k="k2_kNm" fa="سختی برشی طبقه دوم k₂" en="Story 2 Stiffness k₂" unit="kN/m" step={1000} />
                      <NumberField k="Sa1_g" fa="شتاب طیفی مود اول Sa₁" en="Mode 1 Spectral Accel Sa₁" unit="g" step={0.05} />
                      <NumberField k="Sa2_g" fa="شتاب طیفی مود دوم Sa₂" en="Mode 2 Spectral Accel Sa₂" unit="g" step={0.05} />
                    </>
                  )}

                  {str('seismicMode') === 'equiv_static' && (
                    <>
                      <NumberField k="W_total_kN" fa="وزن مؤثر لرزه‌ای ساختمان W" en="Seismic Weight W" unit="kN" step={500} />
                      <NumberField k="H_m" fa="ارتفاع کل سازه از تراز پایه H" en="Building Height H" unit="m" step={1} />
                      <NumberField k="Ct_coeff" fa="ضریب تجربی دوره تناوب C_t" en="Empirical Coefficient C_t" unit="" step={0.005} />
                      <NumberField k="x_exp" fa="توان ارتفاع تجربی x" en="Height Exponent x" unit="" step={0.05} />
                      <NumberField k="PGA_g" fa="شتاب مبنای طرح منطقه A" en="Design Base Accel PGA (A)" unit="g" step={0.05} />
                      <NumberField k="T0_s" fa="دوره تناوب گوشه اول طیف T₀" en="Spectrum Corner T₀" unit="s" step={0.05} />
                      <NumberField k="Ts_s" fa="دوره تناوب انتهای فلات T_s" en="Spectrum Plateau End T_s" unit="s" step={0.05} />
                      <NumberField k="B_max" fa="حداکثر ضریب بازتاب طیف B_max" en="Max Spectral Factor B_max" unit="" step={0.1} />
                      <NumberField k="R_factor" fa="ضریب رفتار سازه R" en="Response Modification Factor R" unit="" step={0.5} />
                      <NumberField k="I_imp" fa="ضریب اهمیت ساختمان I" en="Importance Factor I" unit="" step={0.1} />
                    </>
                  )}

                  {str('seismicMode') === 'ductility_torsion' && (
                    <>
                      <NumberField k="Vy_kN" fa="برش تسلیم سازه V_y" en="Yield Base Shear V_y" unit="kN" step={100} />
                      <NumberField k="Ve_el_kN" fa="تقاضای برش الاستیک V_e" en="Elastic Base Shear Demand V_e" unit="kN" step={200} />
                      <NumberField k="delta_y_mm" fa="تغییرمکان تسلیم δ_y" en="Yield Displacement δ_y" unit="mm" step={2} />
                      <NumberField k="delta_u_mm" fa="تغییرمکان نهایی هدف δ_u" en="Ultimate Displacement δ_u" unit="mm" step={5} />
                      <NumberField k="T_struct_s" fa="زمان تناوب بنیادی سازه T" en="Fundamental Period T" unit="s" step={0.05} />
                      <NumberField k="B_plan_m" fa="بعد پلان عمود بر زلزله B" en="Plan Dimension B_plan" unit="m" step={1} />
                      <NumberField k="e_inherent_m" fa="برون‌مرکزیت ذاتی (فاصله CM و CR)" en="Inherent Eccentricity e" unit="m" step={0.2} />
                      <NumberField k="V_story_kN" fa="برش طبقه جهت لنگر پیچشی V" en="Story Shear V_story" unit="kN" step={100} />
                    </>
                  )}

                  {str('seismicMode') === 'base_isolation_damping' && (
                    <>
                      <NumberField k="W_super_kN" fa="وزن روسازه روی جداسازها W" en="Superstructure Weight W" unit="kN" step={500} />
                      <NumberField k="Kd_kNm" fa="سختی پس‌تسلیم جداساز K_d" en="Post-Yield Stiffness K_d" unit="kN/m" step={250} />
                      <NumberField k="Qy_kN" fa="نیروی تسلیم مشخصه هسته سربی Q_y" en="Characteristic Strength Q_y" unit="kN" step={20} />
                      <NumberField k="D_design_mm" fa="جابه‌جایی طرح جداساز D" en="Design Isolator Displacement D" unit="mm" step={10} />
                      <NumberField k="zeta_sup_pct" fa="میرایی اضافی میراگر/روسازه" en="Supplemental Damping Ratio" unit="%" step={1} />
                    </>
                  )}
                </>
              )}

              {activeId === 'water_env_lab' && (
                <>
                  <label className="block space-y-1.5 sm:col-span-2 lg:col-span-3">
                    <span className="text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3]">
                      {uiLang === 'fa' ? 'ماژول مهندسی آب و محیط زیست' : 'Water & Environmental Solver Mode'}
                    </span>
                    <LabModeSelect
                      value={str('waterMode') || 'pipe_hydraulics'}
                      onChange={(e) => setVal('waterMode', e.target.value)}
                    >
                      <option value="pipe_hydraulics">{uiLang === 'fa' ? '۱. جریان تحت فشار لوله (دارسی–ویسباخ و هیزن–ویلیامز)' : '1. Pipe Hydraulics (Darcy-Weisbach & Hazen-Williams)'}</option>
                      <option value="open_channel">{uiLang === 'fa' ? '۲. جریان در کانال باز ذوزنقه‌ای (مانینگ و فرود)' : '2. Open-Channel Flow (Manning & Froude)'}</option>
                      <option value="hydrology_structures">{uiLang === 'fa' ? '۳. هیدرولوژی (منطقی/کرپیچ) و جهش هیدرولیکی' : '3. Hydrology (Rational/Kirpich) & Hydraulic Jump'}</option>
                      <option value="water_treatment">{uiLang === 'fa' ? '۴. تصفیه‌خانه آب: حوض ته‌نشینی (SOR) و اختلاط سریع G' : '4. Water Treatment: Clarifier SOR & Rapid-Mix G'}</option>
                      <option value="wastewater_bod">{uiLang === 'fa' ? '۵. فاضلاب و محیط زیست: BOD و منحنی DO استریتر–فلپس' : '5. Wastewater BOD & Streeter-Phelps DO Sag'}</option>
                      <option value="gvf_specific_energy">{uiLang === 'fa' ? '۶. هیدرولیک پیشرفته: انرژی مخصوص E(y)، عمق بحرانی و پروفیل GVF' : '6. Hydraulics: Specific Energy E(y), y_c / y_n & GVF Profiles'}</option>
                      <option value="hardy_cross_network">{uiLang === 'fa' ? '۷. هیدرولیک شبکه: هاردی‌کراس ۲حلقه‌ای و ضربه قوچ ژوکوفسکی' : '7. Pipe Network: 2-Loop Hardy-Cross & Joukowsky Water Hammer'}</option>
                    </LabModeSelect>
                  </label>

                  {(str('waterMode') === 'pipe_hydraulics' || !str('waterMode')) && (
                    <>
                      <NumberField k="D_mm" fa="قطر داخلی لوله D" en="Internal Pipe Diameter D" unit="mm" step={25} />
                      <NumberField k="L_m" fa="طول مسیر لوله L" en="Pipe Length L" unit="m" step={25} />
                      <NumberField k="Q_Ls" fa="دبی عبوری لوله Q" en="Flow Discharge Q" unit="L/s" step={5} />
                      <NumberField k="eps_mm" fa="زبری مطلق جدار لوله ε" en="Absolute Roughness ε" unit="mm" step={0.01} />
                      <NumberField k="nu_1e6m2s" fa="ویسکوزیته سینماتیک آب ν" en="Kinematic Viscosity ν" unit="×10⁻⁶ m²/s" step={0.05} />
                      <NumberField k="C_hw" fa="ضریب زبری هیزن–ویلیامز C" en="Hazen-Williams Coeff C" unit="" step={5} />
                      <NumberField k="sumK_minor" fa="مجموع ضرایب افت موضعی ∑K" en="Minor Loss Sum ∑K" unit="" step={0.5} />
                    </>
                  )}

                  {str('waterMode') === 'open_channel' && (
                    <>
                      <NumberField k="b_m" fa="عرض کف کانال b" en="Channel Bottom Width b" unit="m" step={0.25} />
                      <NumberField k="y_m" fa="عمق نرمال جریان y" en="Flow Depth y" unit="m" step={0.1} />
                      <NumberField k="z_side" fa="شیب دیواره کناری (z افقی به ۱ قائم)" en="Side Slope z (zH:1V)" unit="" step={0.25} />
                      <NumberField k="S0_slope" fa="شیب طولی بستر کانال S₀" en="Bed Slope S₀" unit="m/m" step={0.0002} />
                      <NumberField k="n_manning" fa="ضریب زبری مانینگ n" en="Manning Roughness n" unit="" step={0.001} />
                    </>
                  )}

                  {str('waterMode') === 'hydrology_structures' && (
                    <>
                      <NumberField k="C_runoff" fa="ضریب رواناب سطح حوضه C" en="Rational Runoff Coeff C" unit="" step={0.05} />
                      <NumberField k="i_mmhr" fa="شدت بارش طرح i" en="Rainfall Intensity i" unit="mm/hr" step={5} />
                      <NumberField k="A_ha" fa="مساحت حوضه آبریز A" en="Watershed Area A" unit="ha" step={2} />
                      <NumberField k="L_watershed_m" fa="طول آبراهه اصلی حوضه L" en="Main Channel Length L" unit="m" step={50} />
                      <NumberField k="S_basin" fa="شیب متوسط حوضه S" en="Basin Average Slope S" unit="m/m" step={0.005} />
                      <NumberField k="y1_jump_m" fa="عمق جریان بالادست جهش y₁" en="Upstream Jump Depth y₁" unit="m" step={0.05} />
                      <NumberField k="v1_jump_mps" fa="سرعت جریان بالادست جهش V₁" en="Upstream Velocity V₁" unit="m/s" step={0.2} />
                    </>
                  )}

                  {str('waterMode') === 'water_treatment' && (
                    <>
                      <NumberField k="Q_m3d" fa="دبی روزانه تصفیه‌خانه Q" en="Plant Flow Rate Q" unit="m³/day" step={500} />
                      <NumberField k="L_tank_m" fa="طول حوض ته‌نشینی L" en="Clarifier Length L" unit="m" step={2} />
                      <NumberField k="W_tank_m" fa="عرض حوض ته‌نشینی W" en="Clarifier Width W" unit="m" step={0.5} />
                      <NumberField k="H_tank_m" fa="عمق مفید حوض ته‌نشینی H" en="Clarifier Depth H" unit="m" step={0.2} />
                      <NumberField k="P_mix_W" fa="توان همزن اختلاط سریع P" en="Rapid-Mix Power P" unit="W" step={100} />
                      <NumberField k="V_rapid_m3" fa="حجم مخزن اختلاط سریع V" en="Rapid-Mix Volume V" unit="m³" step={0.5} />
                      <NumberField k="mu_mPas" fa="ویسکوزیته دینامیکی آب μ" en="Dynamic Viscosity μ" unit="mPa·s" step={0.05} />
                    </>
                  )}

                  {str('waterMode') === 'wastewater_bod' && (
                    <>
                      <NumberField k="BOD5_mgL" fa="BOD₅ مخلوط ابتدایی رودخانه" en="Initial River BOD₅" unit="mg/L" step={10} />
                      <NumberField k="k_bod_d" fa="ثابت سرعت BOD آزمایشگاهی k" en="BOD Decay Rate k" unit="day⁻¹" step={0.02} />
                      <NumberField k="k_d_d" fa="ضریب اکسیژن‌خواهی رودخانه k_d" en="Deoxygenation Rate k_d" unit="day⁻¹" step={0.02} />
                      <NumberField k="k_r_d" fa="ضریب هوادهی مجدد رودخانه k_r" en="Reaeration Rate k_r" unit="day⁻¹" step={0.05} />
                      <NumberField k="DO_sat_mgL" fa="اکسیژن محلول اشباع DO_sat" en="Saturation DO_sat" unit="mg/L" step={0.2} />
                      <NumberField k="DO0_mgL" fa="اکسیژن محلول اولیه DO₀" en="Initial Mix DO₀" unit="mg/L" step={0.2} />
                      <NumberField k="t_travel_d" fa="زمان حرکت آب تا ایستگاه هدف t" en="Downstream Travel Time t" unit="day" step={0.2} />
                      <NumberField k="BOD_out_mgL" fa="BOD₅ خروجی تصفیه‌خانه" en="Effluent BOD₅" unit="mg/L" step={2} />
                    </>
                  )}

                  {str('waterMode') === 'gvf_specific_energy' && (
                    <>
                      <NumberField k="Q_gvf_m3s" fa="دبی طراحی کانال Q" en="Channel Discharge Q" unit="m³/s" step={0.5} />
                      <NumberField k="b_m" fa="عرض کف کانال b" en="Channel Bottom Width b" unit="m" step={0.25} />
                      <NumberField k="z_side" fa="شیب دیواره کناری z (zH:1V)" en="Side Slope z (zH:1V)" unit="" step={0.25} />
                      <NumberField k="S0_slope" fa="شیب بستر کانال S₀" en="Bed Slope S₀" unit="m/m" step={0.0002} />
                      <NumberField k="n_manning" fa="ضریب زبری مانینگ n" en="Manning Roughness n" unit="" step={0.001} />
                      <NumberField k="y_ctrl_m" fa="عمق کنترلی جریان y (برای طبقه‌بندی GVF)" en="Control Depth y (GVF Classification)" unit="m" step={0.1} />
                    </>
                  )}

                  {str('waterMode') === 'hardy_cross_network' && (
                    <>
                      <NumberField k="Q_in_Ls" fa="دبی کل ورودی به شبکه حلقوی (Q)" en="Total Network Inflow (Q)" unit="L/s" step={10} />
                      <NumberField k="D_main_mm" fa="قطر لوله‌های اصلی حلقه اول (D₁)" en="Primary Ring Diameter (D₁)" unit="mm" step={25} />
                      <NumberField k="D_branch_mm" fa="قطر لوله‌های فرعی و مشترک (D₂)" en="Secondary & Shared Pipe Diameter (D₂)" unit="mm" step={25} />
                      <NumberField k="L_loop_m" fa="طول مبنای اضلاع حلقه (L)" en="Loop Side Base Length (L)" unit="m" step={25} />
                      <NumberField k="C_hw" fa="ضریب هیزن–ویلیامز لوله‌ها (C)" en="Hazen-Williams Coeff (C)" unit="" step={5} />
                      <NumberField k="c_wave_mps" fa="سرعت موج ضربه قوچ (c)" en="Water Hammer Celerity (c)" unit="m/s" step={25} />
                      <NumberField k="t_close_s" fa="زمان بستن شیر انتهایی (t)" en="Valve Closure Time (t)" unit="s" step={0.2} />
                    </>
                  )}
                </>
              )}

              {activeId === 'surveying_lab' && (
                <>
                  <label className="block space-y-1.5 sm:col-span-2 lg:col-span-3">
                    <span className="text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3]">
                      {uiLang === 'fa' ? 'ماژول نقشه‌برداری و ژئوماتیک' : 'Surveying & Geomatics Mode'}
                    </span>
                    <LabModeSelect
                      value={str('surveyingMode') || 'diff_leveling'}
                      onChange={(e) => setVal('surveyingMode', e.target.value)}
                    >
                      <option value="diff_leveling">{uiLang === 'fa' ? '۱. ترازیابی تفاضلی، کنترل خطای بست و تعدیل' : '1. Differential Leveling & Closure Check'}</option>
                      <option value="traverse_coords">{uiLang === 'fa' ? '۲. پیمایش بسته، مختصات و دقت نسبی باودیچ' : '2. Closed Traverse & Linear Misclosure'}</option>
                      <option value="route_curves">{uiLang === 'fa' ? '۳. پیاده‌سازی قوس دایره‌ای مسیر و زوایای انحراف' : '3. Circular Curve Elements & Stakeout'}</option>
                      <option value="earthwork_volume">{uiLang === 'fa' ? '۴. حجم عملیات خاکی منشوری و تبدیل BCM/LCM/CCM' : '4. Prismoidal Earthwork & Swell/Shrink'}</option>
                      <option value="gnss_photogram">{uiLang === 'fa' ? '۵. فتوگرامتری پهپادی (GSD) و دقت خط مبنای GNSS' : '5. UAV Photogrammetry GSD & GNSS RMSE'}</option>
                    </LabModeSelect>
                  </label>

                  {(str('surveyingMode') === 'diff_leveling' || !str('surveyingMode')) && (
                    <>
                      <NumberField k="BM_A_m" fa="تراز بنچمارک مبدأ H_A" en="Benchmark A Elevation" unit="m" step={0.1} />
                      <NumberField k="sum_BS_m" fa="مجموع قرائت‌های عقب ∑BS" en="Sum of Backsights ∑BS" unit="m" step={0.05} />
                      <NumberField k="sum_FS_m" fa="مجموع قرائت‌های جلو ∑FS" en="Sum of Foresights ∑FS" unit="m" step={0.05} />
                      <NumberField k="true_BM_B_m" fa="تراز معلوم بنچمارک پایانی H_B" en="Known Benchmark B Elev." unit="m" step={0.1} />
                      <NumberField k="dist_km" fa="طول کل مسیر ترازیابی K" en="Leveling Loop Length K" unit="km" step={0.2} />
                      <NumberField k="allow_k_mm" fa="ضریب دقت مجاز آیین‌نامه k" en="Allowable Factor k" unit="mm/√km" step={1} />
                    </>
                  )}

                  {str('surveyingMode') === 'traverse_coords' && (
                    <>
                      <NumberField k="N_start" fa="مختصات شمالی ایستگاه شروع N₀" en="Start Northing N₀" unit="m" step={10} />
                      <NumberField k="E_start" fa="مختصات شرقی ایستگاه شروع E₀" en="Start Easting E₀" unit="m" step={10} />
                      <NumberField k="az1_deg" fa="آزیموت ضلع اول α₁" en="Leg 1 Azimuth α₁" unit="deg" step={1} />
                      <NumberField k="d1_m" fa="طول ضلع اول D₁" en="Leg 1 Distance D₁" unit="m" step={5} />
                      <NumberField k="az2_deg" fa="آزیموت ضلع دوم α₂" en="Leg 2 Azimuth α₂" unit="deg" step={1} />
                      <NumberField k="d2_m" fa="طول ضلع دوم D₂" en="Leg 2 Distance D₂" unit="m" step={5} />
                      <NumberField k="az3_deg" fa="آزیموت ضلع سوم α₃" en="Leg 3 Azimuth α₃" unit="deg" step={1} />
                      <NumberField k="d3_m" fa="طول ضلع سوم D₃" en="Leg 3 Distance D₃" unit="m" step={5} />
                    </>
                  )}

                  {str('surveyingMode') === 'route_curves' && (
                    <>
                      <NumberField k="R_m" fa="شعاع قوس دایره‌ای مسیر R" en="Circular Curve Radius R" unit="m" step={10} />
                      <NumberField k="Delta_deg" fa="زاویه انحراف کل مماس‌ها Δ" en="Deflection Angle Δ" unit="deg" step={1} />
                      <NumberField k="PI_stat_m" fa="کیلومتراژ راس تقاطع PI" en="PI Station" unit="m" step={10} />
                      <NumberField k="chord_sub_m" fa="گام طولی پیاده‌سازی وتر l" en="Stakeout Sub-Chord Step" unit="m" step={5} />
                    </>
                  )}

                  {str('surveyingMode') === 'earthwork_volume' && (
                    <>
                      <NumberField k="A1_m2" fa="سطح مقطع عرضی ابتدایی A₁" en="End Area A₁" unit="m²" step={2} />
                      <NumberField k="A2_m2" fa="سطح مقطع عرضی انتهایی A₂" en="End Area A₂" unit="m²" step={2} />
                      <NumberField k="Am_m2" fa="سطح مقطع میانی A_m در L/2" en="Mid-Section Area A_m" unit="m²" step={2} />
                      <NumberField k="L_seg_m" fa="فاصله بین دو پروفیل عرضی L" en="Station Interval L" unit="m" step={5} />
                      <NumberField k="swell_pct" fa="درصد تورم خاک پس از گودبرداری" en="Soil Swell Factor" unit="%" step={2} />
                      <NumberField k="shrink_pct" fa="درصد جمع‌شدگی پس از تراکم" en="Compaction Shrinkage" unit="%" step={2} />
                    </>
                  )}

                  {str('surveyingMode') === 'gnss_photogram' && (
                    <>
                      <NumberField k="f_mm" fa="فاصله کانونی دوربین f" en="Camera Focal Length f" unit="mm" step={1} />
                      <NumberField k="H_agl_m" fa="ارتفاع پرواز پهپاد بالای زمین H" en="Flying Height AGL H" unit="m" step={10} />
                      <NumberField k="h_obj_m" fa="ارتفاع عارضه یا ساختمان h" en="Object/Building Height h" unit="m" step={2} />
                      <NumberField k="r_img_mm" fa="فاصله شعاعی عارضه روی حسگر r" en="Radial Image Offset r" unit="mm" step={0.5} />
                      <NumberField k="px_um" fa="اندازه پیکسل حسگر دوربین" en="Sensor Pixel Pitch" unit="μm" step={0.1} />
                      <NumberField k="base_km" fa="طول خط مبنای ایستگاه GNSS" en="GNSS Baseline Length D" unit="km" step={1} />
                      <NumberField k="gnss_a_mm" fa="خطای ثابت دستگاه گیرنده a" en="Receiver Constant Error a" unit="mm" step={0.5} />
                      <NumberField k="gnss_b_ppm" fa="خطای وابسته به طول خط مبنا b" en="Baseline Scale Error b" unit="ppm" step={0.2} />
                    </>
                  )}
                </>
              )}

              {activeId === 'construction_lab' && (
                <>
                  <label className="block space-y-1.5 sm:col-span-2 lg:col-span-3">
                    <span className="text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3]">
                      {uiLang === 'fa' ? 'ماژول مدیریت ساخت، زمان‌بندی و متره' : 'Construction Management Mode'}
                    </span>
                    <LabModeSelect
                      value={str('constructionMode') || 'cpm_pert'}
                      onChange={(e) => setVal('constructionMode', e.target.value)}
                    >
                      <option value="cpm_pert">{uiLang === 'fa' ? '۱. زمان‌بندی شبکه‌ای CPM/PERT و احتمال تکمیل' : '1. CPM Float & PERT Completion Probability'}</option>
                      <option value="earned_value">{uiLang === 'fa' ? '۲. کنترل پروژه ارزش کسب‌شده (CPI، SPI و EAC)' : '2. Earned Value Management (EVM)'}</option>
                      <option value="takeoff_concrete">{uiLang === 'fa' ? '۳. متره دقیق بتن، قالب‌بندی و میلگرد اسکلت' : '3. Concrete, Formwork & Rebar Take-Off'}</option>
                      <option value="equipment_prod">{uiLang === 'fa' ? '۴. بهره‌وری ماشین‌آلات خاکی و بالانس ناوگان' : '4. Equipment Fleet Productivity & Cycle'}</option>
                      <option value="safety_qc">{uiLang === 'fa' ? '۵. ایمنی کارگاه HSE (TRIR/LTIFR) و QC بتن ACI 214' : '5. HSE Safety Rates & ACI 214 Concrete QC'}</option>
                    </LabModeSelect>
                  </label>

                  {(str('constructionMode') === 'cpm_pert' || !str('constructionMode')) && (
                    <>
                      <NumberField k="t_opt" fa="مدت خوش‌بینانه فعالیت t_o" en="Optimistic Duration t_o" unit="day" step={1} />
                      <NumberField k="t_likely" fa="مدت محتمل‌ترین فعالیت t_m" en="Most Likely Duration t_m" unit="day" step={1} />
                      <NumberField k="t_pess" fa="مدت بدبینانه فعالیت t_p" en="Pessimistic Duration t_p" unit="day" step={1} />
                      <NumberField k="ES_day" fa="شروع زودهنگام فعالیت ES" en="Early Start ES" unit="day" step={1} />
                      <NumberField k="LS_day" fa="شروع دیرهنگام فعالیت LS" en="Late Start LS" unit="day" step={1} />
                      <NumberField k="path_mean_days" fa="میانگین مدت کل مسیر بحرانی" en="Critical Path Mean" unit="day" step={2} />
                      <NumberField k="path_sd_days" fa="انحراف معیار مسیر بحرانی σ" en="Path Std. Deviation σ" unit="day" step={0.5} />
                      <NumberField k="target_days" fa="مدت زمان هدف قراردادی T" en="Target Contract Date T" unit="day" step={1} />
                    </>
                  )}

                  {str('constructionMode') === 'earned_value' && (
                    <>
                      <NumberField k="BAC_k" fa="بودجه کل مصوب پروژه BAC" en="Budget at Completion BAC" unit="k-unit" step={50} />
                      <NumberField k="PV_k" fa="ارزش برنامه‌ریزی‌شده تا تاریخ گزارش PV" en="Planned Value PV" unit="k-unit" step={20} />
                      <NumberField k="EV_k" fa="ارزش کسب‌شده کار انجام‌شده EV" en="Earned Value EV" unit="k-unit" step={20} />
                      <NumberField k="AC_k" fa="هزینه واقعی صرف‌شده AC" en="Actual Cost AC" unit="k-unit" step={20} />
                    </>
                  )}

                  {str('constructionMode') === 'takeoff_concrete' && (
                    <>
                      <NumberField k="n_cols" fa="تعداد ستون‌های هم‌تیپ طبقه" en="Number of Columns" unit="" step={1} />
                      <NumberField k="b_col_m" fa="عرض مقطع ستون b" en="Column Width b" unit="m" step={0.05} />
                      <NumberField k="h_col_m" fa="طول مقطع ستون h" en="Column Depth h" unit="m" step={0.05} />
                      <NumberField k="H_col_m" fa="ارتفاع خالص بتن‌ریزی ستون H" en="Column Height H" unit="m" step={0.1} />
                      <NumberField k="L_beam_tot_m" fa="مجموع طول خالص تیرهای سقف" en="Total Beam Length" unit="m" step={5} />
                      <NumberField k="b_beam_m" fa="عرض مقطع تیر b" en="Beam Width" unit="m" step={0.05} />
                      <NumberField k="d_beam_m" fa="ارتفاع آزاد تیر زیر دال d" en="Beam Stem Depth" unit="m" step={0.05} />
                      <NumberField k="rebar_kg_m3" fa="شاخص مصرف آرماتور در بتن" en="Rebar Intensity" unit="kg/m³" step={5} />
                      <NumberField k="waste_pct" fa="درصد پرت بتن در سفارش بچینگ" en="Concrete Waste Allowance" unit="%" step={0.5} />
                    </>
                  )}

                  {str('constructionMode') === 'equipment_prod' && (
                    <>
                      <NumberField k="bucket_m3" fa="حجم اسمی باکت بیل مکانیکی" en="Bucket Heaped Capacity" unit="m³" step={0.1} />
                      <NumberField k="fill_factor" fa="ضریب پرشدگی باکت" en="Bucket Fill Factor" unit="" step={0.05} />
                      <NumberField k="cycle_sec" fa="زمان هر چرخه بارگیری بیل" en="Excavator Cycle Time" unit="sec" step={1} />
                      <NumberField k="eff_min_hr" fa="راندمان کار مفید در ساعت" en="Job Efficiency" unit="min/hr" step={2} />
                      <NumberField k="swell_pct" fa="درصد تورم خاک حفاری‌شده" en="Soil Swell Factor" unit="%" step={2} />
                      <NumberField k="truck_cap_m3" fa="ظرفیت بارگیری هر کمپرسی" en="Haul Truck Capacity" unit="m³" step={1} />
                      <NumberField k="haul_round_min" fa="زمان رفت‌وآمد و تخلیه کامیون" en="Truck Haul+Dump Time" unit="min" step={1} />
                    </>
                  )}

                  {str('constructionMode') === 'safety_qc' && (
                    <>
                      <NumberField k="hours_worked" fa="کل نفر-ساعت کارکرد کارگاه" en="Total Man-Hours Worked" unit="hr" step={10000} />
                      <NumberField k="recordables" fa="تعداد حوادث قابل ثبت OSHA" en="OSHA Recordable Cases" unit="" step={1} />
                      <NumberField k="lost_time_cases" fa="تعداد حوادث منجر به اتلاف روز کاری" en="Lost-Time Cases" unit="" step={1} />
                      <NumberField k="fc_spec_MPa" fa="مقاومت مشخصه طرح بتن f′c" en="Specified Strength f′c" unit="MPa" step={2} />
                      <NumberField k="mean_fc_MPa" fa="میانگین نتایج آزمایش ۲۸ روزه" en="Sample Mean Strength" unit="MPa" step={0.5} />
                      <NumberField k="std_dev_MPa" fa="انحراف معیار نمونه‌های کارگاه s" en="Sample Std. Deviation s" unit="MPa" step={0.2} />
                    </>
                  )}
                </>
              )}

              {activeId === 'special_structures_lab' && (
                <>
                  <label className="block space-y-1.5 sm:col-span-2 lg:col-span-3">
                    <span className="text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3]">
                      {uiLang === 'fa' ? 'ماژول سازه‌های خاص (پل، تونل، برج، دریا و پوسته)' : 'Special Structures Module'}
                    </span>
                    <LabModeSelect
                      value={str('specialMode') || 'bridge_girder'}
                      onChange={(e) => setVal('specialMode', e.target.value)}
                    >
                      <option value="bridge_girder">{uiLang === 'fa' ? '۱. پل‌سازی: بار متحرک HL-93، توزیع عرضی و Strength I' : '1. Bridge Girder: HL-93 Truck + Impact & Distribution'}</option>
                      <option value="tunnel_rock_support">{uiLang === 'fa' ? '۲. تونل: شاخص سنگ Q بارتون و فشار آستر حلقوی' : '2. Tunnel: Barton Q-System & Liner Hoop Stress'}</option>
                      <option value="tall_building_wind">{uiLang === 'fa' ? '۳. برج بلند: خیز خمشی–برشی باد و پایداری P-Delta' : '3. Tall Building: Wind Drift & P-Delta Stability'}</option>
                      <option value="offshore_coastal">{uiLang === 'fa' ? '۴. دریا و سواحل: موج خطی اری و نیروی موریسون شمع' : '4. Offshore & Coastal: Airy Wave & Morison Force'}</option>
                      <option value="shell_cable_spatial">{uiLang === 'fa' ? '۵. پوسته کروی، گنبد و کابل سهموی دهانه‌بلند' : '5. Thin Shell Dome Buckling & Parabolic Cable'}</option>
                    </LabModeSelect>
                  </label>

                  {(str('specialMode') === 'bridge_girder' || !str('specialMode')) && (
                    <>
                      <NumberField k="L_span_m" fa="طول دهانه پل ساده L" en="Simple Span Length L" unit="m" step={1} />
                      <NumberField k="S_girder_m" fa="فاصله محور تا محور شاه‌تیرها S" en="Girder Spacing S" unit="m" step={0.1} />
                      <NumberField k="w_dead_kNm" fa="بار مرده گسترده هر شاه‌تیر w_DC" en="Girder Dead Load w_DC" unit="kN/m" step={1} />
                      <NumberField k="w_lane_kNm" fa="بار خطی ترافیک HL-93" en="Design Lane Load" unit="kN/m" step={0.1} />
                      <NumberField k="P_axle_heavy_kN" fa="بار محور سنگین کامیون HL-93" en="Heavy Truck Axle Load" unit="kN" step={5} />
                      <NumberField k="IM_pct" fa="ضریب ضربه دینامیکی کامیون IM" en="Dynamic Load Allowance IM" unit="%" step={1} />
                      <NumberField k="df_moment" fa="ضریب توزیع عرضی لنگر DF" en="Girder Moment Distribution DF" unit="" step={0.02} />
                      <div className="sm:col-span-2 lg:col-span-3 rounded-xl border border-[#0065CF]/20 bg-[#F2F8FF]/80 dark:bg-[#122436] px-3 py-2 text-[11px] leading-relaxed text-[#2D4A63] dark:text-[#C8D9E8] space-y-1">
                        <div className="font-bold text-[#102B42] dark:text-white">
                          {uiLang === 'fa'
                            ? 'نقشهٔ ورودی ← خروجی و فرض‌های حالت bridge_girder:'
                            : 'Input → Output Map & Scope Notes (bridge_girder):'}
                        </div>
                        <p>
                          {uiLang === 'fa'
                            ? '• L همهٔ ۵ خروجی را تغییر می‌دهد · w_DC فقط M_DC، M_u و V_DC را تغییر می‌دهد · w_lane، IM (فقط روی کامیون) و DF روی M_LL+IM و M_u اثر می‌گذارند · P_heavy لنگر کامیون ۳محوره (فاصله ثابت ۴.۳+۴.۳ m) را مقیاس می‌کند · S فقط برای هشدار عرض دال (S > 4.2 m) است و DF یا w_DC را خودکار تغییر نمی‌دهد.'
                            : '• L drives all 5 outputs · w_DC drives M_DC, M_u, V_DC · w_lane, IM (truck only), and DF drive M_LL+IM & M_u · P_heavy scales the 3-axle truck (fixed 4.3+4.3 m spacing) · S checks the S > 4.2 m warning only and does NOT auto-recompute DF or w_DC.'}
                        </p>
                        <p className="text-[#476177] dark:text-[#9CB2C2]">
                          {uiLang === 'fa'
                            ? 'توجه: M_u جمع کران بالای بیشینه‌های جداگانه (1.25DC + 1.75LL، بدون فیلد جداگانه DW و بدون تاندم در دهانه‌های کوتاه‌تر از ۱۱.۷ m) برای دهانه ساده است؛ برای دهانه پیوسته از قاب دوبعدی (frame_2d) استفاده کنید.'
                            : 'Scope: M_u is the conservative separate-peak envelope upper bound (1.25DC + 1.75LL, no separate DW or Tandem check for L < 11.7 m) on a simple span; compare continuous spans in Frame 2D.'}
                        </p>
                      </div>
                    </>
                  )}

                  {str('specialMode') === 'tunnel_rock_support' && (
                    <>
                      <NumberField k="RQD_pct" fa="شاخص کیفیت مغزه سنگ RQD" en="Rock Quality Designation RQD" unit="%" step={2} />
                      <NumberField k="Jn" fa="ضریب تعداد دسته‌درزه‌ها Jn" en="Joint Set Number Jn" unit="" step={1} />
                      <NumberField k="Jr" fa="ضریب زبری سطوح درزه Jr" en="Joint Roughness Jr" unit="" step={0.5} />
                      <NumberField k="Ja" fa="ضریب هوازدگی و پرشدگی Ja" en="Joint Alteration Ja" unit="" step={0.5} />
                      <NumberField k="Jw" fa="ضریب کاهش آب زیرزمینی Jw" en="Joint Water Factor Jw" unit="" step={0.05} />
                      <NumberField k="SRF" fa="ضریب کاهش تنش برجا SRF" en="Stress Reduction Factor SRF" unit="" step={0.5} />
                      <NumberField k="B_span_m" fa="عرض دهانه حفاری تونل B" en="Tunnel Span B" unit="m" step={0.5} />
                      <NumberField k="ESR" fa="نسبت کاربری نگهداری ESR" en="Excavation Support Ratio ESR" unit="" step={0.1} />
                      <NumberField k="t_liner_mm" fa="ضخامت آستر شاتکریت/بتن t" en="Concrete Liner Thickness t" unit="mm" step={20} />
                      <NumberField k="fc_liner_MPa" fa="مقاومت فشاری بتن آستر f′c" en="Liner Concrete f′c" unit="MPa" step={2} />
                      <div className="sm:col-span-2 lg:col-span-3 rounded-xl border border-amber-500/25 bg-amber-50/75 dark:bg-amber-950/25 px-3 py-2 text-[11px] leading-relaxed text-[#3F2E14] dark:text-amber-100/90 space-y-1">
                        <div className="font-bold text-[#2D1F0B] dark:text-amber-200">
                          {uiLang === 'fa'
                            ? 'مرز کاربرد و محدودیت‌های تجربی حالت tunnel_rock_support (سامانهٔ Q بارتون):'
                            : 'Empirical Scope & Limitations (tunnel_rock_support — Barton Q-System):'}
                        </div>
                        <p>
                          {uiLang === 'fa'
                            ? '• فقط برای توده‌سنگ‌های درزه‌دار (Rock Mass) معتبر است؛ برای گودبرداری و ایستگاه‌های زیرزمینی در خاک آبرفتی به درس CE-998 (سازه‌های زیرزمینی) مراجعه کنید · در رابطهٔ P_roof، دو پارامتر Jn (توان +5/6) و Jr (توان -4/3) علاوه بر Q به‌طور مستقیم نیز اثر می‌گذارند.'
                            : '• Valid for jointed rock masses ONLY — do NOT apply Q-System to soil cut-and-cover stations (see standalone lesson CE-998) · In P_roof, Jn (+5/6 power) and Jr (-4/3 power) enter both inside Q and directly outside.'}
                        </p>
                        <p className="text-[#5C4522] dark:text-amber-200/80">
                          {uiLang === 'fa'
                            ? 'توجه: ضریب اطمینان FS فقط برای فشار محوری حلقوی یکنواخت (T = P·B/2) محاسبه می‌شود و لنگر خمشی ناشی از گوهٔ نامتقارن، برش یا کمانش موضعی پوستهٔ شاتکریت را کنترل نمی‌کند.'
                            : 'Scope: Liner FS checks uniform circular hoop compression (T = P·B/2) only; it does NOT verify bending from asymmetric rock wedges, shear, or thin-shell buckling.'}
                        </p>
                      </div>
                    </>
                  )}

                  {str('specialMode') === 'tall_building_wind' && (
                    <>
                      <NumberField k="H_bldg_m" fa="ارتفاع کل برج H" en="Tower Height H" unit="m" step={5} />
                      <NumberField k="B_plan_m" fa="بعد پلان در راستای باد B" en="Plan Depth Parallel to Wind B" unit="m" step={1} />
                      <NumberField k="D_plan_m" fa="عرض پلان بادگیر D" en="Windward Plan Width D" unit="m" step={1} />
                      <NumberField k="w_wind_kPa" fa="فشار باد معادل یکنواخت w" en="Equivalent Wind Pressure w" unit="kPa" step={0.1} />
                      <NumberField k="EI_eff_GNm2" fa="سختی خمشی مؤثر کل سازه EI" en="Global Flexural Stiffness EI" unit="GN·m²" step={500} />
                      <NumberField k="GA_shear_GN" fa="سختی برشی قاب پیرامونی GA" en="Global Shear Stiffness GA" unit="GN" step={0.5} />
                      <NumberField k="W_gravity_MN" fa="مجموع وزن ثقلی کل ساختمان W" en="Total Gravity Weight W" unit="MN" step={20} />
                      <div className="sm:col-span-2 lg:col-span-3 rounded-xl border border-amber-500/25 bg-amber-50/75 dark:bg-amber-950/25 px-3 py-2 text-[11px] leading-relaxed text-[#3F2E14] dark:text-amber-100/90 space-y-1">
                        <div className="font-bold text-[#2D1F0B] dark:text-amber-200">
                          {uiLang === 'fa'
                            ? 'مرز کاربرد و نقش ورودی‌ها در حالت tall_building_wind (مدل پیوستهٔ بام):'
                            : 'Scope & Input→Output Notes (tall_building_wind — Continuum Roof Model):'}
                        </div>
                        <p>
                          {uiLang === 'fa'
                            ? '• بعد پلان در راستای باد (B) تنها نسبت لاغری H/B را در گام ۱ گزارش می‌کند و بر Δ_top یا θ اثر نمی‌گذارد · در مدل خطی، فشار باد w_wind از صورت و مخرج θ ساده می‌شود؛ بنابراین θ و B2 مستقل از شدت باد و صرفاً تابع وزن W و سختی‌ها (EI و GA) هستند.'
                            : '• Plan depth parallel to wind (B) only computes aspect ratio H/B in Step 1 and does NOT modify Δ_top or θ · In linear analysis, wind pressure w_wind cancels out of θ, so θ and B2 depend purely on gravity weight W and stiffnesses (EI, GA).'}
                        </p>
                        <p className="text-[#5C4522] dark:text-amber-200/80">
                          {uiLang === 'fa'
                            ? 'توجه: این مدل پیوسته خیز کل بام (Δ_flex + Δ_shear) را برآورد می‌کند و دریفت طبقه به طبقه (که می‌تواند سخت‌گیرانه‌تر از H/500 باشد)، ترک‌خوردگی هسته یا گردابه‌های عمود بر باد را مدل نمی‌کند (پروفیل ۴۰ طبقه را در درس CE-994 ببینید).'
                            : 'Scope: Estimates overall roof drift (Δ_flex + Δ_shear) only — it does NOT compute story-by-story drift (which can exceed H/500), cracked core modifiers, or cross-wind vortex shedding (inspect the 40-story profile in lesson CE-994).'}
                        </p>
                      </div>
                    </>
                  )}

                  {str('specialMode') === 'offshore_coastal' && (
                    <>
                      <NumberField k="H_wave_m" fa="ارتفاع موج طراحی H" en="Design Wave Height H" unit="m" step={0.2} />
                      <NumberField k="T_wave_s" fa="پریود موج طراحی T" en="Wave Period T" unit="s" step={0.5} />
                      <NumberField k="d_water_m" fa="عمق آب از تراز میانگین d" en="Water Depth d" unit="m" step={1} />
                      <NumberField k="D_pile_m" fa="قطر بیرونی شمع دریایی D" en="Pile Outer Diameter D" unit="m" step={0.1} />
                      <NumberField k="Cd_drag" fa="ضریب پسار هیدرودینامیکی Cd" en="Drag Coefficient Cd" unit="" step={0.05} />
                      <NumberField k="Cm_inertia" fa="ضریب لختی موریسون Cm" en="Inertia Coefficient Cm" unit="" step={0.1} />
                      <NumberField k="rho_sea_kgm3" fa="چگالی آب دریا ρ" en="Seawater Density ρ" unit="kg/m³" step={5} />
                      <div className="sm:col-span-2 lg:col-span-3 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/60 px-3 py-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        <p>
                          {uiLang === 'fa'
                            ? 'دامنه و مرز اعتبار: مدل موج خطی اری غیرشکسته (H < 0.78d و شیب ملایم) و معادلهٔ موریسون عضو لاغر (D/L < 0.20؛ در کیسون‌های بزرگ پراش موج حاکم است). نیروی کل با لحاظ اختلاف فاز ۹۰ درجه پسار و لختی بیشینه‌سازی می‌شود (F_max ≠ F_D + F_I). برای فرسایش ساحل، کم‌عمق‌شدگی و موج‌شکن‌ها درس مستقل مهندسی سواحل (CE-999) را ببینید.'
                            : 'Scope & Validity: Linear non-breaking Airy wave (H < 0.78d, low steepness) + slender-member Morison (D/L < 0.20; larger caissons enter wave diffraction). Total peak accounts for the 90° drag–inertia phase shift (F_max ≠ F_D + F_I). For shoreline erosion, shoaling, and breakwaters, see standalone Coastal Engineering (CE-999).'}
                        </p>
                      </div>
                    </>
                  )}

                  {str('specialMode') === 'shell_cable_spatial' && (
                    <>
                      <NumberField k="R_dome_m" fa="شعاع انحنای گنبد کروی R" en="Spherical Dome Radius R" unit="m" step={1} />
                      <NumberField k="phi_edge_deg" fa="نیم‌زاویه بازشدگی لبه گنبد φ" en="Dome Opening Angle φ" unit="deg" step={2} />
                      <NumberField k="t_shell_mm" fa="ضخامت پوسته جدارنازک t" en="Shell Thickness t" unit="mm" step={10} />
                      <NumberField k="q_surf_kPa" fa="بار سطحی یکنواخت روی گنبد q" en="Uniform Shell Surface Load q" unit="kPa" step={0.5} />
                      <NumberField k="E_shell_GPa" fa="مدول الاستیسیته پوسته E" en="Shell Elastic Modulus E" unit="GPa" step={2} />
                      <NumberField k="L_cable_m" fa="دهانه افقی کابل معلق L" en="Cable Span Length L" unit="m" step={2} />
                      <NumberField k="sag_f_m" fa="خیز میانی کابل سهموی f" en="Cable Midspan Sag f" unit="m" step={0.5} />
                      <NumberField k="w_cable_kNm" fa="بار گسترده روی یک کابل w" en="Cable Distributed Load w" unit="kN/m" step={1} />
                      <NumberField k="A_cable_mm2" fa="سطح مقطع مؤثر کابل فولادی A" en="Cable Steel Area A" unit="mm²" step={100} />
                      <div className="sm:col-span-2 lg:col-span-3 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/60 px-3 py-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        <p>
                          {uiLang === 'fa'
                            ? 'دامنه و فرض‌های مدل: در گنبد کروی، نظریهٔ غشایی متقارن محوری (بدون خمش موضعی لبه lb کنار تیر حلقه) و کمانش با ضریب تقلیل 0.25 (به‌جای تئوری ایده‌آل زوئلی ≈ 1.18) به کار می‌رود؛ برای φ > 51.83° آرماتور کششی حلقوی لازم است. در کابل معلق، بار یکنواخت روی تصویر افقی (dx، سهمی) فرض شده است (نصف کردن f دقیقاً H را ۲ برابر می‌کند)؛ در افتادگی‌های عمیق (f/L ≥ 0.20) تحت وزن خود (ds) منحنی زنجیره‌ای بیش از ۵ تا ۱۰٪ نیروی بیشتری می‌دهد و مکش باد نیازمند پیش‌تنیدگی است.'
                            : 'Scope & Assumptions: Spherical dome uses axisymmetric membrane theory (excluding Geckeler edge-bending moments lb near the ring beam) and knockdown buckling 0.25·E(t/R)² (vs. ideal Zoelly ≈ 1.18); domes steeper than φ = 51.83° require hoop tension steel. Cable uses parabolic horizontal-projection load (dx; halving sag f exactly doubles H); deep self-weight cables (f/L ≥ 0.20 along ds) follow a catenary (>5–10% higher tension) and require prestressing against wind uplift.'}
                        </p>
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
            </CalcFieldContext.Provider>
            <div className="flex gap-2 lg:hidden print:hidden">
              <button type="button" onClick={handleReset} className="flex items-center justify-center gap-1.5 min-h-12 px-3 rounded-2xl lg-btn-clear text-sm font-semibold cursor-pointer">
                <RotateCcw size={16} aria-hidden="true" />{fa ? 'بازنشانی' : 'Reset'}
              </button>
              <button type="button" onClick={() => selectPane(output.ok ? 'lab-results' : 'lab-inputs')}
                className="flex-1 flex items-center justify-center gap-1 min-h-12 rounded-2xl bg-[#0062cb] text-white text-base font-bold cursor-pointer">
                {output.ok ? (fa ? 'دیدن نتایج' : 'View results') : (fa ? 'بررسی خطا' : 'Review error')}
                <Next size={18} aria-hidden="true" />
              </button>
            </div>
            </div>

            {/* Validation Error Banner OR Warnings & Results */}
            {!output.ok ? (
              <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 rounded-xl p-4 hidden lg:flex print:flex items-start gap-2.5 text-xs sm:text-sm text-rose-800 dark:text-rose-200">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                <span>{error}</span>
              </div>
            ) : (
              <div className="lg:space-y-4">
                <div id="lab-results" className="lab-pane space-y-4" data-inactive={pane !== 'lab-results'} tabIndex={-1}>
                <div className="flex items-center justify-between gap-2 lg:hidden print:hidden">
                  <h2 className="text-base font-bold">{fa ? 'نتایج محاسبه' : 'Results'}</h2>
                  <button type="button" onClick={handleCopyReport} aria-live="polite" className="min-h-11 px-3 flex items-center gap-1.5 rounded-2xl lg-btn-clear text-sm font-semibold cursor-pointer">
                    <Copy size={16} aria-hidden="true" />{copyLabel}
                  </button>
                </div>
                {warnings.map((w, i) => (
                  <div key={i} className="uni-callout-gold flex items-start gap-2 text-xs text-[#0066D6] dark:text-[#7CC4FF]">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#007AFF]" />
                    <span><RichMathText text={w} /></span>
                  </div>
                ))}

                {/* Numerical Results Grid */}
                <div className="lab-values grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {output.results.map((r) => (
                    <div
                      key={r.id}
                      className={`rounded-xl border p-3.5 ${
                        r.highlight
                          ? 'bg-[#F2F6FA] dark:bg-[#173B59]/35 border-[#173B59]/25 dark:border-[#64B5FF]/35'
                          : 'uni-kpi'
                      }`}
                    >
                      <div className="text-[11px] font-medium text-[#647783] dark:text-[#94A8B6]">
                        <RichMathText text={fa ? r.labelFa : r.labelEn} />
                      </div>
                      {langMode === 'bi' && (
                        <div className="text-[10px] text-[#647783]/80 dark:text-[#94A8B6]/80" dir="ltr">
                          <RichMathText text={r.labelEn} />
                        </div>
                      )}
                      <div dir="ltr" className={`text-lg font-bold font-mono-tabular mt-1 ${r.highlight ? 'text-[#173B59] dark:text-[#64B5FF]' : 'text-[#1A242D] dark:text-white'}`}>
                        {Number.isFinite(r.value) ? r.value.toFixed(r.decimals ?? 2) : '—'} {r.unit}
                      </div>
                    </div>
                  ))}
                </div>

                </div>
                {/* Live Engineering Schematic Matched to Active Calculator */}
                <LabDiagramPanel key={activeId} fa={fa} inactive={pane !== 'lab-diagram'}>
                    <Suspense fallback={<div className="h-44 rounded-lg bg-slate-100/70 dark:bg-slate-800/40 animate-pulse" />}>
                    {activeId === 'statics_lab' ? (
                      <StaticsLessonDiagram
                        type={
                          str('staticsMode') === 'moment_couple' || str('staticsMode') === 'moment_3d'
                            ? 'moment_varignon_couple'
                            : str('staticsMode') === 'rigid_eq'
                            ? 'equilibrium_beam_fbd'
                            : str('staticsMode') === 'friction' || str('staticsMode') === 'belt_friction'
                            ? 'friction_incline_wedge'
                            : str('staticsMode') === 'composite_inertia'
                            ? 'statics_moment_inertia'
                            : str('staticsMode') === 'truss_determinacy'
                            ? 'truss_joint_section'
                            : str('staticsMode') === 'virtual_work'
                            ? 'statics_virtual_work'
                            : 'vector_parallelogram'
                        }
                        params={{
                          F1_kN: safeDiagramNum('F1_kN', 40),
                          theta1_deg: safeDiagramNum('theta1_deg', 30),
                          F2_kN: safeDiagramNum('F2_kN', 30),
                          theta2_deg: safeDiagramNum('theta2_deg', 120),
                          F3_kN: safeDiagramNum('F3_kN', 25),
                          theta3_deg: safeDiagramNum('theta3_deg', -60),
                          x_m: safeDiagramNum('x_m', 3),
                          y_m: safeDiagramNum('y_m', 1.5),
                          L_m: safeDiagramNum('L_m', 6),
                          a_m: safeDiagramNum('a_m', 2),
                          theta_slope_deg: safeDiagramNum('theta_slope_deg', 25),
                          theta_vw_deg: safeDiagramNum('theta_vw_deg', 45),
                          flangeW_mm: safeDiagramNum('flangeW_mm', 120),
                          webH_mm: safeDiagramNum('webH_mm', 100),
                        }}
                        lang={uiLang}
                      />
                    ) : activeId === 'structural_lab' ? (
                      <StructuralDiagram
                        type={
                          str('structuralMode') === 'moment_dist'
                            ? 'struct_moment_dist'
                            : str('structuralMode') === 'influence_line'
                            ? 'struct_influence_line'
                            : 'struct_slope_deflection'
                        }
                        params={{
                          L1_m: safeDiagramNum('L1_m', 6),
                          L2_m: safeDiagramNum('L2_m', 5),
                          deltaB_mm: safeDiagramNum('deltaB_mm', 0),
                          supportC: str('supportC') || 'fixed',
                          L_m: safeDiagramNum('L_m', 12),
                          x0_m: safeDiagramNum('x0_m', 4),
                        }}
                        lang={uiLang}
                      />
                    ) : activeId === 'geotech_lab' ? (
                      <GeotechDiagram
                        type={
                          str('geotechMode') === 'effective_stress'
                            ? 'geo_effective_stress'
                            : str('geotechMode') === 'consolidation'
                            ? 'geo_consolidation'
                            : str('geotechMode') === 'lateral_earth'
                            ? 'geo_lateral_pressure'
                            : str('geotechMode') === 'bearing_capacity'
                            ? 'geo_bearing_failure'
                            : 'geo_phase_block'
                        }
                        params={{
                          Gs: safeDiagramNum('Gs', 2.68),
                          e: safeDiagramNum('e', 0.65),
                          w_pct: safeDiagramNum('w_pct', 18),
                          H1_m: safeDiagramNum('H1_m', 2.5),
                          H2_m: safeDiagramNum('H2_m', 4.0),
                          H_wall_m: safeDiagramNum('H_wall_m', 5.0),
                          B_m: safeDiagramNum('B_m', 2.0),
                          Df_m: safeDiagramNum('Df_m', 1.2),
                        }}
                        lang={uiLang}
                      />
                    ) : activeId === 'highway_lab' ? (
                      <HighwayDiagram
                        type={
                          str('highwayMode') === 'vertical_sight'
                            ? 'hwy_vertical_sight'
                            : str('highwayMode') === 'pavement_sn'
                            ? 'hwy_pavement_layers'
                            : str('highwayMode') === 'traffic_flow'
                            ? 'hwy_traffic_greenshields'
                            : str('highwayMode') === 'earthwork_drainage'
                            ? 'hwy_earthwork_masshaul'
                            : str('highwayMode') === 'materials_lab'
                            ? 'hwy_marshall_volumetrics'
                            : str('highwayMode') === 'planning_demand'
                            ? 'hwy_user_equilibrium'
                            : str('highwayMode') === 'safety_audit'
                            ? 'hwy_safety_eb_clearzone'
                            : str('highwayMode') === 'drainage_culvert'
                            ? 'hwy_culvert_subsurface'
                            : str('highwayMode') === 'construction_maintenance'
                            ? 'hwy_maintenance_pci'
                            : str('highwayMode') === 'transit_rail_its'
                            ? 'hwy_transit_brt'
                            : str('highwayMode') === 'econ_env_resilience'
                            ? 'hwy_transport_cba'
                            : 'hwy_horizontal_curve'
                        }
                        params={{
                          V_kmh: safeDiagramNum('V_kmh', 90),
                          e_pct: safeDiagramNum('e_pct', 6),
                          R_m: safeDiagramNum('R_m', 360),
                          Delta_deg: safeDiagramNum('Delta_deg', 36),
                          g1_pct: safeDiagramNum('g1_pct', 3.5),
                          g2_pct: safeDiagramNum('g2_pct', -2.5),
                          D1_cm: safeDiagramNum('D1_cm', 12),
                          D2_cm: safeDiagramNum('D2_cm', 20),
                          D3_cm: safeDiagramNum('D3_cm', 25),
                          h_rigid_cm: safeDiagramNum('h_rigid_cm', 25),
                          k_sub_MPam: safeDiagramNum('k_sub_MPam', 50),
                          uf_kmh: safeDiagramNum('uf_kmh', 100),
                          kj_vpkpl: safeDiagramNum('kj_vpkpl', 140),
                          k_vpkpl: safeDiagramNum('k_vpkpl', 42),
                          mat_Gmb: safeDiagramNum('mat_Gmb', 2.357),
                          mat_Gmm: safeDiagramNum('mat_Gmm', 2.455),
                          mat_Gsb: safeDiagramNum('mat_Gsb', 2.620),
                          mat_Pb_pct: safeDiagramNum('mat_Pb_pct', 5.2),
                          mat_p25_MPa: safeDiagramNum('mat_p25_MPa', 0.55),
                          mat_LA_pct: safeDiagramNum('mat_LA_pct', 24),
                          plan_Pi: safeDiagramNum('plan_Pi', 2400),
                          plan_U_car: safeDiagramNum('plan_U_car', -1.2),
                          plan_U_transit: safeDiagramNum('plan_U_transit', -1.55),
                          plan_Q_od: safeDiagramNum('plan_Q_od', 3200),
                          plan_r1_t0: safeDiagramNum('plan_r1_t0', 10.0),
                          plan_r1_cap: safeDiagramNum('plan_r1_cap', 1800),
                          plan_r2_t0: safeDiagramNum('plan_r2_t0', 14.0),
                          plan_r2_cap: safeDiagramNum('plan_r2_cap', 2200),
                          saf_years: safeDiagramNum('saf_years', 3.0),
                          saf_obs_crashes: safeDiagramNum('saf_obs_crashes', 68),
                          saf_spf_per_yr: safeDiagramNum('saf_spf_per_yr', 14.5),
                          saf_k_disp: safeDiagramNum('saf_k_disp', 0.35),
                          saf_cmf_counter: safeDiagramNum('saf_cmf_counter', 0.68),
                          saf_v_kmh: safeDiagramNum('saf_v_kmh', 90),
                          saf_lane_w: safeDiagramNum('saf_lane_w', 3.65),
                          drn_A_ha: safeDiagramNum('drn_A_ha', 6.5),
                          drn_C_rational: safeDiagramNum('drn_C_rational', 0.62),
                          drn_I_mmhr: safeDiagramNum('drn_I_mmhr', 78),
                          drn_ditch_b_m: safeDiagramNum('drn_ditch_b_m', 0.8),
                          drn_ditch_y_m: safeDiagramNum('drn_ditch_y_m', 0.55),
                          drn_S0_pct: safeDiagramNum('drn_S0_pct', 1.2),
                          drn_culv_D_m: safeDiagramNum('drn_culv_D_m', 0.9),
                          Ac1_m2: safeDiagramNum('Ac1_m2', 28),
                          Ac2_m2: safeDiagramNum('Ac2_m2', 42),
                          Af1_m2: safeDiagramNum('Af1_m2', 14),
                          Af2_m2: safeDiagramNum('Af2_m2', 22),
                          L_st_m: safeDiagramNum('L_st_m', 50),
                          con_Ac1_m2: safeDiagramNum('con_Ac1_m2', 28),
                          con_Ac2_m2: safeDiagramNum('con_Ac2_m2', 44),
                          con_Af1_m2: safeDiagramNum('con_Af1_m2', 14),
                          con_Af2_m2: safeDiagramNum('con_Af2_m2', 20),
                          con_L_st_m: safeDiagramNum('con_L_st_m', 100),
                          con_shrink_pct: safeDiagramNum('con_shrink_pct', 12),
                          con_haul_dist_m: safeDiagramNum('con_haul_dist_m', 520),
                          con_free_haul_m: safeDiagramNum('con_free_haul_m', 300),
                          con_pci_now: safeDiagramNum('con_pci_now', 68),
                          con_lcca_cap_k: safeDiagramNum('con_lcca_cap_k', 420),
                          con_lcca_rate_pct: safeDiagramNum('con_lcca_rate_pct', 5.0),
                          con_lcca_life_yr: safeDiagramNum('con_lcca_life_yr', 12),
                          trn_demand_pphpd: safeDiagramNum('trn_demand_pphpd', 9000),
                          trn_veh_cap: safeDiagramNum('trn_veh_cap', 160),
                          trn_load_factor: safeDiagramNum('trn_load_factor', 0.85),
                          trn_cycle_min: safeDiagramNum('trn_cycle_min', 54),
                          trn_berths: safeDiagramNum('trn_berths', 1.6),
                          trn_dwell_s: safeDiagramNum('trn_dwell_s', 28),
                          trn_gC_ratio: safeDiagramNum('trn_gC_ratio', 1.0),
                          trn_rail_v_kmh: safeDiagramNum('trn_rail_v_kmh', 100),
                          trn_rail_r_m: safeDiagramNum('trn_rail_r_m', 750),
                          trn_gauge_mm: safeDiagramNum('trn_gauge_mm', 1435),
                          trn_rail_cant_mm: safeDiagramNum('trn_rail_cant_mm', 95),
                          trn_v2x_pen_pct: safeDiagramNum('trn_v2x_pen_pct', 40),
                          trn_base_cap_vphpl: safeDiagramNum('trn_base_cap_vphpl', 2100),
                          eco_capex_m: safeDiagramNum('eco_capex_m', 45),
                          eco_om_m_yr: safeDiagramNum('eco_om_m_yr', 1.2),
                          eco_aadt: safeDiagramNum('eco_aadt', 24000),
                          eco_tt_save_min: safeDiagramNum('eco_tt_save_min', 6.5),
                          eco_vott_hr: safeDiagramNum('eco_vott_hr', 12.5),
                          eco_crash_red_yr: safeDiagramNum('eco_crash_red_yr', 9.5),
                          eco_crash_cost_k: safeDiagramNum('eco_crash_cost_k', 180),
                          eco_rate_pct: safeDiagramNum('eco_rate_pct', 5.0),
                          eco_life_yr: safeDiagramNum('eco_life_yr', 25),
                          eco_noise_src_db: safeDiagramNum('eco_noise_src_db', 76),
                          eco_dist_m: safeDiagramNum('eco_dist_m', 45),
                          eco_barrier_atten_db: safeDiagramNum('eco_barrier_atten_db', 8),
                          eco_rap_pct: safeDiagramNum('eco_rap_pct', 30),
                          eco_flood_return_yr: safeDiagramNum('eco_flood_return_yr', 50),
                        }}
                        lang={uiLang}
                      />
                    ) : activeId === 'concrete_lab' ? (
                      <ConcreteDiagram
                        type={
                          str('concreteMode') === 'mix_design'
                            ? 'conc_mix_volumes'
                            : str('concreteMode') === 'rc_beam_shear'
                            ? 'conc_shear_truss'
                            : str('concreteMode') === 'rc_column_pm'
                            ? 'conc_column_pm'
                            : str('concreteMode') === 'rc_anchorage_service'
                            ? 'conc_prestress_tendon'
                            : 'conc_beam_flexure'
                        }
                        params={{
                          wc_ratio: safeDiagramNum('wc_ratio', 0.48),
                          W_water_kg: safeDiagramNum('W_water_kg', 185),
                          air_pct: safeDiagramNum('air_pct', 2.0),
                          b_mm: safeDiagramNum('b_mm', 300),
                          d_mm: safeDiagramNum('d_mm', 520),
                          Pi_kN: safeDiagramNum('Pi_kN', 850),
                          ep_mm: safeDiagramNum('ep_mm', 140),
                        }}
                        lang={uiLang}
                      />
                    ) : activeId === 'steel_lab' ? (
                      <SteelDiagram
                        type={
                          str('steelMode') === 'compression_member'
                            ? 'steel_column_buckling'
                            : str('steelMode') === 'beam_ltb'
                            ? 'steel_beam_ltb'
                            : str('steelMode') === 'bolted_weld'
                            ? 'steel_bolted_conn'
                            : str('steelMode') === 'composite_plate'
                            ? 'steel_plate_girder'
                            : 'steel_tension_block'
                        }
                        params={{
                          Fy_MPa: safeDiagramNum('Fy_MPa', 240),
                          Fu_MPa: safeDiagramNum('Fu_MPa', 370),
                          n_bolts_sec: safeDiagramNum('n_bolts_sec', 2),
                          d_bolt_mm: safeDiagramNum('d_bolt_mm', 20),
                          KL_m: safeDiagramNum('KL_m', 4.2),
                          Lb_m: safeDiagramNum('Lb_m', 4.0),
                          hw_mm: safeDiagramNum('hw_mm', 1100),
                          N_bolts_tot: safeDiagramNum('N_bolts_tot', 4),
                          w_weld_mm: safeDiagramNum('w_weld_mm', 8),
                        }}
                        lang={uiLang}
                      />
                    ) : activeId === 'seismic_lab' ? (
                      <SeismicDiagram
                        type={
                          str('seismicMode') === 'mdof_modal'
                            ? 'seis_mdof_modes'
                            : str('seismicMode') === 'equiv_static'
                            ? 'seis_design_spectrum'
                            : str('seismicMode') === 'ductility_torsion'
                            ? 'seis_ductility_pushover'
                            : str('seismicMode') === 'base_isolation_damping'
                            ? 'seis_base_isolation'
                            : 'seis_sdof_resonance'
                        }
                        params={{
                          zeta_pct: safeDiagramNum('zeta_pct', 5.0),
                          omega_exc_rads: safeDiagramNum('omega_exc_rads', 11.0),
                          Ts_s: safeDiagramNum('Ts_s', 0.60),
                          B_max: safeDiagramNum('B_max', 2.50),
                          Vy_kN: safeDiagramNum('Vy_kN', 2800),
                          Ve_el_kN: safeDiagramNum('Ve_el_kN', 9200),
                          B_plan_m: safeDiagramNum('B_plan_m', 24.0),
                          e_inherent_m: safeDiagramNum('e_inherent_m', 1.8),
                          Qy_kN: safeDiagramNum('Qy_kN', 420),
                        }}
                        lang={uiLang}
                      />
                    ) : activeId === 'water_env_lab' ? (
                      <WaterEnvDiagram
                        type={
                          str('waterMode') === 'open_channel'
                            ? 'water_open_channel'
                            : str('waterMode') === 'hydrology_structures'
                            ? 'water_hydraulic_jump'
                            : str('waterMode') === 'water_treatment'
                            ? 'water_treatment_basin'
                            : str('waterMode') === 'wastewater_bod'
                            ? 'water_do_sag'
                            : str('waterMode') === 'gvf_specific_energy'
                            ? 'water_gvf_profile'
                            : str('waterMode') === 'hardy_cross_network'
                            ? 'water_hardy_cross'
                            : 'water_pipe_egl'
                        }
                        params={{
                          D_mm: safeDiagramNum('D_mm', 300),
                          Q_Ls: safeDiagramNum('Q_Ls', 110),
                          b_m: safeDiagramNum('b_m', 3.5),
                          y_m: safeDiagramNum('y_m', 1.4),
                          z_side: safeDiagramNum('z_side', 1.5),
                          S0_slope: safeDiagramNum('S0_slope', 0.0012),
                          n_manning: safeDiagramNum('n_manning', 0.015),
                          y1_jump_m: safeDiagramNum('y1_jump_m', 0.42),
                          v1_jump_mps: safeDiagramNum('v1_jump_mps', 7.8),
                          L_tank_m: safeDiagramNum('L_tank_m', 32),
                          H_tank_m: safeDiagramNum('H_tank_m', 3.6),
                          DO_sat_mgL: safeDiagramNum('DO_sat_mgL', 9.1),
                          Q_gvf_m3s: safeDiagramNum('Q_gvf_m3s', 12.0),
                          y_ctrl_m: safeDiagramNum('y_ctrl_m', 2.1),
                          Q_in_Ls: safeDiagramNum('Q_in_Ls', 160),
                          D_main_mm: safeDiagramNum('D_main_mm', 300),
                          D_branch_mm: safeDiagramNum('D_branch_mm', 200),
                          L_loop_m: safeDiagramNum('L_loop_m', 400),
                          C_hw: safeDiagramNum('C_hw', 120),
                          c_wave_mps: safeDiagramNum('c_wave_mps', 1050),
                          t_close_s: safeDiagramNum('t_close_s', 1.2),
                        }}
                        lang={uiLang}
                      />
                    ) : activeId === 'surveying_lab' ? (
                      <SurveyingDiagram
                        type={
                          str('surveyingMode') === 'traverse_coords'
                            ? 'surv_traverse_compass'
                            : str('surveyingMode') === 'route_curves'
                            ? 'surv_curve_layout'
                            : str('surveyingMode') === 'earthwork_volume'
                            ? 'surv_earthwork_prism'
                            : str('surveyingMode') === 'gnss_photogram'
                            ? 'surv_photogram_gnss'
                            : 'surv_leveling_loop'
                        }
                        params={{
                          BM_A_m: safeDiagramNum('BM_A_m', 1245.62),
                          R_m: safeDiagramNum('R_m', 320),
                          Delta_deg: safeDiagramNum('Delta_deg', 38),
                          A1_m2: safeDiagramNum('A1_m2', 48),
                          A2_m2: safeDiagramNum('A2_m2', 92),
                          H_agl_m: safeDiagramNum('H_agl_m', 180),
                        }}
                        lang={uiLang}
                      />
                    ) : activeId === 'construction_lab' ? (
                      <ConstructionDiagram
                        type={
                          str('constructionMode') === 'earned_value'
                            ? 'const_evm_scurve'
                            : str('constructionMode') === 'takeoff_concrete'
                            ? 'const_takeoff_frame'
                            : str('constructionMode') === 'equipment_prod'
                            ? 'const_fleet_cycle'
                            : str('constructionMode') === 'safety_qc'
                            ? 'const_qc_hse_bell'
                            : 'const_cpm_network'
                        }
                        params={{
                          BAC_k: safeDiagramNum('BAC_k', 1200),
                          n_cols: safeDiagramNum('n_cols', 16),
                          truck_cap_m3: safeDiagramNum('truck_cap_m3', 16),
                          fc_spec_MPa: safeDiagramNum('fc_spec_MPa', 30),
                        }}
                        lang={uiLang}
                      />
                    ) : activeId === 'special_structures_lab' ? (
                      <SpecialStructuresDiagram
                        type={
                          str('specialMode') === 'tunnel_rock_support'
                            ? 'spec_tunnel_qsys'
                            : str('specialMode') === 'tall_building_wind'
                            ? 'spec_tall_wind'
                            : str('specialMode') === 'offshore_coastal'
                            ? 'spec_offshore_wave'
                            : str('specialMode') === 'shell_cable_spatial'
                            ? 'spec_shell_cable'
                            : 'spec_bridge_hl93'
                        }
                        params={{
                          L_span_m: safeDiagramNum('L_span_m', 30),
                          S_girder_m: safeDiagramNum('S_girder_m', 2.6),
                          B_span_m: safeDiagramNum('B_span_m', 10.5),
                          t_liner_mm: safeDiagramNum('t_liner_mm', 250),
                          H_bldg_m: safeDiagramNum('H_bldg_m', 160),
                          w_wind_kPa: safeDiagramNum('w_wind_kPa', 1.85),
                          H_wave_m: safeDiagramNum('H_wave_m', 4.5),
                          d_water_m: safeDiagramNum('d_water_m', 18),
                          D_pile_m: safeDiagramNum('D_pile_m', 1.4),
                          R_dome_m: safeDiagramNum('R_dome_m', 28),
                          sag_f_m: safeDiagramNum('sag_f_m', 7.5),
                        }}
                        lang={uiLang}
                      />
                    ) : (() => {
                      const diagMap: Record<Exclude<CalculatorId, 'statics_lab' | 'structural_lab' | 'geotech_lab' | 'highway_lab' | 'concrete_lab' | 'steel_lab' | 'seismic_lab' | 'water_env_lab' | 'surveying_lab' | 'construction_lab' | 'special_structures_lab'>, DiagramType> = {
                        axial_stress: 'axial_bar',
                        strain: 'strain_bars',
                        axial_deform: 'thermal_axial',
                        torsion_angle: 'torsion_shaft',
                        torsion_shear: 'torsion_shaft',
                        section_inertia: 'centroid_t_u',
                        bending_stress: 'beam_flexure',
                        transverse_shear: 'transverse_shear',
                        beam_reactions: 'beam_diagrams',
                        beam_deflection: 'beam_deflection',
                        stress_transform: 'mohr_circle',
                        pressure_vessel: 'pressure_vessel',
                        combined_load: 'combined_3d',
                        factor_safety: 'beam_strut_fs',
                        column_buckling: 'beam_strut_fs',
                        frame_2d: 'beam_diagrams',
                        chopra_dynamics: 'beam_diagrams',
                      };
                      const computedPowerTorque =
                        activeId === 'torsion_shear' && str('mode') === 'power' && output.ok && Number.isFinite(output.results[0]?.value)
                          ? output.results[0].value
                          : safeDiagramNum('T_Nm', 800);
                      const numParams: Record<string, number> = {
                        P: activeId === 'beam_deflection' && str('caseId').includes('_P') ? safeDiagramNum('loadVal', 50) : safeDiagramNum('P_kN', 50),
                        w: activeId === 'beam_deflection' && !str('caseId').includes('_P') ? safeDiagramNum('loadVal', 15) : safeDiagramNum('w_kNm', 12),
                        A: safeDiagramNum('A_mm2', 600),
                        b: safeDiagramNum('b_mm', 80),
                        h: safeDiagramNum('h_mm', 180),
                        t: safeDiagramNum('t_mm', safeDiagramNum('t1_mm', 12)),
                        d: safeDiagramNum('d_mm', safeDiagramNum('dOut_mm', 50)),
                        L: safeDiagramNum('L_m', safeDiagramNum('L1_m', 4)),
                        E: safeDiagramNum('E_GPa', 200),
                        T: computedPowerTorque,
                        M: safeDiagramNum('M_kNm', 20),
                        V: safeDiagramNum('V_kN', 60),
                        I: safeDiagramNum('I_1e6mm4', 40),
                        sx: safeDiagramNum('sx_MPa', 80),
                        sy: safeDiagramNum('sy_MPa', -20),
                        txy: safeDiagramNum('txy_MPa', 40),
                        theta: safeDiagramNum('theta_deg', 30),
                        p: safeDiagramNum('p_MPa', 2),
                        r: safeDiagramNum('rIn_mm', 400),
                      };
                      return (
                        <EngineeringDiagram
                          diagram={diagMap[activeId]}
                          params={numParams}
                          mode="stage"
                          langMode={langMode}
                        />
                      );
                    })()}
                    </Suspense>
                </LabDiagramPanel>

                {/* Step-by-Step KaTeX Substitution */}
                <div id="lab-steps" className="lab-pane space-y-2.5 lg:pt-3 lg:border-t uni-divider" data-inactive={pane !== 'lab-steps'} tabIndex={-1}>
                  <div className="flex items-center gap-2 text-xs font-bold text-[#173B59] dark:text-[#E6EDF3]">
                    <Sigma className="w-3.5 h-3.5 text-[#007AFF]" />
                    <span>{uiLang === 'fa' ? 'حل تشریحی و جایگذاری عددی فرمول‌ها' : 'Step-by-Step Analytical Derivation'}</span>
                  </div>
                  {output.steps.map((st, idx) => (
                    <div key={idx} className="uni-inset p-2.5 sm:p-3.5 space-y-2">
                      <div className="text-xs font-semibold text-[#46555F] dark:text-[#CBD6DF]">
                        <RichMathText text={langMode === 'bi' ? `${st.labelFa} · ${st.labelEn}` : langMode === 'fa' ? st.labelFa : st.labelEn} />
                      </div>
                      <LessonEquation expr={st.eqLatex} fa={fa} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          )}
        </div>
      </div>
    </div>
  );
});
EngineeringCalculatorsView.displayName = 'EngineeringCalculatorsView';
