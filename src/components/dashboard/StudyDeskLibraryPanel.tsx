import React, { useCallback, useEffect, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  FileText,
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
} from '../../platform/account_api';
import { useAccountSession } from '../account/AccountSessionContext';

export interface StudyDeskLibraryPanelProps {
  langMode: LangMode;
  isSepia: boolean;
  surfaceCardClass: string;
  mutedTextClass: string;
  onOpenFaculties: (facId?: string | null, lessonId?: string | null) => void;
  onOpenMigrationWizard: (tab?: 'local' | 'json' | 'history') => void;
}

export const StudyDeskLibraryPanel: React.FC<StudyDeskLibraryPanelProps> = ({
  langMode,
  isSepia,
  surfaceCardClass,
  mutedTextClass,
  onOpenFaculties,
  onOpenMigrationWizard,
}) => {
  const { status, summary, saveBookmark, saveNote, deleteNoteById } = useAccountSession();
  const isFa = langMode !== 'en';
  const locale = isFa ? 'fa-IR' : 'en-US';
  const fmtNum = (n: number) => n.toLocaleString(locale);

  const [query, setQuery] = useState('');
  const [facultyFilter, setFacultyFilter] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | 'bookmark' | 'note'>('all');
  const [items, setItems] = useState<LibraryItemDto[]>([]);
  const [counts, setCounts] = useState({ bookmarks: 0, notes: 0 });
  const [loading, setLoading] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const fetchFiltered = useCallback(async () => {
    if (status !== 'signed_in') {
      setItems([]);
      return;
    }
    setLoading(true);
    const res = await apiGetLibraryItems({
      q: query.trim() || undefined,
      faculty: facultyFilter || undefined,
      kind: kindFilter,
      limit: 50,
    });
    setLoading(false);
    if (res.ok) {
      setItems(res.data.items);
      setCounts(res.data.counts);
    }
  }, [status, query, facultyFilter, kindFilter]);

  // Re-fetch when filters change or when summary counts change (e.g., after import/rollback)
  useEffect(() => {
    if (status !== 'signed_in') return;
    const timer = window.setTimeout(() => {
      void fetchFiltered();
    }, 150);
    return () => window.clearTimeout(timer);
  }, [status, fetchFiltered, summary?.counts.bookmarksCount, summary?.counts.notesCount]);

  if (status !== 'signed_in') return null;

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
        res.conflictPreserved
          ? isFa
            ? 'تداخل نسخه تشخیص داده شد و هر دو نسخهٔ یادداشت حفظ شدند.'
            : 'Version conflict detected; both copies were preserved.'
          : isFa
            ? 'یادداشت در حساب شما به‌روزرسانی شد.'
            : 'Note updated in your account.'
      );
      await fetchFiltered();
    }
  };

  const handleDeleteNote = async (item: LibraryItemDto) => {
    setSavingId(item.id);
    setActionNotice(null);
    const res = await deleteNoteById(item.id);
    setSavingId(null);
    if (res.ok) {
      setActionNotice(isFa ? 'یادداشت حذف شد.' : 'Note removed.');
      await fetchFiltered();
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
      setActionNotice(isFa ? 'نشانک حذف شد.' : 'Bookmark removed.');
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
              ? `${fmtNum(counts.bookmarks)} نشان‌شده · ${fmtNum(counts.notes)} یادداشت خصوصی (همگام‌سازی‌شده در حساب)`
              : `${fmtNum(counts.bookmarks)} bookmarks · ${fmtNum(counts.notes)} private notes (synced to your account)`}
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
      {loading ? (
        <p className={`text-sm py-4 ${mutedTextClass}`}>
          {isFa ? 'در حال بارگذاری کتابخانهٔ شخصی...' : 'Loading personal library...'}
        </p>
      ) : items.length === 0 ? (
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
          {items.map((item) => {
            const fac = item.facultyId ? getHomeFacultyLiteById(item.facultyId) : undefined;
            const isEditing = editingNoteId === item.id;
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
                        : item.conflictParentId
                          ? isFa
                            ? 'نسخهٔ تداخل یادداشت (حفظ‌شده)'
                            : 'Preserved conflict copy'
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

                    {item.itemType === 'note' && !item.conflictParentId && !isEditing && (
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
