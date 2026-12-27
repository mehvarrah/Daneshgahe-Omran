import type { StandardUniversityLesson } from '../../university_lessons_types';

/**
 * Faculty 10 — Internship & General/Professional completion lessons.
 * Extends the existing CM-092 (`f10_internship`) and CM-093
 * (`f10_general_courses`) lessons in fac10_cm_planning_quality_lessons.ts:
 * - Internship (CM-094..CM-098): placement & site safety (Code Ch. 12),
 *   drawings/minutes/daily report, site takeoff & introductory interim
 *   billing, materials QC site tests, technical report/defense, supervisor
 *   vs executor ethics and site correspondence.
 * - General & professional (GN-101, GN-102, GN-103..GN-105; CM-101/CM-102
 *   are already taken by f10_execution/f10_pm): BSc curriculum planning,
 *   engineering ethics, engineering law/contracts/license orientation,
 *   professional skills, technical English.
 * General-course content (religious studies, Persian, physical education)
 * is intentionally NOT covered here; those courses are taken at the
 * student's home university and are only planned in GN-101.
 * All worked-example numbers are teaching-hypothetical and were recomputed
 * independently with Python. Registry/loader/journey wiring is done by the
 * coordinator; this file only exports the lesson record.
 */
export const FAC10_INTERNSHIP_GENERAL_LESSONS_PART3: Record<string, StandardUniversityLesson> = {
  f10_general_professional_skills: {
    subtopicId: 'f10_general_professional_skills',
    facultyId: 'fac14',
    code: 'GN-104',
    titleFa: 'دروس عمومی و حرفه‌ای ۴: مهارت‌های حرفه‌ای (گزارش‌نویسی، ارائه، کار تیمی، رزومه و مسیر شغلی)',
    titleEn: 'General & Professional 4: Professional Skills (Writing, Presenting, Teamwork, Résumé & Career Path)',
    prerequisitesFa: ['کارآموزی ۵: گزارش‌نویسی فنی و دفاع (CM-098)'],
    prerequisitesEn: ['Internship 5: technical report & defense (CM-098)'],
    learningObjectivesFa: [
      'نوشتن گزارش و ایمیل حرفه‌ای کوتاه، ساخت‌یافته و عدددار.',
      'ارائهٔ فنی زمان‌دار و کار تیمی با نقش و مسئولیت روشن (RACI).',
      'ساختن رزومهٔ عدددار و برنامهٔ مسیر شغلی از کارآموزی تا پروانه و تخصص.'
    ],
    learningObjectivesEn: [
      'Write short, structured, numeric professional reports and emails.',
      'Deliver timed technical presentations and teamwork with clear roles (RACI).',
      'Build a quantified résumé and a career path from internship to license and specialization.'
    ],
    introductionFa: 'دو فارغ‌التحصیل با نمرهٔ مشابه، در مصاحبه و کارگاه با مهارت حرفه‌ای از هم جدا می‌شوند: یکی مسئله را روشن می‌نویسد و ارائه می‌کند و دیگری در متن و حرف گم می‌شود. این درس گزارش‌نویسی، ارائه، کار تیمی و رزومه و مسیر شغلی را به تمرین‌های قابل‌سنجش تبدیل می‌کند.',
    introductionEn: 'Two graduates with similar grades separate in interviews and on site by professional skills: one writes and presents problems clearly, the other gets lost in text and talk. This lesson turns writing, presenting, teamwork, résumé, and career path into measurable practice.',
    conceptualExplanationFa: [
      '**گزارش‌نویسی و مکاتبهٔ حرفه‌ای**: متن حرفه‌ای از نتیجه شروع می‌شود، نه از مقدمهٔ طولانی: موضوع و درخواست در سطر اول، بعد واقعیت‌ها با عدد و سند، تحلیل کوتاه و اقدام بعدی با مسئول و مهلت. هر پاراگراف یک پیام، هر عدد واحد و منبع، و هر ادعا سند دارد. ایمیل کاری هم همین اسکلت را دارد: عنوان دقیق، سلام کوتاه، مسئله و درخواست روشن، پیوست نام‌برده و امضای کامل؛ ایمیلی که درخواستش پیدا نیست، پاسخ نمی‌گیرد.',
      '**ارائهٔ فنی**: ارائهٔ خوب یک داستان عدددار است: مسئله، روش، نتیجه و تصمیم خواسته‌شده. هر اسلاید یک پیام و عنوانش خودِ نتیجه است، نه فقط موضوع؛ نمودار و عکس مستند جای متن طولانی را می‌گیرد و زمان با تمرین کرنومتری کنترل می‌شود. سرعت گفتار آموزشی حدود ۱۲۰ تا ۱۴۰ کلمه در دقیقه است؛ متن ارائه را با همین حساب بنویسید تا نه عجله کنید و نه از سقف زمان بگذرید. سؤال دشوار را با صداقت و روش پیداکردن پاسخ جواب دهید، نه با حدس.',
      '**کار تیمی و نقش روشن**: بیشتر خطاهای پروژه از نقش مبهم می‌آید، نه از کم‌کاری افراد. در هر کار تیمی مشخص کنید چه کسی انجام می‌دهد، چه کسی پاسخ‌گوست، با چه کسی مشورت می‌شود و به چه کسی اطلاع داده می‌شود (ماتریس RACI). جلسهٔ کوتاه با دستور کار و صورت‌جلسهٔ اقدام‌دار، تحویل مستند بین اعضا و بازخورد محترمانه و مشخص، سه عادت تیم حرفه‌ای است؛ اختلاف فنی را با عدد و سند حل کنید، نه با صدای بلندتر.',
      '**رزومه و مسیر شغلی**: رزومهٔ مهندس جوان باید عدد و سند داشته باشد: «مترهٔ بتن و قالب یک طبقه و تهیهٔ ریز‌مترهٔ قابل‌بازبینی» از «آشنایی با متره» قوی‌تر است و «ثبت روزانه و کنترل اسلامپ و نمونه‌برداری در ۲۰ روز بتن‌ریزی» از «حضور در کارگاه». مسیر شغلی را مرحله‌ای بچینید: کارآموزی هدفمند، مهارت نرم‌افزار و زبان تخصصی، سابقهٔ دفتر فنی یا اجرا، پروانهٔ اشتغال و ارتقای پایه، و تخصص و تحصیلات تکمیلی در صورت هدف؛ هر مرحله خروجی قابل‌نشان‌دادن داشته باشد، نه فقط گذر زمان.'
    ],
    conceptualExplanationEn: [
      '**Professional writing and correspondence**: professional text starts with the conclusion, not a long preamble — subject/request first, then facts with numbers/evidence, brief analysis, and next action with owner/deadline. One message per paragraph, units/sources for numbers, evidence for claims. Work email follows the same skeleton: precise title, short greeting, clear issue/request, named attachments, full signature; an email whose request cannot be found gets no reply.',
      '**Technical presenting**: a good presentation is a numeric story — problem, method, result, decision requested. One message per slide whose title states the conclusion, charts/documented photos instead of dense text, and time controlled by stopwatch rehearsal. A teaching speaking rate is about 120–140 words per minute; draft to that arithmetic so you neither rush nor overrun. Answer hard questions honestly with a method to find out, not guesses.',
      '**Teamwork and clear roles**: most project errors come from ambiguous roles, not lazy people. For each team task define who does, who is accountable, who is consulted, and who is informed (RACI matrix). Short meetings with agenda and action minutes, documented handovers, and respectful specific feedback are the professional team’s three habits; resolve technical disagreements with numbers/evidence, not volume.',
      '**Résumé and career path**: a young engineer’s résumé needs numbers and evidence — “took off one floor’s concrete/formwork with auditable quantity sheets” beats “familiar with takeoff”, and “daily logs, slump and sampling across 20 pour days” beats “attended site”. Stage the career path: purposeful internship, software/technical-English skills, technical-office or execution experience, practice license and grade promotion, then specialization/graduate study if targeted; each stage should produce showable output, not just elapsed time.'
    ],
    definitions: [
      {
        termFa: 'ماتریس RACI',
        termEn: 'RACI Matrix',
        defFa: 'تعیین انجام‌دهنده، پاسخ‌گو، مشاور و مطلع برای هر کار تیمی.',
        defEn: 'Assigning Responsible, Accountable, Consulted, and Informed roles per team task.'
      },
      {
        termFa: 'رزومهٔ عدددار',
        termEn: 'Quantified Résumé',
        defFa: 'رزومه‌ای که هر تجربه را با مقدار، خروجی و سند نشان می‌دهد، نه صفت کلی.',
        defEn: 'A résumé showing each experience with quantity, output, and evidence, not generic adjectives.'
      },
      {
        termFa: 'ارائهٔ نتیجه‌محور',
        termEn: 'Conclusion-Led Presentation',
        defFa: 'ارائه‌ای که عنوان هر اسلاید نتیجهٔ آن است و داستان مسئله، روش، نتیجه و تصمیم را می‌گوید.',
        defEn: 'A presentation whose slide titles state conclusions, telling problem, method, result, decision.'
      }
    ],
    formulas: [
      {
        nameFa: 'زمان ارائه از روی متن',
        nameEn: 'Presentation Time from Script',
        latex: 'T = \\frac{W}{r}',
        symbolsFa: '$W$: تعداد کلمهٔ متن و $r$: سرعت گفتار آموزشی ۱۲۰ تا ۱۴۰ کلمه در دقیقه.',
        symbolsEn: '$W$ script words, $r$ teaching speaking rate 120–140 wpm.'
      },
      {
        nameFa: 'چگالی سند رزومه (شاخص آموزشی)',
        nameEn: 'Résumé Evidence Density (Teaching Index)',
        latex: 'E = \\frac{n_{\\text{quantified}}}{n_{\\text{bullets}}}',
        symbolsFa: 'نسبت بندهای عدددار به کل بندهای تجربه؛ هرچه نزدیک‌تر به ۱، قوی‌تر.',
        symbolsEn: 'Quantified bullets over total experience bullets; closer to 1 is stronger.'
      }
    ],
    units: [
      {
        quantityFa: 'سرعت گفتار',
        quantityEn: 'Speaking Rate',
        siUnit: 'کلمه/دقیقه',
        noteFa: 'قاعدهٔ آموزشی ارائه؛ با تمرین شخصی خودتان را بسنجید.',
        noteEn: 'Teaching presentation rule; measure yourself by rehearsal.'
      },
      {
        quantityFa: 'زمان ارائه',
        quantityEn: 'Presentation Time',
        siUnit: 'دقیقه',
        noteFa: 'سقف جلسه یا دفاع را از قبل قطعی کنید.',
        noteEn: 'Fix the meeting/defense cap in advance.'
      }
    ],
    workedExample: {
      titleFa: 'آماده‌سازی ارائهٔ ۹ دقیقه‌ای و رزومهٔ عدددار',
      titleEn: 'Preparing a 9-Minute Presentation and a Quantified Résumé',
      givenFa: 'الف) برای دفاع ۹ دقیقه‌ای با سرعت گفتار آموزشی ۱۳۰ کلمه در دقیقه، متن ارائه حدود چند کلمه باید باشد؟ ب) رزومه‌ای ۱۰ بند تجربه دارد و ۷ بند آن عدد و خروجی مشخص دارد؛ چگالی سند آن چقدر است و هدف بعدی چیست؟',
      givenEn: '(a) For a 9-minute defense at a teaching speaking rate of 130 wpm, about how many script words? (b) A résumé has 10 experience bullets, 7 quantified with outputs; evidence density and next goal?',
      steps: [
        {
          fa: 'تعداد کلمهٔ متن ارائه:',
          en: 'Presentation script words:',
          latex: 'W = r \\times T = 130 \\times 9 = 1170\\;\\text{words}'
        },
        {
          fa: 'چگالی سند رزومه:',
          en: 'Résumé evidence density:',
          latex: 'E = \\frac{7}{10} = 0.70'
        },
        {
          fa: 'هدف بعدی: سه بند کلی باقی‌مانده را با مقدار و خروجی و سند بازنویسی کنید تا $E$ به ۱ نزدیک شود.',
          en: 'Next goal: rewrite the three generic bullets with quantity/output/evidence so $E$ approaches 1.',
          latex: 'E \\to 1'
        }
      ],
      answerFa: 'متن دفاع حدود ۱۱۷۰ کلمه و چگالی سند رزومه $0.70$ است؛ هر دو عدد ابزار برنامه‌ریزی‌اند و کیفیت واقعی با تمرین و سند سنجیده می‌شود.',
      answerEn: 'The defense script is about 1,170 words and résumé evidence density is $0.70$; both are planning tools, real quality is judged by rehearsal and evidence.'
    },
    diagramType: 'const_cpm_network',
    diagramCaptionFa: 'مسیر شغلی مرحله‌ای: کارآموزی، مهارت، سابقه، پروانه و تخصص با خروجی هر مرحله.',
    diagramCaptionEn: 'Staged career path: internship, skills, experience, license, specialization, each with output.',
    commonMistakesFa: [
      'گزارش و ایمیل بدون درخواست روشن، عدد و مسئول اقدام.',
      'اسلاید پرمتن و ارائه بدون تمرین زمان‌دار.',
      'کار تیمی با نقش مبهم و جلسهٔ بدون صورت‌جلسهٔ اقدام‌دار.',
      'رزومهٔ پر از صفت کلی و بدون مقدار، خروجی و سند.'
    ],
    commonMistakesEn: [
      'Reports/emails with no clear request, numbers, or action owner.',
      'Dense slides and presenting without timed rehearsal.',
      'Teamwork with ambiguous roles and meetings without action minutes.',
      'Résumés full of generic adjectives without quantity, output, or evidence.'
    ],
    practicalNotesFa: [
      'متن حرفه‌ای را از نتیجه و درخواست شروع کنید و هر عدد را با واحد و منبع بنویسید.',
      'ارائه را با کرنومتر و سؤال احتمالی تمرین کنید، نه فقط با خواندن اسلاید.',
      'هر تجربهٔ کارآموزی را همان هفته به یک بند عدددار رزومه تبدیل کنید.'
    ],
    practicalNotesEn: [
      'Start professional text with conclusion/request and give every number unit/source.',
      'Rehearse presentations timed with likely questions, not by reading slides.',
      'Turn each internship experience into a quantified résumé bullet the same week.'
    ],
    exercises: [
      {
        id: 'gen_pro_ex1',
        questionFa: 'متن ارائه‌ای ۱۵۶۰ کلمه دارد و سرعت گفتار ۱۳۰ کلمه در دقیقه است؛ زمان ارائه چقدر است؟',
        questionEn: 'A script has 1,560 words at 130 wpm; presentation time?',
        solutionFa: '$T=1560/130=12$ دقیقه.',
        solutionEn: '$T=12$ minutes.',
        solutionLatex: 'T=12\\;\\text{min}'
      },
      {
        id: 'gen_pro_ex2',
        questionFa: 'بند کلی «آشنایی با متره» را به بند عدددار رزومه تبدیل کنید.',
        questionEn: 'Turn the generic bullet “familiar with takeoff” into a quantified résumé bullet.',
        solutionFa: 'نمونه: «ریز‌مترهٔ بتن، قالب و میلگرد یک طبقهٔ ۴۰۰ مترمربعی با کسر بازشوها و بازبینی سرپرست دفتر فنی». مقدار، خروجی و سند دارد.',
        solutionEn: 'Example: “Quantity takeoff of concrete, formwork, and rebar for one 400 m² floor, openings deducted, reviewed by the technical-office supervisor” — quantity, output, evidence.'
      },
      {
        id: 'gen_pro_ex3',
        questionFa: 'برای تهیهٔ صورت‌وضعیت ماهانه، نقش‌های RACI را مثال بزنید.',
        questionEn: 'Give RACI roles for preparing a monthly payment statement.',
        solutionFa: 'انجام‌دهنده: کارشناس دفتر فنی؛ پاسخ‌گو: مدیر پروژه/سرپرست دفتر فنی؛ مشاور: دستگاه نظارت برای مقادیر اجراشده؛ مطلع: امور مالی و کارفرما.',
        solutionEn: 'Responsible: technical-office engineer; Accountable: project/technical-office manager; Consulted: supervision on executed quantities; Informed: finance and employer.'
      },
      {
        id: 'gen_pro_ex4',
        questionFa: 'عنوان اسلاید «آزمایش‌های بتن» را نتیجه‌محور بازنویسی کنید.',
        questionEn: 'Rewrite the slide title “Concrete tests” to be conclusion-led.',
        solutionFa: 'نمونه: «میانگین مقاومت ۲۸ روزه ۳۰ مگاپاسکال و بالاتر از حد مشخصات است». عنوان، نتیجه و عدد را می‌گوید.',
        solutionEn: 'Example: “Mean 28-day strength is 30 MPa, above the spec limit” — title states result and number.'
      }
    ],
    summaryFa: 'نوشتن نتیجه‌محور، ارائهٔ زمان‌دار، نقش روشن تیمی و رزومهٔ عدددار، مهارت‌های حرفه‌ای قابل‌تمرین و قابل‌سنجش‌اند.',
    summaryEn: 'Conclusion-led writing, timed presenting, clear team roles, and a quantified résumé are trainable, measurable professional skills.',
    references: [
      'NSPE Code of Ethics for Engineers (رفتار حرفه‌ای و ارتباطات).',
      'آیین‌نامهٔ اخلاق حرفه‌ای مهندسان (ایران).',
      'PMBOK Guide, Project Management Institute (ارتباطات و ذی‌نفعان پروژه).'
    ],
    academicExt: {
      lastReviewedDate: '2026-12-27',
      reviewStatus: 'published',
      version: '1.0-internship-general',
      standardDisclaimerFa: 'محتوای آموزشی با اعداد فرضی و بازحساب مستقل با پایتون؛ برای اجرا، قرارداد و ایمنی واقعی به ویرایش جاری مبحث ۱۲، نشریه ۵۵، اسناد پیمان و آیین‌نامه دانشگاه/نظام مهندسی مراجعه شود.',
      standardDisclaimerEn: 'Teaching content with hypothetical numbers independently recomputed in Python; for real execution, contracts and safety use the current Code Chapter 12, Publication 55, contract documents, and university/engineering-organization regulations.',
      tieredExercises: [
        {
          id: 'gen_pro_t1',
          category: 'conceptual',
          categoryFa: 'تمرین مفهومی',
          categoryEn: 'Conceptual',
          questionFa: 'چرا متن حرفه‌ای از نتیجه و درخواست شروع می‌شود؟',
          questionEn: 'Why does professional text start with conclusion and request?',
          solutionFa: 'چون خوانندهٔ پرمشغله اول باید بداند چه تصمیمی از او خواسته شده؛ جزئیات و سند بعد از آن معنا پیدا می‌کند و پاسخ سریع‌تر و دقیق‌تر می‌شود.',
          solutionEn: 'Busy readers must first know what decision is asked of them; details/evidence then make sense and replies get faster and sharper.'
        },
        {
          id: 'gen_pro_t2',
          category: 'numerical',
          categoryFa: 'تمرین عددی',
          categoryEn: 'Numerical',
          questionFa: 'رزومه‌ای ۱۲ بند دارد و ۹ بند عدددار است؛ چگالی سند چقدر است؟',
          questionEn: 'A résumé has 12 bullets, 9 quantified; evidence density?',
          solutionFa: '$E=9/12=0.75$.',
          solutionEn: '$E=0.75$.',
          solutionLatex: 'E=0.75'
        },
        {
          id: 'gen_pro_t3',
          category: 'combined',
          categoryFa: 'تمرین ترکیبی',
          categoryEn: 'Combined',
          questionFa: 'در جلسهٔ تیمی هرکس فکر می‌کند دیگری صورت‌جلسه را می‌فرستد و کار عقب می‌افتد. اصلاح حرفه‌ای چیست؟',
          questionEn: 'In a team meeting everyone thinks someone else sends the minutes and work slips. Professional fix?',
          solutionFa: 'نقش‌ها را با RACI روشن کنید: یک انجام‌دهنده و یک پاسخ‌گو برای صورت‌جلسه، مهلت ارسال و فهرست اقدام با مسئول و تاریخ در همان جلسه قطعی شود.',
          solutionEn: 'Clarify roles with RACI: one responsible and one accountable for minutes, a send deadline, and an action list with owners/dates fixed in the meeting.'
        },
        {
          id: 'gen_pro_t4',
          category: 'quiz',
          categoryFa: 'کوئیز پایان درس',
          categoryEn: 'End-of-lesson quiz',
          questionFa: 'کدام بند رزومه قوی‌تر است؟',
          questionEn: 'Which résumé bullet is stronger?',
          solutionFa: 'بند عدددار مقدار، خروجی و سند دارد و قابل‌راستی‌آزمایی است.',
          solutionEn: 'The quantified bullet has quantity, output, and verifiable evidence.',
          optionsFa: [
            'ثبت روزانه و کنترل اسلامپ در ۲۰ روز بتن‌ریزی با برگهٔ آزمایش مستند',
            'علاقه‌مند به مهندسی عمران',
            'توانایی کار تیمی',
            'آشنایی با کارگاه'
          ],
          optionsEn: [
            'Daily logs and slump control across 20 pour days with documented test sheets',
            'Interested in civil engineering',
            'Teamwork ability',
            'Familiar with site work'
          ],
          correctIndex: 0
        }
      ],
      flashcards: [
        {
          id: 'gen_pro_fc1',
          category: 'conceptual',
          frontFa: 'اسکلت متن حرفه‌ای؟',
          frontEn: 'Professional text skeleton?',
          backFa: 'نتیجه و درخواست، واقعیت عدددار و سند، تحلیل کوتاه، اقدام با مسئول و مهلت.',
          backEn: 'Conclusion/request, numeric facts/evidence, brief analysis, action with owner/deadline.'
        },
        {
          id: 'gen_pro_fc2',
          category: 'formula',
          frontFa: 'زمان ارائه از روی متن؟',
          frontEn: 'Presentation time from script?',
          backFa: '$T=W/r$ با سرعت آموزشی ۱۲۰ تا ۱۴۰ کلمه در دقیقه.',
          backEn: '$T=W/r$ at a teaching 120–140 wpm.'
        },
        {
          id: 'gen_pro_fc3',
          category: 'definition',
          frontFa: 'RACI چیست؟',
          frontEn: 'What is RACI?',
          backFa: 'انجام‌دهنده، پاسخ‌گو، مشاور و مطلع هر کار تیمی.',
          backEn: 'Responsible, Accountable, Consulted, Informed per team task.'
        },
        {
          id: 'gen_pro_fc4',
          category: 'conceptual',
          frontFa: 'رزومهٔ قوی چه دارد؟',
          frontEn: 'What makes a résumé strong?',
          backFa: 'مقدار، خروجی و سند در هر بند، نه صفت کلی.',
          backEn: 'Quantity, output, and evidence in every bullet, not generic adjectives.'
        }
      ],
      crossFacultyLinks: [
        {
          facultyId: 'fac10',
          lessonId: 'f10_internship',
          labelFa: 'کارآموزی و کارگاه',
          labelEn: 'Internship & Site Training',
          relationFa: 'تجربهٔ کارآموزی مادهٔ خام رزومه و مسیر شغلی است.',
          relationEn: 'Internship experience is résumé/career raw material.',
          direction: 'application'
        },
        {
          facultyId: 'fac13',
          lessonId: 'eng_esp_transport_cem',
          labelFa: 'مسیر آمادگی ارشد عمران (کد ۱۲۶۴)',
          labelEn: 'Civil M.Sc. Prep Track (Code 1264)',
          relationFa: 'ارائه و نگارش علمی در مسیر تحصیلات تکمیلی.',
          relationEn: 'Scientific presenting/writing on the graduate path.',
          direction: 'application'
        }
      ]
    }
  },
  f10_general_technical_english: {
    subtopicId: 'f10_general_technical_english',
    facultyId: 'fac14',
    code: 'GN-105',
    titleFa: 'دروس عمومی و حرفه‌ای ۵: زبان تخصصی عمران و مطالعهٔ منابع انگلیسی',
    titleEn: 'General & Professional 5: Civil Engineering Technical English & Reading English Sources',
    prerequisitesFa: ['زبان انگلیسی عمومی در حد خواندن متن ساده', 'دروس عمومی و حرفه‌ای ۴: مهارت‌های حرفه‌ای (GN-104)'],
    prerequisitesEn: ['General English at simple-text reading level', 'General & Professional 4: professional skills (GN-104)'],
    learningObjectivesFa: [
      'خواندن متن تخصصی عمران با راهبرد اسکن، واژهٔ کلیدی و حدس از بافت، نه ترجمهٔ کلمه‌به‌کلمه.',
      'تشخیص زبان مشخصات فنی: shall و should و must و ساختار مجهول و عدد و واحد.',
      'ساختن برنامهٔ مطالعهٔ منبع انگلیسی و دفتر واژهٔ تخصصی قابل‌مرور.'
    ],
    learningObjectivesEn: [
      'Read civil technical texts by scanning, keywords, and context guessing, not word-by-word translation.',
      'Recognize specification language: shall/should/must, passive voice, numbers, and units.',
      'Build an English-source study plan and a reviewable technical glossary.'
    ],
    introductionFa: 'آیین‌نامه، مقاله و نرم‌افزار روز دنیا اول به انگلیسی منتشر می‌شود؛ مهندسی که منبع انگلیسی می‌خواند، چند سال جلوتر از ترجمه حرکت می‌کند. این درس زبان تخصصی عمران را به راهبرد خواندن، واژه‌سازی و برنامهٔ مطالعه تبدیل می‌کند و مسیر کامل آن در دانشکدهٔ زبان (fac13) ادامه دارد.',
    introductionEn: 'Codes, papers, and software publish first in English; engineers who read English sources move years ahead of translation. This lesson turns civil technical English into reading strategy, vocabulary building, and a study plan, with the full path continuing in the language faculty (fac13).',
    conceptualExplanationFa: [
      '**راهبرد خواندن متن تخصصی**: متن را کلمه‌به‌کلمه ترجمه نکنید؛ اول عنوان، چکیده، شکل‌ها و نتیجه‌گیری را اسکن کنید تا اسکلت متن معلوم شود، بعد پاراگراف‌ها را برای عدد، واحد، تعریف و نتیجه بخوانید و فقط واژه‌ای را در فرهنگ ببینید که معنای جمله به آن گره خورده است. پیشوند و پسوند واژه‌سازی می‌سازد: re- یعنی دوباره (reinforcement)، sub- یعنی زیر (subgrade)، -tion اسم‌سازی (compaction) و -able یعنی قابل (workable). هر متن را با سه خروجی ببندید: خلاصهٔ سه‌خطی، پنج واژهٔ تازه با مثال و یک عدد یا قاعدهٔ قابل‌استفاده.',
      '**زبان مشخصات فنی**: در مشخصات و آیین‌نامه، shall و must الزام‌اند، should توصیه و may اجازه؛ اشتباه‌گرفتن آن‌ها در اجرا و قرارداد هزینه دارد. ساختار مجهول فراوان است (The concrete shall be cured for seven days) و فاعل آن مجری کار است، نه بتن. عدد و واحد را جدا و دقیق بخوانید: 30 MPa، 150 mm و 95% compaction هرکدام تعهد فنی‌اند و در گزارش فارسی باید با همان واحد و دقت برگردند. نام آزمایش و استاندارد را به‌صورت اصلی نگه دارید (slump test, ASTM C143) تا قابل‌جست‌وجو بماند.',
      '**دفتر واژهٔ تخصصی**: واژه را تنها حفظ نکنید؛ با هم‌آیی و جملهٔ مثال یاد بگیرید: place concrete (بتن‌ریختن)، cure concrete (عمل‌آوری)، deduct openings (کسر بازشوها)، submit a statement (ارائهٔ صورت‌وضعیت). دفتر واژه را موضوعی بچینید (بتن، خاک، متره، قرارداد) و با مرور فاصله‌دار برگردید؛ واژه‌ای که در جملهٔ خودتان به کار نرود، در متن بعدی هم شناخته نمی‌شود. دانشکدهٔ زبان این سایت (fac13) مسیر CEFR و انگلیسی تخصصی و آمادگی ارشد را کامل ادامه می‌دهد.',
      '**برنامهٔ مطالعهٔ منبع**: منبع انگلیسی را با برنامهٔ هفتگی ثابت بخوانید، نه با انگیزهٔ مقطعی: جلسه‌های کوتاه روزانه، صفحهٔ مشخص در هفته و خروجی مکتوب هر جلسه. سرعت خواندن تخصصی با تمرین بالا می‌رود و عدد برنامه باید واقع‌بینانه و قابل‌اندازه‌گیری باشد؛ اگر هفته‌ای ۲۵ صفحه می‌خوانید، مرجع ۳۰۰ صفحه‌ای در ۱۲ هفته تمام می‌شود و همین حساب ساده، کتاب قطور را به مسیر روزانه تبدیل می‌کند.'
    ],
    conceptualExplanationEn: [
      '**Technical reading strategy**: do not translate word by word; scan title, abstract, figures, and conclusions for the skeleton, then read paragraphs for numbers, units, definitions, and results, looking up only words the sentence meaning hangs on. Affixes build vocabulary: re- again (reinforcement), sub- under (subgrade), -tion noun-making (compaction), -able capable (workable). Close every text with three outputs: a three-line summary, five new words with examples, and one usable number/rule.',
      '**Specification language**: in specs/codes shall and must are requirements, should is recommendation, may is permission; confusing them costs money in execution and contracts. Passive voice is frequent (The concrete shall be cured for seven days) and its actor is the builder, not the concrete. Read numbers/units separately and exactly — 30 MPa, 150 mm, 95% compaction are technical commitments returning to Persian reports with the same unit/precision. Keep test/standard names in original form (slump test, ASTM C143) so they stay searchable.',
      '**Technical glossary**: never memorize words alone; learn collocations and example sentences — place concrete, cure concrete, deduct openings, submit a statement. Organize the glossary by topic (concrete, soil, takeoff, contracts) and revisit with spaced review; a word never used in your own sentence will not be recognized in the next text. This site’s language faculty (fac13) continues the full CEFR, technical-English, and M.Sc. path.',
      '**Source study plan**: read English sources on a fixed weekly plan, not bursts of motivation: short daily sessions, a set pages-per-week target, and written output per session. Technical reading speed grows with practice and plan numbers must be realistic/measurable; at 25 pages a week a 300-page reference finishes in 12 weeks, and that simple arithmetic turns a thick book into a daily path.'
    ],
    definitions: [
      {
        termFa: 'زبان تخصصی (ESP)',
        termEn: 'English for Specific Purposes',
        defFa: 'انگلیسیِ حوزهٔ کاری مشخص، اینجا عمران: واژه، ساختار و متن‌های همان حرفه.',
        defEn: 'English of a specific field, here civil engineering: its vocabulary, structures, and texts.'
      },
      {
        termFa: 'هم‌آیی واژگانی',
        termEn: 'Collocation',
        defFa: 'ترکیب طبیعی واژه‌ها در حرفه، مانند place concrete و deduct openings.',
        defEn: 'Natural word partnerships in the profession, e.g. place concrete, deduct openings.'
      },
      {
        termFa: 'shall در مشخصات',
        termEn: 'Shall in Specifications',
        defFa: 'فعل الزام در مشخصات و آیین‌نامه؛ در برابر should (توصیه) و may (اجازه).',
        defEn: 'Requirement verb in specs/codes, vs. should (recommendation) and may (permission).'
      },
      {
        termFa: 'مرور فاصله‌دار',
        termEn: 'Spaced Review',
        defFa: 'بازگشت برنامه‌ریزی‌شده به واژه و مطلب در فاصله‌های رو به افزایش برای ماندگاری.',
        defEn: 'Planned revisiting of words/material at growing intervals for retention.'
      }
    ],
    formulas: [
      {
        nameFa: 'صفحهٔ مطالعهٔ هفتگی',
        nameEn: 'Weekly Reading Pages',
        latex: 'P_{\\text{week}} = H_{\\text{week}} \\times r_{\\text{page}}',
        symbolsFa: '$H$: ساعت مطالعهٔ هفتگی و $r$: سرعت خواندن تخصصی برحسب صفحه در ساعت.',
        symbolsEn: '$H$ weekly study hours, $r$ technical reading speed in pages/hour.'
      },
      {
        nameFa: 'هفته‌های اتمام مرجع',
        nameEn: 'Weeks to Finish a Reference',
        latex: 'N_{\\text{week}} = \\frac{P_{\\text{total}}}{P_{\\text{week}}}',
        symbolsFa: 'با خروجی مکتوب هر جلسه، نه فقط ورق‌زدن.',
        symbolsEn: 'With written output per session, not mere page-turning.'
      },
      {
        nameFa: 'واژهٔ انباشته',
        nameEn: 'Accumulated Vocabulary',
        latex: 'W = w_{\\text{day}} \\times d_{\\text{week}} \\times N_{\\text{week}}',
        symbolsFa: 'واژه با هم‌آیی و مثال شمرده می‌شود، نه فهرست خشک.',
        symbolsEn: 'Words counted with collocation/example, not dry lists.'
      }
    ],
    units: [
      {
        quantityFa: 'سرعت خواندن',
        quantityEn: 'Reading Speed',
        siUnit: 'صفحه/ساعت',
        noteFa: 'با سطح متن و زبان تغییر می‌کند؛ سرعت خودتان را اندازه بگیرید.',
        noteEn: 'Varies with text/language level; measure your own.'
      },
      {
        quantityFa: 'واژهٔ تازه',
        quantityEn: 'New Vocabulary',
        siUnit: 'واژه/روز',
        noteFa: 'کم و پیوسته با مثال، از زیاد و مقطعی ماندگارتر است.',
        noteEn: 'Few and steady with examples beats many in bursts.'
      }
    ],
    workedExample: {
      titleFa: 'برنامهٔ ۱۲ هفته‌ای خواندن مرجع انگلیسی بتن',
      titleEn: 'A 12-Week Plan to Read an English Concrete Reference',
      givenFa: 'دانشجویی هفته‌ای ۵ جلسهٔ ۳۰ دقیقه‌ای می‌خواند و سرعت خواندن تخصصی او ۱۰ صفحه در ساعت است. مرجع او ۳۰۰ صفحه دارد و در هر جلسه ۱۵ واژه با هم‌آیی و مثال ثبت می‌کند. صفحهٔ هفتگی، هفته‌های اتمام و واژهٔ انباشته چقدر است؟',
      givenEn: 'A student reads five 30-minute sessions weekly at 10 technical pages/hour. The reference has 300 pages and each session logs 15 words with collocation/example. Weekly pages, weeks to finish, accumulated vocabulary?',
      steps: [
        {
          fa: 'ساعت و صفحهٔ مطالعهٔ هفتگی:',
          en: 'Weekly study hours and pages:',
          latex: 'H=5\\times0.5=2.5\\;\\text{h/week},\\quad P_{\\text{week}}=2.5\\times10=25\\;\\text{pages/week}'
        },
        {
          fa: 'هفته‌های اتمام مرجع ۳۰۰ صفحه‌ای:',
          en: 'Weeks to finish 300 pages:',
          latex: 'N=\\frac{300}{25}=12\\;\\text{weeks}'
        },
        {
          fa: 'واژهٔ انباشته در ۱۲ هفته:',
          en: 'Accumulated vocabulary in 12 weeks:',
          latex: 'W=15\\times5\\times12=900\\;\\text{words}'
        }
      ],
      answerFa: 'با هفته‌ای ۲٫۵ ساعت مطالعه، مرجع ۳۰۰ صفحه‌ای در ۱۲ هفته تمام و ۹۰۰ واژهٔ تخصصی با مثال ثبت می‌شود؛ شرط آن خروجی مکتوب هر جلسه و مرور فاصله‌دار است.',
      answerEn: 'At 2.5 study hours weekly, the 300-page reference finishes in 12 weeks with 900 example-logged technical words; written session output and spaced review are the conditions.'
    },
    diagramType: 'math_j_algorithm_tools',
    diagramCaptionFa: 'ابزار مطالعهٔ منبع انگلیسی: اسکن، واژهٔ موضوعی و خروجی مکتوب هر جلسه.',
    diagramCaptionEn: 'English-source study tools: scanning, topical vocabulary, and written output per session.',
    commonMistakesFa: [
      'ترجمهٔ کلمه‌به‌کلمه و گم‌کردن اسکلت و نتیجهٔ متن.',
      'یکی‌گرفتن shall و should و may در مشخصات فنی.',
      'حفظ واژهٔ تنها بدون هم‌آیی، مثال و مرور فاصله‌دار.',
      'برنامهٔ مطالعهٔ مقطعی و بدون خروجی مکتوب هر جلسه.'
    ],
    commonMistakesEn: [
      'Word-by-word translation losing the text skeleton and results.',
      'Confusing shall, should, and may in specifications.',
      'Memorizing lone words without collocation, example, or spaced review.',
      'Burst study plans with no written session output.'
    ],
    practicalNotesFa: [
      'هر متن را با خلاصهٔ سه‌خطی، پنج واژهٔ مثالی و یک عدد/قاعده ببندید.',
      'عدد و واحد و نام استاندارد را در گزارش فارسی با همان دقت و صورت اصلی نگه دارید.',
      'مسیر کامل زبان را در دانشکدهٔ زبان (fac13) و آمادگی ارشد ادامه دهید.'
    ],
    practicalNotesEn: [
      'Close every text with a three-line summary, five example words, and one number/rule.',
      'Keep numbers, units, and standard names exact and original in Persian reports.',
      'Continue the full language path in the language faculty (fac13) and M.Sc. prep.'
    ],
    exercises: [
      {
        id: 'gen_eng_ex1',
        questionFa: 'جملهٔ «The contractor shall cure the concrete for seven days» الزام است یا توصیه؟ چرا؟',
        questionEn: 'Is “The contractor shall cure the concrete for seven days” a requirement or recommendation? Why?',
        solutionFa: 'الزام است؛ shall در مشخصات فعل تعهد قراردادی است و عمل‌آوری هفت‌روزه وظیفهٔ پیمانکار است.',
        solutionEn: 'A requirement; shall is the contractual obligation verb in specs and seven-day curing is the contractor’s duty.'
      },
      {
        id: 'gen_eng_ex2',
        questionFa: 'با مطالعهٔ هفته‌ای ۴ ساعت و سرعت ۸ صفحه در ساعت، مرجع ۲۵۶ صفحه‌ای در چند هفته تمام می‌شود؟',
        questionEn: 'At 4 study hours/week and 8 pages/hour, how many weeks for a 256-page reference?',
        solutionFa: 'صفحهٔ هفتگی $32$ و $N=256/32=8$ هفته.',
        solutionEn: '32 pages/week; $N=8$ weeks.',
        solutionLatex: 'N=8\\;\\text{weeks}'
      },
      {
        id: 'gen_eng_ex3',
        questionFa: 'برای هر واژه یک هم‌آیی حرفه‌ای بنویسید: concrete، openings، statement.',
        questionEn: 'Give a professional collocation for each: concrete, openings, statement.',
        solutionFa: 'نمونه: place/cure concrete، deduct openings، submit/approve a statement.',
        solutionEn: 'Example: place/cure concrete, deduct openings, submit/approve a statement.'
      },
      {
        id: 'gen_eng_ex4',
        questionFa: 'پیشوند و پسوند این واژه‌ها را جدا کنید: reinforcement، subgrade، workable.',
        questionEn: 'Split affixes: reinforcement, subgrade, workable.',
        solutionFa: 're- + force + -ment (دوباره نیرو دادن/مسلح‌کردن)، sub- + grade (زیر تراز/بستر)، work + -able (قابل‌کار/کارپذیر).',
        solutionEn: 're- + force + -ment, sub- + grade, work + -able.'
      }
    ],
    summaryFa: 'اسکن و خروجی مکتوب، زبان الزام مشخصات، واژه با هم‌آیی و برنامهٔ هفتگی ثابت، خواندن منبع انگلیسی را به عادت حرفه‌ای تبدیل می‌کند.',
    summaryEn: 'Scanning with written output, specification obligation language, collocation vocabulary, and a fixed weekly plan turn English-source reading into a professional habit.',
    references: [
      'ASTM C143/C31/C39 (متن استاندارد آزمایش بتن؛ نمونهٔ زبان مشخصات).',
      'NSPE Code of Ethics for Engineers (متن حرفه‌ای انگلیسی).',
      'دانشکدهٔ زبان دانشگاه عمران (fac13): مسیر CEFR، انگلیسی تخصصی و آمادگی ارشد کد ۱۲۶۴.'
    ],
    academicExt: {
      lastReviewedDate: '2026-12-27',
      reviewStatus: 'published',
      version: '1.0-internship-general',
      standardDisclaimerFa: 'محتوای آموزشی با اعداد فرضی و بازحساب مستقل با پایتون؛ برای اجرا، قرارداد و ایمنی واقعی به ویرایش جاری مبحث ۱۲، نشریه ۵۵، اسناد پیمان و آیین‌نامه دانشگاه/نظام مهندسی مراجعه شود.',
      standardDisclaimerEn: 'Teaching content with hypothetical numbers independently recomputed in Python; for real execution, contracts and safety use the current Code Chapter 12, Publication 55, contract documents, and university/engineering-organization regulations.',
      tieredExercises: [
        {
          id: 'gen_eng_t1',
          category: 'conceptual',
          categoryFa: 'تمرین مفهومی',
          categoryEn: 'Conceptual',
          questionFa: 'چرا ترجمهٔ کلمه‌به‌کلمه راهبرد خواندن تخصصی نیست؟',
          questionEn: 'Why is word-by-word translation not a technical reading strategy?',
          solutionFa: 'چون اسکلت، عدد و نتیجهٔ متن در میان واژه‌ها گم می‌شود و سرعت خواندن آن‌قدر کم می‌شود که منبع قطور هرگز تمام نمی‌شود؛ اسکن و خروجی مکتوب هدف حرفه‌ای را می‌گیرد.',
          solutionEn: 'Skeleton, numbers, and results drown in words and speed collapses so thick sources never finish; scanning with written output captures the professional goal.'
        },
        {
          id: 'gen_eng_t2',
          category: 'numerical',
          categoryFa: 'تمرین عددی',
          categoryEn: 'Numerical',
          questionFa: 'با ۱۰ واژه در روز، ۶ روز در هفته و ۱۰ هفته، چند واژه ثبت می‌شود؟',
          questionEn: 'At 10 words/day, 6 days/week, 10 weeks, how many words logged?',
          solutionFa: '$W=10\\times6\\times10=600$ واژه با مثال.',
          solutionEn: '$W=600$ words with examples.',
          solutionLatex: 'W=600'
        },
        {
          id: 'gen_eng_t3',
          category: 'combined',
          categoryFa: 'تمرین ترکیبی',
          categoryEn: 'Combined',
          questionFa: 'در مشخصات نوشته شده «The slump should not exceed 100 mm» و پیمانکار اسلامپ ۱۱۰ می‌آورد. خواندن دقیق جمله چه سؤالی می‌سازد؟',
          questionEn: 'Specs say “The slump should not exceed 100 mm” and the contractor brings 110 mm slump. What question does precise reading raise?',
          solutionFa: 'should توصیه است نه الزام shall؛ باید حد قبول الزامی و مرجع آن در مشخصات و طرح اختلاط پیدا شود و تصمیم قبول/رد بر همان مبنا و مستند گرفته شود، نه بر یک فعل تنها.',
          solutionEn: 'Should is recommendation, not shall-requirement; find the binding acceptance limit/reference in specs/mix design and decide accept/reject documented on that basis, not one verb alone.'
        },
        {
          id: 'gen_eng_t4',
          category: 'quiz',
          categoryFa: 'کوئیز پایان درس',
          categoryEn: 'End-of-lesson quiz',
          questionFa: 'در مشخصات فنی، کدام فعل الزام قراردادی است؟',
          questionEn: 'In specifications, which verb is the contractual requirement?',
          solutionFa: 'shall (و must) الزام، should توصیه و may اجازه است.',
          solutionEn: 'Shall (and must) require, should recommends, may permits.',
          optionsFa: ['may', 'should', 'shall', 'can'],
          optionsEn: ['may', 'should', 'shall', 'can'],
          correctIndex: 2
        }
      ],
      flashcards: [
        {
          id: 'gen_eng_fc1',
          category: 'definition',
          frontFa: 'shall / should / may؟',
          frontEn: 'Shall / should / may?',
          backFa: 'الزام / توصیه / اجازه در مشخصات فنی.',
          backEn: 'Requirement / recommendation / permission in specifications.'
        },
        {
          id: 'gen_eng_fc2',
          category: 'conceptual',
          frontFa: 'سه خروجی هر متن تخصصی؟',
          frontEn: 'Three outputs per technical text?',
          backFa: 'خلاصهٔ سه‌خطی، پنج واژهٔ مثالی، یک عدد یا قاعدهٔ قابل‌استفاده.',
          backEn: 'Three-line summary, five example words, one usable number/rule.'
        },
        {
          id: 'gen_eng_fc3',
          category: 'formula',
          frontFa: 'هفته‌های اتمام مرجع؟',
          frontEn: 'Weeks to finish a reference?',
          backFa: '$N=P_{\\text{total}}/P_{\\text{week}}$ با مطالعهٔ هفتگی ثابت.',
          backEn: '$N=P_{\\text{total}}/P_{\\text{week}}$ on a fixed weekly plan.'
        },
        {
          id: 'gen_eng_fc4',
          category: 'conceptual',
          frontFa: 'واژه را چطور یاد بگیریم؟',
          frontEn: 'How to learn vocabulary?',
          backFa: 'با هم‌آیی و جملهٔ مثال و مرور فاصله‌دار، نه فهرست خشک تنها.',
          backEn: 'With collocation, example sentence, and spaced review, not dry lists alone.'
        }
      ],
      crossFacultyLinks: [
        {
          facultyId: 'fac13',
          lessonId: 'eng_esp_transport_cem',
          labelFa: 'مسیر آمادگی ارشد عمران (کد ۱۲۶۴)',
          labelEn: 'Civil M.Sc. Prep Track (Code 1264)',
          relationFa: 'زبان عمومی و تخصصی ارشد و مسیر کامل دانشکدهٔ زبان.',
          relationEn: 'M.Sc. general/technical English and the full language-faculty path.',
          direction: 'application'
        },
        {
          facultyId: 'fac10',
          lessonId: 'f10_qc',
          labelFa: 'کیفیت، ITP و کنترل آماری بتن',
          labelEn: 'Quality, ITP & Statistical Concrete QC',
          relationFa: 'خواندن استاندارد و مشخصات کیفیت به زبان اصلی.',
          relationEn: 'Reading quality standards/specs in the original language.',
          direction: 'application'
        }
      ]
    }
  }
};
