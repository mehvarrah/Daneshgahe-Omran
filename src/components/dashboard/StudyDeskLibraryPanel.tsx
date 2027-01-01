import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookOpen,
  Check,
  FileText,
  GitMerge,
  LibraryBig,
  Save,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { HOME_FACULTIES_LITE, getHomeFacultyLiteById } from '../../data/home_catalog_lite';
import {
  apiGetLibraryItems,
  type LibraryItemDto,
} from '../../platform/storage/account_api';
import { useAccountSession } from '../account/AccountSessionContext';

import { lessonFaculty } from '../../lib/dashboard/study_desk';
import type { LocalDesk } from './useStudyDeskData';

export interface StudyDeskLibraryPanelProps {
  local: LocalDesk;
  onOpenSaved: () => void;
  langMode: LangMode;
  isSepia: boolean;
  surfaceCardClass: string;
  mutedTextClass: string;
  onOpenFaculties: (facId?: string | null, lessonId?: string | null) => void;
  onOpenMigrationWizard: (tab?: 'local' | 'json' | 'history') => void;
}

function filterLibraryItemsClientSide(
  items: LibraryItemDto[],
  query: string,
  facultyFilter: string,
  kindFilter: 'all' | 'bookmark' | 'note'
): LibraryItemDto[] {
  const q = query.trim().toLowerCase();
  return items.filter((item) => {
    if (kindFilter !== 'all' && item.itemType !== kindFilter) return false;
    if (facultyFilter && item.facultyId !== facultyFilter) return false;
    if (q) {
      const hay = `${item.contentId} ${item.label} ${item.body}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export const StudyDeskLibraryPanel: React.FC<StudyDeskLibraryPanelProps> = ({
  langMode,
  isSepia,
  surfaceCardClass,
  mutedTextClass,
  onOpenFaculties,
  onOpenMigrationWizard, local, onOpenSaved,
}) => {
  const {
    status,
    summary,
    libraryItems,
    serverNotesMap,
    pendingCount,
    conflictNotesCount,
    isOnline,
    saveBookmark,
    saveNote,
    deleteNoteById,
    resolveNoteConflict,
  } = useAccountSession();
  const isFa = langMode !== 'en';
  const locale = isFa ? 'fa-IR' : 'en-US';
  const fmtNum = (n: number) => n.toLocaleString(locale);

  const [query, setQuery] = useState('');
  const [facultyFilter, setFacultyFilter] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | 'bookmark' | 'note'>('all');
  const [serverFilteredItems, setServerFilteredItems] = useState<LibraryItemDto[] | null>(null);
  const [serverCounts, setServerCounts] = useState<{ bookmarks: number; notes: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [mergingConflictId, setMergingConflictId] = useState<string | null>(null);
  const [mergeDraft, setMergeDraft] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const useLocalOverlay = !isOnline || pendingCount > 0;

  const request = React.useRef(0);
  const fetchFiltered = useCallback(async () => {
    const id = ++request.current;
    if (status !== 'signed_in') {
      setServerFilteredItems([]);
      return;
    }
    if (!isOnline || pendingCount > 0) {
      setLoading(false);
      setServerFilteredItems(null);
      setServerCounts(null);
      return;
    }
    setLoading(true);
    const res = await apiGetLibraryItems({
      q: query.trim() || undefined,
      faculty: facultyFilter || undefined,
      kind: kindFilter,
      limit: 50,
    });
    if (id !== request.current) return;
    setLoading(false);
    if (res.ok) {
      setServerFilteredItems(res.data.items);
      setServerCounts(res.data.counts);
    } else {
      // Keep client-side libraryItems fallback if transient network error occurs
      setServerFilteredItems(null);
    }
  }, [status, isOnline, pendingCount, query, facultyFilter, kindFilter]);

  const prevPendingRef = React.useRef<number>(pendingCount);
  useEffect(() => {
    if (prevPendingRef.current > 0 && pendingCount === 0) {
      setActionNotice(null);
    }
    prevPendingRef.current = pendingCount;
  }, [pendingCount]);

  useEffect(() => {
    if (status !== 'signed_in') return;
    const timer = window.setTimeout(() => {
      void fetchFiltered();
    }, 120);
    return () => { window.clearTimeout(timer); request.current++; };
  }, [
    status,
    fetchFiltered,
    summary?.counts.bookmarksCount,
    summary?.counts.notesCount,
    libraryItems.length,
    conflictNotesCount,
    pendingCount,
  ]);

  const displayedItems = useMemo(() => {
    if (useLocalOverlay || serverFilteredItems === null) {
      return filterLibraryItemsClientSide(libraryItems, query, facultyFilter, kindFilter);
    }
    return serverFilteredItems;
  }, [useLocalOverlay, serverFilteredItems, libraryItems, query, facultyFilter, kindFilter]);

  const counts = useMemo(() => {
    if (useLocalOverlay || serverCounts === null) {
      let bookmarks = 0;
      let notes = 0;
      for (const item of libraryItems) {
        if (item.itemType === 'bookmark') bookmarks += 1;
        else notes += 1;
      }
      return { bookmarks, notes };
    }
    return serverCounts;
  }, [useLocalOverlay, serverCounts, libraryItems]);

  if (status !== 'signed_in') {
    const t = (fa: string, en: string) => isFa ? fa : en;
    const entries = [
      ...local.bookmarks.map(id => ({ id, note: '' })),
      ...Object.entries(local.notes).map(([id, note]) => ({ id, note })),
    ];
    const visible = entries.filter(({ id, note }) => {
      const faculty = lessonFaculty(id);
      return (kindFilter === 'all' || kindFilter === (note ? 'note' : 'bookmark')) &&
        [id, note, faculty?.titleFa, faculty?.titleEn].join(' ').toLowerCase().includes(query.trim().toLowerCase());
    });
    return <section className="desk-paper desk-panel space-y-4" data-testid="desk-local-library">
      <div className="desk-panel-title">
        <h2 className="uni-h3"><LibraryBig />{t('نشانک‌ها و یادداشت‌ها', 'Bookmarks & notes')}</h2>
        <button type="button" className="desk-link" onClick={onOpenSaved}>{t('ذخیره‌های من', 'All saved items')}</button>
      </div>
      {entries.length > 0 ? <>
        <input className="desk-field" type="search" value={query} onChange={e => setQuery(e.currentTarget.value)}
          aria-label={t('جست‌وجوی کتابخانه', 'Search library')} placeholder={t('جست‌وجو در درس‌ها و یادداشت‌ها', 'Search lessons and notes')} />
        <div className="desk-options">
          {(['all','bookmark','note'] as const).map(kind => <button type="button" key={kind}
            aria-pressed={kind === kindFilter} onClick={() => setKindFilter(kind)}>
            {kind === 'all' ? t('همه', 'All') : kind === 'note' ? t('یادداشت‌ها', 'Notes') : t('نشانک‌ها', 'Bookmarks')}
          </button>)}
        </div>
        {!visible.length && <p role="status">{t('نتیجه‌ای پیدا نشد.', 'No matches found.')}</p>}
        {visible.map(({ id, note }) => {
          const fac = lessonFaculty(id);
          return <div key={(note ? 'note-' : 'bookmark-') + id} className="desk-list-row">
            {note ? <FileText size={20}/> : <Bookmark size={20}/>}
            <div className="min-w-0 flex-1">
              <strong>{fac && t(fac.titleFa, fac.titleEn)} <bdi>{id}</bdi></strong>
              {note && <p dir="auto" className="whitespace-pre-wrap">{note}</p>}
            </div>
            <button type="button" className="desk-soft" onClick={fac ? () => onOpenFaculties(fac.id, id) : onOpenSaved}>
              {fac ? t('باز کردن درس', 'Open lesson') : t('ذخیره‌ها', 'Saved items')}
            </button>
          </div>;
        })}
      </> : <>
        <p>{t('هر درسی را که نشانک بزنی یا برایش یادداشت بنویسی، اینجا پیدا می‌کنی.', 'Bookmark a lesson or add a note to see it here.')}</p>
        <button type="button" className="desk-primary" onClick={() => onOpenFaculties(null)}><BookOpen size={18} />{t('انتخاب درس', 'Find a lesson')}</button>
      </>}
    </section>;
  }

  const inputSurfaceClass = isSepia
    ? 'border-[#CBB896] bg-[#FFFDF7] text-[#2C2217]'
    : 'border-[#173B59]/20 dark:border-white/20 bg-white dark:bg-[#0B1722] text-[#0F273B] dark:text-white';

  const handleSaveEditedNote = async (item: LibraryItemDto) => {
    setSavingId(item.id);
    setActionNotice(null);
    const res = await saveNote(item.contentId, editDraft, {
      expectedVersion: item.version,
    });
    setSavingId(null);
    if (res.ok) {
      setEditingNoteId(null);
      setActionNotice(
        res.queuedOffline
          ? isFa
            ? 'ویرایش یادداشت در صف ارسال آفلاین ثبت شد و پس از اتصال ارسال می‌شود.'
            : 'Note edit queued offline and will upload once reconnected.'
          : res.conflictPreserved
            ? isFa
              ? 'تداخل نسخه تشخیص داده شد و هر دو نسخهٔ یادداشت حفظ شدند.'
              : 'Version conflict detected; both copies were preserved.'
            : isFa
              ? 'یادداشت در حساب شما به‌روزرسانی شد.'
              : 'Note updated in your account.'
      );
      if (!res.queuedOffline) {
        await fetchFiltered();
      }
    }
  };

  const handleDeleteNote = async (item: LibraryItemDto) => {
    setSavingId(item.id);
    setActionNotice(null);
    const res = await deleteNoteById(item.id, item.contentId);
    setSavingId(null);
    if (res.ok) {
      setActionNotice(
        res.queuedOffline
          ? isFa
            ? 'حذف یادداشت در صف ارسال آفلاین ثبت شد و پس از اتصال روی سرور اعمال می‌شود.'
            : 'Note deletion queued offline and will sync when reconnected.'
          : isFa
            ? 'یادداشت حذف شد.'
            : 'Note removed.'
      );
      if (!res.queuedOffline) {
        await fetchFiltered();
      }
    }
  };

  const handleRemoveBookmark = async (item: LibraryItemDto) => {
    setSavingId(item.id);
    setActionNotice(null);
    const res = await saveBookmark(item.contentId, false, {
      contentKind: item.contentKind === 'note' ? 'lesson' : item.contentKind,
      anchorId: item.anchorId,
      label: item.label,
    });
    setSavingId(null);
    if (res.ok) {
      setActionNotice(
        res.queuedOffline
          ? isFa
            ? 'حذف نشانک در صف ارسال آفلاین ثبت شد و پس از اتصال ماندگار می‌شود.'
            : 'Bookmark deletion queued offline and will stay deleted after reconnect.'
          : isFa
            ? 'نشانک حذف شد.'
            : 'Bookmark removed.'
      );
      if (!res.queuedOffline) {
        await fetchFiltered();
      }
    }
  };

  const handleResolveConflict = async (
    conflictItem: LibraryItemDto,
    mode: 'keep_primary' | 'use_conflict' | 'merge',
    mergedBody?: string
  ) => {
    const primary = serverNotesMap.get(conflictItem.contentId);
    setSavingId(conflictItem.id);
    setActionNotice(null);
    const res = await resolveNoteConflict({
      primaryNoteId: primary?.id ?? conflictItem.conflictParentId ?? '',
      conflictNoteId: conflictItem.id,
      contentId: conflictItem.contentId,
      mode,
      mergedBody: mode === 'use_conflict' ? conflictItem.body : mergedBody,
      primaryVersion: primary?.version,
    });
    setSavingId(null);
    if (res.ok) {
      setMergingConflictId(null);
      setActionNotice(
        mode === 'keep_primary'
          ? isFa
            ? 'نسخهٔ اصلی حفظ شد و نسخهٔ تداخل پاک شد.'
            : 'Kept primary note and removed conflict copy.'
          : mode === 'use_conflict'
            ? isFa
              ? 'نسخهٔ دوم به‌عنوان یادداشت اصلی ذخیره شد.'
              : 'Replaced primary note with conflict copy.'
            : isFa
              ? 'هر دو نسخه با موفقیت ادغام و ذخیره شدند.'
              : 'Both versions merged and saved.'
      );
      await fetchFiltered();
    }
  };

  return (
    <section
      data-testid="study-desk-library-panel"
      aria-labelledby="study-desk-library-heading"
      className={`rounded-2xl border p-5 space-y-4 ${surfaceCardClass}`}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="space-y-1">
          <h2 id="study-desk-library-heading" className="text-lg font-bold">
            {isFa ? 'کتابخانهٔ شخصی: نشان‌شده‌ها و یادداشت‌های خصوصی' : 'Personal Library: Bookmarks & Private Notes'}
          </h2>
          <p className={`text-xs tabular-nums ${mutedTextClass}`}>
            {isFa
              ? `${fmtNum(counts.bookmarks)} نشان‌شده · ${fmtNum(counts.notes)} یادداشت خصوصی${
                  pendingCount > 0 ? ' (شامل تغییرات در انتظار ارسال)' : ' (همگام‌سازی‌شده در حساب)'
                }`
              : `${fmtNum(counts.bookmarks)} bookmarks · ${fmtNum(counts.notes)} private notes${
                  pendingCount > 0 ? ' (includes pending offline edits)' : ' (synced to your account)'
                }`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            data-testid="open-migration-wizard-btn"
            onClick={() => onOpenMigrationWizard('local')}
            className="min-h-[44px] px-4 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-4 h-4" />
            <span>{isFa ? 'انتقال داده‌های مرورگر یا فایل JSON' : 'Import browser / JSON v1'}</span>
          </button>
          <button
            type="button"
            data-testid="open-import-history-btn"
            onClick={() => onOpenMigrationWizard('history')}
            className={`min-h-[44px] px-3.5 rounded-xl border text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${surfaceCardClass}`}
          >
            <span>{isFa ? 'تاریخچه و بازگردانی' : 'History & rollback'}</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
        <div className="md:col-span-5 relative">
          <Search
            className={`w-4 h-4 absolute top-1/2 -translate-y-1/2 ${isFa ? 'right-3.5' : 'left-3.5'} ${mutedTextClass}`}
            aria-hidden="true"
          />
          <input
            type="search"
            data-testid="library-search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isFa
                ? 'جست‌وجو در یادداشت‌ها و نشان‌شده‌ها (جست‌وجوی فارسی)...'
                : 'Search notes and bookmarks...'
            }
            aria-label={isFa ? 'جست‌وجو در کتابخانه شخصی' : 'Search personal library'}
            className={`w-full min-h-[44px] rounded-xl border ${isFa ? 'pr-10 pl-3' : 'pl-10 pr-3'} text-base sm:text-sm focus-visible:outline-2 focus-visible:outline-[#0066D6] ${inputSurfaceClass}`}
          />
        </div>

        <div className="md:col-span-4">
          <select
            data-testid="library-faculty-filter"
            aria-label={isFa ? 'فیلتر دانشکده در کتابخانه' : 'Filter library by faculty'}
            value={facultyFilter}
            onChange={(e) => setFacultyFilter(e.target.value)}
            className={`w-full min-h-[44px] rounded-xl border px-3 text-base sm:text-sm focus-visible:outline-2 focus-visible:outline-[#0066D6] ${inputSurfaceClass}`}
          >
            <option value="">{isFa ? 'همهٔ دانشکده‌ها' : 'All faculties'}</option>
            {HOME_FACULTIES_LITE.map((f) => (
              <option key={f.id} value={f.id}>
                {f.code} — {isFa ? f.titleFa : f.titleEn}
              </option>
            ))}
          </select>
        </div>

        <div
          role="group"
          aria-label={isFa ? 'فیلتر نوع آیتم کتابخانه' : 'Filter by item kind'}
          className={`md:col-span-3 grid grid-cols-3 gap-1 p-1 rounded-xl border ${
            isSepia
              ? 'border-[#CBB896] bg-[#EFE6D2]'
              : 'border-[#173B59]/12 dark:border-white/15 bg-[#F2F5F8] dark:bg-[#0B1722]'
          }`}
        >
          {(
            [
              { id: 'all', fa: 'همه', en: 'All' },
              { id: 'bookmark', fa: 'نشانک', en: 'Saved' },
              { id: 'note', fa: 'یادداشت', en: 'Notes' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setKindFilter(opt.id)}
              aria-pressed={kindFilter === opt.id}
              className={`min-h-[36px] px-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                kindFilter === opt.id
                  ? isSepia
                    ? 'bg-[#DFCEAF] text-[#2C2217]'
                    : 'bg-white dark:bg-[#17324A] text-[#0F273B] dark:text-white shadow-xs'
                  : mutedTextClass
              }`}
            >
              {isFa ? opt.fa : opt.en}
            </button>
          ))}
        </div>
      </div>

      {actionNotice && (
        <p role="status" className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          {actionNotice}
        </p>
      )}

      {/* Results List */}
      {loading && displayedItems.length === 0 ? (
        <p className={`text-sm py-4 ${mutedTextClass}`}>
          {isFa ? 'در حال بارگذاری کتابخانهٔ شخصی...' : 'Loading personal library...'}
        </p>
      ) : displayedItems.length === 0 ? (
        <div className="py-6 text-center space-y-2 border-t border-current/10">
          <p className={`text-sm ${mutedTextClass}`}>
            {query || facultyFilter || kindFilter !== 'all'
              ? isFa
                ? 'موردی مطابق این فیلتر در کتابخانهٔ شما پیدا نشد.'
                : 'No items matched this filter in your personal library.'
              : isFa
                ? 'هنوز نشانک یا یادداشتی در حساب ذخیره نشده است. می‌توانید در هر درس یادداشت بنویسید یا داده‌های قبلی مرورگر/JSON را با انتخاب خودتان منتقل کنید.'
                : 'No bookmarks or private notes saved to your account yet. Bookmark or write notes inside any lesson, or selectively import from this browser / JSON backup.'}
          </p>
        </div>
      ) : (
        <div data-testid="library-items-list" className="divide-y divide-current/10 border-t border-current/10">
          {displayedItems.map((item) => {
            const fac = item.facultyId ? getHomeFacultyLiteById(item.facultyId) : undefined;
            const isEditing = editingNoteId === item.id;
            const isConflictCopy = item.itemType === 'note' && item.conflictParentId !== null;
            const primaryNote = isConflictCopy ? serverNotesMap.get(item.contentId) : undefined;
            const isMerging = mergingConflictId === item.id;

            if (isConflictCopy) {
              return (
                <article
                  key={item.id}
                  data-testid={`note-conflict-card-${item.contentId}`}
                  className="my-3 rounded-2xl border border-amber-400/70 dark:border-amber-500/50 bg-amber-50/75 dark:bg-amber-950/30 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-amber-950 dark:text-amber-100">
                      <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
                      <span>
                        {isFa
                          ? 'تداخل نسخهٔ یادداشت — هر دو نسخه بدون حذف حفظ شده‌اند'
                          : 'Note version conflict — both copies preserved'}
                      </span>
                    </div>
                    <span dir="ltr" className="text-xs font-mono font-semibold opacity-80">
                      {item.contentId}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    <div className={`rounded-xl border p-3 space-y-1 ${surfaceCardClass}`}>
                      <div className={`text-xs font-bold ${mutedTextClass}`}>
                        {isFa ? 'نسخهٔ اصلی روی سرور' : 'Primary version on server'}
                      </div>
                      <p className="leading-relaxed whitespace-pre-wrap">
                        {primaryNote?.body ?? (isFa ? '(نسخهٔ اصلی یافت نشد)' : '(Primary note not found)')}
                      </p>
                    </div>
                    <div className={`rounded-xl border p-3 space-y-1 ${surfaceCardClass}`}>
                      <div className="text-xs font-bold text-amber-800 dark:text-amber-300">
                        {isFa ? 'نسخهٔ دوم (تغییر هم‌زمان / آفلاین)' : 'Second version (simultaneous / offline edit)'}
                      </div>
                      <p className="leading-relaxed whitespace-pre-wrap">{item.body}</p>
                    </div>
                  </div>

                  {isMerging ? (
                    <div className="space-y-2 pt-1">
                      <label
                        htmlFor={`merge-textarea-${item.id}`}
                        className="block text-xs font-bold"
                      >
                        {isFa ? 'متن نهایی ادغام‌شده را بررسی و ذخیره کنید:' : 'Review and save the merged note:'}
                      </label>
                      <textarea
                        id={`merge-textarea-${item.id}`}
                        data-testid={`conflict-merge-textarea-${item.contentId}`}
                        rows={4}
                        value={mergeDraft}
                        onChange={(e) => setMergeDraft(e.target.value)}
                        className={`w-full rounded-xl border p-3 text-base sm:text-sm focus-visible:outline-2 focus-visible:outline-[#0066D6] ${inputSurfaceClass}`}
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          data-testid={`conflict-merge-save-${item.contentId}`}
                          disabled={savingId === item.id || !isOnline}
                          onClick={() => void handleResolveConflict(item, 'merge', mergeDraft)}
                          className="min-h-[40px] px-4 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>{isFa ? 'ذخیرهٔ نسخهٔ ادغام‌شده' : 'Save merged note'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setMergingConflictId(null)}
                          className="min-h-[40px] px-3 rounded-xl text-xs font-semibold cursor-pointer"
                        >
                          {isFa ? 'انصراف' : 'Cancel'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        data-testid={`conflict-keep-primary-${item.contentId}`}
                        disabled={savingId === item.id || !isOnline}
                        onClick={() => void handleResolveConflict(item, 'keep_primary')}
                        className={`min-h-[40px] px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 ${surfaceCardClass}`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{isFa ? 'نگه داشتن نسخهٔ اصلی' : 'Keep primary'}</span>
                      </button>

                      <button
                        type="button"
                        data-testid={`conflict-use-copy-${item.contentId}`}
                        disabled={savingId === item.id || !isOnline}
                        onClick={() => void handleResolveConflict(item, 'use_conflict')}
                        className={`min-h-[40px] px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 ${surfaceCardClass}`}
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>{isFa ? 'جایگزینی با این نسخه' : 'Use this copy'}</span>
                      </button>

                      <button
                        type="button"
                        data-testid={`conflict-merge-btn-${item.contentId}`}
                        disabled={savingId === item.id || !isOnline}
                        onClick={() => {
                          setMergingConflictId(item.id);
                          const combined = primaryNote?.body
                            ? `${primaryNote.body}\n---\n${item.body}`
                            : item.body;
                          setMergeDraft(combined);
                        }}
                        className="min-h-[40px] px-4 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <GitMerge className="w-3.5 h-3.5" />
                        <span>{isFa ? 'ادغام هر دو نسخه' : 'Merge both'}</span>
                      </button>
                    </div>
                  )}
                </article>
              );
            }

            return (
              <article
                key={item.id}
                data-testid={`library-item-${item.itemType}`}
                className="py-3.5 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className={`text-xs flex flex-wrap items-center gap-2 ${mutedTextClass}`}>
                    {item.itemType === 'bookmark' ? (
                      <Bookmark className="w-3.5 h-3.5 text-[#0066D6] dark:text-[#7CC4FF]" aria-hidden="true" />
                    ) : (
                      <FileText className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                    )}
                    <span className="font-semibold text-current">
                      {item.itemType === 'bookmark'
                        ? isFa
                          ? 'نشان‌شده'
                          : 'Bookmark'
                        : isFa
                          ? 'یادداشت خصوصی'
                          : 'Private note'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span dir="ltr" className="font-mono font-semibold">
                      {item.contentId}
                    </span>
                    {fac && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{fac.code}</span>
                      </>
                    )}
                    {item.anchorId && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span dir="ltr" className="font-mono">
                          #{item.anchorId}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {item.facultyId && (
                      <button
                        type="button"
                        onClick={() => onOpenFaculties(item.facultyId, item.contentId)}
                        className="min-h-[36px] px-2.5 text-xs font-semibold text-[#0066D6] dark:text-[#7CC4FF] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>{isFa ? 'باز کردن درس' : 'Open lesson'}</span>
                      </button>
                    )}

                    {item.itemType === 'note' && !isEditing && (
                      <button
                        type="button"
                        data-testid={`edit-note-btn-${item.contentId}`}
                        onClick={() => {
                          setEditingNoteId(item.id);
                          setEditDraft(item.body);
                        }}
                        className="min-h-[36px] px-2.5 text-xs font-semibold hover:underline cursor-pointer whitespace-nowrap"
                      >
                        {isFa ? 'ویرایش' : 'Edit'}
                      </button>
                    )}

                    <button
                      type="button"
                      data-testid={
                        item.itemType === 'bookmark'
                          ? `delete-bookmark-btn-${item.contentId}`
                          : `delete-note-btn-${item.contentId}`
                      }
                      disabled={savingId === item.id}
                      onClick={() =>
                        void (item.itemType === 'bookmark'
                          ? handleRemoveBookmark(item)
                          : handleDeleteNote(item))
                      }
                      aria-label={
                        item.itemType === 'bookmark'
                          ? isFa
                            ? `حذف نشانک ${item.contentId}`
                            : `Remove bookmark ${item.contentId}`
                          : isFa
                            ? `حذف یادداشت ${item.contentId}`
                            : `Delete note ${item.contentId}`
                      }
                      className="min-h-[36px] px-2 text-xs font-semibold text-red-700 dark:text-red-300 hover:bg-red-500/10 rounded-lg inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{isFa ? 'حذف' : 'Delete'}</span>
                    </button>
                  </div>
                </div>

                {item.itemType === 'bookmark' && item.label && (
                  <p className="text-sm font-medium">{item.label}</p>
                )}

                {item.itemType === 'note' &&
                  (isEditing ? (
                    <div className="space-y-2">
                      <textarea
                        data-testid={`edit-note-textarea-${item.contentId}`}
                        rows={3}
                        value={editDraft}
                        onChange={(e) => setEditDraft(e.target.value)}
                        className={`w-full rounded-xl border p-3 text-base sm:text-sm focus-visible:outline-2 focus-visible:outline-[#0066D6] ${inputSurfaceClass}`}
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          data-testid={`save-note-btn-${item.contentId}`}
                          disabled={savingId === item.id}
                          onClick={() => void handleSaveEditedNote(item)}
                          className="min-h-[40px] px-4 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>{isFa ? 'ذخیرهٔ یادداشت' : 'Save note'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingNoteId(null)}
                          className="min-h-[40px] px-3 rounded-xl text-xs font-semibold cursor-pointer"
                        >
                          {isFa ? 'انصراف' : 'Cancel'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p
                      data-testid={`note-body-${item.contentId}`}
                      className="text-sm leading-relaxed whitespace-pre-wrap"
                    >
                      {item.body}
                    </p>
                  ))}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
