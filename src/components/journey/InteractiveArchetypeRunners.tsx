import { isSpeechSupported, speakEnglish, stopEnglishSpeech } from '../../lib/english/english_speech';
import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Delete,
  HardHat,
  Lightbulb,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import type {
  AudioTranscriptExercise,
  ConnectionVisualExercise,
  DeflectionPredictionExercise,
  ErrorSpottingExercise,
  ExecutionDecisionExercise,
  FormulaBuilderExercise,
  InteractiveExerciseSpec,
  SieveSelectionExercise,
  SolutionCompletionExercise,
  SymbolUnitMatchExercise,
} from '../../data/journey/journey_interactive_exercises';
import {
  evaluateAudioTranscript,
  evaluateConnectionVisualId,
  evaluateDeflectionPrediction,
  evaluateErrorSpotting,
  evaluateExecutionDecision,
  evaluateFormulaBuilder,
  evaluateSieveSelection,
  evaluateSolutionCompletion,
  evaluateSymbolUnitMatch,
  type NumericUnitInput,
  type StepEvaluationResult,
} from '../../lib/journey/interactive_engine';
import { RichMathText, TextbookMath } from '../lesson/TextbookMath';

export interface ArchetypeRunnerProps {
  exercise: Exclude<InteractiveExerciseSpec, { archetype: 'statics_beam_session' }>;
  langMode: LangMode;
  onCompleteAttempt: (ok: boolean) => void;
  attemptRecorded: boolean;
}

const ERROR_LABELS: Record<string, [string, string]> = {
  unit_mismatch: ['خطای واحد SI', 'SI Unit Mismatch'],
  sign_error: ['خطای علامت', 'Sign Error'],
  common_misconception: ['خطای رایج مهندسی', 'Common Misconception'],
  value_out_of_tolerance: ['خطای عددی', 'Numeric Error'],
  invalid_number: ['عدد نامعتبر', 'Invalid Number'],
  empty: ['ورودی خالی', 'Missing Input'],
  concept_error: ['خطای مفهومی', 'Concept Check'],
  incomplete: ['ناتمام', 'Incomplete'],
};

function fmtNum(v: number | string, fa: boolean): string {
  const s = String(v);
  if (!fa) return s;
  return s.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)] ?? d).replace(/\./g, '٫');
}

function SharedFeedbackAndActions({
  fa,
  hints,
  hintsShown,
  onShowHint,
  feedback,
  passed,
  attemptRecorded,
  onReset,
  checkLabel,
}: {
  fa: boolean;
  hints: Array<[string, string]>;
  hintsShown: number;
  onShowHint: () => void;
  feedback: StepEvaluationResult | null;
  passed: boolean;
  attemptRecorded: boolean;
  onReset: () => void;
  checkLabel?: [string, string];
}) {
  const i = fa ? 0 : 1;
  const t = (a: string, b: string) => (fa ? a : b);
  const badge = feedback?.errorKind ? ERROR_LABELS[feedback.errorKind] : undefined;

  return (
    <>
      {feedback && (
        <div
          role={feedback.ok ? 'status' : 'alert'}
          data-testid="archetype-feedback"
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
                ? t('تأیید شد', 'Verified')
                : badge
                  ? badge[i]
                  : t('نیاز به اصلاح', 'Needs Revision')}
            </strong>
            {passed && attemptRecorded && (
              <span className="trip-ilab-recorded-chip" data-testid="attempt-recorded-badge">
                {t('ثبت دقیق در کارنامه (۱ تلاش · +۱۰ امتیاز)', 'Recorded once (+10 XP)')}
              </span>
            )}
          </div>
          <p>{fa ? feedback.feedbackFa : feedback.feedbackEn}</p>
        </div>
      )}

      <div className="trip-ilab-actions">
        <button type="submit" className="trip-primary" data-testid="archetype-check-btn">
          <Check size={17} />
          <span>{checkLabel ? checkLabel[i] : t('بررسی پاسخ', 'Check Answer')}</span>
        </button>

        {hintsShown < hints.length && (
          <button
            type="button"
            className="trip-ilab-hint-btn"
            data-testid="archetype-hint-btn"
            onClick={onShowHint}
          >
            <Lightbulb size={16} aria-hidden="true" />
            <span>
              {t(
                `راهنمای ${fmtNum(hintsShown + 1, true)} از ${fmtNum(hints.length, true)}`,
                `Hint ${hintsShown + 1} of ${hints.length}`
              )}
            </span>
          </button>
        )}

        <button type="button" className="trip-text" onClick={onReset}>
          <RotateCcw size={15} aria-hidden="true" />
          <span>{t('شروع مجدد', 'Reset')}</span>
        </button>
      </div>

      {hintsShown > 0 && (
        <div className="trip-ilab-hints" data-testid="archetype-hints-box">
          {hints.slice(0, hintsShown).map((h, idx) => (
            <p key={idx}>
              <strong>{t(`راهنمای ${fmtNum(idx + 1, true)}:`, `Hint ${idx + 1}:`)}</strong> {h[i]}
            </p>
          ))}
        </div>
      )}
    </>
  );
}

/* 1. Symbol & Unit Matching (drag-free click + keyboard select) */
function SymbolUnitMatchRunner({
  exercise,
  fa,
  onCompleteAttempt,
  attemptRecorded,
}: {
  exercise: SymbolUnitMatchExercise;
  fa: boolean;
  onCompleteAttempt: (ok: boolean) => void;
  attemptRecorded: boolean;
}) {
  const i = fa ? 0 : 1;
  const t = (a: string, b: string) => (fa ? a : b);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const [over, setOver] = useState('');
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [activePairId, setActivePairId] = useState<string>(exercise.pairs[0]?.id ?? '');
  const [feedback, setFeedback] = useState<StepEvaluationResult | null>(null);
  const [passed, setPassed] = useState(false);
  const [hintsShown, setHintsShown] = useState(0);

  const unitAt = (x: number, y: number) =>
    document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-unit-drop]')?.dataset.unitDrop;

  const assignUnit = (pairId: string, unit: string) => {
    setAssignments((prev) => ({ ...prev, [pairId]: unit }));
    setFeedback(null);
  };

  return (
    <form
      className="trip-ilab-stage-card"
      data-testid="runner-symbol-unit-match"
      onSubmit={(e) => {
        e.preventDefault();
        const res = evaluateSymbolUnitMatch(exercise, assignments);
        setFeedback(res);
        if (res.ok) {
          setPassed(true);
          onCompleteAttempt(true);
        }
      }}
    >
      <div className="trip-ilab-stage-body">
        <p className="trip-ilab-stage-desc">
          {t(
            'واحد را روی ردیف نماد بکش یا از منوی همان ردیف انتخاب کن.',
            'Drag a unit to a symbol or choose it from the dropdown.'
          )}
        </p>

        <div className="trip-ilab-match-grid">
          {exercise.pairs.map((pair) => {
            const isActive = activePairId === pair.id;
            return (
              <div
                key={pair.id}
                data-unit-drop={pair.id}
                data-over={over === pair.id}
                className={`trip-ilab-match-row${isActive ? ' active' : ''}`}
              >
                <button
                  type="button"
                  className="trip-ilab-match-sym"
                  aria-pressed={isActive}
                  onClick={() => setActivePairId(pair.id)}
                >
                  <span className="trip-ilab-sym-badge" dir="ltr">
                    <TextbookMath expr={pair.symbolLatex} displayMode={false} disableInteractive />
                  </span>
                  <span>{pair.quantity[i]}</span>
                </button>
                <select
                  aria-label={`${pair.quantity[i]} — ${t('انتخاب واحد', 'Select unit')}`}
                  data-testid={`match-select-${pair.id}`}
                  dir="ltr"
                  value={assignments[pair.id] ?? ''}
                  onChange={(e) => assignUnit(pair.id, e.target.value)}
                >
                  <option value="">{t('انتخاب واحد SI...', 'Choose SI unit...')}</option>
                  {exercise.unitPool.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>

        <div className="trip-ilab-bank" aria-label={t('بانک واحدهای سریع', 'Quick SI unit bank')}>
          <span className="trip-ilab-bank-label">
            {t('انتخاب سریع برای ردیف فعال:', 'Quick assign to active row:')}
          </span>
          <div className="trip-ilab-choice-row" dir="ltr">
            {exercise.unitPool.map((u) => (
              <button
                key={u}
                type="button"
                className={`trip-ilab-chip${assignments[activePairId] === u ? ' active' : ''}`}
                onPointerDown={e => {
                  if (!e.isPrimary || e.button !== 0) return;
                  drag.current = { x: e.clientX, y: e.clientY, moved: false };
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={e => {
                  if (!drag.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
                  const dx = e.clientX - drag.current.x;
                  const dy = e.clientY - drag.current.y;
                  if (Math.hypot(dx, dy) < 6 && !drag.current.moved) return;
                  drag.current.moved = true;
                  e.currentTarget.style.translate = `${dx}px ${dy}px`;
                  e.currentTarget.style.pointerEvents = 'none';
                  setOver(unitAt(e.clientX, e.clientY) ?? '');
                }}
                onLostPointerCapture={e => {
                  e.currentTarget.style.translate = '';
                  e.currentTarget.style.pointerEvents = '';
                  setOver('');
                }}
                onPointerUp={e => {
                  if (!drag.current?.moved) return;
                  const id = unitAt(e.clientX, e.clientY);
                  if (id) { setActivePairId(id); assignUnit(id, u); }
                }}
                onClick={e => {
                  if (e.detail && drag.current?.moved) return;
                  if (activePairId) assignUnit(activePairId, u);
                }}
              >
                {u}
              </button>
            ))}
          </div>
        </div>
      </div>

      <SharedFeedbackAndActions
        fa={fa}
        hints={exercise.hints}
        hintsShown={hintsShown}
        onShowHint={() => setHintsShown((h) => Math.min(exercise.hints.length, h + 1))}
        feedback={feedback}
        passed={passed}
        attemptRecorded={attemptRecorded}
        onReset={() => {
          setAssignments({});
          setFeedback(null);
          setPassed(false);
          setHintsShown(0);
        }}
      />
    </form>
  );
}

/* 2. Formula Builder (click/keyboard token composer) */
function FormulaBuilderRunner({
  exercise,
  fa,
  onCompleteAttempt,
  attemptRecorded,
}: {
  exercise: FormulaBuilderExercise;
  fa: boolean;
  onCompleteAttempt: (ok: boolean) => void;
  attemptRecorded: boolean;
}) {
  const i = fa ? 0 : 1;
  const t = (a: string, b: string) => (fa ? a : b);
  const [selected, setSelected] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<StepEvaluationResult | null>(null);
  const [passed, setPassed] = useState(false);
  const [hintsShown, setHintsShown] = useState(0);

  const tokenById = Object.fromEntries(exercise.tokens.map((tok) => [tok.id, tok]));

  const appendToken = (id: string) => {
    setSelected((prev) => [...prev, id]);
    setFeedback(null);
  };

  const removeAt = (idx: number) => {
    setSelected((prev) => prev.filter((_, j) => j !== idx));
    setFeedback(null);
  };

  return (
    <form
      className="trip-ilab-stage-card"
      data-testid="runner-formula-builder"
      onSubmit={(e) => {
        e.preventDefault();
        const res = evaluateFormulaBuilder(exercise, selected);
        setFeedback(res);
        if (res.ok) {
          setPassed(true);
          onCompleteAttempt(true);
        }
      }}
    >
      <div className="trip-ilab-stage-body">
        <p className="trip-ilab-stage-desc">
          <RichMathText text={exercise.targetPrompt[i]} />
        </p>

        {/* Active formula expression tray */}
        <div className="trip-ilab-formula-tray" dir="ltr" data-testid="formula-tray">
          <span className="trip-ilab-formula-lhs">
            <TextbookMath expr="P_{\text{cr}} =" displayMode={false} disableInteractive />
          </span>
          {selected.length === 0 ? (
            <span className="trip-ilab-formula-placeholder" dir={fa ? 'rtl' : 'ltr'}>
              {t('روی کاشی‌های پایین کلیک کن تا فرمول ساخته شود...', 'Click tiles below to assemble the formula...')}
            </span>
          ) : (
            <div className="trip-ilab-formula-slots">
              {selected.map((id, idx) => {
                const tok = tokenById[id];
                return (
                  <button
                    key={`${id}-${idx}`}
                    type="button"
                    className="trip-ilab-token placed"
                    title={t('کلیک برای حذف این کاشی', 'Click to remove this tile')}
                    onClick={() => removeAt(idx)}
                  >
                    <span>{tok?.label ?? id}</span>
                    <span className="sr-only">{t('حذف', 'Remove')}</span>
                  </button>
                );
              })}
            </div>
          )}
          {selected.length > 0 && (
            <button
              type="button"
              className="trip-ilab-undo-btn"
              aria-label={t('حذف آخرین کاشی', 'Remove last tile')}
              onClick={() => {
                setSelected((prev) => prev.slice(0, -1));
                setFeedback(null);
              }}
            >
              <Delete size={16} aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Click/Keyboard Tile Bank */}
        <div className="trip-ilab-bank">
          <span className="trip-ilab-bank-label">{t('بانک اجزای فرمول:', 'Formula tile bank:')}</span>
          <div className="trip-ilab-choice-row" dir="ltr">
            {exercise.tokens.map((tok) => (
              <button
                key={tok.id}
                type="button"
                data-testid={`formula-token-${tok.id}`}
                className="trip-ilab-token"
                onClick={() => appendToken(tok.id)}
              >
                {tok.label}
              </button>
            ))}
          </div>
        </div>

        {passed && (
          <div className="trip-ilab-summary-math" dir="ltr">
            <TextbookMath expr={exercise.solutionLatex} displayMode={true} />
          </div>
        )}
      </div>

      <SharedFeedbackAndActions
        fa={fa}
        hints={exercise.hints}
        hintsShown={hintsShown}
        onShowHint={() => setHintsShown((h) => Math.min(exercise.hints.length, h + 1))}
        feedback={feedback}
        passed={passed}
        attemptRecorded={attemptRecorded}
        onReset={() => {
          setSelected([]);
          setFeedback(null);
          setPassed(false);
          setHintsShown(0);
        }}
      />
    </form>
  );
}

/* 3. Solution Completion (inline numeric + SI unit blanks) */
function SolutionCompletionRunner({
  exercise,
  fa,
  onCompleteAttempt,
  attemptRecorded,
}: {
  exercise: SolutionCompletionExercise;
  fa: boolean;
  onCompleteAttempt: (ok: boolean) => void;
  attemptRecorded: boolean;
}) {
  const i = fa ? 0 : 1;
  const t = (a: string, b: string) => (fa ? a : b);
  const [inputs, setInputs] = useState<Record<string, NumericUnitInput>>({});
  const [feedback, setFeedback] = useState<StepEvaluationResult | null>(null);
  const [passed, setPassed] = useState(false);
  const [hintsShown, setHintsShown] = useState(0);

  const updateBlank = (id: string, patch: Partial<NumericUnitInput>) => {
    setInputs((prev) => ({
      ...prev,
      [id]: { rawValue: prev[id]?.rawValue ?? '', unit: prev[id]?.unit ?? '', ...patch },
    }));
    setFeedback(null);
  };

  return (
    <form
      className="trip-ilab-stage-card"
      data-testid="runner-solution-completion"
      onSubmit={(e) => {
        e.preventDefault();
        const res = evaluateSolutionCompletion(exercise, inputs);
        setFeedback(res);
        if (res.ok) {
          setPassed(true);
          onCompleteAttempt(true);
        }
      }}
    >
      <div className="trip-ilab-stage-body">
        <p className="trip-ilab-stage-desc">
          <RichMathText text={exercise.scenario[i]} />
        </p>

        <div className="trip-ilab-summary-math" dir="ltr">
          <TextbookMath expr={exercise.givenLatex} displayMode={true} />
        </div>

        <div className="trip-ilab-blanks">
          {exercise.blanks.map((blank) => {
            const val = inputs[blank.id] ?? { rawValue: '', unit: '' };
            return (
              <div key={blank.id} className="trip-ilab-blank-row">
                <div className="trip-ilab-blank-prompt">
                  <RichMathText text={blank.beforeText[i]} />
                </div>
                <div className="trip-ilab-num-row">
                  <input
                    type="text"
                    inputMode="decimal"
                    dir="ltr"
                    aria-label={blank.label[i]}
                    data-testid={`blank-val-${blank.id}`}
                    placeholder="?"
                    value={val.rawValue}
                    onChange={(e) => updateBlank(blank.id, { rawValue: e.target.value })}
                  />
                  <select
                    aria-label={`${blank.label[i]} — ${t('واحد', 'Unit')}`}
                    data-testid={`blank-unit-${blank.id}`}
                    dir="ltr"
                    value={val.unit}
                    onChange={(e) => updateBlank(blank.id, { unit: e.target.value })}
                  >
                    <option value="">{t('واحد...', 'Unit...')}</option>
                    {blank.unitOptions.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <SharedFeedbackAndActions
        fa={fa}
        hints={exercise.hints}
        hintsShown={hintsShown}
        onShowHint={() => setHintsShown((h) => Math.min(exercise.hints.length, h + 1))}
        feedback={feedback}
        passed={passed}
        attemptRecorded={attemptRecorded}
        onReset={() => {
          setInputs({});
          setFeedback(null);
          setPassed(false);
          setHintsShown(0);
        }}
      />
    </form>
  );
}

/* 4. Visual Connection ID (Steel Beam-to-Column Detail SVG) */
function ConnectionDetailSvg({
  kind,
  fa,
}: {
  kind: 'web_angle_shear' | 'welded_moment_rigid' | 'pinned_baseplate';
  fa: boolean;
}) {
  return (
    <div className="trip-ilab-canvas" dir="ltr">
      <svg
        viewBox="0 0 420 210"
        role="img"
        aria-label={
          fa
            ? 'دیتیل اتصال تیر فولادی به ستون با نبشی جان و بال‌های آزاد'
            : 'Steel beam-to-column double web-angle connection detail with unattached flanges'
        }
        className="w-full max-w-[420px] h-auto mx-auto block"
      >
        {/* Vertical Column */}
        <rect x="64" y="18" width="56" height="174" rx="3" className="fill-[#173B59]/15 stroke-[#173B59] dark:fill-[#64B5FF]/15 dark:stroke-[#89C2F0]" strokeWidth="2.5" />
        <line x1="76" y1="18" x2="76" y2="192" stroke="#173B59" strokeOpacity="0.4" strokeWidth="1.5" />
        <line x1="108" y1="18" x2="108" y2="192" stroke="#173B59" strokeOpacity="0.4" strokeWidth="1.5" />
        <text x="92" y="38" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-[#102B42] dark:fill-[#E6EDF3]">
          COLUMN
        </text>

        {/* Horizontal Beam with clear gap at flanges for shear connection */}
        <rect x="134" y="68" width="234" height="14" className="fill-[#0066D6]/20 stroke-[#0066D6] dark:fill-[#64B5FF]/20 dark:stroke-[#64B5FF]" strokeWidth="2" />
        <rect x="134" y="82" width="234" height="46" className="fill-[#0066D6]/10 stroke-[#0066D6] dark:fill-[#64B5FF]/10 dark:stroke-[#64B5FF]" strokeWidth="1.6" />
        <rect x="134" y="128" width="234" height="14" className="fill-[#0066D6]/20 stroke-[#0066D6] dark:fill-[#64B5FF]/20 dark:stroke-[#64B5FF]" strokeWidth="2" />

        {kind === 'web_angle_shear' && (
          <>
            {/* Gap callout showing flanges are FREE */}
            <text x="168" y="56" fontSize="11" fontWeight="800" className="fill-[#9A5509] dark:fill-[#FFD78B]">
              Free flange gap (no weld)
            </text>
            <line x1="127" y1="60" x2="127" y2="76" stroke="#9A5509" strokeWidth="1.8" strokeDasharray="3 2" />
            {/* Double Web Angle + 3 Bolts */}
            <rect x="120" y="84" width="38" height="42" rx="3" fill="#007D6E" fillOpacity="0.22" stroke="#007D6E" strokeWidth="2.2" />
            {[94, 105, 116].map((cy) => (
              <circle key={cy} cx="144" cy={cy} r="3.8" fill="#102B42" stroke="#FFFFFF" strokeWidth="1.2" />
            ))}
            <text x="238" y="109" textAnchor="middle" fontSize="11.5" fontWeight="800" className="fill-[#102B42] dark:fill-[#E6EDF3]">
              Double Web Angle + Bolts (Web only)
            </text>
            {/* Shear V arrow */}
            <line x1="334" y1="36" x2="334" y2="62" stroke="#C2410C" strokeWidth="3" />
            <polygon points="334,66 328,55 340,55" fill="#C2410C" />
            <text x="334" y="29" textAnchor="middle" fontSize="12" fontWeight="800" fill="#C2410C">
              V (Shear)
            </text>
          </>
        )}
      </svg>
    </div>
  );
}

function ConnectionVisualRunner({
  exercise,
  fa,
  onCompleteAttempt,
  attemptRecorded,
}: {
  exercise: ConnectionVisualExercise;
  fa: boolean;
  onCompleteAttempt: (ok: boolean) => void;
  attemptRecorded: boolean;
}) {
  const i = fa ? 0 : 1;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<StepEvaluationResult | null>(null);
  const [passed, setPassed] = useState(false);
  const [hintsShown, setHintsShown] = useState(0);

  return (
    <form
      className="trip-ilab-stage-card"
      data-testid="runner-connection-visual"
      onSubmit={(e) => {
        e.preventDefault();
        const res = evaluateConnectionVisualId(exercise, selectedId);
        setFeedback(res);
        if (res.ok) {
          setPassed(true);
          onCompleteAttempt(true);
        }
      }}
    >
      <div className="trip-ilab-stage-body">
        <p className="trip-ilab-stage-desc">
          <RichMathText text={exercise.prompt[i]} />
        </p>

        <ConnectionDetailSvg kind={exercise.targetSvgKind} fa={fa} />

        <div className="trip-ilab-option-stack">
          {exercise.options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={selectedId === opt.id}
              data-testid={`conn-opt-${opt.id}`}
              className={`trip-ilab-option-card${selectedId === opt.id ? ' active' : ''}`}
              onClick={() => {
                setSelectedId(opt.id);
                setFeedback(null);
              }}
            >
              <strong>{opt.label[i]}</strong>
              <small>{opt.behaviorSummary[i]}</small>
            </button>
          ))}
        </div>
      </div>

      <SharedFeedbackAndActions
        fa={fa}
        hints={exercise.hints}
        hintsShown={hintsShown}
        onShowHint={() => setHintsShown((h) => Math.min(exercise.hints.length, h + 1))}
        feedback={feedback}
        passed={passed}
        attemptRecorded={attemptRecorded}
        onReset={() => {
          setSelectedId(null);
          setFeedback(null);
          setPassed(false);
          setHintsShown(0);
        }}
      />
    </form>
  );
}

/* 5. USCS Sieve Selection */
function SieveSelectionRunner({
  exercise,
  fa,
  onCompleteAttempt,
  attemptRecorded,
}: {
  exercise: SieveSelectionExercise;
  fa: boolean;
  onCompleteAttempt: (ok: boolean) => void;
  attemptRecorded: boolean;
}) {
  const i = fa ? 0 : 1;
  const t = (a: string, b: string) => (fa ? a : b);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<StepEvaluationResult | null>(null);
  const [passed, setPassed] = useState(false);
  const [hintsShown, setHintsShown] = useState(0);

  const toggleSieve = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
    setFeedback(null);
  };

  return (
    <form
      className="trip-ilab-stage-card"
      data-testid="runner-sieve-selection"
      onSubmit={(e) => {
        e.preventDefault();
        const res = evaluateSieveSelection(exercise, selectedIds);
        setFeedback(res);
        if (res.ok) {
          setPassed(true);
          onCompleteAttempt(true);
        }
      }}
    >
      <div className="trip-ilab-stage-body">
        <p className="trip-ilab-stage-desc">
          <RichMathText text={exercise.prompt[i]} />
        </p>

        <div className="trip-ilab-sieve-stack">
          {exercise.sieves.map((sieve) => {
            const active = selectedIds.includes(sieve.id);
            const barWidth = Math.max(12, Math.min(100, (Math.log10(sieve.apertureMm * 100) / 2.8) * 100));
            return (
              <button
                key={sieve.id}
                type="button"
                aria-pressed={active}
                data-testid={`sieve-btn-${sieve.id}`}
                className={`trip-ilab-sieve-card${active ? ' active' : ''}`}
                onClick={() => toggleSieve(sieve.id)}
              >
                <span className="trip-ilab-sieve-badge" dir="ltr">
                  {sieve.sieveNumber}
                </span>
                <span className="trip-ilab-sieve-copy">
                  <strong>{sieve.label[i]}</strong>
                  <span className="trip-ilab-sieve-mesh" aria-hidden="true">
                    <span style={{ width: `${barWidth}%` }} />
                  </span>
                </span>
                <span className="trip-ilab-sieve-check" aria-hidden="true">
                  {active ? <Check size={16} strokeWidth={3} /> : t('انتخاب', 'Pick')}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <SharedFeedbackAndActions
        fa={fa}
        hints={exercise.hints}
        hintsShown={hintsShown}
        onShowHint={() => setHintsShown((h) => Math.min(exercise.hints.length, h + 1))}
        feedback={feedback}
        passed={passed}
        attemptRecorded={attemptRecorded}
        onReset={() => {
          setSelectedIds([]);
          setFeedback(null);
          setPassed(false);
          setHintsShown(0);
        }}
      />
    </form>
  );
}

/* 6. Error Spotting */
function ErrorSpottingRunner({
  exercise,
  fa,
  onCompleteAttempt,
  attemptRecorded,
}: {
  exercise: ErrorSpottingExercise;
  fa: boolean;
  onCompleteAttempt: (ok: boolean) => void;
  attemptRecorded: boolean;
}) {
  const i = fa ? 0 : 1;
  const t = (a: string, b: string) => (fa ? a : b);
  const [selectedLineId, setSelectedLineId] = useState<string | null>(null);
  const [selectedCauseId, setSelectedCauseId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<StepEvaluationResult | null>(null);
  const [passed, setPassed] = useState(false);
  const [hintsShown, setHintsShown] = useState(0);

  return (
    <form
      className="trip-ilab-stage-card"
      data-testid="runner-error-spotting"
      onSubmit={(e) => {
        e.preventDefault();
        const res = evaluateErrorSpotting(exercise, selectedLineId, selectedCauseId);
        setFeedback(res);
        if (res.ok) {
          setPassed(true);
          onCompleteAttempt(true);
        }
      }}
    >
      <div className="trip-ilab-stage-body">
        <p className="trip-ilab-stage-desc">
          <RichMathText text={exercise.scenario[i]} />
        </p>

        <fieldset className="trip-ilab-fieldset">
          <legend>{t('۱) روی خطی که خطای مهندسی دارد کلیک کن:', '1) Click the line containing the engineering error:')}</legend>
          <div className="trip-ilab-option-stack">
            {exercise.lines.map((line) => (
              <button
                key={line.id}
                type="button"
                aria-pressed={selectedLineId === line.id}
                data-testid={`err-line-${line.id}`}
                className={`trip-ilab-option-card${selectedLineId === line.id ? ' active' : ''}`}
                onClick={() => {
                  setSelectedLineId(line.id);
                  setFeedback(null);
                }}
              >
                <strong>
                  {t(`خط ${fmtNum(line.stepNumber, true)}:`, `Line ${line.stepNumber}:`)} {line.text[i]}
                </strong>
                <div className="mt-1" dir="ltr">
                  <TextbookMath expr={line.latex} displayMode={false} disableInteractive />
                </div>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="trip-ilab-fieldset">
          <legend>{t('۲) علت دقیق خطا چیست؟', '2) What is the exact root cause?')}</legend>
          <div className="trip-ilab-option-stack">
            {exercise.causeOptions.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={selectedCauseId === c.id}
                data-testid={`err-cause-${c.id}`}
                className={`trip-ilab-option-card${selectedCauseId === c.id ? ' active' : ''}`}
                onClick={() => {
                  setSelectedCauseId(c.id);
                  setFeedback(null);
                }}
              >
                <strong>{c.label[i]}</strong>
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <SharedFeedbackAndActions
        fa={fa}
        hints={exercise.hints}
        hintsShown={hintsShown}
        onShowHint={() => setHintsShown((h) => Math.min(exercise.hints.length, h + 1))}
        feedback={feedback}
        passed={passed}
        attemptRecorded={attemptRecorded}
        onReset={() => {
          setSelectedLineId(null);
          setSelectedCauseId(null);
          setFeedback(null);
          setPassed(false);
          setHintsShown(0);
        }}
      />
    </form>
  );
}

/* 7. Deflection Prediction */
function DeflectionCurveThumb({
  kind,
}: {
  kind: 'cantilever_down_convex' | 'cantilever_up_concave' | 'simply_supported_sag' | 's_curve_inflection';
}) {
  const path =
    kind === 'cantilever_down_convex'
      ? 'M 14,18 C 52,18 82,24 114,44'
      : kind === 'simply_supported_sag'
        ? 'M 14,18 Q 64,46 114,18'
        : 'M 14,18 C 46,38 78,4 114,34';

  return (
    <svg viewBox="0 0 128 54" className="w-28 h-12" aria-hidden="true">
      {/* Fixed wall */}
      <line x1="14" y1="6" x2="14" y2="48" stroke="currentColor" strokeWidth="3" />
      {/* Undeformed dashed reference */}
      <line x1="14" y1="18" x2="114" y2="18" stroke="currentColor" strokeOpacity="0.3" strokeDasharray="3 3" />
      <path d={path} fill="none" stroke="currentColor" strokeWidth="2.8" />
    </svg>
  );
}

function DeflectionPredictionRunner({
  exercise,
  fa,
  onCompleteAttempt,
  attemptRecorded,
}: {
  exercise: DeflectionPredictionExercise;
  fa: boolean;
  onCompleteAttempt: (ok: boolean) => void;
  attemptRecorded: boolean;
}) {
  const i = fa ? 0 : 1;
  const t = (a: string, b: string) => (fa ? a : b);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedFiber, setSelectedFiber] = useState<'top' | 'bottom' | null>(null);
  const [feedback, setFeedback] = useState<StepEvaluationResult | null>(null);
  const [passed, setPassed] = useState(false);
  const [hintsShown, setHintsShown] = useState(0);

  return (
    <form
      className="trip-ilab-stage-card"
      data-testid="runner-deflection-prediction"
      onSubmit={(e) => {
        e.preventDefault();
        const res = evaluateDeflectionPrediction(exercise, selectedId, selectedFiber);
        setFeedback(res);
        if (res.ok) {
          setPassed(true);
          onCompleteAttempt(true);
        }
      }}
    >
      <div className="trip-ilab-stage-body">
        <p className="trip-ilab-stage-desc">
          <RichMathText text={exercise.scenario[i]} />
        </p>

        <fieldset className="trip-ilab-fieldset">
          <legend>{t('۱) شکل منحنی تغییر شکل ارتجاعی:', '1) Select the qualitative elastic curve:')}</legend>
          <div className="trip-ilab-shape-grid">
            {exercise.options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={selectedId === opt.id}
                data-testid={`defl-opt-${opt.id}`}
                className={`trip-ilab-shape-card${selectedId === opt.id ? ' active' : ''}`}
                onClick={() => {
                  setSelectedId(opt.id);
                  setFeedback(null);
                }}
              >
                <DeflectionCurveThumb kind={opt.curveKind} />
                <span>{opt.label[i]}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="trip-ilab-fieldset">
          <legend>{t('۲) کدام تار تحت کشش قرار می‌گیرد (محل آرماتور اصلی)؟', '2) Which fiber is in tension (main rebar zone)?')}</legend>
          <div className="trip-ilab-choice-row">
            {([
              ['top', t('تار بالایی (Top fiber)', 'Top fiber')],
              ['bottom', t('تار پایینی (Bottom fiber)', 'Bottom fiber')],
            ] as const).map(([val, label]) => (
              <button
                key={val}
                type="button"
                aria-pressed={selectedFiber === val}
                data-testid={`defl-fiber-${val}`}
                className={`trip-ilab-chip${selectedFiber === val ? ' active' : ''}`}
                onClick={() => {
                  setSelectedFiber(val);
                  setFeedback(null);
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <SharedFeedbackAndActions
        fa={fa}
        hints={exercise.hints}
        hintsShown={hintsShown}
        onShowHint={() => setHintsShown((h) => Math.min(exercise.hints.length, h + 1))}
        feedback={feedback}
        passed={passed}
        attemptRecorded={attemptRecorded}
        onReset={() => {
          setSelectedId(null);
          setSelectedFiber(null);
          setFeedback(null);
          setPassed(false);
          setHintsShown(0);
        }}
      />
    </form>
  );
}

/* 8. Audio with Accessible Bilingual Transcript */
function AudioTranscriptRunner({
  exercise,
  fa,
  onCompleteAttempt,
  attemptRecorded,
}: {
  exercise: AudioTranscriptExercise;
  fa: boolean;
  onCompleteAttempt: (ok: boolean) => void;
  attemptRecorded: boolean;
}) {
  const i = fa ? 0 : 1;
  const t = (a: string, b: string) => (fa ? a : b);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [rate, setRate] = useState<number>(0.95);
  const [feedback, setFeedback] = useState<StepEvaluationResult | null>(null);
  const [passed, setPassed] = useState(false);
  const [hintsShown, setHintsShown] = useState(0);

  const speechAvailable = isSpeechSupported();

  useEffect(() => () => {
    if (exercise.audioLang === 'en-US') stopEnglishSpeech();
    else if (speechAvailable) window.speechSynthesis.cancel();
  }, [exercise.audioLang, exercise.audioTextEn, speechAvailable]);

  const toggleSpeech = () => {
    if (!speechAvailable) return;
    if (speaking) {
      if (exercise.audioLang === 'en-US') stopEnglishSpeech();
      else window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    if (exercise.audioLang === 'en-US') {
      const finish = () => setSpeaking(false);
      setSpeaking(speakEnglish(exercise.audioTextEn, { rate, onEnd: finish, onCancel: finish }));
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(exercise.audioTextEn);
    utter.lang = exercise.audioLang;
    utter.rate = rate;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  return (
    <form
      className="trip-ilab-stage-card"
      data-testid="runner-audio-transcript"
      onSubmit={(e) => {
        e.preventDefault();
        const res = evaluateAudioTranscript(exercise, selectedId);
        setFeedback(res);
        if (res.ok) {
          setPassed(true);
          onCompleteAttempt(true);
        }
      }}
    >
      <div className="trip-ilab-stage-body">
        {/* Audio Player Bar + Always-Accessible Transcript */}
        <div className="trip-ilab-audio-box">
          <div className="trip-ilab-audio-controls">
            <button
              type="button"
              className="trip-ilab-chip active"
              disabled={!speechAvailable}
              data-testid="audio-play-btn"
              onClick={toggleSpeech}
            >
              {speaking ? <Square size={15} aria-hidden="true" /> : <Play size={15} fill="currentColor" aria-hidden="true" />}
              <span>
                {speaking
                  ? t('توقف پخش صوتی', 'Stop audio')
                  : t('پخش صوتی گزارش کارگاه (EN)', 'Play site briefing (EN)')}
              </span>
            </button>
            <button
              type="button"
              className="trip-ilab-chip"
              onClick={() => setRate((r) => (r < 0.9 ? 1.0 : 0.8))}
            >
              <Volume2 size={15} aria-hidden="true" />
              <span dir="ltr">{rate < 0.9 ? '0.8x' : '1.0x'}</span>
            </button>
          </div>

          <div className="trip-ilab-transcript" data-testid="audio-transcript-box">
            <p dir="ltr" className="trip-ilab-transcript-en">
              {exercise.transcriptEn}
            </p>
            <p dir="rtl" className="trip-ilab-transcript-fa">
              {exercise.transcriptFa}
            </p>
          </div>
        </div>

        <p className="trip-ilab-stage-desc font-bold">{exercise.question[i]}</p>

        <div className="trip-ilab-option-stack">
          {exercise.options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={selectedId === opt.id}
              data-testid={`audio-opt-${opt.id}`}
              className={`trip-ilab-option-card${selectedId === opt.id ? ' active' : ''}`}
              onClick={() => {
                setSelectedId(opt.id);
                setFeedback(null);
              }}
            >
              <strong>{opt.label[i]}</strong>
            </button>
          ))}
        </div>
      </div>

      <SharedFeedbackAndActions
        fa={fa}
        hints={exercise.hints}
        hintsShown={hintsShown}
        onShowHint={() => setHintsShown((h) => Math.min(exercise.hints.length, h + 1))}
        feedback={feedback}
        passed={passed}
        attemptRecorded={attemptRecorded}
        onReset={() => {
          setSelectedId(null);
          setFeedback(null);
          setPassed(false);
          setHintsShown(0);
        }}
      />
    </form>
  );
}

/* 9. Field Execution Decision */
function ExecutionDecisionRunner({
  exercise,
  fa,
  onCompleteAttempt,
  attemptRecorded,
}: {
  exercise: ExecutionDecisionExercise;
  fa: boolean;
  onCompleteAttempt: (ok: boolean) => void;
  attemptRecorded: boolean;
}) {
  const i = fa ? 0 : 1;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<StepEvaluationResult | null>(null);
  const [passed, setPassed] = useState(false);
  const [hintsShown, setHintsShown] = useState(0);

  return (
    <form
      className="trip-ilab-stage-card"
      data-testid="runner-execution-decision"
      onSubmit={(e) => {
        e.preventDefault();
        const res = evaluateExecutionDecision(exercise, selectedId);
        setFeedback(res);
        if (res.ok) {
          setPassed(true);
          onCompleteAttempt(true);
        }
      }}
    >
      <div className="trip-ilab-stage-body">
        <div className="trip-ilab-transfer-callout">
          <HardHat size={18} aria-hidden="true" />
          <span>{exercise.codeReference[i]}</span>
        </div>

        <p className="trip-ilab-stage-desc">
          <RichMathText text={exercise.siteScenario[i]} />
        </p>

        <div className="trip-ilab-option-stack">
          {exercise.options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={selectedId === opt.id}
              data-testid={`exec-opt-${opt.id}`}
              className={`trip-ilab-option-card${selectedId === opt.id ? ' active' : ''}`}
              onClick={() => {
                setSelectedId(opt.id);
                setFeedback(null);
              }}
            >
              <strong>{opt.label[i]}</strong>
            </button>
          ))}
        </div>
      </div>

      <SharedFeedbackAndActions
        fa={fa}
        hints={exercise.hints}
        hintsShown={hintsShown}
        onShowHint={() => setHintsShown((h) => Math.min(exercise.hints.length, h + 1))}
        feedback={feedback}
        passed={passed}
        attemptRecorded={attemptRecorded}
        onReset={() => {
          setSelectedId(null);
          setFeedback(null);
          setPassed(false);
          setHintsShown(0);
        }}
      />
    </form>
  );
}

export const InteractiveArchetypeRunner: React.FC<ArchetypeRunnerProps> = ({
  exercise,
  langMode,
  onCompleteAttempt,
  attemptRecorded,
}) => {
  const fa = langMode !== 'en';
  switch (exercise.archetype) {
    case 'symbol_unit_match':
      return (
        <SymbolUnitMatchRunner
          exercise={exercise}
          fa={fa}
          onCompleteAttempt={onCompleteAttempt}
          attemptRecorded={attemptRecorded}
        />
      );
    case 'formula_builder':
      return (
        <FormulaBuilderRunner
          exercise={exercise}
          fa={fa}
          onCompleteAttempt={onCompleteAttempt}
          attemptRecorded={attemptRecorded}
        />
      );
    case 'solution_completion':
      return (
        <SolutionCompletionRunner
          exercise={exercise}
          fa={fa}
          onCompleteAttempt={onCompleteAttempt}
          attemptRecorded={attemptRecorded}
        />
      );
    case 'connection_visual_id':
      return (
        <ConnectionVisualRunner
          exercise={exercise}
          fa={fa}
          onCompleteAttempt={onCompleteAttempt}
          attemptRecorded={attemptRecorded}
        />
      );
    case 'sieve_selection':
      return (
        <SieveSelectionRunner
          exercise={exercise}
          fa={fa}
          onCompleteAttempt={onCompleteAttempt}
          attemptRecorded={attemptRecorded}
        />
      );
    case 'error_spotting':
      return (
        <ErrorSpottingRunner
          exercise={exercise}
          fa={fa}
          onCompleteAttempt={onCompleteAttempt}
          attemptRecorded={attemptRecorded}
        />
      );
    case 'deflection_prediction':
      return (
        <DeflectionPredictionRunner
          exercise={exercise}
          fa={fa}
          onCompleteAttempt={onCompleteAttempt}
          attemptRecorded={attemptRecorded}
        />
      );
    case 'audio_with_transcript':
      return (
        <AudioTranscriptRunner
          exercise={exercise}
          fa={fa}
          onCompleteAttempt={onCompleteAttempt}
          attemptRecorded={attemptRecorded}
        />
      );
    case 'execution_decision':
      return (
        <ExecutionDecisionRunner
          exercise={exercise}
          fa={fa}
          onCompleteAttempt={onCompleteAttempt}
          attemptRecorded={attemptRecorded}
        />
      );
  }
};
