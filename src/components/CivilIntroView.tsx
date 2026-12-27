import { ArrowDown, ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Clock3, Home } from 'lucide-react';
import type { LangMode } from '../contracts/app';
import { pickLangText } from '../platform/bilingual';
import { prefersReducedMotion } from '../platform/motion_preferences';
import { BilingualSubtitle } from './BilingualSubtitle';
import { ReaderModeToggleButton } from './reader/ReaderModeToggleButton';
import { UniversityGlassButton } from './university-glass';
import { CrossingChoice } from './civil-intro/Crossing';
import { BridgeWalk } from './civil-intro/BridgeWalk';
import { PaperBridge } from './civil-intro/PaperBridge';
import { FurtherReading } from './civil-intro/FurtherReading';
import './civil-intro/first-day.css';

interface CivilIntroViewProps {
  langMode: LangMode;
  onBackHome: () => void;
  onOpenFaculty: (facId: string) => void;
  onOpenFacultyLesson?: (facId: string, lessonId: string) => void;
  onOpenJourney?: () => void;
  onOpenMechanicsIntro: () => void;
}

const team = [
  {
    image: 'geo_soil_lab_triaxial', faculty: 'fac03',
    fa: 'اگر یک طرف پل نشست کند چه؟', en: 'What if one end sinks?',
    storyFa: 'از دو طرف رودخانه نمونهٔ خاک می‌گیری. در آزمایشگاه روی آن‌ها وزنه می‌گذاری. اگر یکی بیشتر فشرده شود، شاید لازم باشد پیِ آن سمت را جور دیگری بسازی.',
    storyEn: 'You bring soil from both banks to the lab and press down on the samples. If one compresses more, you may need a different foundation on that bank.',
    linkFa: 'مکانیک خاک', linkEn: 'Soil mechanics',
  },
  {
    image: 'steel_bim_workflow_workstation', faculty: 'fac02',
    fa: 'اگر همه با هم از پل رد شوند چه؟', en: 'What if everyone crosses at once?',
    storyFa: 'پایان کلاس است و پل پر از آدم می‌شود. در مدل کامپیوتری، وزن جمعیت را روی پل می‌گذاری و می‌بینی وسط پل چقدر پایین می‌آید. می‌توانی شکل تیرها را عوض کنی و دوباره امتحان کنی.',
    storyEn: 'When class ends, the bridge fills up. In a computer model, you add the weight of the crowd and see how far the middle dips. Change the shape of the beams and try again.',
    linkFa: 'تحلیل سازه', linkEn: 'Structural analysis',
  },
  {
    image: 'steel_plate_girder_bridge', faculty: 'fac08',
    fa: 'اگر رودخانه طغیان کند چه؟', en: 'What happens in a flood?',
    storyFa: 'ردِ گل روی دیوار ساحل را پیدا می‌کنی. آب یک بار تا اینجا بالا آمده. با بررسی بارندگی‌ها و سیلاب‌های گذشته تخمین می‌زنی زیر پل چقدر جا برای عبور آب لازم است.',
    storyEn: 'A line of mud on a wall tells you how high the water once rose. You study rainfall and past floods to estimate how much room to leave for water under the bridge.',
    linkFa: 'مهندسی آب', linkEn: 'Water engineering',
  },
] as const;

export function CivilIntroView({ langMode, onBackHome, onOpenFaculty, onOpenFacultyLesson, onOpenJourney, onOpenMechanicsIntro }: CivilIntroViewProps) {
  const t = (fa: string, en: string) => pickLangText(langMode, fa, en);
  const Arrow = langMode === 'en' ? ArrowRight : ArrowLeft;
  const Chevron = langMode === 'en' ? ChevronRight : ChevronLeft;

  function start() {
    const plan = document.getElementById('day-plan');
    plan?.focus({ preventScroll: true });
    plan?.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  }

  return (
    <article className="first-day">
      <div className="day-top">
        <button type="button" onClick={onBackHome}><Home/>{t('خانه', 'Home')}</button>
        <Chevron aria-hidden="true"/>
        <span>{t('شروع از صفر', 'Start from zero')}</span>
        <ReaderModeToggleButton doc={{
          id: 'view:civil_intro', langMode,
          titleFa: 'شروع از صفر · اولین روز مهندسی عمران', titleEn: 'Your first day in civil engineering',
        }}/>
      </div>
      <header className="day-hero">
        <img src="/images/first_day_bridge.webp" width="960" height="427" fetchPriority="high"
          alt={t('دانشجوها از روی پل عابر پیاده به سمت دانشگاه می‌روند.', 'Students cross a footbridge on their way to campus.')}/>
        <div>
          <div className="day-clock"><Clock3/>{t('۷:۵۵ صبح  ·  روز اول دانشگاه', '7:55 AM  ·  First day on campus')}</div>
          <h1>{t('چرا پل را درست', 'Why did they build')}{' '}<span>{t('همین‌جا ساختند؟', 'the bridge here?')}</span></h1>
          <BilingualSubtitle langMode={langMode} fa="روز اول دانشگاه" en="Your first day in civil engineering"/>
          <p>{t('از اتوبوس پیاده می‌شوی. آن طرف رودخانه، پنجره‌های کلاس پیداست. پنج دقیقه تا شروع کلاس مانده. خوشبختانه از روی پل سه دقیقه بیشتر راه نیست. پارسال که پل نبود، دانشجوها مجبور بودند بیست دقیقه دور بزنند.',
            'You step off the bus. Across the river you can see your classroom windows. Class starts in five minutes. It’s a three-minute walk over this bridge. Last year the trip took twenty.')}</p>
          <UniversityGlassButton cssOnly material="tinted" size="lg" className="day-primary" icon={<ArrowDown/>} onClick={start}>
            {t('این بار تو جای پل را انتخاب کن', 'Choose where to build')}
          </UniversityGlassButton>
        </div>
      </header>

      <div className="day-intro">
        <img src="/images/omran-c/avatar.webp" alt={t('عمران‌سی', 'Omran-C')} width="60" height="60"/>
        <div>
          <h2>{t('عمران چه ربطی به این ۱۷ دقیقه دارد؟', 'What do those 17 minutes have to do with civil engineering?')}</h2>
          <p>{t('یک نفر به راهی که هر روز صدها دانشجو می‌رفتند نگاه کرد و پرسید «می‌شود زودتر و امن‌تر به آن طرف رسید؟» کار مهندس عمران از همین سؤال‌ها شروع می‌شود. راه، پل، ساختمان و شبکهٔ آب را طراحی می‌کند، در ساختشان نقش دارد و بعد هم مراقب است که سالم و قابل استفاده بمانند.',
            'Someone watched hundreds of students take the long way around and asked, “Could we get them across faster and more safely?” That’s where civil engineering starts. Civil engineers plan, build and look after the roads, bridges, buildings and water systems we use every day.')}</p>
        </div>
      </div>

      <CrossingChoice langMode={langMode}/>
      <div className="day-interlude">
        <h2>{t('دوستت هم سه‌دقیقه‌ای می‌رسد؟', 'Can your friend get there in three minutes too?')}</h2>
        <p>{t('فرض کن دو سر پل پله دارد و دوستت با ویلچر به دانشگاه می‌آید. راه سه‌دقیقه‌ای برای او هنوز بیست دقیقه است. اگر قبل از کشیدن نقشه با او مسیر را طی کنی، شاید همان اول جای خوبی برای یک راه هموار با شیب ملایم پیدا کنید.',
          'Imagine steps at both ends of the bridge. For your friend who uses a wheelchair, the three-minute trip still takes twenty minutes. Before building, you travel the route together to find space for a smooth path with a gentle slope.')}</p>
      </div>
      <BridgeWalk langMode={langMode}/>

      <section className="day-team">
        <div className="day-kicker"><Clock3/>{t('۸ صبح · اولین کلاس عمران', '8 AM · Your first civil engineering class')}</div>
        <h2>{t('استاد عکس همین پل را روی پرده می‌اندازد.', 'Your lecturer puts a photo of that same bridge on the screen.')}</h2>
        <p>{t('«شما امروز از روی این پل رد شدید. من سه سال پیش با چکمه وسط همین رودخانه ایستاده بودم. می‌خواهید بدانید دنبال چه می‌گشتم؟»',
          '“You walked across that bridge this morning. Three years ago, I stood in the middle of that river in rubber boots. Want to know what I was looking for?”')}</p>
        <p>{t('دنبال جایی بود که آب، خاکِ کنار رودخانه را شسته بود. اگر آنجا را برای تکیه‌گاه انتخاب می‌کردند، ممکن بود آب کم‌کم زیرش را خالی کند. حالا اگر تو هم عضو این تیم بودی، دوست داشتی جواب کدام سؤال را پیدا کنی؟',
          'The river had washed away part of the bank. If the team built a support there, the current could gradually eat away the ground beneath it. If you joined the team, which question would you like to tackle?')}</p>
        <div className="day-cards">
          {team.map(member => (
            <article key={member.faculty} className="lg-card">
              <div className="day-photo campus-photo">
                <img src={`/images/lessons/${member.image}.webp`} loading="lazy" decoding="async" alt=""/>
              </div>
              <h3>{t(member.fa, member.en)}</h3>
              <BilingualSubtitle langMode={langMode} fa={member.fa} en={member.en}/>
              <p>{t(member.storyFa, member.storyEn)}</p>
              <button type="button" onClick={() => onOpenFaculty(member.faculty)}>
                {t(member.linkFa, member.linkEn)}<Arrow/>
              </button>
            </article>
          ))}
        </div>
      </section>

      <div className="day-interlude">
        <h2>{t('عصر، سر راه برگشت به خانه…', 'On the way home that evening…')}</h2>
        <p>{t('صبح فقط ساعتت را نگاه می‌کردی. حالا وسط پل می‌ایستی. از لای نرده‌ها به تیرهای آبی، ردِ آب روی دیوار و جایی که پل به زمین می‌رسد نگاه می‌کنی. یک سؤال تازه داری. اگر این تیرها را جور دیگری می‌ساختند، باز هم همین‌قدر محکم بودند؟',
          'This morning you only looked at your watch. Now you stop halfway across the bridge. You notice the blue beams, the waterline on the wall and the places where the bridge meets the ground. A new question occurs to you. Would those beams still be as stiff if you changed their shape?')}</p>
      </div>
      <PaperBridge langMode={langMode} onOpenMechanicsIntro={onOpenMechanicsIntro}/>

      <section className="day-more" data-testid="civil-intro-next-step">
        <h2>{t('قدم بعدی تو', 'Your next step')}</h2>
        <p>{t('روز اول تمام شد. از اینجا مسیر اصلی شروع می‌شود؛ رایگان و بدون ثبت‌نام هم می‌توانی ادامه بدهی و پیشرفتت روی همین مرورگر ذخیره می‌شود.',
          'Your first day is done. The main path starts here; you can continue free without signing up, and your progress is saved in this browser.')}</p>
        <div className="day-cards">
          <article className="lg-card">
            <h3>{t('مسیر یادگیری من', 'My learning journey')}</h3>
            <p>{t('عمران‌سی فصل‌به‌فصل کنارت است؛ از صفر یا با چند سؤال کوتاه برای پیدا کردن نقطهٔ شروع.',
              'Omran-C walks with you chapter by chapter, from zero or with a few short questions to find your starting point.')}</p>
            <button type="button" onClick={() => onOpenJourney?.()}>
              {t('ساختن مسیر یادگیری', 'Build my learning path')}<Arrow/>
            </button>
          </article>
          <article className="lg-card">
            <h3>{t('ریاضی جبرانی، از پایه', 'Math foundations, from basics')}</h3>
            <p>{t('اگر جبر و مثلثات دبیرستان یادت رفته، از درس اول مسیر جبرانی شروع کن؛ بعدش حسابان و استاتیک راحت‌تر می‌شوند.',
              'If school algebra and trigonometry feel rusty, start with the first remedial lesson; calculus and statics get easier after it.')}</p>
            <button type="button" onClick={() => onOpenFacultyLesson?.('fac12', 'f12_a1')}>
              {t('درس اول ریاضی جبرانی', 'First remedial math lesson')}<Arrow/>
            </button>
          </article>
          <article className="lg-card">
            <h3>{t('درس اول استاتیک', 'First statics lesson')}</h3>
            <p>{t('همان سؤال پل: نیروها چطور همدیگر را متعادل می‌کنند؟ از مبانی استاتیک شروع کن.',
              'The bridge question itself: how do forces balance? Start with statics fundamentals.')}</p>
            <button type="button" onClick={() => onOpenFacultyLesson?.('fac01', 'f1_statics_basics')}>
              {t('شروع مبانی استاتیک', 'Start statics fundamentals')}<Arrow/>
            </button>
          </article>
        </div>
      </section>

      <section className="day-more">
        <h2>{t('دوست داری از کجا ادامه بدهی؟', 'What would you like to try next?')}</h2>
        <FurtherReading langMode={langMode} onOpenFaculty={onOpenFaculty}/>
      </section>
    </article>
  );
}
