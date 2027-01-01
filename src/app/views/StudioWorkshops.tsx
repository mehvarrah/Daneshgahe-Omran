import { AsphaltLabLauncher } from '../../components/asphalt-lab/AsphaltLabLauncher';
import { Suspense, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { lazyWithRetry } from '../../platform/loading/lazy_import';
import { ErrorBoundary } from '../../components/ui/ErrorBoundary';
import { StrengthLabLauncher } from '../../components/strength-lab/StrengthLabLauncher';
import { PlantLauncher } from '../../components/asphalt-lab/PlantLauncher';
import { RoadLabLauncher } from '../../components/road-lab/RoadLabLauncher';
import './studio-workshops.css';

const SoilLab = lazyWithRetry(() => import('../../components/soil-lab/SoilLab'));
const Mechanics = lazyWithRetry(() => import('./workshops/Mechanics'));
const Stability = lazyWithRetry(() => import('./workshops/Stability'));
const Dynamics = lazyWithRetry(() => import('./workshops/Dynamics'));

const labs = {
  asphalt: ['آزمایشگاه آسفالت', 'Asphalt lab', 'مارشال، فضای خالی و آزمایش‌های قیر', 'Marshall, air voids and binder tests'],
  plant: ['کارخانهٔ آسفالت', 'Asphalt plant', 'از مخازن سرد تا بارگیری', 'Cold bins to loadout'],
  road: ['ماشین‌آلات راه‌سازی', 'Road machinery', 'حفاری، پخش و تراکم', 'Excavation, paving and rolling'],
  soil: ['مکانیک خاک', 'Soil mechanics', 'از دانه‌بندی تا تحکیم یک‌بعدی', 'Sieving to 1D consolidation'],
  strength: ['آزمایشگاه مقاومت مصالح', 'Materials testing lab', '۱۲ آزمایش از کشش تا خستگی', '12 tests from tension to fatigue'],
  mechanics: [
    'مدل‌های مقاومت مصالح',
    'Mechanics assemblies',
    'خرپا، پیچش و اجزای اتصال',
    'Trusses, shafts and joints',
  ],
  stability: [
    'پایداری و شکست',
    'Stability and fracture',
    'کمانش ستون، تیر و رشد ترک',
    'Buckling and crack growth',
  ],
  dynamics: [
    'دینامیک سازه‌ها',
    'Structural dynamics',
    'ارتعاش و پاسخ لرزه‌ای چوپرا',
    'Chopra · vibration and seismic response',
  ],
} as const;
type Lab = keyof typeof labs;
type Viewer = Exclude<Lab, 'asphalt' | 'plant' | 'road' | 'strength'>;
type Props = { lang: LangMode; theme: 'dark' | 'light'; onSoilLesson: (id: string) => void; onAsphaltLesson: (id: string) => void };

function LabDialog({
  title,
  fa,
  close,
  children,
}: {
  title: string;
  fa: boolean;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const node = ref.current!;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    node.showModal();
    return () => {
      node.close();
      document.body.style.overflow = previous;
    };
  }, []);
  return createPortal(
    <dialog
      className="workshop-dialog"
      ref={ref}
      dir={fa ? 'rtl' : 'ltr'}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <header>
        <h2>{title}</h2>
        <button type="button" onClick={close} aria-label={fa ? 'بستن کارگاه' : 'Close lab'}>
          <X size={21} />
        </button>
      </header>
      <div className="workshop-room">{children}</div>
    </dialog>,
    document.body,
  );
}

export default function StudioWorkshops({ lang, theme, onSoilLesson, onAsphaltLesson }: Props) {
  const fa = lang !== 'en';
  const Next = fa ? ChevronLeft : ChevronRight;
  const [active, setActive] = useState<Viewer | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const lesson = useRef<string | null>(null);
  const pending = <div role="status">{fa ? 'آماده‌سازی کارگاه…' : 'Loading workshop…'}</div>;

  // The road, asphalt and strength launchers already own their modal history entries.
  useEffect(() => {
    function restore() {
      const id = history.state?.studioWorkshop;
      setActive(id === 'soil' || id === 'mechanics' || id === 'stability' || id === 'dynamics' ? id : null);
      // SoilLab closes before navigating. Consume the overlay entry first so Back returns to the gallery.
      if (lesson.current) {
        onSoilLesson(lesson.current);
        lesson.current = null;
      } else if (!id && trigger.current) {
        const button = trigger.current;
        requestAnimationFrame(() => button.focus({ preventScroll: true }));
      }
    }
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [onSoilLesson]);

  function open(id: Viewer) {
    history.pushState({ ...history.state, studioWorkshop: id }, '');
    setActive(id);
  }
  function close() {
    if (history.state?.studioWorkshop) history.back();
    else setActive(null);
  }
  function tile(id: Lab, launch: () => void) {
    const copy = labs[id];
    return (
      <button
        key={id}
        className="workshop-link"
        type="button"
        data-workshop={id}
        onClick={(e) => {
          trigger.current = e.currentTarget;
          launch();
        }}
        aria-haspopup="dialog"
      >
        <img src={`/images/workshops/${id}.webp`} width="240" height="160" alt="" decoding="async" />
        <span>
          <strong>{copy[fa ? 0 : 1]}</strong>
          <span>{copy[fa ? 2 : 3]}</span>
        </span>
        <Next size={18} aria-hidden />
      </button>
    );
  }
  return (
    <div className="workshop-index">
      <section>
        <h2>{fa ? 'راه و خاک' : 'Roads and geotechnics'}</h2>
        <div className="workshop-shelf">
          <AsphaltLabLauncher lang={lang} onOpenLesson={onAsphaltLesson}
            renderTrigger={(launch) => tile('asphalt', launch)} />
          <PlantLauncher lang={lang} renderTrigger={(launch) => tile('plant', launch)} />
          <RoadLabLauncher lang={lang} renderTrigger={(launch) => tile('road', launch)} />
          {tile('soil', () => open('soil'))}
        </div>
      </section>
      <section>
        <h2>{fa ? 'سازه و زلزله' : 'Structures and earthquakes'}</h2>
        <div className="workshop-shelf">
          <StrengthLabLauncher lang={lang} renderTrigger={(launch) => tile('strength', launch)} />
          {(['mechanics', 'stability', 'dynamics'] as const).map((id) => tile(id, () => open(id)))}
        </div>
      </section>
      {active && (
        <ErrorBoundary langMode={lang} onReset={close} resetKey={active}>
          {active === 'soil' ? (
            <Suspense fallback={pending}>
              <SoilLab
                uiLang={fa ? 'fa' : 'en'}
                onClose={close}
                onOpenLesson={(id) => {
                  lesson.current = id;
                }}
              />
            </Suspense>
          ) : (
            <LabDialog fa={fa} title={labs[active][fa ? 0 : 1]} close={close}>
              <Suspense fallback={pending}>
                {active === 'mechanics' && <Mechanics lang={lang} theme={theme} />}
                {active === 'stability' && <Stability lang={lang} theme={theme} />}
                {active === 'dynamics' && <Dynamics lang={lang} />}
              </Suspense>
            </LabDialog>
          )}
        </ErrorBoundary>
      )}
    </div>
  );
}
