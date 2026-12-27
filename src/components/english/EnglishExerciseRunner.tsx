import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import type { EnglishExercise } from '../../data/faculties/fac13/fac13_english_types';
import { FAC13_DIAGRAM_SPECS } from '../../data/faculties/fac13/fac13_general_lessons';
import {
  EXERCISE_TYPE_LABELS,
  evaluateEnglishExercise,
  type ExerciseEvaluationResult,
  type ExerciseUserInput,
} from '../../lib/english/english_exercise_engine';
import { isSpeechSupported, speakEnglish } from '../../lib/english/english_speech';

interface EnglishExerciseRunnerProps {
  exercises: EnglishExercise[];
  langMode: LangMode;
  accent: 'en-US' | 'en-GB';
  speechRate: number;
  onExerciseEvaluated: (
    exercise: EnglishExercise,
    result: ExerciseEvaluationResult
  ) => void;
  onAllCompleted?: (summary: { correct: number; total: number }) => void;
}

const EngineeringDiagramSvg: React.FC<{
  kind: 'concrete_curing_curve' | 'steel_stress_strain';
}> = ({ kind }) => {
  if (kind === 'concrete_curing_curve') {
    return (
      <svg
        viewBox="0 0 560 220"
        className="w-full h-auto max-h-[240px]"
        role="img"
        aria-label="Concrete compressive strength vs curing age chart comparing moist curing and air drying"
      >
        <rect x="0" y="0" width="560" height="220" rx="10" className="fill-slate-50 dark:fill-[#0D1C29]" />
        {/* Grid lines */}
        {[40, 80, 120, 160].map((y) => (
          <line
            key={y}
            x1="64"
            y1={y}
            x2="520"
            y2={y}
            className="stroke-slate-200 dark:stroke-slate-800"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
        ))}
        {/* Axes */}
        <line x1="64" y1="24" x2="64" y2="178" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.5" />
        <line x1="64" y1="178" x2="524" y2="178" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.5" />

        {/* Y labels */}
        <text x="54" y="44" textAnchor="end" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-mono">100%</text>
        <text x="54" y="84" textAnchor="end" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-mono">75%</text>
        <text x="54" y="124" textAnchor="end" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-mono">50%</text>
        <text x="54" y="164" textAnchor="end" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-mono">25%</text>

        {/* X labels */}
        <text x="64" y="196" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-mono">0d</text>
        <text x="178" y="196" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-mono">7d</text>
        <text x="292" y="196" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-mono">14d</text>
        <text x="406" y="196" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-mono">21d</text>
        <text x="512" y="196" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-mono">28d</text>

        {/* Moist-cured curve (reaches 100% at 28d) */}
        <path
          d="M 64 178 Q 130 96, 178 78 T 292 56 T 512 40"
          fill="none"
          stroke="#173B59"
          strokeWidth="3"
          className="dark:stroke-[#5FA3D9]"
        />
        <circle cx="178" cy="78" r="4" className="fill-[#173B59] dark:fill-[#5FA3D9]" />
        <circle cx="512" cy="40" r="4.5" className="fill-[#173B59] dark:fill-[#5FA3D9]" />
        <text x="355" y="34" className="fill-[#173B59] dark:fill-[#7DB4DD] text-[11px] font-semibold">
          Continuous Moist Curing (~100% at 28d)
        </text>

        {/* Air-dried curve (plateaus ~55%) */}
        <path
          d="M 64 178 Q 130 120, 178 114 L 292 112 L 512 111"
          fill="none"
          stroke="#0066D6"
          strokeWidth="2.8"
          strokeDasharray="6 4"
        />
        <circle cx="178" cy="114" r="4" fill="#0066D6" />
        <circle cx="512" cy="111" r="4" fill="#0066D6" />
        <text x="320" y="132" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[11px] font-semibold">
          Air-Dried After Demolding (~55% plateau)
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 560 220"
      className="w-full h-auto max-h-[240px]"
      role="img"
      aria-label="Uniaxial stress-strain curve of structural mild steel showing elastic, yield plateau, strain hardening, and necking regions"
    >
      <rect x="0" y="0" width="560" height="220" rx="10" className="fill-slate-50 dark:fill-[#0D1C29]" />
      {/* Axes */}
      <line x1="60" y1="22" x2="60" y2="180" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.5" />
      <line x1="60" y1="180" x2="528" y2="180" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.5" />
      <text x="20" y="34" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-mono">σ (MPa)</text>
      <text x="488" y="200" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-mono">ε (Strain)</text>

      {/* Vertical dashed regime markers */}
      {[104, 198, 376].map((x) => (
        <line
          key={x}
          x1={x}
          y1="30"
          x2={x}
          y2="180"
          className="stroke-slate-300 dark:stroke-slate-700"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
      ))}

      {/* Stress-strain curve O -> A -> B -> C -> D -> E */}
      <path
        d="M 60 180 L 96 108 L 104 102 L 198 104 Q 280 54, 376 44 Q 445 50, 488 86"
        fill="none"
        stroke="#173B59"
        strokeWidth="3"
        className="dark:stroke-[#5FA3D9]"
      />

      {/* Labeled points */}
      {[
        { x: 60, y: 180, label: 'O', dx: -12, dy: 14 },
        { x: 96, y: 108, label: 'A', dx: -14, dy: -4 },
        { x: 104, y: 102, label: 'B (Fy)', dx: -2, dy: -12 },
        { x: 198, y: 104, label: 'C', dx: 4, dy: 16 },
        { x: 376, y: 44, label: 'D (Fu)', dx: -12, dy: -12 },
        { x: 488, y: 86, label: 'E (Fracture)', dx: -22, dy: 18 },
      ].map((pt) => (
        <g key={pt.label}>
          <circle cx={pt.x} cy={pt.y} r="4" fill="#0066D6" />
          <text
            x={pt.x + pt.dx}
            y={pt.y + pt.dy}
            className="fill-slate-800 dark:fill-slate-200 text-[10.5px] font-mono font-semibold"
          >
            {pt.label}
          </text>
        </g>
      ))}

      {/* Region captions */}
      <text x="150" y="168" textAnchor="middle" className="fill-slate-600 dark:fill-slate-400 text-[10px]">
        Yield Plateau (B–C)
      </text>
      <text x="288" y="168" textAnchor="middle" className="fill-slate-600 dark:fill-slate-400 text-[10px]">
        Strain Hardening (C–D)
      </text>
      <text x="444" y="168" textAnchor="middle" className="fill-slate-600 dark:fill-slate-400 text-[10px]">
        Necking (D–E)
      </text>
    </svg>
  );
};

interface SingleExerciseCardProps {
  exercise: EnglishExercise;
  index: number;
  langMode: LangMode;
  accent: 'en-US' | 'en-GB';
  speechRate: number;
  result?: ExerciseEvaluationResult;
  onSubmitAttempt: (
    exercise: EnglishExercise,
    result: ExerciseEvaluationResult
  ) => void;
  onRetryClear: (exerciseId: string) => void;
}

const SingleExerciseCard: React.FC<SingleExerciseCardProps> = ({
  exercise,
  index,
  langMode,
  accent,
  speechRate,
  result,
  onSubmitAttempt,
  onRetryClear,
}) => {
  const isEnOnly = langMode === 'en';
  const speechReady = useMemo(() => isSpeechSupported(), []);

  // State for each exercise interaction pattern
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [textInput, setTextInput] = useState<string>('');
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<Record<string, string>>({});
  const [orderedIndices, setOrderedIndices] = useState<number[]>([]);
  const [selectedSegmentIdx, setSelectedSegmentIdx] = useState<number | null>(null);
  const [showTranscript, setShowTranscript] = useState<boolean>(false);

  const rightOptionsShuffled = useMemo(() => {
    if (exercise.type !== 'match_pairs') return [];
    // Deterministic permutation so pairs are never trivially aligned row-by-row
    const arr = exercise.pairs.map((p) => p.right);
    if (arr.length <= 1) return arr;
    return [...arr.slice(1), arr[0]];
  }, [exercise]);

  const canCheck = useMemo(() => {
    if (result) return false;
    switch (exercise.type) {
      case 'mcq':
      case 'listening_mcq':
      case 'pronunciation_check':
      case 'reading_comp':
      case 'dialogue_complete':
      case 'esp_vocab':
      case 'tech_paragraph':
      case 'diagram_interpret':
        return selectedIdx !== null;
      case 'fill_blank':
        return textInput.trim().length > 0;
      case 'match_pairs':
        return Object.keys(matchedPairs).length === exercise.pairs.length;
      case 'sentence_order':
        return orderedIndices.length === exercise.tokens.length;
      case 'error_detection':
        return selectedSegmentIdx !== null;
      case 'sentence_build':
      case 'translation_bi':
      case 'summary_write':
      case 'short_answer':
        return textInput.trim().length > 0;
    }
  }, [exercise, result, selectedIdx, textInput, matchedPairs, orderedIndices, selectedSegmentIdx]);

  const handleCheck = () => {
    if (!canCheck) return;
    let userInput: ExerciseUserInput;
    switch (exercise.type) {
      case 'mcq':
      case 'listening_mcq':
      case 'pronunciation_check':
      case 'reading_comp':
      case 'dialogue_complete':
      case 'esp_vocab':
      case 'tech_paragraph':
      case 'diagram_interpret':
        userInput = { kind: 'mcq', selectedIndex: selectedIdx ?? -1 };
        break;
      case 'fill_blank':
        userInput = { kind: 'fill_blank', text: textInput };
        break;
      case 'match_pairs':
        userInput = { kind: 'match_pairs', pairs: matchedPairs };
        break;
      case 'sentence_order':
        userInput = {
          kind: 'sentence_order',
          orderedTokens: orderedIndices.map((i) => exercise.tokens[i]),
        };
        break;
      case 'error_detection':
        userInput = { kind: 'error_detection', selectedSegmentIndex: selectedSegmentIdx ?? -1 };
        break;
      case 'sentence_build':
      case 'translation_bi':
      case 'summary_write':
      case 'short_answer':
        userInput = { kind: 'open_response', text: textInput };
        break;
    }

    const evaluation = evaluateEnglishExercise(exercise, userInput);
    onSubmitAttempt(exercise, evaluation);
  };

  const handleResetForRetry = () => {
    setSelectedIdx(null);
    setTextInput('');
    setSelectedLeft(null);
    setMatchedPairs({});
    setOrderedIndices([]);
    setSelectedSegmentIdx(null);
    onRetryClear(exercise.id);
  };

  const typeLabel = EXERCISE_TYPE_LABELS[exercise.type];
  const diagramSpec =
    exercise.type === 'diagram_interpret' ? FAC13_DIAGRAM_SPECS[exercise.id] : undefined;

  return (
    <article
      data-testid={`exercise-card-${exercise.type}`}
      className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4"
    >
      {/* Clean unboxed metadata header */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span dir="ltr" className="font-mono font-semibold text-[#173B59] dark:text-[#64B5FF] tabular-nums">
            #{index + 1} · {exercise.cefrLevel}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-slate-700 dark:text-slate-300">
            {isEnOnly ? typeLabel.en : typeLabel.fa}
          </span>
          <span aria-hidden="true">·</span>
          <span dir="ltr" className="tabular-nums text-[#0066D6] dark:text-[#64B5FF] font-semibold">
            +{exercise.xpReward} XP
          </span>
        </div>

        {result && (
          <span
            className={`inline-flex items-center gap-1.5 font-semibold ${
              result.isCorrect
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-rose-700 dark:text-rose-400'
            }`}
          >
            {result.isCorrect ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <XCircle className="w-4 h-4" />
            )}
            <span>
              {result.isCorrect
                ? isEnOnly
                  ? 'Correct'
                  : 'پاسخ درست'
                : isEnOnly
                  ? 'Needs Review'
                  : 'نیازمند مرور'}
            </span>
          </span>
        )}
      </div>

      {/* Engineering SVG Diagram for diagram_interpret */}
      {diagramSpec && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D1C29] p-4 space-y-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 dir="ltr" className="text-xs sm:text-sm font-bold text-[#173B59] dark:text-slate-100 text-left">
              {diagramSpec.titleEn}
            </h4>
            {!isEnOnly && (
              <span className="text-xs text-slate-600 dark:text-slate-400">{diagramSpec.titleFa}</span>
            )}
          </div>
          <EngineeringDiagramSvg kind={diagramSpec.kind} />
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isEnOnly ? diagramSpec.captionEn : diagramSpec.captionFa}
          </p>
        </div>
      )}

      {/* Audio bar for listening_mcq / pronunciation_check */}
      {'audioScriptEn' in exercise && exercise.audioScriptEn && (
        <div className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
 type="button"
 disabled={!speechReady}
 onClick={() =>
 speakEnglish(exercise.audioScriptEn!, { accent, rate: speechRate })
 }
 className="min-h-[42px] px-4 py-2 rounded-xl bg-[#173B59] hover:bg-[#1F4E75] disabled:bg-slate-300 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
 >
              <Volume2 className="w-4 h-4" />
              <span>
                {isEnOnly
                  ? `Play Audio (${accent === 'en-US' ? 'US' : 'UK'} · ${speechRate}x)`
                  : `پخش صوت انگلیسی (${accent === 'en-US' ? 'US' : 'UK'} · ${speechRate}x)`}
              </span>
            </button>

            <button
 type="button"
 onClick={() => setShowTranscript((v) => !v)}
 className="min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
 >
              {showTranscript ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>
                {showTranscript
                  ? isEnOnly
                    ? 'Hide Transcript'
                    : 'پنهان کردن متن صوت'
                  : isEnOnly
                    ? 'Show Transcript'
                    : 'نمایش متن صوت (راهنما)'}
              </span>
            </button>
          </div>
          {!speechReady && (
            <p className="text-xs text-amber-700 dark:text-amber-400">
              {isEnOnly
                ? 'Browser speech synthesis is unavailable in this environment; use the transcript button to inspect the audio text.'
                : 'پخش صوت مرورگر در این محیط فعال نیست؛ می‌توانید از دکمه نمایش متن صوت استفاده کنید.'}
            </p>
          )}
          {showTranscript && (
            <p dir="ltr" className="text-sm text-slate-700 dark:text-slate-200 bg-white dark:bg-[#122333] rounded-lg p-3 leading-relaxed text-left">
              {exercise.audioScriptEn}
            </p>
          )}
        </div>
      )}

      {/* Reading / Dialogue / Technical Paragraph Passage */}
      {'passageEn' in exercise && exercise.passageEn && (
        <div
          dir="ltr"
          className="text-sm text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-[#0D1C29] border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 leading-relaxed whitespace-pre-line text-left"
        >
          {exercise.passageEn}
        </div>
      )}

      {/* Source text for Translation / Summary */}
      {'sourceText' in exercise && exercise.sourceText && (
        <div
          dir={exercise.type === 'translation_bi' ? 'rtl' : 'ltr'}
          className={`text-sm font-medium text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-[#0D1C29] border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 leading-relaxed ${
            exercise.type === 'translation_bi' ? 'text-right' : 'text-left'
          }`}
        >
          {exercise.sourceText}
        </div>
      )}

      {/* Prompts */}
      <div className="space-y-1.5">
        {!isEnOnly && exercise.promptFa && (
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
            {exercise.promptFa}
          </p>
        )}
        <p dir="ltr" className="text-sm text-slate-700 dark:text-slate-300 font-medium leading-relaxed text-left">
          {exercise.promptEn}
        </p>
      </div>

      {/* ==================== INTERACTIVE INPUT BY TYPE ==================== */}

      {/* 1. All 8 MCQ-family types */}
      {(exercise.type === 'mcq' ||
        exercise.type === 'listening_mcq' ||
        exercise.type === 'pronunciation_check' ||
        exercise.type === 'reading_comp' ||
        exercise.type === 'dialogue_complete' ||
        exercise.type === 'esp_vocab' ||
        exercise.type === 'tech_paragraph' ||
        exercise.type === 'diagram_interpret') && (
        <div dir="ltr" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
          {exercise.options.map((opt, optIdx) => {
            const isSelected = selectedIdx === optIdx;
            const isCorrectOpt = result && optIdx === exercise.correctIndex;
            const isWrongChosen = result && isSelected && !result.isCorrect;

            let tone =
              'bg-slate-50/80 dark:bg-[#0D1C29] text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#007AFF]';
            if (isCorrectOpt) {
              tone =
                'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 border-emerald-500 font-semibold';
            } else if (isWrongChosen) {
              tone =
                'bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 border-rose-500 font-semibold';
            } else if (isSelected) {
              tone =
                'bg-[#173B59] text-white border-[#173B59] dark:bg-[#1F4E75] dark:text-white dark:border-[#64B5FF] font-semibold';
            }

            return (
              <button
 key={optIdx}
 type="button"
 disabled={Boolean(result)}
 aria-pressed={isSelected}
 onClick={() => setSelectedIdx(optIdx)}
 className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-sm text-left transition-colors ${
 result ? 'cursor-default' : 'cursor-pointer'
 } ${tone}`}
 >
                <span className="font-mono text-xs opacity-75 mr-2">
                  {String.fromCharCode(65 + optIdx)}.
                </span>
                {opt}
              </button>
            );
          })}
        </div>
      )}

      {/* 2. Fill in the Blank */}
      {exercise.type === 'fill_blank' && (
        <div className="space-y-3">
          <p
            dir="ltr"
            className="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-[#0D1C29] rounded-xl p-4 text-left"
          >
            {exercise.sentenceWithBlankEn}
          </p>
          <input
            type="text"
            dir="ltr"
            disabled={Boolean(result)}
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            aria-label={isEnOnly ? 'Fill in the blank answer' : 'پاسخ جای‌خالی'}
            placeholder={isEnOnly ? 'Type the missing word...' : 'واژه جای‌خالی را بنویسید یا از بانک زیر انتخاب کنید...'}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1C29] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#007AFF] text-left"
          />
          {exercise.wordBank && exercise.wordBank.length > 0 && (
            <div dir="ltr" className="flex flex-wrap items-center gap-2">
              {exercise.wordBank.map((word) => (
                <button
 key={word}
 type="button"
 disabled={Boolean(result)}
 onClick={() => setTextInput(word)}
 className={`min-h-[38px] px-3.5 py-1.5 rounded-lg border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
 textInput.trim().toLowerCase() === word.toLowerCase()
 ? 'bg-[#173B59] text-white border-[#173B59] dark:bg-[#1F4E75] dark:text-white dark:border-[#64B5FF]'
 : 'bg-slate-50 dark:bg-[#0D1C29] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#007AFF]/65'
 } ${result ? 'cursor-default' : 'cursor-pointer'}`}
 >
                  {word}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. Match Pairs */}
      {exercise.type === 'match_pairs' && (
        <div className="space-y-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isEnOnly
              ? 'Select an English term on the left, then click its matching Persian meaning on the right.'
              : 'ابتدا یک عبارت انگلیسی را انتخاب کنید، سپس روی معادل فارسی آن کلیک کنید تا به هم متصل شوند.'}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div dir="ltr" className="space-y-2 text-left">
              {exercise.pairs.map((p) => {
                const isActive = selectedLeft === p.left;
                const pairedVal = matchedPairs[p.left];
                return (
                  <button
 key={p.left}
 type="button"
 disabled={Boolean(result)}
 onClick={() => setSelectedLeft(p.left)}
 className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl border text-sm text-left flex items-center justify-between gap-2 transition-colors ${
 isActive
 ? 'bg-[#173B59] text-white border-[#173B59] dark:bg-[#1F4E75] dark:text-white'
 : pairedVal
 ? 'bg-slate-100 dark:bg-[#172C3F] text-slate-900 dark:text-slate-100 border-[#007AFF]/70'
 : 'bg-slate-50 dark:bg-[#0D1C29] text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#007AFF]/65'
 } ${result ? 'cursor-default' : 'cursor-pointer'}`}
 >
                    <span className="font-semibold">{p.left}</span>
                    {pairedVal && (
                      <span dir="rtl" className="text-xs opacity-80 truncate max-w-[140px]">
                        ← {pairedVal}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <div dir="rtl" className="space-y-2 text-right">
              {rightOptionsShuffled.map((rightText) => {
                const alreadyUsed = Object.values(matchedPairs).includes(rightText);
                return (
                  <button
 key={rightText}
 type="button"
 disabled={Boolean(result) || !selectedLeft}
 onClick={() => {
 if (!selectedLeft) return;
 setMatchedPairs((prev) => ({
 ...prev,
 [selectedLeft]: rightText,
 }));
 setSelectedLeft(null);
 }}
 className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl border text-sm text-right transition-colors ${
 alreadyUsed
 ? 'bg-slate-100 dark:bg-[#172C3F] text-slate-700 dark:text-slate-300 border-[#007AFF]/60'
 : selectedLeft
 ? 'bg-white dark:bg-[#0D1C29] text-slate-900 dark:text-slate-100 border-slate-300 dark:border-slate-600 hover:border-[#007AFF]/65 dark:hover:border-[#64B5FF]/60 cursor-pointer'
 : 'bg-slate-50/70 dark:bg-[#0D1C29] text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800 cursor-not-allowed'
 }`}
 >
                    {rightText}
                  </button>
                );
              })}
            </div>
          </div>
          {!result && Object.keys(matchedPairs).length > 0 && (
            <button
 type="button"
 onClick={() => {
 setMatchedPairs({});
 setSelectedLeft(null);
 }}
 className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 underline cursor-pointer"
 >
              {isEnOnly ? 'Clear pairs' : 'پاک کردن اتصالات'}
            </button>
          )}
        </div>
      )}

      {/* 4. Sentence Order */}
      {exercise.type === 'sentence_order' && (
        <div className="space-y-3">
          <div
            dir="ltr"
            aria-label={isEnOnly ? 'Assembled sentence area' : 'ناحیه جمله مرتب‌شده'}
            className="min-h-[54px] rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1C29] p-3 flex flex-wrap items-center gap-2 text-left"
          >
            {orderedIndices.length === 0 ? (
              <span className="text-xs text-slate-400">
                {isEnOnly
                  ? 'Click words below in order to assemble the sentence...'
                  : 'روی کلمات زیر به ترتیب کلیک کنید تا جمله ساخته شود...'}
              </span>
            ) : (
              orderedIndices.map((tokenIdx, pos) => (
                <button
 key={`${tokenIdx}-${pos}`}
 type="button"
 disabled={Boolean(result)}
 onClick={() =>
 setOrderedIndices((prev) => prev.filter((_, pIdx) => pIdx !== pos))
 }
 className="min-h-[36px] px-3 py-1 rounded-lg bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
 >
                  {exercise.tokens[tokenIdx]}
                </button>
              ))
            )}
          </div>

          <div dir="ltr" className="flex flex-wrap items-center gap-2 text-left">
            {exercise.tokens.map((tok, tIdx) => {
              const used = orderedIndices.includes(tIdx);
              return (
                <button
 key={`${tok}-${tIdx}`}
 type="button"
 disabled={Boolean(result) || used}
 onClick={() => setOrderedIndices((prev) => [...prev, tIdx])}
 className={`min-h-[38px] px-3.5 py-1.5 rounded-lg border text-sm font-medium transition-colors whitespace-nowrap ${
 used
 ? 'bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-600 border-slate-200 dark:border-slate-800 cursor-not-allowed'
 : 'bg-white dark:bg-[#0D1C29] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-slate-700 hover:border-[#007AFF]/65 cursor-pointer'
 }`}
 >
                  {tok}
                </button>
              );
            })}
            {!result && orderedIndices.length > 0 && (
              <button
 type="button"
 onClick={() => setOrderedIndices([])}
 className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 underline ml-2 cursor-pointer"
 >
                {isEnOnly ? 'Clear' : 'پاک کردن'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* 5. Error Detection */}
      {exercise.type === 'error_detection' && (
        <div dir="ltr" className="flex flex-wrap items-center gap-2 text-left">
          {exercise.segments.map((seg, sIdx) => {
            const isSelected = selectedSegmentIdx === sIdx;
            const isActualError = result && sIdx === exercise.errorSegmentIndex;
            const isWrongPick = result && isSelected && !result.isCorrect;

            let tone =
              'bg-slate-50 dark:bg-[#0D1C29] text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#007AFF]';
            if (isActualError) {
              tone =
                'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 border-emerald-500 font-semibold';
            } else if (isWrongPick) {
              tone =
                'bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 border-rose-500 font-semibold';
            } else if (isSelected) {
              tone =
                'bg-[#173B59] text-white border-[#173B59] dark:bg-[#1F4E75] dark:text-white dark:border-[#64B5FF] font-semibold';
            }

            return (
              <button
 key={sIdx}
 type="button"
 disabled={Boolean(result)}
 aria-pressed={isSelected}
 onClick={() => setSelectedSegmentIdx(sIdx)}
 className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-sm transition-colors ${
 result ? 'cursor-default' : 'cursor-pointer'
 } ${tone}`}
 >
                {seg}
              </button>
            );
          })}
        </div>
      )}

      {/* 6. Open-Response (sentence_build, translation_bi, summary_write, short_answer) */}
      {(exercise.type === 'sentence_build' ||
        exercise.type === 'translation_bi' ||
        exercise.type === 'summary_write' ||
        exercise.type === 'short_answer') && (
        <div className="space-y-2.5">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {isEnOnly ? 'Target concepts:' : 'مفاهیم کلیدی پیشنهادی:'}{' '}
            <span dir="ltr" className="inline-block font-mono text-slate-700 dark:text-slate-300">
              {exercise.requiredKeywords.map((k) => k.split('|')[0]).join(' · ')}
            </span>
          </div>
          <textarea
            rows={3}
            dir="ltr"
            disabled={Boolean(result)}
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            aria-label={isEnOnly ? 'Write your English response' : 'پاسخ انگلیسی خود را بنویسید'}
            placeholder={
              isEnOnly
                ? 'Write a complete English sentence or brief response here...'
                : 'پاسخ کامل انگلیسی خود را اینجا بنویسید...'
            }
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1C29] p-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#007AFF] text-left leading-relaxed"
          />
        </div>
      )}

      {/* Action Footer & Immediate Feedback */}
      {!result ? (
        <div className="pt-2 flex items-center justify-end">
          <button
 type="button"
 disabled={!canCheck}
 onClick={handleCheck}
 className={`min-h-[42px] px-5 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${
 canCheck
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white cursor-pointer'
 : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
 }`}
 >
            {isEnOnly ? 'Check Answer' : 'بررسی پاسخ'}
          </button>
        </div>
      ) : (
        <div
          className={`rounded-xl border p-4 space-y-2.5 ${
            result.isCorrect
              ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-900/60'
              : 'bg-rose-50/70 dark:bg-rose-950/25 border-rose-200 dark:border-rose-900/60'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
              {result.isCorrect
                ? isEnOnly
                  ? `Well done! +${exercise.xpReward} XP recorded.`
                  : `آفرین! پاسخ شما صحیح است (+${exercise.xpReward} XP واقعی ثبت شد).`
                : isEnOnly
                  ? 'Saved to your Mistake Notebook & SM-2 Review Deck (+2 effort XP).'
                  : 'این مورد برای تمرین دوباره در دفترچه اشتباهات و صف مرور هوشمند SM-2 ذخیره شد.'}
            </div>
            {!result.isCorrect && (
              <button
 type="button"
 onClick={handleResetForRetry}
 className="min-h-[36px] px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
 >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isEnOnly ? 'Try Again' : 'تلاش مجدد'}</span>
              </button>
            )}
          </div>

          {result.feedbackNoteFa && (
            <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200">
              {isEnOnly ? result.feedbackNoteEn : result.feedbackNoteFa}
            </p>
          )}

          <div dir="ltr" className="text-xs sm:text-sm text-left bg-white/80 dark:bg-[#0D1C29] rounded-lg p-3 border border-slate-200/70 dark:border-slate-800">
            <span className="font-semibold text-emerald-700 dark:text-emerald-400">
              {isEnOnly ? 'Model / Correct Answer: ' : 'پاسخ صحیح / نمونه: '}
            </span>
            <span className="text-slate-900 dark:text-slate-100">
              {result.correctAnswerSummary}
            </span>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {isEnOnly ? exercise.explanationEn : exercise.explanationFa}
          </p>
        </div>
      )}
    </article>
  );
};

export const EnglishExerciseRunner: React.FC<EnglishExerciseRunnerProps> = ({
  exercises,
  langMode,
  accent,
  speechRate,
  onExerciseEvaluated,
  onAllCompleted,
}) => {
  const isEnOnly = langMode === 'en';
  const [resultsById, setResultsById] = useState<
    Record<string, ExerciseEvaluationResult>
  >({});

  const answeredCount = Object.keys(resultsById).length;
  const correctCount = Object.values(resultsById).filter((r) => r.isCorrect).length;

  const handleSubmitAttempt = (
    exercise: EnglishExercise,
    evalResult: ExerciseEvaluationResult
  ) => {
    const nextMap = { ...resultsById, [exercise.id]: evalResult };
    setResultsById(nextMap);
    onExerciseEvaluated(exercise, evalResult);

    if (Object.keys(nextMap).length === exercises.length && onAllCompleted) {
      const totalCorrect = Object.values(nextMap).filter((r) => r.isCorrect).length;
      onAllCompleted({ correct: totalCorrect, total: exercises.length });
    }
  };

  const handleRetryClear = (exerciseId: string) => {
    setResultsById((prev) => {
      const clone = { ...prev };
      delete clone[exerciseId];
      return clone;
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 dark:bg-[#0D1C29] border border-slate-200/80 dark:border-slate-800 rounded-xl px-4 py-3 text-xs sm:text-sm">
        <span className="font-semibold text-slate-800 dark:text-slate-200">
          {isEnOnly
            ? 'Interactive Practice Drills (No heart locks — retry any mistake freely)'
            : 'تمرین‌های تعاملی درس (بدون محدودیت قلب — امکان تلاش مجدد آزاد روی هر خطا)'}
        </span>
        <span dir="ltr" className="font-mono font-bold text-[#173B59] dark:text-[#64B5FF] tabular-nums">
          {answeredCount}/{exercises.length} · {correctCount}✓
        </span>
      </div>

      {exercises.map((exercise, idx) => (
        <SingleExerciseCard
          key={exercise.id}
          exercise={exercise}
          index={idx}
          langMode={langMode}
          accent={accent}
          speechRate={speechRate}
          result={resultsById[exercise.id]}
          onSubmitAttempt={handleSubmitAttempt}
          onRetryClear={handleRetryClear}
        />
      ))}
    </div>
  );
};
