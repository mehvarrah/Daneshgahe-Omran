import { useMemo, useState } from 'react';
import { BookOpen, Boxes, CheckCircle2, Construction, Download, FileText, GraduationCap, Languages, Lightbulb, Mountain, Play, Sigma, Waves } from 'lucide-react';
import { ARSHAD_1264_EXAMS, ARSHAD_1264_SUBJECT_MAP, type ArshadExamYear, type ArshadSubjectId } from '../../data/arshad/arshad_1264_exams';
import type { Progress } from '../../lib/journey/progress';
import { modelControls, workshopCourse, workshopModel, type ModelSubject } from '../../lib/journey/workshop';
import type { Run } from './Session';
import { WorkshopDiagram } from './WorkshopDiagram';
import './workshop.css';

const subjects = [
  ['solids', Boxes], ['geotech', Mountain], ['fluids', Waves],
  ['design', Construction], ['math', Sigma], ['english', Languages],
] as const;

const models = {
  solids: {
    diagram: ['تیر با مفصل چپ و غلتک راست زیر بار متمرکز ۱۲ کیلونیوتن', 'Pin at A and roller at B with a 12 kN point load'],
    title: ['تعادل تیر ساده', 'Balancing a beam'],
    task: ['بار را روی تیر ۶ متری جابه‌جا کن تا واکنش تکیه‌گاه چپ به ۸ کیلونیوتن برسد.', 'Move the load on the 6 m beam until the left reaction reaches 8 kN.'],
    label: ['فاصلهٔ بار از A', 'Distance from A'],
    tip: ['لنگر نیروها را حول B بگیر. با صرف‌نظر از وزن تیر، بار باید ۲ متر از A فاصله داشته باشد.', 'Take moments about B. Neglecting beam weight, the load must sit 2 m from A.'],
    formula: 'RA = 12(6 − x)/6  ·  Mmax = RA × x',
  },
  geotech: {
    diagram: ['وزن مخصوص خاک بالای آب ۱۸ و در حالت اشباع ۲۰ کیلونیوتن بر متر مکعب است.', 'Unit weights above water and at saturation are 18 and 20 kN/m³ respectively.'],
    title: ['تنش مؤثر در خاک', 'Effective stress'],
    task: ['عمق سطح آب را طوری تنظیم کن که تنش مؤثر در عمق ۵ متری به ۶۶ کیلوپاسکال برسد. وزن مخصوص آب ۱۰ کیلونیوتن بر متر مکعب است.', 'Set the water table for 66 kPa effective stress at 5 m depth. Water unit weight is 10 kN/m³.'],
    label: ['عمق سطح آب', 'Water table depth'],
    tip: ['تراوش و مکش را نادیده بگیر. بالای آب وزن مخصوص ۱۸ و زیر آن وزن مخصوص شناور ۱۰ است. عمق آب از سطح زمین ۲ متر می‌شود.', 'Ignore seepage and suction. Use 18 above water and submerged weight 10 below it, in kN/m³. The water table is 2 m deep.'],
    formula: 'σ′ = σ − u = 18z + (20 − 10)(5 − z)',
  },
  fluids: {
    diagram: ['نازل همگرا با قطر ورودی ۲۰۰ میلی‌متر', 'Converging nozzle with 200 mm inlet'],
    title: ['پیوستگی جریان', 'Flow continuity'],
    task: ['آب با دبی ثابت ۴۰ لیتر بر ثانیه وارد نازل می‌شود. قطر خروجی را طوری تنظیم کن که سرعت چهار برابر شود.', 'Water flows at 40 L/s. Adjust the outlet diameter to quadruple the inlet velocity.'],
    label: ['قطر خروجی', 'Outlet diameter'],
    tip: ['در جریان پایای تراکم‌ناپذیر، با نصف شدن قطر، مساحت یک‌چهارم می‌شود. قطر مناسب ۱۰۰ میلی‌متر است.', 'For steady incompressible flow, halving diameter quarters area. Choose a 100 mm outlet.'],
    formula: 'Q = AV  ·  V₂/V₁ = (D₁/D₂)²',
  },
  design: {
    diagram: ['قوس دایره‌ای میان دو مسیر مستقیم، با زاویهٔ مرکزی ۶۰ درجه', 'Two tangents joined by a circular arc with a central angle of 60 degrees'],
    title: ['قوس افقی راه', 'Highway curve'],
    task: ['زاویهٔ مرکزی قوس دایره‌ای ساده ۶۰ درجه است. شعاع را طوری تنظیم کن که طول کمان تقریباً ۳۱۴٫۱۶ متر شود.', 'A simple circular curve subtends 60°. Adjust its radius for an arc length of about 314.16 m.'],
    label: ['شعاع قوس', 'Curve radius'],
    tip: ['زاویه را به رادیان تبدیل کن. طول کمان با طول مماس از نقطهٔ تقاطع فرق دارد. شعاع لازم ۳۰۰ متر است.', 'Convert degrees to radians. Arc length differs from the tangent length to the intersection. The radius is 300 m.'],
    formula: 'L = Rπ/3  ·  T = R tan(30°)',
  },
  math: {
    diagram: ['نمودار سهمی و مماس زرد در نقطهٔ انتخابی', 'Parabola with its tangent at the selected point'],
    title: ['شیب خط مماس', 'Tangent slope'],
    task: ['نقطه را روی سهمی حرکت بده تا شیب خط مماس منفی هشت‌دهم شود.', 'Move the point until the tangent slope is −0.8.'],
    label: ['مختصات افقی', 'Horizontal position'],
    tip: ['شیب مماس برابر مشتق تابع در همان نقطه است. با برابر قرار دادن مشتق با منفی هشت‌دهم، مقدار منفی یک به دست می‌آید.', 'The derivative gives the tangent slope. Equating it to −0.8 gives x = −1.'],
    formula: 'f′(x) = 1.1x + 0.3 = −0.8',
  },
} as const;

type WorkshopProps = {
  fa: boolean;
  p: Progress;
  start: (run: Run) => void;
  openYear: (year: ArshadExamYear['year'], subject: ArshadSubjectId | 'all') => void;
  launchBeam: () => void;
  beamDone: boolean;
};

function LiveModel({ fa, subject, beamDone, launchBeam }: Pick<WorkshopProps, 'fa' | 'beamDone' | 'launchBeam'> & { subject: ModelSubject }) {
  const i = fa ? 0 : 1;
  const { initial, min, max, step, unit } = modelControls[subject];
  const [value, setValue] = useState(initial);
  const model = workshopModel(subject, value);
  const text = models[subject];
  return <section className="workshop-stage" data-testid={subject === 'solids' ? 'interactive-flagship-hero' : undefined}>
    <div className="workshop-prompt">
      <span className="workshop-live">{fa ? 'آزمایش زنده' : 'Live experiment'}</span>
      <h2>{text.title[i]}</h2>
      <p>{text.task[i]}</p>
      {subject === 'math' && <bdi dir="ltr">f(x) = 0.55x² + 0.3x + 0.5</bdi>}
    </div>
    <div className="workshop-model">
      <WorkshopDiagram model={model} description={text.diagram[i]}/>
      <label>
        <span>{text.label[i]}</span><bdi dir="ltr">{value} {unit}</bdi>
        <input type="range" dir="ltr" min={min} max={max} step={step} value={value}
          aria-label={text.label[i]} aria-valuetext={`${value} ${unit}`}
          onChange={event => setValue(event.currentTarget.valueAsNumber)}/>
      </label>
    </div>
    <div className="workshop-answer">
      <div role="status">{model.solved && <><CheckCircle2 size={18}/>{fa ? 'درست است!' : 'Target reached!'}</>}</div>
      <details>
        <summary><Lightbulb size={17}/>{fa ? 'راهنمای حل' : 'Solution'}</summary>
        <bdi dir="ltr">{text.formula}</bdi>
        <p>{text.tip[i]}</p>
      </details>
      {subject === 'solids' && <button type="button" className="workshop-launch" data-testid="launch-flagship-statics" onClick={launchBeam}>
        <Play size={16} fill="currentColor"/>{beamDone ? (fa ? 'تکرار آزمایش' : 'Replay lab') : (fa ? 'شروع آزمایش ۵ مرحله‌ای' : 'Start five-step lab')}
      </button>}
    </div>
  </section>;
}

function EnglishChallenge({ fa }: { fa: boolean }) {
  const [word, choose] = useState('');
  const correct = word === 'deflection';
  return <section className="workshop-stage">
    <div className="workshop-prompt">
      <span className="workshop-live">{fa ? 'زبان تخصصی' : 'Civil English'}</span>
      <h2>{fa ? 'خواندن گزارش بارگذاری' : 'Reading a load test'}</h2>
      <p>{fa ? 'از روی واحد اندازه‌گیری و محل قرائت، واژهٔ درست را برای جای خالی انتخاب کن.' : 'Use the measured unit and gauge location to fill the gap.'}</p>
    </div>
    <div className="workshop-reading" dir="ltr" lang="en">
      <p>The dial gauge recorded a vertical displacement of 8 mm at midspan. After unloading, the residual <strong>{word || '______'}</strong> was only 1 mm.</p>
      {['stress', 'deflection', 'strain', 'stiffness'].map(option =>
        <button key={option} type="button" aria-pressed={word === option} onClick={() => choose(option)}>{option}</button>)}
    </div>
    <div className="workshop-answer" role="status">{word && (correct
      ? (fa ? 'درست است. خیز باقی‌مانده پس از برداشتن بار ۱ میلی‌متر است.' : 'Correct. The remaining midspan deflection is 1 mm.')
      : (fa ? 'دوباره تلاش کن. تنش واحد فشار دارد، کرنش بی‌بُعد است و سختی با نیرو بر طول بیان می‌شود.' : 'Try again. Stress has pressure units, strain is dimensionless and stiffness is force per length.'))}</div>
  </section>;
}

type WorkshopSet = ReturnType<typeof workshopCourse>['chapters'][number]['sets'][number];
const setId = (step: WorkshopSet) => `${step.items[0].id}.${step.items[0].slot}`;

export function ExamWorkshop({ p, fa, openYear, start, ...beam }: WorkshopProps) {
  const i = fa ? 0 : 1;
  const t = (a: string, b: string) => fa ? a : b;
  const n = (value: number) => value.toLocaleString(fa ? 'fa-IR' : 'en', { useGrouping: false });
  // Keep the current selection on this history entry when returning from a paper or lesson.
  const [choice, setChoice] = useState<{ subject: ArshadSubjectId; set?: string; year?: number }>(() => {
    const saved = typeof window !== 'undefined' && window.history.state?.workshop;
    return subjects.some(([id]) => id === saved?.subject) ? saved : { subject: 'solids' };
  });
  const select = (patch: Partial<typeof choice>) => {
    const next = { ...choice, ...patch };
    setChoice(next);
    window.history.replaceState({ ...window.history.state, workshop: next }, '');
  };
  const { subject } = choice;
  const meta = ARSHAD_1264_SUBJECT_MAP[subject];
  const { chapters, next, total, papers } = useMemo(() => workshopCourse(subject, p, new Date()), [p, subject]);
  const step = chapters.flatMap(c => c.sets).find(set => setId(set) === choice.set) ?? next;
  const paper = ARSHAD_1264_EXAMS.find(e => e.year === choice.year) ?? ARSHAD_1264_EXAMS[0];
  const slice = paper.subjects.find(s => s.subjectId === subject)!;
  return <>
    <header className="workshop-heading">
      <h1>{t('کارگاه تعاملی', 'Interactive labs')}</h1>
      <span><GraduationCap size={19}/>{t('کنکور ارشد عمران ۱۲۶۴', 'Civil MSc exam 1264')}</span>
    </header>
    <div className="workshop-subjects" role="group" aria-label={t('درس کنکور', 'Exam subject')}>
      {subjects.map(([id, Icon]) => {
        const s = ARSHAD_1264_SUBJECT_MAP[id];
        return <button type="button" key={id} aria-pressed={subject === id} data-subject={id}
          onClick={() => select({ subject: id, set: undefined })}><Icon size={20}/>{t(s.shortFa, s.shortEn)}</button>;
      })}
    </div>

    <div className="workshop-panel">
      {subject === 'english' ? <EnglishChallenge fa={fa}/> : <LiveModel key={subject} subject={subject} fa={fa} {...beam}/>}
      {step && <div className="workshop-sets">
        <div><h3><BookOpen size={19}/>{t('تست‌های مبحثی', 'Past questions')}</h3>
          <span>{t(`${n(total)} سؤال · ۱۳۹۴ تا ۱۴۰۳`, `${total} questions · 1394–1403`)}</span>
        </div>
        <select aria-label={t('انتخاب مبحث و سری تست', 'Topic and question set')} value={setId(step)}
          onChange={e => select({ set: e.target.value })}>
          {chapters.map(chapter => <optgroup key={chapter.title[1]} label={chapter.title[i]}>
            {chapter.sets.map((set, index) => <option key={setId(set)} value={setId(set)}>
              {set.done ? '✓ ' : ''}{n(index + 1)} · {set.title[i]} ({set.years?.map(n).join(fa ? '، ' : ', ')})
            </option>)}
          </optgroup>)}
        </select>
        <button className="workshop-primary" type="button" data-testid="workshop-start-set" onClick={() => start({
          mode: step.repair || step.done ? 'review' : 'lesson', fromTopicPractice: true,
          items: step.batch, originNodeId: step.batch[0].id, examCourseSubject: subject,
        })}>
          <Play size={15} fill="currentColor"/>
          {step.repair ? t('رفع اشتباه', 'Retry') : step.done ? t('مرور', 'Review') : t('حل', 'Solve')}
          {' '}{n(step.batch.length)} {t('تست', step.batch.length === 1 ? 'question' : 'questions')}
        </button>
      </div>}
    </div>

    <section className="workshop-panel workshop-papers">
      <div className="workshop-heading">
        <h2><FileText size={21}/>{t('دفترچه‌های کنکور ارشد', 'MSc exam papers')}</h2>
        <a href={paper.bookletPdfUrl} target="_blank" rel="noopener noreferrer"
          aria-label={t(`دفترچهٔ PDF سال ${n(paper.year)}`, `Exam paper PDF ${paper.year}`)}>
          <Download size={16}/> <bdi dir="ltr">PDF {n(paper.year)}</bdi>
        </a>
      </div>
      <p>{t(
        `برای آزمون زمان‌دار، دفترچه‌های ${papers.map(item => n(item.year)).join(' و ')} را از تمرین مبحثی جدا گذاشته‌ایم.`,
        `The ${papers.map(item => item.year).join(' and ')} papers are set aside from topic practice for timed exams.`
      )}</p>
      <div className="workshop-years" role="group" aria-label={t('سال دفترچه', 'Paper year')}>
        {ARSHAD_1264_EXAMS.map(exam => <button key={exam.year} type="button" aria-pressed={paper.year === exam.year}
          data-year={exam.year} onClick={() => select({ year: exam.year })}>{n(exam.year)}</button>)}
      </div>
      <div className="workshop-paper-actions">
        <span aria-live="polite">{t(meta.shortFa, meta.shortEn)} · {t(`سؤالات ${n(slice.from)} تا ${n(slice.to)}`, `Questions ${slice.from}–${slice.to}`)}</span>
        <button type="button" onClick={() => openYear(paper.year, subject)}>{t('فقط این درس', 'This subject')}</button>
        <button type="button" onClick={() => openYear(paper.year, 'all')}>{t('دفترچهٔ کامل', 'Full paper')} {n(paper.year)}</button>
      </div>
    </section>
  </>;
}
