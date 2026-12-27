import type { Chapter, LangMode, Movie } from '../../contracts/app';
import { FA_CHAPTERS, FA_MOVIES, translateCategory } from '../../data/translations_fa';

export function formatBilingual(langMode: LangMode, fa: string, en: string): string {
  if (langMode === 'fa') return fa;
  if (langMode === 'en') return en;
  return `${fa} · ${en}`;
}

export function getModuleKey(chId: string, file: string, idx?: number): string {
  if (chId === 'ch12' && idx === 13) return 'ch12/m12_14_dup';
  return `${chId}/${file}`;
}

export function getChapterDisplay(ch: Chapter, langMode: LangMode) {
  const faName = FA_CHAPTERS[ch.id] || ch.title;
  const enTitle = ch.num !== null ? `Chapter ${ch.num}: ${ch.title}` : ch.title;
  const faTitle = ch.num !== null ? `فصل ${ch.num}: ${faName}` : faName;
  return {
    faShort: faName,
    enShort: ch.title,
    faTitle,
    enTitle,
    primaryTitle: langMode === 'en' ? enTitle : faTitle,
    secondaryTitle: langMode === 'bi' ? enTitle : '',
  };
}

export function getMovieDisplay(chId: string, movie: Movie, langMode: LangMode, idx?: number) {
  const isCh12Dup = chId === 'ch12' && idx === 13;
  const safeEnTitle =
    isCh12Dup || movie.title.trim() === ':'
      ? 'M12.14: Stress Element Orientation Sketching'
      : movie.title;
  const tr = isCh12Dup
    ? {
        title: 'M12.14: ترسیم المان تبدیل تنش',
        comment: 'ترسیم طرحواره‌های مناسب برای جهت‌گیری تنش‌های اصلی و بیشینه برش.',
      }
    : FA_MOVIES[`${chId}/${movie.file}`];

  const faTitle = tr ? tr.title : safeEnTitle;
  const faComment = tr ? tr.comment : movie.comment;
  const faCategory = translateCategory(movie.category);

  return {
    faTitle,
    enTitle: safeEnTitle,
    faComment,
    enComment: movie.comment,
    faCategory,
    enCategory: movie.category,
    primaryTitle: langMode === 'en' ? safeEnTitle : faTitle,
    secondaryTitle: langMode === 'bi' ? safeEnTitle : '',
    primaryComment: langMode === 'en' ? movie.comment : faComment,
    secondaryComment: langMode === 'bi' ? movie.comment : '',
    primaryCategory:
      langMode === 'bi'
        ? `${faCategory} · ${movie.category}`
        : langMode === 'en'
          ? movie.category
          : faCategory,
    actionLabel: formatBilingual(langMode, 'شروع ماژول', 'Open Module'),
  };
}
