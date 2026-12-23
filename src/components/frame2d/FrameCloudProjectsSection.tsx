import React, { useState } from 'react';
import {
  AlertTriangle,
  Cloud,
  CloudUpload,
  CopyPlus,
  FolderOpen,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { formatProjectSizeKb } from '../../lib/structural/frame2d_cloud_payload';
import type { FrameCloudProjectsController } from './useFrameCloudProjects';

interface FrameCloudProjectsSectionProps {
  cloud: FrameCloudProjectsController;
  uiLang: 'fa' | 'en';
}

export const FrameCloudProjectsSection: React.FC<FrameCloudProjectsSectionProps> = ({
  cloud,
  uiLang,
}) => {
  const isFa = uiLang === 'fa';
  const locale = isFa ? 'fa-IR' : 'en-US';
  const fmtNum = (n: number) => n.toLocaleString(locale);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  if (!cloud.authEnabled) {
    return (
      <div
        data-testid="frame2d-cloud-guest-note"
        className="pt-3 border-t border-slate-200/80 dark:border-slate-700/70 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300"
      >
        <span>
          {isFa
            ? 'ذخیرهٔ خودکار این تحلیلگر به‌صورت محلی روی همین مرورگر انجام می‌شود. برای انتقال بین دستگاه‌ها می‌توانید از خروجی JSON استفاده کنید.'
            : 'Autosave stays local in this browser. Export JSON anytime to transfer models between devices.'}
        </span>
      </div>
    );
  }

  if (!cloud.isSignedIn) {
    return (
      <div
        data-testid="frame2d-cloud-signedout-note"
        className="pt-3 border-t border-slate-200/80 dark:border-slate-700/70 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300"
      >
        <span className="inline-flex items-center gap-1.5">
          <Cloud className="w-3.5 h-3.5 shrink-0 text-[#0066D6] dark:text-[#7CC4FF]" aria-hidden="true" />
          <span>
            {isFa
              ? 'پیش‌نویس محلی بدون نیاز به حساب کار می‌کند. برای ذخیرهٔ اختیاری مدل‌ها در میز مطالعه و بازگشایی روی دستگاه دیگر، وارد حساب شوید.'
              : 'Local autosave works offline without an account. Sign in from Study Desk to save and reopen models across devices.'}
          </span>
        </span>
      </div>
    );
  }

  const busy = cloud.busyAction !== null;

  return (
    <section
      aria-label={isFa ? 'ذخیرهٔ ابری مدل‌های قاب دوبعدی' : 'Study Desk Frame 2D cloud projects'}
      data-testid="frame2d-cloud-section"
      className="pt-3.5 border-t border-slate-200/80 dark:border-slate-700/70 space-y-3"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex flex-wrap items-baseline gap-2">
          <h3 className="text-sm font-extrabold text-[#173B59] dark:text-[#E6EDF3]">
            {isFa ? 'ذخیره در میز مطالعه (اختیاری)' : 'Save to Study Desk (opt-in)'}
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {isFa
              ? 'ذخیرهٔ خودکار محلی دست‌نخورده می‌ماند؛ فقط با کلیک شما روی حساب ثبت می‌شود.'
              : 'Autosave remains local until you explicitly save to your account.'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => void cloud.refreshCloudList()}
          disabled={cloud.projectsLoading || busy}
          className="min-h-[34px] px-2.5 rounded-lg text-xs font-semibold text-[#173B59] dark:text-[#7CC4FF] hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${cloud.projectsLoading ? 'animate-spin' : ''}`} />
          <span>{isFa ? 'به‌روزرسانی فهرست' : 'Refresh list'}</span>
        </button>
      </div>

      {/* Save Form Row */}
      <div className="flex flex-col sm:flex-row sm:items-end gap-2.5">
        <label className="flex-1 min-w-0 space-y-1">
          <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
            {isFa ? 'عنوان مدل در میز مطالعه' : 'Saved model title'}
          </span>
          <input
            type="text"
            data-testid="frame2d-cloud-title-input"
            value={cloud.titleInput}
            onChange={(e) => cloud.setTitleInput(e.target.value)}
            maxLength={140}
            placeholder={isFa ? 'مثلاً: قاب خمشی ۲ دهانه امتحان' : 'e.g. Two-bay portal frame'}
            className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0066D6]"
          />
        </label>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            data-testid="frame2d-cloud-save-btn"
            onClick={() => void cloud.saveToCloud()}
            disabled={busy}
            className="min-h-[42px] px-4 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] disabled:opacity-60 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <CloudUpload className="w-4 h-4" />
            <span>
              {cloud.busyAction === 'save'
                ? isFa
                  ? 'در حال ذخیره...'
                  : 'Saving...'
                : cloud.activeCloudProject
                  ? isFa
                    ? `به‌روزرسانی (نسخه ${fmtNum(cloud.activeCloudProject.version)})`
                    : `Update (v${fmtNum(cloud.activeCloudProject.version)})`
                  : isFa
                    ? 'ذخیره در میز مطالعه'
                    : 'Save to Study Desk'}
            </span>
          </button>

          {cloud.activeCloudProject && (
            <button
              type="button"
              data-testid="frame2d-cloud-save-copy-btn"
              onClick={() => void cloud.saveAsNewCopy()}
              disabled={busy}
              className="min-h-[42px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <CopyPlus className="w-3.5 h-3.5" />
              <span>{isFa ? 'ذخیره به‌عنوان کپی جدید' : 'Save as new copy'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Active Cloud Link Info */}
      {cloud.activeCloudProject && (
        <div
          data-testid="frame2d-cloud-active-meta"
          className="text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center justify-between gap-2"
        >
          <span>
            {isFa ? 'متصل به پروژهٔ ابری: ' : 'Linked cloud project: '}
            <strong className="text-slate-900 dark:text-slate-100">{cloud.activeCloudProject.title}</strong>
            <span aria-hidden="true"> · </span>
            <span className="tabular-nums">
              {isFa ? `نسخه ${fmtNum(cloud.activeCloudProject.version)}` : `v${fmtNum(cloud.activeCloudProject.version)}`}
            </span>
            <span aria-hidden="true"> · </span>
            <span className="tabular-nums">{formatProjectSizeKb(cloud.activeCloudProject.sizeBytes, isFa)}</span>
          </span>
          <button
            type="button"
            onClick={cloud.detachCloudProject}
            className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 underline cursor-pointer"
          >
            {isFa ? 'قطع اتصال (ذخیره به‌عنوان پروژهٔ جدید)' : 'Unlink (save as new)'}
          </button>
        </div>
      )}

      {/* Version Conflict Alert (409) */}
      {cloud.conflictInfo && (
        <div
          role="alert"
          data-testid="frame2d-cloud-conflict-alert"
          className="rounded-xl border border-amber-400/70 dark:border-amber-500/50 bg-amber-50 dark:bg-amber-950/35 p-3.5 space-y-2.5 text-xs text-amber-950 dark:text-amber-100"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <p className="leading-relaxed">
              {isFa ? cloud.conflictInfo.messageFa : cloud.conflictInfo.messageEn}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="frame2d-conflict-reload-btn"
              onClick={() => void cloud.openCloudProject(cloud.conflictInfo!.projectId)}
              disabled={busy}
              className="min-h-[36px] px-3 rounded-lg bg-amber-700 hover:bg-amber-800 text-white font-bold cursor-pointer"
            >
              {isFa ? 'بارگذاری آخرین نسخهٔ سرور' : 'Reload latest server version'}
            </button>
            <button
              type="button"
              data-testid="frame2d-conflict-copy-btn"
              onClick={() => void cloud.saveAsNewCopy()}
              disabled={busy}
              className="min-h-[36px] px-3 rounded-lg border border-amber-700/40 dark:border-amber-400/40 font-semibold hover:bg-amber-700/10 cursor-pointer"
            >
              {isFa ? 'ذخیرهٔ این بوم به‌عنوان کپی جدید' : 'Save this canvas as new copy'}
            </button>
          </div>
        </div>
      )}

      {/* Honest Error Notice */}
      {cloud.errorMsg && (
        <div
          role="alert"
          data-testid="frame2d-cloud-error"
          className="rounded-xl border border-red-300 dark:border-red-800/70 bg-red-50 dark:bg-red-950/35 px-3.5 py-2.5 text-xs text-red-900 dark:text-red-100 flex items-center justify-between gap-2"
        >
          <span>{cloud.errorMsg}</span>
          <button
            type="button"
            onClick={cloud.clearError}
            className="font-semibold underline shrink-0 cursor-pointer"
          >
            {isFa ? 'بستن' : 'Dismiss'}
          </button>
        </div>
      )}

      {/* Saved Cloud Projects List */}
      <div className="space-y-1.5">
        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
          {isFa
            ? `مدل‌های ذخیره‌شده در حساب شما (${fmtNum(cloud.frame2dProjects.length)})`
            : `Saved in your account (${fmtNum(cloud.frame2dProjects.length)})`}
        </div>

        {cloud.frame2dProjects.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-1">
            {isFa
              ? 'هنوز مدلی در حساب ذخیره نکرده‌اید. مدل فعلی را با دکمهٔ بالا ذخیره کنید تا از هر دستگاهی قابل بازگشایی باشد.'
              : 'No Frame 2D models saved in your account yet. Click Save above to access this model from any device.'}
          </p>
        ) : (
          <div
            data-testid="frame2d-cloud-list"
            className="divide-y divide-slate-200/80 dark:divide-slate-700/70 border border-slate-200/80 dark:border-slate-700/70 rounded-xl overflow-hidden"
          >
            {cloud.frame2dProjects.map((proj) => {
              const isCurrent = cloud.activeCloudProject?.id === proj.id;
              const isRowBusy = cloud.busyProjectId === proj.id;
              const nodes = proj.summary.nodeCount ?? 0;
              const members = proj.summary.memberCount ?? 0;
              return (
                <div
                  key={proj.id}
                  data-testid={`frame2d-cloud-row-${proj.id}`}
                  className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white/70 dark:bg-slate-900/40"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                      {proj.title}
                      {isCurrent && (
                        <span className="ms-2 text-xs font-semibold text-[#0066D6] dark:text-[#7CC4FF]">
                          {isFa ? '· باز روی بوم' : '· Open on canvas'}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums flex flex-wrap items-center gap-x-2">
                      <span>
                        {isFa
                          ? `${fmtNum(nodes)} گره · ${fmtNum(members)} عضو`
                          : `${fmtNum(nodes)} nodes · ${fmtNum(members)} members`}
                      </span>
                      {proj.summary.analysisMode === 'p_delta' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <bdi dir="ltr" className="font-mono">P-Delta</bdi>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>{isFa ? `نسخه ${fmtNum(proj.version)}` : `v${fmtNum(proj.version)}`}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatProjectSizeKb(proj.sizeBytes, isFa)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      data-testid={`frame2d-cloud-open-${proj.id}`}
                      onClick={() => void cloud.openCloudProject(proj.id)}
                      disabled={busy}
                      className="min-h-[36px] px-3 rounded-lg bg-[#173B59] hover:bg-[#1F4E75] disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      <span>{isRowBusy && cloud.busyAction === 'open' ? (isFa ? 'در حال بازگشایی...' : 'Opening...') : isFa ? 'بازگشایی' : 'Open'}</span>
                    </button>

                    {confirmDeleteId === proj.id ? (
                      <>
                        <button
                          type="button"
                          data-testid={`frame2d-cloud-confirm-del-${proj.id}`}
                          onClick={() => {
                            setConfirmDeleteId(null);
                            void cloud.removeCloudProject(proj.id);
                          }}
                          disabled={busy}
                          className="min-h-[36px] px-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                        >
                          {isFa ? 'تأیید حذف' : 'Confirm'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[36px] px-2 rounded-lg text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          {isFa ? 'لغو' : 'Cancel'}
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        aria-label={isFa ? `حذف پروژه ${proj.title}` : `Delete project ${proj.title}`}
                        data-testid={`frame2d-cloud-del-${proj.id}`}
                        onClick={() => setConfirmDeleteId(proj.id)}
                        disabled={busy}
                        className="min-h-[36px] min-w-[36px] px-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 inline-flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
