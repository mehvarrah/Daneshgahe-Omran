import React from 'react';
import type { FacultyId } from '../../data/university_faculties';

type Scene = [React.ReactElement, string, string];
const scenes: Record<FacultyId, Scene> = {
  fac01: [<>
    <path d="M56 126l14-23 14 23zm170 0 14-23 14 23zM51 92h208v10H51Z"/>
    <path stroke="#ff962d" strokeWidth="7" d="M155 30v49m-14-14 14 14 14-14"/>
    <path fill="none" strokeDasharray="5 6" d="M70 104q85 32 170 0"/>
  </>, 'بار وسط تیر ساده، بیشترین لنگر را در وسط دهانه ایجاد می‌کند.', 'A central point load on a simply supported beam produces peak moment at midspan.'],
  fac02: [<>
    <path fill="none" strokeWidth="6" d="M46 111l37-56h144l37 56H46l73-56 36 56 36-56 36 56H83V55m144 0v56"/>
    {[83,155,227].map(x=><circle key={x} cx={x} cy="111" r="6" fill="#ffb745"/>)}
  </>, 'در خرپای ایده‌آل با بار گرهی، اعضا نیروی محوری می‌گیرند.', 'Ideal truss members under joint loading carry axial force.'],
  fac03: [<>
    <path fill="#edb46e" d="M0 81h310v79H0Z"/><path fill="#bb7549" d="M0 115l90-14 130 23 90-18v54H0Z"/>
    {[109,155,201].map(x=><path key={x} d={`M${x-6} 85h12v53h-12z`}/>)}
    <path d="M81 72h148v17H81Zm38 0V25h72v47z"/><path stroke="#3886c7" strokeWidth="8" d="M130 39h50m-50 17h50"/>
  </>, 'شمع بار را از طریق جداره و نوک به خاک منتقل می‌کند.', 'Piles transfer load through shaft resistance and end bearing.'],
  fac04: [<>
    <path fill="#385370" stroke="white" d="M14 160Q225 95 129 81T203 52Q108 73 175 78T200 160"/>
    <path stroke="#ffdc70" strokeDasharray="9 6" fill="none" d="M102 160Q243 94 152 80T203 52"/>
    <path d="M239 117V72"/><path fill="#ffbc44" d="M239 42l22 22-22 22-22-22z"/><path fill="none" d="M237 74V61h10"/>
  </>, 'در سرعت ثابت، شعاع کمتر قوس به شتاب جانبی بیشتری نیاز دارد.', 'At constant speed a tighter curve requires greater lateral acceleration.'],
  fac05: [<>
    <path fill="#a5bbd2" d="M54 62l56-31h148v63l-56 31H54Z"/><path d="M54 62h148v63H54z"/>
    <path fill="none" stroke="#3673aa" strokeWidth="5" d="M66 74h124v39H66Z"/>
    {[77,111,145,179].map(x=><circle key={x} cx={x} cy="104" r="6" fill="#f58936"/>)}
  </>, 'میلگردهای پایین تیر در ناحیهٔ لنگر مثبت کشش را تحمل می‌کنند.', 'Bottom bars resist tension in regions of positive bending.'],
  fac06: [<>
    <path fill="#468cd1" d="M75 26h42v105H75zM117 53h147v47H117z"/>
    <path d="M63 22h15v112H63zm51 0h15v112h-15zm15 25h140v10H129zm0 49h140v10H129z"/>
    <path fill="#ffb65c" d="M129 59h54v35h-54Z"/>
    {[144,167].map(x=><g key={x}><circle cx={x} cy="69" r="4"/><circle cx={x} cy="84" r="4"/></g>)}
  </>, 'در اتصال برشی، پیچ‌ها برش تیر را به ورق منتقل می‌کنند.', 'In a shear connection, bolts transfer beam shear to the plate.'],
  fac07: [<>
    <path fill="#488dcc" d="M70 125V31h68v94Z"/><path stroke="#c6f4ff" strokeWidth="8" d="M81 46h46M81 66h46M81 86h46M81 106h46"/>
    <path fill="none" strokeDasharray="5 5" d="M70 125l24-94h68l-24 94"/>
    <path fill="none" stroke="#fa703e" strokeWidth="5" d="M151 99h17l9-21 8 41 12-73 11 66 8-29 12 16h52"/>
  </>, 'تغییرمکان نسبی دو طبقهٔ مجاور، دریفت طبقه است.', 'Storey drift is the relative displacement of adjacent floors.'],
  fac08: [<>
    <path fill="#159cdc" d="M0 61h150l85 53h75v46H0Z"/><path d="M110 39h38l63 95H98Z"/>
    <path stroke="#d4ffff" fill="none" strokeWidth="6" d="M15 78h67m-32 19h27m66-33q50 7 62 45t82 17"/>
  </>, 'فشار آب ساکن با عمق افزایش می‌یابد.', 'Hydrostatic pressure increases with depth.'],
  fac09: [<>
    <path strokeWidth="6" d="M106 65l-37 69m37-69v69m0-69 37 69M230 37v96"/>
    <path stroke="#f66440" strokeDasharray="9 8" strokeWidth="7" d="M230 37v96"/>
    <path fill="#ffb42c" d="M84 32h45v38H84z"/><path d="M97 39h51v15H97Z"/>
    <path strokeDasharray="4 5" d="M149 46h80"/>
  </>, 'ترازیاب، خط دید افقی را برای مقایسهٔ ارتفاع‌ها فراهم می‌کند.', 'A level provides a horizontal sight line for comparing elevations.'],
  fac10: [<>
    <path fill="#ffbc47" d="M83 125V22h15v103zM40 36h219v12H40Z"/>
    <path fill="none" d="M44 36l46-22 145 22m-25 12v35l-25 13m25-13 25 13"/>
    <path d="M162 96h97v14h-97ZM41 48h29v19H41z"/>
  </>, 'ظرفیت مجاز جرثقیل را برای شعاع کاری واقعی از جدول بار بخوانید.', 'Check the crane load chart at the actual working radius.'],
  fac11: [<>
    <path fill="#32a3dd" d="M0 113h310v48H0Z"/><path d="M18 88h274v11H18Z"/>
    <path strokeWidth="7" fill="none" d="M42 115Q155-59 268 115"/>
    <path d="M90 60v28m32-52v52m33-60v60m33-52v52m32-28v28"/>
  </>, 'قوس پل بخشی از بار را به‌صورت رانش افقی به تکیه‌گاه می‌رساند.', 'Bridge arches exert horizontal thrust at their supports.'],
  fac12: [<>
    <path fill="#c6e8ff" d="M60 17h187v116H60Z"/>
    <path fill="#61cfc6" d="M81 111Q140 19 225 56v55Z"/>
    <path stroke="#378acc" d="M105 111V81m25 30V62m25 49V51m25 60V49m25 62V50"/>
    <path d="M81 28v83h154" fill="none"/>
  </>, 'انتگرال تابع نامنفی، مساحت زیر نمودار آن است.', 'The integral of a nonnegative function gives the area under its graph.'],
  fac13: [<>
    <path fill="#ffc15a" d="M41 49h228v82H41Z"/><path d="M155 51Q111 23 51 35v82q60-12 104 9 44-21 104-9V35q-60-12-104 16v75Z"/>
    <text x="74" y="87" stroke="none" fill="#135590" fontSize="24" fontWeight="bold">Load</text>
    <path stroke="#2d83c4" d="M177 66h59m-59 16h44m-44 16h53"/>
  </>, 'در مهندسی سازه، واژهٔ Load به معنی بار است.', 'In structural engineering, a load is an action applied to a structure.'],
  fac14: [<>
    {[0,60,120].map(a=><ellipse key={a} cx="155" cy="79" rx="72" ry="25" fill="none" transform={`rotate(${a} 155 79)`}/>)}
    <circle cx="155" cy="79" r="15" fill="#ffb43d"/><circle cx="227" cy="79" r="7"/>
  </>, 'این نماد اتم است؛ الکترون‌ها مدار بیضوی ثابت ندارند.', 'This symbol is schematic. Electrons do not follow fixed elliptical paths.'],
};

export function FacultyScene({id, fa}: {id: FacultyId; fa: boolean}) {
  const [art, persian, english] = scenes[id];
  return <details className="faculty-scene">
    <summary>
      <svg viewBox="0 0 310 160" aria-hidden="true" preserveAspectRatio="none">
        <circle cx="56" cy="40" r="24" fill="#fff1ae"/>
        <path fill="#85bfea" d="M0 79L57 43 102 73 192 30 277 72 310 50V160H0Z"/>
        <path fill="#fff" d="M160 45l32-15 33 16-26-6-4 5-7-8Z"/>
        <path fill="#478ac5" d="M0 84l92-21 103 34 115-28v91H0Z"/>
        <path fill="#279888" d="M0 110q110-30 310 7v43H0Z"/>
        <path fill="#14617b" d="M0 128l119 9 191-18v41H0Z"/>
        <g stroke="#113e71" strokeWidth="3" strokeLinejoin="round" fill="#f4fbff">{art}</g>
      </svg>
      <span>{fa ? 'نکتهٔ شکل' : 'Figure note'}</span>
    </summary>
    <p>{fa ? persian : english}</p>
  </details>;
}
