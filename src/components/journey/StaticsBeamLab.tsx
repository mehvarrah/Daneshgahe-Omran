import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Lightbulb,
  RotateCcw,
  Ruler,
  Scale,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import type { StaticsBeamExercise } from '../../data/journey/journey_interactive_exercises';
import {
  computeSimplySupportedBeam,
  evaluateBeamReactionsStep,
  evaluateBeamSupports,
  evaluateBmdStep,
  evaluateReactionDirections,
  evaluateTransferBeamStep,
  type BmdShapeChoice,
  type ReactionDirection,
  type StepEvaluationResult,
  type SupportChoice,
} from '../../lib/journey/interactive_engine';
import { RichMathText, TextbookMath } from '../lesson/TextbookMath';

export interface StaticsBeamLabProps {
  exercise: StaticsBeamExercise;
  langMode: LangMode;
  onCompleteAttempt: (ok: boolean) => void;
  attemptRecorded: boolean;
}

const STEP_LABELS: Array<[string, string]> = [
  ['۱. قرار دادن تکیه‌گاه‌ها', '1. Place Supports'],
  ['۲. پیش‌بینی جهت واکنش‌ها', '2. Reaction Directions'],
  ['۳. محاسبهٔ واکنش‌ها', '3. Solve Reactions'],
  ['۴. نمودار لنگر (BMD)', '4. Bending Moment'],
  ['۵. انتقال یادگیری (a = 2 m)', '5. Transfer (a = 2 m)'],
];

const PEAK_POSITIONS_M = [0, 2, 3, 4, 6] as const;

const ERROR_KIND_BADGE: Record<string, [string, string]> = {
  unit_mismatch: ['خطای واحد SI', 'SI Unit Mismatch'],
  sign_error: ['خطای علامت', 'Sign Error'],
  common_misconception: ['خطای رایج مهندسی', 'Common Misconception'],
  value_out_of_tolerance: ['خطای عددی', 'Numeric Error'],
  invalid_number: ['عدد نامعتبر', 'Invalid Number'],
  empty: ['ورودی خالی', 'Missing Input'],
  concept_error: ['خطای مفهومی', 'Concept Check'],
  incomplete: ['ناتمام', 'Incomplete'],
};

function formatDigits(val: number | string, fa: boolean): string {
  const s = String(val);
  if (!fa) return s;
  return s.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)] ?? d).replace(/\./g, '٫');
}

function BeamDiagramSvg({
  spanM,
  loadKN,
  loadPosM,
  leftSupport,
  rightSupport,
  rAyDir,
  rByDir,
  rAxDir,
  showReactions,
  showVerifiedValues,
  showBmd,
  selectedShape,
  selectedPeakM,
  bmdVerified,
  fa,
}: {
  spanM: number;
  loadKN: number;
  loadPosM: number;
  leftSupport: SupportChoice;
  rightSupport: SupportChoice;
  rAyDir: ReactionDirection | null;
  rByDir: ReactionDirection | null;
  rAxDir: ReactionDirection | null;
  showReactions: boolean;
  showVerifiedValues: boolean;
  showBmd: boolean;
  selectedShape: BmdShapeChoice | null;
  selectedPeakM: number | null;
  bmdVerified: boolean;
  fa: boolean;
}) {
  const sol = useMemo(
    () => computeSimplySupportedBeam(spanM, loadKN, loadPosM),
    [spanM, loadKN, loadPosM]
  );

  const x0 = 92;
  const x1 = 588;
  const beamY = 96;
  const scaleX = (x1 - x0) / spanM;
  const mapX = (m: number) => x0 + m * scaleX;
  const loadX = mapX(loadPosM);

  const bmdBaseY = 232;
  const bmdAmp = 48;
  const peakX = mapX(selectedPeakM ?? loadPosM);

  const renderSupport = (x: number, kind: SupportChoice, label: string) => {
    const topY = beamY + 7;
    if (kind === 'pin') {
      return (
        <g aria-label={`${label}: Pin`}>
          <polygon
            points={`${x},${topY} ${x - 16},${topY + 26} ${x + 16},${topY + 26}`}
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="2.4"
            className="text-[#0066D6] dark:text-[#64B5FF]"
          />
          <circle cx={x} cy={topY + 2} r="4" fill="#FFFFFF" stroke="#0066D6" strokeWidth="2.2" />
          <line
            x1={x - 24}
            y1={topY + 26}
            x2={x + 24}
            y2={topY + 26}
            stroke="currentColor"
            strokeWidth="2.5"
            className="text-[#102B42] dark:text-[#A4C6E0]"
          />
          {[-18, -9, 0, 9, 18].map((dx) => (
            <line
              key={dx}
              x1={x + dx}
              y1={topY + 26}
              x2={x + dx - 6}
              y2={topY + 34}
              stroke="currentColor"
              strokeWidth="1.5"
              className="text-[#516B7E] dark:text-[#7CA3C2]"
            />
          ))}
        </g>
      );
    }
    if (kind === 'roller') {
      return (
        <g aria-label={`${label}: Roller`}>
          <polygon
            points={`${x},${topY} ${x - 15},${topY + 20} ${x + 15},${topY + 20}`}
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="2.4"
            className="text-[#007D6E] dark:text-[#4AD7C4]"
          />
          <circle cx={x - 8} cy={topY + 25} r="4.5" fill="none" stroke="currentColor" strokeWidth="2" className="text-[#007D6E] dark:text-[#4AD7C4]" />
          <circle cx={x + 8} cy={topY + 25} r="4.5" fill="none" stroke="currentColor" strokeWidth="2" className="text-[#007D6E] dark:text-[#4AD7C4]" />
          <line
            x1={x - 24}
            y1={topY + 31}
            x2={x + 24}
            y2={topY + 31}
            stroke="currentColor"
            strokeWidth="2.5"
            className="text-[#102B42] dark:text-[#A4C6E0]"
          />
        </g>
      );
    }
    return (
      <g>
        <rect
          x={x - 18}
          y={topY + 3}
          width="36"
          height="26"
          rx="7"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="4 4"
          className="text-[#9A5509] dark:text-[#FFD78B]"
        />
        <text
          x={x}
          y={topY + 21}
          textAnchor="middle"
          fontSize="14"
          fontWeight="800"
          className="fill-[#9A5509] dark:fill-[#FFD78B]"
        >
          ?
        </text>
      </g>
    );
  };

  const renderVerticalReaction = (
    x: number,
    dir: ReactionDirection | null,
    label: string,
    verifiedValKN?: number
  ) => {
    if (!showReactions || !dir) return null;
    if (dir === 'zero') {
      return (
        <text
          x={x}
          y={beamY + 62}
          textAnchor="middle"
          fontSize="12"
          fontWeight="800"
          className="fill-[#516B7E] dark:fill-[#A4C6E0]"
        >
          {label} = 0
        </text>
      );
    }
    const isUp = dir === 'up';
    const yStart = isUp ? beamY + 74 : beamY + 42;
    const yEnd = isUp ? beamY + 42 : beamY + 74;
    const tipY = yEnd;
    const wingY = isUp ? tipY + 9 : tipY - 9;
    return (
      <g className="text-[#0066D6] dark:text-[#64B5FF]">
        <line x1={x} y1={yStart} x2={x} y2={yEnd} stroke="currentColor" strokeWidth="3" />
        <polygon points={`${x},${tipY} ${x - 6},${wingY} ${x + 6},${wingY}`} fill="currentColor" />
        <text
          x={x}
          y={beamY + 90}
          textAnchor="middle"
          fontSize="12"
          fontWeight="800"
          fill="currentColor"
        >
          {verifiedValKN !== undefined
            ? `${label} = ${verifiedValKN} kN`
            : `${label} (${isUp ? '↑' : '↓'})`}
        </text>
      </g>
    );
  };

  const renderBmdShape = () => {
    if (!showBmd) return null;
    const activeShape = selectedShape ?? (bmdVerified ? 'triangle_positive' : null);
    return (
      <g>
        <text
          x={x0 - 12}
          y={bmdBaseY - 4}
          textAnchor="end"
          fontSize="12"
          fontWeight="800"
          className="fill-[#516B7E] dark:fill-[#A4C6E0]"
        >
          M(x)
        </text>
        <line
          x1={x0}
          y1={bmdBaseY}
          x2={x1}
          y2={bmdBaseY}
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="4 4"
          className="text-[#94B0C7] dark:text-[#3A658B]"
        />
        {activeShape === 'triangle_positive' && (
          <>
            <polygon
              points={`${x0},${bmdBaseY} ${peakX},${bmdBaseY - bmdAmp} ${x1},${bmdBaseY}`}
              fill="#0066D6"
              fillOpacity="0.18"
              stroke="#0066D6"
              strokeWidth="2.6"
            />
            <circle cx={peakX} cy={bmdBaseY - bmdAmp} r="5" fill="#0066D6" />
            <text
              x={peakX}
              y={bmdBaseY - bmdAmp - 9}
              textAnchor="middle"
              fontSize="12"
              fontWeight="800"
              className="fill-[#0066D6] dark:fill-[#64B5FF]"
            >
              {bmdVerified
                ? `+M_max = ${sol.mMaxKNm} kN·m (x = ${sol.loadPosM} m)`
                : `+M_max @ x = ${selectedPeakM ?? '?'} m`}
            </text>
          </>
        )}
        {activeShape === 'triangle_negative' && (
          <>
            <polygon
              points={`${x0},${bmdBaseY} ${peakX},${bmdBaseY + 34} ${x1},${bmdBaseY}`}
              fill="#B45309"
              fillOpacity="0.16"
              stroke="#B45309"
              strokeWidth="2.4"
            />
            <text
              x={peakX}
              y={bmdBaseY + 48}
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="800"
              className="fill-[#9A5509] dark:fill-[#FFD78B]"
            >
              −M (Hogging)
            </text>
          </>
        )}
        {activeShape === 'parabola_positive' && (
          <path
            d={`M ${x0},${bmdBaseY} Q ${(x0 + x1) / 2},${bmdBaseY - bmdAmp * 1.9} ${x1},${bmdBaseY} Z`}
            fill="#9A5509"
            fillOpacity="0.14"
            stroke="#9A5509"
            strokeWidth="2.4"
          />
        )}
        {activeShape === 'rectangle_constant' && (
          <rect
            x={x0}
            y={bmdBaseY - 32}
            width={x1 - x0}
            height="32"
            fill="#9A5509"
            fillOpacity="0.14"
            stroke="#9A5509"
            strokeWidth="2.4"
          />
        )}
      </g>
    );
  };

  return (
    <div className="trip-ilab-canvas" dir="ltr" data-testid="statics-beam-diagram">
      <div className="trip-ilab-canvas-head" dir={fa ? 'rtl' : 'ltr'}>
        <span className="trip-ilab-canvas-tag">
          <Ruler size={15} aria-hidden="true" />
          <span>
            {fa
              ? `تیر ساده L = ${formatDigits(spanM, true)} m · بار P = ${formatDigits(loadKN, true)} kN در x = ${formatDigits(loadPosM, true)} m`
              : `Simply Supported Beam L = ${spanM} m · Load P = ${loadKN} kN at x = ${loadPosM} m`}
          </span>
        </span>
        <span className="trip-ilab-axes-chip" dir="ltr">
          +x → · +y ↑ · +M ↺
        </span>
      </div>

      <svg
        viewBox={showBmd ? '0 0 680 286' : '0 0 680 208'}
        role="img"
        aria-label={
          fa
            ? `دیاگرام تیر ۶ متری با بار ۱۲ کیلونیوتن در فاصله ${loadPosM} متر از تکیه‌گاه A`
            : `6 m beam diagram with 12 kN downward point load at x = ${loadPosM} m`
        }
        className="w-full h-auto block"
      >
        {/* Subtle blueprint grid */}
        <defs>
          <pattern id="beamGrid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path
              d="M 28 0 L 0 0 0 28"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.08"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect
          x="0"
          y="0"
          width="680"
          height={showBmd ? 286 : 208}
          rx="14"
          fill="url(#beamGrid)"
          className="text-[#173B59] dark:text-[#9AC0DC]"
        />

        {/* Point Load P = 12 kN downward */}
        <g className="text-[#C2410C] dark:text-[#FB923C]">
          <line x1={loadX} y1={24} x2={loadX} y2={beamY - 12} stroke="currentColor" strokeWidth="3.5" />
          <polygon
            points={`${loadX},${beamY - 9} ${loadX - 7},${beamY - 22} ${loadX + 7},${beamY - 22}`}
            fill="currentColor"
          />
          <rect
            x={loadX - 50}
            y="6"
            width="100"
            height="22"
            rx="8"
            fill="currentColor"
            fillOpacity="0.14"
          />
          <text
            x={loadX}
            y="21"
            textAnchor="middle"
            fontSize="12.5"
            fontWeight="800"
            fill="currentColor"
          >
            P = {loadKN} kN ↓
          </text>
        </g>

        {/* Dimension guides a and b */}
        <g className="text-[#516B7E] dark:text-[#A4C6E0]" fontSize="11.5" fontWeight="700">
          <line x1={x0} y1={56} x2={loadX} y2={56} stroke="currentColor" strokeWidth="1.4" strokeDasharray="3 3" />
          <text x={(x0 + loadX) / 2} y={50} textAnchor="middle" fill="currentColor">
            a = {loadPosM} m
          </text>
          <line x1={loadX} y1={56} x2={x1} y2={56} stroke="currentColor" strokeWidth="1.4" strokeDasharray="3 3" />
          <text x={(loadX + x1) / 2} y={50} textAnchor="middle" fill="currentColor">
            b = {spanM - loadPosM} m
          </text>
        </g>

        {/* Beam body */}
        <rect
          x={x0}
          y={beamY - 7}
          width={x1 - x0}
          height="14"
          rx="5"
          className="fill-[#173B59] dark:fill-[#89C2F0]"
        />

        {/* Tick marks along span */}
        {[0, 1, 2, 3, 4, 5, 6].map((m) => {
          const tx = mapX(m);
          return (
            <g key={m}>
              <line
                x1={tx}
                y1={beamY - 7}
                x2={tx}
                y2={beamY + 7}
                stroke="#FFFFFF"
                strokeOpacity="0.45"
                strokeWidth="1.2"
              />
              <text
                x={tx}
                y={beamY - 14}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                className="fill-[#516B7E] dark:fill-[#9AC0DC]"
              >
                {m}m
              </text>
            </g>
          );
        })}

        {/* End labels A and B */}
        <text
          x={x0 - 26}
          y={beamY + 5}
          textAnchor="end"
          fontSize="14"
          fontWeight="900"
          className="fill-[#102B42] dark:fill-[#E6EDF3]"
        >
          A
        </text>
        <text
          x={x1 + 26}
          y={beamY + 5}
          textAnchor="start"
          fontSize="14"
          fontWeight="900"
          className="fill-[#102B42] dark:fill-[#E6EDF3]"
        >
          B
        </text>

        {/* Supports at A and B */}
        {renderSupport(x0, leftSupport, 'A')}
        {renderSupport(x1, rightSupport, 'B')}

        {/* Reaction arrows */}
        {renderVerticalReaction(
          x0,
          rAyDir,
          'R_Ay',
          showVerifiedValues ? sol.rAyKN : undefined
        )}
        {renderVerticalReaction(
          x1,
          rByDir,
          'R_By',
          showVerifiedValues ? sol.rByKN : undefined
        )}

        {/* Horizontal reaction indicator at A */}
        {showReactions && rAxDir && (
          <g className="text-[#516B7E] dark:text-[#A4C6E0]">
            {rAxDir === 'zero' ? (
              <text x={x0 - 44} y={beamY + 26} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="currentColor">
                R_Ax = 0
              </text>
            ) : (
              <>
                <line
                  x1={rAxDir === 'right' ? x0 - 62 : x0 - 24}
                  y1={beamY + 18}
                  x2={rAxDir === 'right' ? x0 - 24 : x0 - 62}
                  y2={beamY + 18}
                  stroke="#9A5509"
                  strokeWidth="2.5"
                />
                <text x={x0 - 44} y={beamY + 34} textAnchor="middle" fontSize="11" fontWeight="800" fill="#9A5509">
                  R_Ax ({rAxDir === 'right' ? '→' : '←'})
                </text>
              </>
            )}
          </g>
        )}

        {/* Bending Moment Diagram preview / verified subplot */}
        {renderBmdShape()}
      </svg>
    </div>
  );
}

export const StaticsBeamLab: React.FC<StaticsBeamLabProps> = ({
  exercise,
  langMode,
  onCompleteAttempt,
  attemptRecorded,
}) => {
  const fa = langMode !== 'en';
  const i = fa ? 0 : 1;
  const t = (a: string, b: string) => (fa ? a : b);
  const Forward = fa ? ChevronLeft : ChevronRight;

  const [step, setStep] = useState<number>(0);
  const [completedSteps, setCompletedSteps] = useState<boolean[]>([false, false, false, false, false]);
  const [feedback, setFeedback] = useState<StepEvaluationResult | null>(null);
  const [hintsShown, setHintsShown] = useState<number>(0);

  // Step 1 state: supports
  const [leftSupport, setLeftSupport] = useState<SupportChoice>('none');
  const [rightSupport, setRightSupport] = useState<SupportChoice>('none');

  // Step 2 state: reaction directions
  const [rAyDir, setRAyDir] = useState<ReactionDirection | null>(null);
  const [rByDir, setRByDir] = useState<ReactionDirection | null>(null);
  const [rAxDir, setRAxDir] = useState<ReactionDirection | null>(null);

  // Step 3 state: numeric reactions at a = 3 m
  const [rAVal, setRAVal] = useState('');
  const [rAUnit, setRAUnit] = useState('');
  const [rBVal, setRBVal] = useState('');
  const [rBUnit, setRBUnit] = useState('');

  // Step 4 state: BMD at a = 3 m
  const [bmdShape, setBmdShape] = useState<BmdShapeChoice | null>(null);
  const [bmdPeakM, setBmdPeakM] = useState<number | null>(null);
  const [mMaxVal, setMMaxVal] = useState('');
  const [mMaxUnit, setMMaxUnit] = useState('');

  // Step 5 state: transfer at a = 2 m
  const [tRAVal, setTRAVal] = useState('');
  const [tRAUnit, setTRAUnit] = useState('');
  const [tRBVal, setTRBVal] = useState('');
  const [tRBUnit, setTRBUnit] = useState('');
  const [tPeakM, setTPeakM] = useState<number | null>(null);
  const [tMMaxVal, setTMMaxVal] = useState('');
  const [tMMaxUnit, setTMMaxUnit] = useState('');

  const allDone = completedSteps.every(Boolean);
  const activeLoadPosM = step === 4 ? exercise.transferPosM : exercise.midspanPosM;

  const markStepDone = (idx: number) => {
    setCompletedSteps((prev) => {
      const next = [...prev];
      next[idx] = true;
      return next;
    });
  };

  const handleCheckStep = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    let res: StepEvaluationResult;
    if (step === 0) {
      res = evaluateBeamSupports(leftSupport, rightSupport);
    } else if (step === 1) {
      res = evaluateReactionDirections(rAyDir, rByDir, rAxDir);
    } else if (step === 2) {
      res = evaluateBeamReactionsStep(
        { rawValue: rAVal, unit: rAUnit },
        { rawValue: rBVal, unit: rBUnit },
        exercise.spanM,
        exercise.loadKN,
        exercise.midspanPosM,
        exercise.tolerance
      );
    } else if (step === 3) {
      res = evaluateBmdStep(
        bmdShape,
        bmdPeakM,
        { rawValue: mMaxVal, unit: mMaxUnit },
        exercise.spanM,
        exercise.loadKN,
        exercise.midspanPosM,
        exercise.tolerance
      );
    } else {
      res = evaluateTransferBeamStep(
        { rawValue: tRAVal, unit: tRAUnit },
        { rawValue: tRBVal, unit: tRBUnit },
        tPeakM,
        { rawValue: tMMaxVal, unit: tMMaxUnit },
        exercise.spanM,
        exercise.loadKN,
        exercise.transferPosM,
        exercise.tolerance
      );
    }

    setFeedback(res);
    if (res.ok) {
      markStepDone(step);
      if (step === 4) {
        onCompleteAttempt(true);
      }
    }
  };

  const handleNextStep = () => {
    if (step < 4) {
      setStep((s) => s + 1);
      setFeedback(null);
    }
  };

  const handleReset = () => {
    setStep(0);
    setCompletedSteps([false, false, false, false, false]);
    setFeedback(null);
    setHintsShown(0);
    setLeftSupport('none');
    setRightSupport('none');
    setRAyDir(null);
    setRByDir(null);
    setRAxDir(null);
    setRAVal('');
    setRAUnit('');
    setRBVal('');
    setRBUnit('');
    setBmdShape(null);
    setBmdPeakM(null);
    setMMaxVal('');
    setMMaxUnit('');
    setTRAVal('');
    setTRAUnit('');
    setTRBVal('');
    setTRBUnit('');
    setTPeakM(null);
    setTMMaxVal('');
    setTMMaxUnit('');
  };

  const stepDone = completedSteps[step];
  const errorBadge = feedback?.errorKind ? ERROR_KIND_BADGE[feedback.errorKind] : undefined;

  return (
    <div className="trip-ilab-statics" data-testid="statics-beam-lab">
      {/* 5-Stage Progress Stepper */}
      <nav
        className="trip-ilab-stepper"
        aria-label={t('مراحل آزمایشگاه استاتیک تیر ۶ متری', '6 m Statics Beam Lab stages')}
      >
        {STEP_LABELS.map((lbl, idx) => {
          const isCurrent = idx === step;
          const isDone = completedSteps[idx];
          const canJump = isDone || idx <= completedSteps.filter(Boolean).length;
          return (
            <button
              key={lbl[1]}
              type="button"
              disabled={!canJump}
              aria-current={isCurrent ? 'step' : undefined}
              data-testid={`statics-step-tab-${idx + 1}`}
              className={`trip-ilab-step-pill${isCurrent ? ' active' : ''}${isDone ? ' done' : ''}`}
              onClick={() => {
                if (!canJump) return;
                setStep(idx);
                setFeedback(null);
              }}
            >
              <span className="trip-ilab-step-num" aria-hidden="true">
                {isDone ? <Check size={14} strokeWidth={3} /> : formatDigits(idx + 1, fa)}
              </span>
              <span>{lbl[i]}</span>
            </button>
          );
        })}
      </nav>

      {/* Live Engineering SVG Beam Diagram */}
      <BeamDiagramSvg
        spanM={exercise.spanM}
        loadKN={exercise.loadKN}
        loadPosM={activeLoadPosM}
        leftSupport={leftSupport}
        rightSupport={rightSupport}
        rAyDir={step >= 1 ? (completedSteps[1] ? 'up' : rAyDir) : null}
        rByDir={step >= 1 ? (completedSteps[1] ? 'up' : rByDir) : null}
        rAxDir={step >= 1 ? (completedSteps[1] ? 'zero' : rAxDir) : null}
        showReactions={step >= 1}
        showVerifiedValues={(step === 2 && completedSteps[2]) || step === 3 || (step === 4 && completedSteps[4])}
        showBmd={step >= 3}
        selectedShape={step === 4 ? 'triangle_positive' : bmdShape}
        selectedPeakM={step === 4 ? tPeakM : bmdPeakM}
        bmdVerified={step === 3 ? completedSteps[3] : step === 4 ? completedSteps[4] : false}
        fa={fa}
      />

      {/* Interactive Stage Form */}
      <form className="trip-ilab-stage-card" onSubmit={handleCheckStep}>
        {step === 0 && (
          <div className="trip-ilab-stage-body" data-testid="statics-stage-1">
            <h3>{t('گام ۱: تکیه‌گاه‌های تیر سادهٔ ۶ متری را قرار بده', 'Step 1: Place Supports on the 6 m Beam')}</h3>
            <p className="trip-ilab-stage-desc">
              {t(
                'برای ساخت یک تیر سادهٔ معین و پایدار (بدون کشیدن و رها کردن)، نوع تکیه‌گاه را برای انتهای چپ (A) و انتهای راست (B) انتخاب کن:',
                'Build a stable, statically determinate simply supported beam (drag-free) by choosing the support type for End A and End B:'
              )}
            </p>

            <div className="trip-ilab-two-col">
              <fieldset className="trip-ilab-fieldset">
                <legend>{t('تکیه‌گاه A (x = 0 m)', 'Support A (x = 0 m)')}</legend>
                <div className="trip-ilab-choice-row">
                  {([
                    ['pin', 'مفصل (Pin)', 'Pin (2 unknowns)'],
                    ['roller', 'غلتک (Roller)', 'Roller (1 unknown)'],
                    ['none', 'بدون تکیه‌گاه', 'None'],
                  ] as const).map(([val, faLbl, enLbl]) => (
                    <button
                      key={val}
                      type="button"
                      aria-pressed={leftSupport === val}
                      data-testid={`support-a-${val}`}
                      className={`trip-ilab-chip${leftSupport === val ? ' active' : ''}`}
                      onClick={() => {
                        setLeftSupport(val);
                        setFeedback(null);
                      }}
                    >
                      {t(faLbl, enLbl)}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="trip-ilab-fieldset">
                <legend>{t('تکیه‌گاه B (x = 6 m)', 'Support B (x = 6 m)')}</legend>
                <div className="trip-ilab-choice-row">
                  {([
                    ['pin', 'مفصل (Pin)', 'Pin (2 unknowns)'],
                    ['roller', 'غلتک (Roller)', 'Roller (1 unknown)'],
                    ['none', 'بدون تکیه‌گاه', 'None'],
                  ] as const).map(([val, faLbl, enLbl]) => (
                    <button
                      key={val}
                      type="button"
                      aria-pressed={rightSupport === val}
                      data-testid={`support-b-${val}`}
                      className={`trip-ilab-chip${rightSupport === val ? ' active' : ''}`}
                      onClick={() => {
                        setRightSupport(val);
                        setFeedback(null);
                      }}
                    >
                      {t(faLbl, enLbl)}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="trip-ilab-stage-body" data-testid="statics-stage-2">
            <h3>{t('گام ۲: جهت واکنش‌های تکیه‌گاهی را پیش‌بینی کن', 'Step 2: Predict Reaction Vector Directions')}</h3>
            <p className="trip-ilab-stage-desc">
              {t(
                'بار قائم ۱۲ کیلونیوتن رو به پایین در وسط دهانه (x = 3 m) اثر می‌کند و هیچ بار افقی وجود ندارد. جهت هر واکنش چیست؟',
                'A 12 kN downward load acts at midspan (x = 3 m) with zero horizontal loading. Predict the direction of each reaction:'
              )}
            </p>

            <div className="trip-ilab-three-col">
              <fieldset className="trip-ilab-fieldset">
                <legend dir="ltr">R_Ay</legend>
                <div className="trip-ilab-choice-row">
                  {([
                    ['up', ArrowUp, t('رو به بالا (+y)', 'Upward (+y)')],
                    ['down', ArrowDown, t('رو به پایین (−y)', 'Downward (−y)')],
                    ['zero', Scale, t('صفر (0)', 'Zero (0)')],
                  ] as const).map(([val, Icon, label]) => (
                    <button
                      key={val}
                      type="button"
                      aria-pressed={rAyDir === val}
                      data-testid={`dir-ray-${val}`}
                      className={`trip-ilab-chip${rAyDir === val ? ' active' : ''}`}
                      onClick={() => {
                        setRAyDir(val);
                        setFeedback(null);
                      }}
                    >
                      <Icon size={15} aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="trip-ilab-fieldset">
                <legend dir="ltr">R_By</legend>
                <div className="trip-ilab-choice-row">
                  {([
                    ['up', ArrowUp, t('رو به بالا (+y)', 'Upward (+y)')],
                    ['down', ArrowDown, t('رو به پایین (−y)', 'Downward (−y)')],
                    ['zero', Scale, t('صفر (0)', 'Zero (0)')],
                  ] as const).map(([val, Icon, label]) => (
                    <button
                      key={val}
                      type="button"
                      aria-pressed={rByDir === val}
                      data-testid={`dir-rby-${val}`}
                      className={`trip-ilab-chip${rByDir === val ? ' active' : ''}`}
                      onClick={() => {
                        setRByDir(val);
                        setFeedback(null);
                      }}
                    >
                      <Icon size={15} aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="trip-ilab-fieldset">
                <legend dir="ltr">R_Ax</legend>
                <div className="trip-ilab-choice-row">
                  {([
                    ['zero', Scale, t('صفر (0)', 'Zero (0)')],
                    ['right', ArrowRight, t('راست (+x)', 'Right (+x)')],
                    ['left', ArrowLeft, t('چپ (−x)', 'Left (−x)')],
                  ] as const).map(([val, Icon, label]) => (
                    <button
                      key={val}
                      type="button"
                      aria-pressed={rAxDir === val}
                      data-testid={`dir-rax-${val}`}
                      className={`trip-ilab-chip${rAxDir === val ? ' active' : ''}`}
                      onClick={() => {
                        setRAxDir(val);
                        setFeedback(null);
                      }}
                    >
                      <Icon size={15} aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="trip-ilab-stage-body" data-testid="statics-stage-3">
            <h3>{t('گام ۳: مقدار واکنش‌های قائم را با واحد SI محاسبه کن', 'Step 3: Calculate Vertical Reactions with SI Units')}</h3>
            <p className="trip-ilab-stage-desc">
              <RichMathText
                text={t(
                  'تیر بدون وزن به طول $L = 6\\,\\text{m}$ زیر بار متمرکز $P = 12\\,\\text{kN}$ در وسط دهانه ($a = 3\\,\\text{m}$) قرار دارد. مقدار و واحد هر واکنش را بنویس (ارقام فارسی یا انگلیسی):',
                  'A weightless $L = 6\\,\\text{m}$ beam carries $P = 12\\,\\text{kN}$ at midspan ($a = 3\\,\\text{m}$). Enter the value and SI unit for each vertical reaction:'
                )}
              />
            </p>

            <div className="trip-ilab-two-col">
              <div className="trip-ilab-num-group">
                <label htmlFor="statics-ray-input" className="trip-ilab-label">
                  {t('واکنش قائم تکیه‌گاه A', 'Vertical Reaction at A')} (<span dir="ltr">R_Ay</span>)
                </label>
                <div className="trip-ilab-num-row">
                  <input
                    id="statics-ray-input"
                    data-testid="input-ray-value"
                    type="text"
                    inputMode="decimal"
                    dir="ltr"
                    placeholder={t('مثلاً ۶ یا 6', 'e.g. 6')}
                    value={rAVal}
                    onChange={(e) => {
                      setRAVal(e.target.value);
                      setFeedback(null);
                    }}
                  />
                  <select
                    aria-label={t('واحد R_Ay', 'Unit for R_Ay')}
                    data-testid="select-ray-unit"
                    dir="ltr"
                    value={rAUnit}
                    onChange={(e) => {
                      setRAUnit(e.target.value);
                      setFeedback(null);
                    }}
                  >
                    <option value="">{t('واحد...', 'Unit...')}</option>
                    {exercise.unitOptionsForce.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="trip-ilab-num-group">
                <label htmlFor="statics-rby-input" className="trip-ilab-label">
                  {t('واکنش قائم تکیه‌گاه B', 'Vertical Reaction at B')} (<span dir="ltr">R_By</span>)
                </label>
                <div className="trip-ilab-num-row">
                  <input
                    id="statics-rby-input"
                    data-testid="input-rby-value"
                    type="text"
                    inputMode="decimal"
                    dir="ltr"
                    placeholder={t('مثلاً ۶ یا 6', 'e.g. 6')}
                    value={rBVal}
                    onChange={(e) => {
                      setRBVal(e.target.value);
                      setFeedback(null);
                    }}
                  />
                  <select
                    aria-label={t('واحد R_By', 'Unit for R_By')}
                    data-testid="select-rby-unit"
                    dir="ltr"
                    value={rBUnit}
                    onChange={(e) => {
                      setRBUnit(e.target.value);
                      setFeedback(null);
                    }}
                  >
                    <option value="">{t('واحد...', 'Unit...')}</option>
                    {exercise.unitOptionsForce.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="trip-ilab-stage-body" data-testid="statics-stage-4">
            <h3>{t('گام ۴: ترسیم نمودار لنگر خمشی (BMD) و محاسبهٔ بیشینهٔ لنگر', 'Step 4: Sketch BMD Shape & Solve Peak Bending Moment')}</h3>
            <p className="trip-ilab-stage-desc">
              <RichMathText
                text={t(
                  'با داشتن $R_{Ay} = 6\\,\\text{kN}$ و $R_{By} = 6\\,\\text{kN}$ برای بار وسط دهانه ($a = 3\\,\\text{m}$)، شکل نمودار لنگر خمشی، محل رأس و مقدار $M_{\\max}$ را با واحد صحیح مشخص کن:',
                  'With $R_{Ay} = 6\\,\\text{kN}$ and $R_{By} = 6\\,\\text{kN}$ for the midspan load ($a = 3\\,\\text{m}$), choose the BMD shape, peak location, and $M_{\\max}$ with SI unit:'
                )}
              />
            </p>

            <fieldset className="trip-ilab-fieldset">
              <legend>{t('۱) شکل نمودار لنگر خمشی', '1) Bending Moment Diagram Shape')}</legend>
              <div className="trip-ilab-shape-grid">
                {([
                  ['triangle_positive', t('مثلث مثبت (+)', 'Positive Triangle (+)'), 'M 8,36 L 52,8 L 96,36 Z'],
                  ['triangle_negative', t('مثلث منفی (−)', 'Negative Triangle (−)'), 'M 8,10 L 52,36 L 96,10 Z'],
                  ['parabola_positive', t('سهمی مثبت', 'Positive Parabola'), 'M 8,36 Q 52,-6 96,36 Z'],
                  ['rectangle_constant', t('مستطیل ثابت', 'Constant Rectangle'), 'M 8,12 L 96,12 L 96,36 L 8,36 Z'],
                ] as const).map(([val, label, pathD]) => (
                  <button
                    key={val}
                    type="button"
                    aria-pressed={bmdShape === val}
                    data-testid={`bmd-shape-${val}`}
                    className={`trip-ilab-shape-card${bmdShape === val ? ' active' : ''}`}
                    onClick={() => {
                      setBmdShape(val);
                      setFeedback(null);
                    }}
                  >
                    <svg viewBox="0 0 104 44" className="w-24 h-10" aria-hidden="true">
                      <line x1="6" y1={val === 'triangle_negative' ? 10 : 36} x2="98" y2={val === 'triangle_negative' ? 10 : 36} stroke="currentColor" strokeOpacity="0.35" strokeDasharray="3 3" />
                      <path d={pathD} fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="2.4" />
                    </svg>
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="trip-ilab-two-col">
              <fieldset className="trip-ilab-fieldset">
                <legend>{t('۲) محل رخداد بیشینهٔ لنگر (x)', '2) Peak Moment Position (x)')}</legend>
                <div className="trip-ilab-choice-row" dir="ltr">
                  {PEAK_POSITIONS_M.map((pos) => (
                    <button
                      key={pos}
                      type="button"
                      aria-pressed={bmdPeakM === pos}
                      data-testid={`bmd-peak-${pos}`}
                      className={`trip-ilab-chip${bmdPeakM === pos ? ' active' : ''}`}
                      onClick={() => {
                        setBmdPeakM(pos);
                        setFeedback(null);
                      }}
                    >
                      x = {pos} m
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="trip-ilab-num-group">
                <label htmlFor="statics-mmax-input" className="trip-ilab-label">
                  {t('۳) بیشینهٔ لنگر خمشی مثبت', '3) Maximum Positive Moment')} (<span dir="ltr">M_max</span>)
                </label>
                <div className="trip-ilab-num-row">
                  <input
                    id="statics-mmax-input"
                    data-testid="input-mmax-value"
                    type="text"
                    inputMode="decimal"
                    dir="ltr"
                    placeholder={t('مثلاً ۱۸ یا 18', 'e.g. 18')}
                    value={mMaxVal}
                    onChange={(e) => {
                      setMMaxVal(e.target.value);
                      setFeedback(null);
                    }}
                  />
                  <select
                    aria-label={t('واحد M_max', 'Unit for M_max')}
                    data-testid="select-mmax-unit"
                    dir="ltr"
                    value={mMaxUnit}
                    onChange={(e) => {
                      setMMaxUnit(e.target.value);
                      setFeedback(null);
                    }}
                  >
                    <option value="">{t('واحد...', 'Unit...')}</option>
                    {exercise.unitOptionsMoment.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="trip-ilab-stage-body" data-testid="statics-stage-5">
            <div className="trip-ilab-transfer-callout">
              <Compass size={18} aria-hidden="true" />
              <span>
                {t(
                  'آزمون انتقال یادگیری: بار ۱۲ kN به فاصلهٔ a = 2 m از تکیه‌گاه A (و b = 4 m از B) جابه‌جا شد! حالا واکنش‌ها و بیشینهٔ لنگر چقدر می‌شوند؟',
                  'Transfer check: The 12 kN load moved to a = 2 m from support A (b = 4 m from B). Recompute the reactions and new peak moment:'
                )}
              </span>
            </div>

            <div className="trip-ilab-two-col">
              <div className="trip-ilab-num-group">
                <label htmlFor="transfer-ray-input" className="trip-ilab-label">
                  {t('واکنش جدید A', 'New Reaction at A')} (<span dir="ltr">R_Ay</span>)
                </label>
                <div className="trip-ilab-num-row">
                  <input
                    id="transfer-ray-input"
                    data-testid="transfer-ray-value"
                    type="text"
                    inputMode="decimal"
                    dir="ltr"
                    placeholder="?"
                    value={tRAVal}
                    onChange={(e) => {
                      setTRAVal(e.target.value);
                      setFeedback(null);
                    }}
                  />
                  <select
                    aria-label={t('واحد R_Ay جدید', 'Unit for new R_Ay')}
                    data-testid="transfer-ray-unit"
                    dir="ltr"
                    value={tRAUnit}
                    onChange={(e) => {
                      setTRAUnit(e.target.value);
                      setFeedback(null);
                    }}
                  >
                    <option value="">{t('واحد...', 'Unit...')}</option>
                    {exercise.unitOptionsForce.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="trip-ilab-num-group">
                <label htmlFor="transfer-rby-input" className="trip-ilab-label">
                  {t('واکنش جدید B', 'New Reaction at B')} (<span dir="ltr">R_By</span>)
                </label>
                <div className="trip-ilab-num-row">
                  <input
                    id="transfer-rby-input"
                    data-testid="transfer-rby-value"
                    type="text"
                    inputMode="decimal"
                    dir="ltr"
                    placeholder="?"
                    value={tRBVal}
                    onChange={(e) => {
                      setTRBVal(e.target.value);
                      setFeedback(null);
                    }}
                  />
                  <select
                    aria-label={t('واحد R_By جدید', 'Unit for new R_By')}
                    data-testid="transfer-rby-unit"
                    dir="ltr"
                    value={tRBUnit}
                    onChange={(e) => {
                      setTRBUnit(e.target.value);
                      setFeedback(null);
                    }}
                  >
                    <option value="">{t('واحد...', 'Unit...')}</option>
                    {exercise.unitOptionsForce.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="trip-ilab-two-col">
              <fieldset className="trip-ilab-fieldset">
                <legend>{t('محل جدید رأس لنگر (x)', 'New BMD Peak Position (x)')}</legend>
                <div className="trip-ilab-choice-row" dir="ltr">
                  {PEAK_POSITIONS_M.map((pos) => (
                    <button
                      key={pos}
                      type="button"
                      aria-pressed={tPeakM === pos}
                      data-testid={`transfer-peak-${pos}`}
                      className={`trip-ilab-chip${tPeakM === pos ? ' active' : ''}`}
                      onClick={() => {
                        setTPeakM(pos);
                        setFeedback(null);
                      }}
                    >
                      x = {pos} m
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="trip-ilab-num-group">
                <label htmlFor="transfer-mmax-input" className="trip-ilab-label">
                  {t('بیشینهٔ لنگر جدید', 'New Peak Moment')} (<span dir="ltr">M_max</span>)
                </label>
                <div className="trip-ilab-num-row">
                  <input
                    id="transfer-mmax-input"
                    data-testid="transfer-mmax-value"
                    type="text"
                    inputMode="decimal"
                    dir="ltr"
                    placeholder="?"
                    value={tMMaxVal}
                    onChange={(e) => {
                      setTMMaxVal(e.target.value);
                      setFeedback(null);
                    }}
                  />
                  <select
                    aria-label={t('واحد M_max جدید', 'Unit for new M_max')}
                    data-testid="transfer-mmax-unit"
                    dir="ltr"
                    value={tMMaxUnit}
                    onChange={(e) => {
                      setTMMaxUnit(e.target.value);
                      setFeedback(null);
                    }}
                  >
                    <option value="">{t('واحد...', 'Unit...')}</option>
                    {exercise.unitOptionsMoment.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Diagnostic Feedback Box */}
        {feedback && (
          <div
            role={feedback.ok ? 'status' : 'alert'}
            data-testid="statics-step-feedback"
            data-error-kind={feedback.errorKind ?? 'ok'}
            className={`trip-ilab-feedback ${feedback.ok ? 'ok' : 'err'}`}
          >
            <div className="trip-ilab-feedback-head">
              {feedback.ok ? (
                <CheckCircle2 size={18} aria-hidden="true" />
              ) : (
                <AlertTriangle size={18} aria-hidden="true" />
              )}
              <strong>
                {feedback.ok
                  ? t('تأیید مهندسی', 'Verified')
                  : errorBadge
                    ? errorBadge[i]
                    : t('نیاز به اصلاح', 'Needs Revision')}
              </strong>
            </div>
            <p>{fa ? feedback.feedbackFa : feedback.feedbackEn}</p>
          </div>
        )}

        {/* Action Row + Progressive Hints */}
        <div className="trip-ilab-actions">
          <button
            type="submit"
            className="trip-primary"
            data-testid="statics-check-step"
          >
            <Check size={17} />
            <span>{t('بررسی این مرحله', 'Check This Step')}</span>
          </button>

          {stepDone && step < 4 && (
            <button
              type="button"
              className="trip-gold"
              data-testid="statics-next-step"
              onClick={handleNextStep}
            >
              <span>{t('ادامه به مرحلهٔ بعد', 'Continue to Next Step')}</span>
              <Forward size={17} />
            </button>
          )}

          {hintsShown < exercise.hints.length && (
            <button
              type="button"
              className="trip-ilab-hint-btn"
              data-testid="statics-hint-btn"
              onClick={() => setHintsShown((h) => Math.min(exercise.hints.length, h + 1))}
            >
              <Lightbulb size={16} aria-hidden="true" />
              <span>
                {t(
                  `راهنمای گام ${formatDigits(hintsShown + 1, true)} از ${formatDigits(exercise.hints.length, true)}`,
                  `Hint ${hintsShown + 1} of ${exercise.hints.length}`
                )}
              </span>
            </button>
          )}

          <button
            type="button"
            className="trip-text"
            onClick={handleReset}
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>{t('شروع مجدد', 'Reset')}</span>
          </button>
        </div>

        {/* Progressive Hints List */}
        {hintsShown > 0 && (
          <div className="trip-ilab-hints" data-testid="statics-hints-box">
            {exercise.hints.slice(0, hintsShown).map((hint, idx) => (
              <p key={idx}>
                <strong>{t(`راهنمای ${formatDigits(idx + 1, true)}:`, `Hint ${idx + 1}:`)}</strong>{' '}
                {hint[i]}
              </p>
            ))}
          </div>
        )}
      </form>

      {/* Verified Complete Summary */}
      {allDone && (
        <section className="trip-ilab-complete" data-testid="statics-lab-complete">
          <div className="trip-ilab-complete-head">
            <CheckCircle2 size={22} aria-hidden="true" />
            <h3>
              {t(
                'آزمایشگاه تیر ۶ متری با موفقیت کامل شد!',
                '6 m Simply Supported Beam Lab Completed!'
              )}
            </h3>
            {attemptRecorded && (
              <span className="trip-ilab-recorded-chip" data-testid="attempt-recorded-badge">
                {t('ثبت دقیق در کارنامه (۱ تلاش · +۱۰ امتیاز)', 'Recorded once (+10 XP)')}
              </span>
            )}
          </div>
          <div className="trip-ilab-summary-math" dir="ltr">
            <TextbookMath
              expr="L=6\,\text{m},\; P=12\,\text{kN} \implies a=3\,\text{m}: R_A=R_B=6\,\text{kN},\; M_{\max}=18\,\text{kN}\cdot\text{m}\;\big|\; a=2\,\text{m}: R_A=8\,\text{kN},\; R_B=4\,\text{kN},\; M_{\max}=16\,\text{kN}\cdot\text{m}"
              displayMode={true}
            />
          </div>
        </section>
      )}
    </div>
  );
};
