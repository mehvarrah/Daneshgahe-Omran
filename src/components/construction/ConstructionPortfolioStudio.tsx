import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileCode2,
  FolderKanban,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import type { StandardUniversityLesson } from '../../data/university_lessons_types';
import type { ConstructionModeId } from '../../lib/construction/construction_calculator';
import {
  FAC10_CAREER_ROLES,
  FAC10_MODULES,
  FAC10_VERIFIED_SOURCES,
  FAC10_WORKSHOPS,
} from '../../data/faculties/fac10/fac10_core_curriculum';
import {
  FAC10_PORTFOLIO_CAPSTONES,
  FAC10_PORTFOLIO_QA_CRITERIA,
} from '../../data/faculties/fac10/fac10_portfolio_projects';
import {
  FAC10_PROGRESS_EVENT,
  readFac10PortfolioState,
  saveFac10ActiveRoleId,
  saveFac10RoleArtifact,
  toggleFac10CapstoneStep,
  toggleFac10PortfolioQa,
  type Fac10DashboardSnapshot,
  type Fac10PortfolioState,
} from '../../lib/construction/fac10_progress';

interface ConstructionPortfolioStudioProps {
  langMode: LangMode;
  snapshot: Fac10DashboardSnapshot;
  lessonsMap: Record<string, StandardUniversityLesson>;
  onOpenLesson: (lessonId: string) => void;
  onOpenWorkshop: (workshopId: string) => void;
  onOpenCalculatorMode: (mode?: ConstructionModeId) => void;
}

function triggerDownload(filename: string, mime: string, content: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const ConstructionPortfolioStudio: React.FC<ConstructionPortfolioStudioProps> = ({
  langMode,
  snapshot,
  lessonsMap,
  onOpenLesson,
  onOpenWorkshop,
  onOpenCalculatorMode,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const DirArrow = isRtl ? ArrowLeft : ArrowRight;

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const [selectedCapstoneId, setSelectedCapstoneId] = useState<string>(
    FAC10_PORTFOLIO_CAPSTONES[0].id
  );
  const [portfolio, setPortfolio] = useState<Fac10PortfolioState>(() =>
    readFac10PortfolioState()
  );
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setPortfolio(readFac10PortfolioState());
    sync();
    if (typeof window !== 'undefined') {
      window.addEventListener(FAC10_PROGRESS_EVENT, sync);
      return () => window.removeEventListener(FAC10_PROGRESS_EVENT, sync);
    }
    return undefined;
  }, []);

  const selectedCapstone = useMemo(
    () =>
      FAC10_PORTFOLIO_CAPSTONES.find((c) => c.id === selectedCapstoneId) ||
      FAC10_PORTFOLIO_CAPSTONES[0],
    [selectedCapstoneId]
  );

  const activeRole = useMemo(
    () =>
      FAC10_CAREER_ROLES.find((r) => r.id === snapshot.activeRoleId) ||
      FAC10_CAREER_ROLES[0],
    [snapshot.activeRoleId]
  );

  const activeRoleArtifact = portfolio.roleArtifacts[activeRole.id] || {
    summaryNote: '',
    softwareUsed: '',
    verifiedDate: '',
    readyForReview: false,
  };

  const [draftSoftware, setDraftSoftware] = useState<string>(activeRoleArtifact.softwareUsed);
  const [draftSummary, setDraftSummary] = useState<string>(activeRoleArtifact.summaryNote);
  const [savedRoleNotice, setSavedRoleNotice] = useState<boolean>(false);

  useEffect(() => {
    const art = portfolio.roleArtifacts[activeRole.id] || {
      summaryNote: '',
      softwareUsed: '',
      verifiedDate: '',
      readyForReview: false,
    };
    setDraftSoftware(art.softwareUsed);
    setDraftSummary(art.summaryNote);
    setSavedRoleNotice(false);
  }, [activeRole.id, portfolio.roleArtifacts]);

  const roleCourseStats = useMemo(() => {
    const completedSet = new Set(snapshot.completedLessonIds);
    const reqModules = FAC10_MODULES.filter((m) =>
      activeRole.requiredModuleCodes.includes(m.code)
    );
    const done = reqModules.filter(
      (m) => Boolean(m.existingLessonId && completedSet.has(m.existingLessonId))
    ).length;
    return { done, total: reqModules.length };
  }, [activeRole.requiredModuleCodes, snapshot.completedLessonIds]);

  const handleSaveRoleDraft = (toggleReady?: boolean) => {
    const nextReady =
      typeof toggleReady === 'boolean' ? toggleReady : activeRoleArtifact.readyForReview;
    saveFac10RoleArtifact(activeRole.id, {
      softwareUsed: draftSoftware.trim(),
      summaryNote: draftSummary.trim(),
      verifiedDate: new Date().toISOString().slice(0, 10),
      readyForReview: nextReady,
    });
    setSavedRoleNotice(true);
  };

  const handleExportMarkdownDossier = () => {
    const today = new Date().toISOString().slice(0, 10);
    const lines: string[] = [
      `# Construction Engineering & Management Portfolio Dossier (CE-950 / fac10)`,
      `Generated: ${today}`,
      `Target Career Track: ${activeRole.titleFa} | ${activeRole.titleEn}`,
      ``,
      `> **Regulatory & Data Integrity Notice**: Price lists reference the verified **1404 SH** edition, specifications reference **Publication 55 Rev. 3 (1403/569450)** and **National Code 12 Rev. 5 (1403)**. All practice quantities, market rates, and escalation indices in training workshops are **hypothetical/educational (فرضی/آموزشی)** and do not constitute official cost quotes or formal legal advice.`,
      ``,
      `## 1. Verified Learning & Competency Record`,
      `- Core Curriculum Completed: **${snapshot.completedActiveModulesCount} / ${snapshot.activeModulesCount}** courses`,
      `- Target Role Course Readiness (${activeRole.titleEn}): **${snapshot.roleReadinessPct}%** (${roleCourseStats.done}/${roleCourseStats.total} courses)`,
      `- Practical Workshops Practiced (WS 1–10): **${snapshot.completedWorkshopIds.length} / ${FAC10_WORKSHOPS.length}**`,
      `- Capstone Deliverables Signed Off: **${snapshot.completedCapstoneStepCount} / ${snapshot.totalCapstoneStepCount}**`,
      `- Portfolio QA Gates Verified: **${snapshot.checkedQaCount} / ${FAC10_PORTFOLIO_QA_CRITERIA.length}**`,
      ``,
      `## 2. Target Role Artifact Brief (${activeRole.titleEn})`,
      `- **Expected Deliverable**: ${activeRole.portfolioArtifactEn} (${activeRole.portfolioArtifactFa})`,
      `- **Approved Commercial & FOSS Toolchain**: ${activeRole.softwarePaidAndFreeEn}`,
      `- **Tools Used by Learner**: ${draftSoftware.trim() || 'Not recorded yet'}`,
      `- **Interview Readiness Status**: ${activeRoleArtifact.readyForReview ? 'Ready for Review' : 'In Progress'}`,
      `- **Learner Technical Evidence / Notes**:`,
      draftSummary.trim()
        ? draftSummary.trim()
        : '_No custom deliverable summary saved yet._',
      ``,
      `## 3. Integrated Capstone Projects (Hypothetical / Educational)`,
    ];

    for (const cap of FAC10_PORTFOLIO_CAPSTONES) {
      const doneSteps = cap.steps.filter((s) =>
        portfolio.completedCapstoneStepIds.includes(s.id)
      ).length;
      lines.push(``);
      lines.push(`### ${cap.code}: ${cap.titleEn} (${doneSteps}/${cap.steps.length} stages completed)`);
      lines.push(`- Persian Title: ${cap.titleFa}`);
      lines.push(`- Governing Standards: ${cap.governingDocsEn.join(' | ')}`);
      for (const step of cap.steps) {
        const checked = portfolio.completedCapstoneStepIds.includes(step.id) ? 'x' : ' ';
        lines.push(
          `  - [${checked}] Stage ${step.stageNum} (${step.moduleCode} · ${step.workshopId}): ${step.titleEn} — _Deliverable_: ${step.deliverableEn}`
        );
      }
    }

    lines.push(``);
    lines.push(`## 4. Practiced Workshops (1–10) & Reviewed Official Documents`);
    for (const ws of FAC10_WORKSHOPS) {
      const done = snapshot.completedWorkshopIds.includes(ws.id) ? 'x' : ' ';
      lines.push(`- [${done}] WS ${ws.num}: ${ws.titleEn} (${ws.dataOriginLabelEn})`);
    }
    const reviewedDocs = FAC10_VERIFIED_SOURCES.filter((src) =>
      snapshot.reviewedSourceIds.includes(src.id)
    );
    lines.push(``);
    lines.push(`Reviewed Official Documents (${reviewedDocs.length}/${FAC10_VERIFIED_SOURCES.length}):`);
    if (reviewedDocs.length === 0) {
      lines.push(`- None marked read yet.`);
    } else {
      for (const doc of reviewedDocs) {
        lines.push(`- ${doc.codeOrIsbn}: ${doc.titleEn} (${doc.editionYearEn})`);
      }
    }

    triggerDownload(
      `fac10_portfolio_${activeRole.id}_${today}.md`,
      'text/markdown;charset=utf-8;',
      '\ufeff' + lines.join('\n')
    );
    setExportNotice(
      t(
        'پرونده Portfolio با فرمت Markdown (.md) بر اساس پیشرفت واقعی شما دانلود شد.',
        'Markdown (.md) Portfolio Dossier downloaded from your real verified progress.'
      )
    );
  };

  const handleExportJsonBackup = () => {
    const today = new Date().toISOString().slice(0, 10);
    const payload = {
      schema: 'fac10_portfolio_dossier_v1',
      exportedAt: new Date().toISOString(),
      disclaimer:
        'Educational portfolio snapshot; all workshop/capstone datasets are hypothetical/educational.',
      activeCareerRoleId: activeRole.id,
      snapshot: {
        completedModules: snapshot.completedActiveModulesCount,
        totalModules: snapshot.activeModulesCount,
        roleReadinessPct: snapshot.roleReadinessPct,
        completedWorkshopIds: snapshot.completedWorkshopIds,
        reviewedSourceIds: snapshot.reviewedSourceIds,
      },
      portfolio,
    };
    triggerDownload(
      `fac10_portfolio_${activeRole.id}_${today}.json`,
      'application/json;charset=utf-8;',
      JSON.stringify(payload, null, 2)
    );
    setExportNotice(
      t(
        'فایل JSON پشتیبان پورتفولیو ذخیره و دانلود شد.',
        'Portfolio JSON archive downloaded cleanly.'
      )
    );
  };

  return (
    <div className="space-y-7">
      {/* Studio Banner + Export Actions */}
      <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/70 dark:bg-[#0B1722] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF]">
            <FolderKanban className="w-4 h-4 shrink-0" />
            <span>
              {t(
                'فاز ۱۴ · استودیو پروژه‌های جامع (Capstone) و پورتفولیو مصاحبه شغلی',
                'Phase 14 · Integrated Capstone Projects & Career Portfolio Studio'
              )}
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-[#173B59] dark:text-white">
            {t(
              'تلفیق کارگاه‌های ۱ تا ۱۰ در ۳ پروژه جامع و تدوین پرونده مستند برای ۱۰ شغل',
              'Synthesize Workshops 1–10 Across 3 Capstones & Author Role Deliverables'
            )}
          </h3>
          <p className="text-xs sm:text-sm text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
            {t(
              'تمامی سناریوها و مقادیر عددی در پروژه‌های جامع دارای برچسب «فرضی/آموزشی» هستند. این بخش خروجی کارگاه‌ها را با چک‌لیست QA به پرونده پورتفولیو قابل دانلود متصل می‌کند.',
              'All capstone figures carry explicit hypothetical/educational labels. Track multi-stage deliverables, audit QA gates, document role artifacts, and export your verified portfolio dossier.'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
 type="button"
 onClick={handleExportMarkdownDossier}
 className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#173B59] hover:bg-[#1F4E75] dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] text-white dark:text-white text-xs sm:text-sm font-bold cursor-pointer transition-colors whitespace-nowrap"
 >
            <Download className="w-4 h-4 shrink-0" />
            <span>{t('خروجی پرونده (.md)', 'Export Dossier (.md)')}</span>
          </button>
          <button
 type="button"
 onClick={handleExportJsonBackup}
 className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-[#647783]/30 dark:border-[#243B4E] bg-white dark:bg-[#122333] hover:border-[#007AFF]/65 text-[#173B59] dark:text-white text-xs sm:text-sm font-semibold cursor-pointer transition-colors whitespace-nowrap"
 >
            <FileCode2 className="w-4 h-4 shrink-0" />
            <span>{t('پشتیبان JSON', 'JSON Backup')}</span>
          </button>
        </div>
      </div>

      {exportNotice && (
        <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{exportNotice}</span>
          </div>
          <button
 type="button"
 onClick={() => setExportNotice(null)}
 className="text-xs underline cursor-pointer shrink-0"
 >
            {t('بستن', 'Dismiss')}
          </button>
        </div>
      )}

      {/* Real Portfolio Telemetry-Free KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-1">
          <div className="text-xs text-[#647783] dark:text-[#94A8B6]">
            {t('مراحل تکمیل‌شده پروژه‌های جامع', 'Capstone Stages Done')}
          </div>
          <div className="text-xl font-bold font-mono-tabular text-[#173B59] dark:text-white">
            {portfolio.completedCapstoneStepIds.length}{' '}
            <span className="text-xs font-normal text-[#647783] dark:text-[#94A8B6]">
              / {snapshot.totalCapstoneStepCount}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-1">
          <div className="text-xs text-[#647783] dark:text-[#94A8B6]">
            {t('کارگاه‌های ۱۰گانه تمرین‌شده', 'Workshops Practiced')}
          </div>
          <div className="text-xl font-bold font-mono-tabular text-[#173B59] dark:text-white">
            {snapshot.completedWorkshopIds.length}{' '}
            <span className="text-xs font-normal text-[#647783] dark:text-[#94A8B6]">
              / {FAC10_WORKSHOPS.length}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-1">
          <div className="text-xs text-[#647783] dark:text-[#94A8B6]">
            {t('نمونه‌کار شغلی آماده مصاحبه', 'Role Artifacts Ready')}
          </div>
          <div className="text-xl font-bold font-mono-tabular text-[#0066D6] dark:text-[#64B5FF]">
            {snapshot.readyRoleArtifactCount}{' '}
            <span className="text-xs font-normal text-[#647783] dark:text-[#94A8B6]">
              / {FAC10_CAREER_ROLES.length}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-1">
          <div className="text-xs text-[#647783] dark:text-[#94A8B6]">
            {t('معیارهای ممیزی کیفیت پورتفولیو', 'QA Review Gates Verified')}
          </div>
          <div className="text-xl font-bold font-mono-tabular text-[#173B59] dark:text-white">
            {portfolio.checkedQaIds.length}{' '}
            <span className="text-xs font-normal text-[#647783] dark:text-[#94A8B6]">
              / {FAC10_PORTFOLIO_QA_CRITERIA.length}
            </span>
          </div>
        </div>
      </div>

      {/* SECTION A: 3 Integrated Capstone Projects */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-base font-bold text-[#173B59] dark:text-white flex items-center gap-2">
            <Wrench className="w-4 h-4 text-[#007AFF]" />
            <span>
              {t(
                'بخش ۱ · پروژه‌های جامع ۳گانه (تلفیق چندکارگاهی با برچسب آموزشی/فرضی)',
                'Part 1 · 3 Integrated Multi-Workshop Capstone Projects'
              )}
            </span>
          </h4>
        </div>

        {/* Capstone Switcher */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {FAC10_PORTFOLIO_CAPSTONES.map((cap) => {
            const selected = cap.id === selectedCapstone.id;
            const doneCount = cap.steps.filter((s) =>
              portfolio.completedCapstoneStepIds.includes(s.id)
            ).length;
            return (
              <button
 key={cap.id}
 type="button"
 onClick={() => setSelectedCapstoneId(cap.id)}
 className={`text-start rounded-xl border p-4 transition-colors cursor-pointer space-y-1.5 ${
 selected
 ? 'border-[#173B59] dark:border-[#64B5FF] bg-[#173B59] text-white'
 : 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/50 dark:bg-[#0B1722] text-[#173B59] dark:text-white hover:border-[#007AFF]/65'
 }`}
 >
                <div
                  className={`flex items-center justify-between text-xs font-mono-tabular ${
                    selected ? 'text-[#64B5FF]' : 'text-[#647783] dark:text-[#94A8B6]'
                  }`}
                >
                  <span className="font-bold">{cap.code}</span>
                  <span>
                    {doneCount}/{cap.steps.length} {t('مرحله', 'stages')}
                  </span>
                </div>
                <div className="text-sm font-bold leading-snug">
                  {uiLang === 'fa' ? cap.titleFa : cap.titleEn}
                </div>
                <div
                  className={`text-xs ${
                    selected ? 'text-white/80' : 'text-[#4A6170] dark:text-[#94A8B6]'
                  }`}
                >
                  {uiLang === 'fa' ? cap.badgeFa : cap.badgeEn}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Capstone Workbench */}
        <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/40 dark:bg-[#0B1722] p-5 space-y-5">
          <div className="space-y-2 pb-4 border-b border-[#647783]/15 dark:border-[#243B4E]">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#0066D6] dark:text-[#64B5FF] font-semibold">
              <span>{uiLang === 'fa' ? selectedCapstone.badgeFa : selectedCapstone.badgeEn}</span>
              <span className="font-mono-tabular text-[#647783] dark:text-[#94A8B6]">
                {selectedCapstone.linkedWorkshopIds.length}{' '}
                {t('کارگاه متصل', 'linked workshops')}
              </span>
            </div>
            <h5 className="text-base sm:text-lg font-bold text-[#173B59] dark:text-white">
              {uiLang === 'fa' ? selectedCapstone.titleFa : selectedCapstone.titleEn}
            </h5>
            <p className="text-xs sm:text-sm text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
              {uiLang === 'fa' ? selectedCapstone.scenarioFa : selectedCapstone.scenarioEn}
            </p>

            {/* Governing Docs + Linked Workshop Launchers */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 text-xs">
              <div className="space-y-1">
                <div className="font-bold text-[#173B59] dark:text-[#D5DFE6]">
                  {t('اسناد و استانداردهای مبنا:', 'Governing References:')}
                </div>
                <div className="text-[#4A6170] dark:text-[#94A8B6] leading-relaxed">
                  {(uiLang === 'fa'
                    ? selectedCapstone.governingDocsFa
                    : selectedCapstone.governingDocsEn
                  ).join(' · ')}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="font-bold text-[#173B59] dark:text-[#D5DFE6]">
                  {t('اجرای مستقیم کارگاه‌های متصل:', 'Launch Linked Workshops:')}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedCapstone.linkedWorkshopIds.map((wsId) => {
                    const ws = FAC10_WORKSHOPS.find((w) => w.id === wsId);
                    if (!ws) return null;
                    const wsDone = snapshot.completedWorkshopIds.includes(ws.id);
                    return (
                      <button
 key={ws.id}
 type="button"
 onClick={() => onOpenWorkshop(ws.id)}
 className={`px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
 wsDone
 ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
 : 'border-[#173B59]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-[#173B59] dark:text-[#64B5FF] hover:border-[#007AFF]/65'
 }`}
 >
                        {t(`کارگاه ${ws.num}`, `WS ${ws.num}`)}
                        {wsDone ? ' ✓' : ''}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* 5 Execution Stages */}
          <div className="space-y-3">
            {selectedCapstone.steps.map((step) => {
              const checked = portfolio.completedCapstoneStepIds.includes(step.id);
              const lessonAvailable = Boolean(lessonsMap[step.lessonId]);
              return (
                <div
                  key={step.id}
                  className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#647783] dark:text-[#94A8B6]">
                      <span className="font-mono-tabular font-bold text-[#173B59] dark:text-[#64B5FF]">
                        {t(`گام ${step.stageNum}`, `Stage ${step.stageNum}`)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{step.moduleCode}</span>
                      <span aria-hidden="true">·</span>
                      <span>{uiLang === 'fa' ? step.toolsPairFa : step.toolsPairEn}</span>
                    </div>

                    <div className="text-sm font-bold text-[#173B59] dark:text-white">
                      {uiLang === 'fa' ? step.titleFa : step.titleEn}
                    </div>

                    <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                      <span className="font-semibold text-[#173B59] dark:text-[#D5DFE6]">
                        {t('خروجی پورتفولیو:', 'Deliverable:')}{' '}
                      </span>
                      {uiLang === 'fa' ? step.deliverableFa : step.deliverableEn}
                    </p>

                    <p className="text-xs text-[#0066D6] dark:text-[#64B5FF] leading-relaxed">
                      <span className="font-semibold">
                        {t('کنترل ممیزی QA:', 'QA Gate:')}{' '}
                      </span>
                      {uiLang === 'fa' ? step.qaCheckFa : step.qaCheckEn}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
 type="button"
 onClick={() => toggleFac10CapstoneStep(step.id)}
 className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
 checked
 ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
 : 'border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-white hover:border-[#007AFF]/65'
 }`}
 >
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {checked
                          ? t('تکمیل مرحله ثبت شد', 'Stage Signed Off')
                          : t('ثبت تکمیل مرحله', 'Sign Off Stage')}
                      </span>
                    </button>

                    <button
 type="button"
 onClick={() => onOpenWorkshop(step.workshopId)}
 className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#173B59] hover:bg-[#1F4E75] dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] text-white dark:text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
 >
                      <span>{t('اجرای کارگاه', 'Open Workshop')}</span>
                      <DirArrow className="w-3.5 h-3.5 shrink-0" />
                    </button>

                    {lessonAvailable && (
                      <button
 type="button"
 onClick={() => onOpenLesson(step.lessonId)}
 className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] text-xs font-semibold text-[#173B59] dark:text-[#7DB4DD] hover:border-[#007AFF]/65 cursor-pointer whitespace-nowrap"
 >
                        <BookOpen className="w-3.5 h-3.5 shrink-0" />
                        <span>{t('درسنامه', 'Lesson')}</span>
                      </button>
                    )}

                    {step.calculatorMode && (
                      <button
 type="button"
 onClick={() => onOpenCalculatorMode(step.calculatorMode)}
 className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] text-xs font-semibold text-[#4A6170] dark:text-[#B9C8D3] hover:border-[#007AFF]/65 cursor-pointer whitespace-nowrap"
 >
                        <Calculator className="w-3.5 h-3.5 shrink-0" />
                        <span>{t('آزمایشگاه ساخت', 'Construction Lab')}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* SECTION B: 10-Role Portfolio Artifact Builder + QA Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2 border-t border-[#647783]/15 dark:border-[#243B4E]">
        {/* Left/Main: Role Deliverable Evidence Builder */}
        <div className="lg:col-span-7 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/40 dark:bg-[#0B1722] p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#647783]/15 dark:border-[#243B4E]">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF]">
                <Briefcase className="w-4 h-4 shrink-0" />
                <span>
                  {t(
                    'بخش ۲ · تدوین نمونه‌کار قابل ارائه برای ۱۰ نقش شغلی',
                    'Part 2 · Role-Specific Portfolio Artifact Builder'
                  )}
                </span>
              </div>
              <h4 className="text-base sm:text-lg font-bold text-[#173B59] dark:text-white">
                {uiLang === 'fa' ? activeRole.titleFa : activeRole.titleEn}
              </h4>
            </div>

            <select
              aria-label={t('انتخاب نقش شغلی برای پورتفولیو', 'Select role for portfolio artifact')}
              value={activeRole.id}
              onChange={(e) => saveFac10ActiveRoleId(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-xs font-semibold text-[#173B59] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#007AFF] cursor-pointer"
            >
              {FAC10_CAREER_ROLES.map((r, idx) => {
                const art = portfolio.roleArtifacts[r.id];
                const ready = Boolean(art?.readyForReview && art.summaryNote.trim().length > 0);
                return (
                  <option key={r.id} value={r.id}>
                    {String(idx + 1).padStart(2, '0')} ·{' '}
                    {uiLang === 'fa' ? r.titleFa : r.titleEn}
                    {ready ? ' ✓' : ''}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg border border-[#647783]/15 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3 space-y-1">
              <div className="font-bold text-[#173B59] dark:text-white">
                {t('نمونه‌کار استاندارد هدف مصاحبه:', 'Target Interview Deliverable:')}
              </div>
              <p className="text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                {uiLang === 'fa' ? activeRole.portfolioArtifactFa : activeRole.portfolioArtifactEn}
              </p>
            </div>
            <div className="rounded-lg border border-[#647783]/15 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3 space-y-1">
              <div className="font-bold text-[#173B59] dark:text-white">
                {t('نرم‌افزار پیشنهادی (تجاری + آزاد):', 'Recommended Stack (Paid + FOSS):')}
              </div>
              <p className="text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                {uiLang === 'fa'
                  ? activeRole.softwarePaidAndFreeFa
                  : activeRole.softwarePaidAndFreeEn}
              </p>
              <div className="text-[11px] font-mono-tabular text-[#0066D6] dark:text-[#64B5FF] pt-0.5">
                {t('دروس نقش:', 'Role Courses:')} {roleCourseStats.done}/{roleCourseStats.total} (
                {snapshot.roleReadinessPct}%)
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="space-y-1">
              <label
                htmlFor="fac10-role-tools-input"
                className="block text-xs font-bold text-[#173B59] dark:text-white"
              >
                {t(
                  'نرم‌افزارها و ابزارهای استفاده‌شده در فایل پورتفولیوی شما',
                  'Toolchain Used to Build Your Deliverable (Paid or Free/FOSS)'
                )}
              </label>
              <input
                id="fac10-role-tools-input"
                type="text"
                value={draftSoftware}
                onChange={(e) => {
                  setDraftSoftware(e.target.value);
                  setSavedRoleNotice(false);
                }}
                placeholder={t(
                  'مثال: LibreOffice Calc + Bonsai IFC + آزمایشگاه محاسباتی ساخت',
                  'e.g. LibreOffice Calc + Bonsai IFC + Construction Lab'
                )}
                className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-xs sm:text-sm text-[#173B59] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#007AFF]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="fac10-role-summary-textarea"
                className="block text-xs font-bold text-[#173B59] dark:text-white"
              >
                {t(
                  'خلاصه فنی خروجی، مفروضات نسخه ۱۴۰۴ و نکات دفاع در مصاحبه',
                  'Deliverable Summary, Version-Locked Assumptions (1404) & Interview Talking Points'
                )}
              </label>
              <textarea
                id="fac10-role-summary-textarea"
                rows={4}
                value={draftSummary}
                onChange={(e) => {
                  setDraftSummary(e.target.value);
                  setSavedRoleNotice(false);
                }}
                placeholder={t(
                  'ثبت کنید کدام فایل‌ها یا کاربرگ‌ها را ساخته‌اید (مثلاً: تفکیک بتن خالص از پرت سفارش، استناد ردیف ابنیه ۱۴۰۴، نرخ تعدیل فرضی آموزشی و کنترل مغایرت 5D)...',
                  'Document your deliverable scope, base year 1404 references, hypothetical data boundaries, and key reconciliation metrics...'
                )}
                className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-xs sm:text-sm text-[#173B59] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#007AFF]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
 type="button"
 onClick={() => handleSaveRoleDraft()}
 className="px-4 py-2 rounded-lg bg-[#173B59] hover:bg-[#1F4E75] text-white text-xs font-semibold cursor-pointer"
 >
                  {t('ذخیره یادداشت در مرورگر', 'Save Artifact Notes')}
                </button>
                <button
 type="button"
 onClick={() => handleSaveRoleDraft(!activeRoleArtifact.readyForReview)}
 className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
 activeRoleArtifact.readyForReview
 ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
 : 'border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-[#173B59] dark:text-white hover:border-[#007AFF]/65'
 }`}
 >
                  <ClipboardCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {activeRoleArtifact.readyForReview
                      ? t('علامت‌گذاری‌شده: آماده ارائه در مصاحبه', 'Marked: Ready for Interview')
                      : t('علامت‌گذاری آماده مصاحبه', 'Mark Ready for Interview')}
                  </span>
                </button>
              </div>

              {savedRoleNotice && (
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  {t('ذخیره شد', 'Saved')}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right: 5 Auditable QA Gates */}
        <div className="lg:col-span-5 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-5 space-y-3">
          <div className="space-y-1 pb-2 border-b border-[#647783]/15 dark:border-[#243B4E]">
            <div className="flex items-center gap-2 text-sm font-bold text-[#173B59] dark:text-white">
              <ShieldCheck className="w-4 h-4 text-[#007AFF] shrink-0" />
              <span>
                {t(
                  'چک‌لیست ۵گانه راستی‌آزمایی و ممیزی پورتفولیو',
                  '5-Point Portfolio QA Audit Checklist'
                )}
              </span>
            </div>
            <p className="text-xs text-[#647783] dark:text-[#94A8B6]">
              {t(
                'پیش از ارسال یا ارائه پرونده در مصاحبه، کنترل کنید هر ۵ معیار زیر رعایت شده است.',
                'Verify all 5 technical integrity gates before exporting or presenting deliverables.'
              )}
            </p>
          </div>

          <div className="space-y-2.5">
            {FAC10_PORTFOLIO_QA_CRITERIA.map((qa) => {
              const checked = portfolio.checkedQaIds.includes(qa.id);
              return (
                <button
 key={qa.id}
 type="button"
 onClick={() => toggleFac10PortfolioQa(qa.id)}
 className={`w-full text-start rounded-xl border p-3 transition-colors cursor-pointer space-y-1 ${
 checked
 ? 'border-emerald-500/40 bg-emerald-500/10'
 : 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#122333] hover:border-[#007AFF]/65'
 }`}
 >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono-tabular font-bold text-[#0066D6] dark:text-[#64B5FF]">
                      {qa.code}
                    </span>
                    <span
                      className={`font-semibold ${
                        checked
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : 'text-[#647783] dark:text-[#94A8B6]'
                      }`}
                    >
                      {checked ? t('تأییدشده', 'Verified') : t('تأیید کنترل', 'Check')}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-[#173B59] dark:text-white">
                    {uiLang === 'fa' ? qa.titleFa : qa.titleEn}
                  </div>
                  <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                    {uiLang === 'fa' ? qa.detailFa : qa.detailEn}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
