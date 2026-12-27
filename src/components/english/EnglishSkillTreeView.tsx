import React, { useMemo, useState } from 'react';
import { CheckCircle2, Clock, Link2, Play, Search } from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { FAC13_SKILL_TREE } from '../../data/faculties/fac13/fac13_placement_and_skills';
import type { EnglishTrackId } from '../../data/faculties/fac13/fac13_english_types';
import { getBalancedTwoColSpan } from '../ui/UniversityUiPrimitives';

interface EnglishSkillTreeViewProps {
  langMode: LangMode;
  completedNodeIds: string[];
  recommendedNodeId?: string;
  onOpenLesson?: (lessonId: string) => void;
  onOpenCrossFaculty?: (facultyId: string) => void;
}

const TRACK_TABS: { id: 'all' | EnglishTrackId; fa: string; en: string }[] = [
  { id: 'all', fa: 'همه مسیرها', en: 'All Tracks' },
  { id: 'general', fa: 'انگلیسی عمومی (Pre-A1 تا C2)', en: 'General English (Pre-A1–C2)' },
  { id: 'esp_civil', fa: 'تخصصی عمران (۷ گرایش)', en: 'Civil ESP (7 Domains)' },
  { id: 'msc_1264', fa: 'آمادگی ارشد عمران ۱۲۶۴', en: 'M.Sc. 1264 Prep' },
];

export const EnglishSkillTreeView: React.FC<EnglishSkillTreeViewProps> = ({
  langMode,
  completedNodeIds,
  recommendedNodeId,
  onOpenLesson,
  onOpenCrossFaculty,
}) => {
  const isEnOnly = langMode === 'en';
  const [trackFilter, setTrackFilter] = useState<'all' | EnglishTrackId>('all');
  const [query, setQuery] = useState<string>('');

  const completedSet = useMemo(() => new Set(completedNodeIds), [completedNodeIds]);

  const filteredNodes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAC13_SKILL_TREE.filter((node) => {
      if (trackFilter !== 'all' && node.track !== trackFilter) return false;
      if (!q) return true;
      return (
        node.titleEn.toLowerCase().includes(q) ||
        node.titleFa.toLowerCase().includes(q) ||
        node.summaryFa.toLowerCase().includes(q) ||
        node.code.toLowerCase().includes(q) ||
        node.cefrLevel.toLowerCase().includes(q)
      );
    });
  }, [trackFilter, query]);

  return (
    <div className="space-y-5">
      <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#0D1C29]">
            {TRACK_TABS.map((tab) => {
              const active = trackFilter === tab.id;
              return (
                <button
 key={tab.id}
 type="button"
 onClick={() => setTrackFilter(tab.id)}
 className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
 active
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
 }`}
 >
                  {isEnOnly ? tab.en : tab.fa}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 right-3 rtl:right-3 ltr:left-3 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label={isEnOnly ? 'Search skill tree' : 'جست‌وجو در نقشه مهارت‌ها'}
              placeholder={isEnOnly ? 'Filter by CEFR or domain...' : 'جست‌وجو (مثلاً B2، خاک، ارشد)...'}
              className="w-full min-h-[40px] pr-9 pl-3 ltr:pl-9 ltr:pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1C29] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#007AFF]"
            />
          </div>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400">
          {isEnOnly
            ? 'Soft prerequisites guide your progression without ever locking you out of essential lessons. All 7 General English levels (Pre-A1–C2), all 7 Civil Engineering ESP domains, and the M.Sc. 1264 Prep track are now active and interactive.'
            : 'پیش‌نیازها صرفاً راهنمای مسیر یادگیری هستند و هیچ‌گاه دسترسی شما به آموزش را مسدود نمی‌کنند. هم‌اکنون هر ۷ سطح انگلیسی عمومی (Pre-A1 تا C2)، هر ۷ گرایش تخصصی عمران (ESP) و مسیر آمادگی آزمون کارشناسی ارشد عمران (کد ۱۲۶۴) کاملاً فعال و تعاملی هستند.'}
        </p>
      </div>

      {filteredNodes.length === 0 ? (
        <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          {isEnOnly ? 'No matching skill nodes found.' : 'هیچ گره مهارتی با این عبارت یافت نشد.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredNodes.map((node, idx) => {
            const isCompleted = completedSet.has(node.id);
            const isRecommended = recommendedNodeId === node.id;
            const firstLessonId = node.lessonIds[0];
            const isInteractive = node.status === 'active' && Boolean(firstLessonId) && Boolean(onOpenLesson);

            return (
              <article
                key={node.id}
                className={`bg-white dark:bg-[#122333] border rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors ${getBalancedTwoColSpan(idx, filteredNodes.length)} ${
                  isRecommended
                    ? 'border-[#007AFF] dark:border-[#64B5FF]'
                    : 'border-slate-200/80 dark:border-slate-800'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span dir="ltr" className="font-mono font-semibold text-[#173B59] dark:text-[#64B5FF] whitespace-nowrap">
                      {node.code} · {node.cefrLevel}
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3.5 h-3.5" />
                      {node.estimatedMinutes} {isEnOnly ? 'min' : 'دقیقه'}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
                      {isEnOnly ? node.titleEn : node.titleFa}
                    </h3>
                    {!isEnOnly && (
                      <p dir="ltr" className="text-xs font-medium text-slate-500 dark:text-slate-400 text-left">
                        {node.titleEn}
                      </p>
                    )}
                  </div>

                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {isEnOnly ? node.summaryEn : node.summaryFa}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                    {isCompleted ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                        <CheckCircle2 className="w-4 h-4" />
                        {isEnOnly ? 'Completed' : 'تکمیل شده'}
                      </span>
                    ) : isRecommended ? (
                      <span className="font-semibold text-[#0066D6] dark:text-[#64B5FF]">
                        {isInteractive
                          ? isEnOnly
                            ? 'Recommended · Ready Now'
                            : 'نقطه شروع پیشنهادی شما · آماده مطالعه'
                          : isEnOnly
                            ? `Recommended Starting Point · Phase ${node.targetPhase}`
                            : `نقطه شروع پیشنهادی شما · فعال‌سازی در فاز ${node.targetPhase}`}
                      </span>
                    ) : isInteractive ? (
                      <span className="font-semibold text-[#173B59] dark:text-[#7DB4DD]">
                        {isEnOnly ? 'Interactive Lesson Active' : 'درس تعاملی فعال'}
                      </span>
                    ) : (
                      <span>
                        {isEnOnly
                          ? `Scheduled for Phase ${node.targetPhase}`
                          : `زمان‌بندی محتوا: فاز ${node.targetPhase}`}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {node.crossFacultyId && onOpenCrossFaculty && (
                      <button
 type="button"
 onClick={() => onOpenCrossFaculty(node.crossFacultyId!)}
 className="inline-flex items-center gap-1 text-[#173B59] dark:text-[#7DB4DD] hover:underline font-medium cursor-pointer whitespace-nowrap"
 >
                        <Link2 className="w-3.5 h-3.5" />
                        <span>
                          {isEnOnly
                            ? `Civil Link (${node.crossFacultyId})`
                            : `پیوند به دانشکده (${node.crossFacultyId})`}
                        </span>
                      </button>
                    )}

                    {isInteractive && (
                      <button
 type="button"
 onClick={() => onOpenLesson!(firstLessonId)}
 className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#173B59] hover:bg-[#1F4E75] text-white font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
 >
                        <Play className="w-3.5 h-3.5" />
                        <span>
                          {isCompleted
                            ? isEnOnly
                              ? 'Review Lesson'
                              : 'مرور درس'
                            : isEnOnly
                              ? 'Open Lesson'
                              : 'شروع درس تعاملی'}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
