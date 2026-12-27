import { lazy, Suspense, useMemo, useState } from 'react';
import type { LangMode } from '../../contracts/app';
import { createTowerStudio, initialTower } from '../../lib/chopra/chopra_ch08_rayleigh';
import { TextbookMath } from '../lesson/TextbookMath';
import { useOptionalAccountSession } from '../account/AccountSessionContext';
import { ChapterPages, ChapterTabs, useChapterTab } from './ChapterReading';
import { Checkpoint, type CheckQuestion } from './Checkpoint';
import { RayleighLab, TowerControls } from './RayleighLab';
import { ChapterExamples } from './ChopraCh08Examples';

const Multimedia = lazy(() =>
  import('./ChopraMultimediaStudio').then((m) => ({ default: m.ChopraMultimediaStudio }))
);

const parts = [
  {
    sec: '§8.1',
    titleFa: 'یک عدد برای حرکت کل دودکش',
    titleEn: 'One number for the whole chimney',
    intro: [
      'تصور کن فقط یک دوربین داری و آن را به نوک دودکش نشانه رفته‌ای. دوربین حرکت نوک را در هر لحظه ثبت می‌کند. برای پیدا کردن حرکت بقیهٔ نقاط، یک فرض اضافه لازم داری. دودکش در طول حرکت چه شکلی می‌گیرد؟',
      'Imagine a single camera tracking the tip of a chimney. You know the tip motion at every instant. To infer what happens elsewhere you need one more piece of information. What shape does the chimney take as it bends?',
    ],
    formula: String.raw`u(x,t)=\psi(x)\,z(t)`,
    note: [
      'شکل فرضی را طوری مقیاس کن که مقدارش در نوک یک باشد. حالا z حرکت نوک نسبت به پایه است و ψ سهم هر نقطه از آن حرکت. در شکل کسینوسی، اگر نوک ۱۰۰ میلی‌متر حرکت کند، وسط دودکش حدود ۲۹٫۳ میلی‌متر جابه‌جا می‌شود.',
      'Scale the assumed shape to one at the tip. Then z is tip displacement relative to the base and ψ is the fraction at each point. With the cosine shape, a 100 mm tip movement gives about 29.3 mm at mid-height.',
    ],
    prompt: [
      'اگر همهٔ مقدارهای تابع شکل را دو برابر کنم چه می‌شود؟',
      'What if I double every shape ordinate?',
    ],
    solution: [
      'برای همان حرکت واقعی، z نصف می‌شود. در نتیجه حاصل‌ضرب فرقی نمی‌کند. اگر مقدار شکل در نوک دو باشد، برای رسیدن به حرکت ۱۰۰ میلی‌متری، مختصات تعمیم‌یافته ۵۰ میلی‌متر است.',
      'For the same physical motion, z halves and the product stays fixed. If the tip ordinate is two, the generalized coordinate is 50 mm for 100 mm of tip motion.',
    ],
  },
  {
    sec: '§8.2 · App. 8',
    titleFa: 'چرا محل جرم مهم است؟',
    titleEn: 'Why does mass location matter?',
    intro: [
      'دو مهره را روی یک میلهٔ صلبِ لولاشده تصور کن. در یک چرخش کوچک، مهره‌ای که دو برابر دورتر است دو برابر سریع‌تر حرکت می‌کند. پس اگر جرم‌ها برابر باشند، انرژی جنبشی مهرهٔ دورتر چهار برابر است.',
      'Put two beads on a rigid hinged rod. During a small rotation the bead twice as far from the hinge moves twice as fast. For equal masses its kinetic energy is four times as large.',
    ],
    formula: String.raw`I_O=I_G+md^2,\quad \tilde m=\sum I_O`,
    note: [
      'اگر زاویهٔ چرخش حول لولا را مختصات بگیری، جرم تعمیم‌یافته واحد ممان اینرسی دارد. برای هر قطعه‌ای که حول همین لولا می‌چرخد، ممان حول مرکز جرم را با سهم فاصلهٔ d جمع کن. قیود این میله فقط یک حرکت مستقل باقی می‌گذارند.',
      'When hinge rotation is the coordinate, generalized mass has units of rotational inertia. For each part rotating about the same hinge, add its centroidal inertia and the offset term. The constraints leave only one independent motion.',
    ],
    prompt: ['در مثال ۸٫۱ نیروی فشاری چه اثری دارد؟', 'How does the compressive load affect Example 8.1?'],
    solution: [
      'در آرایش این مثال، فشار محوری Q از سختی دورانی به اندازهٔ QL کم می‌کند. وقتی سختی مؤثر صفر شود، بسامد هم به صفر می‌رسد. این همان مرز کمانش مدل خطی‌شده است.',
      'For this geometry the axial compression Q reduces rotational stiffness by QL. As effective stiffness vanishes, the frequency reaches zero at the buckling limit of the linearized model.',
    ],
  },
  {
    sec: '§8.3',
    titleFa: 'از شکل خمیده تا معادلهٔ حرکت',
    titleEn: 'From the bent shape to an equation',
    intro: [
      'فرض کن نوک دودکش را به اندازهٔ کوچکی جابه‌جا می‌کنی. در هر تراز، جابه‌جایی مجازی با مقدار تابع شکل در همان‌جا متناسب است. با برابر گرفتن کار مجازی نیروهای خارجی و داخلی، کل برج در یک معادله جا می‌گیرد.',
      'Imagine a tiny virtual displacement at the chimney tip. At every level the virtual displacement scales with the shape there. Equating external and internal virtual work reduces the tower to one equation.',
    ],
    formula: String.raw`\tilde m\ddot z+\tilde c\dot z+\tilde k z=-\tilde L\ddot u_g`,
    note: [
      'برای جرم تعمیم‌یافته، سرعت هر ذره را در انرژی جنبشی به توان دو می‌رسانیم. برای سختی خمشی هم انحنا را به توان دو می‌رسانیم. در نیروی زلزله، تابع شکل فقط یک بار وارد کار مجازی می‌شود. تفاوت این سه وزن‌دهی را در برگهٔ فرمول ببین.',
      'Generalized mass uses squared velocity in kinetic energy. Flexural stiffness uses squared curvature in strain energy. For ground excitation the shape appears just once in virtual work. Compare the three weights in Math.',
    ],
    prompt: [
      'چرا روی طره نمی‌توان از خط مستقیم استفاده کرد؟',
      'Why does a straight line fail for this cantilever?',
    ],
    solution: [
      'در پایهٔ گیردار، هم جابه‌جایی و هم شیب باید صفر باشند. خط مستقیمِ مایل شرط دوم را نقض می‌کند. انحنای آن هم صفر است و از انتگرال خمشی، سختی صفرِ غیرواقعی می‌گیری.',
      'Both displacement and slope must vanish at the clamp. An inclined line violates the second condition. It also has zero curvature, giving a spurious zero flexural stiffness.',
    ],
  },
  {
    sec: '§8.3.4–8.3.6',
    titleFa: 'از طیف به برش پایه',
    titleEn: 'From the spectrum to base shear',
    intro: [
      'در مثال ۸٫۳، دودکش ۶۰۰ فوتی دوره‌ای حدود ۳٫۴۹ ثانیه دارد. از طیف طرح با میرایی ۵٪، جابه‌جایی طیفی ۱۵٫۳ اینچ خوانده می‌شود. با شکل کسینوسی و ضریب مشارکت حدود ۱٫۶، نوک دودکش نزدیک ۲۴٫۵ اینچ حرکت می‌کند.',
      'In Example 8.3 the 600 ft chimney has a period of about 3.49 s. The 5% design spectrum gives 15.3 in of spectral displacement. A cosine shape and participation factor of about 1.6 give almost 24.5 in at the tip.',
    ],
    formula: String.raw`z_o=\tilde\Gamma D,\qquad V_{bo}=M^* A`,
    note: [
      'برای نیروی معادل، جرم واحد طول را در تابع شکل، ضریب مشارکت و شبه‌شتاب طیفی ضرب کن. با جمع این نیروها روی ارتفاع، برش پایه به دست می‌آید. در این مثال، برش حدود ۷٫۵ درصد وزن کل است. دودکش ۳۰ متری آزمایش، تمرین جداگانهٔ دانشگاه است.',
      'Multiply mass per length by shape, participation factor and spectral pseudo-acceleration. Integrating those equivalent forces gives base shear, about 7.5% of the weight here. The lab’s 30 m chimney is a separate university exercise.',
    ],
    prompt: [
      'برای برش و لنگر، چرا سراغ نیروهای معادل می‌رویم؟',
      'Why recover shear and moment from equivalent forces?',
    ],
    solution: [
      'مشتق‌گیری خطای شکل تقریبی را تشدید می‌کند. در بخش ۸٫۳٫۴، چوپرا پیشنهاد می‌کند نیروهای متناسب با جرم و شکل را به سازه وارد کنیم و با تعادل استاتیکی نیروهای داخلی را بیابیم.',
      'Differentiation amplifies errors in an approximate shape. Section 8.3.4 recommends applying forces proportional to mass and shape, then using static equilibrium for the internal forces.',
    ],
  },
  {
    sec: '§8.4',
    titleFa: 'ساختمان را طبقه به طبقه بخوان',
    titleEn: 'Read a building floor by floor',
    intro: [
      'در قاب برشی، جرم را روی کف‌ها متمرکز می‌کنیم. برای محاسبهٔ تغییرشکل ستون‌های یک طبقه، حرکت دو سر ستون را از هم کم کن. اگر دو کف با هم ۱۰ میلی‌متر جابه‌جا شوند، اختلاف حرکتشان صفر است.',
      'A shear building lumps mass at the floors. To measure column deformation in one story, subtract the displacements at its ends. Two floors moving 10 mm together have zero relative drift.',
    ],
    formula: String.raw`\tilde k=\sum_{j=1}^N k_j(\psi_j-\psi_{j-1})^2`,
    note: [
      'در مثال ۸٫۶، با شکل خطی و بامِ واحد، هر طبقه یک‌پنجم به حرکت اضافه می‌کند. پس سختی تعمیم‌یافته یک‌پنجم سختی یک طبقه است. برای جرم، مربع حرکت خود کف‌ها را جمع کن. حاصل ۲٫۲ برابر جرم یک کف است.',
      'Example 8.6 uses a linear shape with unit roof motion. Every story adds one fifth, so generalized stiffness is a fifth of one story stiffness. Summing squared floor ordinates gives 2.2 times one floor mass.',
    ],
    prompt: [
      'در مثال ۸٫۷ با جابه‌جایی طیفی ۸٫۲۸ اینچ، بام چقدر حرکت می‌کند؟',
      'In Example 8.7, how far does the roof move for 8.28 in of spectral displacement?',
    ],
    solution: [
      'مجموع پنج مقدار شکل ۳ است. با تقسیم ۳ بر ۲٫۲، ضریب مشارکت ۱۵/۱۱ به دست می‌آید. ضرب این ضریب در ۸٫۲۸، حدود ۱۱٫۳ اینچ برای بام می‌دهد.',
      'The five ordinates sum to 3. Dividing by 2.2 gives the participation factor 15/11. Multiply by 8.28 for about 11.3 in at the roof.',
    ],
  },
  {
    sec: '§8.5–8.6',
    titleFa: 'کدام حدس به مود اول نزدیک‌تر است؟',
    titleEn: 'Which trial gives a better frequency?',
    intro: [
      'در ارتعاش آزاد بدون میرایی، لحظه‌ای را تصور کن که نوک برج به دورترین نقطه رسیده و سرعتش صفر شده است. انرژی در خمش ذخیره شده. هنگام عبور از تعادل، همین انرژی جنبشی است. برابری این دو بیشینه، رابطهٔ ریلی را می‌دهد.',
      'In undamped free vibration, the tip momentarily stops at its extreme. Energy is stored in bending. At equilibrium it is kinetic. Equating these maxima gives the Rayleigh estimate.',
    ],
    formula: String.raw`\omega_R^2=\frac{\tilde k}{\tilde m}\ge\omega_1^2`,
    note: [
      'برای یک سازهٔ خطی پایدار و محافظه‌کار، شکل مجاز با انرژی محدود بسامد اول را از بالا تقریب می‌زند. پس بین چند حدس مجاز، بسامد کوچک‌تر به جواب دقیق نزدیک‌تر است. دوره برعکس رفتار می‌کند و از پایین تقریب زده می‌شود.',
      'For a stable linear conservative structure an admissible finite-energy shape bounds the fundamental frequency from above. Among such trials the smaller frequency is closer to the exact one. The period is bounded from below.',
    ],
    prompt: [
      'آیا خیز ناشی از وزن همیشه انتخاب خوبی است؟',
      'Is the static shape under self-weight always a good choice?',
    ],
    solution: [
      'در تیر پیوستهٔ متقارن با دو دهانهٔ یکسانِ شکل ۸٫۶٫۳، مود اول پادمتقارن است. بار وزن هر دو دهانه را هم‌جهت خم می‌کند. برای تقلید مود اول باید جهت بار یکی از دهانه‌ها را عوض کرد. همین محدودیت انگیزه‌ای برای رفتن به مدل چنددرجه‌آزادی فصل ۹ است.',
      'The symmetric two-span beam in Fig. 8.6.3 has an antisymmetric first mode. Self-weight bends both spans the same way. Reverse one span’s load to mimic that mode. Such limitations motivate multiple degrees of freedom in Chapter 9.',
    ],
  },
];

function Equation({ expr }: { expr: string }) {
  return (
    <div dir="ltr" className="bg-[#007aff]/5 dark:bg-white/5 px-2 py-3 rounded-xl overflow-x-auto">
      <TextbookMath expr={expr} />
    </div>
  );
}

function Formulas({ fa }: { fa: boolean }) {
  return (
    <section className="lg-card rounded-3xl p-4 sm:p-6 space-y-4">
      <h2 className="text-xl font-black">{fa ? 'چه چیزی را وزن می‌دهیم؟' : 'What gets weighted?'}</h2>
      {[
        [
          'جرم گسترده و تحریک پایه',
          'Mass and ground excitation',
          String.raw`\tilde m=\int_0^L m\psi^2 dx,\quad \tilde L=\int_0^L m\psi\,dx`,
        ],
        ['خمش طره و انحنای شکل', 'Flexure and curvature', String.raw`\tilde k=\int_0^L EI(\psi'')^2 dx`],
        [
          'نیروی گستردهٔ خارجی',
          'Distributed external force',
          String.raw`\tilde p(t)=\int_0^L p(x,t)\psi(x)\,dx`,
        ],
        [
          'ضریب مشارکت و جرم مؤثر',
          'Participation and effective mass',
          String.raw`\tilde\Gamma=\tilde L/\tilde m,\quad M^*=\tilde L^2/\tilde m`,
        ],
        [
          'نیروی معادل طیفی در واحد طول',
          'Spectral force per length',
          String.raw`f_o(x)=\tilde\Gamma m(x)\psi(x)A`,
        ],
        [
          'جرم طبقات و تحریک پایه',
          'Floor masses and ground excitation',
          String.raw`\tilde m=\sum m_j\psi_j^2,\quad \tilde L=\sum m_j\psi_j`,
        ],
        [
          'سختی قاب برشی با پایهٔ ثابت',
          'Shear building with fixed base',
          String.raw`\tilde k=\sum k_j(\psi_j-\psi_{j-1})^2,\quad \psi_0=0`,
        ],
        [
          'بسامد زاویه‌ای و دورهٔ ریلی',
          'Angular frequency and period',
          String.raw`\omega_R=\sqrt{\tilde k/\tilde m},\quad T_R=2\pi/\omega_R`,
        ],
        [
          'خیز استاتیکی تحت بارهای افقی برابر وزن طبقات',
          'Static deflections under lateral loads equal to floor weights',
          String.raw`\omega_R^2=g\frac{\sum W_j u_j}{\sum W_j u_j^2}`,
        ],
        [
          'پیوست ۸ · لختی میلهٔ یکنواخت و دیسک حول مرکز جرم',
          'Appendix 8 · uniform bar and disc about centroid',
          String.raw`I_{bar}=mL^2/12,\quad I_{disc}=mR^2/2`,
        ],
      ].map(([f, e, formula]) => (
        <div key={e} className="space-y-2">
          <h3 className="font-bold">{fa ? f : e}</h3>
          <Equation expr={formula} />
        </div>
      ))}
      <p>
        {fa
          ? 'در فرمول خیز استاتیکی، جابه‌جایی‌ها را با واحد واقعی وارد کن. اگر فقط نسبت جابه‌جایی‌ها را داری، از نسبت سختی به جرم تعمیم‌یافته استفاده کن.'
          : 'Use actual deflections with units in the static formula. With only relative ordinates, use the generalized stiffness-to-mass ratio.'}
      </p>
    </section>
  );
}

const checks: CheckQuestion[] = [
  {
    question: [
      'اگر تابع شکل را سه برابر کنیم و حرکت واقعی ثابت بماند، دوره چه تغییری می‌کند؟',
      'If the trial shape is multiplied by three for the same physical motion, what happens to the period?',
    ],
    options: [
      ['سه برابر', 'ثابت', 'یک‌سوم'],
      ['Triples', 'Unchanged', 'One third'],
    ],
    answer: 1,
    feedback: [
      ['سختی هم مثل جرم تغییر می‌کند.', 'Stiffness scales along with mass.'],
      [
        'درست است. جرم و سختی هر دو ۹ برابر می‌شوند و نسبتشان ثابت می‌ماند.',
        'Both mass and stiffness scale by nine. Their ratio stays fixed.',
      ],
      [
        'مختصات تعمیم‌یافته یک‌سوم می‌شود. دوره مستقل از مقیاس است.',
        'The coordinate falls to one third. Period is independent of scale.',
      ],
    ],
  },
  {
    question: [
      'در قاب برشی، مقدار شکل در دو کف مجاور ۰٫۴ و ۰٫۷ است. کدام عدد در سختی همان طبقه ضرب می‌شود؟',
      'Two adjacent floor ordinates are 0.4 and 0.7. Which factor multiplies the story stiffness?',
    ],
    options: [
      ['۰٫۰۹', '۰٫۳۰', '۰٫۴۹'],
      ['0.09', '0.30', '0.49'],
    ],
    answer: 0,
    feedback: [
      [
        'درست است. اختلاف ۰٫۳ است و مربعش ۰٫۰۹ می‌شود.',
        'Correct. The difference is 0.3 and its square is 0.09.',
      ],
      ['اختلاف را پیدا کردی. حالا آن را به توان دو برسان.', 'You have the difference. Now square it.'],
      [
        'این مربع حرکت کف بالاست. حرکت کف پایین را هم وارد کن.',
        'That squares only the upper floor. Include the lower floor too.',
      ],
    ],
  },
  {
    question: [
      'کدام دورهٔ ریلی از بین این سه شکل مجاز به دورهٔ اول همان طره نزدیک‌تر است؟',
      'Which Rayleigh period from three admissible shapes is closest to the fundamental period of the same cantilever?',
    ],
    options: [
      ['۰٫۵۹۶', '۰٫۷۲۸', '۰٫۷۴۷'],
      ['0.596 s', '0.728 s', '0.747 s'],
    ],
    answer: 2,
    feedback: [
      [
        'دورهٔ کوتاه‌تر یعنی بسامد بالاتر. به کران بالای بسامد دقت کن.',
        'A shorter period means a higher frequency. Recall the upper bound.',
      ],
      [
        'شکل کسینوسی برآورد خوبی است. شکل بار نوک بسامد کمتری می‌دهد.',
        'The cosine is close. The tip-load shape gives a lower frequency.',
      ],
      [
        'درست است. هر سه دوره از پایین تقریب می‌زنند. بزرگ‌ترینشان به جواب نزدیک‌تر است.',
        'Correct. All three are lower bounds on period. The longest is closest.',
      ],
    ],
  },
];

export default function ChopraCh08TextbookStudio({ langMode }: { langMode: LangMode }) {
  const fa = langMode !== 'en';
  const lang = fa ? 0 : 1;
  const [model, change] = useState(initialTower);
  const tower = { model, change, fa };
  const recordStudio = useMemo(() => createTowerStudio(model), [model]);
  const { activeTab, select } = useChapterTab();
  const account = useOptionalAccountSession();
  return (
    <section
      className="chopra-studio space-y-3 text-base leading-8"
      dir={fa ? 'rtl' : 'ltr'}
      data-testid="chopra-ch08-studio"
    >
      <ChapterTabs chapter={8} fa={fa} active={activeTab} select={select} />
      {activeTab === 'textbook' && (
        <ChapterPages chapter={8} fa={fa} parts={parts} intro={<RayleighLab {...tower} />}>
          {parts.map((p) => (
            <article key={p.sec} className="lg-card rounded-3xl p-4 sm:p-6 space-y-4">
              <h2 className="chopra-print-heading text-lg font-bold">
                <bdi>{p.sec}</bdi> {fa ? p.titleFa : p.titleEn}
              </h2>
              <p>{p.intro[lang]}</p>
              <Equation expr={p.formula} />
              <p>{p.note[lang]}</p>
              <details className="border-t uni-divider pt-2">
                <summary className="cursor-pointer min-h-11 py-2 font-bold text-[#005abb] dark:text-sky-300">
                  {p.prompt[lang]}
                </summary>
                <p>{p.solution[lang]}</p>
              </details>
            </article>
          ))}
        </ChapterPages>
      )}
      {activeTab === 'animations' && (
        <Suspense fallback={<div className="h-72 lg-card rounded-3xl animate-pulse" />}>
          <div className="lg-card rounded-3xl p-3 sm:p-4">
            <TowerControls {...tower} />
          </div>
          <Multimedia recordStudio={recordStudio} lessonId="f7_ch08" langMode={langMode} />
        </Suspense>
      )}
      {activeTab === 'diagrams_tables' && <Formulas fa={fa} />}
      {activeTab === 'seismic_clinic' && <ChapterExamples fa={fa} />}
      {activeTab === 'synthesis' && (
        <Checkpoint
          checks={checks}
          fa={fa}
          questionIds={['ch08_q1', 'ch08_q2', 'ch08_q3']}
          onAttemptComplete={(result) => {
            if (account?.status === 'signed_in') {
              void account.recordExamAttempt({
                examKind: 'chopra_quiz',
                examId: 'chopra_ch08_checkpoint',
                score: result.score,
                total: result.total,
                wrongQuestionIds: result.wrongQuestionIds,
              });
            }
          }}
        />
      )}
    </section>
  );
}
