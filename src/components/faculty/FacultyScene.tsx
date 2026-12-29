import { useState } from 'react';
import { Lightbulb, X } from 'lucide-react';
import type { FacultyId } from '../../data/university_faculties';
import { FacultyEmblemBadge } from './FacultyEmblem';

const notes: Record<FacultyId, [string, string]> = {
  fac01: [
    'در تیر دو سر ساده با یک بار متمرکز در وسط دهانه، هر تکیه‌گاه نصف بار را می‌گیرد.',
    'With one central point load on a simply supported beam, each support takes half the load.',
  ],
  fac02: [
    'در خرپای ایده‌آل با بارگذاری گرهی، هر عضو فقط نیروی محوری می‌گیرد.',
    'In an ideal truss with loads at the joints, members carry only axial forces.',
  ],
  fac03: [
    'شمع، بار ساختمان را از طریق اصطکاک جداره و مقاومت نوک به خاک منتقل می‌کند.',
    'A pile transfers building loads to the soil through shaft resistance and end bearing.',
  ],
  fac04: [
    'با سرعت یکسان، هرچه شعاع پیچ کوچک‌تر باشد، شتاب جانبی بیشتر می‌شود.',
    'At constant speed a tighter curve requires greater lateral acceleration.',
  ],
  fac05: [
    'در خمش مثبت، میلگردهای طولی پایین تیر کشش را تحمل می‌کنند. خاموت‌ها به مقاومت برشی کمک می‌کنند.',
    'Under positive bending the lower bars resist tension. Stirrups help resist shear.',
  ],
  fac06: [
    'در اتصال برشی، پیچ‌ها نیروی برشی تیر را به ورق اتصال منتقل می‌کنند.',
    'In a shear connection, bolts transfer beam shear to the connection plate.',
  ],
  fac07: [
    'جداسازهای لرزه‌ای بین پی و سازه قرار می‌گیرند تا انتقال حرکت زمین به ساختمان را کاهش دهند.',
    'Seismic isolators between the foundation and superstructure help reduce the transfer of ground motion.',
  ],
  fac08: [
    'فشار آب ساکن با عمق افزایش می‌یابد. به همین دلیل پایین دیوارهٔ سد فشار بیشتری تحمل می‌کند.',
    'Hydrostatic pressure increases with depth. The bottom of a dam faces greater pressure than its crest.',
  ],
  fac09: [
    'توتال استیشن با اندازه‌گیری فاصله و دو زاویه، موقعیت نقطه را نسبت به ایستگاه به دست می‌آورد.',
    'A total station uses distance and two angles to locate a point relative to the instrument.',
  ],
  fac10: [
    'قبل از بلند کردن بار، ظرفیت مجاز جرثقیل را برای شعاع کاری واقعی از جدول بار بخوانید.',
    'Check the crane load chart at the actual working radius before lifting.',
  ],
  fac11: [
    'در پل معلق، آویزها بار عرشه را به کابل‌های اصلی منتقل می‌کنند. کابل‌ها در کشش‌اند.',
    'In a suspension bridge, hangers transfer deck loads to the main cables, which work in tension.',
  ],
  fac12: [
    'روی یک سطح زینی، حرکت در یک جهت می‌تواند ارتفاع را زیاد کند و حرکت در جهت عمود بر آن، ارتفاع را کم کند.',
    'On a saddle surface, a step along one direction can take you uphill while a perpendicular step takes you downhill.',
  ],
  fac13: [
    'در متن‌های سازه‌ای، Load یعنی «بار» و Load path یعنی «مسیر انتقال بار».',
    'In structural engineering, a load path is the route a load takes through a structure to the ground.',
  ],
  fac14: [
    'این مدل، نماد اتم است. الکترون‌ها در مدارهای بیضوی ثابت به دور هسته نمی‌چرخند.',
    'This model is symbolic. Electrons do not follow fixed elliptical paths around the nucleus.',
  ],
};

export function FacultyModel({ id, thumbnail = false }: { id: FacultyId; thumbnail?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <FacultyEmblemBadge facultyId={id} size="md" interactive={false} />;
  return (
    <img
      className="fac-entry-model"
      src={`/images/faculties/${id}.webp`}
      alt=""
      width="760"
      height="440"
      draggable={false}
      decoding="async"
      loading={thumbnail ? 'lazy' : 'eager'}
      fetchPriority={thumbnail ? 'low' : 'high'}
      onError={() => setFailed(true)}
    />
  );
}

export function FacultyScene({ id, fa }: { id: FacultyId; fa: boolean }) {
  const [shown, show] = useState(false);
  const label = fa ? 'نکتهٔ شکل' : 'Figure note';
  return (
    <div className="fac-entry-scene" data-reader-chrome="hide">
      <button
        className="fac-entry-inspect"
        type="button"
        aria-expanded={shown}
        aria-controls="faculty-insight"
        aria-describedby={shown ? 'faculty-insight' : undefined}
        aria-label={shown ? (fa ? 'بستن نکته' : 'Close note') : label}
        onClick={() => show(!shown)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') show(false);
        }}
      >
        <FacultyModel id={id} />
        <span className="fac-entry-bulb" aria-hidden="true">
          {shown ? <X size={19} /> : <Lightbulb size={19} />}
        </span>
      </button>
      <div id="faculty-insight" hidden={!shown} className="fac-entry-insight" role="note">
        <strong>
          <Lightbulb size={18} />
          {label}
        </strong>
        <p>{notes[id][fa ? 0 : 1]}</p>
      </div>
    </div>
  );
}
