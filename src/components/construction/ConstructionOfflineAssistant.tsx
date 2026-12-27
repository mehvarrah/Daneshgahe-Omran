import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Calculator,
  CheckCircle2,
  Cpu,
  Download,
  ExternalLink,
  History,
  MessageSquarePlus,
  Pin,
  Scale,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wrench,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import type { StandardUniversityLesson } from '../../data/university_lessons_types';
import {
  FAC10_MODULES,
  FAC10_VERIFIED_SOURCES,
  FAC10_WORKSHOPS,
} from '../../data/faculties/fac10/fac10_core_curriculum';
import { FAC10_RECALL_CARDS } from '../../data/faculties/fac10/fac10_skills_data';
import type { ConstructionModeId } from '../../lib/construction/construction_calculator';
import {
  evalAci214Target,
  evalClause29Quick,
  evalEscalationFactor,
  evalEvmHealth,
  evalOverheadCap96,
  evalRebarWeight,
  queryFac10OfflineAssistant,
  type OfflineAssistantAnswer,
} from '../../lib/construction/fac10_offline_assistant';
import {
  clearFac10AssistantHistory,
  deleteFac10AssistantEntry,
  FAC10_PROGRESS_EVENT,
  readFac10AssistantHistory,
  saveFac10AssistantEntry,
  toggleFac10AssistantPin,
  type Fac10AssistantSavedItem,
  type Fac10DashboardSnapshot,
} from '../../lib/construction/fac10_progress';
import type { Fac10LearningSnapshot } from '../../lib/construction/fac10_learning_engine';
import { RichMathText, TextbookMath } from '../lesson/TextbookMath';

interface ConstructionOfflineAssistantProps {
  langMode: LangMode;
  lessonsMap: Record<string, StandardUniversityLesson>;
  snapshot: Fac10DashboardSnapshot;
  learning: Fac10LearningSnapshot;
  onOpenLesson: (lessonId: string) => void;
  onOpenWorkshop: (workshopId: string) => void;
  onOpenCalculatorMode: (mode?: ConstructionModeId) => void;
}

type SolverId = 'overhead96' | 'evm' | 'rebar' | 'escalation' | 'aci214' | 'clause29';

interface ConversationTurn {
  id: string;
  query: string;
  answer: OfflineAssistantAnswer;
  timestamp: string;
}

const QUICK_PROMPTS: { id: string; tagFa: string; tagEn: string; qFa: string; qEn: string }[] = [
  {
    id: 'qp_rebar_solve',
    tagFa: 'حل عددی زنده',
    tagEn: 'Live Solver',
    qFa: 'وزن میلگرد ۱۶ به طول ۱۲ متر برای ۲۰ شاخه چقدره؟',
    qEn: 'Rebar weight 16mm 12m 20 bars',
  },
  {
    id: 'qp_clause29',
    tagFa: 'ماده ۲۹ و ستاره‌دار',
    tagEn: 'Clause 29',
    qFa: 'کار جدید در فهرست بها چیست؟',
    qEn: 'Explain Clause 29 starred items and 4 bounds',
  },
  {
    id: 'qp_esc_neg',
    tagFa: 'تعدیل منفی',
    tagEn: 'Deflation Rule',
    qFa: 'تعدیل منفی کارکرد ۱۰۰۰ با شاخص ۹۰ و مبنا ۱۰۰ چقدر می‌شود؟',
    qEn: 'Negative escalation amount 1000 work 90 base 100',
  },
  {
    id: 'qp_1405',
    tagFa: 'قفل نسخه',
    tagEn: 'Version Lock',
    qFa: 'مبنای فهرست‌بهای ابنیه ۱۴۰۴ است یا ۱۴۰۵؟',
    qEn: 'Is 1404 or 1405 the verified base price list?',
  },
  {
    id: 'qp_evm_solve',
    tagFa: 'تحلیل EVM',
    tagEn: 'EVM Solver',
    qFa: 'EV=1020 AC=1150 PV=1200 BAC=3000',
    qEn: 'EV=1020 AC=1150 PV=1200 BAC=3000',
  },
  {
    id: 'qp_cpm_ff',
    tagFa: 'جست‌وجوی BM25',
    tagEn: 'BM25 Search',
    qFa: 'شناوری آزاد در CPM چیست؟',
    qEn: 'What is Free Float in CPM?',
  },
  {
    id: 'qp_adv',
    tagFa: 'مشاور مسیر',
    tagEn: 'Advisor',
    qFa: 'بر اساس پیشرفت من مطالعه بعدی چیست؟',
    qEn: 'What is my next study step from my progress?',
  },
];

export const ConstructionOfflineAssistant: React.FC<ConstructionOfflineAssistantProps> = ({
  langMode,
  lessonsMap,
  snapshot,
  learning,
  onOpenLesson,
  onOpenWorkshop,
  onOpenCalculatorMode,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const DirArrow = isRtl ? ArrowLeft : ArrowRight;
  const threadEndRef = useRef<HTMLDivElement | null>(null);

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const defaultQuery = uiLang === 'fa' ? QUICK_PROMPTS[0].qFa : QUICK_PROMPTS[0].qEn;
  const [queryInput, setQueryInput] = useState<string>('');
  const [turns, setTurns] = useState<ConversationTurn[]>(() => [
    {
      id: 'turn_init',
      query: defaultQuery,
      answer: queryFac10OfflineAssistant(defaultQuery, lessonsMap, snapshot, learning),
      timestamp: new Date().toTimeString().slice(0, 5),
    },
  ]);

  const [savedHistory, setSavedHistory] = useState<Fac10AssistantSavedItem[]>(() =>
    readFac10AssistantHistory()
  );

  // Built-in deterministic quick calculators state (6 auditable evaluators)
  const [activeSolver, setActiveSolver] = useState<SolverId>('overhead96');
  const [contractType, setContractType] = useState<'civil_130' | 'noncivil_141'>('civil_130');
  const [proposedOverhead, setProposedOverhead] = useState<number>(1.21);

  const [evmPv, setEvmPv] = useState<number>(1200);
  const [evmEv, setEvmEv] = useState<number>(1020);
  const [evmAc, setEvmAc] = useState<number>(1150);
  const [evmBac, setEvmBac] = useState<number>(3000);

  const [rebarDia, setRebarDia] = useState<number>(16);
  const [rebarLen, setRebarLen] = useState<number>(12);
  const [rebarCount, setRebarCount] = useState<number>(20);

  const [escAmount, setEscAmount] = useState<number>(500);
  const [escWorkIdx, setEscWorkIdx] = useState<number>(168.4);
  const [escBaseIdx, setEscBaseIdx] = useState<number>(142.0);
  const [escRedCoef, setEscRedCoef] = useState<number>(0.95);

  const [aciFc, setAciFc] = useState<number>(30);
  const [aciStdDev, setAciStdDev] = useState<number>(3.8);
  const [aciSampleCount, setAciSampleCount] = useState<number>(20);

  const [c29Base, setC29Base] = useState<number>(1000);
  const [c29Add, setC29Add] = useState<number>(180);
  const [c29Red, setC29Red] = useState<number>(110);
  const [c29New, setC29New] = useState<number>(60);

  useEffect(() => {
    const sync = () => setSavedHistory(readFac10AssistantHistory());
    if (typeof window !== 'undefined') {
      window.addEventListener(FAC10_PROGRESS_EVENT, sync);
      return () => window.removeEventListener(FAC10_PROGRESS_EVENT, sync);
    }
    return undefined;
  }, []);

  const latestTurn = turns[turns.length - 1];
  const searchedCorpusCount = latestTurn?.answer.searchedCorpusCount ?? 0;

  const runQuery = (q: string, recordToHistory = true) => {
    const clean = q.trim();
    if (!clean) return;
    const answer = queryFac10OfflineAssistant(clean, lessonsMap, snapshot, learning);
    const newTurn: ConversationTurn = {
      id: `turn_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      query: clean,
      answer,
      timestamp: new Date().toTimeString().slice(0, 5),
    };
    setTurns((prev) => [...prev.slice(-11), newTurn]);
    setQueryInput('');
    if (recordToHistory) {
      saveFac10AssistantEntry({
        query: clean,
        headlineFa: answer.headlineFa,
        headlineEn: answer.headlineEn,
      });
    }
    setTimeout(() => {
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runQuery(queryInput, true);
  };

  const handleResetThread = () => {
    const freshQ = uiLang === 'fa' ? QUICK_PROMPTS[0].qFa : QUICK_PROMPTS[0].qEn;
    setTurns([
      {
        id: `turn_reset_${Date.now()}`,
        query: freshQ,
        answer: queryFac10OfflineAssistant(freshQ, lessonsMap, snapshot, learning),
        timestamp: new Date().toTimeString().slice(0, 5),
      },
    ]);
    setQueryInput('');
  };

  const handleExportThreadMd = () => {
    const lines: string[] = [
      `# Offline Engineering Assistant Transcript (fac10 / CE-950)`,
      `Date: ${new Date().toISOString().slice(0, 10)}`,
      `Engine: 100% Offline BM25+ & Deterministic Civil Engineering Solvers (Zero API)`,
      ``,
    ];
    for (const turn of turns) {
      const r = turn.answer;
      lines.push(`---`, ``, `## Q (${turn.timestamp}): ${turn.query}`, ``);
      lines.push(`### ${r.headlineFa} | ${r.headlineEn}`, ``);
      lines.push(r.answerFa, ``, r.answerEn, ``);
      if (r.calculation) {
        lines.push(`**Formula:** \`${r.calculation.formulaLatex}\``);
        for (const m of r.calculation.metrics) {
          lines.push(`- ${m.labelFa} (${m.labelEn}): **${m.value}**`);
        }
        lines.push(``);
      }
      for (const b of r.bulletPointsFa) lines.push(`- ${b}`);
      if (r.trapAlertFa) lines.push(``, `> **Trap Alert:** ${r.trapAlertFa}`);
      if (r.citations.length > 0) {
        lines.push(``, `**Citations:**`);
        for (const c of r.citations) {
          lines.push(`- [${c.code}] ${c.titleFa}`);
        }
      }
      lines.push(``);
    }

    const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fac10_engineering_assistant_${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const overheadResult = useMemo(
    () => evalOverheadCap96(contractType, proposedOverhead),
    [contractType, proposedOverhead]
  );
  const evmResult = useMemo(
    () => evalEvmHealth(evmPv, evmEv, evmAc, evmBac),
    [evmPv, evmEv, evmAc, evmBac]
  );
  const rebarResult = useMemo(
    () => evalRebarWeight(rebarDia, rebarLen, rebarCount),
    [rebarDia, rebarLen, rebarCount]
  );
  const escResult = useMemo(
    () => evalEscalationFactor(escAmount, escWorkIdx, escBaseIdx, escRedCoef),
    [escAmount, escWorkIdx, escBaseIdx, escRedCoef]
  );
  const aciResult = useMemo(
    () => evalAci214Target(aciFc, aciStdDev, aciSampleCount),
    [aciFc, aciStdDev, aciSampleCount]
  );
  const c29Result = useMemo(
    () => evalClause29Quick(c29Base, c29Add, c29Red, c29New),
    [c29Base, c29Add, c29Red, c29New]
  );

  const metricToneClass = (status?: 'ok' | 'warn' | 'fail' | 'neutral') => {
    if (status === 'ok')
      return 'border-emerald-500/30 bg-emerald-500/5 text-emerald-800 dark:text-emerald-300';
    if (status === 'fail')
      return 'border-rose-500/35 bg-rose-500/10 text-rose-800 dark:text-rose-300';
    if (status === 'warn')
      return 'border-amber-500/35 bg-amber-500/10 text-amber-900 dark:text-amber-300';
    return 'border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-[#173B59] dark:text-white';
  };

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="space-y-6">
      {/* Top Offline Architecture Header */}
      <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/70 dark:bg-[#0B1722] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF]">
            <Cpu className="w-4 h-4 shrink-0" />
            <span>
              {t(
                'دستیار مهندسی هوشمند ۱۰۰٪ آفلاین (موتور BM25+ فارسی + حلگر عددی زنده · بدون API)',
                '100% Offline Civil Engineering Assistant (BM25+ Retrieval + Live Formula Solvers · Zero API)'
              )}
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-[#173B59] dark:text-white">
            {t(
              'پاسخ‌گویی مستندمحور، حل فوری مسائل عددی داخل متن سؤال و حسابرسی مقرراتی',
              'Document-Grounded Engineering Q&A, Inline Numerical Solvers & Regulatory Audit'
            )}
          </h3>
          <p className="text-xs sm:text-sm text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
            {t(
              `تمامی پاسخ‌ها و محاسبات کاملاً درون مرورگر از بین ${FAC10_MODULES.length} درسنامه جامع، ${FAC10_VERIFIED_SOURCES.length} سند رسمی راستی‌آزمایی‌شده، ${FAC10_RECALL_CARDS.length} کارت مرور SM-2 و ${FAC10_WORKSHOPS.length} کارگاه انجام می‌شوند و برای بخشنامه‌های تاییدنشده هرگز عدد یا کد جعلی تولید نمی‌شود.`,
              `Runs deterministically inside your browser over ${FAC10_MODULES.length} lessons, ${FAC10_VERIFIED_SOURCES.length} verified regulatory documents, ${FAC10_RECALL_CARDS.length} SM-2 rules, and ${FAC10_WORKSHOPS.length} workshops—with live numerical solvers and zero hallucinated circulars.`
            )}
          </p>
        </div>

        <div className="shrink-0 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] px-4 py-3 text-xs space-y-1">
          <div className="font-semibold text-[#173B59] dark:text-[#64B5FF]">
            {t('موتور محلی مستقل', 'Standalone Local Engine')}
          </div>
          <div className="font-mono-tabular text-[#4A6170] dark:text-[#B9C8D3]">
            {t('آفلاین کامل · BM25+ · ۷ حلگر زنده', 'Zero API · BM25+ · 7 Live Solvers')}
          </div>
          <div className="font-mono-tabular text-[#647783] dark:text-[#94A8B6]">
            {searchedCorpusCount} {t('واحد دانشی نمایه‌شده', 'indexed knowledge units')}
          </div>
        </div>
      </div>

      {/* Main Conversational Thread + Saved Offline Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left/Main: Multi-Turn Conversation + Composer */}
        <div className="lg:col-span-8 space-y-4">
          {/* Quick Engineering Prompts */}
          <div className="flex flex-wrap gap-2">
            {QUICK_PROMPTS.map((qp) => (
              <button
 key={qp.id}
 type="button"
 onClick={() => runQuery(uiLang === 'fa' ? qp.qFa : qp.qEn, true)}
 className="px-3 py-1.5 rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] hover:border-[#007AFF]/65 text-xs font-medium text-[#173B59] dark:text-[#D5DFE6] cursor-pointer transition-colors text-start flex items-center gap-1.5"
 >
                <span className="text-[10px] font-bold text-[#0066D6] dark:text-[#64B5FF]">
                  {uiLang === 'fa' ? qp.tagFa : qp.tagEn}
                </span>
                <span className="text-[#647783]/40">·</span>
                <span>{uiLang === 'fa' ? qp.qFa : qp.qEn}</span>
              </button>
            ))}
          </div>

          {/* Thread Header Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="text-xs font-bold text-[#173B59] dark:text-white">
              {t(`گفت‌وگوی مهندسی (${turns.length} پرسش)`, `Engineering Thread (${turns.length} turn${turns.length > 1 ? 's' : ''})`)}
            </div>
            <div className="flex items-center gap-2">
              <button
 type="button"
 onClick={handleResetThread}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] hover:border-[#007AFF]/65 text-xs font-semibold text-[#173B59] dark:text-white cursor-pointer"
 >
                <MessageSquarePlus className="w-3.5 h-3.5 shrink-0" />
                <span>{t('گفت‌وگوی جدید', 'New Thread')}</span>
              </button>
              <button
 type="button"
 onClick={handleExportThreadMd}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] hover:border-[#007AFF]/65 text-xs font-semibold text-[#173B59] dark:text-[#64B5FF] cursor-pointer"
 >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>{t('خروجی گفت‌وگو (.md)', 'Export Thread .md')}</span>
              </button>
            </div>
          </div>

          {/* Conversation Messages */}
          <div className="space-y-4">
            {turns.map((turn, turnIdx) => {
              const r = turn.answer;
              const isLatest = turnIdx === turns.length - 1;
              return (
                <div key={turn.id} className="space-y-3">
                  {/* User Query Bubble */}
                  <div className="flex justify-end">
                    <div className="max-w-[90%] rounded-xl bg-[#173B59] dark:bg-[#1E4A6F] text-white px-4 py-2.5 text-sm shadow-sm">
                      <div className="flex items-center justify-between gap-4 text-[10px] text-white/70 mb-0.5">
                        <span>{t('پرسش شما', 'Your Query')}</span>
                        <span className="font-mono-tabular">{turn.timestamp}</span>
                      </div>
                      <div className="font-medium leading-relaxed">{turn.query}</div>
                    </div>
                  </div>

                  {/* Assistant Structured Engineering Response Card */}
                  <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/45 dark:bg-[#0B1722] p-5 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#647783]/15 dark:border-[#243B4E]">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF]">
                          {r.mode === 'solver' ? (
                            <Calculator className="w-4 h-4 shrink-0" />
                          ) : (
                            <ShieldCheck className="w-4 h-4 shrink-0" />
                          )}
                          <span>
                            {r.mode === 'solver'
                              ? t('حلگر عددی زنده مهندسی (محاسبه مستقیم از متن سؤال)', 'Live Deterministic Engineering Solver')
                              : r.mode === 'guardrail'
                              ? t('پاسخ تاییدشده با قفل نسخه مقرراتی', 'Version-Locked Regulatory Verification')
                              : r.mode === 'advisor'
                              ? t('مشاوره شخصی‌سازی‌شده آفلاین بر اساس پیشرفت واقعی', 'Personalized Offline Study Advisory')
                              : t('بازیابی مستند BM25+ از پایگاه دانشی دانشکده', 'BM25+ Document-Grounded Curriculum Retrieval')}
                          </span>
                        </div>
                        <h4 className="text-base sm:text-lg font-bold text-[#173B59] dark:text-white leading-snug">
                          <RichMathText text={uiLang === 'fa' ? r.headlineFa : r.headlineEn} />
                        </h4>
                      </div>

                      <button
 type="button"
 onClick={() =>
 saveFac10AssistantEntry({
 query: r.query,
 headlineFa: r.headlineFa,
 headlineEn: r.headlineEn,
 })
 }
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] hover:border-[#007AFF]/65 text-xs font-semibold text-[#173B59] dark:text-white cursor-pointer shrink-0"
 >
                        <Bookmark className="w-3.5 h-3.5 shrink-0" />
                        <span>{t('ذخیره یادداشت', 'Save Note')}</span>
                      </button>
                    </div>

                    {/* Live Calculation Breakdown Box (when mode === 'solver') */}
                    {r.calculation && (
                      <div className="rounded-xl border border-[#173B59]/20 dark:border-[#007AFF]/35 bg-white dark:bg-[#122333] p-4 space-y-3">
                        <div className="overflow-x-auto py-1 text-center">
                          <TextbookMath expr={r.calculation.formulaLatex} size="sm" />
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          {r.calculation.metrics.map((m, mIdx) => (
                            <div
                              key={`${turn.id}_m_${mIdx}`}
                              className={`rounded-lg border p-2.5 text-xs ${metricToneClass(m.status)}`}
                            >
                              <div className="text-[11px] opacity-80">
                                {uiLang === 'fa' ? m.labelFa : m.labelEn}
                              </div>
                              <div dir="ltr" className="text-sm font-bold font-mono-tabular mt-0.5 text-start">
                                {m.value}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <p className="text-sm text-[#173B59] dark:text-[#E5EDF2] leading-relaxed">
                      <RichMathText text={uiLang === 'fa' ? r.answerFa : r.answerEn} />
                    </p>

                    {langMode === 'bi' && (
                      <p className="text-xs text-[#4A6170] dark:text-[#94A8B6] leading-relaxed" dir="ltr">
                        <RichMathText text={r.answerEn} />
                      </p>
                    )}

                    <ul className="space-y-1.5 text-xs sm:text-sm text-[#4A6170] dark:text-[#B9C8D3] list-disc ps-5">
                      {(uiLang === 'fa' ? r.bulletPointsFa : r.bulletPointsEn).map((pt, bIdx) => (
                        <li key={`${turn.id}_b_${bIdx}`} className="leading-relaxed">
                          <RichMathText text={pt} />
                        </li>
                      ))}
                    </ul>

                    {r.trapAlertFa && (
                      <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                        <div className="leading-relaxed">
                          <RichMathText text={uiLang === 'fa' ? r.trapAlertFa : r.trapAlertEn || r.trapAlertFa} />
                        </div>
                      </div>
                    )}

                    {/* Follow-up suggestions (shown on latest turn) */}
                    {isLatest && r.followUpSuggestionsFa.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="text-[11px] font-semibold text-[#647783] dark:text-[#94A8B6]">
                          {t('پرسش‌های پیشنهادی بعدی:', 'Suggested follow-ups:')}
                        </span>
                        {(uiLang === 'fa' ? r.followUpSuggestionsFa : r.followUpSuggestionsEn).map(
                          (sug, sIdx) => (
                            <button
 key={`${turn.id}_sug_${sIdx}`}
 type="button"
 onClick={() => runQuery(sug, true)}
 className="px-2.5 py-1 rounded-lg border border-[#173B59]/20 dark:border-[#64B5FF]/35 bg-white dark:bg-[#122333] hover:border-[#007AFF]/65 text-[11px] font-medium text-[#173B59] dark:text-[#64B5FF] cursor-pointer transition-colors"
 >
                              {sug}
                            </button>
                          )
                        )}
                      </div>
                    )}

                    {isLatest && (
                      <div className="rounded-xl border border-[#173B59]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div className="text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                          <span className="font-bold text-[#173B59] dark:text-[#64B5FF]">
                            {t('پیشنهاد مطالعه شخصی‌سازی‌شده:', 'Personalized Study Tip:')}{' '}
                          </span>
                          {uiLang === 'fa' ? r.personalizedTipFa : r.personalizedTipEn}
                        </div>
                        {r.recommendedCalculatorMode && (
                          <button
 type="button"
 onClick={() => onOpenCalculatorMode(r.recommendedCalculatorMode)}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#173B59] dark:bg-[#1F4E75] text-white dark:text-white font-semibold shrink-0 cursor-pointer whitespace-nowrap"
 >
                            <Calculator className="w-3.5 h-3.5 shrink-0" />
                            <span>{t('بازکردن آزمایشگاه محاسباتی ساخت', 'Open Construction Lab')}</span>
                          </button>
                        )}
                      </div>
                    )}

                    {/* Verified Grounded Citations */}
                    {r.citations.length > 0 && (
                      <div className="space-y-2.5 pt-2 border-t border-[#647783]/15 dark:border-[#243B4E]">
                        <div className="text-xs font-bold text-[#173B59] dark:text-white">
                          {t('مستندات و منابع استخراج‌شده مرتبط:', 'Grounded Citations & Direct Links:')}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {r.citations.map((cit) => (
                            <div
                              key={`${turn.id}_${cit.id}`}
                              className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3.5 flex flex-col justify-between gap-2.5"
                            >
                              <div className="space-y-1">
                                <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular text-[#647783] dark:text-[#94A8B6]">
                                  <span className="font-bold text-[#0066D6] dark:text-[#64B5FF]">
                                    {cit.code}
                                  </span>
                                  <span>
                                    {cit.type === 'source'
                                      ? t('سند رسمی', 'Official Doc')
                                      : cit.type === 'lesson'
                                      ? t('درسنامه', 'Lesson')
                                      : cit.type === 'workshop'
                                      ? t('کارگاه عملی', 'Workshop')
                                      : cit.type === 'capstone'
                                      ? t('پروژه جامع', 'Capstone')
                                      : t('کارت مرور', 'Recall Rule')}
                                  </span>
                                </div>
                                <div className="text-xs sm:text-sm font-bold text-[#173B59] dark:text-white leading-snug">
                                  <RichMathText text={uiLang === 'fa' ? cit.titleFa : cit.titleEn} />
                                </div>
                                <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] line-clamp-2 leading-relaxed">
                                  <RichMathText text={uiLang === 'fa' ? cit.snippetFa : cit.snippetEn} />
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 pt-1">
                                {cit.lessonId && lessonsMap[cit.lessonId] && (
                                  <button
 type="button"
 onClick={() => onOpenLesson(cit.lessonId!)}
 className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#173B59] text-white text-[11px] font-semibold cursor-pointer"
 >
                                    <BookOpen className="w-3 h-3 shrink-0" />
                                    <span>{t('ورود به درس', 'Open Lesson')}</span>
                                  </button>
                                )}
                                {cit.workshopId && (
                                  <button
 type="button"
 onClick={() => onOpenWorkshop(cit.workshopId!)}
 className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#173B59] dark:bg-[#1F4E75] text-white dark:text-white text-[11px] font-semibold cursor-pointer"
 >
                                    <Wrench className="w-3 h-3 shrink-0" />
                                    <span>{t('اجرای کارگاه', 'Run Workshop')}</span>
                                  </button>
                                )}
                                {cit.officialUrl && (
                                  <a
                                    href={cit.officialUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] text-[11px] font-semibold text-[#173B59] dark:text-[#7DB4DD] hover:border-[#007AFF]"
                                  >
                                    <span>{t('سایت مرجع', 'Official Portal')}</span>
                                    <ExternalLink className="w-3 h-3 shrink-0" />
                                  </a>
                                )}
                                {cit.calculatorMode && (
                                  <button
 type="button"
 onClick={() => onOpenCalculatorMode(cit.calculatorMode)}
 className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] text-[11px] font-semibold text-[#0066D6] dark:text-[#64B5FF] hover:border-[#007AFF]/65 cursor-pointer"
 >
                                    <span>{t('آزمایشگاه ساخت', 'Construction Lab')}</span>
                                    <DirArrow className="w-3 h-3 shrink-0" />
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={threadEndRef} />
          </div>

          {/* Persistent Bottom Query Composer */}
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#647783] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
              <input
                type="text"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder={t(
                  'سؤال فنی یا مسئله عددی بنویسید (مثلاً: وزن میلگرد ۱۶ طول ۱۲ متر ۲۰ شاخه | EV=800 AC=1000 PV=900 | بالاسری ۱.۱۵ مجازه؟ | شناوری آزاد CPM)...',
                  'Ask a technical question or inline calculation (e.g., Rebar 16mm 12m 20 bars | EV=800 AC=1000 PV=900 | overhead 1.15)...'
                )}
                className="w-full ps-10 pe-4 py-3 rounded-xl border border-[#647783]/30 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] text-sm text-[#173B59] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#007AFF]"
              />
            </div>
            <button
 type="submit"
 className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#173B59] hover:bg-[#1F4E75] dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] text-white dark:text-white text-sm font-bold cursor-pointer transition-colors whitespace-nowrap"
 >
              <Send className="w-4 h-4 shrink-0" />
              <span>{t('ارسال و تحلیل آفلاین', 'Send & Analyze')}</span>
            </button>
          </form>
        </div>

        {/* Right Column: Saved Offline History & Inline Solver Cheat Sheet */}
        <div className="lg:col-span-4 space-y-4">
          {/* Live Inline Solver Capability Guide */}
          <div className="rounded-xl border border-[#173B59]/20 dark:border-[#243B4E] bg-[#F2F8FF]/70 dark:bg-[#122333] p-4 space-y-2.5 text-xs">
            <div className="flex items-center gap-2 font-bold text-[#173B59] dark:text-[#64B5FF]">
              <Sparkles className="w-4 h-4 shrink-0 text-[#007AFF]" />
              <span>{t('۷ حلگر عددی مستقیم درون متن پرسش', '7 Inline Natural-Language Solvers')}</span>
            </div>
            <p className="text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
              {t(
                'اگر اعداد را داخل پرسش بنویسید، دستیار به‌جای پاسخ عمومی، فرمول مهندسی را زنده حل می‌کند:',
                'Include engineering values directly in your question to run live verified formulas:'
              )}
            </p>
            <ul className="space-y-1 text-[11px] text-[#173B59] dark:text-[#D5DFE6] list-disc ps-4">
              <li>{t('میلگرد: «وزن میلگرد ۱۸ طول ۱۲ متر ۳۰ شاخه»', 'Rebar: "Rebar 18mm 12m 30 bars"')}</li>
              <li>{t('بالاسری: «ضریب بالاسری ۱.۱۵ مجازه؟»', 'Overhead: "Is overhead 1.15 compliant?"')}</li>
              <li>{t('تعدیل: «تعدیل منفی کارکرد ۱۰۰۰ شاخص ۹۰ مبنا ۱۰۰»', 'Escalation: "Escalation 1000 work 90 base 100"')}</li>
              <li>{t('ماده ۲۹: «ماده ۲۹ پیمان ۱۰۰۰ افزایش ۲۰۰ کاهش ۱۰۰ کار جدید ۱۲۰»', 'Clause 29: "Clause 29 contract 1000 add 200 new 120"')}</li>
              <li>{t('ارزش کسب‌شده: «EV=850 AC=1000 PV=950 BAC=3000»', 'EVM: "EV=850 AC=1000 PV=950 BAC=3000"')}</li>
              <li>{t('بتن ACI: «مقاومت هدف بتن fc=40 و s=3.5 با 20 نمونه»', 'ACI 214: "ACI fc=40 s=3.5 n=20"')}</li>
              <li>{t('خاک‌برداری: «خاک‌برداری ۳۰۰ متر مکعب درجا تورم ۲۵»', 'Earthwork: "Excavation 300 BCM swell 25"')}</li>
            </ul>
          </div>

          {/* Saved Offline History & Pinned Queries */}
          <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-3 h-fit">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#647783]/15 dark:border-[#243B4E]">
              <div className="flex items-center gap-2 text-sm font-bold text-[#173B59] dark:text-white">
                <History className="w-4 h-4 text-[#007AFF] shrink-0" />
                <span>{t('تاریخچه و پین‌های آفلاین', 'Saved Offline Queries')}</span>
              </div>
              {savedHistory.length > 0 && (
                <button
 type="button"
 onClick={() => clearFac10AssistantHistory()}
 className="text-xs text-[#647783] dark:text-[#94A8B6] hover:text-rose-600 cursor-pointer"
 >
                  {t('پاک‌کردن غیرپین‌ها', 'Clear Unpinned')}
                </button>
              )}
            </div>

            {savedHistory.length === 0 ? (
              <p className="text-xs text-[#647783] dark:text-[#94A8B6] leading-relaxed py-3">
                {t(
                  'پرسش‌های شما برای دسترسی فوری آفلاین در همین مرورگر ذخیره می‌شوند.',
                  'Submitted questions are saved locally in this browser for instant offline recall.'
                )}
              </p>
            ) : (
              <div className="space-y-2 max-h-[380px] overflow-y-auto">
                {savedHistory.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#122333] p-3 space-y-1.5"
                  >
                    <button
 type="button"
 onClick={() => runQuery(item.query, false)}
 className="w-full text-start text-xs font-bold text-[#173B59] dark:text-white hover:text-[#0066D6] dark:hover:text-[#64B5FF] cursor-pointer leading-snug"
 >
                      {item.query}
                    </button>
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#647783] dark:text-[#94A8B6]">
                      <span className="font-mono-tabular">{item.savedAt}</span>
                      <div className="flex items-center gap-2">
                        <button
 type="button"
 aria-label={t('پین یادداشت', 'Toggle pin')}
 onClick={() => toggleFac10AssistantPin(item.id)}
 className={`cursor-pointer ${
 item.pinned
 ? 'text-[#0066D6] dark:text-[#64B5FF]'
 : 'text-[#647783] dark:text-[#94A8B6]'
 }`}
 >
                          <Pin className="w-3.5 h-3.5" />
                        </button>
                        <button
 type="button"
 aria-label={t('حذف یادداشت', 'Delete entry')}
 onClick={() => deleteFac10AssistantEntry(item.id)}
 className="text-[#647783] dark:text-[#94A8B6] hover:text-rose-600 cursor-pointer"
 >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Deterministic Built-In Quick Engineering Evaluators (6 Auditable Solvers) */}
      <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/40 dark:bg-[#0B1722] p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-[#647783]/15 dark:border-[#243B4E]">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF]">
              {t('محاسبه‌گر سریع قطعی درون دستیار (آفلاین · متصل به هسته مهندسی)', 'Built-In Deterministic Quick-Check Solvers')}
            </div>
            <h4 className="text-base font-bold text-[#173B59] dark:text-white">
              {t(
                '۶ آزمون‌گر فوری فرمول‌های مهندسی و حقوقی ساخت',
                '6 Instant Auditable Construction & Contract Formula Evaluators'
              )}
            </h4>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'overhead96', fa: 'بالاسری ۹۶/۱۲۳۲۵۷۹', en: 'Overhead Cap' },
                { id: 'clause29', fa: 'ماده ۲۹ (۴حدی)', en: 'Clause 29 (4-Bound)' },
                { id: 'escalation', fa: 'تعدیل ۱۰۱/۱۷۳۰۷۳', en: 'Escalation Check' },
                { id: 'evm', fa: 'سلامت EVM', en: 'EVM Health' },
                { id: 'rebar', fa: 'وزن میلگرد d²/162.2', en: 'Rebar BBS' },
                { id: 'aci214', fa: 'مقاومت هدف ACI 318/214', en: 'ACI 318/214 f′cr' },
              ] as const
            ).map((s) => (
              <button
 key={s.id}
 type="button"
 onClick={() => setActiveSolver(s.id)}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
 activeSolver === s.id
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'bg-white dark:bg-[#122333] text-[#4A6170] dark:text-[#94A8B6] border border-[#647783]/20 dark:border-[#243B4E]'
 }`}
 >
                {uiLang === 'fa' ? s.fa : s.en}
              </button>
            ))}
          </div>
        </div>

        {/* Solver 1: 96/1232579 Overhead Cap */}
        {activeSolver === 'overhead96' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">
                  {t('نوع کار مطابق ۹۶/۱۲۳۲۵۷۹', 'Contract Overhead Tier')}
                </span>
                <select
                  value={contractType}
                  onChange={(e) => setContractType(e.target.value as 'civil_130' | 'noncivil_141')}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-[#173B59] dark:text-white"
                >
                  <option value="civil_130">{t('عمرانی مناقصه (مبنا ۱.۳۰)', 'Civil Tender (Base 1.30)')}</option>
                  <option value="noncivil_141">{t('غیرعمرانی/ترک تشریفات (مبنا ۱.۴۱)', 'Non-Civil / 1.41 Base')}</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">
                  {t('ضریب بالاسری پیشنهادی', 'Proposed Overhead Coefficient')}
                </span>
                <input
                  type="number"
                  step="0.01"
                  min={0.9}
                  max={1.6}
                  value={proposedOverhead}
                  onChange={(e) => setProposedOverhead(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
            </div>
            <div className="md:col-span-6 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <div className="text-[#647783] dark:text-[#94A8B6]">
                  {t('حداقل کف مجاز (تخفیف ۱۰٪):', '10% Discount Legal Floor:')}
                </div>
                <div className="text-lg font-bold font-mono-tabular text-[#173B59] dark:text-white">
                  {overheadResult.minFloor} ({overheadResult.impliedDiscountPct}%{' '}
                  {t('تخفیف', 'discount')})
                </div>
              </div>
              <div
                className={`inline-flex items-center gap-1.5 font-bold ${
                  overheadResult.compliant
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {overheadResult.compliant ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                )}
                <span>
                  {overheadResult.compliant
                    ? t('مجاز طبق سقف ۱۰٪ بخشنامه ۹۶/۱۲۳۲۵۷۹', 'Compliant with 10% Cap')
                    : t('خارج از بازه مجاز بخشنامه ۹۶/۱۲۳۲۵۷۹', 'Outside Allowed Range')}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Solver 2: Clause 29 Four-Bound Legal Compliance */}
        {activeSolver === 'clause29' && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">
                  {t('مبلغ اولیه پیمان C₀', 'Initial Contract C₀')}
                </span>
                <input
                  type="number"
                  min={1}
                  value={c29Base}
                  onChange={(e) => setC29Base(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">
                  {t('افزایش مقادیر (+ΔC)', 'Additions (+ΔC)')}
                </span>
                <input
                  type="number"
                  min={0}
                  value={c29Add}
                  onChange={(e) => setC29Add(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">
                  {t('کاهش مقادیر (−ΔC)', 'Reductions (−ΔC)')}
                </span>
                <input
                  type="number"
                  min={0}
                  value={c29Red}
                  onChange={(e) => setC29Red(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">
                  {t('کار جدید ستاره‌دار', 'Starred / New Works')}
                </span>
                <input
                  type="number"
                  min={0}
                  value={c29New}
                  onChange={(e) => setC29New(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              <div className={`rounded-lg border p-2.5 ${metricToneClass(c29Result.withinAdd25 ? 'ok' : 'fail')}`}>
                <div className="text-[11px]">{t('افزایش (≤25%)', 'Add (≤25%)')}</div>
                <div className="text-sm font-bold font-mono-tabular">{c29Result.addPct.toFixed(1)}%</div>
              </div>
              <div className={`rounded-lg border p-2.5 ${metricToneClass(c29Result.withinRed25 ? 'ok' : 'fail')}`}>
                <div className="text-[11px]">{t('کاهش مستقل (≤25%)', 'Red (≤25%)')}</div>
                <div className="text-sm font-bold font-mono-tabular">{c29Result.redPct.toFixed(1)}%</div>
              </div>
              <div className={`rounded-lg border p-2.5 ${metricToneClass(c29Result.withinNew10 ? 'ok' : 'fail')}`}>
                <div className="text-[11px]">{t('ستاره‌دار (≤10%)', 'New (≤10%)')}</div>
                <div className="text-sm font-bold font-mono-tabular">{c29Result.newPct.toFixed(1)}%</div>
              </div>
              <div className={`rounded-lg border p-2.5 ${metricToneClass(c29Result.withinCombined25 ? 'ok' : 'fail')}`}>
                <div className="text-[11px]">{t('ترکیبی + و جدید (≤25%)', 'Add+New (≤25%)')}</div>
                <div className="text-sm font-bold font-mono-tabular">{c29Result.combinedAddAndNewPct.toFixed(1)}%</div>
              </div>
              <div className={`rounded-lg border p-2.5 flex items-center gap-1.5 font-bold ${metricToneClass(c29Result.overallCompliant ? 'ok' : 'fail')}`}>
                <Scale className="w-4 h-4 shrink-0" />
                <span>{c29Result.overallCompliant ? t('مجاز ماده ۲۹', 'Compliant') : t('تخطی از سقف!', 'Violation!')}</span>
              </div>
            </div>
          </div>
        )}

        {/* Solver 3: Escalation Index Quick Check (with full 1.00 deflation enforcement) */}
        {activeSolver === 'escalation' && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">
                  {t('کارکرد مشمول (واحد فرضی)', 'Eligible Work (Training)')}
                </span>
                <input
                  type="number"
                  value={escAmount}
                  onChange={(e) => setEscAmount(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">
                  {t('شاخص دوره کارکرد (فرضی)', 'Work Index (Training)')}
                </span>
                <input
                  type="number"
                  step="0.1"
                  value={escWorkIdx}
                  onChange={(e) => setEscWorkIdx(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">
                  {t('شاخص دوره مبنا (فرضی)', 'Base Index (Training)')}
                </span>
                <input
                  type="number"
                  step="0.1"
                  value={escBaseIdx}
                  onChange={(e) => setEscBaseIdx(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">
                  {t('ضریب کاهنده تعدیل مثبت', 'Positive Policy Coef.')}
                </span>
                <input
                  type="number"
                  step="0.01"
                  value={escRedCoef}
                  onChange={(e) => setEscRedCoef(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
            </div>
            <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[#647783] dark:text-[#94A8B6]">
                  {t('رشد نسبی شاخص:', 'Index Ratio Δ:')}{' '}
                </span>
                <span className="font-bold font-mono-tabular text-[#173B59] dark:text-white">
                  {escResult.adjustmentPct.toFixed(2)}%
                </span>
              </div>
              <div>
                <span className="text-[#647783] dark:text-[#94A8B6]">
                  {t('ضریب مؤثر اعمالی:', 'Effective Factor:')}{' '}
                </span>
                <span
                  className={`font-bold font-mono-tabular ${
                    escResult.isNegativeDeflation
                      ? 'text-amber-700 dark:text-amber-300'
                      : 'text-[#173B59] dark:text-white'
                  }`}
                >
                  {escResult.appliedPolicyFactor.toFixed(2)}
                  {escResult.isNegativeDeflation &&
                    ` (${t('قاعده تعدیل منفی ۱۰۱/۱۷۳۰۷۳', '101/173073 Deflation Rule')})`}
                </span>
              </div>
              <div>
                <span className="text-[#647783] dark:text-[#94A8B6]">
                  {t('تعدیل خالص آموزشی:', 'Net Training Escalation:')}{' '}
                </span>
                <span className="font-bold font-mono-tabular text-[#0066D6] dark:text-[#64B5FF]">
                  {escResult.netEscalationAmount.toFixed(2)} units
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Solver 4: EVM Health */}
        {activeSolver === 'evm' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">PV ({t('برنامه‌ای', 'Planned')})</span>
                <input
                  type="number"
                  value={evmPv}
                  onChange={(e) => setEvmPv(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">EV ({t('کسب‌شده', 'Earned')})</span>
                <input
                  type="number"
                  value={evmEv}
                  onChange={(e) => setEvmEv(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">AC ({t('واقعی', 'Actual')})</span>
                <input
                  type="number"
                  value={evmAc}
                  onChange={(e) => setEvmAc(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">BAC ({t('بودجه کل', 'Total Budget')})</span>
                <input
                  type="number"
                  value={evmBac}
                  onChange={(e) => setEvmBac(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3">
                <div className="text-[#647783] dark:text-[#94A8B6]">CPI (EV/AC)</div>
                <div className="text-base font-bold font-mono-tabular text-[#173B59] dark:text-white">
                  {evmResult.cpi.toFixed(3)}
                </div>
              </div>
              <div className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3">
                <div className="text-[#647783] dark:text-[#94A8B6]">SPI (EV/PV)</div>
                <div className="text-base font-bold font-mono-tabular text-[#173B59] dark:text-white">
                  {evmResult.spi.toFixed(3)}
                </div>
              </div>
              <div className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3">
                <div className="text-[#647783] dark:text-[#94A8B6]">EAC (BAC/CPI)</div>
                <div className="text-base font-bold font-mono-tabular text-[#0066D6] dark:text-[#64B5FF]">
                  {evmResult.eac.toFixed(1)}
                </div>
              </div>
              <div className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3">
                <div className="text-[#647783] dark:text-[#94A8B6]">TCPI</div>
                <div
                  dir="ltr"
                  className={`text-base font-bold font-mono-tabular ${
                    evmResult.budgetExhausted
                      ? 'text-rose-700 dark:text-rose-400'
                      : 'text-[#173B59] dark:text-white'
                  }`}
                >
                  {evmResult.tcpi === null
                    ? t('بودجه تمام (AC≥BAC)', 'AC ≥ BAC (Overrun)')
                    : evmResult.tcpi.toFixed(3)}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Solver 5: Rebar Unit & Total Weight + Ch. 07 Tier */}
        {activeSolver === 'rebar' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center text-xs">
            <div className="md:col-span-6 grid grid-cols-3 gap-3">
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">{t('قطر (mm)', 'Dia (mm)')}</span>
                <input
                  type="number"
                  min={6}
                  max={40}
                  value={rebarDia}
                  onChange={(e) => setRebarDia(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">{t('طول برش (m)', 'Length (m)')}</span>
                <input
                  type="number"
                  step="0.1"
                  min={0.1}
                  value={rebarLen}
                  onChange={(e) => setRebarLen(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">{t('تعداد شاخه', 'Count')}</span>
                <input
                  type="number"
                  min={1}
                  value={rebarCount}
                  onChange={(e) => setRebarCount(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
            </div>
            <div className="md:col-span-6 grid grid-cols-2 sm:grid-cols-4 gap-2.5 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3.5">
              <div>
                <div className="text-[#647783] dark:text-[#94A8B6]">{t('وزن واحد', 'Unit Mass')}</div>
                <div className="text-sm font-bold font-mono-tabular text-[#173B59] dark:text-white">
                  {rebarResult.unitWeightKgPerM.toFixed(3)} kg/m
                </div>
              </div>
              <div>
                <div className="text-[#647783] dark:text-[#94A8B6]">{t('وزن کل', 'Total kg')}</div>
                <div className="text-sm font-bold font-mono-tabular text-[#173B59] dark:text-white">
                  {rebarResult.totalKg.toFixed(1)} kg
                </div>
              </div>
              <div>
                <div className="text-[#647783] dark:text-[#94A8B6]">{t('تناژ خالص', 'Net Tons')}</div>
                <div className="text-sm font-bold font-mono-tabular text-[#0066D6] dark:text-[#64B5FF]">
                  {rebarResult.totalTons.toFixed(3)} t
                </div>
              </div>
              <div>
                <div className="text-[#647783] dark:text-[#94A8B6]">{t('رده فصل ۰۷', 'Ch. 07 Tier')}</div>
                <div className="text-xs font-bold text-[#173B59] dark:text-white mt-0.5">
                  {rebarResult.chapter07Tier === 'light_le10'
                    ? t('سبک (≤10mm)', 'Light (≤10)')
                    : t('سنگین (≥12mm)', 'Heavy (≥12)')}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Solver 6: ACI 318 / ACI 214 Concrete Target Strength (exact n sample-size table) */}
        {activeSolver === 'aci214' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center text-xs">
            <div className="md:col-span-6 grid grid-cols-3 gap-3">
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">f′c (MPa)</span>
                <input
                  type="number"
                  min={15}
                  max={70}
                  value={aciFc}
                  onChange={(e) => setAciFc(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">s (MPa)</span>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  value={aciStdDev}
                  onChange={(e) => setAciStdDev(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">
                  {t('تعداد نمونه (n)', 'Sample Count (n)')}
                </span>
                <input
                  type="number"
                  min={5}
                  max={60}
                  value={aciSampleCount}
                  onChange={(e) => setAciSampleCount(Number(e.target.value) || 15)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
            </div>
            <div className="md:col-span-6 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[#647783] dark:text-[#94A8B6]">
                  {aciResult.usesFixedTableMargin
                    ? t('حالت n < 15 (حاشیه ثابت جدول ACI 318)', 'n < 15 (ACI 318 Fixed Table Margin)')
                    : `${t('ضریب حجم نمونه:', 'Sample Factor:')} ${aciResult.sampleSizeFactor.toFixed(3)} · s_s = ${aciResult.modifiedStdDev.toFixed(2)} MPa`}
                </div>
                <div className="text-lg font-bold font-mono-tabular text-[#0066D6] dark:text-[#64B5FF]">
                  f′cr = {aciResult.requiredFcr.toFixed(2)} MPa
                </div>
              </div>
              <div className="text-[11px] font-mono-tabular text-[#4A6170] dark:text-[#B9C8D3] text-end">
                {aciResult.usesFixedTableMargin ? (
                  <div>{t('حداقل ۱۵ نمونه برای استفاده از s لازم است', 'Need n ≥ 15 to apply std dev s')}</div>
                ) : (
                  <>
                    <div>Eq1: {aciResult.fcr1.toFixed(2)} MPa</div>
                    <div>Eq2: {aciResult.fcr2.toFixed(2)} MPa</div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
