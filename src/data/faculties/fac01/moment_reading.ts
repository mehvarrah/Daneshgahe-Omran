import type { ReadingUnit } from './guided_reading';

export type MomentUnit = ReadingUnit<'lever' | 'sign' | 'line' | 'varignon' | 'arm' | 'couple' | 'shift' | 'cross' | 'axis'>;
const tex = String.raw;
type Pair = [string, string];
const choice = (label: Pair | string, fa: string, en: string) => ({
  label: typeof label === 'string' ? [label, label] as Pair : label, why: [fa, en] as Pair,
});

export const MOMENT_UNITS: MomentUnit[] = [
  {
    id: 'lever', topic: ['بازوی نیرو', 'Lever arm'],
    title: ['چرا دستگیره را دور از لولا می‌گذاریم؟', 'Why put the handle far from the hinge?'],
    lead: ['از بالا به یک دروازه نگاه کنید. لولا در $O$ است و نیرویی عمود بر لنگه وارد می‌شود. بدون تغییر نیرو، محل فشار را از یک متری به دو متری ببرید.',
      'Look down at a gate hinged at $O$. Push perpendicular to the gate. Keep the force fixed and move the push from one metre to two metres from the hinge.'],
    steps: [
      { text: ['گشتاور یا لنگر، تمایل نیرو به چرخاندن جسم حول یک نقطه یا محور را می‌سنجد. حتی اگر قفل مانع حرکت شود، نیروی دست هنوز حول لولا گشتاور دارد.',
        'Moment measures the turning effect of a force about a point or axis. A lock may prevent motion, but the push still has a moment about the hinge.'] },
      { text: ['خطی در امتداد نیرو بکشید. کوتاه‌ترین فاصلهٔ لولا تا این خط، بازوی نیرو است. چون فشار عمود بر در است، اینجا بازو با فاصلهٔ دست تا لولا برابر است. برای نیروی ۴ کیلونیوتن داریم',
        'Extend the force arrow into a line. The shortest distance from hinge to line is the moment arm. For this perpendicular push it equals the hinge-to-hand distance. With a 4 kN force we get'],
        math: tex`|M_O|=F d_\perp,\quad 4(1)=4,\quad 4(2)=8\,\mathrm{kN\,m}` },
    ],
    question: ['برای حفظ همان گشتاور با نصف کردن بازو چه باید کرد؟', 'How do you keep the moment unchanged when the arm halves?'],
    choices: [
      choice(['نصف کردن نیرو', 'Halve the force'], 'با نصف شدن هر دو عامل، گشتاور به یک‌چهارم می‌رسد.', 'Halving both factors leaves one quarter of the moment.'),
      choice(['دو برابر کردن نیرو', 'Double the force'], 'دو برابر شدن نیرو کاهش بازو را جبران می‌کند.', 'Twice the force compensates for half the arm.'),
      choice(['ثابت نگه داشتن نیرو', 'Keep the force'], 'با نیروی ثابت، گشتاور متناسب با بازو کم می‌شود.', 'At constant force the moment halves with the arm.'),
    ], correct: 1,
  },
  {
    id: 'sign', topic: ['علامت گشتاور', 'Moment sign'],
    title: ['چرخش ساعتگرد است یا پادساعتگرد؟', 'Clockwise or counterclockwise?'],
    lead: ['سمت راست را $+x$ و بالا را $+y$ در نظر بگیرید. نقطهٔ $O$ را ثابت تصور کنید. اگر انتهای راست میله را پایین بکشیم، میله به کدام سو می‌چرخد؟',
      'Take right as $+x$ and up as $+y$. Imagine holding $O$ fixed. Which way would the bar turn if you pulled its right end downward?'],
    steps: [
      { text: ['در این درس پادساعتگرد مثبت است. کشش رو به پایین در سمت راست، ساعتگرد و منفی است. با معکوس کردن نیرو در همان نقطه، فقط علامت گشتاور عوض می‌شود.',
        'We take counterclockwise as positive. Pulling down on the right gives a negative clockwise moment. Reversing the force at that point reverses the sign.'],
        math: tex`M_O=xF_y=(2)(-4)=-8\,\mathrm{kN\,m}` },
      { text: ['برای کنترل علامت، انگشتان دست راست را در سوی چرخش خم کنید. شست رو به بیرون صفحه یعنی مثبت و رو به داخل یعنی منفی.',
        'Curl your right fingers in the turning sense. A thumb pointing out of the page means positive. Into the page means negative.'] },
    ],
    question: ['همین نیروی رو به پایین در دو متریِ چپ $O$ چه گشتاوری دارد؟', 'Move the same downward force two metres left of $O$. Find its moment.'],
    choices: [
      choice('$+8$ kN·m', 'مختصات افقی و نیروی قائم هر دو منفی‌اند. حاصل ضرب مثبت است.', 'Both the horizontal coordinate and vertical force are negative. Their product is positive.'),
      choice('$-8$ kN·m', 'جهت نیرو ثابت است ولی نقطه از سمت راست محور به چپ رفته است.', 'The force still points down but has crossed the pivot.'),
      choice('$0$', 'خط اثر هنوز دو متر از مبدأ فاصله دارد.', 'The line of action still misses the pivot by two metres.'),
    ], correct: 0,
  },
  {
    id: 'line', topic: ['خط اثر', 'Line of action'],
    title: ['نیروی غیرصفر چگونه گشتاور صفر می‌سازد؟', 'How can a nonzero force have zero moment?'],
    lead: ['در نقطهٔ $A=(3,2)$ متر، نیروی $(6,4)$ کیلونیوتن وارد می‌شود. امتداد پیکان را به عقب دنبال کنید. از کدام نقطه می‌گذرد؟',
      'Apply $(6,4)$ kN at $A=(3,2)$ metres. Trace the arrow backwards. Which point does its line pass through?'],
    steps: [
      { text: ['نسبت مؤلفه‌های نیرو با نسبت مختصات نقطه یکی است. خط اثر از مبدأ می‌گذرد. فاصلهٔ مبدأ تا نقطهٔ اعمال نیرو بیش از سه متر است، ولی بازوی عمود صفر است.',
        'The force and position vectors are parallel. The force line goes through the origin. The application point is over three metres away, yet the perpendicular distance is zero.'],
        math: tex`d_\perp=0 \quad\Rightarrow\quad M_O=0` },
      { text: ['جهت نیرو را افقی کنید. اکنون فاصلهٔ عمود دو متر است و کشش به راست در بالای مبدأ ساعتگرد است. در تحلیل خارجی جسم صلب می‌توان نیرو را روی خط اثر خودش لغزاند و این گشتاور ثابت می‌ماند.',
        'Switch to a horizontal pull. The arm is now two metres. Pulling right above the origin turns clockwise. Sliding a force along its own line preserves the external moment on a rigid body.'],
        math: tex`M_O=-2(6)=-12\,\mathrm{kN\,m}` },
    ],
    question: ['اگر نیروی افقی را روی همان خط به $(5,2)$ ببریم، گشتاور چقدر است؟', 'Slide the horizontal pull to $(5,2)$ on the same line. What is its moment?'],
    choices: [
      choice('$-30$ kN·m', 'پنج متر در امتداد نیرو است. بازو باید بر نیرو عمود باشد.', 'Five metres runs along the force. The arm must be perpendicular.'),
      choice('$0$', 'خط افقی هنوز بالای مبدأ است و از آن نمی‌گذرد.', 'The horizontal line still passes above the origin.'),
      choice('$-12$ kN·m', 'ارتفاع و جهت نیرو ثابت‌اند. بازوی دو متری تغییر نکرده است.', 'The direction and the two-metre offset are unchanged.'),
    ], correct: 2,
  },
  {
    id: 'varignon', topic: ['قضیهٔ وارینیون', 'Varignon'],
    title: ['نیروی مایل چه اثری روی پای ستون دارد؟', 'How does an inclined load affect the column base?'],
    lead: ['بازوی یک تابلو به ستون متصل است. در $A=(3,1.5)$ متر، کابل با نیروی $(12,-20)$ کیلونیوتن می‌کشد. پیش از حساب کردن، جهت چرخش هر مؤلفه را حول پایهٔ $O$ حدس بزنید.',
      'A sign bracket is fixed to a column. A cable pulls with $(12,-20)$ kN at $A=(3,1.5)$ m. Predict the turning sense of each component about the base $O$.'],
    steps: [
      { text: ['طبق وارینیون، گشتاور نیرو برابر جمع جبری گشتاور مؤلفه‌هایش حول همان نقطه است. مؤلفهٔ قائم با بازوی افقی سه متر، انتهای راست را پایین می‌کشد.',
        'By Varignon, the force moment equals the algebraic sum of its component moments about the same point. The vertical component pulls down with a horizontal arm of three metres.'],
        math: tex`M_{F_y}=xF_y=3(-20)=-60\,\mathrm{kN\,m}` },
      { text: ['مؤلفهٔ افقی در ارتفاع ۱٫۵ متر به راست می‌کشد. این اثر نیز ساعتگرد است. هر دو سهم را جمع کنید. در حل، یا خود نیرو را حساب کنید یا دو مؤلفه را.',
        'The horizontal pull acts rightward at a height of 1.5 m, also clockwise. Add both terms. Count either the original force or its components once.'],
        math: tex`M_O=xF_y-yF_x=-60-1.5(12)=-78\,\mathrm{kN\,m}` },
    ],
    question: ['اگر فقط مؤلفهٔ افقی به چپ برگردد، گشتاور کل چند کیلونیوتن‌متر است؟', 'Reverse just the horizontal component. What is the total in kN·m?'],
    choices: [
      choice('$+78$', 'برای وارون شدن کل گشتاور، هر دو مؤلفه باید معکوس شوند.', 'Only one component reversed. The downward pull remains.'),
      choice('$-42$', 'سهم افقی مثبت ۱۸ و سهم قائم منفی ۶۰ است.', 'The horizontal term becomes +18 while the vertical term stays −60.'),
      choice('$-78$', 'جهت کشش افقی تغییر کرده و اکنون با اثر قائم مقابله می‌کند.', 'The new horizontal pull now opposes the vertical turning effect.'),
    ], correct: 1,
  },
  {
    id: 'arm', topic: ['فاصلهٔ عمود', 'Perpendicular distance'],
    title: ['بازوی واقعی کابل را چطور پیدا کنیم؟', 'How long is the actual moment arm?'],
    lead: ['برای همان کابل، پای عمود از $O$ روی خط اثر را $H$ بنامید. آیا فاصلهٔ $OH$ می‌تواند از طول $OA$ بزرگ‌تر شود؟',
      'For the same cable let $H$ be the foot of the perpendicular from $O$ to the force line. Could $OH$ ever exceed $OA$?'],
    steps: [
      { text: ['وارینیون گشتاور را به ما داده است. اندازهٔ نیرو را با فیثاغورث پیدا کنید. برای به دست آوردن فاصله، قدر مطلق گشتاور را بر اندازهٔ نیرو تقسیم کنید.',
        'We already know the moment from Varignon. Find force magnitude by Pythagoras. Divide the absolute moment by that magnitude for the distance.'],
        math: tex`d_\perp=\frac{|M_O|}{F}=\frac{78}{\sqrt{12^2+20^2}}\approx3.344\,\mathrm{m}` },
      { text: ['پاره‌خط عمود کوتاه‌ترین مسیر تا خط اثر است. پس بازو از طول بردار مکان بیشتر نمی‌شود. اگر نیرو صفر باشد، خط اثر و بازوی یکتا نداریم.',
        'The perpendicular is the shortest path to the line. The arm cannot exceed the position-vector length. A zero force has no unique line of action or arm.'],
        math: tex`d_\perp\le |OA|=\sqrt{3^2+1.5^2}\approx3.354\,\mathrm{m}` },
    ],
    question: ['کشش کابل را روی همان خط نصف کنید. بازو چه می‌شود؟', 'Halve the pull along the same line. What happens to the arm?'],
    choices: [
      choice(['ثابت می‌ماند', 'Unchanged'], 'گشتاور و نیرو هر دو نصف می‌شوند. نسبت آن‌ها ثابت است.', 'Moment and force both halve. Their ratio stays fixed.'),
      choice(['نصف می‌شود', 'It halves'], 'بازو یک فاصلهٔ هندسی است. خط اثر جابه‌جا نشده است.', 'The arm is a geometric distance. The line did not move.'),
      choice(['دو برابر می‌شود', 'It doubles'], 'با تغییر کشش، گشتاور نیز تغییر می‌کند و صورت کسر ثابت نیست.', 'The moment in the numerator changes with the force too.'),
    ], correct: 0,
  },
  {
    id: 'couple', topic: ['زوج نیرو', 'Force couple'],
    title: ['چرا با جمع نیروی صفر هنوز گشتاور داریم؟', 'How can zero net force leave a moment?'],
    lead: ['به دو لبهٔ یک صفحه، دو نیروی افقی ۱۵ کیلونیوتنی وارد کنید. نیروی بالا به چپ و پایینی به راست است. فاصلهٔ عمود دو خط اثر $0.8$ متر است.',
      'Apply two horizontal 15 kN forces to a plate, leftward at the top and rightward below. Their lines of action are $0.8$ m apart.'],
    steps: [
      { text: ['این دو نیرو موازی، هم‌اندازه و مخالف‌اند. برآیندشان صفر است. حول نقطه‌ای روی خط نیروی پایین، فقط نیروی بالا گشتاور دارد. حاصل یک زوج پادساعتگرد است.',
        'These forces are parallel, equal and opposite. Their sum is zero. About a point on the lower line, only the upper force contributes. The pair gives a counterclockwise couple.'],
        math: tex`\sum F_x=-15+15=0,\qquad M_c=15(0.8)=+12\,\mathrm{kN\,m}` },
      { text: ['مبدأ را به وسط دو خط ببرید. هر نیرو بازوی نصف دارد و هر دو در یک جهت می‌چرخانند. گشتاور زوج مستقل از مبدأ است و در مدل جسم صلب یک بردار آزاد محسوب می‌شود.',
        'Move the origin halfway between the lines. Each arm halves and both turns have the same sense. A couple is independent of the reference point and acts as a free vector on a rigid body.'],
        math: tex`M_c=15(0.4)+15(0.4)=12\,\mathrm{kN\,m}` },
    ],
    question: ['با ثابت ماندن دو نیرو، اگر دو خط اثر بر هم منطبق شوند، چه می‌ماند؟', 'Keep the forces unchanged but bring their lines together. What remains?'],
    choices: [
      choice(['نیروی ۳۰ کیلونیوتنی', 'A 30 kN force'], 'دو پیکان مخالف هم‌اند، پس اندازه‌ها با هم جمع نمی‌شوند.', 'The arrows oppose each other, so their magnitudes do not add.'),
      choice(['همان زوج قبلی', 'The same couple'], 'تغییر فاصلهٔ دو نیرو با تغییر نقطهٔ مرجع فرق دارد. فاصله این بار صفر است.', 'Changing separation differs from moving the reference point. The separation now vanishes.'),
      choice(['نیرو و گشتاور صفر', 'Zero force and moment'], 'برآیند از ابتدا صفر بود. با حذف فاصله، گشتاور نیز صفر می‌شود.', 'The net force was already zero. Removing the separation removes the moment.'),
    ], correct: 2,
  },
  {
    id: 'shift', topic: ['انتقال نیرو', 'Force transfer'],
    title: ['بار خارج از مرکز را چطور به مرکز پی ببریم؟', 'How do we move an eccentric load to the footing centre?'],
    lead: ['ستون ۱۲ کیلونیوتن بار رو به پایین در فاصلهٔ دو متری سمت راست مرکز پی وارد می‌کند. اگر همین بار را روی مرکز بگذاریم، کدام اثر از دست می‌رود؟',
      'A column applies 12 kN downward two metres right of the footing centre. What would be lost if the same load were drawn at the centre?'],
    steps: [
      { text: ['در مرکز، دو نیروی برابر و مخالف با اندازهٔ بار اولیه اضافه کنید. نیروی رو به پایین را نگه دارید. نیروی رو به بالای مرکز همراه بار اولیه یک زوج ساعتگرد می‌سازد.',
        'Add two equal opposite forces at the centre, each the size of the original load. Keep the downward one. The upward one and the original load form a clockwise couple.'],
        math: tex`\vec R=(0,-12)\,\mathrm{kN},\qquad M_O=2(-12)=-24\,\mathrm{kN\,m}` },
      { text: ['حالت «معادل» را انتخاب کنید. همان نیرو در مرکز همراه با زوج لازم است. این معادل‌سازی برای تعادل خارجی جسم صلب است. توزیع تنش موضعی زیر ستون را از آن نتیجه نگیرید.',
        'Choose “Equivalent”. Retain the same force at the centre plus the couple. This equivalence preserves external rigid-body equilibrium. It does not specify the local stress beneath the column.'] },
    ],
    question: ['اگر ستون دو متر به چپِ مرکز منتقل شود، زوج معادل چند کیلونیوتن‌متر است؟', 'Place the column two metres left of centre. Find the equivalent couple in kN·m.'],
    choices: [
      choice('$-24$', 'بازو هم‌اندازه است ولی سمت بار نسبت به مرکز عوض شده است.', 'The distance is unchanged but the load has changed sides.'),
      choice('$+24$', 'با بار رو به پایین در چپ، اثر چرخشی پادساعتگرد است.', 'A downward load on the left acts counterclockwise.'),
      choice('$0$', 'مرکزی رسم کردن نیروی معادل، نیاز به زوج جبرانی را از بین نمی‌برد.', 'Drawing the force at the centre still requires a compensating couple.'),
    ], correct: 1,
  },
  {
    id: 'cross', topic: ['ضرب خارجی', 'Cross product'],
    title: ['گشتاور در فضا به کدام سمت است؟', 'Which way does a spatial moment point?'],
    lead: ['انتهای بازوی جرثقیل در $A=(2,1,0)$ متر نسبت به پایه است. وزنه با نیروی $(0,0,-6)$ کیلونیوتن رو به پایین می‌کشد. این بار یک عدد برای توصیف گشتاور کافی نیست.',
      'A crane tip is at $A=(2,1,0)$ m from its base. The load pulls down with $(0,0,-6)$ kN. A single number no longer describes the entire moment.'],
    steps: [
      { text: ['بردار مکان را از مبدأ به محل نیرو بکشید. انگشتان دست راست را از بردار مکان به سمت نیرو خم کنید. شست جهت ضرب خارجی را نشان می‌دهد. جابه‌جا کردن ترتیب ضرب علامت جواب را عوض می‌کند.',
        'Draw the position vector from the base to the load. Curl your right fingers from position toward force. The thumb gives the cross-product direction. Reversing the order reverses the sign.'],
        math: tex`\vec M_O=\vec r\times\vec F=(yF_z-zF_y,\ zF_x-xF_z,\ xF_y-yF_x)` },
      { text: ['چون نیرو قائم است، حول محور قائم نمی‌چرخاند. سهم حول محور اول حاصل ضرب یک در منفی شش و حول محور دوم منفیِ حاصل ضرب دو در منفی شش است.',
        'A vertical force has no turning effect about the vertical axis. The first component is one times minus six. The second is minus two times minus six.'],
        math: tex`\vec M_O=(-6,12,0)\,\mathrm{kN\,m},\quad|\vec M_O|=6\sqrt5\,\mathrm{kN\,m}` },
    ],
    question: ['اگر نیروی قائم معکوس شود، بردار گشتاور بر حسب کیلونیوتن‌متر چیست؟', 'Reverse the vertical force. Find the new moment vector in kN·m.'],
    choices: [
      choice('$(6,-12,0)$', 'با ثابت ماندن مکان و معکوس شدن نیرو، هر مؤلفهٔ گشتاور معکوس می‌شود.', 'At fixed position, reversing the force negates the cross product.'),
      choice('$(-6,12,0)$', 'اندازه ثابت مانده است ولی جهت بردار گشتاور برمی‌گردد.', 'The magnitude stays fixed but the moment vector reverses.'),
      choice('$(0,0,6)$', 'این بردار نیرو است. گشتاور باید بر بردار نیرو عمود باشد.', 'That is the force vector. The moment must be perpendicular to it.'),
    ], correct: 0,
  },
  {
    id: 'axis', topic: ['گشتاور حول محور', 'Axis moment'],
    title: ['چقدر از گشتاور حول محور لولا عمل می‌کند؟', 'How much moment acts about the hinge axis?'],
    lead: ['در مثال جرثقیل، محور لولا از $O$ می‌گذرد و جهت مثبت آن $(3,4,0)$ است. فقط سهم گشتاور در امتداد این محور را می‌خواهیم.',
      'In the crane example the hinge axis passes through $O$ along $(3,4,0)$. We want the moment component along this specific axis.'],
    steps: [
      { text: ['نقطهٔ مرجع باید روی محور باشد. ابتدا بردار جهت محور را بر طولش تقسیم کنید. سپس مثل تصویر نیرو در درس قبل، ضرب داخلی بردار یکه و گشتاور را بگیرید.',
        'Choose a reference point on the axis. Normalize the axis direction. As in the previous lesson on projections, dot the moment with the unit direction.'],
        math: tex`\hat u=\tfrac15(3,4,0),\qquad M_u=\hat u\cdot\vec M_O=\tfrac{-18+48}{5}=6\,\mathrm{kN\,m}` },
      { text: ['عدد مثبت یعنی چرخش طبق قاعدهٔ دست راست با شست در جهت مثبت محور است. اگر جهت مرجع را برگردانید، عدد تصویر منفی می‌شود ولی بار و بردار گشتاور ثابت می‌مانند.',
        'Positive means a right-hand turn with the thumb along the selected axis. Reverse that reference and the scalar changes sign while the physical load and moment vector stay fixed.'] },
    ],
    question: ['اگر به جای بردار یکه از $(3,4,0)$ استفاده کنید، حاصل عددی چه می‌شود؟', 'What number do you get if you use $(3,4,0)$ without normalizing?'],
    choices: [
      choice('$6$', 'این جواب درست بعد از تقسیم بردار جهت بر طول پنج است.', 'Six is the correct projection after dividing the direction by five.'),
      choice('$-6$', 'این عدد برای بردار یکه با جهت معکوس به دست می‌آید.', 'This comes from using the reversed unit direction.'),
      choice('$30$', 'طول بردار جهت پنج است. جواب خام پنج برابر تصویر واقعی است.', 'The raw direction has length five, making the result five times too large.'),
    ], correct: 2,
  },
];
