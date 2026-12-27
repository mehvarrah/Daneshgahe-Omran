import { useJourneyOwner } from './useJourneyOwner';
import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileWarning,
  Globe,
  PlusCircle,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  ARSHAD_1264_EXAMS,
  type ArshadExamYear,
} from '../../data/arshad/arshad_1264_exams';
import { toLocaleDigits } from '../../lib/journey/arshad_1264_engine';
import {
  addAuditReviewNote,
  getKeyAlignmentLabel,
  getScientificStatusLabel,
  readAuditReviewNotes,
  removeAuditReviewNote,
  runFullArshadScientificAudit,
  type AuditNoteCategory,
  type AuditReviewNote,
} from '../../lib/journey/arshad_scientific_audit';
import { RichMathText } from '../lesson/TextbookMath';

interface ArshadScientificAuditHubProps {
  fa: boolean;
  onSelectYear: (year: ArshadExamYear['year']) => void;
}

type PilotFilter = 'all' | 'verified' | 'discrepancy_flagged';

export const ArshadScientificAuditHub: React.FC<ArshadScientificAuditHubProps> = ({
  fa,
  onSelectYear,
}) => {
  const owner = useJourneyOwner();
  const t = (faText: string, enText: string) => (fa ? faText : enText);
  const num = (val: number | string) => toLocaleDigits(val, fa);

  const report = useMemo(() => runFullArshadScientificAudit(), []);

  const [pilotFilter, setPilotFilter] = useState<PilotFilter>('all');
  const [notes, setNotes] = useState<AuditReviewNote[]>(() => readAuditReviewNotes(owner));
  const [noteYear, setNoteYear] = useState<number>(1405);
  const [noteQuestionNumber, setNoteQuestionNumber] = useState<string>('65');
  const [noteCategory, setNoteCategory] = useState<AuditNoteCategory>('discrepancy');
  const [noteBookletRef, setNoteBookletRef] = useState<string>('');
  const [noteText, setNoteText] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);

  const filteredPilotItems = useMemo(() => {
    if (pilotFilter === 'all') return report.pilotItems;
    return report.pilotItems.filter((item) => item.scientificStatus === pilotFilter);
  }, [report.pilotItems, pilotFilter]);

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedQ = Number(noteQuestionNumber);
    if (!Number.isInteger(parsedQ) || parsedQ < 1 || parsedQ > 200) {
      setFormError(t('شماره سؤال معتبر بین ۱ تا ۲۰۰ وارد کنید.', 'Enter a valid question number (1–200).'));
      return;
    }
    if (noteBookletRef.trim().length < 2) {
      setFormError(t('ارجاع صفحه یا شماره دفترچه را وارد کنید.', 'Provide a booklet page or code reference.'));
      return;
    }
    if (noteText.trim().length < 5) {
      setFormError(t('توضیح مهندسی مغایرت یا اصلاح را بنویسید.', 'Provide an engineering reason (min 5 chars).'));
      return;
    }

    const next = addAuditReviewNote(notes, {
      questionId: `q_${noteYear}_${parsedQ}`,
      year: noteYear,
      questionNumber: parsedQ,
      category: noteCategory,
      bookletRef: noteBookletRef.trim(),
      note: noteText.trim(),
    }, owner);
    setNotes(next);
    setNoteBookletRef('');
    setNoteText('');
    setFormError(null);
  };

  const handleDeleteNote = (noteId: string) => {
    setNotes(removeAuditReviewNote(notes, noteId, owner));
  };

  const difficultyLabel = (d: 'easy' | 'medium' | 'hard') => {
    if (d === 'easy') return t('آسان', 'Easy');
    if (d === 'medium') return t('متوسط', 'Medium');
    return t('سخت', 'Hard');
  };

  const categoryLabel = (c: AuditNoteCategory) => {
    switch (c) {
      case 'discrepancy':
        return t('مغایرت علمی / عددی', 'Scientific Discrepancy');
      case 'errata':
        return t('اصلاحیه چاپی دفترچه', 'Booklet Errata');
      case 'translation':
        return t('وضعیت ترجمه', 'Translation Note');
      case 'verified_note':
        return t('تأیید مستقل داور', 'Independent Sign-off');
    }
  };

  return (
    <div className="space-y-5" data-testid="arshad-scientific-audit-hub">
      {/* Phase 7 Header & 4-Card Package Report */}
      <section
        className="rounded-[24px] border border-[#D5E3EE] bg-white p-5 shadow-[0_6px_20px_rgba(20,50,75,0.04)] dark:border-[#244766] dark:bg-[#102B42]"
        data-testid="arshad-audit-summary"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D5E3EE] pb-4 dark:border-[#244766]">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0066D6] dark:text-[#64B5FF]">
              <ClipboardCheck className="h-4 w-4" />
              <span>
                {t(
                  'فاز ۷ · گزارش پایش اعتبار علمی بانک ارشد عمران (کد ۱۲۶۴)',
                  'Phase 7 · Civil M.Sc. (Code 1264) Scientific Validity Audit'
                )}
              </span>
            </div>
            <h3 className="text-lg font-extrabold text-[#102B42] dark:text-white sm:text-xl">
              {t(
                'جداسازی تطبیق کلید رسمی از تأیید علمی راه‌حل‌ها + پوشش کامل ۱۳۹۴ تا ۱۴۰۵',
                'Separating Official Key Alignment from Scientific Solution Verification (1394–1405)'
              )}
            </h3>
            <p className="text-xs font-medium leading-6 text-[#516b7e] dark:text-[#9AC0DC]">
              {t(
                'وجود متن پاسخ تشریحی به‌تنهایی برای «تأیید علمی» کافی نیست؛ هر سؤال تنها پس از کنترل مستقل صفحه، شکل، ۴ گزینه، محاسبه، یکا و کلید نهایی سنجش وضعیت «تأییدشدهٔ علمی» یا «مغایرت ثبت‌شده» می‌گیرد.',
                'Having written solution text does NOT grant scientific verification; each item requires independent calculation, page/figure check, SI unit check, and official key check.'
              )}
            </p>
          </div>
          <span className="rounded-xl border border-[#D5E3EE] bg-[#F2F6FA] px-3 py-1.5 text-[11px] font-extrabold text-[#102B42] tabular-nums dark:border-[#244766] dark:bg-[#173B59] dark:text-[#E6EDF3]">
            {t(
              `بانک تشریحی استخراج‌شده: ${num(report.overallAll12Years.extractedCount)} / ${num(report.overallAll12Years.totalQuestions)} سؤال (۱۳۹۴–۱۴۰۵)`,
              `Extracted Bank: ${report.overallAll12Years.extractedCount}/${report.overallAll12Years.totalQuestions} Qs (1394–1405)`
            )}
          </span>
        </div>

        {/* Mandatory 4-metric Phase 7 Report */}
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#D5E3EE] bg-[#F2F6FA] p-4 dark:border-[#244766] dark:bg-[#173B59]">
            <div className="text-xs font-bold text-[#516b7e] dark:text-[#9AC0DC]">
              {t('بررسی‌شدهٔ علمی (بستهٔ نمونه)', 'Scientifically Reviewed')}
            </div>
            <div
              className="mt-1.5 text-2xl font-black text-[#0066D6] tabular-nums dark:text-[#64B5FF]"
              data-testid="audit-metric-reviewed"
            >
              {num(report.overall1400_1405.scientificallyReviewed)}
            </div>
            <div className="mt-1 text-[11px] font-semibold text-[#516b7e] dark:text-[#9AC0DC]">
              {t('۱۴۰۵ خاک و پی (سؤال ۵۶–۷۰)', '1405 Geotech (Q56–Q70)')}
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-50/70 p-4 dark:border-emerald-500/30 dark:bg-emerald-950/30">
            <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
              {t('تأییدشدهٔ علمی', 'Scientifically Verified')}
            </div>
            <div
              className="mt-1.5 text-2xl font-black text-emerald-700 tabular-nums dark:text-emerald-300"
              data-testid="audit-metric-verified"
            >
              {num(report.overall1400_1405.scientificallyVerified)}
            </div>
            <div className="mt-1 text-[11px] font-semibold text-emerald-800/80 dark:text-emerald-300/80">
              {t('محاسبه مستقل + یکا + کلید نهایی', 'Independent calc + SI + final key')}
            </div>
          </div>

          <div className="rounded-2xl border border-[#f59e0b]/60 bg-[#fff5df] p-4 dark:border-[#b45309] dark:bg-[#45351c]">
            <div className="text-xs font-bold text-[#98500e] dark:text-[#ffd78b]">
              {t('متناقض / در صف اصلاح', 'Discrepancies Flagged')}
            </div>
            <div
              className="mt-1.5 text-2xl font-black text-[#b45309] tabular-nums dark:text-[#fcd34d]"
              data-testid="audit-metric-discrepancies"
            >
              {num(report.overall1400_1405.discrepancyFlagged)}
            </div>
            <div className="mt-1 text-[11px] font-semibold text-[#98500e]/85 dark:text-[#ffd78b]/85">
              {t('سؤال ۶۵ (خطای چاپی) و سؤال ۶۸ (تخلخل)', 'Q65 (print typo) & Q68 (porosity)')}
            </div>
          </div>

          <div className="rounded-2xl border border-[#D5E3EE] bg-[#F8FAFC] p-4 dark:border-[#244766] dark:bg-[#13314B]">
            <div className="text-xs font-bold text-[#516b7e] dark:text-[#9AC0DC]">
              {t('باقی‌مانده در صف پایش علمی', 'Remaining Unreviewed')}
            </div>
            <div
              className="mt-1.5 text-2xl font-black text-[#102B42] tabular-nums dark:text-white"
              data-testid="audit-metric-remaining"
            >
              {num(report.overallAll12Years.scientificallyRemaining)}
            </div>
            <div className="mt-1 text-[11px] font-semibold text-[#516b7e] dark:text-[#9AC0DC]">
              {t(
                `از ${num(report.overallAll12Years.extractedCount)} سؤال استخراج‌شده (۱۳۹۴–۱۴۰۵)`,
                `Of ${report.overallAll12Years.extractedCount} extracted Qs (1394–1405)`
              )}
            </div>
          </div>
        </div>

        {/* Two-column Honesty & Transparency Disclosures */}
        <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#D5E3EE] bg-[#F8FAFC] p-4 dark:border-[#244766] dark:bg-[#13314B]">
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#102B42] dark:text-white">
              <Scale className="h-4 w-4 text-[#0066D6] dark:text-[#64B5FF]" />
              <span>
                {t(
                  'تفکیک «تطبیق کلید» از «تأیید علمی راه‌حل» (۱۲ دوره)',
                  'Key Status vs. Scientific Verification (12 Years)'
                )}
              </span>
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs font-semibold leading-6 text-[#516b7e] dark:text-[#9AC0DC]">
              <li>
                •{' '}
                {t(
                  `۱۴۰۴–۱۴۰۵: ${num(report.overallAll12Years.keyMatchedFinal)} سؤال منطبق با کلید نهایی سنجش (${num(report.overallAll12Years.keyMismatchCount)} مغایرت کلید).`,
                  `1404–1405: ${report.overallAll12Years.keyMatchedFinal} Qs matched against final Sanjesh keys (${report.overallAll12Years.keyMismatchCount} mismatches).`
                )}
              </li>
              <li>
                •{' '}
                {t(
                  `۱۴۰۰–۱۴۰۳: ${num(report.overallAll12Years.keyMatchedPreliminary)} سؤال منطبق با کلید اولیه سنجش (نیازمند کنترل نهایی و پایش علمی بسته‌ای).`,
                  `1400–1403: ${report.overallAll12Years.keyMatchedPreliminary} Qs matched against preliminary Sanjesh keys.`
                )}
              </li>
              <li>
                •{' '}
                {t(
                  `۱۳۹۴–۱۳۹۹: ${num(report.overall1394_1399.extractedTextCount)} از ${num(report.overall1394_1399.totalBookletQuestions)} سؤال استخراج و مستقیماً از روی دفترچه رسمی حل شده‌اند (کلیدهای PDF قدیمی ناقص بودند) — هر ${num(report.overall1394_1399.connectedSubjectsCount)} درس به دانشکده‌ها و ۳۶ گام جدید مسیر یادگیری متصل شدند.`,
                  `1394–1399: ${report.overall1394_1399.extractedTextCount}/${report.overall1394_1399.totalBookletQuestions} Qs extracted & solved directly from official booklets (legacy PDF keys were partial) — all ${report.overall1394_1399.connectedSubjectsCount} slices linked to Faculties & 36 Journey missions.`
                )}
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-[#D5E3EE] bg-[#F8FAFC] p-4 dark:border-[#244766] dark:bg-[#13314B]">
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#102B42] dark:text-white">
              <Globe className="h-4 w-4 text-[#0066D6] dark:text-[#64B5FF]" />
              <span>
                {t(
                  `گزارش صادقانهٔ وضعیت زبان و ترجمه (${num(report.overallAll12Years.extractedCount)} سؤال)`,
                  `Honest Language & Translation Disclosure (${report.overallAll12Years.extractedCount} Qs)`
                )}
              </span>
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs font-semibold leading-6 text-[#516b7e] dark:text-[#9AC0DC]">
              <li>
                •{' '}
                {t(
                  `دروس تخصصی (${num(report.overallAll12Years.faOnlyCount)} سؤال): صورت سؤال، گزینه‌ها و پاسخ تشریحی فعلاً فقط به زبان فارسی موجود است (fa_only).`,
                  `Technical subjects (${report.overallAll12Years.faOnlyCount} Qs): stems, options, and solutions are currently Persian-only (fa_only).`
                )}
              </li>
              <li>
                •{' '}
                {t(
                  `زبان تخصصی (${num(report.overallAll12Years.enStemFaSolutionCount)} سؤال): صورت سؤال و گزینه‌ها انگلیسی رسمی دفترچه و پاسخ تشریحی فارسی است (en_stem_fa_solution).`,
                  `Engineering English (${report.overallAll12Years.enStemFaSolutionCount} Qs): official English stems/options with Persian step-by-step solutions.`
                )}
              </li>
              <li>
                •{' '}
                {t(
                  `پاسخ دوزبانهٔ واقعی: ${num(report.overallAll12Years.bilingualCount)} از ${num(report.overallAll12Years.extractedCount)} — در حالت انگلیسی سامانه به‌صورت شفاف «فقط فارسی» نمایش داده می‌شود تا کاربر گمراه نشود.`,
                  `True English-translated solutions: ${report.overallAll12Years.bilingualCount}/${report.overallAll12Years.extractedCount} — English UI explicitly discloses Persian-only solutions.`
                )}
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 12-Year Archive Coverage & Faculty Bridge Table */}
      <section
        className="rounded-[24px] border border-[#D5E3EE] bg-white p-5 shadow-[0_5px_18px_rgba(20,50,75,0.03)] dark:border-[#244766] dark:bg-[#102B42]"
        data-testid="arshad-audit-year-table"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-base font-extrabold text-[#102B42] dark:text-white">
              {t(
                'جدول شفافیت ۱۲ سالهٔ آرشیو کنکور (۱۴۰۵ تا ۱۳۹۴) و اتصال به دانشکده‌ها',
                '12-Year Archive Coverage Ledger (1405–1394) & Faculty Connections'
              )}
            </h4>
            <p className="text-xs font-medium text-[#516b7e] dark:text-[#9AC0DC]">
              {t(
                'برای ورود مستقیم به هر سال (شامل پل دانشکده و مسیر یادگیری سال‌های ۱۳۹۴ تا ۱۳۹۹) روی دکمهٔ هر ردیف بزنید.',
                'Jump into any exam year (including the 1394–1399 Faculty & Learning Journey bridge).'
              )}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[#D5E3EE] dark:border-[#244766]">
          <table className="w-full min-w-[740px] border-collapse text-start text-xs">
            <thead>
              <tr className="border-b border-[#D5E3EE] bg-[#F2F6FA] text-[#516b7e] dark:border-[#244766] dark:bg-[#173B59] dark:text-[#9AC0DC]">
                <th className="px-3 py-2.5 text-start font-extrabold">{t('سال / کد', 'Year / Code')}</th>
                <th className="px-3 py-2.5 text-start font-extrabold">{t('کلید سنجش', 'Sanjesh Key')}</th>
                <th className="px-3 py-2.5 text-start font-extrabold">{t('سؤال (کلیددار / کل)', 'Keyed / Total')}</th>
                <th className="px-3 py-2.5 text-start font-extrabold">{t('متن تشریحی', 'Extracted Text')}</th>
                <th className="px-3 py-2.5 text-start font-extrabold">{t('پایش علمی', 'Scientific Audit')}</th>
                <th className="px-3 py-2.5 text-start font-extrabold">{t('اتصال به دانشکده و مسیر', 'Faculty & Journey')}</th>
                <th className="px-3 py-2.5 text-end font-extrabold">{t('باز کردن', 'Open')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef4f7] dark:divide-[#1e3952]">
              {report.perYear.map((row) => (
                <tr
                  key={row.year}
                  className="bg-white transition-colors hover:bg-[#F8FAFC] dark:bg-[#102B42] dark:hover:bg-[#13314B]"
                >
                  <td className="px-3 py-2.5 font-extrabold text-[#102B42] tabular-nums dark:text-white">
                    {num(row.year)}{' '}
                    <span className="font-semibold text-[#516b7e] dark:text-[#9AC0DC]">
                      ({row.bookletCode})
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <span
                      className={`inline-flex rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                        row.keyStatus === 'final'
                          ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                          : row.keyStatus === 'solved_from_booklet'
                            ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                            : 'bg-sky-500/15 text-sky-800 dark:text-sky-300'
                      }`}
                    >
                      {row.keyStatus === 'final'
                        ? t('کلید نهایی', 'Final Key')
                        : row.keyStatus === 'solved_from_booklet'
                          ? t('حل‌شده از دفترچه', 'Solved from Booklet')
                          : t('کلید اولیه', 'Preliminary')}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 font-bold tabular-nums text-[#102B42] dark:text-[#E6EDF3]">
                    {num(row.keyedInPdf)} / {num(row.totalQuestions)}
                    {row.missingInPdf > 0 && (
                      <span className="ms-1 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                        ({num(row.missingInPdf)} {t('خالی در PDF', 'blank')})
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 font-bold tabular-nums">
                    {row.hasExtractedText ? (
                      <span className="text-emerald-700 dark:text-emerald-300">
                        {t(`${num(row.extractedCount)} سؤال کامل`, `${row.extractedCount} Full Qs`)}
                      </span>
                    ) : (
                      <span className="text-[#516b7e] dark:text-[#9AC0DC]">
                        {t('دفترچه PDF + پاسخبرگ ۳:۱', 'PDF + 3:1 Sheet')}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums">
                    {row.scientificallyReviewed > 0 ? (
                      <span className="font-extrabold text-[#0066D6] dark:text-[#64B5FF]">
                        {t(
                          `${num(row.scientificallyVerified)} تأیید · ${num(row.discrepancyFlagged)} مغایرت · ${num(row.scientificallyRemaining)} باقی‌مانده`,
                          `${row.scientificallyVerified} ok · ${row.discrepancyFlagged} flagged · ${row.scientificallyRemaining} left`
                        )}
                      </span>
                    ) : row.hasExtractedText ? (
                      <span className="text-[#516b7e] dark:text-[#9AC0DC]">
                        {t(`${num(row.scientificallyRemaining)} در صف پایش`, `${row.scientificallyRemaining} pending`)}
                      </span>
                    ) : (
                      <span className="text-[#516b7e] dark:text-[#9AC0DC]">
                        {t('ارجاع به دفترچه PDF', 'PDF Reference')}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      {t(
                        `${num(row.facultyConnectedSubjects)}/۶ درس متصل`,
                        `${row.facultyConnectedSubjects}/6 Linked`
                      )}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-end">
                    <button
                      type="button"
                      onClick={() => onSelectYear(row.year)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#D5E3EE] bg-[#F2F6FA] px-2.5 py-1 text-[11px] font-extrabold text-[#0066D6] transition-colors hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#173B59] dark:text-[#64B5FF]"
                    >
                      <span>{t('مشاهده', 'Open')}</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Pilot Deep-Audit Package: 1405 Geotech (Q56–Q70) */}
      <section
        className="rounded-[24px] border border-[#D5E3EE] bg-white p-5 shadow-[0_5px_18px_rgba(20,50,75,0.03)] dark:border-[#244766] dark:bg-[#102B42]"
        data-testid="arshad-audit-pilot-list"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D5E3EE] pb-3.5 dark:border-[#244766]">
          <div>
            <h4 className="text-base font-extrabold text-[#102B42] dark:text-white">
              {fa ? report.pilotMeta.title[0] : report.pilotMeta.title[1]}
            </h4>
            <p className="mt-0.5 text-xs font-medium text-[#516b7e] dark:text-[#9AC0DC]">
              {t(
                'تمامی ۱۱ فیلد اجباری فاز ۷ برای هر ۱۵ سؤال ثبت شده است: شماره، صفحه، شکل، ۴ گزینه، تطبیق کلید، وضعیت علمی جداگانه، محاسبه مستقل، یکا، زبان، دشواری، زمان، لینک درس و فرمول.',
                'All 11 mandatory Phase 7 audit fields recorded per item: Q#, page, figure, 4 options, key match, independent scientific status, calculation, SI units, language, difficulty, target time, lesson & formula.'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              data-testid="audit-filter-all"
              onClick={() => setPilotFilter('all')}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                pilotFilter === 'all'
                  ? 'border-[#0066D6] bg-[#173B59] text-white dark:border-[#64B5FF] dark:bg-[#1F4E75]'
                  : 'border-[#D5E3EE] bg-[#F2F6FA] text-[#516b7e] dark:border-[#244766] dark:bg-[#13314B] dark:text-[#9AC0DC]'
              }`}
            >
              {t(`همه (${num(report.pilotSummary.total)})`, `All (${report.pilotSummary.total})`)}
            </button>
            <button
              type="button"
              data-testid="audit-filter-verified"
              onClick={() => setPilotFilter('verified')}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                pilotFilter === 'verified'
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-[#D5E3EE] bg-[#F2F6FA] text-[#516b7e] dark:border-[#244766] dark:bg-[#13314B] dark:text-[#9AC0DC]'
              }`}
            >
              {t(`تأییدشده (${num(report.pilotSummary.verified)})`, `Verified (${report.pilotSummary.verified})`)}
            </button>
            <button
              type="button"
              data-testid="audit-filter-discrepancy"
              onClick={() => setPilotFilter('discrepancy_flagged')}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                pilotFilter === 'discrepancy_flagged'
                  ? 'border-[#b45309] bg-[#b45309] text-white'
                  : 'border-[#D5E3EE] bg-[#F2F6FA] text-[#516b7e] dark:border-[#244766] dark:bg-[#13314B] dark:text-[#9AC0DC]'
              }`}
            >
              {t(
                `متناقض (${num(report.pilotSummary.discrepancyFlagged)})`,
                `Discrepancies (${report.pilotSummary.discrepancyFlagged})`
              )}
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {filteredPilotItems.map((item) => {
            const isDiscrepancy = item.scientificStatus === 'discrepancy_flagged';
            return (
              <article
                key={item.questionId}
                data-testid={`audit-pilot-card-${item.questionId}`}
                className={`rounded-2xl border p-4 ${
                  isDiscrepancy
                    ? 'border-[#f59e0b]/60 bg-[#fff9ec] dark:border-[#b45309] dark:bg-[#3a2a12]'
                    : 'border-[#D5E3EE] bg-[#F8FAFC] dark:border-[#244766] dark:bg-[#13314B]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D5E3EE]/70 pb-2.5 dark:border-[#244766]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-[#173B59] px-2.5 py-1 text-xs font-extrabold text-white tabular-nums dark:bg-[#1F4E75]">
                      {t(`سؤال ${num(item.questionNumber)}`, `Q${item.questionNumber}`)}
                    </span>
                    <span className="text-[11px] font-bold text-[#516b7e] tabular-nums dark:text-[#9AC0DC]">
                      {t(
                        `دفترچه ${item.bookletCode} · صفحه ${num(item.pdfPage)} · ${item.hasFigure ? 'دارای شکل' : 'بدون شکل'} · ۴ گزینه کنترل‌شده`,
                        `${item.bookletCode} · p.${item.pdfPage} · ${item.hasFigure ? 'Figure' : 'No Figure'} · 4/4 Options`
                      )}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-sky-500/15 px-2.5 py-1 text-[11px] font-extrabold text-sky-900 dark:text-sky-200">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>
                        {getKeyAlignmentLabel(item.keyAlignmentStatus, fa)} ({t(`گزینه ${num(item.officialKey)}`, `Opt ${item.officialKey}`)})
                      </span>
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-extrabold ${
                        isDiscrepancy
                          ? 'border border-[#f59e0b]/60 bg-[#fff5df] text-[#98500e] dark:border-[#b45309] dark:bg-[#45351c] dark:text-[#ffd78b]'
                          : 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                      }`}
                    >
                      {isDiscrepancy ? (
                        <ShieldAlert className="h-3.5 w-3.5" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      )}
                      <span>{getScientificStatusLabel(item.scientificStatus, fa)}</span>
                    </span>
                  </div>
                </div>

                {item.promptFa && (
                  <div className="mt-2.5 text-xs font-bold leading-7 text-[#102B42] dark:text-white">
                    <RichMathText text={item.promptFa} />
                  </div>
                )}

                {isDiscrepancy && item.discrepancyReasonFa && (
                  <div className="mt-2.5 flex items-start gap-2 rounded-xl border border-[#f59e0b]/60 bg-[#fff5df] p-3 text-xs font-bold leading-6 text-[#92400e] dark:border-[#b45309] dark:bg-[#45351c] dark:text-[#ffd78b]">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#b45309] dark:text-[#fbbf24]" />
                    <div className="space-y-0.5">
                      <div>
                        {t('ارجاع دفترچه:', 'Booklet Ref:')}{' '}
                        <span className="font-extrabold">
                          {fa ? item.discrepancyRefFa : item.discrepancyRefEn}
                        </span>
                      </div>
                      <div>{fa ? item.discrepancyReasonFa : item.discrepancyReasonEn}</div>
                    </div>
                  </div>
                )}

                <div className="mt-2.5 rounded-xl border border-[#D5E3EE] bg-white p-3 text-xs leading-6 text-[#102B42] dark:border-[#244766] dark:bg-[#102B42] dark:text-[#E6EDF3]">
                  <span className="font-extrabold text-[#0066D6] dark:text-[#64B5FF]">
                    {t('محاسبه و کنترل مستقل:', 'Independent Verification:')}{' '}
                  </span>
                  <span>{fa ? item.independentCalculationFa : item.independentCalculationEn}</span>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-[#516b7e] dark:text-[#9AC0DC]">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span>
                      {t('یکاها:', 'Units:')} <strong dir="ltr">{item.units}</strong>
                    </span>
                    <span>
                      {t('زبان:', 'Lang:')}{' '}
                      <strong>{t('فقط فارسی (fa_only)', 'Persian only (fa_only)')}</strong>
                    </span>
                    <span>
                      {t('دشواری:', 'Difficulty:')} <strong>{difficultyLabel(item.difficulty)}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="h-3 w-3" />
                      {t(`زمان هدف: ${num(item.targetSeconds)} ثانیه`, `Target: ${item.targetSeconds}s`)}
                    </span>
                    {item.figureRef && (
                      <span className="text-[#0066D6] dark:text-[#64B5FF]">{item.figureRef}</span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {item.formulas.map((f) => (
                      <span
                        key={f.id}
                        className="rounded-lg border border-[#D5E3EE] bg-white px-2.5 py-1 text-[10px] font-bold text-[#102B42] dark:border-[#244766] dark:bg-[#102B42] dark:text-[#E6EDF3]"
                      >
                        {f.title}
                      </span>
                    ))}
                    <a
                      href={item.lessonUrl}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#0066D6]/35 bg-[#E5F2FF] px-2.5 py-1 text-[11px] font-extrabold text-[#0066D6] transition-colors hover:bg-[#D0E7FF] dark:border-[#64B5FF]/35 dark:bg-[#173B59] dark:text-[#64B5FF]"
                    >
                      <BookOpen className="h-3 w-3" />
                      <span>
                        {fa
                          ? `${item.facultyCode} · ${item.lessonTitleFa}`
                          : `${item.facultyCode} · ${item.lessonTitleEn}`}
                      </span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Discrepancy & Reviewer Queue (Persistent in localStorage) */}
      <section
        className="rounded-[24px] border border-[#D5E3EE] bg-white p-5 shadow-[0_5px_18px_rgba(20,50,75,0.03)] dark:border-[#244766] dark:bg-[#102B42]"
        data-testid="arshad-audit-notes"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D5E3EE] pb-3 dark:border-[#244766]">
          <div className="flex items-center gap-2">
            <FileWarning className="h-4 w-4 text-[#0066D6] dark:text-[#64B5FF]" />
            <h4 className="text-base font-extrabold text-[#102B42] dark:text-white">
              {t(
                'صف ثبت مغایرت و یادداشت داوری علمی (ذخیرهٔ ماندگار)',
                'Scientific Discrepancy & Reviewer Note Queue (Persistent)'
              )}
            </h4>
          </div>
          <span className="text-xs font-bold text-[#516b7e] tabular-nums dark:text-[#9AC0DC]">
            {t(`${num(notes.length)} یادداشت ثبت‌شده`, `${notes.length} logged notes`)}
          </span>
        </div>

        <form onSubmit={handleAddNote} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
          <label className="flex flex-col gap-1 text-xs font-bold text-[#516b7e] dark:text-[#9AC0DC] sm:col-span-2">
            <span>{t('سال کنکور', 'Year')}</span>
            <select
              value={noteYear}
              onChange={(e) => setNoteYear(Number(e.target.value))}
              data-testid="audit-note-year"
              className="rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-3 py-2 text-xs font-bold text-[#102B42] dark:border-[#244766] dark:bg-[#13314B] dark:text-white"
            >
              {ARSHAD_1264_EXAMS.map((ex) => (
                <option key={ex.year} value={ex.year}>
                  {num(ex.year)} ({ex.bookletCode})
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-bold text-[#516b7e] dark:text-[#9AC0DC] sm:col-span-2">
            <span>{t('شماره سؤال', 'Question #')}</span>
            <input
              type="number"
              min={1}
              max={200}
              value={noteQuestionNumber}
              onChange={(e) => setNoteQuestionNumber(e.target.value)}
              data-testid="audit-note-qnum"
              className="rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-3 py-2 text-xs font-bold text-[#102B42] tabular-nums dark:border-[#244766] dark:bg-[#13314B] dark:text-white"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-bold text-[#516b7e] dark:text-[#9AC0DC] sm:col-span-3">
            <span>{t('نوع گزارش', 'Category')}</span>
            <select
              value={noteCategory}
              onChange={(e) => setNoteCategory(e.target.value as AuditNoteCategory)}
              data-testid="audit-note-category"
              className="rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-3 py-2 text-xs font-bold text-[#102B42] dark:border-[#244766] dark:bg-[#13314B] dark:text-white"
            >
              <option value="discrepancy">{t('مغایرت علمی / عددی', 'Scientific Discrepancy')}</option>
              <option value="errata">{t('اصلاحیه چاپی دفترچه', 'Booklet Errata')}</option>
              <option value="translation">{t('وضعیت ترجمه', 'Translation Note')}</option>
              <option value="verified_note">{t('تأیید مستقل داور', 'Independent Sign-off')}</option>
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-bold text-[#516b7e] dark:text-[#9AC0DC] sm:col-span-5">
            <span>{t('ارجاع دقیق دفترچه (صفحه/شکل)', 'Booklet Reference (page/figure)')}</span>
            <input
              type="text"
              value={noteBookletRef}
              onChange={(e) => setNoteBookletRef(e.target.value)}
              placeholder={t('مثلاً: دفترچه 132A · صفحه ۱۵ · شکل سؤال ۶۵', 'e.g., Booklet 132A · p.15 · Fig Q65')}
              data-testid="audit-note-ref"
              className="rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#102B42] dark:border-[#244766] dark:bg-[#13314B] dark:text-white"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-bold text-[#516b7e] dark:text-[#9AC0DC] sm:col-span-9">
            <span>{t('دلیل مهندسی / نتیجهٔ کنترل مستقل', 'Engineering Rationale / Verification Result')}</span>
            <input
              type="text"
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder={t(
                'توضیح عددی، استاندارد مرجع یا اصلاحیه پیشنهادی را بنویسید...',
                'Enter numerical check, standard reference, or errata rationale...'
              )}
              data-testid="audit-note-text"
              className="rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#102B42] dark:border-[#244766] dark:bg-[#13314B] dark:text-white"
            />
          </label>

          <div className="flex items-end sm:col-span-3">
            <button
              type="submit"
              data-testid="audit-note-submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0066D6] px-4 py-2 text-xs font-extrabold text-white transition-colors hover:bg-[#02458F]"
            >
              <PlusCircle className="h-4 w-4" />
              <span>{t('ثبت در صف پایش', 'Log Review Note')}</span>
            </button>
          </div>
        </form>

        {formError && (
          <p className="mt-2 text-xs font-bold text-rose-600 dark:text-rose-400">{formError}</p>
        )}

        {notes.length > 0 && (
          <ul className="mt-4 space-y-2" data-testid="audit-notes-list">
            {notes.map((entry) => (
              <li
                key={entry.id}
                className="flex flex-wrap items-start justify-between gap-2 rounded-2xl border border-[#D5E3EE] bg-[#F8FAFC] px-3.5 py-2.5 text-xs dark:border-[#244766] dark:bg-[#13314B]"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#173B59] px-2 py-0.5 text-[11px] font-extrabold text-white tabular-nums dark:bg-[#1F4E75]">
                      {t(
                        `کنکور ${num(entry.year)} · سؤال ${num(entry.questionNumber)}`,
                        `${entry.year} · Q${entry.questionNumber}`
                      )}
                    </span>
                    <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-extrabold text-amber-900 dark:text-amber-200">
                      {categoryLabel(entry.category)}
                    </span>
                    <span className="font-bold text-[#516b7e] dark:text-[#9AC0DC]">
                      {entry.bookletRef}
                    </span>
                  </div>
                  <p className="font-semibold leading-6 text-[#102B42] dark:text-[#E6EDF3]">
                    {entry.note}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteNote(entry.id)}
                  aria-label={t('حذف یادداشت', 'Delete note')}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#D5E3EE] bg-white px-2 py-1 text-[11px] font-bold text-[#516b7e] transition-colors hover:border-rose-500 hover:text-rose-600 dark:border-[#244766] dark:bg-[#102B42] dark:text-[#9AC0DC]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{t('حذف', 'Remove')}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
