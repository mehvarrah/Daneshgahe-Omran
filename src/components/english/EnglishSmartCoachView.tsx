import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  FileSearch,
  Mic,
  PenTool,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import type { CivilEnglishTerm } from '../../data/faculties/fac13/fac13_english_types';
import { FAC13_BIBLIOGRAPHY } from '../../data/faculties/fac13/fac13_bibliography';
import {
  COACH_SAMPLE_DRAFTS,
  COACH_SAMPLE_PASSAGES,
  COACH_SPEAKING_SCENARIOS,
} from '../../data/faculties/fac13/fac13_coach_data';
import {
  analyzeEnglishTechnicalText,
  extractConfusableComparisons,
  filterGrammarTopics,
  reviewEnglishWritingDraft,
} from '../../lib/english/english_coach_engine';
import { isSpeechSupported, speakEnglish } from '../../lib/english/english_speech';

interface EnglishSmartCoachViewProps {
  langMode: LangMode;
  favoriteTermIds: string[];
  accent: 'en-US' | 'en-GB';
  speechRate: number;
  onToggleFavoriteTerm: (term: CivilEnglishTerm) => void;
  onOpenLesson: (lessonId: string) => void;
}

type CoachMode = 'analyzer' | 'writing' | 'grammar_confusables' | 'speaking';

export const EnglishSmartCoachView: React.FC<EnglishSmartCoachViewProps> = ({
  langMode,
  favoriteTermIds,
  accent,
  speechRate,
  onToggleFavoriteTerm,
  onOpenLesson,
}) => {
  const isEnOnly = langMode === 'en';
  const speechReady = useMemo(() => isSpeechSupported(), []);
  const favoriteSet = useMemo(() => new Set(favoriteTermIds), [favoriteTermIds]);
  const bibMap = useMemo(
    () => new Map(FAC13_BIBLIOGRAPHY.map((b) => [b.id, b])),
    []
  );

  const [mode, setMode] = useState<CoachMode>('analyzer');

  // Mode 1: Text Analyzer state
  const [inputText, setInputText] = useState<string>(COACH_SAMPLE_PASSAGES[0].text);
  const analysisReport = useMemo(
    () => analyzeEnglishTechnicalText(inputText),
    [inputText]
  );

  // Mode 2: Writing Reviewer state
  const [draftText, setDraftText] = useState<string>(COACH_SAMPLE_DRAFTS[0].text);
  const writingReport = useMemo(
    () => reviewEnglishWritingDraft(draftText),
    [draftText]
  );

  // Mode 3: Grammar & Confusables state
  const [refSubMode, setRefSubMode] = useState<'grammar' | 'confusables'>('grammar');
  const [refQuery, setRefQuery] = useState<string>('');
  const filteredGrammar = useMemo(() => filterGrammarTopics(refQuery), [refQuery]);
  const filteredConfusables = useMemo(
    () => extractConfusableComparisons(refQuery),
    [refQuery]
  );

  // Mode 4: Speaking Builder state
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    COACH_SPEAKING_SCENARIOS[0].id
  );
  const [speakingLevel, setSpeakingLevel] = useState<'b1' | 'c1'>('b1');
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [speakingDraft, setSpeakingDraft] = useState<string>('');

  const activeScenario = useMemo(
    () =>
      COACH_SPEAKING_SCENARIOS.find((s) => s.id === selectedScenarioId) ??
      COACH_SPEAKING_SCENARIOS[0],
    [selectedScenarioId]
  );

  const sendSpeakingDraftToReviewer = () => {
    if (!speakingDraft.trim()) return;
    setDraftText(speakingDraft);
    setMode('writing');
  };

  return (
    <div className="space-y-5">
      {/* Offline Zero-API Transparency Banner */}
      <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-3.5">
        <div className="space-y-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF]">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>
                {isEnOnly
                  ? '100% Free Offline Linguistic Coach · Zero API Keys · Works on Any Static Host (Netlify)'
                  : 'مربی هوشمند محلی زبان و عمران · ۱۰۰٪ رایگان و بدون نیاز به API یا سرور (قابل اجرا روی Netlify)'}
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[#173B59] dark:text-slate-100">
              {isEnOnly
                ? 'Analyze Civil Texts, Critique Academic Writing, Compare Confusable Terms & Rehearse Presentations'
                : 'تحلیل جمله‌به‌جمله متون عمران، نقد نگارش، تفکیک اصطلاحات مشابه و تمرین ارائه دانشگاهی'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {isEnOnly
                ? 'Powered entirely by local deterministic linguistic rules, our 70-term Civil Glossary, AWL lexicon, and 39 verified references—zero hallucinations and zero fabricated citations.'
                : 'تمامی تحلیل‌ها به‌صورت مستقیم در مرورگر شما و با تکیه بر قواعد دقیق زبان‌شناسی، واژه‌نامه ۷۰ اصطلاحی عمران و کتاب‌نامه ۳۹گانه معتبر انجام می‌شود (بدون توهم و بدون ارجاع جعلی).'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            {(() => {
              const coachTabs = [
                {
                  id: 'analyzer' as const,
                  fa: 'تحلیل متن',
                  en: 'Text Analyzer',
                  icon: <FileSearch className="w-3.5 h-3.5" />,
                },
                {
                  id: 'writing' as const,
                  fa: 'نقد نگارش',
                  en: 'Writing Review',
                  icon: <PenTool className="w-3.5 h-3.5" />,
                },
                {
                  id: 'grammar_confusables' as const,
                  fa: 'گرامر و تفکیک',
                  en: 'Grammar & Pairs',
                  icon: <Scale className="w-3.5 h-3.5" />,
                },
                {
                  id: 'speaking' as const,
                  fa: 'ارائه و مکالمه',
                  en: 'Speaking Lab',
                  icon: <Mic className="w-3.5 h-3.5" />,
                },
              ] as const;
              return (
                <div
                  role="tablist"
                  aria-label={isEnOnly ? 'Smart Coach Modes' : 'حالت‌های مربی هوشمند'}
                  className="inline-flex flex-wrap p-1 rounded-xl bg-slate-100 dark:bg-[#0D1C29] gap-1"
                  onKeyDown={(e) => {
                    const idx = coachTabs.findIndex((t) => t.id === mode);
                    if (idx < 0) return;
                    const isRtl = !isEnOnly;
                    let nextIdx: number | null = null;
                    if (e.key === 'ArrowRight') {
                      nextIdx = (idx + (isRtl ? -1 : 1) + coachTabs.length) % coachTabs.length;
                    } else if (e.key === 'ArrowLeft') {
                      nextIdx = (idx + (isRtl ? 1 : -1) + coachTabs.length) % coachTabs.length;
                    } else if (e.key === 'Home') {
                      nextIdx = 0;
                    } else if (e.key === 'End') {
                      nextIdx = coachTabs.length - 1;
                    }
                    if (nextIdx !== null) {
                      e.preventDefault();
                      const target = coachTabs[nextIdx];
                      setMode(target.id);
                      document.getElementById(`coach-tab-${target.id}`)?.focus();
                    }
                  }}
                >
                  {coachTabs.map((tab) => (
                    <button
 key={tab.id}
 id={`coach-tab-${tab.id}`}
 type="button"
 role="tab"
 aria-selected={mode === tab.id}
 tabIndex={mode === tab.id ? 0 : -1}
 onClick={() => setMode(tab.id)}
 className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] ${
 mode === tab.id
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
 }`}
 >
                      {tab.icon}
                      <span>{isEnOnly ? tab.en : tab.fa}</span>
                    </button>
                  ))}
                </div>
              );
            })()}
          </div>
        </div>

        {/* Honest Scope & Uncertainty Note */}
        <div className="rounded-xl bg-[#F2F8FF] dark:bg-[#1A2D3F] border border-[#007AFF]/35 px-4 py-2.5 flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200">
          <ShieldCheck className="w-4 h-4 text-[#0066D6] dark:text-[#64B5FF] mt-0.5 shrink-0" />
          <span>
            {isEnOnly
              ? 'Scope transparency: This offline coach detects verified engineering grammar patterns, academic tone/hedging issues, and all 70 glossary terms reliably, but does not replace a human editor for subtle semantic nuance beyond rule-based patterns.'
              : 'شفافیت علمی: این مربی محلی بدون نیاز به اینترنت و API، ساختارهای گرامری، لحن علمی، اصطلاحات تخصصی و منابع معتبر را با دقت بالا تحلیل می‌کند؛ برای ویراستاری معنایی عمیق مقالات ژورنالی، بررسی نهایی انسانی را نیز مدنظر داشته باشید.'}
          </span>
        </div>
      </div>

      {/* ===================== MODE 1: SENTENCE-BY-SENTENCE ANALYZER ===================== */}
      {mode === 'analyzer' && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="coach-analyzer-input"
                className="text-sm font-bold text-slate-900 dark:text-slate-100"
              >
                {isEnOnly
                  ? 'Paste Any English or Civil Engineering Text for Instant Breakdown'
                  : 'هر متن یا پاراگراف انگلیسی مهندسی عمران را برای تحلیل جمله‌به‌جمله وارد کنید'}
              </label>
              <div className="flex flex-wrap items-center gap-1.5">
                {COACH_SAMPLE_PASSAGES.map((sample) => (
                  <button
 key={sample.id}
 type="button"
 onClick={() => setInputText(sample.text)}
 className="min-h-[32px] px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#0D1C29] hover:bg-slate-200 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
 >
                    {isEnOnly ? sample.labelEn : sample.labelFa}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              id="coach-analyzer-input"
              dir="ltr"
              rows={4}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste an English Civil Engineering sentence or paragraph here..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1C29] p-3.5 text-sm text-slate-900 dark:text-slate-100 text-left leading-relaxed focus:outline-none focus:border-[#007AFF]"
            />

            {/* Instant Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              <div className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] p-3">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {isEnOnly ? 'Estimated CEFR Band' : 'سطح تخمینی متن (CEFR)'}
                </div>
                <div className="text-lg font-bold text-[#173B59] dark:text-[#64B5FF]">
                  <span dir="ltr" className="inline-block">{analysisReport.overallCefr}</span>
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] p-3">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {isEnOnly ? 'Sentences / Words' : 'تعداد جمله / کلمه'}
                </div>
                <div className="text-lg font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  <span dir="ltr" className="inline-block">
                    {analysisReport.totalSentences} / {analysisReport.totalWords}
                  </span>
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] p-3">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {isEnOnly ? 'Civil ESP Terms Found' : 'اصطلاحات عمران شناسایی‌شده'}
                </div>
                <div className="text-lg font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  {analysisReport.uniqueGlossaryTerms.length}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] p-3">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {isEnOnly ? 'Academic Words (AWL)' : 'واژگان آکادمیک (AWL)'}
                </div>
                <div className="text-lg font-bold text-[#0066D6] dark:text-[#64B5FF] tabular-nums">
                  {analysisReport.uniqueAwlWords.length}
                </div>
              </div>
            </div>
          </div>

          {/* Sentence-by-Sentence Cards */}
          <div className="space-y-4">
            {analysisReport.sentences.map((item) => (
              <article
                key={item.index}
                className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#173B59] dark:text-[#64B5FF]">
                    {isEnOnly
                      ? `Sentence ${item.index} · ${item.wordCount} words · Level ${item.estimatedCefr}`
                      : `جمله ${item.index} · ${item.wordCount} کلمه · سطح تخمینی ${item.estimatedCefr}`}
                  </span>
                  {speechReady && (
                    <button
 type="button"
 onClick={() => speakEnglish(item.sentence, { accent, rate: speechRate })}
 className="min-h-[32px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
 >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{isEnOnly ? 'Listen' : 'شنیدن جمله'}</span>
                    </button>
                  )}
                </div>

                <p
                  dir="ltr"
                  className="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-[#0D1C29] rounded-xl p-3.5 text-left leading-7"
                >
                  {item.sentence}
                </p>

                {item.densityTipFa && (
                  <p className="text-xs text-[#0066D6] dark:text-[#64B5FF] font-medium">
                    {isEnOnly ? item.densityTipEn : item.densityTipFa}
                  </p>
                )}

                {/* Detected Grammatical Structures */}
                {item.structures.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      {isEnOnly ? 'Detected Grammatical Structures:' : 'ساختارهای گرامری شناسایی‌شده:'}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {item.structures.map((st) => (
                        <div
                          key={st.id}
                          className="rounded-xl border border-slate-200/80 dark:border-slate-800 p-3 space-y-1 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[#173B59] dark:text-[#64B5FF]">
                              {isEnOnly ? st.labelEn : st.labelFa}
                            </span>
                            <span dir="ltr" className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                              “{st.matchedSnippet}”
                            </span>
                          </div>
                          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                            {isEnOnly ? st.explanationEn : st.explanationFa}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Matched Civil Glossary Terms with 1-Click SM-2 Save */}
                {item.glossaryTerms.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      {isEnOnly ? 'Matched Civil Engineering Terms:' : 'اصطلاحات تخصصی عمران در این جمله:'}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {item.glossaryTerms.map((term) => {
                        const isSaved = favoriteSet.has(term.id);
                        const ipa = accent === 'en-GB' ? term.ipaUk : term.ipaUs;
                        return (
                          <div
                            key={term.id}
                            className="rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-900/50 p-3 flex items-start justify-between gap-2.5 text-xs"
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span dir="ltr" className="font-bold text-slate-900 dark:text-slate-100">
                                  {term.term}
                                </span>
                                <span dir="ltr" className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                                  {ipa}
                                </span>
                              </div>
                              <div className="font-semibold text-emerald-800 dark:text-emerald-300">
                                {term.persianEquivalent}
                              </div>
                              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                {isEnOnly ? term.simpleDefEn : term.simpleExplFa}
                              </p>
                            </div>
                            <button
 type="button"
 onClick={() => onToggleFavoriteTerm(term)}
 className="p-2 rounded-lg border border-emerald-300/70 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100/70 dark:hover:bg-emerald-950/50 shrink-0 cursor-pointer"
 aria-label={
 isSaved
 ? isEnOnly
 ? 'Saved in SM-2'
 : 'ذخیره‌شده در SM-2'
 : isEnOnly
 ? 'Save to SM-2'
 : 'ذخیره در SM-2'
 }
 >
                              {isSaved ? (
                                <BookmarkCheck className="w-4 h-4" />
                              ) : (
                                <Bookmark className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Matched AWL & Plain-English Simplification Hints */}
                {(item.awlWords.length > 0 || item.simplificationHints.length > 0) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                    {item.awlWords.length > 0 && (
                      <div className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] p-3 space-y-1.5 text-xs">
                        <div className="font-bold text-slate-800 dark:text-slate-200">
                          {isEnOnly ? 'Academic Word List (AWL):' : 'واژگان آکادمیک (AWL):'}
                        </div>
                        {item.awlWords.map((aw) => (
                          <div key={aw.word} className="text-slate-600 dark:text-slate-300">
                            <span dir="ltr" className="font-bold text-[#173B59] dark:text-[#64B5FF]">
                              {aw.word}
                            </span>{' '}
                            — {isEnOnly ? aw.plainEn : `${aw.persian} (${aw.plainEn})`}
                          </div>
                        ))}
                      </div>
                    )}
                    {item.simplificationHints.length > 0 && (
                      <div className="rounded-xl bg-[#F2F8FF] dark:bg-[#1A2D3F] border border-[#007AFF]/30 p-3 space-y-1.5 text-xs">
                        <div className="font-bold text-[#0066D6] dark:text-[#64B5FF]">
                          {isEnOnly
                            ? 'Plain-English Reading Aid:'
                            : 'معادل ساده‌تر برای درک سریع‌تر متن:'}
                        </div>
                        {item.simplificationHints.map((hint) => (
                          <div key={hint.original} className="text-slate-700 dark:text-slate-200">
                            <span dir="ltr" className="font-mono font-semibold">
                              {hint.original} → {hint.simpler}
                            </span>
                            {!isEnOnly && <span className="text-slate-500 dark:text-slate-400"> ({hint.noteFa})</span>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>

          {/* Grounded Citations */}
          {analysisReport.referencedBibIds.length > 0 && (
            <div className="bg-slate-50 dark:bg-[#0D1C29] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <div className="font-bold text-slate-800 dark:text-slate-200">
                {isEnOnly ? 'Verified References Used:' : 'منابع معتبر مورد استناد در این تحلیل:'}
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                {analysisReport.referencedBibIds.map((id) => {
                  const b = bibMap.get(id);
                  return b ? (
                    <span key={id} dir="ltr">
                      • {b.title} ({b.authorsOrOrg})
                    </span>
                  ) : null;
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================== MODE 2: WRITING & ACADEMIC TONE REVIEWER ===================== */}
      {mode === 'writing' && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="coach-writing-input"
                className="text-sm font-bold text-slate-900 dark:text-slate-100"
              >
                {isEnOnly
                  ? 'Write or Paste Your English Paragraph, Abstract, or Lab Report'
                  : 'پاراگراف، چکیده مقاله یا گزارش انگلیسی خود را برای بررسی گرامر و لحن علمی بنویسید'}
              </label>
              <div className="flex flex-wrap items-center gap-1.5">
                {COACH_SAMPLE_DRAFTS.map((sample) => (
                  <button
 key={sample.id}
 type="button"
 onClick={() => setDraftText(sample.text)}
 className="min-h-[32px] px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#0D1C29] hover:bg-slate-200 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
 >
                    {isEnOnly ? sample.labelEn : sample.labelFa}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              id="coach-writing-input"
              dir="ltr"
              rows={5}
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              placeholder="Write your English paragraph here..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1C29] p-3.5 text-sm text-slate-900 dark:text-slate-100 text-left leading-relaxed focus:outline-none focus:border-[#007AFF]"
            />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] p-3">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {isEnOnly ? 'Words / Avg Length' : 'واژه / میانگین طول جمله'}
                </div>
                <div className="text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  <span dir="ltr" className="inline-block">
                    {writingReport.wordCount} ({writingReport.avgWordsPerSentence} w/s)
                  </span>
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] p-3">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {isEnOnly ? 'Issues Flagged' : 'نکات نیازمند اصلاح'}
                </div>
                <div className="text-base font-bold text-rose-700 dark:text-rose-400 tabular-nums">
                  {writingReport.issues.length}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] p-3">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {isEnOnly ? 'Academic Connectors' : 'ادات ربط انسجام'}
                </div>
                <div className="text-base font-bold text-[#173B59] dark:text-[#64B5FF] tabular-nums">
                  {writingReport.connectorCount}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] p-3">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {isEnOnly ? 'Passive Ratio' : 'نسبت ساختار مجهول'}
                </div>
                <div className="text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  <span dir="ltr" className="inline-block">{writingReport.passiveSentencePercent}%</span>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] p-3.5 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200">
              {isEnOnly ? writingReport.registerSummaryEn : writingReport.registerSummaryFa}
            </div>
          </div>

          {/* Real Strengths */}
          {writingReport.strengthsFa.length > 0 && (
            <div className="bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200/70 dark:border-emerald-900/50 rounded-2xl p-4 space-y-2 text-xs sm:text-sm">
              <div className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>{isEnOnly ? 'Verified Writing Strengths' : 'نقاط قوت شناسایی‌شده در نوشته شما'}</span>
              </div>
              <ul className="space-y-1 text-slate-700 dark:text-slate-200 list-disc pr-5 ltr:pl-5 ltr:pr-0">
                {(isEnOnly ? writingReport.strengthsEn : writingReport.strengthsFa).map((st, idx) => (
                  <li key={idx}>{st}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Actionable Issues */}
          {writingReport.issues.length > 0 ? (
            <div className="space-y-3">
              {writingReport.issues.map((issue) => {
                const bib = bibMap.get(issue.sourceBibId);
                return (
                  <article
                    key={issue.id}
                    className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span
                        className={`font-bold inline-flex items-center gap-1.5 ${
                          issue.severity === 'error'
                            ? 'text-rose-700 dark:text-rose-400'
                            : 'text-[#0066D6] dark:text-[#64B5FF]'
                        }`}
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>
                          {issue.category === 'grammar'
                            ? isEnOnly
                              ? 'Grammar Pitfall'
                              : 'خطای گرامری'
                            : issue.category === 'tone'
                              ? isEnOnly
                                ? 'Academic Register & Tone'
                                : 'لحن رسمی و دانشگاهی'
                              : issue.category === 'hedging'
                                ? isEnOnly
                                  ? 'Academic Hedging'
                                  : 'بیان محتاطانه علمی'
                                : isEnOnly
                                  ? 'Cohesion & Clarity'
                                  : 'انسجام و خوانایی'}
                        </span>
                      </span>
                      <span dir="ltr" className="font-mono text-rose-700 dark:text-rose-300">
                        “{issue.matchedText}”
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                        {isEnOnly ? 'Suggested improvement:' : 'پیشنهاد اصلاح:'}
                      </div>
                      <div
                        dir="ltr"
                        className="font-mono text-xs sm:text-sm font-semibold text-emerald-900 dark:text-emerald-200 bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-900/50 rounded-lg px-3 py-1.5 text-left"
                      >
                        {issue.suggestionEn}
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {isEnOnly ? issue.explanationEn : issue.explanationFa}
                    </p>

                    {bib && (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1">
                        <span>{isEnOnly ? 'Reference:' : 'مرجع:'}</span>
                        <span dir="ltr" className="inline-block">
                          {bib.title} ({bib.authorsOrOrg})
                        </span>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 text-center text-sm text-emerald-700 dark:text-emerald-400 font-semibold">
              {isEnOnly
                ? 'No rule-based grammar or tone issues detected in this draft.'
                : 'هیچ خطای گرامری یا لحن غیررسمی در این پیش‌نویس شناسایی نشد.'}
            </div>
          )}
        </div>
      )}

      {/* ===================== MODE 3: GRAMMAR COACH & CONFUSABLE PAIRS ===================== */}
      {mode === 'grammar_confusables' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex sm:inline-flex w-full sm:w-auto max-w-full overflow-x-auto no-scrollbar p-1 rounded-xl bg-slate-100 dark:bg-[#0D1C29] gap-1">
              <button
 type="button"
 onClick={() => setRefSubMode('grammar')}
 className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
 refSubMode === 'grammar'
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'text-slate-700 dark:text-slate-300'
 }`}
 >
                {isEnOnly ? 'Engineering Grammar (8)' : 'گرامر کاربردی عمران (۸)'}
              </button>
              <button
 type="button"
 onClick={() => setRefSubMode('confusables')}
 className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
 refSubMode === 'confusables'
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'text-slate-700 dark:text-slate-300'
 }`}
 >
                {isEnOnly
                  ? `Confusable Terms (${filteredConfusables.length})`
                  : `تفکیک اصطلاحات مشابه (${filteredConfusables.length})`}
              </button>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 right-3 ltr:left-3 ltr:right-auto pointer-events-none" />
              <input
                type="search"
                value={refQuery}
                onChange={(e) => setRefQuery(e.target.value)}
                placeholder={
                  refSubMode === 'grammar'
                    ? isEnOnly
                      ? 'Search passive, hedging, which...'
                      : 'جست‌وجو (مجهول، شرطی، وارونگی...)'
                    : isEnOnly
                      ? 'Search consolidation, stress...'
                      : 'جست‌وجو (تحکیم، تنش، برش...)'
                }
                className="w-full min-h-[38px] pr-9 pl-3 ltr:pl-9 ltr:pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1C29] text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#007AFF]"
              />
            </div>
          </div>

          {refSubMode === 'grammar' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredGrammar.map((g) => {
                const bib = bibMap.get(g.sourceBibId);
                return (
                  <article
                    key={g.id}
                    className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-3.5"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span dir="ltr" className="font-mono font-bold text-[#0066D6] dark:text-[#64B5FF]">
                          CEFR {g.cefrRange}
                        </span>
                        {speechReady && (
                          <button
 type="button"
 onClick={() =>
 speakEnglish(g.engineeringExampleEn, { accent, rate: speechRate })
 }
 className="inline-flex items-center gap-1 text-slate-500 hover:text-[#173B59] dark:hover:text-[#64B5FF] cursor-pointer"
 >
                            <Volume2 className="w-3.5 h-3.5" />
                            <span>{isEnOnly ? 'Example Audio' : 'تلفظ مثال'}</span>
                          </button>
                        )}
                      </div>

                      <h4 className="text-sm sm:text-base font-bold text-[#173B59] dark:text-slate-100">
                        {isEnOnly ? g.titleEn : g.titleFa}
                      </h4>

                      <div
                        dir="ltr"
                        className="rounded-xl bg-[#F2F8FF] dark:bg-[#1A2D3F] border border-[#007AFF]/35 px-3 py-2 text-xs font-mono text-[#173B59] dark:text-[#64B5FF] text-left overflow-x-auto"
                      >
                        {g.formulaEn}
                      </div>

                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {isEnOnly ? g.simpleRuleEn : g.simpleRuleFa}
                      </p>

                      <div className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] p-3 space-y-1 text-xs">
                        <div dir="ltr" className="font-semibold text-slate-900 dark:text-slate-100 text-left">
                          “{g.engineeringExampleEn}”
                        </div>
                        {!isEnOnly && (
                          <div className="text-slate-500 dark:text-slate-400">
                            {g.engineeringExampleFa}
                          </div>
                        )}
                      </div>

                      {!isEnOnly && (
                        <p className="text-xs text-rose-700 dark:text-rose-300 font-medium">
                          {g.commonPitfallFa}
                        </p>
                      )}
                    </div>

                    <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                      {bib && (
                        <span className="text-slate-500 dark:text-slate-400 truncate max-w-[65%]">
                          {bib.title}
                        </span>
                      )}
                      <button
 type="button"
 onClick={() => onOpenLesson(g.linkedLessonId)}
 className="font-bold text-[#173B59] dark:text-[#7DB4DD] hover:underline cursor-pointer shrink-0"
 >
                        {isEnOnly ? 'Open Lesson' : 'مطالعه درس'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredConfusables.map((pair) => {
                const isSaved = favoriteSet.has(pair.primaryTerm.id);
                const ipa = accent === 'en-GB' ? pair.primaryTerm.ipaUk : pair.primaryTerm.ipaUs;
                return (
                  <article
                    key={pair.id}
                    className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div dir="ltr" className="text-sm sm:text-base font-bold text-[#173B59] dark:text-slate-100 text-left">
                          {pair.primaryTerm.term}{' '}
                          <span className="text-[#0066D6] dark:text-[#64B5FF]">vs.</span>{' '}
                          {pair.confusableTermName}
                        </div>
                        <div dir="ltr" className="text-xs font-mono text-slate-500 dark:text-slate-400 text-left">
                          {ipa} · {pair.primaryTerm.persianEquivalent}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {speechReady && (
                          <button
 type="button"
 onClick={() =>
 speakEnglish(
 `${pair.primaryTerm.term}, versus, ${pair.confusableTermName}`,
 { accent, rate: speechRate }
 )
 }
 aria-label={isEnOnly ? 'Listen comparison' : 'شنیدن تلفظ'}
 className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
 >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
 type="button"
 onClick={() => onToggleFavoriteTerm(pair.primaryTerm)}
 aria-label={isSaved ? 'Saved' : 'Save to SM-2'}
 className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-[#173B59] dark:text-[#64B5FF] cursor-pointer"
 >
                          {isSaved ? (
                            <BookmarkCheck className="w-3.5 h-3.5" />
                          ) : (
                            <Bookmark className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 bg-[#F2F8FF] dark:bg-[#1A2D3F] border border-[#007AFF]/35 rounded-xl p-3 leading-relaxed">
                      {isEnOnly ? pair.differenceEn : pair.differenceFa}
                    </p>

                    <div dir="ltr" className="text-xs text-slate-600 dark:text-slate-400 italic text-left">
                      “{pair.primaryTerm.exampleEn}”
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ===================== MODE 4: SPEAKING & PRESENTATION BUILDER ===================== */}
      {mode === 'speaking' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Scenario Selector */}
          <div className="lg:col-span-4 bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 space-y-2">
            <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 px-1 pb-1">
              {isEnOnly ? 'Choose Speaking Scenario' : 'انتخاب سناریوی مکالمه و ارائه'}
            </h4>
            {COACH_SPEAKING_SCENARIOS.map((sc) => {
              const active = sc.id === activeScenario.id;
              return (
                <button
 key={sc.id}
 type="button"
 onClick={() => setSelectedScenarioId(sc.id)}
 className={`w-full text-right ltr:text-left p-3 rounded-xl border text-xs transition-colors cursor-pointer space-y-0.5 ${
 active
 ? 'border-[#173B59] bg-[#173B59]/10 text-[#173B59] dark:border-[#64B5FF] dark:bg-[#1F4E75]/15 dark:text-[#64B5FF] font-bold'
 : 'border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
 }`}
 >
                  <div>{isEnOnly ? sc.titleEn : sc.titleFa}</div>
                  <div className="text-[11px] opacity-75 font-mono">{sc.cefrTag}</div>
                </button>
              );
            })}
          </div>

          {/* Active Scenario Script & Rehearsal Studio */}
          <div className="lg:col-span-8 bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <h4 className="text-base font-bold text-[#173B59] dark:text-slate-100">
                  {isEnOnly ? activeScenario.titleEn : activeScenario.titleFa}
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  {isEnOnly ? activeScenario.contextEn : activeScenario.contextFa}
                </p>
              </div>

              <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-[#0D1C29] text-xs shrink-0">
                <button
 type="button"
 onClick={() => setSpeakingLevel('b1')}
 className={`px-3 py-1.5 rounded-md font-semibold cursor-pointer ${
 speakingLevel === 'b1'
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'text-slate-600 dark:text-slate-300'
 }`}
 >
                  {isEnOnly ? 'Clear (B1)' : 'روان (B1)'}
                </button>
                <button
 type="button"
 onClick={() => setSpeakingLevel('c1')}
 className={`px-3 py-1.5 rounded-md font-semibold cursor-pointer ${
 speakingLevel === 'c1'
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'text-slate-600 dark:text-slate-300'
 }`}
 >
                  {isEnOnly ? 'Academic (C1)' : 'آکادمیک (C1)'}
                </button>
              </div>
            </div>

            {/* 3-Move Phrasebank */}
            <div className="space-y-2.5">
              {activeScenario.moves.map((mv, i) => (
                <div
                  key={i}
                  className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] border border-slate-200/80 dark:border-slate-800 p-3.5 space-y-1.5 text-xs"
                >
                  <div className="font-bold text-[#0066D6] dark:text-[#64B5FF]">
                    {i + 1}. {isEnOnly ? mv.stepEn : mv.stepFa}
                  </div>
                  <div dir="ltr" className="text-sm font-medium text-slate-900 dark:text-slate-100 text-left">
                    {speakingLevel === 'b1' ? mv.b1PhraseEn : mv.c1PhraseEn}
                  </div>
                  {!isEnOnly && (
                    <div className="text-slate-500 dark:text-slate-400">{mv.tipFa}</div>
                  )}
                </div>
              ))}
            </div>

            {/* Full Model Script + TTS Playback */}
            <div className="rounded-2xl bg-[#F2F8FF] dark:bg-[#1A2D3F] border border-[#007AFF]/40 p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#0066D6] dark:text-[#64B5FF] flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>
                    {isEnOnly ? 'Complete Model Script (Listen & Shadow)' : 'متن الگوی کامل (بشنوید و تکرار کنید)'}
                  </span>
                </span>
                {speechReady && (
                  <button
 type="button"
 onClick={() =>
 speakEnglish(
 speakingLevel === 'b1'
 ? activeScenario.modelScriptB1
 : activeScenario.modelScriptC1,
 { accent, rate: speechRate }
 )
 }
 className="min-h-[34px] px-3 py-1 rounded-lg bg-[#173B59] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
 >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{isEnOnly ? 'Play Model Audio' : 'پخش صوتی الگو'}</span>
                  </button>
                )}
              </div>
              <p dir="ltr" className="text-xs sm:text-sm text-slate-800 dark:text-slate-100 text-left leading-7">
                {speakingLevel === 'b1'
                  ? activeScenario.modelScriptB1
                  : activeScenario.modelScriptC1}
              </p>
            </div>

            {/* Rehearsal Checklist */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {isEnOnly ? 'Self-Evaluation Rehearsal Checklist:' : 'چک‌لیست خودارزیابی ارائه شفاهی:'}
              </div>
              {(isEnOnly ? activeScenario.checklistEn : activeScenario.checklistFa).map((chk, idx) => {
                const key = `${activeScenario.id}_${idx}`;
                return (
                  <label
                    key={key}
                    className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(checkedSteps[key])}
                      onChange={(e) =>
                        setCheckedSteps((prev) => ({ ...prev, [key]: e.target.checked }))
                      }
                      className="mt-0.5 rounded border-slate-300"
                    />
                    <span>{chk}</span>
                  </label>
                );
              })}
            </div>

            {/* Personal Script Draft -> Direct Check in Writing Reviewer */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <label
                htmlFor="speaking-draft-box"
                className="block text-xs font-bold text-slate-700 dark:text-slate-200"
              >
                {isEnOnly
                  ? 'Draft Your Own Script & Send to Writing Reviewer:'
                  : 'متن ارائه خودتان را بنویسید و برای بررسی گرامر/لحن ارسال کنید:'}
              </label>
              <textarea
                id="speaking-draft-box"
                dir="ltr"
                rows={3}
                value={speakingDraft}
                onChange={(e) => setSpeakingDraft(e.target.value)}
                placeholder="Good morning everyone. Today I will present..."
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1C29] p-3 text-xs sm:text-sm text-slate-900 dark:text-slate-100 text-left focus:outline-none focus:border-[#007AFF]"
              />
              <button
 type="button"
 disabled={!speakingDraft.trim()}
 onClick={sendSpeakingDraftToReviewer}
 className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#173B59] hover:bg-[#1F4E75] disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
 >
                {isEnOnly ? 'Check My Script in Writing Reviewer' : 'بررسی متن ارائه من در نقد نگارش'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
