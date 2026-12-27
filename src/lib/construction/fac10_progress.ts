/**
 * Client-side Progress, Active Career Role & Document Review Persistence for Faculty 10 (fac10).
 * Reuses `study_progress.ts` unified lesson tracking + `safe_storage.ts` hardened storage.
 * Zero telemetry, zero fabricated progress numbers.
 */

import {
  FAC10_CAREER_ROLES,
  FAC10_COMPETENCIES,
  FAC10_MODULES,
  FAC10_TRACKS,
  FAC10_VERIFIED_SOURCES,
  type Fac10CompetencyId,
  type Fac10TrackId,
} from '../../data/faculties/fac10/fac10_core_curriculum';
import {
  FAC10_PORTFOLIO_CAPSTONES,
  FAC10_PORTFOLIO_QA_CRITERIA,
} from '../../data/faculties/fac10/fac10_portfolio_projects';
import {
  getSafe,
  loadValidatedStringArray,
  loadValidatedEnum,
  saveValidatedJson,
  setSafe,
} from '../../platform/storage/safe_storage';
import {
  readCompletedLessonIds,
  readLastStudiedLesson,
  readLessonBookmarks,
} from '../learning/study_progress';

export const FAC10_STORAGE_KEYS = {
  activeRoleId: 'daneshkade_fac10_active_role_v1',
  reviewedSources: 'daneshkade_fac10_reviewed_sources_v1',
  completedWorkshops: 'daneshkade_fac10_completed_workshops_v1',
  portfolioState: 'daneshkade_fac10_portfolio_v1',
  assistantHistory: 'daneshkade_fac10_assistant_v1',
  softwareProficiency: 'daneshkade_fac10_software_proficiency_v1',
} as const;

export const FAC10_PROGRESS_EVENT = 'daneshkade-fac10-updated';

export type SoftwareProficiencyLevel = 0 | 1 | 2 | 3; // 0: Not started, 1: Familiar, 2: Working, 3: Production-ready

export interface Fac10SoftwareToolMeta {
  id: string;
  nameFa: string;
  nameEn: string;
  categoryFa: string;
  categoryEn: string;
  freeAltFa: string;
  freeAltEn: string;
  linkedRoleIds: string[];
}

export const FAC10_SOFTWARE_TOOLS: Fac10SoftwareToolMeta[] = [
  {
    id: 'sw_spreadsheets',
    nameFa: 'اکسل مهندسی (Excel / VBA / جداول ریزمتره و تعدیل)',
    nameEn: 'Engineering Spreadsheets (Excel / QTO & Escalation Templates)',
    categoryFa: 'متره، برآورد و صورت‌وضعیت',
    categoryEn: 'QTO, Estimating & Billing',
    freeAltFa: 'LibreOffice Calc (رایگان و متن‌باز)',
    freeAltEn: 'LibreOffice Calc (Free & Open-Source)',
    linkedRoleIds: ['role_tech_office', 'role_qto_estimator', 'role_unit_rate', 'role_billing_esc', 'role_cost_control'],
  },
  {
    id: 'sw_cad',
    nameFa: 'اتوکد ۲بعدی و نقشه‌خوانی اجرایی (AutoCAD)',
    nameEn: '2D CAD & Shop Drawing Review (AutoCAD)',
    categoryFa: 'نقشه‌خوانی و دفتر فنی',
    categoryEn: 'Drawings & Technical Office',
    freeAltFa: 'LibreCAD / QCAD / FreeCAD (رایگان)',
    freeAltEn: 'LibreCAD / QCAD / FreeCAD (Free)',
    linkedRoleIds: ['role_tech_office', 'role_qto_estimator', 'role_site_super', 'role_bim_4d5d'],
  },
  {
    id: 'sw_scheduling',
    nameFa: 'برنامه‌ریزی و کنترل پروژه (Primavera P6 / MS Project)',
    nameEn: 'CPM Scheduling & Baseline Control (Primavera P6 / MS Project)',
    categoryFa: 'برنامه‌ریزی، EVM و تأخیرات',
    categoryEn: 'Scheduling, EVM & Delay Analysis',
    freeAltFa: 'ProjectLibre / GanttProject (رایگان)',
    freeAltEn: 'ProjectLibre / GanttProject (Free)',
    linkedRoleIds: ['role_planner_control', 'role_contracts_claims', 'role_pm', 'role_bim_4d5d'],
  },
  {
    id: 'sw_iran_boq',
    nameFa: 'نرم‌افزارهای فهرست‌بها و تعدیل ایران (تدکار / تکسا / راهبرد)',
    nameEn: 'Iranian Price-List & Escalation Suites (Tadkar / Taksa / Rahbord)',
    categoryFa: 'فهرست‌بها، صورت‌وضعیت و تعدیل',
    categoryEn: 'Iranian BoQ, Billing & Escalation',
    freeAltFa: 'کاربرگ‌های اکسل/Calc استاندارد مبتنی بر ابلاغیه ۱۴۰۴ و ۱۰۱/۱۷۳۰۷۳',
    freeAltEn: 'Auditable Calc/Excel sheets locked to 1404 & 101/173073 circulars',
    linkedRoleIds: ['role_tech_office', 'role_qto_estimator', 'role_unit_rate', 'role_billing_esc'],
  },
  {
    id: 'sw_bim_authoring',
    nameFa: 'مدل‌سازی و استخراج مقادیر BIM (Revit / Navisworks 4D/5D)',
    nameEn: 'BIM Authoring, Clash & 4D/5D (Revit / Navisworks)',
    categoryFa: 'BIM و مدیریت اطلاعات',
    categoryEn: 'BIM & Information Management',
    freeAltFa: 'Blender + Bonsai (BlenderBIM) / IfcOpenShell (رایگان و OpenBIM)',
    freeAltEn: 'Blender + Bonsai (BlenderBIM) / IfcOpenShell (Free OpenBIM)',
    linkedRoleIds: ['role_bim_4d5d', 'role_qto_estimator', 'role_tech_office', 'role_pm'],
  },
  {
    id: 'sw_bi_dashboard',
    nameFa: 'گزارش‌دهی مدیریتی و کنترل هزینه (Power BI / داشبورد EVM)',
    nameEn: 'Cost Dashboards & Executive Reporting (Power BI / EVM Analytics)',
    categoryFa: 'کنترل هزینه و مدیریت پروژه',
    categoryEn: 'Cost Control & Executive Reporting',
    freeAltFa: 'Looker Studio / Metabase / Python + Calc (رایگان)',
    freeAltEn: 'Looker Studio / Metabase / Python + Calc (Free)',
    linkedRoleIds: ['role_cost_control', 'role_planner_control', 'role_pm', 'role_contracts_claims'],
  },
];

const SOFTWARE_TOOL_IDS = new Set(FAC10_SOFTWARE_TOOLS.map((s) => s.id));

const ROLE_IDS = FAC10_CAREER_ROLES.map((r) => r.id);
const VALID_CAPSTONE_STEP_IDS = new Set(
  FAC10_PORTFOLIO_CAPSTONES.flatMap((c) => c.steps.map((s) => s.id))
);
const VALID_QA_IDS = new Set(FAC10_PORTFOLIO_QA_CRITERIA.map((q) => q.id));

export interface Fac10RolePortfolioArtifact {
  summaryNote: string;
  softwareUsed: string;
  verifiedDate: string;
  readyForReview: boolean;
}

export interface Fac10PortfolioState {
  completedCapstoneStepIds: string[];
  checkedQaIds: string[];
  roleArtifacts: Record<string, Fac10RolePortfolioArtifact>;
}

function emptyPortfolioState(): Fac10PortfolioState {
  return {
    completedCapstoneStepIds: [],
    checkedQaIds: [],
    roleArtifacts: {},
  };
}

export function readFac10PortfolioState(): Fac10PortfolioState {
  const raw = getSafe(FAC10_STORAGE_KEYS.portfolioState);
  if (!raw) return emptyPortfolioState();
  try {
    const parsed = JSON.parse(raw) as Partial<Fac10PortfolioState>;
    if (!parsed || typeof parsed !== 'object') return emptyPortfolioState();

    const completedCapstoneStepIds = Array.isArray(parsed.completedCapstoneStepIds)
      ? Array.from(
          new Set(
            parsed.completedCapstoneStepIds.filter(
              (id): id is string => typeof id === 'string' && VALID_CAPSTONE_STEP_IDS.has(id)
            )
          )
        )
      : [];

    const checkedQaIds = Array.isArray(parsed.checkedQaIds)
      ? Array.from(
          new Set(
            parsed.checkedQaIds.filter(
              (id): id is string => typeof id === 'string' && VALID_QA_IDS.has(id)
            )
          )
        )
      : [];

    const roleArtifacts: Record<string, Fac10RolePortfolioArtifact> = {};
    if (parsed.roleArtifacts && typeof parsed.roleArtifacts === 'object') {
      for (const roleId of ROLE_IDS) {
        const entry = (parsed.roleArtifacts as Record<string, unknown>)[roleId];
        if (entry && typeof entry === 'object') {
          const e = entry as Record<string, unknown>;
          roleArtifacts[roleId] = {
            summaryNote: typeof e.summaryNote === 'string' ? e.summaryNote.slice(0, 2000) : '',
            softwareUsed: typeof e.softwareUsed === 'string' ? e.softwareUsed.slice(0, 300) : '',
            verifiedDate: typeof e.verifiedDate === 'string' ? e.verifiedDate.slice(0, 32) : '',
            readyForReview: Boolean(e.readyForReview),
          };
        }
      }
    }

    return { completedCapstoneStepIds, checkedQaIds, roleArtifacts };
  } catch {
    return emptyPortfolioState();
  }
}

function persistFac10PortfolioState(next: Fac10PortfolioState): void {
  saveValidatedJson(FAC10_STORAGE_KEYS.portfolioState, next);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(FAC10_PROGRESS_EVENT));
  }
}

export function toggleFac10CapstoneStep(stepId: string): Fac10PortfolioState {
  const current = readFac10PortfolioState();
  if (!VALID_CAPSTONE_STEP_IDS.has(stepId)) return current;
  const exists = current.completedCapstoneStepIds.includes(stepId);
  const next: Fac10PortfolioState = {
    ...current,
    completedCapstoneStepIds: exists
      ? current.completedCapstoneStepIds.filter((id) => id !== stepId)
      : [...current.completedCapstoneStepIds, stepId],
  };
  persistFac10PortfolioState(next);
  return next;
}

export function toggleFac10PortfolioQa(qaId: string): Fac10PortfolioState {
  const current = readFac10PortfolioState();
  if (!VALID_QA_IDS.has(qaId)) return current;
  const exists = current.checkedQaIds.includes(qaId);
  const next: Fac10PortfolioState = {
    ...current,
    checkedQaIds: exists
      ? current.checkedQaIds.filter((id) => id !== qaId)
      : [...current.checkedQaIds, qaId],
  };
  persistFac10PortfolioState(next);
  return next;
}

export function saveFac10RoleArtifact(
  roleId: string,
  patch: Partial<Fac10RolePortfolioArtifact>
): Fac10PortfolioState {
  const current = readFac10PortfolioState();
  if (!ROLE_IDS.includes(roleId)) return current;
  const prev = current.roleArtifacts[roleId] || {
    summaryNote: '',
    softwareUsed: '',
    verifiedDate: '',
    readyForReview: false,
  };
  const updated: Fac10RolePortfolioArtifact = {
    summaryNote:
      typeof patch.summaryNote === 'string' ? patch.summaryNote.slice(0, 2000) : prev.summaryNote,
    softwareUsed:
      typeof patch.softwareUsed === 'string' ? patch.softwareUsed.slice(0, 300) : prev.softwareUsed,
    verifiedDate:
      typeof patch.verifiedDate === 'string'
        ? patch.verifiedDate.slice(0, 32)
        : prev.verifiedDate || new Date().toISOString().slice(0, 10),
    readyForReview:
      typeof patch.readyForReview === 'boolean' ? patch.readyForReview : prev.readyForReview,
  };
  const next: Fac10PortfolioState = {
    ...current,
    roleArtifacts: {
      ...current.roleArtifacts,
      [roleId]: updated,
    },
  };
  persistFac10PortfolioState(next);
  return next;
}

export interface Fac10AssistantSavedItem {
  id: string;
  query: string;
  headlineFa: string;
  headlineEn: string;
  savedAt: string;
  pinned: boolean;
}

export function readFac10AssistantHistory(): Fac10AssistantSavedItem[] {
  const raw = getSafe(FAC10_STORAGE_KEYS.assistantHistory);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const out: Fac10AssistantSavedItem[] = [];
    for (const item of parsed) {
      if (item && typeof item === 'object') {
        const o = item as Record<string, unknown>;
        if (typeof o.id === 'string' && typeof o.query === 'string') {
          out.push({
            id: o.id.slice(0, 64),
            query: o.query.slice(0, 300),
            headlineFa: typeof o.headlineFa === 'string' ? o.headlineFa.slice(0, 300) : o.query,
            headlineEn: typeof o.headlineEn === 'string' ? o.headlineEn.slice(0, 300) : o.query,
            savedAt: typeof o.savedAt === 'string' ? o.savedAt.slice(0, 32) : '',
            pinned: Boolean(o.pinned),
          });
        }
      }
      if (out.length >= 25) break;
    }
    return out;
  } catch {
    return [];
  }
}

function persistFac10AssistantHistory(items: Fac10AssistantSavedItem[]): void {
  saveValidatedJson(FAC10_STORAGE_KEYS.assistantHistory, items.slice(0, 25));
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(FAC10_PROGRESS_EVENT));
  }
}

export function saveFac10AssistantEntry(
  entry: Omit<Fac10AssistantSavedItem, 'id' | 'savedAt' | 'pinned'>
): Fac10AssistantSavedItem[] {
  const current = readFac10AssistantHistory();
  const normalizedQ = entry.query.trim().toLowerCase();
  const existing = current.find((item) => item.query.trim().toLowerCase() === normalizedQ);
  const updated: Fac10AssistantSavedItem = {
    id: existing?.id || `qa_${Date.now()}`,
    query: entry.query.trim().slice(0, 300),
    headlineFa: entry.headlineFa.slice(0, 300),
    headlineEn: entry.headlineEn.slice(0, 300),
    savedAt: new Date().toISOString().slice(0, 10),
    pinned: existing?.pinned ?? false,
  };
  const rest = current.filter((item) => item.id !== updated.id);
  const next = [updated, ...rest].slice(0, 25);
  persistFac10AssistantHistory(next);
  return next;
}

export function toggleFac10AssistantPin(id: string): Fac10AssistantSavedItem[] {
  const next = readFac10AssistantHistory().map((item) =>
    item.id === id ? { ...item, pinned: !item.pinned } : item
  );
  next.sort((a, b) => Number(b.pinned) - Number(a.pinned));
  persistFac10AssistantHistory(next);
  return next;
}

export function deleteFac10AssistantEntry(id: string): Fac10AssistantSavedItem[] {
  const next = readFac10AssistantHistory().filter((item) => item.id !== id);
  persistFac10AssistantHistory(next);
  return next;
}

export function clearFac10AssistantHistory(): Fac10AssistantSavedItem[] {
  const pinnedOnly = readFac10AssistantHistory().filter((item) => item.pinned);
  persistFac10AssistantHistory(pinnedOnly);
  return pinnedOnly;
}

export function readFac10ActiveRoleId(): string {
  return loadValidatedEnum(FAC10_STORAGE_KEYS.activeRoleId, ROLE_IDS, ROLE_IDS[0]);
}

export function saveFac10ActiveRoleId(roleId: string): void {
  if (!ROLE_IDS.includes(roleId)) return;
  setSafe(FAC10_STORAGE_KEYS.activeRoleId, roleId);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(FAC10_PROGRESS_EVENT));
  }
}

export function readFac10ReviewedSourceIds(): string[] {
  return loadValidatedStringArray(FAC10_STORAGE_KEYS.reviewedSources, 120);
}

export function toggleFac10ReviewedSource(sourceId: string): string[] {
  const current = readFac10ReviewedSourceIds();
  const next = current.includes(sourceId)
    ? current.filter((x) => x !== sourceId)
    : [...current, sourceId];
  saveValidatedJson(FAC10_STORAGE_KEYS.reviewedSources, next);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(FAC10_PROGRESS_EVENT));
  }
  return next;
}

export function readFac10CompletedWorkshopIds(): string[] {
  return loadValidatedStringArray(FAC10_STORAGE_KEYS.completedWorkshops, 40);
}

export function toggleFac10WorkshopDone(workshopId: string): string[] {
  const current = readFac10CompletedWorkshopIds();
  const next = current.includes(workshopId)
    ? current.filter((x) => x !== workshopId)
    : [...current, workshopId];
  saveValidatedJson(FAC10_STORAGE_KEYS.completedWorkshops, next);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(FAC10_PROGRESS_EVENT));
  }
  return next;
}

export function readFac10SoftwareProficiency(): Record<string, SoftwareProficiencyLevel> {
  const out: Record<string, SoftwareProficiencyLevel> = {};
  for (const tool of FAC10_SOFTWARE_TOOLS) {
    out[tool.id] = 0;
  }
  const raw = getSafe(FAC10_STORAGE_KEYS.softwareProficiency);
  if (!raw) return out;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return out;
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (SOFTWARE_TOOL_IDS.has(k) && (v === 0 || v === 1 || v === 2 || v === 3)) {
        out[k] = v;
      }
    }
    return out;
  } catch {
    return out;
  }
}

export function setFac10SoftwareProficiency(
  toolId: string,
  level: SoftwareProficiencyLevel
): Record<string, SoftwareProficiencyLevel> {
  const current = readFac10SoftwareProficiency();
  if (!SOFTWARE_TOOL_IDS.has(toolId)) return current;
  const clamped = (Math.max(0, Math.min(3, Math.round(level))) as SoftwareProficiencyLevel);
  const next = { ...current, [toolId]: clamped };
  saveValidatedJson(FAC10_STORAGE_KEYS.softwareProficiency, next);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(FAC10_PROGRESS_EVENT));
  }
  return next;
}

export interface RoleReadinessSummary {
  roleId: string;
  coursesDone: number;
  coursesTotal: number;
  coursesPct: number;
  softwareScorePct: number;
  portfolioReady: boolean;
  overallReadinessPct: number;
  nextMissingLessonId: string | null;
  nextMissingModuleCode: string | null;
}

export function computeAllRoleReadiness(
  completedLessonIds: string[],
  softwareProficiency: Record<string, SoftwareProficiencyLevel>,
  portfolio: Fac10PortfolioState
): RoleReadinessSummary[] {
  const completedSet = new Set(completedLessonIds);
  return FAC10_CAREER_ROLES.map((role) => {
    const roleModules = FAC10_MODULES.filter((m) => role.requiredModuleCodes.includes(m.code));
    const doneModules = roleModules.filter(
      (m) => Boolean(m.existingLessonId && completedSet.has(m.existingLessonId))
    );
    const missingModule = roleModules.find(
      (m) => Boolean(m.existingLessonId && !completedSet.has(m.existingLessonId))
    );
    const coursesTotal = roleModules.length;
    const coursesDone = doneModules.length;
    const coursesPct = coursesTotal > 0 ? Math.round((coursesDone / coursesTotal) * 100) : 0;

    const linkedTools = FAC10_SOFTWARE_TOOLS.filter((t) => t.linkedRoleIds.includes(role.id));
    const maxSw = linkedTools.length * 3;
    const sumSw = linkedTools.reduce((acc, t) => acc + (softwareProficiency[t.id] ?? 0), 0);
    const softwareScorePct = maxSw > 0 ? Math.round((sumSw / maxSw) * 100) : 0;

    const art = portfolio.roleArtifacts[role.id];
    const portfolioReady = Boolean(art && art.readyForReview && art.summaryNote.trim().length > 0);

    // Weighted readiness: 65% real completed courses + 20% software proficiency + 15% portfolio artifact
    const overallReadinessPct = Math.round(
      coursesPct * 0.65 + softwareScorePct * 0.2 + (portfolioReady ? 15 : 0)
    );

    return {
      roleId: role.id,
      coursesDone,
      coursesTotal,
      coursesPct,
      softwareScorePct,
      portfolioReady,
      overallReadinessPct,
      nextMissingLessonId: missingModule?.existingLessonId ?? null,
      nextMissingModuleCode: missingModule?.code ?? null,
    };
  });
}

export interface Fac10DashboardSnapshot {
  completedLessonIds: string[];
  bookmarkedIds: string[];
  reviewedSourceIds: string[];
  completedWorkshopIds: string[];
  activeRoleId: string;
  lastFac10LessonId: string | null;
  activeModulesCount: number;
  totalPlannedModulesCount: number;
  completedActiveModulesCount: number;
  trackProgress: Record<Fac10TrackId, { total: number; activeNow: number; done: number }>;
  competencyProgress: Record<Fac10CompetencyId, { total: number; done: number; pct: number }>;
  roleReadinessPct: number;
  allRoleReadiness: RoleReadinessSummary[];
  softwareProficiency: Record<string, SoftwareProficiencyLevel>;
  totalVerifiedSources: number;
  completedCapstoneStepCount: number;
  totalCapstoneStepCount: number;
  checkedQaCount: number;
  readyRoleArtifactCount: number;
}

export function computeFac10DashboardSnapshot(): Fac10DashboardSnapshot {
  const completedLessonIds = readCompletedLessonIds();
  const bookmarkedIds = readLessonBookmarks();
  const reviewedSourceIds = readFac10ReviewedSourceIds();
  const completedWorkshopIds = readFac10CompletedWorkshopIds();
  const activeRoleId = readFac10ActiveRoleId();
  const portfolio = readFac10PortfolioState();
  const softwareProficiency = readFac10SoftwareProficiency();
  const lastStudied = readLastStudiedLesson();
  const lastFac10LessonId =
    lastStudied && lastStudied.facultyId === 'fac10' ? lastStudied.lessonId : null;

  const completedSet = new Set(completedLessonIds);

  const isModuleDone = (m: (typeof FAC10_MODULES)[number]): boolean =>
    Boolean(m.existingLessonId && completedSet.has(m.existingLessonId));

  const activeModules = FAC10_MODULES.filter((m) => m.status === 'active_core');
  const completedActiveModules = activeModules.filter(isModuleDone);

  const trackProgress = {} as Record<Fac10TrackId, { total: number; activeNow: number; done: number }>;
  for (const tr of FAC10_TRACKS) {
    const mods = FAC10_MODULES.filter((m) => m.trackId === tr.id);
    trackProgress[tr.id] = {
      total: mods.length,
      activeNow: mods.filter((m) => m.status === 'active_core').length,
      done: mods.filter(isModuleDone).length,
    };
  }

  const competencyProgress = {} as Record<Fac10CompetencyId, { total: number; done: number; pct: number }>;
  for (const comp of FAC10_COMPETENCIES) {
    const mods = FAC10_MODULES.filter((m) => m.competencies.includes(comp.id));
    const done = mods.filter(isModuleDone).length;
    competencyProgress[comp.id] = {
      total: mods.length,
      done,
      pct: mods.length > 0 ? Math.round((done / mods.length) * 100) : 0,
    };
  }

  const allRoleReadiness = computeAllRoleReadiness(completedLessonIds, softwareProficiency, portfolio);
  const activeRoleSummary =
    allRoleReadiness.find((r) => r.roleId === activeRoleId) || allRoleReadiness[0];
  const roleReadinessPct = activeRoleSummary ? activeRoleSummary.coursesPct : 0;

  const totalCapstoneStepCount = FAC10_PORTFOLIO_CAPSTONES.reduce(
    (sum, cap) => sum + cap.steps.length,
    0
  );
  const readyRoleArtifactCount = Object.values(portfolio.roleArtifacts).filter(
    (art) => art.readyForReview && art.summaryNote.trim().length > 0
  ).length;

  return {
    completedLessonIds,
    bookmarkedIds,
    reviewedSourceIds,
    completedWorkshopIds,
    activeRoleId,
    lastFac10LessonId,
    activeModulesCount: activeModules.length,
    totalPlannedModulesCount: FAC10_MODULES.length,
    completedActiveModulesCount: completedActiveModules.length,
    trackProgress,
    competencyProgress,
    roleReadinessPct,
    allRoleReadiness,
    softwareProficiency,
    totalVerifiedSources: FAC10_VERIFIED_SOURCES.length,
    completedCapstoneStepCount: portfolio.completedCapstoneStepIds.length,
    totalCapstoneStepCount,
    checkedQaCount: portfolio.checkedQaIds.length,
    readyRoleArtifactCount,
  };
}
