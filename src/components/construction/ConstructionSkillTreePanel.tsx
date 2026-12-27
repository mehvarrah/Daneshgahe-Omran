import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Brain,
  CheckCircle2,
  GitBranch,
  Minus,
  Plus,
  RotateCcw,
  Target,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { UniversityGlassButton, UniversityGlassTabs } from '../university-glass';
import type { StandardUniversityLesson } from '../../data/university_lessons_types';
import type { ConstructionModeId } from '../../lib/construction/construction_calculator';
import {
  FAC10_COMPETENCIES,
  FAC10_MODULES,
  type Fac10CompetencyId,
} from '../../data/faculties/fac10/fac10_core_curriculum';
import {
  FAC10_ACHIEVEMENTS,
  FAC10_RECALL_CARDS,
  FAC10_SKILL_NODES,
} from '../../data/faculties/fac10/fac10_skills_data';
import {
  clearFac10MistakeEntry,
  recordFac10RecallReview,
  setFac10DailyGoalTarget,
  type Fac10LearningSnapshot,
} from '../../lib/construction/fac10_learning_engine';

type SkillSubView = 'tree' | 'recall' | 'mistakes';

interface ConstructionSkillTreePanelProps {
  langMode: LangMode;
  lessonsMap: Record<string, StandardUniversityLesson>;
  learning: Fac10LearningSnapshot;
  onOpenLesson: (lessonId: string) => void;
  onOpenCalculatorMode: (constructionMode?: ConstructionModeId) => void;
  onOpenCrossFacultyLesson?: (facultyId: string, lessonId?: string) => void;
  onFocusModuleCode?: (moduleCode: string) => void;
}

const TIER_LABELS: { tier: 1 | 2 | 3 | 4; fa: string; en: string }[] = [
  { tier: 1, fa: 'سطح ۱ (L1) · مبانی و نقشه‌خوانی', en: 'Tier 1 (L1) · Foundations & Blueprints' },
  { tier: 2, fa: 'سطح ۲ (L2) · کارشناس عملیاتی و دفتر فنی', en: 'Tier 2 (L2) · Operational Site & Office' },
  { tier: 3, fa: 'سطح ۳ (L3) · حرفه‌ای برآورد، تعدیل، صورت‌وضعیت و کنترل', en: 'Tier 3 (L3) · Practitioner QS, Escalation & Control' },
  { tier: 4, fa: 'سطح ۴ (L4) · راهبردی، FIDIC، دعاوی و BIM 4D/5D', en: 'Tier 4 (L4) · Senior Claims, BIM & Closeout' },
];

export const ConstructionSkillTreePanel: React.FC<ConstructionSkillTreePanelProps> = ({
  langMode,
  lessonsMap,
  learning,
  onOpenLesson,
  onOpenCalculatorMode,
  onOpenCrossFacultyLesson,
  onFocusModuleCode,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };
  const DirArrow = isRtl ? ArrowLeft : ArrowRight;

  const [subView, setSubView] = useState<SkillSubView>('tree');
  const [compFilter, setCompFilter] = useState<'ALL' | Fac10CompetencyId>('ALL');
  const [highlightedNodeId, setHighlightedNodeId] = useState<string | null>(null);

  // Active Recall Studio state
  const [selectedCardId, setSelectedCardId] = useState<string>(
    () => learning.dueCardIds[0] || FAC10_RECALL_CARDS[0].id
  );
  const [answerRevealed, setAnswerRevealed] = useState<boolean>(false);

  const masteredSet = useMemo(() => new Set(learning.masteredNodeIds), [learning.masteredNodeIds]);
  const readySet = useMemo(() => new Set(learning.readyNodeIds), [learning.readyNodeIds]);

  const recommendedNode = useMemo(
    () => FAC10_SKILL_NODES.find((n) => n.id === learning.recommendedNodeId) || null,
    [learning.recommendedNodeId]
  );

  const currentRecallCard = useMemo(
    () =>
      FAC10_RECALL_CARDS.find((c) => c.id === selectedCardId) ||
      FAC10_RECALL_CARDS[0],
    [selectedCardId]
  );

  const handleOpenNodePrimary = (moduleCodes: string[]) => {
    const activeMod = FAC10_MODULES.find(
      (m) => moduleCodes.includes(m.code) && m.existingLessonId && lessonsMap[m.existingLessonId]
    );
    if (activeMod?.existingLessonId) {
      onOpenLesson(activeMod.existingLessonId);
      return;
    }
    if (moduleCodes[0] && onFocusModuleCode) {
      onFocusModuleCode(moduleCodes[0]);
    }
  };

  const handleRecallGrade = (quality: 1 | 3 | 4 | 5) => {
    recordFac10RecallReview(currentRecallCard.id, quality);
    setAnswerRevealed(false);
    // Advance to next due card or next deck card
    const currentIdx = FAC10_RECALL_CARDS.findIndex((c) => c.id === currentRecallCard.id);
    const otherDue = learning.dueCardIds.find((id) => id !== currentRecallCard.id);
    if (otherDue) {
      setSelectedCardId(otherDue);
    } else {
      const nextCard = FAC10_RECALL_CARDS[(currentIdx + 1) % FAC10_RECALL_CARDS.length];
      setSelectedCardId(nextCard.id);
    }
  };

  const dailyPct = Math.min(
    100,
    Math.round((learning.todayActions / Math.max(1, learning.dailyGoalTarget)) * 100)
  );

  return (
    <div className="space-y-6">
      {/* 1. Real XP, Daily/Weekly Study Goal & Spaced Repetition Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-4 space-y-1">
          <div className="text-xs text-[#647783] dark:text-[#94A8B6]">
            {t('امتیاز یادگیری واقعی (XP)', 'Verified Learning XP')}
          </div>
          <div className="text-2xl font-bold font-mono-tabular text-[#173B59] dark:text-[#64B5FF]">
            {learning.earnedXp.toLocaleString()} XP
          </div>
          <div className="text-xs text-[#4A6170] dark:text-[#94A8B6]">
            {t('فقط از دروس، اسناد، کارگاه و SM-2', 'Earned solely from real completions')}
          </div>
        </div>

        <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#647783] dark:text-[#94A8B6]">
            <span>{t('هدف مطالعه روزانه', 'Daily Study Goal')}</span>
            <div className="inline-flex items-center gap-1">
              <button
 type="button"
 aria-label={t('کاهش هدف روزانه', 'Decrease daily goal')}
 onClick={() => setFac10DailyGoalTarget(learning.dailyGoalTarget - 1)}
 className="p-1 rounded border border-[#647783]/25 dark:border-[#243B4E] hover:border-[#007AFF]/65 cursor-pointer"
 >
                <Minus className="w-3 h-3" />
              </button>
              <span className="font-mono-tabular font-bold text-[#173B59] dark:text-white px-1">
                {learning.todayActions}/{learning.dailyGoalTarget}
              </span>
              <button
 type="button"
 aria-label={t('افزایش هدف روزانه', 'Increase daily goal')}
 onClick={() => setFac10DailyGoalTarget(learning.dailyGoalTarget + 1)}
 className="p-1 rounded border border-[#647783]/25 dark:border-[#243B4E] hover:border-[#007AFF]/65 cursor-pointer"
 >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#E6ECF0] dark:bg-[#1B2F42] overflow-hidden">
            <div
              className="h-full bg-[#173B59] dark:bg-[#0A84FF] transition-[width]"
              style={{ width: `${dailyPct}%` }}
            />
          </div>
          <div className="text-xs text-[#4A6170] dark:text-[#94A8B6] font-mono-tabular">
            {t('فعالیت ۷ روز اخیر:', '7-day total:')} {learning.weeklyActions}
          </div>
        </div>

        <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-4 space-y-1">
          <div className="text-xs text-[#647783] dark:text-[#94A8B6]">
            {t('مرور فاصله‌دار سررسید (SM-2)', 'Due Active Recall Cards')}
          </div>
          <div className="text-2xl font-bold font-mono-tabular text-[#173B59] dark:text-white">
            {learning.dueCardsCount}{' '}
            <span className="text-sm font-normal text-[#647783] dark:text-[#94A8B6]">
              / {FAC10_RECALL_CARDS.length}
            </span>
          </div>
          <button
 type="button"
 onClick={() => setSubView('recall')}
 className="text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF] hover:underline cursor-pointer"
 >
            {t('شروع جلسه مرور فاصله‌دار', 'Open SM-2 Review')}
          </button>
        </div>

        <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-4 space-y-1">
          <div className="text-xs text-[#647783] dark:text-[#94A8B6]">
            {t('دفترچه اشتباهات و دستاوردها', 'Mistake Book & Milestones')}
          </div>
          <div className="text-2xl font-bold font-mono-tabular text-[#173B59] dark:text-white">
            {learning.openMistakes.length}{' '}
            <span className="text-sm font-normal text-[#647783] dark:text-[#94A8B6]">
              {t('خطای باز', 'open')} · {learning.unlockedAchievements.length}/{FAC10_ACHIEVEMENTS.length}{' '}
              {t('نشان', 'badges')}
            </span>
          </div>
          <button
 type="button"
 onClick={() => setSubView('mistakes')}
 className="text-xs font-semibold text-[#173B59] dark:text-[#7DB4DD] hover:underline cursor-pointer"
 >
            {t('مشاهده دفترچه و دستاوردها', 'Review Notebook & Badges')}
          </button>
        </div>
      </div>

      {/* 2. Soft-Prerequisite Recommended Next Step */}
      {recommendedNode && (
        <div className="rounded-xl border border-[#173B59]/20 dark:border-[#007AFF]/35 bg-[#F2F8FF]/70 dark:bg-[#182633] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-xs text-[#0066D6] dark:text-[#64B5FF] font-semibold flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 shrink-0" />
              <span>
                {t(
                  'گام پیشنهادی بعدی متناسب با نقش شغلی شما (پیش‌نیازها دسترسی را مسدود نمی‌کنند)',
                  'Recommended Next Skill for Your Career Track (Soft Prerequisites Only)'
                )}
              </span>
            </div>
            <div className="text-sm sm:text-base font-bold text-[#173B59] dark:text-white">
              {recommendedNode.code} ·{' '}
              {uiLang === 'fa' ? recommendedNode.titleFa : recommendedNode.titleEn}
            </div>
            <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3]">
              {uiLang === 'fa' ? recommendedNode.summaryFa : recommendedNode.summaryEn}
            </p>
          </div>
          <UniversityGlassButton
            size="md"
            material="tinted"
            icon={<DirArrow className="w-3.5 h-3.5 shrink-0" />}
            iconPosition="end"
            onClick={() => handleOpenNodePrimary(recommendedNode.moduleCodes)}
            className="shrink-0 bg-[#173B59] hover:bg-[#1F4E75] text-white font-bold whitespace-nowrap"
          >
            {t('شروع این مهارت', 'Open Skill Module')}
          </UniversityGlassButton>
        </div>
      )}

      {/* 3. Sub-Navigation Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <UniversityGlassTabs<SkillSubView>
          size="sm"
          value={subView}
          onValueChange={setSubView}
          aria-label={t('زیربخش‌های مهارت‌های اجرا', 'Construction Skill Views')}
          options={[
            {
              value: 'tree',
              label: uiLang === 'fa' ? 'درخت مهارت و پیش‌نیازها (۱۸ گره)' : 'Skill Tree & Prerequisites (18)',
              icon: <GitBranch className="w-3.5 h-3.5 shrink-0" />,
            },
            {
              value: 'recall',
              label: uiLang === 'fa' ? 'مرور فاصله‌دار SM-2 و بازیابی فعال' : 'SM-2 Active Recall Studio',
              icon: <Brain className="w-3.5 h-3.5 shrink-0" />,
            },
            {
              value: 'mistakes',
              label: uiLang === 'fa' ? 'دفترچه اشتباهات و دستاوردها' : 'Mistake Notebook & Milestones',
              icon: <Award className="w-3.5 h-3.5 shrink-0" />,
            },
          ]}
        />

        {subView === 'tree' && (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
 type="button"
 onClick={() => setCompFilter('ALL')}
 className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
 compFilter === 'ALL'
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'bg-[#F4F6F8] dark:bg-[#0B1722] text-[#4A6170] dark:text-[#94A8B6] border border-[#647783]/20 dark:border-[#243B4E]'
 }`}
 >
              {t('همه شایستگی‌ها', 'All')}
            </button>
            {FAC10_COMPETENCIES.map((c) => (
              <button
 key={c.id}
 type="button"
 onClick={() => setCompFilter(c.id)}
 className={`px-2.5 py-1.5 rounded-lg text-xs font-mono-tabular font-semibold cursor-pointer ${
 compFilter === c.id
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'bg-[#F4F6F8] dark:bg-[#0B1722] text-[#4A6170] dark:text-[#94A8B6] border border-[#647783]/20 dark:border-[#243B4E]'
 }`}
 >
                {c.id}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ================================================================= */}
      {/* SUB-VIEW 1: 4-TIER SKILL TREE & SOFT PREREQUISITE GRAPH           */}
      {/* ================================================================= */}
      {subView === 'tree' && (
        <div className="space-y-6">
          {TIER_LABELS.map((tierInfo) => {
            const tierNodes = FAC10_SKILL_NODES.filter(
              (n) => n.tier === tierInfo.tier && (compFilter === 'ALL' || n.competencyId === compFilter)
            );
            if (tierNodes.length === 0) return null;

            return (
              <div key={tierInfo.tier} className="space-y-3">
                <div className="flex items-center justify-between border-b border-[#647783]/15 dark:border-[#243B4E] pb-2">
                  <h4 className="text-sm sm:text-base font-bold text-[#173B59] dark:text-white">
                    {uiLang === 'fa' ? tierInfo.fa : tierInfo.en}
                  </h4>
                  <span className="text-xs font-mono-tabular text-[#647783] dark:text-[#94A8B6]">
                    {tierNodes.filter((n) => masteredSet.has(n.id)).length}/{tierNodes.length}{' '}
                    {t('تسلط‌یافته', 'mastered')}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {tierNodes.map((node) => {
                    const isMastered = masteredSet.has(node.id);
                    const isReady = readySet.has(node.id);
                    const isHighlighted = highlightedNodeId === node.id;
                    const activeModule = FAC10_MODULES.find(
                      (m) =>
                        node.moduleCodes.includes(m.code) &&
                        m.existingLessonId &&
                        lessonsMap[m.existingLessonId]
                    );
                    const calcModule = FAC10_MODULES.find(
                      (m) => node.moduleCodes.includes(m.code) && m.linkedConstructionMode
                    );

                    return (
                      <div
                        key={node.id}
                        className={`rounded-xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                          isHighlighted
                            ? 'border-[#007AFF] bg-[#F2F8FF]/60 dark:bg-[#182633]'
                            : isMastered
                            ? 'border-emerald-500/40 bg-emerald-50/20 dark:bg-emerald-950/15'
                            : 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/40 dark:bg-[#0B1722]'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2 text-xs text-[#647783] dark:text-[#94A8B6]">
                            <span className="font-mono-tabular font-bold text-[#173B59] dark:text-[#64B5FF]">
                              {node.code} · {node.competencyId}
                            </span>
                            <span
                              className={`font-semibold ${
                                isMastered
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : isReady
                                  ? 'text-[#0066D6] dark:text-[#64B5FF]'
                                  : 'text-[#647783] dark:text-[#94A8B6]'
                              }`}
                            >
                              {isMastered
                                ? t('مسلط', 'Mastered')
                                : isReady
                                ? t('آماده یادگیری', 'Ready')
                                : t('مسیر پیشنهادی بعدی', 'Guided Next')}
                            </span>
                          </div>

                          <div className="text-sm font-bold text-[#173B59] dark:text-white leading-snug">
                            {uiLang === 'fa' ? node.titleFa : node.titleEn}
                          </div>

                          <p className="text-xs text-[#4A6170] dark:text-[#94A8B6] leading-relaxed">
                            {uiLang === 'fa' ? node.summaryFa : node.summaryEn}
                          </p>

                          <div className="text-xs text-[#647783] dark:text-[#94A8B6] space-y-1 pt-1">
                            <div>
                              <span className="font-semibold">{t('دروس:', 'Modules:')} </span>
                              <span className="font-mono-tabular">{node.moduleCodes.join(', ')}</span>
                            </div>

                            {node.prereqNodeIds.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-semibold">{t('پیش‌نیاز نرم:', 'Soft Prereqs:')}</span>
                                {node.prereqNodeIds.map((pid) => {
                                  const pNode = FAC10_SKILL_NODES.find((x) => x.id === pid);
                                  if (!pNode) return null;
                                  return (
                                    <button
 key={pid}
 type="button"
 onClick={() => setHighlightedNodeId(pid)}
 className="font-mono-tabular underline underline-offset-2 hover:text-[#173B59] dark:text-[#64B5FF] cursor-pointer"
 >
                                      {pNode.code}
                                    </button>
                                  );
                                })}
                              </div>
                            )}

                            {node.crossFacultyIds && node.crossFacultyIds.length > 0 && onOpenCrossFacultyLesson && (
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-semibold">{t('دانشکده هم‌پایه:', 'Cross-Faculty:')}</span>
                                {node.crossFacultyIds.map((fid) => (
                                  <button
 key={fid}
 type="button"
 onClick={() => onOpenCrossFacultyLesson(fid)}
 className="font-mono-tabular underline underline-offset-2 text-[#173B59] dark:text-[#7DB4DD] cursor-pointer"
 >
                                    {fid.toUpperCase()}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#647783]/15 dark:border-[#243B4E]">
                          {activeModule?.existingLessonId ? (
                            <button
 type="button"
 onClick={() => onOpenLesson(activeModule.existingLessonId!)}
 className="inline-flex items-center justify-between gap-2 flex-1 px-3 py-1.5 rounded-lg bg-[#173B59] hover:bg-[#1F4E75] text-white text-xs font-semibold cursor-pointer"
 >
                              <span>{t('مطالعه درس فعال', 'Open Active Lesson')}</span>
                              <DirArrow className="w-3.5 h-3.5 shrink-0" />
                            </button>
                          ) : (
                            <button
 type="button"
 onClick={() => handleOpenNodePrimary(node.moduleCodes)}
 className="flex-1 px-3 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-xs font-semibold text-[#173B59] dark:text-[#B9C8D3] hover:border-[#007AFF]/65 cursor-pointer text-start"
 >
                              {t('مشاهده درس در نقشه', 'Inspect in Curriculum')}
                            </button>
                          )}

                          {calcModule?.linkedConstructionMode && (
                            <button
 type="button"
 onClick={() => onOpenCalculatorMode(calcModule.linkedConstructionMode)}
 className="px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF] hover:border-[#007AFF]/65 cursor-pointer"
 >
                              {t('آزمایشگاه', 'Lab')}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-VIEW 2: ACTIVE RECALL & SM-2 SPACED REPETITION STUDIO         */}
      {/* ================================================================= */}
      {subView === 'recall' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Card Deck Selector */}
          <div className="lg:col-span-4 space-y-2 max-h-[520px] overflow-y-auto pe-1">
            {FAC10_RECALL_CARDS.map((card, idx) => {
              const rec = learning.sm2Records[card.id];
              const isDue = learning.dueCardIds.includes(card.id);
              const selected = card.id === currentRecallCard.id;
              return (
                <button
 key={card.id}
 type="button"
 onClick={() => {
 setSelectedCardId(card.id);
 setAnswerRevealed(false);
 }}
 className={`w-full text-start rounded-xl border p-3 transition-colors cursor-pointer space-y-1 ${
 selected
 ? 'border-[#173B59] dark:border-[#64B5FF] bg-[#173B59] text-white'
 : 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] text-[#173B59] dark:text-white hover:border-[#007AFF]/65'
 }`}
 >
                  <div className="flex items-center justify-between text-[11px] font-mono-tabular">
                    <span className={selected ? 'text-[#64B5FF]' : 'text-[#647783] dark:text-[#94A8B6]'}>
                      #{String(idx + 1).padStart(2, '0')} · {t('محور', 'Track')} {card.trackId}
                    </span>
                    <span className={selected ? 'text-white' : isDue ? 'text-[#0066D6] dark:text-[#64B5FF]' : 'text-emerald-700 dark:text-emerald-400'}>
                      {isDue
                        ? t('سررسید مرور', 'Due')
                        : t(`${rec?.intervalDays ?? 1} روز بعد`, `In ${rec?.intervalDays ?? 1}d`)}
                    </span>
                  </div>
                  <div className="text-xs font-bold line-clamp-2">
                    {uiLang === 'fa' ? card.promptFa : card.promptEn}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Card Stage */}
          <div className="lg:col-span-8 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/40 dark:bg-[#0B1722] p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#647783] dark:text-[#94A8B6]">
                <span className="font-mono-tabular font-semibold text-[#0066D6] dark:text-[#64B5FF]">
                  {t('بازیابی فعال (Active Recall · SM-2)', 'Active Recall · SM-2')} ·{' '}
                  {t('محور', 'Track')} {currentRecallCard.trackId}
                </span>
                <span>{currentRecallCard.sourceRef}</span>
              </div>

              <h4 className="text-base sm:text-lg font-bold text-[#173B59] dark:text-white leading-relaxed">
                {uiLang === 'fa' ? currentRecallCard.promptFa : currentRecallCard.promptEn}
              </h4>

              {!answerRevealed ? (
                <div className="pt-4">
                  <UniversityGlassButton
 size="lg"
 material="tinted"
 onClick={() => setAnswerRevealed(true)}
 className="bg-[#173B59] text-white font-bold dark:bg-[#1F4E75] dark:text-white"
 >
                    {t('مشاهده پاسخ تشریحی و خطای رایج', 'Reveal Verified Answer & Trap')}
                  </UniversityGlassButton>
                </div>
              ) : (
                <div className="space-y-4 pt-3 border-t border-[#647783]/15 dark:border-[#243B4E]">
                  <div className="space-y-1.5">
                    <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      {t('پاسخ مستند و علمی:', 'Verified Answer:')}
                    </div>
                    <p className="text-sm text-[#173B59] dark:text-[#E7EFF5] leading-relaxed">
                      {uiLang === 'fa' ? currentRecallCard.answerFa : currentRecallCard.answerEn}
                    </p>
                  </div>

                  <div className="rounded-lg border border-[#007AFF]/30 bg-[#F2F8FF] dark:bg-[#182633] p-3.5 space-y-1">
                    <div className="text-xs font-bold text-[#0066D6] dark:text-[#64B5FF]">
                      {t('دام رایج کارگاهی / آزمونی:', 'Common Field / Exam Trap:')}
                    </div>
                    <p className="text-xs sm:text-sm text-[#4A6170] dark:text-[#D5DFE6]">
                      {uiLang === 'fa' ? currentRecallCard.commonTrapFa : currentRecallCard.commonTrapEn}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {answerRevealed && (
              <div className="space-y-2 pt-3 border-t border-[#647783]/15 dark:border-[#243B4E]">
                <div className="text-xs font-semibold text-[#4A6170] dark:text-[#B9C8D3]">
                  {t(
                    'ارزیابی صادقانه یادآوری خود برای زمان‌بندی هوشمند SM-2 (گزینه اشتباه در دفترچه اشتباهات ثبت می‌شود):',
                    'Rate your recall honestly to schedule SM-2 spacing ("Missed" logs automatically to your Mistake Book):'
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
 type="button"
 onClick={() => handleRecallGrade(1)}
 className="px-3 py-2 rounded-lg border border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300 text-xs font-bold cursor-pointer"
 >
                    {t('اشتباه / یادم نبود (ثبت خطا)', 'Missed (Log Mistake)')}
                  </button>
                  <button
 type="button"
 onClick={() => handleRecallGrade(3)}
 className="px-3 py-2 rounded-lg border border-[#007AFF]/40 bg-[#F2F8FF] dark:bg-[#182633] text-[#0066D6] dark:text-[#64B5FF] text-xs font-bold cursor-pointer"
 >
                    {t('سخت یادآوری شد (+۱۵ XP)', 'Hard (+15 XP)')}
                  </button>
                  <button
 type="button"
 onClick={() => handleRecallGrade(4)}
 className="px-3 py-2 rounded-lg border border-[#173B59]/30 bg-white dark:bg-[#122333] text-[#173B59] dark:text-white text-xs font-bold cursor-pointer"
 >
                    {t('خوب و دقیق (+۱۵ XP)', 'Good (+15 XP)')}
                  </button>
                  <button
 type="button"
 onClick={() => handleRecallGrade(5)}
 className="px-3 py-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-bold cursor-pointer"
 >
                    {t('تسلط کامل (+۱۵ XP)', 'Mastered (+15 XP)')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-VIEW 3: MISTAKE NOTEBOOK & MILESTONE ACHIEVEMENTS             */}
      {/* ================================================================= */}
      {subView === 'mistakes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Mistake Notebook */}
          <div className="lg:col-span-7 space-y-3">
            <h4 className="text-base font-bold text-[#173B59] dark:text-white flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#007AFF]" />
              <span>{t('دفترچه اشتباهات فعال شما', 'Your Active Mistake Notebook')}</span>
            </h4>

            {learning.openMistakes.length === 0 ? (
              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/40 dark:bg-[#0B1722] p-6 text-sm text-[#4A6170] dark:text-[#94A8B6]">
                {t(
                  'در حال حاضر خطای حل‌نشده‌ای در دفترچه ثبت نشده است. هنگام مرور فاصله‌دار (SM-2)، هر مفهومی که نیاز به تثبیت مجدد داشته باشد به طور خودکار اینجا ذخیره می‌شود.',
                  'No open mistakes logged right now. Any concept missed during Active Recall automatically records here until resolved.'
                )}
              </div>
            ) : (
              <div className="space-y-2.5">
                {learning.openMistakes.map((entry) => {
                  const card = FAC10_RECALL_CARDS.find((c) => c.id === entry.cardId);
                  if (!card) return null;
                  return (
                    <div
                      key={entry.cardId}
                      className="rounded-xl border border-rose-500/30 bg-white dark:bg-[#0B1722] p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs text-[#647783] dark:text-[#94A8B6]">
                        <span className="font-mono-tabular">
                          {t('ثبت:', 'Logged:')} {entry.loggedAt} · {t('تکرار خطا:', 'Misses:')} {entry.missCount}
                        </span>
                        <span>{card.sourceRef}</span>
                      </div>
                      <div className="text-sm font-bold text-[#173B59] dark:text-white">
                        {uiLang === 'fa' ? card.promptFa : card.promptEn}
                      </div>
                      <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3]">
                        {uiLang === 'fa' ? card.commonTrapFa : card.commonTrapEn}
                      </p>
                      <div className="flex items-center gap-2 pt-1">
                        <button
 type="button"
 onClick={() => {
 setSelectedCardId(card.id);
 setAnswerRevealed(false);
 setSubView('recall');
 }}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#173B59] text-white text-xs font-semibold cursor-pointer"
 >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>{t('مرور مجدد در SM-2', 'Practice in SM-2')}</span>
                        </button>
                        <button
 type="button"
 onClick={() => clearFac10MistakeEntry(entry.cardId)}
 className="px-3 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] text-xs font-semibold text-[#4A6170] dark:text-[#B9C8D3] cursor-pointer"
 >
                          {t('علامت‌گذاری به‌عنوان رفع‌شده', 'Mark Resolved')}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Achievements */}
          <div className="lg:col-span-5 space-y-3">
            <h4 className="text-base font-bold text-[#173B59] dark:text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-[#007AFF]" />
              <span>{t('دستاوردهای واقعی مهندسی ساخت', 'Earned Engineering Milestones')}</span>
            </h4>
            <div className="space-y-2.5">
              {FAC10_ACHIEVEMENTS.map((ach) => {
                const unlocked = learning.unlockedAchievements.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`rounded-xl border p-3.5 flex items-start justify-between gap-3 ${
                      unlocked
                        ? 'border-emerald-500/40 bg-emerald-50/30 dark:bg-emerald-950/15'
                        : 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/40 dark:bg-[#0B1722]'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="text-sm font-bold text-[#173B59] dark:text-white">
                        {uiLang === 'fa' ? ach.titleFa : ach.titleEn}
                      </div>
                      <div className="text-xs text-[#4A6170] dark:text-[#94A8B6]">
                        {uiLang === 'fa' ? ach.criteriaFa : ach.criteriaEn}
                      </div>
                    </div>
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        unlocked ? 'text-emerald-600 dark:text-emerald-400' : 'text-[#647783]/35'
                      }`}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
