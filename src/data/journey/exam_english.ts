// Keep the full faculty lessons lazy. Pin slots to quiz IDs rather than exercise array order.
type EnglishStep = { title: [string, string]; quizIds: string[] };
function lesson(fa: string, en: string, quiz: string): EnglishStep {
  return { title: [fa, en], quizIds: ['01', '02', '03'].map(suffix => quiz + '_' + suffix) };
}
export const examEnglish: Record<string, EnglishStep> = {
  eng_g_pre_a1_01: lesson('آواها، فعل بودن و اولین جمله', 'Sounds, be and first sentences', 'qz_pre'),
  eng_g_a1_01: lesson('حال ساده و خواندن اعلان‌ها', 'Present simple and notices', 'qz_a1'),
  eng_g_a2_01: lesson('گذشته و مقایسهٔ مصالح', 'Past tense and comparisons', 'qz_a2'),
  eng_g_b1_01: lesson('مجهول و شرطی در متن علمی', 'Passive voice and conditionals', 'qz_b1'),
  eng_g_b2_01: lesson('واژگان دانشگاهی و انسجام متن', 'Academic vocabulary and cohesion', 'qz_b2'),
  eng_g_c1_01: lesson('بازنویسی و تشخیص ادعای محتاطانه', 'Paraphrase and hedging', 'qz_c1'),
  eng_g_c2_01: lesson('خواندن نقادانهٔ استانداردها', 'Critical reading of standards', 'qz_c2'),
  eng_esp_mth_01: lesson('خواندن فرمول و نمودار', 'Equations and graphs', 'q_esp_mth'),
  eng_esp_str_01: lesson('زبان سازه، بتن و فولاد', 'Structural engineering English', 'q_esp_str'),
  eng_esp_geo_01: lesson('زبان خاک و پی', 'Geotechnical English', 'q_esp_geo'),
  eng_esp_hyd_01: lesson('زبان آب و هیدرولیک', 'Hydraulics English', 'q_esp_hyd'),
  eng_esp_trn_01: lesson('زبان راه و روسازی', 'Transportation English', 'q_esp_trn'),
  eng_esp_cem_01: lesson('زبان ساخت و قراردادها', 'Construction English', 'q_esp_cem'),
  eng_esp_env_01: lesson('زبان محیط زیست', 'Environmental English', 'q_esp_env'),
};
