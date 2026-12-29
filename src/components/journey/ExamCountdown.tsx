import React, { useRef, useState } from 'react';
import { CalendarDays, X } from 'lucide-react';
import { daysToExam, jalaliDate, jalaliDateFa, parseJalali, toPersianDigits } from '../../lib/journey/today';

type Props = { date?: string | null; now: Date; fa: boolean; save: (iso: string | null) => void };

export function ExamCountdown({ date, now, fa, save }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [value, setValue] = useState('');
  const [invalid, setInvalid] = useState(false);
  const days = daysToExam(date, now);
  const t = (a: string, b: string) => fa ? a : b;
  const label = days == null ? t('تاریخ کنکور', 'Set exam date')
    : days < 0 ? t('کنکور گذشته', 'Exam passed')
    : days === 0 ? t('امروز کنکور داری', 'Exam today')
    : t(days.toLocaleString('fa-IR') + ' روز تا کنکور', days + (days === 1 ? ' day to exam' : ' days to exam'));
  return <>
    <button className="jy-date" data-testid="exam-date" onClick={() => {
      setValue(date ? (fa ? jalaliDateFa(date) : jalaliDate(date)) : '');
      setInvalid(false);
      dialog.current?.showModal();
    }}><CalendarDays size={18}/>{label}</button>
    <dialog ref={dialog} className="jy-dialog" aria-labelledby="jy-date-title">
      <form onSubmit={event => {
        event.preventDefault();
        const iso = parseJalali(value);
        if (!iso) { setInvalid(true); return; }
        save(iso);
        dialog.current?.close();
      }}>
        <div><h2 id="jy-date-title">{t('تاریخ کنکور', 'Exam date')}</h2>
          <button type="button" aria-label={t('بستن', 'Close')} onClick={() => dialog.current?.close()}><X/></button>
        </div>
        <label>{t('تاریخ شمسی را به ترتیب سال، ماه و روز وارد کن.', 'Enter the Solar Hijri year, month and day.')}
          <input dir="ltr" value={value} inputMode="numeric" placeholder={t('۱۴۰۶/۰۲/۱۰', '1406/02/10')} maxLength={10}
            onChange={event => {
              const raw = event.target.value;
              const next = raw.length > value.length && /^[0-9۰-۹٠-٩]{4}(\/[0-9۰-۹٠-٩]{2})?$/.test(raw) ? raw + '/' : raw;
              setValue(fa ? toPersianDigits(next) : next);
              setInvalid(false);
            }}/>
        </label>
        {invalid && <p role="alert">{t('تاریخ شمسی معتبر وارد کن.', 'Enter a valid Persian date.')}</p>}
        <div>
          <button className="jy-save" type="submit">{t('ذخیره', 'Save')}</button>
          {date && <button type="button" onClick={() => { save(null); dialog.current?.close(); }}>{t('حذف تاریخ', 'Clear date')}</button>}
        </div>
      </form>
    </dialog>
  </>;
}
