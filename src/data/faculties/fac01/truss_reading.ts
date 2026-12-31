type Pair = [fa: string, en: string];
type SectionId = 'shape' | 'axial' | 'zero' | 'reactions' | 'pin' | 'transfer' | 'section' | 'graphic' | 'moving';

export interface TrussUnit {
  id: SectionId;
  topic: Pair;
  title: Pair;
  lead: Pair;
  steps: { text: Pair; math?: string }[];
  question: Pair;
  choices: { label: Pair; why: Pair }[];
  correct: number;
}

const tex = String.raw;
export const TRUSS_UNITS: TrussUnit[] = [
  {
    id: 'shape',
    topic: ['شکل و پایداری', 'Shape and stability'],
    title: ['چرا وسط قاب یک قطر می‌گذاریم؟', 'Why put a diagonal in a frame?'],
    lead: [
      'چهار خط‌کش را با پونز به شکل مستطیل به هم وصل کنید. خط‌کش‌ها «عضو» و محل اتصالشان «گره» است. اگر لبهٔ بالا را به پهلو هل بدهید، کدام فاصله تغییر می‌کند؟',
      'Pin four rulers together as a rectangle. Each ruler is a member and each pin is a joint. Push the top sideways. Which distance changes?',
    ],
    steps: [
      { text: [
        'در چهارضلعی، زاویهٔ گوشه‌ها عوض می‌شود و طول هر چهار ضلع ثابت می‌ماند. این حرکت آزاد را مکانیزم می‌گوییم. با افزودن یک قطر، دو مثلث می‌سازیم. حالا برای تغییر شکل باید دست‌کم طول یک عضو عوض شود.',
        'The corners of the quadrilateral can rotate while all four sides keep their lengths. This free motion is a mechanism. One diagonal makes two triangles. Further distortion now requires a member to change length.',
      ] },
      { text: [
        'خرپا شبکه‌ای از اعضای مستقیم است. در مدل صفحه‌ای، هر گره دو معادلهٔ تعادل دارد. برای $j$ گره، $m$ نیروی عضو و $r$ مؤلفهٔ واکنش را با تعداد معادلات مقایسه می‌کنیم. مفصل و غلتک روی‌هم سه واکنش دارند. بدون قطر، هفت مجهول در برابر هشت معادله داریم. با افزودن قطر، تعداد نیروهای مجهول عضو از چهار به پنج می‌رسد.',
        'A truss is a network of straight members. Each plane joint supplies two equilibrium equations. Compare the $m$ member forces and $r$ reaction components with the equations at $j$ joints. The pin and roller give three reactions. Without the diagonal there are seven unknowns for eight equations. Adding the diagonal raises the member count from four to five.',
      ], math: tex`m+r=5+3=8=2j` },
      { text: [
        'این برابری فقط شمارش است. تکیه‌گاه‌ها باید جابه‌جایی و دوران کل سازه را بگیرند و داخل سازه هم نباید مکانیزم باقی بماند. در خرپای پایدار، هر مجهول اضافی یک درجه نامعینی ایجاد می‌کند.',
        'The count alone cannot guarantee stability. Supports must prevent rigid translation and rotation, and the members must prevent internal mechanisms. For a stable truss, each excess unknown adds one degree of indeterminacy.',
      ] },
    ],
    question: ['با برداشتن قطر و ثابت ماندن تکیه‌گاه‌ها چه می‌شود؟', 'Remove the diagonal but keep the supports. What happens?'],
    choices: [
      { label: ['فقط نیروی اعضا بیشتر می‌شود', 'Forces simply increase'], why: ['ابتدا امکان حرکت را بررسی کنید. چهار ضلع می‌توانند بدون تغییر طول بچرخند.', 'Check motion first. The four sides can rotate without stretching.'] },
      { label: ['قاب به پهلو حرکت آزاد دارد', 'The frame can sway freely'], why: ['یک مجهول کم می‌شود و مستطیل می‌تواند به متوازی‌الاضلاع تبدیل شود.', 'One unknown disappears and the rectangle can become a parallelogram.'] },
      { label: ['یک درجه نامعین می‌شود', 'It gains one redundancy'], why: ['برداشتن عضو از تعداد مجهول‌ها کم می‌کند. دوباره $m+r$ را بشمارید.', 'Removing a bar reduces the unknown count. Count $m+r$ again.'] },
    ],
    correct: 1,
  },
  {
    id: 'axial',
    topic: ['کشش و فشار', 'Tension and compression'],
    title: ['پیکان نیرو را روی کدام جسم می‌کشیم؟', 'Which body does the arrow act on?'],
    lead: [
      'در مدل ایده‌آل، بار را به گره‌ها می‌دهیم. مفصل اصطکاک ندارد و لنگر منتقل نمی‌کند. پس روی یک میلهٔ مستقیم و بی‌وزن فقط دو نیرو، یکی در هر سر، وارد می‌شود.',
      'In the ideal model, loads act at joints. A frictionless pin transmits no moment. A straight weightless bar has just two forces acting on it, one at each end.',
    ],
    steps: [
      { text: [
        'برای تعادل، دو نیرو باید برابر و مخالف باشند. اگر روی یک خط نباشند، زوج نیرو می‌سازند و میله می‌چرخد. پس خط اثر هر دو از دو سر عضو می‌گذرد و نیرو محوری است.',
        'Equilibrium requires equal and opposite forces. If their lines of action were offset, they would form a couple. Both must act along the line through the two pins, so the force is axial.',
      ] },
      { text: [
        'برای رسم نمودار جسم آزاد، جسم مورد نظر را تنها بکشید و اثر هر اتصال حذف‌شده را با نیرو جایگزین کنید. میلهٔ کشیده گره‌ها را به سوی هم می‌کشد، در حالی که گره‌ها دو سر میله را از هم دور می‌کنند.',
        'To draw a free-body diagram, isolate one body and replace each removed connection by its force. A stretched bar pulls the joints together while the joints pull the ends of the bar apart.',
      ] },
      { text: [
        'در حل گره، ابتدا همهٔ مجهول‌ها را رو به بیرون فرض کنید. با این قرارداد $N>0$ کشش و $N<0$ فشار است. در سر دیگر عضو همان عدد علامت‌دار را نگه دارید و بردار یکه را برعکس کنید.',
        'On an isolated joint assume unknown arrows point away. Then $N>0$ means tension and $N<0$ compression. At the opposite joint keep the signed value and reverse the unit vector.',
      ], math: tex`\vec F_A=N\hat e_{AB},\qquad \vec F_B=-\vec F_A` },
    ],
    question: ['عضو افقی $AB$ با $A$ در چپ، تحت فشار است. عضو به گره $A$ چه نیرویی می‌دهد؟', 'A horizontal bar $AB$ is compressed with $A$ on the left. How does it act on joint $A$?'],
    choices: [
      { label: ['به چپ', 'To the left'], why: ['عضو فشاری دو گره را از هم دور می‌کند. روی خود میله پیکان‌ها برعکس‌اند.', 'Compression pushes the joints apart. The forces on the bar itself are reversed.'] },
      { label: ['به راست', 'To the right'], why: ['این جهت نیروی گره چپ بر میله است. برای نیروی میله بر گره، پیکان را برگردانید.', 'That is the force of the left joint on the bar. Reverse it for the force on the joint.'] },
      { label: ['رو به بالا', 'Upwards'], why: ['محور عضو افقی است. نیروی قائم به میله لنگر می‌دهد.', 'The bar is horizontal. A vertical end force would produce a moment.'] },
    ],
    correct: 0,
  },
  {
    id: 'zero',
    topic: ['عضو صفرنیرو', 'Zero-force members'],
    title: ['چطور بدون حل کل خرپا یک نیرو را پیدا کنیم؟', 'Can you find a force before solving the truss?'],
    lead: [
      'در خرپای سقفی، ابتدا بار را روی رأس $C$ بگذارید. گره پایینی $D$ را جدا کنید. دو عضو افقی‌اند و فقط $CD$ می‌تواند در راستای قائم نیرو بدهد.',
      'On the roof truss put the load at the apex $C$. Isolate the bottom joint $D$. Two bars are horizontal and only $CD$ can supply a vertical force.',
    ],
    steps: [
      { text: [
        'وقتی در $D$ بار یا واکنش نداریم، چیزی نیست که مؤلفهٔ قائم $CD$ را خنثی کند. اگر بار را به $D$ منتقل کنیم، همین عضو باید تمام بار را به بالا بکشد.',
        'With no load or reaction at $D$, nothing can balance a vertical force in $CD$. Move the load to $D$ and the same bar has to pull upwards with the full load.',
      ], math: tex`\sum F_{y,D}=N_{CD}-P_D=0` },
      { text: [
        'قاعدهٔ سه عضو را در هر زاویه‌ای می‌توانید به کار ببرید. اگر دو عضو هم‌راستا باشند و نیروی خارجی در گره نباشد، تعادل عمود بر آن دو، نیروی عضو سوم را صفر می‌کند. در گره بی‌بار با فقط دو عضو غیرهم‌راستا، نیروی هر دو صفر است.',
        'The three-bar rule works at any angle. At an unloaded joint with two collinear members, balance perpendicular to their line makes the third force zero. If only two noncollinear members meet at an unloaded joint, both forces vanish.',
      ] },
      { text: [
        'عضو صفرنیرو را فقط در محاسبهٔ همین حالت بار کنار بگذارید. ممکن است با تغییر بار فعال شود یا از کمانش عضوی دیگر جلوگیری کند.',
        'Omit a zero-force term only for this load case. The bar may carry another loading pattern or brace a compression member against buckling.',
      ] },
    ],
    question: ['اگر به جای بار رأس، $12$ کیلونیوتن رو به پایین در $D$ وارد شود، $N_{CD}$ چقدر است؟', 'Replace the apex load with a downward $12$ kN load at $D$. What is $N_{CD}$?'],
    choices: [
      { label: ['$0$', '$0$'], why: ['اکنون خود گره $D$ بار دارد. شرط بی‌بار بودن برقرار نیست.', 'The load now acts at $D$, so the unloaded-joint rule no longer applies.'] },
      { label: ['$-12$ kN', '$-12$ kN'], why: ['فشار، گره پایین را به پایین می‌راند و به بار اضافه می‌شود.', 'Compression would push the lower joint down, adding to the load.'] },
      { label: ['$+12$ kN', '$+12$ kN'], why: ['فقط عضو قائم می‌تواند بار را در جهت بالا متعادل کند. پس کششی است.', 'Only the vertical member can balance the load upwards. It is in tension.'] },
    ],
    correct: 2,
  },
  {
    id: 'reactions',
    topic: ['واکنش‌های پل', 'Bridge reactions'],
    title: ['کدام تکیه‌گاه سهم بیشتری از بار می‌گیرد؟', 'Which support carries more load?'],
    lead: [
      'از اینجا به بعد یک پل را حل می‌کنیم. سه دهانهٔ چهارمتری و ارتفاع سه متر دارد. در $B$ بار $36$ و در $C$ بار $18$ کیلونیوتن وارد می‌شود. چهار مثلث به هم متصل‌اند و با ۹ عضو، ۶ گره و ۳ واکنش، شمارش معینی هم برقرار است.',
      'We will use one bridge from here on. It has three four-metre panels and a height of three metres. Loads of $36$ and $18$ kN act at $B$ and $C$. Four triangles provide rigidity. Nine bars, six joints and three reactions satisfy the determinacy count.',
    ],
    steps: [
      { text: [
        'کل پل را یک جسم بگیرید. نیروهای داخلی دو سر هر عضو همدیگر را خنثی می‌کنند. مفصل $A$ دو واکنش و غلتک روی سطح افقی در $D$ یک واکنش قائم دارد. چون بار افقی نداریم، $A_x=0$.',
        'Isolate the whole bridge. The two end forces of each internal bar cancel. The pin at $A$ has two reactions and the roller on a horizontal surface at $D$ has one vertical reaction. No horizontal load means $A_x=0$.',
      ] },
      { text: [
        'لنگر پادساعت‌گرد را مثبت بگیرید. با انتخاب $A$ به‌عنوان مرکز، بازوی هر دو واکنش آن صفر است. بارها پل را ساعت‌گرد و واکنش $D$ آن را پادساعت‌گرد می‌چرخاند.',
        'Take counterclockwise moments as positive. Choose $A$ as the centre to eliminate both pin reactions. Each load turns the bridge clockwise and the reaction at $D$ turns it counterclockwise.',
      ], math: tex`12D_y-36(4)-18(8)=0,\qquad D_y=24\,\mathrm{kN}` },
      { text: [
        'هر دو واکنش باید روی‌هم $54$ کیلونیوتن باشند. بار بزرگ‌تر به مفصل نزدیک‌تر است، پس انتظار داریم سهم مفصل بیشتر باشد.',
        'Together the supports must carry $54$ kN. The heavier load is nearer the pin, so the pin should carry more.',
      ], math: tex`A_y=36+18-24=30\,\mathrm{kN}` },
    ],
    question: ['اگر جای دو بار را عوض کنیم، واکنش غلتک $D$ چند کیلونیوتن می‌شود؟', 'Swap the two loads. What is the reaction at $D$ in kN?'],
    choices: [
      { label: ['$24$', '$24$'], why: ['مجموع بار ثابت است اما بازوی بار بزرگ‌تر نسبت به $A$ دو برابر شده است.', 'The total is unchanged but the larger load now has twice its previous arm about $A$.'] },
      { label: ['$30$', '$30$'], why: ['بارگذاری قرینهٔ حالت قبل شده و واکنش‌های قائم جای خود را عوض می‌کنند.', 'The loading is mirrored, so the two vertical reactions exchange values.'] },
      { label: ['$27$', '$27$'], why: ['تقسیم مساوی به برآیندی در وسط دهانه نیاز دارد. اکنون بار بزرگ‌تر سمت راست است.', 'An equal split requires a centred resultant. The heavier load is now on the right.'] },
    ],
    correct: 1,
  },
  {
    id: 'pin',
    topic: ['حل گره A', 'Joint A'],
    title: ['چرا از گره A شروع می‌کنیم؟', 'Why start at joint A?'],
    lead: [
      'به بارهای اصلی برگردید. در گره $A$، واکنش $30$ کیلونیوتنی معلوم است و فقط $AB$ و $AE$ مجهول‌اند. در صفحه دو معادله داریم، پس از این گره می‌توانیم شروع کنیم.',
      'Return to the original loads. At $A$ the $30$ kN reaction is known. Only $AB$ and $AE$ are unknown. Two equilibrium equations suffice here.',
    ],
    steps: [
      { text: [
        'از $A$ تا $E$ چهار متر به راست و سه متر بالا می‌رویم. طول عضو پنج متر است. هر واحد نیروی کششی فرضی، $4/5$ واحد به راست و $3/5$ واحد به بالا سهم دارد.',
        'From $A$ to $E$ go four metres right and three up. The member length is five metres. Each unit of assumed tension contributes $4/5$ to the right and $3/5$ upwards.',
      ], math: tex`\hat e_{AE}=\frac{(4,3)}{\sqrt{4^2+3^2}}=(0.8,0.6)` },
      { text: [
        'اول راستای قائم را انتخاب کنید تا $AB$ از معادله حذف شود. علامت منفی می‌گوید $AE$ بر خلاف فرض اولیه، گره را به چپ و پایین می‌فشارد.',
        'Start vertically so $AB$ drops out. The negative result means $AE$ actually pushes the joint down and to the left.',
      ], math: tex`30+0.6N_{AE}=0,\qquad N_{AE}=-50\,\mathrm{kN}` },
      { text: [
        'در معادلهٔ افقی همان عدد منفی را بگذارید. حالا نیروی $AB$ باید به راست باشد تا مؤلفهٔ افقی عضو فشاری را خنثی کند.',
        'Keep the negative sign in the horizontal equation. The force in $AB$ must point right to balance the horizontal push.',
      ], math: tex`N_{AB}=-0.8(-50)=+40\,\mathrm{kN}` },
    ],
    question: ['عضو $AE$ در سر دیگرش به گره $E$ چه مؤلفه‌هایی می‌دهد؟ ترتیب اعداد افقی، قائم است.', 'What components does $AE$ apply to joint $E$? Give horizontal then vertical values.'],
    choices: [
      { label: ['$(+40,+30)$', '$(+40,+30)$'], why: ['بردار در $A$ برابر $(-40,-30)$ بود. در $E$ هر دو مؤلفه برعکس می‌شوند و عضو همچنان فشاری است.', 'At $A$ the vector was $(-40,-30)$. Both components reverse at $E$ and the bar remains compressed.'] },
      { label: ['$(−40,−30)$', '$(−40,−30)$'], why: ['این نیرو روی گره $A$ است. دو سر عضو نمی‌توانند هر دو به یک سو نیرو بدهند.', 'That vector acts at $A$. The bar cannot push both joints in the same direction.'] },
      { label: ['$(+30,+40)$', '$(+30,+40)$'], why: ['ضلع افقی بزرگ‌تر است. مؤلفهٔ افقی را با $4/5$ حساب کنید.', 'The horizontal leg is longer. Use $4/5$ for the horizontal component.'] },
    ],
    correct: 0,
  },
  {
    id: 'transfer',
    topic: ['از E تا B', 'From E to B'],
    title: ['چطور نیروی یک گره به گره بعد می‌رسد؟', 'How do we carry a force into the next joint?'],
    lead: [
      'بعد از $A$، رفتن مستقیم به $B$ سه مجهول باقی می‌گذارد. در $E$ فقط دو مجهول داریم. نیروی عضو $AE$ را با جهت واقعی روی $E$ رسم کنید و ابتدا این گره را ببندید.',
      'Going straight from $A$ to $B$ leaves three unknowns. At $E$ there are only two. Draw the actual force of $AE$ on $E$ and balance that joint first.',
    ],
    steps: [
      { text: [
        'در $E$، برای مقابله با $40$ به راست و $30$ به بالا، عضو $EF$ باید به چپ فشار بدهد و $BE$ باید به پایین بکشد. پس $BE$ در سر پایین خود، $B$ را به بالا می‌کشد.',
        'At $E$, balance the $40$ rightward and $30$ upward components. Member $EF$ pushes left and $BE$ pulls down. The opposite end of $BE$ therefore pulls $B$ upwards.',
      ], math: tex`N_{EF}=-40\,\mathrm{kN},\qquad N_{BE}=+30\,\mathrm{kN}` },
      { text: [
        'در $B$ بار رو به پایین $36$ است. برای تعادل هنوز $6$ کیلونیوتن رو به بالا کم داریم. این مقدار فقط مؤلفهٔ قائم قطر است. برای یافتن کل نیرو بر $0.6$ تقسیم کنید.',
        'The downward load at $B$ is $36$ kN. The missing $6$ kN upwards is only the vertical component of the diagonal. Divide by $0.6$ to find the full force.',
      ], math: tex`30-36+0.6N_{BF}=0,\qquad N_{BF}=+10\,\mathrm{kN}` },
      { text: [
        'در راستای افقی، $AB$ گره را با $40$ به چپ می‌کشد و قطر $8$ به راست می‌دهد. باقی‌مانده را $BC$ تأمین می‌کند. برای پایان حل، به‌ترتیب سراغ $D$ و $C$ بروید و جمع نیروها را در $F$ کنترل کنید.',
        'Horizontally, $AB$ pulls left with $40$ kN and the diagonal contributes $8$ kN right. Member $BC$ supplies the rest. Finish at $D$ and $C$, then check the sums at $F$.',
      ], math: tex`-40+0.8(10)+N_{BC}=0,\qquad N_{BC}=+32\,\mathrm{kN}` },
    ],
    question: ['اگر نیروی قطر را اشتباهاً $6$ کیلونیوتن بگیریم، جمع قائم گره $B$ با مثبت رو به بالا چقدر می‌شود؟', 'If you incorrectly use $6$ kN for the diagonal, what vertical residual remains at $B$ with upward positive?'],
    choices: [
      { label: ['$0$', '$0$'], why: ['عضو مایل است. تمام نیروی آن در جهت قائم عمل نمی‌کند.', 'The bar is inclined. Only part of its force acts vertically.'] },
      { label: ['$+3.6$ kN', '$+3.6$ kN'], why: ['این فقط سهم قطر است. دو نیروی قائم دیگر را نیز جمع کنید.', 'That is the diagonal contribution alone. Include the other two forces.'] },
      { label: ['$-2.4$ kN', '$-2.4$ kN'], why: ['$30-36+0.6(6)=-2.4$. با نیروی صحیح $10$ جمع صفر می‌شود.', '$30-36+0.6(6)=-2.4$. The correct force of $10$ balances the joint.'] },
    ],
    correct: 2,
  },
  {
    id: 'section',
    topic: ['مقطع ریتر', 'Ritter section'],
    title: ['اگر فقط نیروی BC را بخواهیم چه کنیم؟', 'What if we only need the force in BC?'],
    lead: [
      'از سه عضو $EF$ و $BF$ و $BC$ برش بزنید. قسمت چپ را نگه دارید. هر عضو بریده را با یک نیروی محوری رو به بیرون جایگزین کنید. این بار یک جسم صلب دارید و می‌توانید لنگر هم بگیرید.',
      'Cut through $EF$, $BF$ and $BC$. Keep the left side and replace each cut member by an outward axial force. This free body is extended, so you can also take moments.',
    ],
    steps: [
      { text: [
        'برای حذف دو مجهول دیگر، خط اثر $EF$ و $BF$ را تا تقاطعشان در $F$ ادامه دهید. مرکز لنگر می‌تواند بیرون جسم باشد. فاصلهٔ عمود $F$ تا خط افقی $BC$ برابر ارتفاع پل است.',
        'Extend the lines of $EF$ and $BF$ to their intersection at $F$. The moment centre may lie outside the retained body. The perpendicular arm of $BC$ is the bridge height.',
      ], math: tex`-30(8)+36(4)+3N_{BC}=0,\qquad N_{BC}=+32\,\mathrm{kN}` },
      { text: [
        'برای یافتن $EF$ حول $B$ لنگر بگیرید. اکنون $BC$ و $BF$ و حتی بار $36$ در معادله سهمی ندارند. نیروی فرضی یال بالا به راست و لنگرش ساعت‌گرد است.',
        'For $EF$, take moments about $B$. The forces in $BC$ and $BF$ and the $36$ kN load all drop out. Assumed tension in the top chord turns the body clockwise.',
      ], math: tex`-30(4)-3N_{EF}=0,\qquad N_{EF}=-40\,\mathrm{kN}` },
      { text: [
        'هر دو یال افقی‌اند. تعادل قائم مستقیم نیروی قطر را می‌دهد. اگر سه خط اثر هم‌رس یا هر سه موازی باشند، نمی‌توانید هر سه مجهول را از یک برش به دست آورید.',
        'Both chords are horizontal. Vertical balance gives the diagonal directly. Three concurrent or three parallel lines of action would prevent solving all three unknowns from one cut.',
      ], math: tex`N_{BF}=(36-30)/0.6=+10\,\mathrm{kN}` },
    ],
    question: ['اگر سمت راست را جدا کنیم، نیروی محوری $BC$ چه می‌شود؟', 'Keep the right side instead. What happens to the axial force in $BC$?'],
    choices: [
      { label: ['$-32$ kN', '$-32$ kN'], why: ['جهت پیکان برش عوض می‌شود، اما جهت فرض کشش هم عوض می‌شود.', 'The cut arrow reverses, but so does the assumed tension direction.'] },
      { label: ['$+32$ kN', '$+32$ kN'], why: ['عضو هر دو قسمت را به سوی هم می‌کشد. علامت محوری در هر دو حل مثبت است.', 'The bar pulls the two parts together. Tension is positive on either side.'] },
      { label: ['$+16$ kN', '$+16$ kN'], why: ['دو قسمت نیرو را نصف نمی‌کنند. هر دو یک نیروی داخلی را حس می‌کنند.', 'The two parts share the same internal force, not half each.'] },
    ],
    correct: 1,
  },
  {
    id: 'graphic',
    topic: ['ترسیم کرمونا', 'Cremona construction'],
    title: ['چطور از روی طول یک خط نیرو بخوانیم؟', 'How can a line represent a force?'],
    lead: [
      'در شکل سازه طول‌ها بر حسب مترند. در نمودار کرمونا هر پاره‌خط یک بردار نیرو است. حروف روی این نمودار نام فضاهای بیرونی و اعداد نام فضاهای بین اعضا هستند. از مثلث نیروهای گره چپ شروع کنید.',
      'The structural drawing measures metres. Each segment in the Cremona diagram represents a force. Letters on the force diagram label exterior spaces and numbers label spaces between bars. Start with the left joint.',
    ],
    steps: [
      { text: [
        'مقیاس را دو کیلونیوتن در هر میلی‌متر بگیرید. واکنش $30$ را از نقطهٔ $D$ نمودار، به طول $15$ میلی‌متر به بالا تا $A$ بکشید. از $A$ موازی $AE$ و از $D$ موازی $AB$ خط بکشید. تقاطع آن دو نقطهٔ $1$ است.',
        'Use two kN per millimetre. Draw the $30$ kN reaction vertically up from diagram point $D$ to $A$, a distance of $15$ mm. Draw a parallel to $AE$ from $A$ and a parallel to $AB$ from $D$. They meet at point $1$.',
      ] },
      { text: [
        'مسیر $D$ به $A$، سپس $1$ و بازگشت به $D$ را دنبال کنید. بردار $A$ به $1$ به چپ و پایین است. چون خلاف جهت گره چپ به $E$ است، عضو فشاری است. بردار $1$ به $D$ به راست است و کشش $AB$ را نشان می‌دهد.',
        'Trace the loop from $D$ to $A$ to $1$ and back to $D$. The vector from $A$ to $1$ points down and left, opposite to the direction towards $E$, so $AE$ is compressed. The rightward return from $1$ to $D$ indicates tension in $AB$.',
      ], math: tex`|N_{AE}|=25(2)=50\,\mathrm{kN},\qquad |N_{AB}|=20(2)=40\,\mathrm{kN}` },
      { text: [
        'در گره بعد، پاره‌خط مشترک را در جهت مخالف بخوانید. در استودیو، ترسیم را از ابتدا پخش کنید. بسته نشدن چندضلعی نشانه‌ای برای کنترل ترتیب بردارها، موازی بودن خط‌ها و مقیاس است.',
        'At the next joint traverse the shared segment in reverse. Replay construction in the studio. If a polygon fails to close, check vector order, parallels and scale.',
      ] },
    ],
    question: ['در مقیاس $5$ کیلونیوتن بر میلی‌متر، پاره‌خط عضو $AB$ با نیروی $40$ کیلونیوتن چقدر است؟', 'At $5$ kN per millimetre, how long is the segment for the $40$ kN force in $AB$?'],
    choices: [
      { label: ['$8$ mm', '$8$ mm'], why: ['برای یافتن طول، نیرو را بر مقیاس تقسیم می‌کنیم. $40/5=8$.', 'Divide force by scale to obtain length. $40/5=8$.'] },
      { label: ['$20$ mm', '$20$ mm'], why: ['این طول به مقیاس قبلی مربوط است. مقیاس جدید نیروی بیشتری در هر میلی‌متر نشان می‌دهد.', 'That length used the preceding scale. Each millimetre now represents more force.'] },
      { label: ['$200$ mm', '$200$ mm'], why: ['واحدها را بنویسید. برای رسیدن به میلی‌متر باید بر کیلونیوتن بر میلی‌متر تقسیم کنید.', 'Track the units. Dividing kN by kN per mm gives mm.'] },
    ],
    correct: 0,
  },
  {
    id: 'moving',
    topic: ['بار متحرک', 'Moving load'],
    title: ['چه وقت قطر پل از کشش به فشار می‌رسد؟', 'When does the diagonal change from tension to compression?'],
    lead: [
      'بارهای قبلی را بردارید. یک محور $80$ کیلونیوتنی روی عرشه حرکت می‌کند. عرشهٔ بین دو گره را تیر دوسر ساده فرض می‌کنیم. در فاصلهٔ پنج متری از $A$، محور فقط یک متر از $B$ فاصله دارد.',
      'Remove the earlier loads. An $80$ kN axle moves across the deck. Treat the deck between adjacent joints as a simply supported beam. Five metres from $A$ puts the axle just one metre past $B$.',
    ],
    steps: [
      { text: [
        'ابتدا فقط دهانهٔ چهارمتری عرشه را جدا کنید. با لنگر حول $B$ سهم گره $C$ و سپس با تعادل قائم سهم $B$ به دست می‌آید. این دو نیرو روی خرپا رو به پایین‌اند.',
        'Isolate the four-metre deck panel. Take moments about $B$ to find the share at $C$, then use vertical balance for the share at $B$. These two loads act downwards on the truss.',
      ], math: tex`P_C=80\frac{1}{4}=20,\qquad P_B=80-20=60\,\mathrm{kN}` },
      { text: [
        'حالا کل پل را جدا کنید. با لنگر حول $D$، واکنش چپ $46.67$ کیلونیوتن است. در مقطع چپ، اختلاف بار $B$ و واکنش مفصل را مؤلفهٔ قائم قطر جبران می‌کند.',
        'Now isolate the whole bridge. Moments about $D$ give a left reaction of $46.67$ kN. In the left section, the diagonal supplies the difference between the load at $B$ and the pin reaction.',
      ], math: tex`A_y=80\frac{7}{12},\qquad N_{BF}=\frac{60-A_y}{0.6}\approx+22.22\,\mathrm{kN}` },
      { text: [
        'در وسط پل بار دو گره و واکنش هر تکیه‌گاه $40$ است. پس قطر صفرنیرو می‌شود. در هفت‌متری، نیرو به همان اندازه فشاری است. این تحلیل شبه‌استاتیکی است و ضربه، ارتعاش و وزن خود خرپا را لحاظ نمی‌کند.',
        'At midspan each joint load and each reaction is $40$ kN, so the diagonal carries zero. At seven metres it carries the same magnitude in compression. This quasi-static analysis omits impact, vibration and truss self-weight.',
      ] },
    ],
    question: ['در فاصلهٔ هفت متری، کدام کنترل برای قطر اهمیت پیدا می‌کند؟', 'At seven metres which check becomes important for the diagonal?'],
    choices: [
      { label: ['حذف قطر از مدل', 'Remove the diagonal'], why: ['صفر بودن نیرو فقط مربوط به موقعیت قبلی بار بود. هندسه همچنان به قطر وابسته است.', 'The zero force belonged to another position. Stability still depends on the diagonal.'] },
      { label: ['فقط گسیختگی کششی', 'Tensile rupture alone'], why: ['در این موقعیت مؤلفهٔ قائم قطر باید به پایین باشد. علامت محوری را دوباره بررسی کنید.', 'The vertical component now acts downwards. Recheck the axial sign.'] },
      { label: ['کمانش عضو فشاری', 'Compression buckling'], why: ['یک میلهٔ لاغر ممکن است پیش از تسلیم کمانه کند. برای طراحی به طول مؤثر و سختی خمشی هم نیاز دارید.', 'A slender member can buckle before yielding. Design also needs effective length and flexural stiffness.'] },
    ],
    correct: 2,
  },
];
