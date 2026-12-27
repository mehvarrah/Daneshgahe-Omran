import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileJson,
  HardDrive,
  History,
  RotateCcw,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import {
  apiCommitImport,
  apiListImportBatches,
  apiPreviewImport,
  apiRollbackImportBatch,
  type ImportBatchDto,
  type ImportCategorySelectionDto,
  type ImportCommitResponseDto,
  type ImportDiagnosticDto,
  type ImportPreviewResponseDto,
} from '../../platform/storage/account_api';
import {
  downloadLocalBackupJson,
  scanLocalGuestData,
} from '../../platform/storage/migration_scanner';
import { useAccountSession } from '../account/AccountSessionContext';

export interface MigrationWizardModalProps {
  isOpen: boolean;
  langMode: LangMode;
  initialTab?: 'local' | 'json' | 'history';
  onClose: () => void;
}

const DEFAULT_CATEGORIES: ImportCategorySelectionDto = {
  progress: true,
  bookmarks: true,
  notes: true,
  positions: true,
  exams: true,
  flashcards: true,
};

export const MigrationWizardModal: React.FC<MigrationWizardModalProps> = ({
  isOpen,
  langMode,
  initialTab = 'local',
  onClose,
}) => {
  const { user, refreshSummary } = useAccountSession();
  const isFa = langMode !== 'en';
  const locale = isFa ? 'fa-IR' : 'en-US';
  const fmtNum = (n: number) => n.toLocaleString(locale);

  const [tab, setTab] = useState<'local' | 'json' | 'history'>(initialTab);
  const [categories, setCategories] = useState<ImportCategorySelectionDto>(DEFAULT_CATEGORIES);

  // Tab 1: localStorage snapshot + server preview
  const [localPreview, setLocalPreview] = useState<ImportPreviewResponseDto | null>(null);
  const [localPreviewBusy, setLocalPreviewBusy] = useState(false);

  // Tab 2: JSON v1 raw input + server preview
  const [rawJsonInput, setRawJsonInput] = useState('');
  const [jsonPreview, setJsonPreview] = useState<ImportPreviewResponseDto | null>(null);
  const [jsonPreviewBusy, setJsonPreviewBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Tab 3: Import batches & rollback history
  const [batches, setBatches] = useState<ImportBatchDto[]>([]);
  const [batchesLoading, setBatchesLoading] = useState(false);
  const [rollingBackId, setRollingBackId] = useState<string | null>(null);

  // Shared commit/feedback state
  const [committing, setCommitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [commitResult, setCommitResult] = useState<ImportCommitResponseDto | null>(null);
  const [rollbackNotice, setRollbackNotice] = useState<string | null>(null);

  const localScan = useMemo(() => (isOpen ? scanLocalGuestData() : null), [isOpen]);

  const loadBatches = useCallback(async () => {
    setBatchesLoading(true);
    const res = await apiListImportBatches();
    setBatchesLoading(false);
    if (res.ok) {
      setBatches(res.data.items);
    }
  }, []);

  const loadLocalServerPreview = useCallback(async () => {
    if (!localScan) return;
    setLocalPreviewBusy(true);
    setErrorMsg(null);
    const res = await apiPreviewImport({
      sourceKind: 'guest_local_storage',
      payload: localScan.payload,
    });
    setLocalPreviewBusy(false);
    if (res.ok) {
      setLocalPreview(res.data);
    } else {
      setErrorMsg(res.message);
    }
  }, [localScan]);

  useEffect(() => {
    if (!isOpen) return;
    setTab(initialTab);
    setErrorMsg(null);
    setCommitResult(null);
    setRollbackNotice(null);
    setCategories(DEFAULT_CATEGORIES);
    void loadLocalServerPreview();
    void loadBatches();
  }, [isOpen, initialTab, loadLocalServerPreview, loadBatches]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleCategory = (key: keyof ImportCategorySelectionDto) => {
    setCategories((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handlePreviewJson = async (jsonText: string) => {
    setJsonPreviewBusy(true);
    setErrorMsg(null);
    setCommitResult(null);
    const res = await apiPreviewImport({
      sourceKind: 'json_backup_v1',
      rawJson: jsonText,
    });
    setJsonPreviewBusy(false);
    if (res.ok) {
      setJsonPreview(res.data);
    } else {
      setJsonPreview(null);
      setErrorMsg(res.message);
    }
  };

  const handleJsonFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      setRawJsonInput(text);
      void handlePreviewJson(text);
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const handleCommit = async (sourceKind: 'guest_local_storage' | 'json_backup_v1') => {
    setCommitting(true);
    setErrorMsg(null);
    setCommitResult(null);
    const res = await apiCommitImport(
      sourceKind === 'guest_local_storage'
        ? {
            sourceKind,
            payload: localScan?.payload,
            categories,
          }
        : {
            sourceKind,
            rawJson: rawJsonInput,
            categories,
          }
    );
    setCommitting(false);
    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }
    setCommitResult(res.data);
    await refreshSummary();
    await loadBatches();
    if (sourceKind === 'guest_local_storage') {
      await loadLocalServerPreview();
    } else {
      await handlePreviewJson(rawJsonInput);
    }
  };

  const handleRollback = async (batchId: string) => {
    setRollingBackId(batchId);
    setErrorMsg(null);
    setRollbackNotice(null);
    const res = await apiRollbackImportBatch(batchId);
    setRollingBackId(null);
    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }
    const rb = res.data.rollback;
    const totalReverted =
      rb.reverted.progress +
      rb.reverted.bookmarks +
      rb.reverted.notes +
      rb.reverted.positions +
      rb.reverted.exams +
      rb.reverted.flashcards;
    setRollbackNotice(
      isFa
        ? `بازگردانی ایمن انجام شد: ${fmtNum(totalReverted)} مورد منتقل‌شده برگشت داده شد و ${fmtNum(rb.preservedNewerEdits)} ویرایش جدیدتر شما حفظ شد.`
        : `Safe rollback complete: reverted ${fmtNum(totalReverted)} untouched imported item(s) and preserved ${fmtNum(rb.preservedNewerEdits)} newer edit(s).`
    );
    await refreshSummary();
    await loadBatches();
  };

  const activePreview = tab === 'local' ? localPreview : jsonPreview;
  const anyCategorySelected = Object.values(categories).some(Boolean);

  const renderDiagnostics = (diagnostics: ImportDiagnosticDto[]) => {
    if (diagnostics.length === 0) return null;
    const hasError = diagnostics.some((d) => d.severity === 'error');
    return (
      <div
        role={hasError ? 'alert' : 'status'}
        data-testid="migration-diagnostics-alert"
        className={`rounded-xl border p-3.5 text-sm space-y-1.5 ${
          hasError
            ? 'border-red-300 dark:border-red-800/80 bg-red-50 dark:bg-red-950/40 text-red-950 dark:text-red-100'
            : 'border-amber-300 dark:border-amber-800/80 bg-amber-50 dark:bg-amber-950/35 text-amber-950 dark:text-amber-100'
        }`}
      >
        <div className="font-bold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            {hasError
              ? isFa
                ? 'خطا در ساختار فایل پشتیبان (هیچ داده‌ای منتقل نشد)'
                : 'Backup payload error (no data imported)'
              : isFa
                ? `گزارش بررسی کلیدها (${fmtNum(diagnostics.length)} هشدار غیرمخرب)`
                : `Key diagnostics (${fmtNum(diagnostics.length)} non-fatal warning(s))`}
          </span>
        </div>
        <ul className="space-y-1 text-xs leading-relaxed">
          {diagnostics.slice(0, 8).map((d, idx) => (
            <li key={`${d.code}-${d.key}-${idx}`}>
              <span dir="ltr" className="font-mono font-semibold">
                {d.key}
              </span>
              <span aria-hidden="true"> · </span>
              <span>{isFa ? d.messageFa : d.messageEn}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  };

  const renderCategoryList = (preview: ImportPreviewResponseDto) => {
    const rows: Array<{
      key: keyof ImportCategorySelectionDto;
      labelFa: string;
      labelEn: string;
      count: number;
      detailFa: string;
      detailEn: string;
    }> = [
      {
        key: 'progress',
        labelFa: 'درس‌ها و ماژول‌های تکمیل‌شده',
        labelEn: 'Completed lessons & modules',
        count: preview.counts.completedLessons + preview.counts.completedModules,
        detailFa: `${fmtNum(preview.counts.completedLessons)} درس · ${fmtNum(preview.counts.completedModules)} ماژول`,
        detailEn: `${fmtNum(preview.counts.completedLessons)} lessons · ${fmtNum(preview.counts.completedModules)} modules`,
      },
      {
        key: 'bookmarks',
        labelFa: 'نشان‌شده‌ها (درس‌ها، ماژول‌ها، حالت مطالعه و کلیدهای قدیمی)',
        labelEn: 'Bookmarks (lessons, modules, reader anchors & legacy keys)',
        count: preview.counts.bookmarks,
        detailFa: 'حالت صریح بدون تکرار',
        detailEn: 'Idempotent explicit state',
      },
      {
        key: 'notes',
        labelFa: 'یادداشت‌های خصوصی (حفظ کامل UTF-8 فارسی)',
        labelEn: 'Private notes (exact Persian UTF-8 preserved)',
        count: preview.counts.notes,
        detailFa: 'در صورت تداخل متن، هر دو نسخه حفظ می‌شود',
        detailEn: 'Conflicting edits keep both copies',
      },
      {
        key: 'positions',
        labelFa: 'آخرین محل مطالعه و بخش‌های خوانش چوپرا',
        labelEn: 'Last study positions & Chopra reading parts',
        count: preview.counts.studyPositions,
        detailFa: 'بدون افزایش مصنوعی تعداد درس‌های تکمیل‌شده',
        detailEn: 'Never inflates explicit completed count',
      },
      {
        key: 'exams',
        labelFa: 'سوابق آزمون‌ها و تمرین‌های محلی',
        labelEn: 'Local exam history & solved practice',
        count: preview.counts.examAttempts,
        detailFa: 'برچسب‌گذاری جداگانه به‌عنوان ورودی محلی (بدون تکرار)',
        detailEn: 'Tagged separately as local_import (deduplicated)',
      },
      {
        key: 'flashcards',
        labelFa: 'وضعیت فلش‌کارت‌های مرور',
        labelEn: 'Flashcard review states',
        count: preview.counts.flashcards,
        detailFa: 'حفظ زمان‌بندی مرور بدون بازنویسی مرور جدیدتر',
        detailEn: 'Preserves newer server schedules',
      },
    ];

    return (
      <div className="divide-y divide-[#173B59]/10 dark:divide-white/10 border border-[#173B59]/12 dark:border-white/12 rounded-2xl overflow-hidden">
        {rows.map((row) => (
          <label
            key={row.key}
            className="flex items-center justify-between gap-3 px-4 py-3 cursor-pointer hover:bg-[#173B59]/4 dark:hover:bg-white/5 transition-colors"
          >
            <div className="flex items-start gap-3 min-w-0">
              <input
                type="checkbox"
                checked={categories[row.key]}
                onChange={() => toggleCategory(row.key)}
                className="mt-1 h-4 w-4 rounded border-[#173B59]/30 accent-[#0066D6]"
              />
              <div className="min-w-0">
                <div className="text-sm font-semibold">{isFa ? row.labelFa : row.labelEn}</div>
                <div className="text-xs text-[#4B6170] dark:text-[#9BB2C4]">
                  {isFa ? row.detailFa : row.detailEn}
                </div>
              </div>
            </div>
            <span className="text-base font-extrabold tabular-nums shrink-0">
              {fmtNum(row.count)}
            </span>
          </label>
        ))}
      </div>
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="migration-wizard-title"
      data-testid="migration-wizard-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0C2133]/65 backdrop-blur-xs overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[92vh] flex flex-col rounded-2xl border border-[#173B59]/15 dark:border-white/15 bg-white dark:bg-[#102233] text-[#0F273B] dark:text-[#EDF4FA] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-[#173B59]/10 dark:border-white/10 shrink-0">
          <div className="min-w-0 space-y-1">
            <h2 id="migration-wizard-title" className="text-lg font-extrabold">
              {isFa ? 'بررسی و انتقال انتخابی داده‌ها به حساب' : 'Review & Selective Data Migration'}
            </h2>
            <p className="text-xs text-[#4B6170] dark:text-[#9BB2C4]">
              {isFa ? 'حساب مقصد: ' : 'Target account: '}
              <span dir="ltr" data-testid="migration-target-email" className="font-mono font-bold text-current">
                {user?.email ?? ''}
              </span>
              <span aria-hidden="true"> · </span>
              <span>
                {isFa
                  ? 'داده‌های فعلی مرورگر هرگز خودکار حذف نمی‌شوند'
                  : 'Source localStorage is never auto-deleted'}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isFa ? 'بستن پنجره انتقال' : 'Close migration dialog'}
            className="min-h-[44px] min-w-[44px] rounded-xl grid place-items-center text-[#4B6170] hover:text-[#0F273B] dark:text-[#9BB2C4] dark:hover:text-white hover:bg-[#173B59]/8 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="px-5 pt-3 shrink-0">
          <div
            role="tablist"
            aria-label={isFa ? 'منبع انتقال داده‌ها' : 'Migration source'}
            className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F0F4F8] dark:bg-[#0B1722]"
          >
            <button
              type="button"
              role="tab"
              data-testid="migration-tab-local"
              aria-selected={tab === 'local'}
              onClick={() => {
                setTab('local');
                setErrorMsg(null);
              }}
              className={`min-h-[40px] px-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                tab === 'local'
                  ? 'bg-white dark:bg-[#17324A] text-[#0F273B] dark:text-white shadow-xs'
                  : 'text-[#4B6170] dark:text-[#9BB2C4]'
              }`}
            >
              <HardDrive className="w-3.5 h-3.5 shrink-0" />
              <span>{isFa ? 'داده‌های این مرورگر' : 'This browser'}</span>
            </button>
            <button
              type="button"
              role="tab"
              data-testid="migration-tab-json"
              aria-selected={tab === 'json'}
              onClick={() => {
                setTab('json');
                setErrorMsg(null);
              }}
              className={`min-h-[40px] px-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                tab === 'json'
                  ? 'bg-white dark:bg-[#17324A] text-[#0F273B] dark:text-white shadow-xs'
                  : 'text-[#4B6170] dark:text-[#9BB2C4]'
              }`}
            >
              <FileJson className="w-3.5 h-3.5 shrink-0" />
              <span>{isFa ? 'فایل JSON نسخه ۱' : 'JSON v1 backup'}</span>
            </button>
            <button
              type="button"
              role="tab"
              data-testid="migration-tab-history"
              aria-selected={tab === 'history'}
              onClick={() => {
                setTab('history');
                setErrorMsg(null);
                void loadBatches();
              }}
              className={`min-h-[40px] px-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                tab === 'history'
                  ? 'bg-white dark:bg-[#17324A] text-[#0F273B] dark:text-white shadow-xs'
                  : 'text-[#4B6170] dark:text-[#9BB2C4]'
              }`}
            >
              <History className="w-3.5 h-3.5 shrink-0" />
              <span>{isFa ? 'تاریخچه و بازگردانی' : 'History & rollback'}</span>
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          {errorMsg && (
            <div
              role="alert"
              data-testid="migration-error-alert"
              className="rounded-xl border border-red-300 dark:border-red-800/70 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-sm text-red-900 dark:text-red-200"
            >
              {errorMsg}
            </div>
          )}

          {commitResult && (
            <div
              role="status"
              data-testid="migration-success-status"
              className="rounded-xl border border-emerald-300 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/35 p-3.5 text-sm text-emerald-950 dark:text-emerald-100 space-y-1"
            >
              <div className="font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>
                  {isFa
                    ? 'انتقال با موفقیت و به‌صورت اتمیک در حساب شما ثبت شد.'
                    : 'Migration committed atomically to your account.'}
                </span>
              </div>
              <p className="text-xs tabular-nums">
                {isFa
                  ? `منتقل‌شده: ${fmtNum(commitResult.imported.progress)} پیشرفت · ${fmtNum(commitResult.imported.bookmarks)} نشان‌شده · ${fmtNum(commitResult.imported.notes)} یادداشت · ${fmtNum(commitResult.imported.positions)} موقعیت · ${fmtNum(commitResult.imported.exams)} آزمون · ${fmtNum(commitResult.imported.flashcards)} فلش‌کارت · ${fmtNum(commitResult.skippedDuplicates)} تکراری ردشده.`
                  : `Imported: ${fmtNum(commitResult.imported.progress)} progress · ${fmtNum(commitResult.imported.bookmarks)} bookmarks · ${fmtNum(commitResult.imported.notes)} notes · ${fmtNum(commitResult.imported.positions)} positions · ${fmtNum(commitResult.imported.exams)} exams · ${fmtNum(commitResult.imported.flashcards)} flashcards · ${fmtNum(commitResult.skippedDuplicates)} duplicates skipped.`}
              </p>
            </div>
          )}

          {rollbackNotice && (
            <div
              role="status"
              data-testid="migration-rollback-status"
              className="rounded-xl border border-emerald-300 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/35 px-3.5 py-2.5 text-sm text-emerald-950 dark:text-emerald-100"
            >
              {rollbackNotice}
            </div>
          )}

          {tab === 'local' && (
            <div className="space-y-4">
              {localPreviewBusy ? (
                <p className="text-sm text-[#4B6170] dark:text-[#9BB2C4]">
                  {isFa ? 'در حال اسکن و بررسی کلیدهای محلی مرورگر...' : 'Scanning browser storage...'}
                </p>
              ) : localPreview ? (
                <>
                  {localPreview.alreadyImportedBatchId && (
                    <div
                      role="status"
                      className="rounded-xl border border-[#0066D6]/25 bg-[#0066D6]/8 px-3.5 py-2.5 text-xs text-[#0F273B] dark:text-[#CBE0F2]"
                    >
                      {isFa
                        ? 'این مجموعهٔ محلی پیش‌تر یک بار منتقل شده است؛ انتقال دوباره بدون ایجاد رکورد تکراری (idempotent) انجام می‌شود.'
                        : 'This local snapshot was already imported earlier; re-importing is idempotent and will create zero duplicates.'}
                    </div>
                  )}

                  {renderDiagnostics(localPreview.diagnostics)}

                  {localPreview.counts.totalItems === 0 ? (
                    <p className="text-sm text-[#4B6170] dark:text-[#9BB2C4] py-4 text-center">
                      {isFa
                        ? 'هیچ دادهٔ مهمانی روی این مرورگر برای انتقال پیدا نشد.'
                        : 'No guest study data was found on this browser.'}
                    </p>
                  ) : (
                    renderCategoryList(localPreview)
                  )}
                </>
              ) : null}
            </div>
          )}

          {tab === 'json' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[44px] px-4 rounded-xl border border-[#173B59]/20 dark:border-white/20 text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#173B59]/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>{isFa ? 'انتخاب فایل JSON نسخهٔ ۱' : 'Choose JSON v1 file'}</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleJsonFileUpload}
                  className="hidden"
                  aria-label={isFa ? 'انتخاب فایل پشتیبان JSON' : 'Select JSON backup file'}
                />
                <button
                  type="button"
                  data-testid="migration-preview-json-btn"
                  disabled={jsonPreviewBusy || rawJsonInput.trim().length === 0}
                  onClick={() => void handlePreviewJson(rawJsonInput)}
                  className="min-h-[44px] px-4 rounded-xl bg-[#173B59] hover:bg-[#102B42] disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  {jsonPreviewBusy
                    ? isFa
                      ? 'در حال بررسی...'
                      : 'Analyzing...'
                    : isFa
                      ? 'بررسی و پیش‌نمایش'
                      : 'Validate & preview'}
                </button>
              </div>

              <div>
                <label
                  htmlFor="migration-json-textarea"
                  className="block text-xs font-medium text-[#4B6170] dark:text-[#9BB2C4] mb-1.5"
                >
                  {isFa
                    ? 'یا متن فایل JSON نسخهٔ ۱ را اینجا بچسبانید:'
                    : 'Or paste backup JSON (schemaVersion: 1) here:'}
                </label>
                <textarea
                  id="migration-json-textarea"
                  data-testid="migration-json-textarea"
                  rows={4}
                  dir="ltr"
                  value={rawJsonInput}
                  onChange={(e) => setRawJsonInput(e.target.value)}
                  placeholder='{"schemaVersion": 1, "completedLessonIds": [...], "lessonNotes": {...}}'
                  className="w-full rounded-xl border border-[#173B59]/20 dark:border-white/20 bg-white dark:bg-[#0B1722] p-3 text-sm font-mono focus-visible:outline-2 focus-visible:outline-[#0066D6]"
                />
              </div>

              {jsonPreview && (
                <div className="space-y-3">
                  {renderDiagnostics(jsonPreview.diagnostics)}
                  {jsonPreview.valid && renderCategoryList(jsonPreview)}
                </div>
              )}
            </div>
          )}

          {tab === 'history' && (
            <div className="space-y-3">
              <p className="text-xs text-[#4B6170] dark:text-[#9BB2C4] leading-relaxed">
                {isFa
                  ? 'بازگردانی ایمن فقط مواردی را حذف می‌کند که پس از انتقال ویرایش نشده‌اند؛ هر یادداشت یا نشانکی که بعداً تغییر داده باشید حفظ می‌شود.'
                  : 'Safe rollback reverts only untouched items created by a batch; any note, bookmark, or progress edited afterward is preserved.'}
              </p>

              {batchesLoading ? (
                <p className="text-sm text-[#4B6170] dark:text-[#9BB2C4]">
                  {isFa ? 'در حال بارگذاری تاریخچه...' : 'Loading import history...'}
                </p>
              ) : batches.length === 0 ? (
                <p className="text-sm text-[#4B6170] dark:text-[#9BB2C4] py-4 text-center">
                  {isFa ? 'هنوز هیچ انتقال داده‌ای در این حساب ثبت نشده است.' : 'No import batches recorded yet.'}
                </p>
              ) : (
                <div className="divide-y divide-[#173B59]/10 dark:divide-white/10 border border-[#173B59]/12 dark:border-white/12 rounded-2xl">
                  {batches.map((batch) => {
                    const totalImported = batch.imported
                      ? batch.imported.progress +
                        batch.imported.bookmarks +
                        batch.imported.notes +
                        batch.imported.positions +
                        batch.imported.exams +
                        batch.imported.flashcards
                      : 0;
                    return (
                      <div
                        key={batch.id}
                        data-testid={`import-batch-row-${batch.status}`}
                        className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="text-sm font-bold flex flex-wrap items-center gap-2">
                            <span>
                              {batch.sourceKind === 'guest_local_storage'
                                ? isFa
                                  ? 'انتقال از مرورگر محلی'
                                  : 'Local browser migration'
                                : isFa
                                  ? 'ورود فایل JSON نسخهٔ ۱'
                                  : 'JSON v1 backup import'}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                batch.status === 'rolled_back'
                                  ? 'text-amber-700 dark:text-amber-300'
                                  : 'text-emerald-700 dark:text-emerald-300'
                              }
                            >
                              {batch.status === 'rolled_back'
                                ? isFa
                                  ? 'بازگردانی‌شده'
                                  : 'Rolled back'
                                : isFa
                                  ? 'ثبت‌شده'
                                  : 'Committed'}
                            </span>
                          </div>
                          <div className="text-xs text-[#4B6170] dark:text-[#9BB2C4] tabular-nums">
                            {isFa
                              ? `${fmtNum(totalImported)} مورد واردشده · ${fmtNum(batch.skippedDuplicates)} تکراری ردشده`
                              : `${fmtNum(totalImported)} imported · ${fmtNum(batch.skippedDuplicates)} duplicates skipped`}
                            {batch.rollback
                              ? isFa
                                ? ` · ${fmtNum(batch.rollback.preservedNewerEdits)} ویرایش جدیدتر حفظ شد`
                                : ` · ${fmtNum(batch.rollback.preservedNewerEdits)} newer edit(s) preserved`
                              : ''}
                          </div>
                        </div>

                        {batch.status === 'committed' && (
                          <button
                            type="button"
                            data-testid="rollback-batch-btn"
                            disabled={rollingBackId === batch.id}
                            onClick={() => void handleRollback(batch.id)}
                            className="min-h-[40px] px-3.5 rounded-xl border border-amber-400/60 dark:border-amber-600/60 text-amber-900 dark:text-amber-200 hover:bg-amber-500/10 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer shrink-0"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>
                              {rollingBackId === batch.id
                                ? isFa
                                  ? 'در حال بازگردانی...'
                                  : 'Rolling back...'
                                : isFa
                                  ? 'بازگردانی ایمن'
                                  : 'Safe rollback'}
                            </span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions: Always expose «انتقال انتخاب‌شده‌ها», «دریافت پشتیبان», «فعلاً نه» */}
        <div className="px-5 py-4 border-t border-[#173B59]/10 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="migration-backup-btn"
              onClick={() => {
                if (localScan) downloadLocalBackupJson(localScan.payload);
              }}
              className="min-h-[44px] px-3.5 rounded-xl border border-[#173B59]/20 dark:border-white/20 text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#173B59]/5 dark:hover:bg-white/5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>{isFa ? 'دریافت پشتیبان' : 'Download backup'}</span>
            </button>
            <button
              type="button"
              data-testid="migration-defer-btn"
              onClick={onClose}
              className="min-h-[44px] px-3.5 rounded-xl text-sm font-semibold text-[#4B6170] dark:text-[#9BB2C4] hover:bg-[#173B59]/5 dark:hover:bg-white/5 transition-colors cursor-pointer whitespace-nowrap"
            >
              {isFa ? 'فعلاً نه' : 'Not now'}
            </button>
          </div>

          {(tab === 'local' || tab === 'json') && (
            <button
              type="button"
              data-testid="migration-commit-btn"
              disabled={
                committing ||
                !activePreview ||
                !activePreview.valid ||
                activePreview.counts.totalItems === 0 ||
                !anyCategorySelected
              }
              onClick={() =>
                void handleCommit(tab === 'local' ? 'guest_local_storage' : 'json_backup_v1')
              }
              className="min-h-[44px] px-5 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] disabled:opacity-50 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>
                {committing
                  ? isFa
                    ? 'در حال انتقال...'
                    : 'Importing...'
                  : isFa
                    ? 'انتقال انتخاب‌شده‌ها'
                    : 'Import selected'}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
