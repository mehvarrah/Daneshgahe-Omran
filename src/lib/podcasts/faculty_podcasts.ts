import { resolveMediaRepoUrls } from '../../platform/media/media_resolver';
import type { ChopraAudioEpisode } from '../chopra/chopra_ch01_audio';

/**
 * NotebookLM faculty podcasts (Persian Deep Dive), played with the same
 * beautiful player as the Chopra podcasts. Files live in the media repo
 * (mehvarrah/daneshkade-omran-media): jsDelivr primary, GitHub Raw
 * fallback via resolveMediaRepoUrls. fac01 episodes live in
 * src/lib/mechanics/fac01_podcasts.ts.
 */

interface PodcastSpec {
  id: string;
  path: string;
  badge: string;
  durationSec: number;
  kickerFa: string;
  kickerEn: string;
  titleFa: string;
  titleEn: string;
  subtitleFaPrefix: string;
  subtitleFaCode: string;
  subtitleFaSuffix: string;
  subtitleEn: string;
  ariaFa: string;
  ariaEn: string;
}

function makeEpisode(spec: PodcastSpec): ChopraAudioEpisode {
  const urls = resolveMediaRepoUrls(spec.path);
  return {
    id: spec.id,
    chapterBadge: spec.badge,
    gradientId: `${spec.id}-wave`,
    testId: `${spec.id}-podcast-player`,
    audioUrl: urls.primaryUrl,
    fallbackAudioUrl: urls.fallbackUrl,
    downloadName: spec.path.split('/').pop() ?? `${spec.id}.m4a`,
    defaultDurationSec: spec.durationSec,
    kickerFa: spec.kickerFa,
    kickerEn: spec.kickerEn,
    titleFa: spec.titleFa,
    titleEn: spec.titleEn,
    subtitleFaPrefix: spec.subtitleFaPrefix,
    subtitleFaCode: spec.subtitleFaCode,
    subtitleFaSuffix: spec.subtitleFaSuffix,
    subtitleEn: spec.subtitleEn,
    downloadAriaFa: `دانلود ${spec.ariaFa}`,
    downloadAriaEn: `Download ${spec.ariaEn}`,
    scrubberAriaFa: `نوار زمان ${spec.ariaFa}`,
    scrubberAriaEn: `${spec.ariaEn} timeline`,
    playAriaFa: `پخش ${spec.ariaFa}`,
    playAriaEn: `Play ${spec.ariaEn}`,
    chapters: [],
  };
}

export const FAC12_MATH_INTRO_PODCAST = makeEpisode({
  id: 'fac12-math-faculty-intro-ep01',
  path: 'audio/fac12-math/fac12-math-faculty-intro-ep01.m4a',
  badge: 'EP. 1',
  durationSec: 15 * 60 + 56,
  kickerFa: 'پادکست صوتی · مقدمهٔ دانشکدهٔ ریاضیات و محاسبات مهندسی',
  kickerEn: 'Audio Podcast · Introduction to the Mathematics & Engineering Computation Faculty',
  titleFa: 'ریاضیاتی که هر مهندس عمران باید بداند',
  titleEn: 'The Mathematics Every Civil Engineer Should Know',
  subtitleFaPrefix: 'گفت‌وگوی خودمانی و نقشهٔ راه کل دانشکده — از پیش‌نیازها و حسابان تا جبر خطی، معادلات دیفرانسیل و',
  subtitleFaCode: 'Ku = F',
  subtitleFaSuffix: 'و محاسبات عددی، آمار، بهینه‌سازی و برنامه‌نویسی علمی در عمران.',
  subtitleEn:
    'Two-host informal roadmap of the whole mathematics faculty: prerequisites, calculus, linear algebra, ODEs, Fourier/Laplace/PDE, numerical methods, statistics, optimization and scientific programming for civil engineers.',
  ariaFa: 'پادکست مقدمهٔ دانشکدهٔ ریاضیات و محاسبات مهندسی',
  ariaEn: 'the mathematics and engineering computation faculty intro podcast',
});

export const FAC03_GEOTECH_INTRO_PODCAST = makeEpisode({
  id: 'fac03-geotech-intro-ep01',
  path: 'audio/fac03-geotech/fac03-geotech-intro-ep01.m4a',
  badge: 'EP. 1',
  durationSec: 21 * 60 + 35,
  kickerFa: 'پادکست صوتی · مقدمهٔ مکانیک خاک و پی',
  kickerEn: 'Audio Podcast · Introduction to Soil Mechanics',
  titleFa: 'چگونه خاک بار سازه‌ها را تحمل می‌کند',
  titleEn: 'How Soil Carries the Load of Structures',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی برای شروع مکانیک خاک — از سه فاز خاک و',
  subtitleFaCode: 'e = Vv/Vs',
  subtitleFaSuffix: 'تا مسیر انتقال بار از پی به زمین.',
  subtitleEn:
    'Two-host educational podcast introducing soil mechanics: soil phases, void ratio and how foundations pass load to the ground.',
  ariaFa: 'پادکست مقدمهٔ مکانیک خاک',
  ariaEn: 'the soil mechanics intro podcast',
});

export const FAC03_GEOTECH_WATER_PODCAST = makeEpisode({
  id: 'fac03-geotech-water-ep02',
  path: 'audio/fac03-geotech/fac03-geotech-water-ep02.m4a',
  badge: 'EP. 2',
  durationSec: 25 * 60 + 49,
  kickerFa: 'پادکست صوتی · آب و خاک',
  kickerEn: 'Audio Podcast · Water and Soil',
  titleFa: 'تأثیر آب بر مقاومت و نشست خاک',
  titleEn: 'How Water Affects Soil Strength and Settlement',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی دربارهٔ نقش آب در خاک — از تنش مؤثر',
  subtitleFaCode: "σ' = σ − u",
  subtitleFaSuffix: 'تا تحکیم، نشست و افت مقاومت خاک اشباع.',
  subtitleEn:
    'Two-host educational podcast on water in soil: effective stress, consolidation, settlement and strength loss.',
  ariaFa: 'پادکست تأثیر آب بر خاک',
  ariaEn: 'the water and soil podcast',
});

export const FAC04_HIGHWAY_INTRO_PODCAST = makeEpisode({
  id: 'fac04-highway-intro-ep01',
  path: 'audio/fac04-highway-transport/fac04-highway-intro-ep01.m4a',
  badge: 'EP. 1',
  durationSec: 23 * 60 + 40,
  kickerFa: 'پادکست صوتی · مقدمهٔ راهسازی و حمل‌ونقل',
  kickerEn: 'Audio Podcast · Introduction to Highway Engineering',
  titleFa: 'رازهای مهندسی زیر آسفالت جاده‌ها',
  titleEn: 'The Engineering Secrets Beneath Road Asphalt',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی برای شروع راهسازی — از بستر و زیراساس تا',
  subtitleFaCode: 'CBR',
  subtitleFaSuffix: 'و لایه‌های روسازی که بار چرخ را پخش می‌کنند.',
  subtitleEn:
    'Two-host educational podcast introducing highway engineering: subgrade, pavement layers and how roads carry wheel loads.',
  ariaFa: 'پادکست مقدمهٔ راهسازی',
  ariaEn: 'the highway engineering intro podcast',
});


export const FAC06_STEEL_INTRO_PODCAST = makeEpisode({
  id: 'fac06-steel-intro-ep01',
  path: 'audio/fac06-steel/fac06-steel-intro-ep01.m4a',
  badge: 'EP. 1',
  durationSec: 23 * 60 + 19,
  kickerFa: 'پادکست صوتی · مقدمهٔ مهندسی فولاد',
  kickerEn: 'Audio Podcast · Introduction to Steel Structures',
  titleFa: 'نبرد پنهان نیروها در اسکلت‌های فولادی',
  titleEn: 'The Hidden Battle of Forces in Steel Frames',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی برای شروع سازه‌های فولادی — از تنش تسلیم',
  subtitleFaCode: 'Fy',
  subtitleFaSuffix: 'تا مسیر انتقال بار در قاب و مهاربند.',
  subtitleEn:
    'Two-host educational podcast introducing steel structures: yield strength, load paths, frames and bracing.',
  ariaFa: 'پادکست مقدمهٔ سازه‌های فولادی',
  ariaEn: 'the steel structures intro podcast',
});

export const FAC06_STEEL_DESIGN_PODCAST = makeEpisode({
  id: 'fac06-steel-design-ep02',
  path: 'audio/fac06-steel/fac06-steel-design-ep02.m4a',
  badge: 'EP. 2',
  durationSec: 12 * 60 + 44,
  kickerFa: 'پادکست صوتی · فلسفهٔ طراحی فولاد',
  kickerEn: 'Audio Podcast · Steel Design Philosophy',
  titleFa: 'منطق رفتار و طراحی سازه‌های فولادی',
  titleEn: 'The Logic of Steel Behaviour and Design',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی دربارهٔ منطق طراحی فولاد — از ضرایب بار و مقاومت',
  subtitleFaCode: 'LRFD',
  subtitleFaSuffix: 'تا شکل‌پذیری و رفتار واقعی اعضا زیر بار.',
  subtitleEn:
    'Two-host educational podcast on steel design logic: LRFD, ductility and how members really behave under load.',
  ariaFa: 'پادکست طراحی سازه‌های فولادی',
  ariaEn: 'the steel design podcast',
});

export const FAC07_EARTHQUAKE_INTRO_PODCAST = makeEpisode({
  id: 'fac07-earthquake-intro-ep01',
  path: 'audio/fac07-earthquake/fac07-earthquake-intro-ep01.m4a',
  badge: 'EP. 1',
  durationSec: 19 * 60 + 11,
  kickerFa: 'پادکست صوتی · مقدمهٔ زلزله و دینامیک سازه',
  kickerEn: 'Audio Podcast · Introduction to Earthquake Engineering',
  titleFa: 'چرا برخی ساختمان‌ها در زلزله فرونمی‌ریزند',
  titleEn: 'Why Some Buildings Do Not Collapse in Earthquakes',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی برای شروع مهندسی زلزله — از امواج لرزه‌ای و دورهٔ تناوب',
  subtitleFaCode: 'T = 2π√(m/k)',
  subtitleFaSuffix: 'تا شکل‌پذیری و مسیر انتقال نیروی زلزله به پی.',
  subtitleEn:
    'Two-host educational podcast introducing earthquake engineering: seismic waves, natural period, ductility and load path.',
  ariaFa: 'پادکست مقدمهٔ مهندسی زلزله',
  ariaEn: 'the earthquake engineering intro podcast',
});

export const FAC11_SPECIAL_INTRO_PODCAST = makeEpisode({
  id: 'fac11-special-intro-ep01',
  path: 'audio/fac11-special-structures/fac11-special-intro-ep01.m4a',
  badge: 'EP. 1',
  durationSec: 20 * 60 + 1,
  kickerFa: 'پادکست صوتی · مقدمهٔ سازه‌های خاص و ساختمان‌های بلند',
  kickerEn: 'Audio Podcast · Introduction to Special and Tall Structures',
  titleFa: 'چرا برج‌های چهل طبقه فرو نمی‌ریزند',
  titleEn: 'Why Forty-Storey Towers Do Not Collapse',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی برای شروع سازه‌های خاص — از هسته و قاب پیرامونی تا',
  subtitleFaCode: 'TMD',
  subtitleFaSuffix: 'و کنترل لرزش برج در برابر باد و زلزله.',
  subtitleEn:
    'Two-host educational podcast introducing tall buildings: cores, perimeter frames, tuned mass dampers, wind and earthquake.',
  ariaFa: 'پادکست مقدمهٔ سازه‌های خاص',
  ariaEn: 'the special structures intro podcast',
});

export const FAC02_STRUCTURAL_INTRO_PODCAST = makeEpisode({
  id: 'fac02-structural-intro-ep01',
  path: 'audio/fac02-structural-analysis/fac02-structural-intro-ep01.m4a',
  badge: 'EP. 1',
  durationSec: 25 * 60 + 10,
  kickerFa: 'پادکست صوتی · مقدمهٔ تحلیل سازه',
  kickerEn: 'Audio Podcast · Introduction to Structural Analysis',
  titleFa: 'مسیر نیروهای نامرئی از سازه تا زمین',
  titleEn: 'The Invisible Load Path from Structure to Ground',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی برای شروع تحلیل سازه — از مسیر انتقال بار و تعادل',
  subtitleFaCode: 'ΣF = 0',
  subtitleFaSuffix: 'تا تکیه‌گاه‌ها و درجهٔ نامعینی سازه.',
  subtitleEn:
    'Two-host educational podcast introducing structural analysis: load path, equilibrium, supports and indeterminacy.',
  ariaFa: 'پادکست مقدمهٔ تحلیل سازه',
  ariaEn: 'the structural analysis intro podcast',
});

export const FAC05_CONCRETE_INTRO_PODCAST = makeEpisode({
  id: 'fac05-concrete-intro-ep01',
  path: 'audio/fac05-concrete/fac05-concrete-intro-ep01.m4a',
  badge: 'EP. 1',
  durationSec: 20 * 60 + 19,
  kickerFa: 'پادکست صوتی · مقدمهٔ بتن و بتن‌آرمه',
  kickerEn: 'Audio Podcast · Introduction to Reinforced Concrete',
  titleFa: 'نبرد بتن و فولاد با جاذبه',
  titleEn: 'Concrete and Steel Fighting Gravity',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی برای شروع بتن‌آرمه — از سیمان و سنگدانه تا مقاومت فشاری',
  subtitleFaCode: "f'c",
  subtitleFaSuffix: 'و نقش میلگرد در کشش.',
  subtitleEn:
    'Two-host educational podcast introducing reinforced concrete: cement, aggregates, compressive strength and rebar in tension.',
  ariaFa: 'پادکست مقدمهٔ بتن‌آرمه',
  ariaEn: 'the reinforced concrete intro podcast',
});

export const FAC08_WATER_INTRO_PODCAST = makeEpisode({
  id: 'fac08-water-intro-ep01',
  path: 'audio/fac08-water-environment/fac08-water-intro-ep01.m4a',
  badge: 'EP. 1',
  durationSec: 22 * 60 + 8,
  kickerFa: 'پادکست صوتی · مقدمهٔ آب و محیط‌زیست',
  kickerEn: 'Audio Podcast · Introduction to Water and Environment',
  titleFa: 'نبرد فیزیکی آب از لوله تا فاضلاب',
  titleEn: 'The Physical Battle of Water from Pipe to Sewer',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی برای شروع مهندسی آب — از فشار و دبی',
  subtitleFaCode: 'Q = A·V',
  subtitleFaSuffix: 'تا شبکهٔ توزیع و جمع‌آوری فاضلاب.',
  subtitleEn:
    'Two-host educational podcast introducing water engineering: pressure, discharge, distribution networks and sewers.',
  ariaFa: 'پادکست مقدمهٔ مهندسی آب',
  ariaEn: 'the water engineering intro podcast',
});

export const FAC09_SURVEYING_INTRO_PODCAST = makeEpisode({
  id: 'fac09-surveying-intro-ep01',
  path: 'audio/fac09-surveying/fac09-surveying-intro-ep01.m4a',
  badge: 'EP. 1',
  durationSec: 26 * 60 + 10,
  kickerFa: 'پادکست صوتی · مقدمهٔ نقشه‌برداری و ژئوماتیک',
  kickerEn: 'Audio Podcast · Introduction to Surveying and Geomatics',
  titleFa: 'چالش‌های واقعی نقشه‌برداری و طراحی مسیر',
  titleEn: 'The Real Challenges of Surveying and Route Design',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی برای شروع نقشه‌برداری — از مقیاس و آزیموت تا خطای اندازه‌گیری',
  subtitleFaCode: 'σ',
  subtitleFaSuffix: 'و طراحی مسیر راه و راه‌آهن روی زمین واقعی.',
  subtitleEn:
    'Two-host educational podcast introducing surveying: scale, azimuth, measurement error and route design on real terrain.',
  ariaFa: 'پادکست مقدمهٔ نقشه‌برداری',
  ariaEn: 'the surveying intro podcast',
});

export const FAC09_SURVEYING_LIDAR_PODCAST = makeEpisode({
  id: 'fac09-surveying-lidar-ep02',
  path: 'audio/fac09-surveying/fac09-surveying-lidar-ep02.m4a',
  badge: 'EP. 2',
  durationSec: 17 * 60 + 36,
  kickerFa: 'پادکست صوتی · ابزار و فناوری نقشه‌برداری',
  kickerEn: 'Audio Podcast · Surveying Instruments and Technology',
  titleFa: 'نقشه‌برداری عمران از مثلث فیثاغورس تا لایدار',
  titleEn: 'Civil Surveying from Pythagoras to LiDAR',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی دربارهٔ تکامل ابزار نقشه‌برداری — از مثلث‌بندی و توتال‌استیشن تا',
  subtitleFaCode: 'LiDAR',
  subtitleFaSuffix: 'و ابر نقطه‌ای سه‌بعدی زمین و سازه.',
  subtitleEn:
    'Two-host educational podcast on surveying technology: triangulation, total stations, LiDAR and 3D point clouds.',
  ariaFa: 'پادکست لایدار و ابزار نقشه‌برداری',
  ariaEn: 'the LiDAR surveying podcast',
});

export const FAC10_CONSTRUCTION_INTRO_PODCAST = makeEpisode({
  id: 'fac10-construction-intro-ep01',
  path: 'audio/fac10-construction/fac10-construction-intro-ep01.m4a',
  badge: 'EP. 1',
  durationSec: 23 * 60 + 32,
  kickerFa: 'پادکست صوتی · مقدمهٔ مدیریت ساخت و اجرا',
  kickerEn: 'Audio Podcast · Introduction to Construction Management',
  titleFa: 'انفجار هزینه در پروژه‌های عمرانی',
  titleEn: 'Why Civil Project Costs Explode',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی برای شروع مدیریت ساخت — از چرخهٔ عمر پروژه و برآورد هزینه تا',
  subtitleFaCode: 'EVM',
  subtitleFaSuffix: 'و کنترل انحراف زمان و بودجه در کارگاه.',
  subtitleEn:
    'Two-host educational podcast introducing construction management: project lifecycle, cost estimation, earned value and control.',
  ariaFa: 'پادکست مقدمهٔ مدیریت ساخت',
  ariaEn: 'the construction management intro podcast',
});

export const FAC10_CONSTRUCTION_ROADMAP_PODCAST = makeEpisode({
  id: 'fac10-construction-roadmap-ep02',
  path: 'audio/fac10-construction/fac10-construction-roadmap-ep02.m4a',
  badge: 'EP. 2',
  durationSec: 16 * 60 + 20,
  kickerFa: 'پادکست صوتی · نقشهٔ راه و برنامه‌ریزی ساخت',
  kickerEn: 'Audio Podcast · Construction Roadmap and Planning',
  titleFa: 'نقشه راه مدیریت ساخت در عمران',
  titleEn: 'The Roadmap of Construction Management',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی دربارهٔ مسیر یادگیری مدیریت ساخت — از برنامه‌ریزی و شبکهٔ',
  subtitleFaCode: 'CPM',
  subtitleFaSuffix: 'تا تخصیص منابع، ریسک و تحویل پروژه.',
  subtitleEn:
    'Two-host educational podcast on the construction management roadmap: planning, CPM networks, resources, risk and handover.',
  ariaFa: 'پادکست نقشهٔ راه مدیریت ساخت',
  ariaEn: 'the construction roadmap podcast',
});

export const FAC14_BASIC_SCIENCES_INTRO_PODCAST = makeEpisode({
  id: 'fac14-basic-sciences-intro-ep01',
  path: 'audio/fac14-basic-sciences/fac14-basic-sciences-intro-ep01.m4a',
  badge: 'EP. 1',
  durationSec: 24 * 60 + 54,
  kickerFa: 'پادکست صوتی · مقدمهٔ علوم پایه و مکانیک مهندسی',
  kickerEn: 'Audio Podcast · Introduction to Basic Sciences',
  titleFa: 'جنگ پنهان نیروهای طبیعت درون سازه‌ها',
  titleEn: 'The Hidden War of Natural Forces Inside Structures',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی برای شروع فیزیک و علوم پایه — از قانون نیوتن',
  subtitleFaCode: 'F = ma',
  subtitleFaSuffix: 'تا انرژی، اصطکاک و شیمی مصالح در دل سازه.',
  subtitleEn:
    'Two-host educational podcast introducing basic sciences for civil engineers: Newton, energy, friction and material chemistry.',
  ariaFa: 'پادکست مقدمهٔ علوم پایه',
  ariaEn: 'the basic sciences intro podcast',
});

export const FAC13_ENGLISH_INTRO_PODCAST = makeEpisode({
  id: 'fac13-english-intro-ep01',
  path: 'audio/fac13-english/fac13-english-intro-ep01.m4a',
  badge: 'EP. 1',
  durationSec: 15 * 60 + 20,
  kickerFa: 'پادکست صوتی · مقدمهٔ زبان انگلیسی مهندس عمران',
  kickerEn: 'Audio Podcast · Introduction to English for Civil Engineers',
  titleFa: 'از توربین بادی ویلیام تا مهندسی عمران',
  titleEn: 'From William’s Wind Turbine to Civil Engineering',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی برای شروع انگلیسی عمران — از سطح',
  subtitleFaCode: 'Pre-A1 → A2',
  subtitleFaSuffix: 'تا واژگان روزمرهٔ کلاس، آزمایشگاه و کارگاه.',
  subtitleEn:
    'Two-host educational podcast introducing English for civil engineers: Pre-A1 to A2 foundations and campus/workshop vocabulary.',
  ariaFa: 'پادکست مقدمهٔ انگلیسی عمران',
  ariaEn: 'the English for civil engineers intro podcast',
});

export const FAC13_ENGLISH_TERMS_PODCAST = makeEpisode({
  id: 'fac13-english-terms-ep02',
  path: 'audio/fac13-english/fac13-english-terms-ep02.m4a',
  badge: 'EP. 2',
  durationSec: 12 * 60 + 37,
  kickerFa: 'پادکست صوتی · اصطلاحات تخصصی انگلیسی عمران',
  kickerEn: 'Audio Podcast · Civil Engineering Terminology',
  titleFa: 'کلماتی که مانع فروپاشی سازه‌ها می‌شوند',
  titleEn: 'The Words That Keep Structures Standing',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی دربارهٔ اصطلاحات تخصصی سازه — از',
  subtitleFaCode: 'load / stress / strain',
  subtitleFaSuffix: 'تا خواندن نقشه و مشخصات فنی به انگلیسی.',
  subtitleEn:
    'Two-host educational podcast on structural terminology: load, stress, strain and reading drawings and specifications in English.',
  ariaFa: 'پادکست اصطلاحات تخصصی انگلیسی عمران',
  ariaEn: 'the civil engineering terminology podcast',
});


export const FAC12_MATH_DERIVATIVE_PODCAST = makeEpisode({
  id: 'fac12-math-derivative-ep02',
  path: 'audio/fac12-math/fac12-math-derivative-ep02.m4a',
  badge: 'EP. 2',
  durationSec: 25 * 60 + 36,
  kickerFa: 'پادکست صوتی · مشتق و قواعد مشتق‌گیری',
  kickerEn: 'Audio Podcast · Derivatives and Differentiation Rules',
  titleFa: 'راز مشتق از کدو تنبل تا زلزله',
  titleEn: 'The Secret of the Derivative, from Pumpkins to Earthquakes',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص درس مشتق — از نرخ تغییر لحظه‌ای و شیب مماس',
  subtitleFaCode: "f'(x)",
  subtitleFaSuffix: 'تا قاعدهٔ زنجیره‌ای و کاربردش در شیب تیر و حرکت.',
  subtitleEn: 'Two-host educational podcast on derivatives: instantaneous rate of change, tangent slope, chain rule and civil applications.',
  ariaFa: 'پادکست مشتق و قواعد مشتق‌گیری',
  ariaEn: 'the derivatives podcast',
});

export const FAC01_TRUSSES_PODCAST = makeEpisode({
  id: 'fac01-trusses-ep03',
  path: 'audio/fac01-statics/fac01-trusses-ep03.m4a',
  badge: 'EP. 3',
  durationSec: 24 * 60 + 43,
  kickerFa: 'پادکست صوتی · خرپاها در استاتیک',
  kickerEn: 'Audio Podcast · Trusses in Statics',
  titleFa: 'منطق فیزیکی رفتار نیروها در خرپا',
  titleEn: 'The Physical Logic of Forces in a Truss',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص درس خرپا — از پایداری مثلث و اعضای دو نیرویی تا روش گره‌ها و مقاطع',
  subtitleFaCode: 'ΣF = 0',
  subtitleFaSuffix: 'و اعضای صفر در خرپای پل واقعی.',
  subtitleEn: 'Two-host educational podcast on trusses: triangular stability, two-force members, joints, sections and zero-force members.',
  ariaFa: 'پادکست خرپاها',
  ariaEn: 'the trusses podcast',
});

export const FAC02_NVM_BEAMS_PODCAST = makeEpisode({
  id: 'fac02-nvm-beams-ep02',
  path: 'audio/fac02-structural-analysis/fac02-nvm-beams-ep02.m4a',
  badge: 'EP. 2',
  durationSec: 15 * 60 + 55,
  kickerFa: 'پادکست صوتی · تیرهای معین و نمودارهای N-V-M',
  kickerEn: 'Audio Podcast · Determinate Beams and N-V-M Diagrams',
  titleFa: 'نمودار نیروی برشی و لنگر خمشی تیرها',
  titleEn: 'Shear Force and Bending Moment Diagrams of Beams',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص نمودارهای داخلی تیر — از رابطهٔ بار، برش و لنگر',
  subtitleFaCode: 'dV/dx = −w',
  subtitleFaSuffix: 'تا تیر گربر و پیدا کردن لنگر بیشینه.',
  subtitleEn: 'Two-host educational podcast on N-V-M diagrams: load-shear-moment relations, Gerber beams and maximum moment.',
  ariaFa: 'پادکست نمودارهای N-V-M تیر',
  ariaEn: 'the N-V-M beam diagrams podcast',
});

export const FAC03_GEOTECH_SHEAR_PODCAST = makeEpisode({
  id: 'fac03-geotech-shear-ep03',
  path: 'audio/fac03-geotech/fac03-geotech-shear-ep03.m4a',
  badge: 'EP. 3',
  durationSec: 23 * 60 + 4,
  kickerFa: 'پادکست صوتی · مقاومت برشی خاک و موهر-کولمب',
  kickerEn: 'Audio Podcast · Soil Shear Strength and Mohr-Coulomb',
  titleFa: 'مقاومت برشی خاک زیر سازه‌های سنگین',
  titleEn: 'Soil Shear Strength Beneath Heavy Structures',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص مقاومت برشی خاک — از اصطکاک و چسبندگی و معیار موهر-کولمب',
  subtitleFaCode: "τ = c' + σ' tan φ'",
  subtitleFaSuffix: 'تا آزمایش سه‌محوری و نقش آب و زهکشی.',
  subtitleEn: 'Two-host educational podcast on soil shear strength: friction, cohesion, Mohr-Coulomb, triaxial tests and drainage.',
  ariaFa: 'پادکست مقاومت برشی خاک',
  ariaEn: 'the soil shear strength podcast',
});

export const FAC04_FLEXIBLE_PAVEMENT_PODCAST = makeEpisode({
  id: 'fac04-flexible-pavement-ep02',
  path: 'audio/fac04-highway-transport/fac04-flexible-pavement-ep02.m4a',
  badge: 'EP. 2',
  durationSec: 24 * 60 + 44,
  kickerFa: 'پادکست صوتی · روسازی انعطاف‌پذیر آسفالتی',
  kickerEn: 'Audio Podcast · Flexible Asphalt Pavement',
  titleFa: 'فیزیک پخش تنش و علل خرابی آسفالت',
  titleEn: 'Stress Distribution Physics and Asphalt Failure Causes',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص روسازی انعطاف‌پذیر — از پخش بار چرخ در لایه‌ها و',
  subtitleFaCode: 'CBR / ESAL',
  subtitleFaSuffix: 'تا شیارشدگی، ترک خستگی و دشمنی آب با روسازی.',
  subtitleEn: 'Two-host educational podcast on flexible pavement: load spreading, CBR, ESAL, rutting, fatigue cracking and water damage.',
  ariaFa: 'پادکست روسازی انعطاف‌پذیر',
  ariaEn: 'the flexible pavement podcast',
});

export const FAC05_RC_BEAM_FLEXURE_PODCAST = makeEpisode({
  id: 'fac05-rc-beam-flexure-ep02',
  path: 'audio/fac05-concrete/fac05-rc-beam-flexure-ep02.m4a',
  badge: 'EP. 2',
  durationSec: 18 * 60 + 38,
  kickerFa: 'پادکست صوتی · طراحی خمشی تیر بتن‌آرمه',
  kickerEn: 'Audio Podcast · RC Beam Flexural Design',
  titleFa: 'تعادل نیروها و شکست ترد تیر بتن‌آرمه',
  titleEn: 'Force Equilibrium and Brittle Failure of RC Beams',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص طراحی خمشی تیر — از بلوک تنش ویتنی و مقطع کم‌آرماتور',
  subtitleFaCode: "0.85 f'c",
  subtitleFaSuffix: 'تا تیر T و آرماتور فشاری و شکل‌پذیری.',
  subtitleEn: 'Two-host educational podcast on RC beam flexure: Whitney stress block, under-reinforced sections, T-beams and ductility.',
  ariaFa: 'پادکست طراحی خمشی تیر بتن‌آرمه',
  ariaEn: 'the RC beam flexure podcast',
});


export const FAC12_MATH_DEFINITE_INTEGRAL_PODCAST = makeEpisode({
  id: 'fac12-math-definite-integral-ep03',
  path: 'audio/fac12-math/fac12-math-definite-integral-ep03.m4a',
  badge: 'EP. 3',
  durationSec: 27 * 60 + 23,
  kickerFa: 'پادکست صوتی · انتگرال معین و قضیهٔ بنیادی',
  kickerEn: 'Audio Podcast · Definite Integrals and the Fundamental Theorem',
  titleFa: 'مهار فشار سد با انتگرال معین',
  titleEn: 'Taming Dam Pressure with the Definite Integral',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص درس انتگرال معین — از مجموع ریمان و انباشت تا قضیهٔ بنیادی',
  subtitleFaCode: '∫ₐᵇ f(x) dx = F(b) − F(a)',
  subtitleFaSuffix: 'و کاربردش در حجم خاکبرداری، مرکز سطح و فشار آب سد.',
  subtitleEn: 'Two-host educational podcast on definite integrals: Riemann sums, accumulation, the Fundamental Theorem and civil applications.',
  ariaFa: 'پادکست انتگرال معین و قضیهٔ بنیادی',
  ariaEn: 'the definite integral podcast',
});

export const FAC01_BEAM_BENDING_PODCAST = makeEpisode({
  id: 'fac01-beam-bending-ep04',
  path: 'audio/fac01-statics/fac01-beam-bending-ep04.m4a',
  badge: 'EP. 4',
  durationSec: 19 * 60 + 13,
  kickerFa: 'پادکست صوتی · خمش تیرها در مقاومت مصالح',
  kickerEn: 'Audio Podcast · Beam Bending in Mechanics of Materials',
  titleFa: 'تنش‌های خمشی و برشی در تیرها',
  titleEn: 'Flexural and Shear Stresses in Beams',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص درس خمش تیر — از محور خنثی و توزیع خطی تنش تا فرمول خمش',
  subtitleFaCode: 'σ = My/I',
  subtitleFaSuffix: 'و چرا مقطع I شکل اقتصادی‌ترین پاسخ به خمش است.',
  subtitleEn: 'Two-host educational podcast on beam bending: neutral axis, linear stress distribution, flexure formula and section modulus.',
  ariaFa: 'پادکست خمش تیرها',
  ariaEn: 'the beam bending podcast',
});

export const FAC02_SLOPE_DEFLECTION_PODCAST = makeEpisode({
  id: 'fac02-slope-deflection-ep03',
  path: 'audio/fac02-structural-analysis/fac02-slope-deflection-ep03.m4a',
  badge: 'EP. 3',
  durationSec: 15 * 60 + 46,
  kickerFa: 'پادکست صوتی · روش شیب و افت',
  kickerEn: 'Audio Podcast · Slope-Deflection Method',
  titleFa: 'منطق فیزیکی روش شیب و افت',
  titleEn: 'The Physical Logic of the Slope-Deflection Method',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص روش شیب و افت — از چرخش گره‌ها و لنگر گیرداری تا سختی چرخشی',
  subtitleFaCode: '4EI/L',
  subtitleFaSuffix: 'و تعادل گره‌ها در قاب نامعین و حرکت جانبی.',
  subtitleEn: 'Two-host educational podcast on slope-deflection: joint rotations, fixed-end moments, rotational stiffness and sidesway.',
  ariaFa: 'پادکست روش شیب و افت',
  ariaEn: 'the slope-deflection podcast',
});

export const FAC06_STEEL_BUCKLING_PODCAST = makeEpisode({
  id: 'fac06-steel-buckling-ep03',
  path: 'audio/fac06-steel/fac06-steel-buckling-ep03.m4a',
  badge: 'EP. 3',
  durationSec: 13 * 60 + 52,
  kickerFa: 'پادکست صوتی · اعضای فشاری و کمانش فولاد',
  kickerEn: 'Audio Podcast · Steel Compression Members and Buckling',
  titleFa: 'فیزیک پشت کمانش ستون‌های فولادی',
  titleEn: 'The Physics Behind Steel Column Buckling',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص کمانش فولاد — از کمانش اویلر و لاغری تا کمانش موضعی بال و جان',
  subtitleFaCode: 'KL/r',
  subtitleFaSuffix: 'و نقش طول مؤثر و مهاربندی در ظرفیت ستون.',
  subtitleEn: 'Two-host educational podcast on steel buckling: Euler buckling, slenderness, effective length and local buckling.',
  ariaFa: 'پادکست کمانش ستون‌های فولادی',
  ariaEn: 'the steel buckling podcast',
});

export const FAC08_FLUID_BERNOULLI_PODCAST = makeEpisode({
  id: 'fac08-fluid-mechanics-bernoulli-ep02',
  path: 'audio/fac08-water-environment/fac08-fluid-mechanics-bernoulli-ep02.m4a',
  badge: 'EP. 2',
  durationSec: 26 * 60 + 29,
  kickerFa: 'پادکست صوتی · مکانیک سیالات: پیوستگی، برنولی و رینولدز',
  kickerEn: 'Audio Podcast · Fluid Mechanics: Continuity, Bernoulli and Reynolds',
  titleFa: 'راز تناقض سرعت و فشار در سیالات',
  titleEn: 'The Secret of the Speed–Pressure Paradox in Fluids',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص مکانیک سیالات — از پیوستگی و برنولی تا عدد رینولدز',
  subtitleFaCode: 'Q = A·V',
  subtitleFaSuffix: 'و تفاوت جریان آرام و آشفته و افت انرژی واقعی.',
  subtitleEn: 'Two-host educational podcast on fluid mechanics: continuity, Bernoulli energy, Reynolds number and head loss.',
  ariaFa: 'پادکست مکانیک سیالات و برنولی',
  ariaEn: 'the fluid mechanics and Bernoulli podcast',
});

export const FAC11_BRIDGES_PODCAST = makeEpisode({
  id: 'fac11-bridges-ep02',
  path: 'audio/fac11-special-structures/fac11-bridges-ep02.m4a',
  badge: 'EP. 2',
  durationSec: 12 * 60 + 24,
  kickerFa: 'پادکست صوتی · پل‌سازی و سیستم‌های سازه‌ای پل',
  kickerEn: 'Audio Podcast · Bridge Engineering Systems',
  titleFa: 'مسیر انتقال بار و آبشستگی پل‌ها',
  titleEn: 'Load Path and Scour in Bridges',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص درس پل‌سازی — از مسیر بار عرشه تا پی و انواع سیستم پل تا آبشستگی',
  subtitleFaCode: 'scour',
  subtitleFaSuffix: 'و تکیه‌گاه، درز انبساط و عمر و بازرسی پل.',
  subtitleEn: 'Two-host educational podcast on bridges: load path, structural systems, bearings, expansion joints and scour.',
  ariaFa: 'پادکست پل‌سازی',
  ariaEn: 'the bridge engineering podcast',
});

export const FAC03_GEOTECH_BEARING_PODCAST = makeEpisode({
  id: 'fac03-geotech-bearing-capacity-ep04',
  path: 'audio/fac03-geotech/fac03-geotech-bearing-capacity-ep04.m4a',
  badge: 'EP. 4',
  durationSec: 14 * 60 + 51,
  kickerFa: 'پادکست صوتی · ظرفیت باربری پی',
  kickerEn: 'Audio Podcast · Bearing Capacity of Foundations',
  titleFa: 'رازهای ظرفیت باربری خاک و تئوری ترزاقی',
  titleEn: 'Secrets of Soil Bearing Capacity and Terzaghi Theory',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص درس ظرفیت باربری پی — از گسیختگی خاک زیر فونداسیون تا ظرفیت نهایی و مجاز ترزاقی',
  subtitleFaCode: 'q_ult',
  subtitleFaSuffix: 'و نقش نشست، ضریب اطمینان، آب زیرزمینی و خروج از مرکزیت بار.',
  subtitleEn: 'Two-host educational podcast on bearing capacity: Terzaghi ultimate capacity, allowable pressure, settlement and groundwater effects.',
  ariaFa: 'پادکست ظرفیت باربری پی',
  ariaEn: 'the bearing capacity podcast',
});

export const FAC04_GEOMETRIC_DESIGN_PODCAST = makeEpisode({
  id: 'fac04-geometric-design-ep03',
  path: 'audio/fac04-highway-transport/fac04-geometric-design-ep03.m4a',
  badge: 'EP. 3',
  durationSec: 29 * 60 + 1,
  kickerFa: 'پادکست صوتی · طراحی هندسی راه',
  kickerEn: 'Audio Podcast · Geometric Design of Highways',
  titleFa: 'هنر پنهان طراحی هندسی راه',
  titleEn: 'The Hidden Art of Highway Geometric Design',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص طراحی هندسی راه — از سرعت طرح و قوس افقی و بربلندی تا فاصلهٔ دید',
  subtitleFaCode: 'SSD',
  subtitleFaSuffix: 'و شیب طولی، قوس قائم و مقطع عرضی ایمن.',
  subtitleEn: 'Two-host educational podcast on geometric design: design speed, horizontal curves, superelevation, sight distance and vertical alignment.',
  ariaFa: 'پادکست طراحی هندسی راه',
  ariaEn: 'the geometric design podcast',
});

export const FAC05_RC_SHEAR_TORSION_PODCAST = makeEpisode({
  id: 'fac05-rc-shear-torsion-ep03',
  path: 'audio/fac05-concrete/fac05-rc-shear-torsion-ep03.m4a',
  badge: 'EP. 3',
  durationSec: 24 * 60 + 7,
  kickerFa: 'پادکست صوتی · برش و پیچش تیر بتن‌آرمه',
  kickerEn: 'Audio Podcast · Shear and Torsion in RC Beams',
  titleFa: 'چرا تیرهای بتنی مورب می‌شکنند؟',
  titleEn: 'Why Do Concrete Beams Crack Diagonally?',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص برش و پیچش بتن‌آرمه — از ترک قطری و سهم بتن و خاموت تا پیچش',
  subtitleFaCode: 'V_u = φ(V_c + V_s)',
  subtitleFaSuffix: 'و تفاوت پیچش تعادلی و سازگاری و شکست ترد برشی.',
  subtitleEn: 'Two-host educational podcast on RC shear and torsion: diagonal cracking, stirrups, concrete contribution and brittle shear failure.',
  ariaFa: 'پادکست برش و پیچش تیر بتن‌آرمه',
  ariaEn: 'the RC shear and torsion podcast',
});

export const FAC10_CPM_PERT_PODCAST = makeEpisode({
  id: 'fac10-cpm-pert-ep03',
  path: 'audio/fac10-construction/fac10-cpm-pert-ep03.m4a',
  badge: 'EP. 3',
  durationSec: 16 * 60 + 11,
  kickerFa: 'پادکست صوتی · برنامه‌ریزی پروژه CPM و PERT',
  kickerEn: 'Audio Podcast · CPM and PERT Project Scheduling',
  titleFa: 'مدیریت پروژه با مسیر بحرانی و پرت',
  titleEn: 'Project Management with Critical Path and PERT',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص CPM و PERT — از مسیر بحرانی و شناوری تا زودترین و دیرترین زمان',
  subtitleFaCode: 'ES / EF / LS / LF',
  subtitleFaSuffix: 'و عدم قطعیت مدت فعالیت‌ها در PERT و تأخیر پروژه.',
  subtitleEn: 'Two-host educational podcast on CPM/PERT: critical path, float, early/late dates and duration uncertainty.',
  ariaFa: 'پادکست CPM و PERT',
  ariaEn: 'the CPM and PERT podcast',
});

export const FAC09_LEVELING_PODCAST = makeEpisode({
  id: 'fac09-leveling-ep03',
  path: 'audio/fac09-surveying/fac09-leveling-ep03.m4a',
  badge: 'EP. 3',
  durationSec: 20 * 60 + 13,
  kickerFa: 'پادکست صوتی · ترازیابی نقشه‌برداری',
  kickerEn: 'Audio Podcast · Surveying Leveling',
  titleFa: 'ترازیابی دقیق و عملکرد دوربین نقشه‌برداری',
  titleEn: 'Precise Leveling and How the Level Instrument Works',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص ترازیابی — از قرائت شاخص و ارتفاع نقطه تا خطای بست',
  subtitleFaCode: 'HI = Elev + BS',
  subtitleFaSuffix: 'و ترازیابی پروفیل طولی و مقطع عرضی مسیر.',
  subtitleEn: 'Two-host educational podcast on leveling: staff readings, height of instrument, misclosure and profile leveling.',
  ariaFa: 'پادکست ترازیابی',
  ariaEn: 'the leveling podcast',
});

export const FAC12_MATH_ODE_PODCAST = makeEpisode({
  id: 'fac12-math-ode-first-order-ep04',
  path: 'audio/fac12-math/fac12-math-ode-first-order-ep04.m4a',
  badge: 'EP. 4',
  durationSec: 28 * 60,
  kickerFa: 'پادکست صوتی · معادلات دیفرانسیل مرتبه اول',
  kickerEn: 'Audio Podcast · First-Order Differential Equations',
  titleFa: 'نجات آسمان‌خراش‌ها با معادلات دیفرانسیل',
  titleEn: 'Saving Skyscrapers with Differential Equations',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص مدل‌سازی با ODE مرتبه اول — از نرخ تغییر و جدایی‌پذیر و خطی تا تخلیهٔ مخزن و تحکیم',
  subtitleFaCode: "dy/dx + P(x)y = Q(x)",
  subtitleFaSuffix: 'و سردشدن بتن و شرط اولیه در مسائل واقعی عمران.',
  subtitleEn: 'Two-host educational podcast on first-order ODE modeling: separable and linear equations, tank drainage, consolidation and initial conditions.',
  ariaFa: 'پادکست معادلات دیفرانسیل مرتبه اول',
  ariaEn: 'the first-order ODE podcast',
});


export const FAC01_EQUILIBRIUM_PODCAST = makeEpisode({
  id: 'fac01-equilibrium-ep05',
  path: 'audio/fac01-statics/fac01-equilibrium-ep05.m4a',
  badge: 'EP. 5',
  durationSec: 21 * 60 + 22,
  kickerFa: 'پادکست صوتی · تعادل ذرات و اجسام صلب',
  kickerEn: 'Audio Podcast · Equilibrium of Particles & Rigid Bodies',
  titleFa: 'از نمودار جسم آزاد تا تعادل گشتاورها',
  titleEn: 'From Free-Body Diagrams to Moment Equilibrium',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص تعادل — از نمودار جسم آزاد و عکس‌العمل‌های تکیه‌گاهی تا شرط‌های تعادل',
  subtitleFaCode: 'ΣF = 0 , ΣM = 0',
  subtitleFaSuffix: 'و انتخاب هوشمندانهٔ نقطهٔ گشتاور و فرق تعادل ذره و جسم صلب.',
  subtitleEn: 'Two-host educational podcast on equilibrium: free-body diagrams, support reactions, equilibrium equations and choosing the moment center.',
  ariaFa: 'پادکست تعادل ذرات و اجسام صلب',
  ariaEn: 'the equilibrium podcast',
});

export const FAC02_INFLUENCE_LINES_PODCAST = makeEpisode({
  id: 'fac02-influence-lines-ep04',
  path: 'audio/fac02-structural-analysis/fac02-influence-lines-ep04.m4a',
  badge: 'EP. 4',
  durationSec: 22 * 60 + 14,
  kickerFa: 'پادکست صوتی · خطوط تأثیر و بارهای متحرک',
  kickerEn: 'Audio Podcast · Influence Lines & Moving Loads',
  titleFa: 'خط تأثیر و بارهای متحرک پل',
  titleEn: 'Influence Lines and Moving Bridge Loads',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص خطوط تأثیر — از اصل مولر–برسلو و آزادکردن قید تا جایگذاری قطار بار',
  subtitleFaCode: 'Müller–Breslau',
  subtitleFaSuffix: 'و پوش پاسخ و بیشینهٔ اثر بار متحرک روی پل.',
  subtitleEn: 'Two-host educational podcast on influence lines: Müller–Breslau, moving load placement and response envelopes for bridges.',
  ariaFa: 'پادکست خطوط تأثیر',
  ariaEn: 'the influence lines podcast',
});

export const FAC03_GEOTECH_CONSOLIDATION_PODCAST = makeEpisode({
  id: 'fac03-geotech-consolidation-ep05',
  path: 'audio/fac03-geotech/fac03-geotech-consolidation-ep05.m4a',
  badge: 'EP. 5',
  durationSec: 21 * 60 + 2,
  kickerFa: 'پادکست صوتی · تحکیم خاک',
  kickerEn: 'Audio Podcast · Soil Consolidation',
  titleFa: 'راز نشست تدریجی خاکهای رسی',
  titleEn: 'The Secret of Slow Clay Settlement',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص تحکیم — از فشار آب حفره‌ای اضافی و نظریهٔ ترزاقی تا درجهٔ تحکیم',
  subtitleFaCode: 'U = f(Tv)',
  subtitleFaSuffix: 'و پیش‌تحکیمی و نشست اولیه و ثانویهٔ رس نرم.',
  subtitleEn: 'Two-host educational podcast on 1D consolidation: excess pore pressure, Terzaghi theory, degree of consolidation and OCR.',
  ariaFa: 'پادکست تحکیم خاک',
  ariaEn: 'the soil consolidation podcast',
});

export const FAC04_TRAFFIC_FLOW_PODCAST = makeEpisode({
  id: 'fac04-traffic-flow-ep04',
  path: 'audio/fac04-highway-transport/fac04-traffic-flow-ep04.m4a',
  badge: 'EP. 4',
  durationSec: 15 * 60 + 21,
  kickerFa: 'پادکست صوتی · مهندسی ترافیک',
  kickerEn: 'Audio Podcast · Traffic Flow Theory',
  titleFa: 'فیزیک موج شوک و ترافیک ارواح',
  titleEn: 'Shockwave Physics and Phantom Traffic',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص جریان ترافیک — از حجم و سرعت و چگالی تا ظرفیت و سطح خدمت',
  subtitleFaCode: 'q = k · v',
  subtitleFaSuffix: 'و موج شوک و دلیل ایستادن ترافیک بدون هیچ مانعی.',
  subtitleEn: 'Two-host educational podcast on traffic flow: flow, speed, density, capacity, level of service and shockwaves.',
  ariaFa: 'پادکست مهندسی ترافیک',
  ariaEn: 'the traffic flow podcast',
});

export const FAC06_STEEL_TENSION_PODCAST = makeEpisode({
  id: 'fac06-steel-tension-ep04',
  path: 'audio/fac06-steel/fac06-steel-tension-ep04.m4a',
  badge: 'EP. 4',
  durationSec: 23 * 60 + 3,
  kickerFa: 'پادکست صوتی · اعضای کششی فولادی',
  kickerEn: 'Audio Podcast · Steel Tension Members',
  titleFa: 'پاشنه آشیل اعضای کششی سازههای فولادی',
  titleEn: 'The Achilles Heel of Steel Tension Members',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص اعضای کششی — از تسلیم مقطع ناخالص و گسیختگی مقطع خالص تا تأخیر برشی',
  subtitleFaCode: 'Ag / An / Ae',
  subtitleFaSuffix: 'و بلوک برشی و چرا اتصال ضعیف‌ترین حلقه است.',
  subtitleEn: 'Two-host educational podcast on steel tension members: gross yielding, net rupture, shear lag and block shear.',
  ariaFa: 'پادکست اعضای کششی فولادی',
  ariaEn: 'the steel tension members podcast',
});

export const FAC08_HYDROLOGY_PODCAST = makeEpisode({
  id: 'fac08-hydrology-ep03',
  path: 'audio/fac08-water-environment/fac08-hydrology-ep03.m4a',
  badge: 'EP. 3',
  durationSec: 16 * 60 + 28,
  kickerFa: 'پادکست صوتی · هیدرولوژی مهندسی',
  kickerEn: 'Audio Podcast · Engineering Hydrology',
  titleFa: 'هیدرولوژی مهندسی و مهار سیلهای شهری',
  titleEn: 'Engineering Hydrology and Urban Flood Control',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص هیدرولوژی — از چرخهٔ آب و منحنی شدت–مدت–فراوانی تا روش منطقی',
  subtitleFaCode: 'Q = C · i · A',
  subtitleFaSuffix: 'و هیدروگراف و دورهٔ بازگشت سیل و طراحی زهکشی.',
  subtitleEn: 'Two-host educational podcast on engineering hydrology: water balance, IDF curves, rational method, hydrographs and return period.',
  ariaFa: 'پادکست هیدرولوژی مهندسی',
  ariaEn: 'the engineering hydrology podcast',
});

export const FAC05_RC_COLUMN_PM_PODCAST = makeEpisode({
  id: 'fac05-rc-column-pm-ep04',
  path: 'audio/fac05-concrete/fac05-rc-column-pm-ep04.m4a',
  badge: 'EP. 4',
  durationSec: 17 * 60 + 45,
  kickerFa: 'پادکست صوتی · ستون بتن‌آرمه و پوش P–M',
  kickerEn: 'Audio Podcast · RC Columns & the P–M Envelope',
  titleFa: 'افسانه نیروی فشاری خالص در ستون بتنی',
  titleEn: 'The Myth of Pure Axial Load in Concrete Columns',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص ستون بتن‌آرمه — از منحنی اندرکنش و نقطهٔ بالانس تا لاغری و تشدید لنگر و خمش دومحورهٔ برسلر',
  subtitleFaCode: 'P–M',
  subtitleFaSuffix: 'و چرا هیچ ستونی واقعاً فقط فشاری نیست.',
  subtitleEn: 'Two-host educational podcast on RC columns: P–M interaction, balanced point, slenderness, moment magnification and Bresler biaxial bending.',
  ariaFa: 'پادکست ستون بتن‌آرمه و پوش P–M',
  ariaEn: 'the RC column P–M podcast',
});

export const FAC07_RESPONSE_SPECTRUM_PODCAST = makeEpisode({
  id: 'fac07-response-spectrum-ep02',
  path: 'audio/fac07-earthquake/fac07-response-spectrum-ep02.m4a',
  badge: 'EP. 2',
  durationSec: 26 * 60 + 3,
  kickerFa: 'پادکست صوتی · طیف پاسخ',
  kickerEn: 'Audio Podcast · Response Spectrum',
  titleFa: 'طیف پاسخ و رفتار غیرالاستیک سازه',
  titleEn: 'Response Spectrum and Inelastic Structural Behaviour',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص طیف پاسخ — از نوسانگر یک‌درجه‌آزادی و اثر پریود تا طیف طراحی و شکل‌پذیری',
  subtitleFaCode: 'Sa(T)',
  subtitleFaSuffix: 'و چرا یک زلزله روی ساختمان‌های مختلف اثر متفاوت دارد.',
  subtitleEn: 'Two-host educational podcast on response spectra: SDOF oscillators, period effects, design spectra and ductility.',
  ariaFa: 'پادکست طیف پاسخ',
  ariaEn: 'the response spectrum podcast',
});

export const FAC09_TRAVERSING_PODCAST = makeEpisode({
  id: 'fac09-traversing-ep04',
  path: 'audio/fac09-surveying/fac09-traversing-ep04.m4a',
  badge: 'EP. 4',
  durationSec: 23 * 60 + 28,
  kickerFa: 'پادکست صوتی · پیمایش و تعدیل مختصات',
  kickerEn: 'Audio Podcast · Traversing & Coordinate Adjustment',
  titleFa: 'مهار خطای پیمایش و تعدیل مختصات',
  titleEn: 'Controlling Traverse Error and Adjusting Coordinates',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص پیمایش — از پیمایش بسته و خطای بست زاویه‌ای و خطی تا تعدیل قطب‌نما',
  subtitleFaCode: 'Bowditch',
  subtitleFaSuffix: 'و مختصات قابل اعتماد نقاط در کارگاه و مسیر.',
  subtitleEn: 'Two-host educational podcast on traversing: closed traverses, angular and linear misclosure, Bowditch adjustment and coordinates.',
  ariaFa: 'پادکست پیمایش و تعدیل مختصات',
  ariaEn: 'the traversing podcast',
});

export const FAC10_EVM_CONTROL_PODCAST = makeEpisode({
  id: 'fac10-evm-control-ep04',
  path: 'audio/fac10-construction/fac10-evm-control-ep04.m4a',
  badge: 'EP. 4',
  durationSec: 21 * 60 + 58,
  kickerFa: 'پادکست صوتی · ارزش کسب‌شده و کنترل پروژه',
  kickerEn: 'Audio Podcast · Earned Value & Project Control',
  titleFa: 'کنترل تأخیر و هزینهٔ پروژه با EVM',
  titleEn: 'Controlling Project Delay and Cost with EVM',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص ارزش کسب‌شده — از PV و EV و AC تا شاخص‌های CPI و SPI و منحنی S',
  subtitleFaCode: 'CPI / SPI',
  subtitleFaSuffix: 'و پیش‌بینی هزینه و زمان اتمام و برنامهٔ جبرانی.',
  subtitleEn: 'Two-host educational podcast on earned value: PV, EV, AC, CPI, SPI, the S-curve, forecasts and recovery plans.',
  ariaFa: 'پادکست ارزش کسب‌شده و کنترل پروژه',
  ariaEn: 'the earned value podcast',
});

export const FAC11_COASTAL_PODCAST = makeEpisode({
  id: 'fac11-coastal-ep03',
  path: 'audio/fac11-special-structures/fac11-coastal-ep03.m4a',
  badge: 'EP. 3',
  durationSec: 16 * 60 + 11,
  kickerFa: 'پادکست صوتی · مهندسی سواحل',
  kickerEn: 'Audio Podcast · Coastal Engineering',
  titleFa: 'راز فیزیک امواج و مهندسی سواحل',
  titleEn: 'The Physics of Waves and Coastal Engineering',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص مهندسی سواحل — از شکست موج و جریان‌های ساحلی تا انتقال رسوب و موج‌شکن',
  subtitleFaCode: 'H / L / T',
  subtitleFaSuffix: 'و فرسایش و حفاظت ساحل در برابر طوفان.',
  subtitleEn: 'Two-host educational podcast on coastal engineering: wave breaking, longshore currents, sediment transport and shore protection.',
  ariaFa: 'پادکست مهندسی سواحل',
  ariaEn: 'the coastal engineering podcast',
});

export const FAC14_PHYSICS_NEWTON_PODCAST = makeEpisode({
  id: 'fac14-physics-newton-ep02',
  path: 'audio/fac14-basic-sciences/fac14-physics-newton-ep02.m4a',
  badge: 'EP. 2',
  durationSec: 26 * 60 + 21,
  kickerFa: 'پادکست صوتی · قوانین نیوتن، اصطکاک و تعادل',
  kickerEn: 'Audio Podcast · Newton’s Laws, Friction & Equilibrium',
  titleFa: 'راز تعادل سازه‌ها در قوانین نیوتون',
  titleEn: 'The Secret of Structural Equilibrium in Newton’s Laws',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص قوانین نیوتن — از نمودار جسم آزاد و اصطکاک تا تعادل و عکس‌العمل‌های تکیه‌گاهی',
  subtitleFaCode: 'ΣF = m·a',
  subtitleFaSuffix: 'و پل فیزیک ۱ به استاتیک و سازه‌های واقعی.',
  subtitleEn: 'Two-host educational podcast on Newton’s laws: free-body diagrams, friction, equilibrium and support reactions.',
  ariaFa: 'پادکست قوانین نیوتن و تعادل',
  ariaEn: 'the Newton’s laws podcast',
});

export const FAC01_STRESS_STRAIN_PODCAST = makeEpisode({
  id: 'fac01-stress-strain-ep06',
  path: 'audio/fac01-statics/fac01-stress-strain-ep06.m4a',
  badge: 'EP. 6',
  durationSec: 26 * 60 + 39,
  kickerFa: 'پادکست صوتی · تنش و کرنش',
  kickerEn: 'Audio Podcast · Stress & Strain',
  titleFa: 'درک تنش و کرنش در مقاومت مصالح',
  titleEn: 'Understanding Stress and Strain in Mechanics of Materials',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص تنش و کرنش — از تنش نرمال و برشی و نمودار تنش-کرنش تا قانون هوک',
  subtitleFaCode: 'σ = E·ε',
  subtitleFaSuffix: 'و تسلیم، سخت‌شوندگی و چرا تنش از نیرو مهم‌تر است.',
  subtitleEn: 'Two-host educational podcast on stress and strain: normal and shear stress, the stress-strain curve, Hooke’s law and yielding.',
  ariaFa: 'پادکست تنش و کرنش',
  ariaEn: 'the stress and strain podcast',
});

export const FAC02_MATRIX_ANALYSIS_PODCAST = makeEpisode({
  id: 'fac02-matrix-analysis-ep05',
  path: 'audio/fac02-structural-analysis/fac02-matrix-analysis-ep05.m4a',
  badge: 'EP. 5',
  durationSec: 23 * 60 + 14,
  kickerFa: 'پادکست صوتی · تحلیل ماتریسی سازه‌ها',
  kickerEn: 'Audio Podcast · Matrix Structural Analysis',
  titleFa: 'راز محاسبات تحلیل ماتریسی سازهها در ایتبس',
  titleEn: 'The Secret of Matrix Structural Analysis in ETABS',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص تحلیل ماتریسی — از درجه آزادی و ماتریس سختی عضو تا مونتاژ',
  subtitleFaCode: '[K]{Δ} = {F}',
  subtitleFaSuffix: 'و تبدیل مختصات و بازیابی نیروهای اعضا در نرم‌افزار.',
  subtitleEn: 'Two-host educational podcast on matrix analysis: DOFs, element stiffness, coordinate transformation, assembly and force recovery.',
  ariaFa: 'پادکست تحلیل ماتریسی سازه‌ها',
  ariaEn: 'the matrix structural analysis podcast',
});

export const FAC03_LATERAL_EARTH_PRESSURE_PODCAST = makeEpisode({
  id: 'fac03-lateral-earth-pressure-ep06',
  path: 'audio/fac03-geotech/fac03-lateral-earth-pressure-ep06.m4a',
  badge: 'EP. 6',
  durationSec: 23 * 60 + 39,
  kickerFa: 'پادکست صوتی · فشار جانبی خاک و دیوار حائل',
  kickerEn: 'Audio Podcast · Lateral Earth Pressure & Retaining Walls',
  titleFa: 'نیروهای پنهان خاک و دیوارهای حائل',
  titleEn: 'The Hidden Forces of Soil and Retaining Walls',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص فشار جانبی خاک — از حالت سکون، فعال و مقاوم و رانکین و کولمب تا واژگونی و لغزش دیوار',
  subtitleFaCode: 'Ka / Kp',
  subtitleFaSuffix: 'و نقش حیاتی آب و زهکشی پشت دیوار حائل.',
  subtitleEn: 'Two-host educational podcast on lateral earth pressure: at-rest, active and passive states, Rankine and Coulomb, retaining wall stability and drainage.',
  ariaFa: 'پادکست فشار جانبی خاک و دیوار حائل',
  ariaEn: 'the lateral earth pressure podcast',
});

export const FAC05_RC_SLAB_PUNCHING_PODCAST = makeEpisode({
  id: 'fac05-rc-slab-punching-ep05',
  path: 'audio/fac05-concrete/fac05-rc-slab-punching-ep05.m4a',
  badge: 'EP. 5',
  durationSec: 24 * 60 + 23,
  kickerFa: 'پادکست صوتی · دال بتن‌آرمه و برش پانچ',
  kickerEn: 'Audio Podcast · RC Slabs & Punching Shear',
  titleFa: 'برش پانچ قاتل خاموش دال تخت',
  titleEn: 'Punching Shear, the Silent Killer of Flat Slabs',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص دال بتن‌آرمه — از دال یک‌طرفه و دوطرفه و دال تخت تا برش پانچ دور ستون',
  subtitleFaCode: 'punching shear',
  subtitleFaSuffix: 'و میلگرد برشی، سرستون و شکست ناگهانی دال.',
  subtitleEn: 'Two-host educational podcast on RC slabs: one-way and two-way action, flat plates, punching shear around columns and shear reinforcement.',
  ariaFa: 'پادکست دال بتن‌آرمه و برش پانچ',
  ariaEn: 'the RC slab and punching shear podcast',
});

export const FAC06_STEEL_BEAM_LTB_PODCAST = makeEpisode({
  id: 'fac06-steel-beam-ltb-ep05',
  path: 'audio/fac06-steel/fac06-steel-beam-ltb-ep05.m4a',
  badge: 'EP. 5',
  durationSec: 28 * 60 + 54,
  kickerFa: 'پادکست صوتی · تیر فولادی و کمانش جانبی-پیچشی',
  kickerEn: 'Audio Podcast · Steel Beams & Lateral-Torsional Buckling',
  titleFa: 'علت کمانش جانبی پیچشی تیرهای فولادی',
  titleEn: 'Why Steel Beams Buckle Laterally and Twist',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص تیر فولادی — از مدول مقطع پلاستیک و طول مهارنشده تا کمانش جانبی-پیچشی',
  subtitleFaCode: 'LTB / Lb',
  subtitleFaSuffix: 'و کمانش موضعی بال و جان و نقش مهاربندی بال فشاری.',
  subtitleEn: 'Two-host educational podcast on steel beams: plastic section modulus, unbraced length, lateral-torsional buckling and local buckling.',
  ariaFa: 'پادکست تیر فولادی و کمانش جانبی-پیچشی',
  ariaEn: 'the steel beam LTB podcast',
});

export const FAC08_OPEN_CHANNEL_PODCAST = makeEpisode({
  id: 'fac08-open-channel-ep04',
  path: 'audio/fac08-water-environment/fac08-open-channel-ep04.m4a',
  badge: 'EP. 4',
  durationSec: 19 * 60 + 57,
  kickerFa: 'پادکست صوتی · جریان در کانال باز',
  kickerEn: 'Audio Podcast · Open Channel Flow',
  titleFa: 'از معادله مانینگ تا پرش هیدرولیکی',
  titleEn: 'From the Manning Equation to the Hydraulic Jump',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص جریان کانال باز — از جریان یکنواخت و مانینگ و انرژی مخصوص تا عمق بحرانی و عدد فرود',
  subtitleFaCode: 'Fr = V/√(gD)',
  subtitleFaSuffix: 'و پرش هیدرولیکی و مقطع اقتصادی کانال آبیاری و زهکش.',
  subtitleEn: 'Two-host educational podcast on open channel flow: Manning uniform flow, specific energy, critical depth, Froude number and hydraulic jump.',
  ariaFa: 'پادکست جریان در کانال باز',
  ariaEn: 'the open channel flow podcast',
});

export const FAC04_RIGID_PAVEMENT_PODCAST = makeEpisode({
  id: 'fac04-rigid-pavement-ep05',
  path: 'audio/fac04-highway-transport/fac04-rigid-pavement-ep05.m4a',
  badge: 'EP. 5',
  durationSec: 24 * 60 + 22,
  kickerFa: 'پادکست صوتی · روسازی صلب بتنی',
  kickerEn: 'Audio Podcast · Rigid Concrete Pavement',
  titleFa: 'چرا جاده‌های بتنی را تکه‌تکه می‌سازند',
  titleEn: 'Why Concrete Roads Are Built in Pieces',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص روسازی صلب — از رفتار دالی بتن و درزها و داول و تای‌بار تا تاب‌برداشتن حرارتی',
  subtitleFaCode: 'curling / faulting',
  subtitleFaSuffix: 'و پمپینگ و اینکه بتن کجا از آسفالت جلو می‌زند.',
  subtitleEn: 'Two-host educational podcast on rigid pavement: slab action, joints, dowels and tie bars, curling, faulting and pumping.',
  ariaFa: 'پادکست روسازی صلب بتنی',
  ariaEn: 'the rigid concrete pavement podcast',
});

export const FAC11_TUNNELS_PODCAST = makeEpisode({
  id: 'fac11-tunnels-ep04',
  path: 'audio/fac11-special-structures/fac11-tunnels-ep04.m4a',
  badge: 'EP. 4',
  durationSec: 21 * 60 + 54,
  kickerFa: 'پادکست صوتی · مهندسی تونل',
  kickerEn: 'Audio Podcast · Tunnel Engineering',
  titleFa: 'چالش‌های کارگاهی حفاری و ایمنی تونل',
  titleEn: 'Site Challenges of Tunnel Excavation and Safety',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص تونل — از زمین به‌عنوان سازه و NATM و شاتکریت و راک‌بولت تا TBM و چال‌زنی و انفجار',
  subtitleFaCode: 'NATM / TBM',
  subtitleFaSuffix: 'و آب زیرزمینی، نشست سطحی و تهویه و ایمنی.',
  subtitleEn: 'Two-host educational podcast on tunnels: ground as structure, NATM, shotcrete and rock bolts, TBM vs drill-and-blast, groundwater and settlement.',
  ariaFa: 'پادکست مهندسی تونل',
  ariaEn: 'the tunnel engineering podcast',
});

export const FAC09_GNSS_RTK_PODCAST = makeEpisode({
  id: 'fac09-gnss-rtk-ep05',
  path: 'audio/fac09-surveying/fac09-gnss-rtk-ep05.m4a',
  badge: 'EP. 5',
  durationSec: 23 * 60 + 22,
  kickerFa: 'پادکست صوتی · GPS و GNSS و RTK',
  kickerEn: 'Audio Podcast · GPS / GNSS & RTK',
  titleFa: 'چگونه خطای دو متری جی‌پی‌اس میلی‌متری می‌شود',
  titleEn: 'How a Two-Metre GPS Error Becomes Millimetres',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص GNSS — از کد و فاز حامل و خطاهای یونوسفر و چندمسیری تا اصلاحات RTK بیس و روور',
  subtitleFaCode: 'RTK fixed / float',
  subtitleFaSuffix: 'و دقت واقعی در نقشه‌برداری و پیاده‌سازی کارگاهی.',
  subtitleEn: 'Two-host educational podcast on GNSS and RTK: code vs carrier phase, ionosphere and multipath errors, base/rover corrections and fixed vs float solutions.',
  ariaFa: 'پادکست GPS و GNSS و RTK',
  ariaEn: 'the GPS GNSS and RTK podcast',
});

export const FAC12_MATH_ODE_SECOND_ORDER_PODCAST = makeEpisode({
  id: 'fac12-math-ode-second-order-ep05',
  path: 'audio/fac12-math/fac12-math-ode-second-order-ep05.m4a',
  badge: 'EP. 5',
  durationSec: 13 * 60 + 25,
  kickerFa: 'پادکست صوتی · معادلات دیفرانسیل مرتبه دوم و تشدید',
  kickerEn: 'Audio Podcast · Second-Order ODEs & Resonance',
  titleFa: 'نجات برج سیتی‌کورپ با معادله دیفرانسیل',
  titleEn: 'Saving the Citicorp Tower with a Differential Equation',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص معادلات مرتبه دوم — از شهود جرم و فنر و دمپر و معادله مشخصه تا میرایی زیربحرانی و بحرانی',
  subtitleFaCode: 'resonance',
  subtitleFaSuffix: 'و تشدیدی که پل و ساختمان از آن می‌ترسند.',
  subtitleEn: 'Two-host educational podcast on second-order ODEs: mass-spring-damper intuition, characteristic equation, damping regimes and resonance.',
  ariaFa: 'پادکست معادلات دیفرانسیل مرتبه دوم و تشدید',
  ariaEn: 'the second-order ODE and resonance podcast',
});

export const FAC01_TORSION_PODCAST = makeEpisode({
  id: 'fac01-torsion-ep07',
  path: 'audio/fac01-statics/fac01-torsion-ep07.m4a',
  badge: 'EP. 7',
  durationSec: 17 * 60 + 28,
  kickerFa: 'پادکست صوتی · پیچش',
  kickerEn: 'Audio Podcast · Torsion',
  titleFa: 'فیزیک پیچش در شفت‌ها و تیرآهن‌ها',
  titleEn: 'The Physics of Torsion in Shafts and Steel Beams',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص پیچش — از زاویه پیچش و توزیع تنش برشی و ممان قطبی تا مقطع توخالی و توپر',
  subtitleFaCode: 'τ = T·r / J',
  subtitleFaSuffix: 'و تاب‌برداشتن مقاطع باز و پیچش در تیرهای ساختمان.',
  subtitleEn: 'Two-host educational podcast on torsion: angle of twist, shear stress distribution, polar moment, hollow vs solid sections and warping.',
  ariaFa: 'پادکست پیچش',
  ariaEn: 'the torsion podcast',
});

export const FAC10_COST_CASHFLOW_PODCAST = makeEpisode({
  id: 'fac10-cost-cashflow-ep05',
  path: 'audio/fac10-construction/fac10-cost-cashflow-ep05.m4a',
  badge: 'EP. 5',
  durationSec: 21 * 60 + 54,
  kickerFa: 'پادکست صوتی · بودجه و جریان نقدی پروژه',
  kickerEn: 'Audio Podcast · Budgeting & Cash Flow',
  titleFa: 'چرا پروژه‌های پرسود عمرانی ورشکست می‌شوند',
  titleEn: 'Why Profitable Construction Projects Go Bankrupt',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص بودجه و جریان نقدی — از منحنی S و صورت‌وضعیت و سپرده حسن انجام کار تا تعهدات و انحرافات',
  subtitleFaCode: 'cash flow',
  subtitleFaSuffix: 'و خفگی نقدینگی پیمانکار راه‌سازی.',
  subtitleEn: 'Two-host educational podcast on budgeting and cash flow: S-curve, payment certificates, retention, commitments vs actuals and contractor cash crunch.',
  ariaFa: 'پادکست بودجه و جریان نقدی پروژه',
  ariaEn: 'the budgeting and cash flow podcast',
});

export const FAC06_STEEL_CONNECTIONS_PODCAST = makeEpisode({
  id: 'fac06-steel-connections-ep06',
  path: 'audio/fac06-steel/fac06-steel-connections-ep06.m4a',
  badge: 'EP. 6',
  durationSec: 15 * 60 + 45,
  kickerFa: 'پادکست صوتی · اتصالات پیچ و جوش فولادی',
  kickerEn: 'Audio Podcast · Bolted & Welded Steel Connections',
  titleFa: 'فیزیک انتقال بار در اتصالات فولادی',
  titleEn: 'The Physics of Load Transfer in Steel Connections',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص اتصالات فولادی — از برش و لهیدگی پیچ و اتصال اصطکاکی تا جوش گوشه و نفوذی و بلوک برشی',
  subtitleFaCode: 'bolt / weld',
  subtitleFaSuffix: 'و چرا اتصال معمولاً ضعیف‌ترین حلقهٔ اسکلت است.',
  subtitleEn: 'Two-host educational podcast on steel connections: bolt shear and bearing, slip-critical joints, fillet and groove welds, block shear and prying.',
  ariaFa: 'پادکست اتصالات پیچ و جوش فولادی',
  ariaEn: 'the steel connections podcast',
});

export const FAC03_SLOPE_STABILITY_PODCAST = makeEpisode({
  id: 'fac03-slope-stability-ep07',
  path: 'audio/fac03-geotech/fac03-slope-stability-ep07.m4a',
  badge: 'EP. 7',
  durationSec: 15 * 60 + 7,
  kickerFa: 'پادکست صوتی · پایداری شیب',
  kickerEn: 'Audio Podcast · Slope Stability',
  titleFa: 'مهار کوه با لوله‌های پلاستیکی دو اینچی',
  titleEn: 'Holding a Mountain with Two-Inch Plastic Pipes',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص پایداری شیب — از ضریب اطمینان و شیب نامحدود تا روش قطعات بیشاپ و فلنیوس و فشار آب حفره‌ای',
  subtitleFaCode: 'FS',
  subtitleFaSuffix: 'و زمین‌لغزش بارانی و نقش زهکشی و مهار در نجات شیب.',
  subtitleEn: 'Two-host educational podcast on slope stability: factor of safety, infinite slopes, Bishop and Fellenius slices, pore pressure and drainage.',
  ariaFa: 'پادکست پایداری شیب',
  ariaEn: 'the slope stability podcast',
});

export const FAC02_ENERGY_VIRTUAL_WORK_PODCAST = makeEpisode({
  id: 'fac02-energy-virtual-work-ep06',
  path: 'audio/fac02-structural-analysis/fac02-energy-virtual-work-ep06.m4a',
  badge: 'EP. 6',
  durationSec: 22 * 60 + 17,
  kickerFa: 'پادکست صوتی · روش‌های انرژی و کار مجازی',
  kickerEn: 'Audio Podcast · Energy Methods & Virtual Work',
  titleFa: 'محاسبه جابه‌جایی واقعی سازه با نیروی مجازی',
  titleEn: 'Computing Real Structural Displacement with a Virtual Force',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص کار مجازی — از انرژی کرنشی و بار واحد تا انتگرال لنگر واقعی و مجازی و قضیهٔ کاستیلیانو',
  subtitleFaCode: '∫Mm/EI dx',
  subtitleFaSuffix: 'و جابه‌جایی خرپا و اثر دما و نشست تکیه‌گاه.',
  subtitleEn: 'Two-host educational podcast on virtual work: strain energy, unit load method, Castigliano, truss displacements, temperature and settlement.',
  ariaFa: 'پادکست روش‌های انرژی و کار مجازی',
  ariaEn: 'the energy methods and virtual work podcast',
});

export const FAC07_DUCTILITY_R_PODCAST = makeEpisode({
  id: 'fac07-ductility-r-factor-ep03',
  path: 'audio/fac07-earthquake/fac07-ductility-r-factor-ep03.m4a',
  badge: 'EP. 3',
  durationSec: 26 * 60 + 46,
  kickerFa: 'پادکست صوتی · شکل‌پذیری و ضریب رفتار R',
  kickerEn: 'Audio Podcast · Ductility & Response Modification Factor',
  titleFa: 'چرا ساختمان‌ها باید شبیه گیره کاغذ باشند',
  titleEn: 'Why Buildings Should Behave Like Paper Clips',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص شکل‌پذیری — از رفتار غیرخطی و منحنی پوش‌آور تا ضریب رفتار و اضافه‌مقاومت و طراحی ظرفیتی',
  subtitleFaCode: 'μ / R',
  subtitleFaSuffix: 'و ستون قوی و تیر ضعیف و مفصل پلاستیک کجا باید تشکیل شود.',
  subtitleEn: 'Two-host educational podcast on ductility and R: nonlinear behaviour, pushover curves, overstrength, capacity design and plastic hinges.',
  ariaFa: 'پادکست شکل‌پذیری و ضریب رفتار',
  ariaEn: 'the ductility and R factor podcast',
});

export const FAC12_LINEAR_SYSTEMS_PODCAST = makeEpisode({
  id: 'fac12-math-linear-systems-ep06',
  path: 'audio/fac12-math/fac12-math-linear-systems-ep06.m4a',
  badge: 'EP. 6',
  durationSec: 18 * 60 + 7,
  kickerFa: 'پادکست صوتی · دستگاه معادلات خطی و ماتریس‌ها',
  kickerEn: 'Audio Podcast · Linear Systems & Matrices',
  titleFa: 'ماتریس‌هایی که آسمان‌خراش‌ها را سرپا نگه می‌دارند',
  titleEn: 'The Matrices That Keep Skyscrapers Standing',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص دستگاه معادلات خطی — از حذف گاوسی و رتبه و دترمینان تا معکوس ماتریس و ماتریس سختی سازه',
  subtitleFaCode: '[K]{Δ} = {F}',
  subtitleFaSuffix: 'و اینکه چرا بدون جبر خطی هیچ نرم‌افزار سازه‌ای کار نمی‌کند.',
  subtitleEn: 'Two-host educational podcast on linear systems: Gaussian elimination, rank, determinant, inverse matrices and the structural stiffness matrix.',
  ariaFa: 'پادکست دستگاه معادلات خطی و ماتریس‌ها',
  ariaEn: 'the linear systems and matrices podcast',
});

export const FAC08_PIPE_HYDRAULICS_PODCAST = makeEpisode({
  id: 'fac08-pipe-hydraulics-ep05',
  path: 'audio/fac08-water-environment/fac08-pipe-hydraulics-ep05.m4a',
  badge: 'EP. 5',
  durationSec: 27 * 60 + 52,
  kickerFa: 'پادکست صوتی · هیدرولیک لوله‌ها و پمپ‌ها',
  kickerEn: 'Audio Podcast · Pipe Hydraulics & Pumps',
  titleFa: 'افت فشار لوله‌ها و کاویتاسیون پمپ‌ها',
  titleEn: 'Pipe Pressure Loss and Pump Cavitation',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص هیدرولیک لوله — از دارسی–ویسباخ و هیزن–ویلیامز تا افت‌های موضعی و خط انرژی و گرادیان هیدرولیکی',
  subtitleFaCode: 'Δp / NPSH',
  subtitleFaSuffix: 'و چرا پمپ وقتی مکشش کم می‌شود حباب می‌سازد و پروانه‌اش را می‌خورد.',
  subtitleEn: 'Two-host educational podcast on pipe hydraulics: Darcy–Weisbach and Hazen–Williams losses, minor losses, energy and hydraulic grade lines, pump head and cavitation.',
  ariaFa: 'پادکست هیدرولیک لوله‌ها و پمپ‌ها',
  ariaEn: 'the pipe hydraulics and pumps podcast',
});

export const FAC01_MOHR_CIRCLE_PODCAST = makeEpisode({
  id: 'fac01-mohr-circle-ep08',
  path: 'audio/fac01-statics/fac01-mohr-circle-ep08.m4a',
  badge: 'EP. 8',
  durationSec: 14 * 60,
  kickerFa: 'پادکست صوتی · دایرهٔ موهر و تبدیل تنش',
  kickerEn: 'Audio Podcast · Mohr’s Circle & Stress Transformation',
  titleFa: 'پیش‌بینی شکست سازه‌ها با دایرهٔ موهر',
  titleEn: 'Predicting Structural Failure with Mohr’s Circle',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص دایرهٔ موهر — از تبدیل تنش و تنش‌های اصلی تا برش بیشینه و جهت صفحه‌های اصلی',
  subtitleFaCode: 'σ1 / σ2',
  subtitleFaSuffix: 'و معیارهای شکست ترسکا و فون‌مایزز و اینکه ماده کجا و چطور می‌شکند.',
  subtitleEn: 'Two-host educational podcast on Mohr’s circle: stress transformation, principal stresses, maximum shear, principal planes and Tresca and von Mises failure criteria.',
  ariaFa: 'پادکست دایرهٔ موهر',
  ariaEn: 'the Mohr’s circle podcast',
});

export const FAC05_RC_FOOTING_PODCAST = makeEpisode({
  id: 'fac05-rc-footing-ep06',
  path: 'audio/fac05-concrete/fac05-rc-footing-ep06.m4a',
  badge: 'EP. 6',
  durationSec: 17 * 60 + 7,
  kickerFa: 'پادکست صوتی · طراحی پی بتن‌آرمه',
  kickerEn: 'Audio Podcast · Reinforced Concrete Footing Design',
  titleFa: 'راهنمای کاربردی طراحی پی بتن‌آرمه',
  titleEn: 'A Practical Guide to RC Footing Design',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص پی بتن‌آرمه — از فشار خاک و ابعاد پی منفرد و نواری تا برش یک‌طرفه و پانچ و خمش بحرانی پای ستون',
  subtitleFaCode: 'q / Vu',
  subtitleFaSuffix: 'و طول مهاری میلگردها و پی گسترده و سرشمع در عمل.',
  subtitleEn: 'Two-host educational podcast on RC footings: soil pressure, isolated and strip footing sizing, one-way and punching shear, flexure at the column face and development length.',
  ariaFa: 'پادکست طراحی پی بتن‌آرمه',
  ariaEn: 'the reinforced concrete footing design podcast',
});

export const FAC05_PRESTRESSED_PODCAST = makeEpisode({
  id: 'fac05-prestressed-ep07',
  path: 'audio/fac05-concrete/fac05-prestressed-ep07.m4a',
  badge: 'EP. 7',
  durationSec: 21 * 60 + 2,
  kickerFa: 'پادکست صوتی · بتن پیش‌تنیده و پس‌کشیده',
  kickerEn: 'Audio Podcast · Prestressed & Post-Tensioned Concrete',
  titleFa: 'بتن پیش‌تنیده از تئوری تا اجرا',
  titleEn: 'Prestressed Concrete from Theory to Construction',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص بتن پیش‌تنیده — از پیش‌کشیدگی و پس‌کشیدگی و متعادل‌سازی بار تا افت‌های آنی و درازمدت',
  subtitleFaCode: 'P / e',
  subtitleFaSuffix: 'و خیز رو به بالا و کنترل تنش در انتقال و بهره‌برداری و پل‌های بتنی.',
  subtitleEn: 'Two-host educational podcast on prestressed concrete: pre- and post-tensioning, load balancing, immediate and long-term losses, camber and stress checks at transfer and service.',
  ariaFa: 'پادکست بتن پیش‌تنیده',
  ariaEn: 'the prestressed concrete podcast',
});

export const FAC10_CONTRACTS_4311_PODCAST = makeEpisode({
  id: 'fac10-contracts-4311-ep06',
  path: 'audio/fac10-construction/fac10-contracts-4311-ep06.m4a',
  badge: 'EP. 6',
  durationSec: 15 * 60 + 21,
  kickerFa: 'پادکست صوتی · شرایط عمومی پیمان نشریه ۴۳۱۱',
  kickerEn: 'Audio Podcast · Pub. 4311 General Conditions',
  titleFa: 'نشریه ۴۳۱۱ سپر حقوقی مهندسان عمران',
  titleEn: 'Publication 4311, the Civil Engineer’s Legal Shield',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص نشریه ۴۳۱۱ — از تعهدات پیمانکار و کارفرما و تحویل کارگاه تا صورت‌وضعیت و تعدیل و تأخیرات',
  subtitleFaCode: '۴۳۱۱',
  subtitleFaSuffix: 'و فسخ و خاتمهٔ پیمان و اینکه هر ماده چطور از مهندس محافظت می‌کند.',
  subtitleEn: 'Two-host educational podcast on Iran’s Pub. 4311 general conditions: contractor and employer obligations, site handover, interim payments, escalation, delays and termination.',
  ariaFa: 'پادکست شرایط عمومی پیمان نشریه ۴۳۱۱',
  ariaEn: 'the Publication 4311 general conditions podcast',
});

export const FAC01_BEAM_DEFLECTION_PODCAST = makeEpisode({
  id: 'fac01-beam-deflection-ep09',
  path: 'audio/fac01-statics/fac01-beam-deflection-ep09.m4a',
  badge: 'EP. 9',
  durationSec: 15 * 60 + 33,
  kickerFa: 'پادکست صوتی · خیز و تغییرشکل تیرها',
  kickerEn: 'Audio Podcast · Beam Deflection',
  titleFa: 'مفاهیم و روش‌های محاسبهٔ خیز تیرها',
  titleEn: 'Beam Deflection Concepts and Methods',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی مخصوص خیز تیر — از معادلهٔ دیفرانسیل منحنی الاستیک و انتگرال‌گیری تا روش لنگر–مساحت و تیر مزدوج',
  subtitleFaCode: 'EI v″ = M(x)',
  subtitleFaSuffix: 'و برهم‌نهی و حدود مجاز خیز و چرا بهره‌برداری گاهی از مقاومت مهم‌تر است.',
  subtitleEn: 'Two-host educational podcast on beam deflection: the elastic curve equation, integration, moment-area, conjugate beam, superposition and serviceability limits.',
  ariaFa: 'پادکست خیز تیرها',
  ariaEn: 'the beam deflection podcast',
});

/**
 * Faculty intro podcast(s) shown at the very top of each faculty page,
 * before the lesson list (not buried inside the first lesson).
 * fac01 has two intros (statics + strength) in fac01_podcasts.ts.
 */

export const FAC02_MOMENT_DISTRIBUTION_PODCAST = makeEpisode({
  id: 'fac02-moment-distribution-ep07',
  path: 'audio/fac02-structural-analysis/fac02-moment-distribution-ep07.m4a',
  badge: 'EP. 7',
  durationSec: 22 * 60 + 29,
  kickerFa: 'پادکست صوتی · روش توزیع لنگر',
  kickerEn: 'Audio Podcast · Moment Distribution (Hardy Cross)',
  titleFa: 'منطق توزیع لنگر به روش هاردی کراس',
  titleEn: 'The Logic of Hardy Cross Moment Distribution',
  subtitleFaPrefix: 'گفت‌وگوی خودمانی مخصوص روش توزیع لنگر — از لنگر گیرداری و سختی دورانی تا ضریب توزیع و انتقال',
  subtitleFaCode: 'DF / COF',
  subtitleFaSuffix: 'و تعادل گره‌به‌گره قاب‌های نامعین، مثل تقسیم ارث بین تیر و ستون.',
  subtitleEn: 'Two-host informal podcast on moment distribution: fixed-end moments, rotational stiffness, distribution and carry-over factors, joint balancing and sidesway frames.',
  ariaFa: 'پادکست روش توزیع لنگر',
  ariaEn: 'the moment distribution podcast',
});

export const FAC03_PERMEABILITY_PODCAST = makeEpisode({
  id: 'fac03-permeability-seepage-ep08',
  path: 'audio/fac03-geotech/fac03-permeability-seepage-ep08.m4a',
  badge: 'EP. 8',
  durationSec: 17 * 60 + 15,
  kickerFa: 'پادکست صوتی · نفوذپذیری و تراوش خاک',
  kickerEn: 'Audio Podcast · Soil Permeability & Seepage',
  titleFa: 'از قانون دارسی تا جوشش خاک',
  titleEn: 'From Darcy’s Law to Soil Boiling',
  subtitleFaPrefix: 'گفت‌وگوی خودمانی مخصوص نفوذپذیری — از قانون دارسی و ضریب نفوذپذیری تا شبکهٔ جریان زیر سد و نیروی تراوش',
  subtitleFaCode: 'v = k·i',
  subtitleFaSuffix: 'و چرا خاک زیر پی گاهی مثل آب می‌جوشد و سازه را می‌خواباند.',
  subtitleEn: 'Two-host informal podcast on permeability: Darcy’s law, hydraulic conductivity, constant/falling head tests, flow nets, seepage force and piping.',
  ariaFa: 'پادکست نفوذپذیری و تراوش خاک',
  ariaEn: 'the soil permeability and seepage podcast',
});

export const FAC05_CONCRETE_DURABILITY_PODCAST = makeEpisode({
  id: 'fac05-concrete-durability-ep08',
  path: 'audio/fac05-concrete/fac05-concrete-durability-ep08.m4a',
  badge: 'EP. 8',
  durationSec: 25 * 60 + 21,
  kickerFa: 'پادکست صوتی · دوام و آسیب‌شناسی بتن',
  kickerEn: 'Audio Podcast · Concrete Durability & Pathology',
  titleFa: 'چرا بتن‌های قوی زودتر متلاشی می‌شوند',
  titleEn: 'Why Strong Concrete Falls Apart Sooner',
  subtitleFaPrefix: 'گفت‌وگوی خودمانی مخصوص دوام بتن — از نسبت آب به سیمان و کربناسیون تا نفوذ کلرید و خوردگی میلگرد',
  subtitleFaCode: 'w/c / cover',
  subtitleFaSuffix: 'و نقش پوشش بتن و عمل‌آوری در عمر مفید سازه.',
  subtitleEn: 'Two-host informal podcast on concrete durability: w/c ratio, carbonation, chloride ingress, rebar corrosion, ASR, sulfate attack, freeze-thaw and curing.',
  ariaFa: 'پادکست دوام و آسیب‌شناسی بتن',
  ariaEn: 'the concrete durability podcast',
});

export const FAC08_WASTEWATER_TREATMENT_PODCAST = makeEpisode({
  id: 'fac08-wastewater-treatment-ep06',
  path: 'audio/fac08-water-environment/fac08-wastewater-treatment-ep06.m4a',
  badge: 'EP. 6',
  durationSec: 13 * 60 + 37,
  kickerFa: 'پادکست صوتی · تصفیهٔ فاضلاب',
  kickerEn: 'Audio Podcast · Wastewater Treatment',
  titleFa: 'نکات طلایی طراحی تصفیه‌خانه فاضلاب',
  titleEn: 'Golden Points of Wastewater Plant Design',
  subtitleFaPrefix: 'گفت‌وگوی خودمانی مخصوص تصفیهٔ فاضلاب — از BOD و تصفیهٔ مقدماتی تا لجن فعال و برگشت لجن',
  subtitleFaCode: 'BOD / MLSS',
  subtitleFaSuffix: 'و حذف نیتروژن و فسفر، گندزدایی و هضم لجن و بیوگاز.',
  subtitleEn: 'Two-host informal podcast on wastewater treatment: BOD/COD, preliminary and primary treatment, activated sludge, RAS, nutrient removal, disinfection and sludge digestion.',
  ariaFa: 'پادکست تصفیهٔ فاضلاب',
  ariaEn: 'the wastewater treatment podcast',
});

export const FAC03_DEEP_FOUNDATIONS_PILES_PODCAST = makeEpisode({
  id: 'fac03-deep-foundations-piles-ep08',
  path: 'audio/fac03-geotech/fac03-deep-foundations-piles-ep08.m4a',
  badge: 'EP. 8',
  durationSec: 12 * 60 + 14,
  kickerFa: 'پادکست صوتی · پی‌های عمیق و شمع‌ها',
  kickerEn: 'Audio Podcast · Deep Foundations & Piles',
  titleFa: 'ظرفیت باربری و اصطکاک منفی شمع‌ها',
  titleEn: 'Pile Bearing Capacity & Negative Skin Friction',
  subtitleFaPrefix: 'گفت‌وگوی خودمانی مخصوص شمع‌ها — از مقاومت نوک و اصطکاک جداره تا گروه شمع و اصطکاک منفی خاک نشست‌کننده',
  subtitleFaCode: 'Qp + Qs',
  subtitleFaSuffix: 'و چرا گاهی خودِ خاک به‌جای کمک، شمع را پایین می‌کشد.',
  subtitleEn: 'Two-host informal podcast on piles: end bearing, shaft friction, pile groups, downdrag from consolidating soil and load testing.',
  ariaFa: 'پادکست پی‌های عمیق و شمع‌ها',
  ariaEn: 'the deep foundations and piles podcast',
});

export const FAC04_MARSHALL_ASPHALT_MIX_PODCAST = makeEpisode({
  id: 'fac04-marshall-asphalt-mix-ep06',
  path: 'audio/fac04-highway-transport/fac04-marshall-asphalt-mix-ep06.m4a',
  badge: 'EP. 6',
  durationSec: 20 * 60 + 34,
  kickerFa: 'پادکست صوتی · طرح اختلاط آسفالت مارشال',
  kickerEn: 'Audio Podcast · Marshall Asphalt Mix Design',
  titleFa: 'راز آسفالت مقاوم با روش مارشال',
  titleEn: 'The Secret of Durable Asphalt with the Marshall Method',
  subtitleFaPrefix: 'گفت‌وگوی خودمانی مخصوص روش مارشال — از استحکام و روانی و درصد قیر بهینه تا فضای خالی و حجم‌های مخلوط',
  subtitleFaCode: 'Va / VMA / VFA',
  subtitleFaSuffix: 'و چرا قیر زیاد و قیر کم، هر دو آسفالت را خراب می‌کنند.',
  subtitleEn: 'Two-host informal podcast on Marshall mix design: stability, flow, optimum binder content, air voids and volumetric checks.',
  ariaFa: 'پادکست طرح اختلاط آسفالت مارشال',
  ariaEn: 'the Marshall asphalt mix design podcast',
});

export const FAC12_FOURIER_LAPLACE_PODCAST = makeEpisode({
  id: 'fac12-fourier-laplace-ep07',
  path: 'audio/fac12-math/fac12-fourier-laplace-ep07.m4a',
  badge: 'EP. 7',
  durationSec: 22 * 60 + 22,
  kickerFa: 'پادکست صوتی · تبدیل فوریه و لاپلاس',
  kickerEn: 'Audio Podcast · Fourier & Laplace Transforms',
  titleFa: 'مهندسی سازه با فرکانس و لاپلاس',
  titleEn: 'Structural Engineering with Frequency & Laplace',
  subtitleFaPrefix: 'گفت‌وگوی خودمانی مخصوص فوریه و لاپلاس — از طیف فرکانسی زلزله و پاسخ سازه تا تبدیل معادلهٔ دیفرانسیل به جبر ساده',
  subtitleFaCode: 'F(ω) / L{f}',
  subtitleFaSuffix: 'و اینکه چرا مهندس سازه بدون دنیای فرکانس نصف ماجرا را نمی‌بیند.',
  subtitleEn: 'Two-host informal podcast on Fourier and Laplace transforms: seismic spectra, frequency response and turning ODEs into algebra.',
  ariaFa: 'پادکست تبدیل فوریه و لاپلاس',
  ariaEn: 'the Fourier and Laplace transforms podcast',
});

export const FAC02_PORTAL_CANTILEVER_FRAME_PODCAST = makeEpisode({
  id: 'fac02-portal-cantilever-frame-ep07',
  path: 'audio/fac02-structural-analysis/fac02-portal-cantilever-frame-ep07.m4a',
  badge: 'EP. 7',
  durationSec: 16 * 60 + 9,
  kickerFa: 'پادکست صوتی · تحلیل تقریبی قاب‌ها',
  kickerEn: 'Audio Podcast · Approximate Frame Analysis',
  titleFa: 'کنترل دستی قابها و روش کانتیلور',
  titleEn: 'Hand-Checking Frames & the Cantilever Method',
  subtitleFaPrefix: 'گفت‌وگوی خودمانی مخصوص تحلیل تقریبی قاب — از روش پورتال و کانتیلور و نقطهٔ عطف وسط دهانه تا کنترل دستی خروجی نرم‌افزار',
  subtitleFaCode: 'portal / cantilever',
  subtitleFaSuffix: 'و چطور قبل از اعتماد به ایتبس، با یک حساب سرانگشتی مچ خطا را بگیریم.',
  subtitleEn: 'Two-host informal podcast on approximate frame analysis: portal and cantilever methods, inflection points and hand-checking software output.',
  ariaFa: 'پادکست تحلیل تقریبی قاب‌ها',
  ariaEn: 'the approximate frame analysis podcast',
});

export const FACULTY_INTRO_PODCASTS: Readonly<Record<string, readonly ChopraAudioEpisode[]>> = {
  fac02: [FAC02_STRUCTURAL_INTRO_PODCAST],
  fac03: [FAC03_GEOTECH_INTRO_PODCAST],
  fac04: [FAC04_HIGHWAY_INTRO_PODCAST],
  fac05: [FAC05_CONCRETE_INTRO_PODCAST],
  fac06: [FAC06_STEEL_INTRO_PODCAST],
  fac07: [FAC07_EARTHQUAKE_INTRO_PODCAST],
  fac08: [FAC08_WATER_INTRO_PODCAST],
  fac09: [FAC09_SURVEYING_INTRO_PODCAST],
  fac10: [FAC10_CONSTRUCTION_INTRO_PODCAST],
  fac11: [FAC11_SPECIAL_INTRO_PODCAST],
  fac12: [FAC12_MATH_INTRO_PODCAST],
  fac13: [FAC13_ENGLISH_INTRO_PODCAST],
  fac14: [FAC14_BASIC_SCIENCES_INTRO_PODCAST],
};

export function facultyIntroPodcasts(facultyId: string): readonly ChopraAudioEpisode[] {
  return FACULTY_INTRO_PODCASTS[facultyId] ?? [];
}

/**
 * Topic-specific (non-intro) episodes stay on their own lesson.
 * Faculty intros live at the top of the faculty page instead.
 */
export const FACULTY_LESSON_PODCASTS: Readonly<Record<string, ChopraAudioEpisode>> = {
  f3_effective_stress: FAC03_GEOTECH_WATER_PODCAST,
  f6_design_philosophy: FAC06_STEEL_DESIGN_PODCAST,
  f9_photogram: FAC09_SURVEYING_LIDAR_PODCAST,
  f10_planning: FAC10_CONSTRUCTION_ROADMAP_PODCAST,
  eng_esp_str_01: FAC13_ENGLISH_TERMS_PODCAST,
  f12_b2: FAC12_MATH_DERIVATIVE_PODCAST,
  f1_trusses: FAC01_TRUSSES_PODCAST,
  f2_det_beams_nvm: FAC02_NVM_BEAMS_PODCAST,
  f3_shear_strength: FAC03_GEOTECH_SHEAR_PODCAST,
  f4_flex_pave: FAC04_FLEXIBLE_PAVEMENT_PODCAST,
  f5_beam_design: FAC05_RC_BEAM_FLEXURE_PODCAST,
  f12_b5: FAC12_MATH_DEFINITE_INTEGRAL_PODCAST,
  f1_bending: FAC01_BEAM_BENDING_PODCAST,
  f2_slope_deflection: FAC02_SLOPE_DEFLECTION_PODCAST,
  f6_compression: FAC06_STEEL_BUCKLING_PODCAST,
  f8_fluids: FAC08_FLUID_BERNOULLI_PODCAST,
  f11_bridges: FAC11_BRIDGES_PODCAST,
  f3_bearing: FAC03_GEOTECH_BEARING_PODCAST,
  f4_geometric: FAC04_GEOMETRIC_DESIGN_PODCAST,
  f5_shear_torsion: FAC05_RC_SHEAR_TORSION_PODCAST,
  f10_cpm_pert: FAC10_CPM_PERT_PODCAST,
  f9_leveling: FAC09_LEVELING_PODCAST,
  f12_e1: FAC12_MATH_ODE_PODCAST,
  f1_equilibrium: FAC01_EQUILIBRIUM_PODCAST,
  f2_influence_lines: FAC02_INFLUENCE_LINES_PODCAST,
  f3_consolidation: FAC03_GEOTECH_CONSOLIDATION_PODCAST,
  f4_traffic: FAC04_TRAFFIC_FLOW_PODCAST,
  f6_tension: FAC06_STEEL_TENSION_PODCAST,
  f8_hydrology: FAC08_HYDROLOGY_PODCAST,
  f5_col_design: FAC05_RC_COLUMN_PM_PODCAST,
  f7_spectrum: FAC07_RESPONSE_SPECTRUM_PODCAST,
  f9_traversing: FAC09_TRAVERSING_PODCAST,
  f10_control: FAC10_EVM_CONTROL_PODCAST,
  f11_coastal: FAC11_COASTAL_PODCAST,
  f12_physics1_newton: FAC14_PHYSICS_NEWTON_PODCAST,
  f1_stress_strain: FAC01_STRESS_STRAIN_PODCAST,
  f2_matrix: FAC02_MATRIX_ANALYSIS_PODCAST,
  f3_lateral_pressure: FAC03_LATERAL_EARTH_PRESSURE_PODCAST,
  f5_slab_design: FAC05_RC_SLAB_PUNCHING_PODCAST,
  f6_beams: FAC06_STEEL_BEAM_LTB_PODCAST,
  f8_open_channel: FAC08_OPEN_CHANNEL_PODCAST,
  f4_rigid_pave: FAC04_RIGID_PAVEMENT_PODCAST,
  f11_tunnels: FAC11_TUNNELS_PODCAST,
  f9_gnss: FAC09_GNSS_RTK_PODCAST,
  f12_e2: FAC12_MATH_ODE_SECOND_ORDER_PODCAST,
  f1_torsion: FAC01_TORSION_PODCAST,
  f10_cost: FAC10_COST_CASHFLOW_PODCAST,
  f6_connections: FAC06_STEEL_CONNECTIONS_PODCAST,
  f3_slope_stability: FAC03_SLOPE_STABILITY_PODCAST,
  f2_energy_methods: FAC02_ENERGY_VIRTUAL_WORK_PODCAST,
  f7_ductility: FAC07_DUCTILITY_R_PODCAST,
  f12_d1: FAC12_LINEAR_SYSTEMS_PODCAST,
  f8_hydraulics: FAC08_PIPE_HYDRAULICS_PODCAST,
  f1_mohr: FAC01_MOHR_CIRCLE_PODCAST,
  f5_footing: FAC05_RC_FOOTING_PODCAST,
  f5_prestressed: FAC05_PRESTRESSED_PODCAST,
  f10_contracts_4311: FAC10_CONTRACTS_4311_PODCAST,
  f1_deflection: FAC01_BEAM_DEFLECTION_PODCAST,
  f2_moment_dist: FAC02_MOMENT_DISTRIBUTION_PODCAST,
  f3_permeability: FAC03_PERMEABILITY_PODCAST,
  f5_durability: FAC05_CONCRETE_DURABILITY_PODCAST,
  f8_ww_treat: FAC08_WASTEWATER_TREATMENT_PODCAST,
  f3_deep_fdn: FAC03_DEEP_FOUNDATIONS_PILES_PODCAST,
  f4_mix_lab: FAC04_MARSHALL_ASPHALT_MIX_PODCAST,
  f12_f3: FAC12_FOURIER_LAPLACE_PODCAST,
  f2_frame_analysis: FAC02_PORTAL_CANTILEVER_FRAME_PODCAST,
};

export function facultyPodcastForLesson(lessonId: string): ChopraAudioEpisode | null {
  return FACULTY_LESSON_PODCASTS[lessonId] ?? null;
}
