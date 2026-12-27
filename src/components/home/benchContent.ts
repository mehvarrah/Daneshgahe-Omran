import { Activity, ChartSpline, Layers3, Waves, Columns3, Construction } from 'lucide-react';
import type { BenchResult, BenchValues } from '../../lib/calculators/engineering_bench';

export const subjects = {
  structures: {
    formula: String.raw`K\Delta=F`,
    icon: Columns3, fa: 'سازه', en: 'Frame', titleFa: 'قاب دو دهانه', titleEn: 'Two-bay frame',
    playFa: 'تغییر بار', playEn: 'Vary load', faculty: 'fac02',
    goFa: 'باز کردن قاب در تحلیلگر', goEn: 'Open in frame analyzer',
  },
  seismic: {
    formula: String.raw`r=f/f_n`,
    icon: Activity, fa: 'زلزله', en: 'Quake', titleFa: 'تشدید سازه', titleEn: 'Resonance',
    playFa: 'تغییر فرکانس', playEn: 'Sweep', faculty: 'fac07',
    goFa: 'تحلیل ارتعاش با نیروی معادل', goEn: 'Analyze equivalent force',
  },
  soil: {
    formula: String.raw`\sigma'_v=\sigma_v-u`,
    icon: Layers3, fa: 'خاک', en: 'Soil', titleFa: 'تنش مؤثر در خاک', titleEn: 'Effective stress',
    playFa: 'تغییر تراز آب', playEn: 'Vary level', faculty: 'fac03',
    goFa: 'تحلیل در آزمایشگاه خاک', goEn: 'Open in soil lab',
  },
  infra: {
    formula: String.raw`Q=AV`,
    icon: Waves, fa: 'آب', en: 'Flow', titleFa: 'جریان در کانال', titleEn: 'Open channel',
    playFa: 'تغییر عمق', playEn: 'Vary depth', faculty: 'fac08',
    goFa: 'تحلیل در آزمایشگاه آب', goEn: 'Open in water lab',
  },
  special: {
    formula: String.raw`M=R_A x`,
    icon: Construction, fa: 'پل', en: 'Bridge', titleFa: 'بار متحرک روی پل', titleEn: 'Moving load',
    playFa: 'حرکت بار', playEn: 'Move load', faculty: 'fac11',
    goFa: 'تحلیل تیر عرشه', goEn: 'Analyze deck beam',
  },
  math: {
    formula: String.raw`P_f=\Phi(-\beta)`,
    icon: ChartSpline, fa: 'آمار', en: 'Risk', titleFa: 'قابلیت اطمینان', titleEn: 'Reliability',
    playFa: 'تغییر بار', playEn: 'Vary load', faculty: 'fac12',
    goFa: 'درس قابلیت اطمینان و مونت‌کارلو', goEn: 'Reliability and Monte Carlo lesson',
  },
};

export function describeExperiment(result: BenchResult, [a, b]: BenchValues, fa: boolean, view: number) {
  const t = (f: string, e: string) => fa ? f : e;
  const [m1, m2, m3] = result.metrics;
  const tex = String.raw;
  switch (result.id) {
    case 'structures': {
      const field = (['maxLocalDefl_mm', 'maxAbsM_kNm', 'maxAbsV_kN'] as const)[view];
      const members = result.solution.memberResults;
      const extreme = Math.max(...members.map(m => m[field]));
      const beam = members.filter(m => Math.abs(m[field] - extreme) < 1e-6).map(m => m.label).join(' / ');
      const reaction = result.solution.nodeResults.B.ry_kN.toFixed(2);
      return {
        caption: [
          t('تغییرشکل ×۱۱۰', 'Deflected ×110'),
          t('نمودار لنگر', 'Bending moment'),
          t('نمودار برش', 'Shear force'),
        ][view],
        insight: view === 0
          ? t('برای دیدن نمودار لنگر یا برش، روی مقدار آن بزنید.', 'Select a readout to see the moment or shear diagram.')
          : !extreme ? t('قاب بدون بار است.', 'The frame is unloaded.')
          : t(`بیشترین مقدار مطلق در عضو ${beam} رخ می‌دهد. بار جانبی را تغییر دهید و دوباره مقایسه کنید.`,
              `The absolute peak occurs on ${beam}. Change the lateral load and compare.`),
        note: t('تحلیل خطی اجزای محدود با سه پای ستون گیردار و بار یکنواخت روی هر دو تیر انجام می‌شود. نتایج، بیشینهٔ قدر مطلق در کل قاب هستند. گره‌های بالا از چپ D، E و F و پایین A، B و C هستند.',
          'Linear FEM with fixed bases and a uniform load on both beams. Readouts are absolute peaks over all members. Top joints are D, E, F from left to right, bases A, B, C.'),
        equations: [
          tex`E=200\,\mathrm{GPa},\quad A=60\,\mathrm{cm^2}`,
          tex`I=8000\,\mathrm{cm^4},\quad K\Delta=F`,
          tex`\sum R_y=2\times 5\times ${a}=${+(10 * a).toFixed(2)}\,\mathrm{kN}`,
          tex`R_{By}=${reaction}\,\mathrm{kN}`,
        ],
      };
    }
    case 'seismic':
      return {
        caption: t('ضریب بزرگ‌نمایی', 'Response gain'),
        insight: Math.abs(a - 1) <= 0.1
          ? t('نزدیک تشدید هستید. میرایی را بیشتر کنید و کاهش دامنه را ببینید.', 'Near resonance. Increase the damping to reduce the amplitude.')
          : t('فرکانس تحریک را به فرکانس طبیعی ۱ هرتز نزدیک کنید و دامنه را ببینید.', 'Move the forcing frequency toward the natural frequency of 1 Hz and watch the amplitude.'),
        note: t('پاسخ ماندگار یک سیستم خطی یک‌درجه‌آزادی به شتاب سینوسی زمین با دامنهٔ ۰٫۱g محاسبه می‌شود. در حل‌گر، جرم ۱۰۰ تن و دامنهٔ نیروی معادل ۹۸٫۱ کیلونیوتن است.',
          'Steady-state relative motion of a linear oscillator under 0.1g sinusoidal ground acceleration. The solver uses a 100 t mass and an equivalent force amplitude of 98.1 kN.'),
        equations: [
          tex`r=\frac{f}{f_n}=${a},\quad \zeta=${+(b / 100).toFixed(4)}`,
          tex`R_d=\frac{1}{\sqrt{(1-r^2)^2+(2\zeta r)^2}}`,
          tex`U=\frac{981 R_d}{(2\pi)^2}=${m1.value.toFixed(1)}\,\mathrm{mm}`,
        ],
      };
    case 'soil':
      return {
        caption: t('تنش مؤثر در ۶ متر', 'Effective at 6 m'),
        insight: t('با یک متر بالا آمدن آب، تنش مؤثر در عمق ۶ متری ۷٫۸۱ کیلوپاسکال کم می‌شود.',
          'Each metre of water table rise reduces effective stress at 6 m by 7.81 kPa.'),
        note: t('وزن مخصوص خاک بالای آب ۱۸ و زیر آب در حالت اشباع ۲۰ کیلونیوتن بر متر مکعب است. عمق آب از سطح زمین سنجیده می‌شود. فشار آب هیدرواستاتیک است و مکش نادیده گرفته می‌شود.',
          'Dry and saturated unit weights are 18 and 20 kN/m³. Water table depth is measured from the surface. Pressure is hydrostatic with no suction.'),
        equations: [
          tex`\sigma_v=${b}+18(${a})+20(${result.inputs.H2_m})`,
          tex`u=9.81(${result.inputs.H2_m})=${m3.value.toFixed(2)}\,\mathrm{kPa}`,
          tex`\sigma'_v=\sigma_v-u=${m1.value.toFixed(2)}\,\mathrm{kPa}`,
        ],
      };
    case 'infra':
      return {
        caption: t('مقطع ذوزنقه‌ای', 'Trapezoid'),
        insight: Math.abs(m3.value - 1) < 0.05
          ? t('جریان نزدیک حالت بحرانی است. شیب را کمی تغییر دهید.', 'Near critical flow. Try a small change in bed slope.')
          : m3.value < 1
          ? t('جریان زیربحرانی است. شیب را بیشتر کنید تا عدد فرود از یک عبور کند.', 'Subcritical flow. Increase the slope to push Froude above one.')
          : t('جریان فوق‌بحرانی است. با کاهش شیب، سرعت و عدد فرود کم می‌شوند.', 'Supercritical flow. A gentler slope reduces velocity and Froude.'),
        note: t('برای جریان یکنواخت از رابطهٔ مانینگ با ضریب زبری ۰٫۰۱۵ استفاده می‌کنیم. عرض کف ۳٫۵ متر و شیب هر دیواره ۱٫۵ افقی به ۱ قائم است. شیب بستر بر حسب هزارم وارد می‌شود.',
          'Uniform Manning flow with roughness 0.015, bed width 3.5 m and side slopes 1.5H:1V. Bed slope is entered in parts per thousand.'),
        equations: [
          tex`A=(3.5+1.5y)y=${result.area.toFixed(2)}\,\mathrm{m^2}`,
          tex`R_h=A/P=${result.radius.toFixed(3)}\,\mathrm{m}`,
          tex`Q=\frac{A R_h^{2/3}}{0.015}\sqrt{${result.inputs.S0_slope}}`,
          tex`Fr=\frac{Q/A}{\sqrt{g A/(3.5+3y)}}=${m3.value.toFixed(3)}`,
        ],
      };
    case 'special':
      return {
        caption: t('نمودار لنگر', 'Bending moment'),
        insight: t(`بیشترین لنگر در مسیر بار وقتی رخ می‌دهد که بار وسط دهانه باشد. مقدار آن ${+result.bridge.globalPeakMoment_kNm.toFixed(2)} کیلونیوتن‌متر است.`,
          `The largest moment during the crossing is ${+result.bridge.globalPeakMoment_kNm.toFixed(2)} kN·m with the load at midspan.`),
        note: t('یک بار متمرکز به‌آرامی روی تیر سادهٔ ۲۰ متری حرکت می‌کند. وزن عرشه و اثر ضربه در این مثال لحاظ نشده‌اند.',
          'One point load moves quasi-statically across a 20 m simply supported beam. Deck self-weight and impact are omitted.'),
        equations: [
          tex`R_B=\frac{${b}\times ${a}}{20}=${m3.value.toFixed(2)}\,\mathrm{kN}`,
          tex`R_A=P-R_B=${m2.value.toFixed(2)}\,\mathrm{kN}`,
          tex`M_{\max}=R_A x=${m1.value.toFixed(1)}\,\mathrm{kN\,m}`,
        ],
      };
    case 'math':
      return {
        caption: t('حاشیهٔ مقاومت', 'Safety margin'),
        insight: t('ناحیهٔ قرمز احتمال بیشتر شدن بار از مقاومت را نشان می‌دهد. میانگین بار را روی ۲۵۰ بگذارید تا احتمال به ۵۰٪ برسد.',
          'The red area is the probability that demand exceeds resistance. Set mean demand to 250 for a 50% chance.'),
        note: t('بار و مقاومت، نرمال و مستقل فرض شده‌اند. میانگین مقاومت ۲۵۰ و انحراف معیار آن ۲۵ کیلونیوتن است. نمودار، چگالی احتمال تفاضل مقاومت و بار را نشان می‌دهد.',
          'Independent normal resistance and demand. Resistance has mean 250 kN and standard deviation 25 kN. The curve shows the density of resistance minus demand.'),
        equations: [
          tex`\mu_{R-S}=250-${a}=${result.mean}\,\mathrm{kN}`,
          tex`\beta=\frac{${result.mean}}{\sqrt{25^2+${b}^2}}=${result.beta.toFixed(2)}`,
          tex`P_f=\Phi(-\beta)=${m1.value.toFixed(m1.decimals)}\%`,
        ],
      };
  }
}
