import React from 'react';
import { Check, Minus, Plus, RotateCcw } from 'lucide-react';
import {
  READER_FONTS, READER_FONT_SIZE_PRESETS, READER_PALETTES, READER_WIDTH_PRESETS,
  clampColumnWidth, clampFontSize, clampLineHeight, clampParagraphSpacing,
  getFontOption, readableReaderInk, type ReaderPalette,
} from '../../lib/reader/reader_mode_engine';
import { useAcademicReader } from './AcademicReaderContext';

const paperChoices = [
  { id: 'light', fa: 'روشن', en: 'Light' },
  { id: 'sepia', fa: 'کاغذی', en: 'Sepia' },
  { id: 'dark', fa: 'تیره', en: 'Dark' },
  { id: 'auto', fa: 'خودکار', en: 'Auto' },
] as const;

const button = 'min-h-11 rounded-xl border font-semibold text-sm cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-default';

interface SliderProps {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  unit?: string;
  onChange: (value: number) => void;
  en: boolean;
  palette: ReaderPalette;
}

function ReaderSlider({ id, label, value, min, max, step, unit, onChange, en, palette }: SliderProps) {
  const format = new Intl.NumberFormat(en ? 'en' : 'fa-IR', { maximumFractionDigits: 2 });
  const controlStyle = { color: palette.accent, background: palette.surface, borderColor: palette.border };
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2 font-semibold">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id} dir="ltr" style={{ color: palette.accent }}>{format.format(value)}{unit}</output>
      </div>
      <div dir="ltr" className="flex items-center gap-3">
        <button type="button" className={`${button} grid place-items-center size-11 shrink-0`} style={controlStyle}
          disabled={value <= min} aria-label={en ? `Decrease ${label}` : `کاهش ${label}`} onClick={() => onChange(value - step)}>
          <Minus size={19} aria-hidden="true" />
        </button>
        <input id={id} type="range" min={min} max={max} step={step < 1 ? 0.01 : step} value={value}
          onChange={event => onChange(Number(event.target.value))}
          className="flex-1 w-full min-w-0 h-11 cursor-pointer" style={{ accentColor: palette.accent }} />
        <button type="button" className={`${button} grid place-items-center size-11 shrink-0`} style={controlStyle}
          disabled={value >= max} aria-label={en ? `Increase ${label}` : `افزایش ${label}`} onClick={() => onChange(value + step)}>
          <Plus size={19} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

interface Props {
  en: boolean;
  palette: ReaderPalette;
  advanced: boolean;
  close: () => void;
}

export function ReaderPreferences({ en, palette, advanced, close }: Props) {
  const { settings, updateSettings, resetTypography, customContrast, palette: paper } = useAcademicReader();
  const font = getFontOption(settings.fontFamily);
  const control = (selected: boolean) => ({
    background: selected ? palette.accentSoft : palette.surface,
    color: selected ? palette.accent : palette.ink,
    borderColor: selected ? palette.accent : palette.border,
  });
  const primary = { background: palette.accent, color: palette.isDark ? '#0B1722' : '#FFFFFF' };
  const shared = { en, palette };

  if (!advanced) return (
    <div className="space-y-3">
      <div data-reader-preview="" dir={settings.direction === 'auto' ? (en ? 'ltr' : 'rtl') : settings.direction}
        className="rounded-2xl border px-3 py-2 text-center [overflow-wrap:anywhere]"
        style={{
          background: paper.surfaceRaised, color: paper.ink, borderColor: palette.border,
          fontFamily: font.cssStack, fontSize: settings.fontSizePx, lineHeight: settings.lineHeight,
          fontWeight: font.supportsWeight500 ? settings.fontWeight : 400,
        }}>
        {en ? 'Soil supports' : 'پی، بار سازه را'}<br />
        {en ? 'the footing.' : 'به خاک منتقل می‌کند.'}
      </div>

      <ReaderSlider {...shared} id="reader-size-range" label={en ? 'Text size' : 'اندازه متن'}
        value={settings.fontSizePx} unit=" px" min={14} max={32} step={1}
        onChange={px => updateSettings({ fontSizePx: clampFontSize(px) })} />
      <ReaderSlider {...shared} id="reader-lh-range" label={en ? 'Line spacing' : 'فاصله خطوط'}
        value={settings.lineHeight} unit=" ×" min={1.45} max={2.25} step={0.05}
        onChange={lh => updateSettings({ lineHeight: clampLineHeight(lh) })} />

      <fieldset className="space-y-1.5">
        <legend className="font-semibold">{en ? 'Page color' : 'رنگ صفحه'}</legend>
        <div className="grid grid-cols-4 gap-1.5">
          {paperChoices.map(option => {
            const active = option.id === settings.theme;
            const sample = option.id === 'auto' ? null : READER_PALETTES[option.id];
            return (
              <button type="button" key={option.id} aria-pressed={active} onClick={() => updateSettings({ theme: option.id })}
                className={`${button} flex flex-col items-center gap-1 py-1.5`} style={control(active)}>
                <span aria-hidden="true" className="rounded-full grid place-items-center size-7 border"
                  style={{ background: sample?.bg ?? 'linear-gradient(135deg,#FAF9F5 50%,#161A1E 50%)',
                    borderColor: palette.border, color: sample?.ink }}>
                  {active && <Check size={18} strokeWidth={3} className={sample ? '' : 'rounded-full bg-white text-[#174B7A]'} />}
                </span>
                {en ? option.en : option.fa}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="space-y-1.5">
        <legend className="font-semibold">{en ? 'Typeface' : 'قلم مطالعه'}</legend>
        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              { id: 'vazirmatn', fa: 'وزیرمتن', en: 'Vazirmatn', cls: 'font-preview-vazirmatn' },
              { id: 'mahin', fa: 'مهین', en: 'Mahin', cls: 'font-preview-mahin' },
              { id: 'iransansx', fa: 'ایران‌سنس', en: 'IRANSansX', cls: 'font-preview-iransansx' },
            ] as const
          ).map(opt => {
            const active = settings.fontFamily === opt.id;
            return (
              <button
                type="button"
                key={opt.id}
                aria-pressed={active}
                onClick={() => updateSettings({ fontFamily: opt.id })}
                className={`${button} ${opt.cls} px-1.5`}
                style={control(active)}
              >
                {en ? opt.en : opt.fa}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="grid grid-cols-2 gap-2 border-t pt-3" style={{ borderColor: palette.border }}>
        <button type="button" className={`${button} flex gap-1.5 items-center justify-center`} style={control(false)} onClick={resetTypography}>
          <RotateCcw size={16} aria-hidden="true" />{en ? 'Reset text' : 'متن پیش‌فرض'}
        </button>
        <button type="button" className="min-h-11 rounded-xl font-bold cursor-pointer" style={primary} onClick={close}>
          {en ? 'Done' : 'انجام شد'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      <section className="space-y-2.5">
        <label htmlFor="reader-font" className="font-bold">{en ? 'Typeface' : 'قلم مطالعه'}</label>
        <select id="reader-font" value={settings.fontFamily} style={{ ...control(false), fontFamily: font.cssStack }}
          onChange={e => updateSettings({ fontFamily: getFontOption(e.target.value as typeof settings.fontFamily).id })}
          className="block rounded-xl border px-2 min-h-12 w-full text-base">
          {READER_FONTS.map(f => <option key={f.id} value={f.id}>{en ? f.labelEn : f.labelFa}</option>)}
        </select>
        <p className="text-sm leading-6" style={{ color: palette.muted }}>{en ? font.noteEn : font.noteFa}</p>
        <div className="grid grid-cols-2 gap-2">
          {([400, 500] as const).map(w => {
            const active = (font.supportsWeight500 ? settings.fontWeight : 400) === w;
            return <button key={w} type="button" aria-pressed={active} disabled={w === 500 && !font.supportsWeight500}
              style={control(active)} className={button} onClick={() => updateSettings({ fontWeight: w })}>
              {w === 400 ? (en ? 'Regular' : 'معمولی') : (en ? 'Medium' : 'ضخیم‌تر')}
            </button>;
          })}
        </div>
        <div className="grid grid-cols-5 gap-1.5" role="group" aria-label={en ? 'Text size presets' : 'اندازه‌های آمادهٔ متن'}>
          {READER_FONT_SIZE_PRESETS.map(px => <button key={px} type="button" className={button}
            aria-pressed={settings.fontSizePx === px} style={control(settings.fontSizePx === px)}
            onClick={() => updateSettings({ fontSizePx: px })}>{px.toLocaleString(en ? 'en' : 'fa-IR')}</button>)}
        </div>
      </section>

      <fieldset className="space-y-3">
        <legend className="font-bold">{en ? 'Custom colors' : 'رنگ دلخواه'}</legend>
        <div className="grid grid-cols-2 gap-2">
          {(['customBg', 'customText'] as const).map(key => (
            <label key={key} className="flex items-center justify-between px-2 gap-1 rounded-xl border text-sm" style={control(false)}>
              {key === 'customBg' ? (en ? 'Paper' : 'پس‌زمینه') : (en ? 'Text' : 'نوشته')}
              <input type="color" className="size-11 cursor-pointer" value={settings[key]}
                onChange={e => updateSettings({ theme: 'custom', [key]: e.target.value.toUpperCase() })} />
            </label>
          ))}
        </div>
        <div className="rounded-xl border p-3 text-center text-base" style={{ background: settings.customBg, color: settings.customText, borderColor: palette.border }}>
          {en ? 'Sample text on your page' : 'نمونهٔ نوشته روی صفحه'}
        </div>
        <div role="status" className="text-sm font-medium">
          {en ? 'Contrast' : 'تضاد رنگ‌ها'} <bdi dir="ltr">{customContrast.ratioFormatted}</bdi>
          {' · '}{customContrast.passesAA ? (en ? 'Readable' : 'خوانا') : (en ? 'Low contrast' : 'خوانایی کم')}
        </div>
        {!customContrast.passesAA ? (
          <button type="button" className={`${button} w-full`} style={primary}
            onClick={() => updateSettings({ theme: 'custom', customText: readableReaderInk(settings.customBg) })}>
            {en ? 'Improve text contrast' : 'اصلاح خودکار رنگ نوشته'}
          </button>
        ) : settings.theme !== 'custom' && (
          <button type="button" className={`${button} w-full`} style={control(false)} onClick={() => updateSettings({ theme: 'custom' })}>
            {en ? 'Use these colors' : 'استفاده از این رنگ‌ها'}
          </button>
        )}
      </fieldset>

      <ReaderSlider {...shared} id="reader-para-range" label={en ? 'Paragraph spacing' : 'فاصلهٔ بندها'}
        value={settings.paragraphSpacingEm} min={0.75} max={2.5} step={0.05} unit=" em"
        onChange={em => updateSettings({ paragraphSpacingEm: clampParagraphSpacing(em) })} />
      <div className="space-y-2">
        <ReaderSlider {...shared} id="reader-width-range" label={en ? 'Column width' : 'عرض ستون متن'}
          value={settings.columnWidthPx} min={580} max={1080} step={10} unit=" px"
          onChange={px => updateSettings({ columnWidthPx: clampColumnWidth(px) })} />
        <div className="grid grid-cols-4 gap-1.5">
          {READER_WIDTH_PRESETS.map(p => <button key={p.id} type="button" className={button}
            aria-pressed={settings.columnWidthPx === p.px} style={control(settings.columnWidthPx === p.px)}
            onClick={() => updateSettings({ columnWidthPx: p.px })}>{en ? p.labelEn : p.labelFa}</button>)}
        </div>
      </div>
      <fieldset>
        <legend className="mb-2 font-semibold">{en ? 'Text direction' : 'جهت نوشته'}</legend>
        <div className="grid grid-cols-3 gap-1.5">
          {(['auto', 'rtl', 'ltr'] as const).map((dir, i) => <button key={dir} type="button" className={button}
            aria-pressed={settings.direction === dir} style={control(settings.direction === dir)}
            onClick={() => updateSettings({ direction: dir })}>
            {(en ? ['Auto', 'RTL', 'LTR'] : ['خودکار', 'راست‌چین', 'چپ‌چین'])[i]}
          </button>)}
        </div>
      </fieldset>
    </div>
  );
}
