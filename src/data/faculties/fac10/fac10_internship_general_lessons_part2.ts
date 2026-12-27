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
export const FAC10_INTERNSHIP_GENERAL_LESSONS_PART2: Record<string, StandardUniversityLesson> = {
  f10_internship_report_ethics: {
    subtopicId: 'f10_internship_report_ethics',
    facultyId: 'fac10',
    code: 'CM-098',
    titleFa: 'کارآموزی ۵: گزارش‌نویسی فنی و دفاع، اخلاق ناظر و مجری و مکاتبات اداری کارگاه',
    titleEn: 'Internship 5: Technical Report & Defense, Supervisor/Executor Ethics & Site Correspondence',
    prerequisitesFa: ['کارآموزی ۲ تا ۴: گزارش روزانه، متره و آزمایش‌های کارگاهی (CM-095 تا CM-097)'],
    prerequisitesEn: ['Internship 2–4: daily reports, takeoff, and site tests (CM-095 to CM-097)'],
    learningObjectivesFa: [
      'ساختن گزارش کارآموزی با فصل‌بندی استاندارد، محاسبهٔ مستقل و پیوست مستند و دفاع شفاهی آن.',
      'تفکیک نقش و مسئولیت مهندس ناظر و مجری و تعارض منافع امضای کار خود.',
      'نوشتن مکاتبهٔ اداری کارگاه با موضوع، مرجع، پیوست و درخواست روشن و ثبت ابلاغ.'
    ],
    learningObjectivesEn: [
      'Build an internship report with standard chapters, an independent calculation, documented appendices, and an oral defense.',
      'Distinguish supervising vs. executing engineer roles and the conflict in signing one’s own work.',
      'Write site correspondence with subject, reference, attachments, a clear request, and recorded delivery.'
    ],
    introductionFa: 'گزارش کارآموزی جایی است که مشاهده به سند مهندسی تبدیل می‌شود و دفاع آن تمرین ارائهٔ حرفه‌ای است. همین درس، اخلاق نقش‌های ناظر و مجری و مکاتبهٔ اداری را هم می‌سازد؛ سه مهارتی که بعد از فارغ‌التحصیلی هر روز به کار می‌آیند.',
    introductionEn: 'The internship report turns observation into an engineering document, and its defense rehearses professional presentation. This lesson also builds supervisor/executor ethics and site correspondence — three skills used daily after graduation.',
    conceptualExplanationFa: [
      '**ساختار گزارش فنی**: گزارش خوب فصل‌بندی روشن دارد: چکیده و هدف، معرفی پروژه و سازمان و نقش کارآموز، شرح فعالیت‌ها به ترتیب اجرا با ارجاع به نقشه و گزارش روزانه، یک یا چند کنترل و محاسبهٔ کامل با دست خودتان (متره، آزمایش، کنترل تراز)، آموخته‌ها و نقد فاصلهٔ تئوری و اجرا، نتیجه‌گیری و پیشنهاد، و پیوست عکس مقیاس‌دار، نقشه و برگهٔ آزمایش. هر ادعا باید سند داشته باشد و هر عدد منبع؛ گزارشی که فقط شرح تماشاست، حتی با عکس‌های زیبا، گزارش مهندسی نیست. قالب، حجم و مهلت دقیق را آیین‌نامهٔ دانشگاه تعیین می‌کند.',
      '**ارائه و دفاع**: دفاع یعنی در چند دقیقه نشان دهید چه دیدید، چه محاسبه کردید و چه یاد گرفتید؛ اسلاید کم و خوانا، هر اسلاید یک پیام، عدد و عکس مستند به‌جای متن طولانی. برای سؤال‌های محتمل آماده باشید: چرا این روش اجرا؟ حد قبول این آزمایش از کجا آمد؟ اگر نتیجه رد می‌شد چه می‌کردید؟ پاسخ «نمی‌دانم، ولی این‌طور پیدایش می‌کنم» از حدس مطمئن‌نما حرفه‌ای‌تر است.',
      '**اخلاق ناظر و مجری**: مجری مسئول اجرای درست طبق نقشه و مشخصات است و ناظر مسئول کنترل و گزارش انطباق اجرا با اسناد و مقررات؛ یکی‌شدن این دو نقش در یک شخص برای یک کار، تعارض منافع آشکار است، چون انسان کار خودش را بی‌طرفانه رد نمی‌کند. امضای صورت‌جلسهٔ انجام‌نشده، تأیید مصالح نامرغوب و سکوت در برابر اجرای ناایمن، تخلف حرفه‌ای است و در چارچوب قانون نظام مهندسی و آیین‌نامهٔ اخلاق حرفه‌ای پیگیری می‌شود. کارآموز در این میان ناظر یادگیرنده است: مشاهده، ثبت و گزارش به سرپرست، نه امضا و دستور.',
      '**مکاتبات اداری کارگاه**: نامهٔ کارگاهی کوتاه و قابل‌پیگیری است: سربرگ و شماره و تاریخ، گیرنده و موضوع دقیق، مرجع (نقشه، صورت‌جلسه یا نامهٔ قبلی با شماره)، شرح مسئله با عدد و محل، درخواست روشن و مهلت پاسخ، و پیوست‌های نام‌برده. ابلاغ و رسید آن ثبت می‌شود، چون در اختلاف قراردادی، «گفته بودم» سند نیست و نامهٔ ثبت‌شده هست. لحن محترمانه و بدون اتهام شخصی، حتی در اختلاف، اعتبار حرفه‌ای شما را حفظ می‌کند.'
    ],
    conceptualExplanationEn: [
      '**Technical report structure**: a good report has clear chapters — abstract/goals, project and organization with the intern’s role, activities in execution order referenced to drawings/daily logs, one or more complete hands-on checks/calculations (takeoff, test, level check), lessons learned and an honest theory-vs-practice critique, conclusions/recommendations, and appendices of scaled photos, drawings, and test sheets. Every claim needs evidence and every number a source; narrated spectating with pretty photos is not an engineering report. Exact format/length/deadline follow your university regulations.',
      '**Presentation and defense**: in a few minutes show what you saw, calculated, and learned; few readable slides, one message each, documented numbers/photos instead of dense text. Prepare for likely questions — why this method, where did that acceptance limit come from, what if the result had failed? “I don’t know, here is how I would find out” beats confident guessing.',
      '**Supervisor vs. executor ethics**: the executor must build per drawings/specs; the supervisor must check and report compliance with documents and regulations. Combining both roles in one person on the same work is a clear conflict of interest — nobody impartially rejects their own work. Signing minutes for undone work, approving poor materials, or silence before unsafe execution are professional violations under the engineering-organization law and ethics code. The intern is a learning observer: watch, record, report to the supervisor — never sign or direct.',
      '**Site correspondence**: a site letter is short and traceable — letterhead, number, date, addressee, precise subject, references (drawing/minutes/prior letter numbers), the issue with numbers and location, a clear request with a reply deadline, and named attachments. Delivery and receipt are recorded, because in contract disputes “I told them” is not evidence and a registered letter is. Keep the tone respectful and impersonal even in disagreement.'
    ],
    definitions: [
      {
        termFa: 'مهندس ناظر',
        termEn: 'Supervising Engineer',
        defFa: 'مسئول کنترل انطباق اجرا با نقشه، مشخصات و مقررات و گزارش تخلف به مراجع قانونی.',
        defEn: 'Checks execution compliance with drawings, specs, and regulations and reports violations to authorities.'
      },
      {
        termFa: 'مهندس مجری',
        termEn: 'Executing Engineer/Builder',
        defFa: 'مسئول اجرای درست کار طبق اسناد و مقررات و ایمنی کارگاه در حوزهٔ مسئولیت خود.',
        defEn: 'Responsible for correct execution per documents/regulations and site safety within their scope.'
      },
      {
        termFa: 'تعارض منافع',
        termEn: 'Conflict of Interest',
        defFa: 'ناسازگاری منفعت شخصی با وظیفهٔ حرفه‌ای؛ مانند نظارت بر اجرای خود، که باید افشا و رفع شود.',
        defEn: 'Personal interest clashing with professional duty, e.g. supervising one’s own execution; must be disclosed and removed.'
      },
      {
        termFa: 'ابلاغ و رسید',
        termEn: 'Delivery & Receipt',
        defFa: 'ثبت رسمی تحویل نامه به گیرنده با تاریخ و امضا/شمارهٔ ثبت؛ مبنای مهلت‌های قراردادی.',
        defEn: 'Formal recorded delivery of a letter with date/signature/registry number; basis of contract deadlines.'
      }
    ],
    formulas: [
      {
        nameFa: 'بودجهٔ صفحات گزارش',
        nameEn: 'Report Page Budget',
        latex: 'P_{\\text{total}} = \\sum P_{\\text{chapter}}',
        symbolsFa: 'برای هر فصل پیش از نوشتن سقف صفحه بگذارید تا گزارش متعادل بماند.',
        symbolsEn: 'Cap each chapter before writing so the report stays balanced.'
      },
      {
        nameFa: 'زمان ارائه',
        nameEn: 'Presentation Time',
        latex: 'T = n_{\\text{slide}} \\times t_{\\text{slide}}',
        symbolsFa: 'با تمرین زمان‌دار؛ اسلاید کمتر و پیام روشن‌تر، دفاع بهتر.',
        symbolsEn: 'Rehearse timed; fewer slides and clearer messages defend better.'
      }
    ],
    units: [
      {
        quantityFa: 'حجم گزارش',
        quantityEn: 'Report Length',
        siUnit: 'صفحه',
        noteFa: 'طبق آیین‌نامهٔ دانشگاه؛ پیوست جدا از متن اصلی شمرده می‌شود.',
        noteEn: 'Per university regulations; appendices counted separately.'
      },
      {
        quantityFa: 'زمان دفاع',
        quantityEn: 'Defense Time',
        siUnit: 'دقیقه',
        noteFa: 'سقف اعلامی دانشگاه را با تمرین رعایت کنید.',
        noteEn: 'Respect the announced limit by rehearsing.'
      },
      {
        quantityFa: 'مهلت پاسخ نامه',
        quantityEn: 'Letter Reply Deadline',
        siUnit: 'روز',
        noteFa: 'از تاریخ ابلاغ ثبت‌شده شمرده می‌شود، نه از تاریخ نوشتن.',
        noteEn: 'Counted from recorded delivery, not writing date.'
      }
    ],
    workedExample: {
      titleFa: 'برنامه‌ریزی حجم گزارش و زمان دفاع',
      titleEn: 'Planning Report Length and Defense Time',
      givenFa: 'دانشجویی برای گزارش خود این بودجهٔ فصل‌ها را می‌گذارد: معرفی ۳، فعالیت‌ها ۱۰، محاسبهٔ مستقل ۶، آموخته‌ها ۳ و پیوست ۸ صفحه (به‌علاوهٔ چکیده و فهرست ۲ صفحه). دفاع او ۱۲ اسلاید دارد و برای هر اسلاید به‌طور میانگین ۴۵ ثانیه تمرین کرده است. حجم کل و زمان ارائه چقدر است؟',
      givenEn: 'A student budgets chapters: introduction 3, activities 10, independent calculation 6, lessons 3, appendices 8 pages, plus abstract/contents 2 pages. The defense has 12 slides rehearsed at 45 seconds each on average. Total length and presentation time?',
      steps: [
        {
          fa: 'جمع صفحات فصل‌ها و پیوست:',
          en: 'Sum of chapters and appendices:',
          latex: 'P = 3+10+6+3+8+2 = 32\\;\\text{pages}'
        },
        {
          fa: 'زمان ارائهٔ ۱۲ اسلاید:',
          en: 'Time for 12 slides:',
          latex: 'T = 12 \\times 45\\;\\text{s} = 540\\;\\text{s} = 9.0\\;\\text{min}'
        },
        {
          fa: 'کنترل با سقف دانشگاه و تمرین با کرنومتر و سؤال احتمالی.',
          en: 'Check against the university cap and rehearse timed with likely questions.',
          latex: 'T=9.0\\;\\text{min}'
        }
      ],
      answerFa: 'گزارش ۳۲ صفحه‌ای با سهم روشن محاسبه و پیوست مستند، و دفاع ۹ دقیقه‌ای؛ اگر سقف دانشگاه کمتر است، از شرح فعالیت‌ها کم کنید، نه از محاسبه و سند.',
      answerEn: 'A 32-page report with clear calculation/appendix shares and a 9-minute defense; if the university cap is lower, cut activity narration, not calculation and evidence.'
    },
    diagramType: 'const_cpm_network',
    diagramCaptionFa: 'فصل‌بندی و مسیر گزارش تا دفاع: مشاهده، محاسبه، سند و ارائه به ترتیب منطقی.',
    diagramCaptionEn: 'Report-to-defense path: observation, calculation, evidence, and presentation in logical order.',
    commonMistakesFa: [
      'گزارش فقط شرح تماشا، بدون محاسبهٔ مستقل و سند پیوست.',
      'اسلاید پرمتن و خواندن از روی آن به‌جای ارائهٔ پیام و عدد.',
      'یکی‌گرفتن نقش ناظر و مجری و نادیده‌گرفتن تعارض منافع امضای کار خود.',
      'نامهٔ بدون شماره، مرجع، درخواست روشن و ثبت ابلاغ.'
    ],
    commonMistakesEn: [
      'A report narrating spectating, with no independent calculation or appendix evidence.',
      'Dense slides read aloud instead of presenting message and numbers.',
      'Merging supervisor/executor roles and ignoring the self-signing conflict.',
      'Letters without number, reference, clear request, or recorded delivery.'
    ],
    practicalNotesFa: [
      'از روز اول برای گزارش بنویسید: دفتر روزانه و عکس مقیاس‌دار، مادهٔ خام فصل‌هاست.',
      'دفاع را با کرنومتر و سؤال‌های احتمالی استاد تمرین کنید.',
      'هر نامه را طوری بنویسید که خوانندهٔ سوم، ماه‌ها بعد، مسئله و درخواست را بفهمد.'
    ],
    practicalNotesEn: [
      'Write for the report from day one: daily log and scaled photos are chapter raw material.',
      'Rehearse the defense timed, with likely examiner questions.',
      'Write every letter so a third reader months later grasps issue and request.'
    ],
    exercises: [
      {
        id: 'ins_rep_ex1',
        questionFa: 'دفاعی ۱۰ اسلاید دارد و هر اسلاید میانگین ۶۰ ثانیه طول می‌کشد؛ زمان کل چقدر است؟',
        questionEn: 'A defense has 10 slides averaging 60 seconds; total time?',
        solutionFa: '$T=10\\times60=600\\;\\text{s}=10$ دقیقه.',
        solutionEn: '$T=600$ s $=10$ minutes.',
        solutionLatex: 'T=10\\;\\text{min}'
      },
      {
        id: 'ins_rep_ex2',
        questionFa: 'چرا نظارت مهندس بر اجرای خودش تعارض منافع است؟',
        questionEn: 'Why is supervising one’s own execution a conflict of interest?',
        solutionFa: 'چون منفعت او در تأیید کار و دریافت پول با وظیفهٔ رد کار ناقص ناسازگار است و بی‌طرفی کنترل از بین می‌رود؛ نقش‌ها باید جدا و تعارض افشا شود.',
        solutionEn: 'Their interest in approval/payment clashes with the duty to reject defective work, destroying impartial control; roles must separate and conflicts be disclosed.'
      },
      {
        id: 'ins_rep_ex3',
        questionFa: 'برای نامهٔ درخواست رفع ابهام نقشه، پنج جزء ضروری بنویسید.',
        questionEn: 'List five essential parts of a drawing-clarification letter.',
        solutionFa: 'شماره و تاریخ، گیرنده و موضوع، مرجع نقشه و ویرایش، شرح ابهام با محل و عدد، درخواست و مهلت پاسخ و پیوست نام‌برده.',
        solutionEn: 'Number/date, addressee/subject, drawing reference/revision, ambiguity with location/numbers, request with deadline and named attachments.'
      },
      {
        id: 'ins_rep_ex4',
        questionFa: 'فصل «محاسبهٔ مستقل» گزارش کارآموزی چه چیزی را ثابت می‌کند که شرح فعالیت ثابت نمی‌کند؟',
        questionEn: 'What does the independent-calculation chapter prove that activity narration does not?',
        solutionFa: 'توانایی به‌کاربردن تئوری روی عدد واقعی کارگاه و قضاوت مهندسی؛ شرح فعالیت فقط حضور و مشاهده را نشان می‌دهد.',
        solutionEn: 'Ability to apply theory to real site numbers and exercise engineering judgment; narration only shows attendance and observation.'
      }
    ],
    summaryFa: 'گزارش مستند با محاسبهٔ مستقل، دفاع زمان‌دار، جدایی نقش ناظر و مجری و نامهٔ قابل‌ردیابی، خروجی حرفه‌ای کارآموزی است.',
    summaryEn: 'A documented report with independent calculation, timed defense, separated supervisor/executor roles, and traceable letters are the internship’s professional output.',
    references: [
      'آیین‌نامهٔ کارآموزی و قالب گزارش دانشگاه محل تحصیل (مرجع الزامی).',
      'قانون نظام مهندسی و کنترل ساختمان و آیین‌نامهٔ اخلاق حرفه‌ای مهندسان (ایران).',
      'NSPE Code of Ethics for Engineers (مرجع بین‌المللی اخلاق حرفه‌ای).'
    ],
    academicExt: {
      lastReviewedDate: '2026-12-27',
      reviewStatus: 'published',
      version: '1.0-internship-general',
      standardDisclaimerFa: 'محتوای آموزشی با اعداد فرضی و بازحساب مستقل با پایتون؛ برای اجرا، قرارداد و ایمنی واقعی به ویرایش جاری مبحث ۱۲، نشریه ۵۵، اسناد پیمان و آیین‌نامه دانشگاه/نظام مهندسی مراجعه شود.',
      standardDisclaimerEn: 'Teaching content with hypothetical numbers independently recomputed in Python; for real execution, contracts and safety use the current Code Chapter 12, Publication 55, contract documents, and university/engineering-organization regulations.',
      tieredExercises: [
        {
          id: 'ins_rep_t1',
          category: 'conceptual',
          categoryFa: 'تمرین مفهومی',
          categoryEn: 'Conceptual',
          questionFa: 'چرا «گفته بودم» در اختلاف کارگاهی سند نیست؟',
          questionEn: 'Why is “I told them” not evidence in a site dispute?',
          solutionFa: 'چون تاریخ، محتوا و ابلاغ آن قابل‌اثبات نیست؛ نامهٔ شماره‌دار با رسید ثبت‌شده هر سه را ثابت می‌کند و مهلت قراردادی از آن شمرده می‌شود.',
          solutionEn: 'Its date, content, and delivery are unprovable; a numbered letter with recorded receipt proves all three and starts contract deadlines.'
        },
        {
          id: 'ins_rep_t2',
          category: 'numerical',
          categoryFa: 'تمرین عددی',
          categoryEn: 'Numerical',
          questionFa: 'گزارشی فصل‌های ۲، ۸، ۵ و ۳ صفحه و پیوست ۶ صفحه دارد؛ حجم کل چقدر است؟',
          questionEn: 'Chapters of 2, 8, 5, 3 pages plus 6 appendix pages; total?',
          solutionFa: '$P=2+8+5+3+6=24$ صفحه.',
          solutionEn: '$P=24$ pages.',
          solutionLatex: 'P=24\\;\\text{pages}'
        },
        {
          id: 'ins_rep_t3',
          category: 'combined',
          categoryFa: 'تمرین ترکیبی',
          categoryEn: 'Combined',
          questionFa: 'سرپرست از کارآموز می‌خواهد صورت‌جلسهٔ بتن‌ریزیِ انجام‌نشده را برای کامل‌شدن پرونده امضا کند. پاسخ درست چیست؟',
          questionEn: 'A supervisor asks the intern to sign minutes for a pour that never happened to complete the file. Correct response?',
          solutionFa: 'امضا نمی‌کند؛ سند خلاف واقع تخلف حرفه‌ای است. محترمانه رد می‌کند، موضوع را در دفتر ثبت می‌نویسد و در صورت فشار به استاد کارآموزی اطلاع می‌دهد.',
          solutionEn: 'Refuse to sign; a false document is a professional violation. Decline politely, log it, and inform the internship instructor if pressured.'
        },
        {
          id: 'ins_rep_t4',
          category: 'quiz',
          categoryFa: 'کوئیز پایان درس',
          categoryEn: 'End-of-lesson quiz',
          questionFa: 'کدام مورد تعارض منافع آشکار است؟',
          questionEn: 'Which is a clear conflict of interest?',
          solutionFa: 'نظارت بر کار خود بی‌طرفی کنترل را از بین می‌برد.',
          solutionEn: 'Supervising one’s own work destroys impartial control.',
          optionsFa: ['نظارت مهندس بر اجرای خودش', 'ثبت گزارش روزانه', 'پرسیدن سؤال از سرپرست', 'عکس مقیاس‌دار از فعالیت'],
          optionsEn: ['Supervising one’s own execution', 'Keeping a daily log', 'Asking the supervisor questions', 'Scaled activity photos'],
          correctIndex: 0
        }
      ],
      flashcards: [
        {
          id: 'ins_rep_fc1',
          category: 'conceptual',
          frontFa: 'فصل‌های اصلی گزارش کارآموزی؟',
          frontEn: 'Main internship-report chapters?',
          backFa: 'معرفی، فعالیت‌ها، محاسبهٔ مستقل، آموخته‌ها و نقد، پیوست مستند.',
          backEn: 'Introduction, activities, independent calculation, lessons/critique, documented appendices.'
        },
        {
          id: 'ins_rep_fc2',
          category: 'formula',
          frontFa: 'زمان ارائه؟',
          frontEn: 'Presentation time?',
          backFa: '$T=n_{\\text{slide}}\\times t_{\\text{slide}}$ با تمرین زمان‌دار.',
          backEn: '$T=n_{\\text{slide}}\\times t_{\\text{slide}}$, rehearsed timed.'
        },
        {
          id: 'ins_rep_fc3',
          category: 'definition',
          frontFa: 'تعارض منافع ناظر/مجری؟',
          frontEn: 'Supervisor/executor conflict?',
          backFa: 'نظارت بر اجرای خود؛ نقش‌ها باید جدا باشند.',
          backEn: 'Supervising one’s own execution; roles must separate.'
        },
        {
          id: 'ins_rep_fc4',
          category: 'conceptual',
          frontFa: 'اجزای نامهٔ کارگاهی؟',
          frontEn: 'Site-letter parts?',
          backFa: 'شماره/تاریخ، موضوع، مرجع، مسئله با عدد، درخواست و مهلت، پیوست و رسید ابلاغ.',
          backEn: 'Number/date, subject, reference, numbered issue, request/deadline, attachments, delivery receipt.'
        }
      ],
      crossFacultyLinks: [
        {
          facultyId: 'fac10',
          lessonId: 'f10_pm',
          labelFa: 'مدیریت محدوده، WBS و مکاتبات',
          labelEn: 'Scope, WBS & Site Correspondence',
          relationFa: 'مکاتبات و سندهای پروژه در سطح مدیریت پروژه.',
          relationEn: 'Project correspondence and documents at PM level.',
          direction: 'application'
        },
        {
          facultyId: 'fac10',
          lessonId: 'f10_contracts_4311',
          labelFa: 'شرایط عمومی نشریه ۴۳۱۱',
          labelEn: 'Pub. 4311 General Conditions',
          relationFa: 'چارچوب قراردادی ابلاغ، صورت‌جلسه و مسئولیت‌های پیمان.',
          relationEn: 'Contract frame for delivery, minutes, and duties.',
          direction: 'application'
        }
      ]
    }
  },
  f10_general_curriculum_plan: {
    subtopicId: 'f10_general_curriculum_plan',
    facultyId: 'fac14',
    code: 'GN-101',
    titleFa: 'دروس عمومی و حرفه‌ای ۱: چارت درسی کارشناسی عمران و برنامه‌ریزی ترم‌ها و پیش‌نیازها',
    titleEn: 'General & Professional 1: Civil BSc Curriculum Chart, Term Planning & Prerequisites',
    prerequisitesFa: ['درس پایهٔ دروس عمومی و حرفه‌ای (CM-093)', 'دسترسی به چارت مصوب دانشگاه محل تحصیل'],
    prerequisitesEn: ['General & professional courses basics (CM-093)', 'Access to your home university’s approved curriculum chart'],
    learningObjectivesFa: [
      'خواندن چارت کارشناسی عمران: دروس عمومی، پایه، اصلی و تخصصی و زنجیرهٔ پیش‌نیازها.',
      'برنامه‌ریزی ترم با سقف واحد، بار مطالعهٔ هفتگی و جای درست دروس عمومی.',
      'محاسبهٔ معدل موزون و واحد باقی‌مانده و برآورد ترم‌های لازم تا فارغ‌التحصیلی.'
    ],
    learningObjectivesEn: [
      'Read the civil BSc chart: general, basic, core, and specialized courses and prerequisite chains.',
      'Plan terms by credit cap, weekly study load, and correct placement of general courses.',
      'Compute weighted GPA, remaining credits, and terms needed to graduate.'
    ],
    introductionFa: 'چارت درسی نقشهٔ راه چهار سال دانشگاه است؛ دانشجویی که آن را نمی‌خواند، با عقب‌انداختن یک درس پایه، زنجیره‌ای از دروس تخصصی را یک سال عقب می‌اندازد. شفاف بگوییم: محتوای دروس عمومی مانند معارف، فارسی و تربیت‌بدنی در این سایت آموزش داده نمی‌شود و باید در دانشگاه محل تحصیل گذرانده شود؛ این درس فقط راهنمای برنامه‌ریزی آن‌ها در کنار دروس تخصصی است.',
    introductionEn: 'The curriculum chart is the four-year roadmap; ignoring it and postponing one basic course can delay a chain of specialized courses by a year. To be transparent: general-course content such as religious studies, Persian, and physical education is not taught on this site and must be taken at your home university; this lesson only guides planning them alongside major courses.',
    conceptualExplanationFa: [
      '**ساختار چارت کارشناسی**: برنامهٔ کارشناسی مهندسی عمران در ایران معمولاً حدود ۱۴۰ واحد است (عدد دقیق و ترکیب آن را چارت مصوب دانشگاه و سال ورود شما تعیین می‌کند) و از دروس عمومی، پایه (ریاضی، فیزیک، شیمی، رسم فنی و مانند آن)، اصلی (استاتیک، مقاومت، تحلیل، خاک، بتن، فولاد، راه و آب) و تخصصی/اختیاری و پروژه و کارآموزی ساخته می‌شود. هر درس پیش‌نیاز و هم‌نیاز دارد و سقف واحد هر ترم به معدل ترم قبل گره خورده است؛ هر سه را از آیین‌نامهٔ آموزشی دانشگاه خودتان بخوانید، نه از شنیده‌ها.',
      '**زنجیرهٔ پیش‌نیاز، قاعدهٔ طلایی**: ریاضی و فیزیک به استاتیک، استاتیک به مقاومت مصالح، مقاومت به تحلیل سازه و تحلیل به بتن و فولاد وصل است؛ عقب‌افتادن حلقهٔ اول، همهٔ حلقه‌های بعدی را عقب می‌اندازد و چون بعضی دروس فقط سالی یک بار ارائه می‌شوند، تأخیر یک ترمی می‌تواند فارغ‌التحصیلی را یک سال دیر کند. پس در انتخاب واحد، اول دروس زنجیره‌ای و پایه، بعد دروس سنگین تخصصی و در جای خالی، دروس عمومی را بچینید و هر ترم چارت را با واحدهای گذرانده آشتی دهید.',
      '**جای دروس عمومی در برنامه**: دروس عمومی (معارف، فارسی، زبان عمومی، تربیت‌بدنی و مانند آن) را این سایت پوشش نمی‌دهد و محتوایشان را نساخته‌ایم؛ اما برنامه‌ریزی‌شان با ماست: آن‌ها را از ترم‌های اول پخش کنید تا ترم آخر گلوگاه فارغ‌التحصیلی نشوند، با دروس محاسباتی سنگین در یک روز فشرده نکنید، پیش‌نیاز و محدودیت ارائهٔ هرکدام را از آموزش دانشگاه بپرسید و برای تربیت‌بدنی و دروس عملی، زمان رفت‌وآمد و خستگی بدنی را در برنامهٔ هفتگی ببینید. عقب‌انداختن همهٔ عمومی‌ها به سال آخر، رایج‌ترین اشتباه برنامه‌ریزی است.',
      '**بار مطالعه و معدل**: هر واحد نظری علاوه بر ساعت کلاس، مطالعهٔ شخصی هفتگی می‌خواهد؛ یک قاعدهٔ برنامه‌ریزی آموزشی این است که برای هر واحد حدود ۱ تا ۲ ساعت مطالعهٔ هفتگی کنار بگذارید و ترم ۱۷ واحدی را با همین حساب بسنجید، نه با امید شب امتحان. معدل موزون با وزن واحد محاسبه می‌شود و سقف واحد و مشروطی و فارغ‌التحصیلی را تعیین می‌کند؛ درس ۳ واحدی ضعیف، معدل را سه برابر درس ۱ واحدی پایین می‌کشد، پس انرژی مطالعه را به نسبت واحد و زنجیره‌ای‌بودن درس تقسیم کنید.'
    ],
    conceptualExplanationEn: [
      '**BSc chart structure**: Iranian civil BSc programs are typically about 140 credits (exact total/composition set by your university’s approved chart and entry year): general, basic (math, physics, chemistry, drawing), core (statics, mechanics, analysis, soil, concrete, steel, highway, water), specialized/elective courses, project, and internship. Every course has prerequisites/co-requisites and term credit caps tied to prior GPA; read all three in your university’s academic regulations, not hearsay.',
      '**Prerequisite chains, the golden rule**: math/physics feed statics, statics feeds mechanics of materials, that feeds structural analysis, and analysis feeds concrete/steel; slipping the first link slips every later one, and since some courses run once a year, a one-term slip can delay graduation a year. In course selection place chain/basic courses first, heavy core next, and general courses in the gaps, reconciling the chart with passed credits every term.',
      '**Placing general courses**: this site does not cover general courses (religious studies, Persian, general language, physical education) and has not built their content; but planning them is our job here: spread them from early terms so they never bottleneck graduation, avoid stacking them with heavy calculation courses on one day, ask the registrar about prerequisites/offering limits, and budget travel/physical fatigue for PE/practical courses. Postponing all general courses to the final year is the classic planning mistake.',
      '**Study load and GPA**: each theory credit needs weekly self-study beyond class; a teaching planning rule is 1–2 study hours per credit per week, so judge a 17-credit term by that arithmetic, not exam-night hope. Weighted GPA uses credit weights and drives credit caps, probation, and graduation; a weak 3-credit course drags GPA three times a 1-credit one, so allocate study energy by credits and chain importance.'
    ],
    definitions: [
      {
        termFa: 'چارت درسی',
        termEn: 'Curriculum Chart',
        defFa: 'جدول مصوب دروس، واحدها و پیش‌نیازهای رشته برای هر سال ورود در دانشگاه محل تحصیل.',
        defEn: 'Approved table of courses, credits, and prerequisites for each entry year at your university.'
      },
      {
        termFa: 'پیش‌نیاز و هم‌نیاز',
        termEn: 'Prerequisite & Co-requisite',
        defFa: 'درسی که باید پیش از درس دیگر گذرانده شود (پیش‌نیاز) یا هم‌زمان با آن گرفته شود (هم‌نیاز).',
        defEn: 'A course that must be passed before another (prerequisite) or taken with it (co-requisite).'
      },
      {
        termFa: 'معدل موزون',
        termEn: 'Weighted GPA',
        defFa: 'میانگین نمره‌ها با وزن واحد هر درس در بازهٔ ۰ تا ۲۰ در نظام دانشگاهی ایران.',
        defEn: 'Credit-weighted grade average on Iran’s 0–20 scale.'
      },
      {
        termFa: 'دروس عمومی',
        termEn: 'General Courses',
        defFa: 'دروس غیرتخصصی چارت مانند معارف، فارسی و تربیت‌بدنی؛ در دانشگاه محل تحصیل گذرانده می‌شوند و این سایت محتوایشان را پوشش نمی‌دهد.',
        defEn: 'Non-major chart courses such as religious studies, Persian, and PE; taken at your home university and not covered by this site.'
      }
    ],
    formulas: [
      {
        nameFa: 'معدل موزون',
        nameEn: 'Weighted GPA',
        latex: '\\text{GPA} = \\frac{\\sum_i g_i c_i}{\\sum_i c_i}',
        symbolsFa: '$g_i$: نمره و $c_i$: واحد درس $i$.',
        symbolsEn: '$g_i$ grade, $c_i$ credits of course $i$.'
      },
      {
        nameFa: 'بار مطالعهٔ هفتگی',
        nameEn: 'Weekly Study Load',
        latex: 'H_{\\text{week}} \\approx k \\times C',
        symbolsFa: 'قاعدهٔ آموزشی: $k$ حدود ۱ تا ۲ ساعت مطالعه برای هر واحد $C$ در هفته.',
        symbolsEn: 'Teaching rule: $k\\approx1$–$2$ study hours per credit $C$ weekly.'
      },
      {
        nameFa: 'ترم‌های باقی‌مانده',
        nameEn: 'Terms Remaining',
        latex: 'N = \\left\\lceil \\frac{C_{\\text{remain}}}{C_{\\text{term}}} \\right\\rceil',
        symbolsFa: 'سقف واحد ترم و زنجیرهٔ پیش‌نیاز ممکن است آن را بیشتر کند.',
        symbolsEn: 'Credit caps and prerequisite chains may increase it.'
      }
    ],
    units: [
      {
        quantityFa: 'واحد درسی',
        quantityEn: 'Credit',
        siUnit: 'واحد',
        noteFa: 'هر واحد نظری معمولاً ۱۶ ساعت آموزش در ترم است؛ دقیق آن با آیین‌نامهٔ دانشگاه است.',
        noteEn: 'One theory credit is usually 16 contact hours/term; exact rules per university.'
      },
      {
        quantityFa: 'معدل',
        quantityEn: 'GPA',
        siUnit: '۰ تا ۲۰',
        noteFa: 'مبنای سقف واحد، مشروطی و فارغ‌التحصیلی طبق آیین‌نامه.',
        noteEn: 'Drives credit caps, probation, and graduation per regulations.'
      },
      {
        quantityFa: 'بار مطالعه',
        quantityEn: 'Study Load',
        siUnit: 'ساعت/هفته',
        noteFa: 'قاعدهٔ برنامه‌ریزی آموزشی، نه آیین‌نامهٔ رسمی.',
        noteEn: 'A planning rule of thumb, not an official regulation.'
      }
    ],
    workedExample: {
      titleFa: 'برنامهٔ یک ترم و مسیر تا فارغ‌التحصیلی',
      titleEn: 'Planning One Term and the Path to Graduation',
      givenFa: 'دانشجویی از چارت فرضی ۱۴۰ واحدی، ۹۶ واحد گذرانده است. الف) اگر سقف عملی هر ترم ۱۷ واحد باشد، دست‌کم چند ترم دیگر لازم است؟ ب) بار مطالعهٔ هفتگی ترم ۱۷ واحدی با قاعدهٔ ۱٫۵ ساعت برای هر واحد چقدر است؟ ج) نمره‌های پنج درس او ۱۸ (۳ واحد)، ۱۵ (۲)، ۱۷ (۳)، ۱۲ (۲) و ۱۹ (۱) است؛ معدل موزون این پنج درس چقدر است؟',
      givenEn: 'A student has passed 96 of a hypothetical 140-credit chart. (a) At a practical 17 credits/term, minimum terms left? (b) Weekly study load of a 17-credit term at 1.5 h/credit? (c) Grades 18 (3 cr), 15 (2), 17 (3), 12 (2), 19 (1); weighted GPA?',
      steps: [
        {
          fa: 'واحد باقی‌مانده و ترم لازم:',
          en: 'Remaining credits and terms:',
          latex: 'C_{\\text{remain}}=140-96=44,\\quad N=\\left\\lceil\\frac{44}{17}\\right\\rceil=3\\;\\text{terms}'
        },
        {
          fa: 'بار مطالعهٔ هفتگی ترم ۱۷ واحدی:',
          en: 'Weekly study load at 17 credits:',
          latex: 'H=1.5\\times17=25.5\\;\\text{h/week}'
        },
        {
          fa: 'معدل موزون پنج درس:',
          en: 'Weighted GPA of five courses:',
          latex: '\\text{GPA}=\\frac{18(3)+15(2)+17(3)+12(2)+19(1)}{11}=\\frac{178}{11}=16.18'
        }
      ],
      answerFa: 'دست‌کم ۳ ترم دیگر لازم است (اگر زنجیرهٔ پیش‌نیاز اجازه دهد)، ترم ۱۷ واحدی حدود ۲۵٫۵ ساعت مطالعهٔ هفتگی می‌خواهد و معدل موزون پنج درس $16.18$ است؛ دروس عمومی باقی‌مانده را در همین ۳ ترم پخش کنید تا گلوگاه نشوند.',
      answerEn: 'At least 3 more terms are needed (prerequisite chains permitting), a 17-credit term needs about 25.5 study hours weekly, and the five-course weighted GPA is $16.18$; spread remaining general courses across those terms so they never bottleneck.'
    },
    diagramType: 'const_cpm_network',
    diagramCaptionFa: 'چارت درسی به‌مثابه شبکهٔ پیش‌نیاز: تأخیر حلقهٔ اول، کل مسیر را عقب می‌اندازد.',
    diagramCaptionEn: 'The curriculum as a prerequisite network: delaying the first link delays the whole path.',
    commonMistakesFa: [
      'عقب‌انداختن ریاضی، فیزیک و استاتیک و قفل‌شدن زنجیرهٔ پیش‌نیازها.',
      'انباشتن همهٔ دروس عمومی در سال آخر و گلوگاه فارغ‌التحصیلی.',
      'انتخاب واحد سنگین بدون حساب بار مطالعهٔ هفتگی و سقف واحد آیین‌نامه.',
      'برنامه‌ریزی با چارت دانشگاه یا سال ورود دیگر، به‌جای چارت خودتان.'
    ],
    commonMistakesEn: [
      'Postponing math, physics, and statics and locking the prerequisite chain.',
      'Piling all general courses into the final year as a graduation bottleneck.',
      'Heavy course loads without weekly study-load and credit-cap arithmetic.',
      'Planning from another university’s or entry year’s chart instead of your own.'
    ],
    practicalNotesFa: [
      'هر ترم چارت را با واحدهای گذرانده و دروس باقی‌مانده آشتی دهید و زنجیره‌ها را علامت بزنید.',
      'دروس عمومی را از ترم‌های اول پخش کنید؛ محتوایشان در دانشگاه محل تحصیل است، نه این سایت.',
      'سقف واحد، مشروطی و ارائهٔ سالی یک‌بار دروس را از آموزش دانشگاه قطعی کنید.'
    ],
    practicalNotesEn: [
      'Reconcile the chart with passed/remaining courses every term and mark the chains.',
      'Spread general courses from early terms; their content lives at your home university, not this site.',
      'Confirm credit caps, probation, and once-a-year offerings with the registrar.'
    ],
    exercises: [
      {
        id: 'gen_cur_ex1',
        questionFa: 'از چارت فرضی ۱۴۰ واحدی ۱۱۰ واحد گذرانده‌اید و سقف ترم ۲۰ واحد است؛ دست‌کم چند ترم دیگر لازم است؟',
        questionEn: '110 of a hypothetical 140 credits passed, cap 20/term; minimum terms left?',
        solutionFa: 'باقی‌مانده ۳۰ واحد؛ $N=\\lceil30/20\\rceil=2$ ترم، اگر پیش‌نیازها اجازه دهند.',
        solutionEn: '30 credits remain; $N=2$ terms if prerequisites allow.',
        solutionLatex: 'N=2\\;\\text{terms}'
      },
      {
        id: 'gen_cur_ex2',
        questionFa: 'نمره‌های ۱۶ (۳ واحد) و ۲۰ (۱ واحد) چه معدل موزونی می‌دهند و چرا میانگین ساده گمراه‌کننده است؟',
        questionEn: 'Weighted GPA of 16 (3 cr) and 20 (1 cr), and why is the plain average misleading?',
        solutionFa: '$(48+20)/4=17.0$؛ میانگین ساده ۱۸ وزن درس ۳ واحدی را نادیده می‌گیرد.',
        solutionEn: '$(48+20)/4=17.0$; the plain average 18 ignores the 3-credit weight.',
        solutionLatex: '\\text{GPA}=17.0'
      },
      {
        id: 'gen_cur_ex3',
        questionFa: 'برای زنجیرهٔ «ریاضی ۱ ← استاتیک ← مقاومت ← تحلیل ← بتن» توضیح دهید چرا افتادن ریاضی ۱ می‌تواند فارغ‌التحصیلی را یک سال عقب بیندازد.',
        questionEn: 'Why can failing Calculus I delay graduation a year in the math→statics→mechanics→analysis→concrete chain?',
        solutionFa: 'هر حلقه پیش‌نیاز حلقهٔ بعد است و بعضی دروس سالی یک بار ارائه می‌شوند؛ تأخیر یک ترمی در ابتدای زنجیره در انتها به یک سال می‌رسد.',
        solutionEn: 'Each link gates the next and some courses run yearly; a one-term slip at the start becomes a year at the end.'
      },
      {
        id: 'gen_cur_ex4',
        questionFa: 'سه قاعدهٔ برنامه‌ریزی دروس عمومی در کنار دروس تخصصی بنویسید.',
        questionEn: 'Three rules for planning general courses beside major courses.',
        solutionFa: 'پخش از ترم‌های اول، نچیدن فشرده با دروس محاسباتی سنگین در یک روز، و کنترل پیش‌نیاز/ارائه و زمان رفت‌وآمد دروس عملی با آموزش دانشگاه.',
        solutionEn: 'Spread from early terms, avoid stacking with heavy calculation courses on one day, and confirm prerequisites/offerings/travel for practical courses with the registrar.'
      }
    ],
    summaryFa: 'چارت و زنجیرهٔ پیش‌نیاز مسیر فارغ‌التحصیلی را تعیین می‌کند؛ دروس عمومی در دانشگاه محل تحصیل گذرانده و فقط برنامه‌ریزی‌شان اینجاست.',
    summaryEn: 'The chart and prerequisite chains set the graduation path; general courses are taken at your home university and only planned here.',
    references: [
      'آیین‌نامهٔ آموزشی دورهٔ کارشناسی و چارت درسی مهندسی عمران دانشگاه محل تحصیل (مرجع الزامی).',
      'برنامهٔ درسی مصوب دورهٔ کارشناسی مهندسی عمران، وزارت علوم، تحقیقات و فناوری.'
    ],
    academicExt: {
      lastReviewedDate: '2026-12-27',
      reviewStatus: 'published',
      version: '1.0-internship-general',
      standardDisclaimerFa: 'محتوای آموزشی با اعداد فرضی و بازحساب مستقل با پایتون؛ برای اجرا، قرارداد و ایمنی واقعی به ویرایش جاری مبحث ۱۲، نشریه ۵۵، اسناد پیمان و آیین‌نامه دانشگاه/نظام مهندسی مراجعه شود.',
      standardDisclaimerEn: 'Teaching content with hypothetical numbers independently recomputed in Python; for real execution, contracts and safety use the current Code Chapter 12, Publication 55, contract documents, and university/engineering-organization regulations.',
      tieredExercises: [
        {
          id: 'gen_cur_t1',
          category: 'conceptual',
          categoryFa: 'تمرین مفهومی',
          categoryEn: 'Conceptual',
          questionFa: 'چرا درس پایهٔ کم‌واحد گاهی از درس تخصصی پر‌واحد مهم‌تر است؟',
          questionEn: 'Why can a low-credit basic course matter more than a high-credit specialized one?',
          solutionFa: 'چون حلقهٔ زنجیرهٔ پیش‌نیاز است و عقب‌افتادنش چند درس بعدی و فارغ‌التحصیلی را عقب می‌اندازد.',
          solutionEn: 'It is a prerequisite-chain link; slipping it delays several later courses and graduation.'
        },
        {
          id: 'gen_cur_t2',
          category: 'numerical',
          categoryFa: 'تمرین عددی',
          categoryEn: 'Numerical',
          questionFa: 'بار مطالعهٔ هفتگی ترم ۱۴ واحدی با قاعدهٔ ۲ ساعت برای هر واحد چقدر است؟',
          questionEn: 'Weekly study load of a 14-credit term at 2 h/credit?',
          solutionFa: '$H=2\\times14=28$ ساعت در هفته.',
          solutionEn: '$H=28$ hours/week.',
          solutionLatex: 'H=28\\;\\text{h/week}'
        },
        {
          id: 'gen_cur_t3',
          category: 'combined',
          categoryFa: 'تمرین ترکیبی',
          categoryEn: 'Combined',
          questionFa: 'دانشجو ترم آخر است و هنوز ۴ درس عمومی و پروژهٔ تخصصی را نگذرانده و دو عمومی فقط ترم‌های فرد ارائه می‌شوند. درس برنامه‌ریزی چیست؟',
          questionEn: 'A final-year student still owes 4 general courses plus the capstone, and two general courses run only in odd terms. Planning lesson?',
          solutionFa: 'دروس عمومی باید از ترم‌های اول پخش و ارائهٔ محدودشان کنترل می‌شد؛ حالا فارغ‌التحصیلی به تقویم ارائهٔ عمومی‌ها گره خورده است، نه به توان تخصصی دانشجو.',
          solutionEn: 'General courses should have been spread early with offering limits checked; graduation now hinges on their calendar, not the student’s technical ability.'
        },
        {
          id: 'gen_cur_t4',
          category: 'quiz',
          categoryFa: 'کوئیز پایان درس',
          categoryEn: 'End-of-lesson quiz',
          questionFa: 'محتوای دروس عمومی مانند معارف و تربیت‌بدنی در این سایت چگونه پوشش داده می‌شود؟',
          questionEn: 'How does this site cover general-course content such as religious studies and PE?',
          solutionFa: 'مرز شفاف این سایت: محتوای عمومی با دانشگاه محل تحصیل است و سهم ما برنامه‌ریزی و مهارت حرفه‌ای است.',
          solutionEn: 'Transparent boundary: general content belongs to your home university; our share is planning and professional skills.',
          optionsFa: [
            'کامل، با درس و کوئیز',
            'پوشش داده نمی‌شود؛ در دانشگاه محل تحصیل گذرانده و اینجا فقط برنامه‌ریزی می‌شود',
            'فقط با جزوهٔ PDF',
            'فقط در ترم آخر'
          ],
          optionsEn: [
            'Fully, with lessons and quizzes',
            'Not covered; taken at your home university, only planned here',
            'Only as PDF notes',
            'Only in the final term'
          ],
          correctIndex: 1
        }
      ],
      flashcards: [
        {
          id: 'gen_cur_fc1',
          category: 'formula',
          frontFa: 'معدل موزون؟',
          frontEn: 'Weighted GPA?',
          backFa: '$\\sum g_i c_i/\\sum c_i$ با وزن واحد.',
          backEn: '$\\sum g_i c_i/\\sum c_i$, credit-weighted.'
        },
        {
          id: 'gen_cur_fc2',
          category: 'conceptual',
          frontFa: 'قاعدهٔ طلایی انتخاب واحد؟',
          frontEn: 'Golden course-selection rule?',
          backFa: 'اول زنجیرهٔ پیش‌نیاز و دروس پایه، بعد تخصصی سنگین، عمومی‌ها در جای خالی و از ترم‌های اول.',
          backEn: 'Chain/basic first, heavy core next, general courses in gaps from early terms.'
        },
        {
          id: 'gen_cur_fc3',
          category: 'conceptual',
          frontFa: 'دروس عمومی کجا گذرانده می‌شوند؟',
          frontEn: 'Where are general courses taken?',
          backFa: 'دانشگاه محل تحصیل؛ این سایت محتوایشان را پوشش نمی‌دهد و فقط برنامه‌ریزی می‌کند.',
          backEn: 'Your home university; this site does not cover their content, only planning.'
        },
        {
          id: 'gen_cur_fc4',
          category: 'formula',
          frontFa: 'ترم‌های باقی‌مانده؟',
          frontEn: 'Terms remaining?',
          backFa: '$N=\\lceil C_{\\text{remain}}/C_{\\text{term}}\\rceil$ با قید پیش‌نیاز.',
          backEn: '$N=\\lceil C_{\\text{remain}}/C_{\\text{term}}\\rceil$, subject to prerequisites.'
        }
      ],
      crossFacultyLinks: [
        {
          facultyId: 'fac13',
          lessonId: 'eng_esp_transport_cem',
          labelFa: 'مسیر آمادگی ارشد عمران (کد ۱۲۶۴)',
          labelEn: 'Civil M.Sc. Prep Track (Code 1264)',
          relationFa: 'برنامه‌ریزی کارشناسی، پایهٔ مسیر ارشد و زبان تخصصی است.',
          relationEn: 'BSc planning underpins the M.Sc. path and technical English.',
          direction: 'application'
        },
        {
          facultyId: 'fac10',
          lessonId: 'f10_internship',
          labelFa: 'کارآموزی و کارگاه',
          labelEn: 'Internship & Site Training',
          relationFa: 'کارآموزی حلقهٔ عملی چارت در ترم‌های پایانی است.',
          relationEn: 'Internship is the chart’s practical link in later terms.',
          direction: 'application'
        }
      ]
    }
  },
  f10_general_ethics: {
    subtopicId: 'f10_general_ethics',
    facultyId: 'fac14',
    code: 'GN-102',
    titleFa: 'دروس عمومی و حرفه‌ای ۲: اخلاق مهندسی، تعارض منافع و مسئولیت اجتماعی',
    titleEn: 'General & Professional 2: Engineering Ethics, Conflict of Interest & Social Responsibility',
    prerequisitesFa: ['دروس عمومی و حرفه‌ای ۱: چارت و برنامه‌ریزی ترم‌ها (GN-101)'],
    prerequisitesEn: ['General & Professional 1: curriculum & term planning (GN-101)'],
    learningObjectivesFa: [
      'شناخت سلسله‌مراتب وظایف اخلاقی مهندس: ایمنی عمومی، صداقت، صلاحیت و رازداری.',
      'تشخیص و افشای تعارض منافع و هدیه و منفعت شخصی در تصمیم مهندسی.',
      'به‌کاربردن چارچوب تصمیم اخلاقی مستند در دوراهی‌های واقعی کارگاه و دفتر.'
    ],
    learningObjectivesEn: [
      'Know the hierarchy of engineering duties: public safety, honesty, competence, confidentiality.',
      'Recognize and disclose conflicts of interest, gifts, and personal benefit in engineering decisions.',
      'Apply a documented ethical decision framework to real site/office dilemmas.'
    ],
    introductionFa: 'مهندس عمران با جان مردم امضا می‌کند؛ یک امضای عجولانه روی نقشه، صورت‌جلسه یا آزمایش می‌تواند سال‌ها بعد به حادثه برسد. اخلاق مهندسی شعار نیست، چارچوب تصمیم است: وقتی فشار هزینه، مهلت یا کارفرما با ایمنی و صداقت درگیر می‌شود، چه چیزی بر چه چیزی مقدم است؟',
    introductionEn: 'Civil engineers sign for people’s lives; one hasty signature on a drawing, minutes, or test can become an accident years later. Engineering ethics is not a slogan but a decision framework: when cost, deadline, or client pressure collides with safety and honesty, what outranks what?',
    conceptualExplanationFa: [
      '**سلسله‌مراتب وظایف**: در آیین‌نامهٔ اخلاق حرفه‌ای مهندسان ایران و NSPE Code of Ethics، اولین وظیفه ایمنی، سلامت و رفاه عمومی است؛ بعد صداقت و بی‌طرفی در گزارش و قضاوت، کار فقط در حوزهٔ صلاحیت، رازداری اطلاعات کارفرما تا جایی که با ایمنی عمومی تعارض ندارد، و رفتار حرفه‌ای با همکاران و جامعه. هیچ دستور کارفرما، فشار مهلت یا منفعت شخصی، امضای کار ناایمن یا خلاف واقع را توجیه نمی‌کند و اگر تعارض حل نشد، مهندس باید موضوع را مستند به مراجع قانونی گزارش کند.',
      '**تعارض منافع و هدیه**: تعارض منافع وقتی است که منفعت شخصی، خانوادگی یا مالی مهندس با قضاوت بی‌طرفانه‌اش ناسازگار شود: نظارت بر اجرای خود یا شرکت همسر، تأیید مصالح فروشنده‌ای که از او هدیه گرفته‌اید، یا طراحی برای پروژه‌ای که در سود آن شریکید بی‌آنکه کارفرما بداند. قاعده ساده است: افشای کتبی به کارفرما و در صورت نیاز کنارکشیدن از تصمیم. هدیهٔ کوچک متعارف با رشوهٔ مؤثر بر تصمیم یکی نیست؛ معیار، اثر بر قضاوت و پنهان‌کاری است و سیاست سازمان و قانون، حد آن را تعیین می‌کند.',
      '**صداقت داده و صلاحیت**: تغییر نتیجهٔ آزمایش، حذف دادهٔ نامطلوب، کپی محاسبهٔ دیگری با نام خود و اغراق در رزومه و صلاحیت، همه شکل‌های بی‌صداقتی حرفه‌ای‌اند. مهندس فقط در حوزه‌ای امضا می‌کند که دانش و تجربه‌اش را دارد؛ ارجاع کار خارج از صلاحیت به متخصص آن حوزه، نشانهٔ ضعف نیست، خودِ اخلاق حرفه‌ای است. خطای خود را هم باید زود و مستند اصلاح کرد؛ پنهان‌کردن خطا معمولاً از خود خطا پرهزینه‌تر می‌شود.',
      '**مسئولیت اجتماعی و محیط زیست**: تصمیم مهندسی فقط سازه نمی‌سازد، شهر و محیط هم می‌سازد: مصرف منابع، پسماند و آلودگی کارگاه، دسترسی افراد کم‌توان، ایمنی عابر و همسایهٔ کارگاه و دوام و نگهداری آینده، بخشی از مسئولیت اجتماعی مهندس است. ارزان‌ترین گزینه‌ای که هزینه‌اش را به جامعه و نسل بعد منتقل می‌کند، لزوماً اقتصادی‌ترین گزینه نیست؛ مهندس باید این هزینه‌ها را در گزارش و پیشنهاد خود آشکار کند تا تصمیم‌گیرنده با چشم باز انتخاب کند.'
    ],
    conceptualExplanationEn: [
      '**Hierarchy of duties**: in Iran’s engineering ethics code and the NSPE Code of Ethics, public safety, health, and welfare come first; then honesty and impartiality in reporting/judgment, working only within competence, client confidentiality where it does not conflict with public safety, and professional conduct toward colleagues and society. No client instruction, deadline pressure, or personal benefit justifies signing unsafe or false work; unresolved conflicts must be documented and reported to legal authorities.',
      '**Conflict of interest and gifts**: a conflict arises when personal, family, or financial interest clashes with impartial judgment — supervising your own or your spouse’s company work, approving materials from a vendor who gifted you, or designing for a project you secretly profit from. The rule is simple: written disclosure to the client and, if needed, recusal. A small customary gift is not a decision-buying bribe; the tests are effect on judgment and secrecy, with organizational policy and law setting limits.',
      '**Data honesty and competence**: altering test results, deleting unfavorable data, copying another’s calculation under your name, and inflating résumé/competence are all professional dishonesty. Sign only within your knowledge and experience; referring work beyond your competence to its specialist is itself professional ethics, not weakness. Correct your own errors early and in writing; hiding an error usually costs more than the error.',
      '**Social and environmental responsibility**: engineering decisions build cities and environments, not only structures — resource use, site waste/pollution, accessibility, pedestrian/neighbor safety, and future durability/maintenance are part of the engineer’s social duty. The cheapest option that shifts cost to society and the next generation is not necessarily the most economical; engineers must surface those costs so decision-makers choose with open eyes.'
    ],
    definitions: [
      {
        termFa: 'اخلاق مهندسی',
        termEn: 'Engineering Ethics',
        defFa: 'مجموعهٔ وظایف حرفه‌ای مهندس در برابر عموم، کارفرما، همکاران و جامعه، فراتر از حداقل قانون.',
        defEn: 'The engineer’s professional duties to public, client, colleagues, and society, beyond the legal minimum.'
      },
      {
        termFa: 'تعارض منافع',
        termEn: 'Conflict of Interest',
        defFa: 'ناسازگاری منفعت شخصی با قضاوت بی‌طرفانهٔ حرفه‌ای که باید افشا و در صورت نیاز با کنارکشیدن رفع شود.',
        defEn: 'Personal interest clashing with impartial professional judgment; disclose and recuse if needed.'
      },
      {
        termFa: 'صلاحیت حرفه‌ای',
        termEn: 'Professional Competence',
        defFa: 'دانش، تجربه و مجوز کافی برای انجام و امضای یک کار مشخص؛ خارج از آن ارجاع لازم است.',
        defEn: 'Sufficient knowledge, experience, and license to do and sign specific work; beyond it, refer out.'
      },
      {
        termFa: 'افشا',
        termEn: 'Disclosure',
        defFa: 'اعلام کتبی تعارض، خطا یا محدودیت به کارفرما/مرجع مربوط پیش از تصمیم یا امضا.',
        defEn: 'Written declaration of a conflict, error, or limitation to the client/authority before deciding or signing.'
      }
    ],
    formulas: [
      {
        nameFa: 'امتیاز وزنی گزینه‌ها (ابزار تصمیم آموزشی)',
        nameEn: 'Weighted Option Score (Teaching Tool)',
        latex: 'S = \\sum_j w_j s_j,\\quad \\sum_j w_j = 1',
        symbolsFa: 'ایمنی عمومی وزن و قید جدا دارد و با امتیاز بالا در هزینه جبران نمی‌شود.',
        symbolsEn: 'Public safety carries its own weight/constraint and is never offset by cost score.'
      },
      {
        nameFa: 'قید تقدم ایمنی',
        nameEn: 'Safety Precedence Constraint',
        latex: '\\text{اگر گزینه ناایمن است} \\Rightarrow \\text{حذف، بدون توجه به } S',
        symbolsFa: 'اول گزینه‌های ناایمن و خلاف قانون حذف می‌شوند، بعد بین بقیه مقایسه می‌شود.',
        symbolsEn: 'Unsafe/unlawful options are eliminated first; only the rest are compared.'
      }
    ],
    units: [
      {
        quantityFa: 'وزن معیار',
        quantityEn: 'Criterion Weight',
        siUnit: 'بدون واحد، جمع ۱',
        noteFa: 'وزن‌ها را پیش از امتیازدهی و مستند تعیین کنید.',
        noteEn: 'Fix and document weights before scoring.'
      },
      {
        quantityFa: 'امتیاز گزینه',
        quantityEn: 'Option Score',
        siUnit: '۰ تا ۱۰ (آموزشی)',
        noteFa: 'ابزار مقایسه است، نه مجوز عبور از ایمنی و قانون.',
        noteEn: 'A comparison aid, never a license to bypass safety/law.'
      }
    ],
    workedExample: {
      titleFa: 'تصمیم اخلاقی با قید ایمنی و امتیاز وزنی',
      titleEn: 'Ethical Decision with Safety Constraint and Weighted Score',
      givenFa: 'دو گزینهٔ اجرای یک اتصال پیشنهاد شده است. گزینهٔ الف ارزان‌تر و سریع‌تر است اما بازرسی ایمنی آن را ناایمن تشخیص داده است. گزینهٔ ب ایمن است و در معیارهای ایمنی (وزن $0.5$)، هزینه ($0.3$) و زمان ($0.2$) به‌ترتیب امتیازهای آموزشی $9$، $7$ و $8$ می‌گیرد. گزینهٔ الف در همان معیارها $4$، $9$ و $6$ می‌گیرد. تصمیم و امتیازها چیست؟',
      givenEn: 'Two connection options are proposed. Option A is cheaper/faster but safety inspection judged it unsafe. Safe option B scores (teaching) safety $9$, cost $7$, time $8$ with weights $0.5/0.3/0.2$. Option A scores $4, 9, 6$. Decision and scores?',
      steps: [
        {
          fa: 'قید تقدم ایمنی: گزینهٔ الف ناایمن است و پیش از امتیازدهی حذف می‌شود.',
          en: 'Safety precedence: option A is unsafe and eliminated before scoring.',
          latex: 'A:\\ \\text{unsafe} \\Rightarrow \\text{eliminated}'
        },
        {
          fa: 'امتیاز وزنی گزینهٔ ب:',
          en: 'Weighted score of option B:',
          latex: 'S_B = 0.5(9)+0.3(7)+0.2(8)=4.5+2.1+1.6=8.2'
        },
        {
          fa: 'امتیاز فرضی الف فقط برای نشان‌دادن اینکه هزینه ناایمنی را جبران نمی‌کند:',
          en: 'Hypothetical A score, only to show cost never offsets unsafety:',
          latex: 'S_A = 0.5(4)+0.3(9)+0.2(6)=2.0+2.7+1.2=5.9'
        }
      ],
      answerFa: 'گزینهٔ ب با امتیاز $8.2$ انتخاب می‌شود و گزینهٔ الف، حتی اگر امتیازش بالاتر بود، به‌علت ناایمنی حذف است؛ ایمنی قید است، نه معیار قابل‌معامله.',
      answerEn: 'Option B ($8.2$) is chosen and option A is eliminated for unsafety even if its score were higher; safety is a constraint, not a tradeable criterion.'
    },
    diagramType: 'const_qc_hse_bell',
    diagramCaptionFa: 'ایمنی عمومی قید اول تصمیم مهندسی است و با هزینه و سرعت معامله نمی‌شود.',
    diagramCaptionEn: 'Public safety is the first constraint on engineering decisions, never traded for cost or speed.',
    commonMistakesFa: [
      'توجیه امضای کار ناایمن یا خلاف واقع با دستور کارفرما یا فشار مهلت.',
      'پنهان‌کردن تعارض منافع و هدیهٔ مؤثر بر تصمیم به‌جای افشای کتبی.',
      'امضا خارج از حوزهٔ صلاحیت و اغراق در رزومه و توانایی.',
      'حذف یا تغییر دادهٔ نامطلوب آزمایش و محاسبه.'
    ],
    commonMistakesEn: [
      'Justifying unsafe/false signatures by client orders or deadline pressure.',
      'Hiding conflicts and decision-affecting gifts instead of written disclosure.',
      'Signing beyond competence and inflating résumé/ability.',
      'Deleting or altering unfavorable test/calculation data.'
    ],
    practicalNotesFa: [
      'در دوراهی اخلاقی: واقعیت‌ها، ذی‌نفعان، قید ایمنی/قانون و گزینه‌ها را مکتوب کنید و بعد تصمیم بگیرید.',
      'تعارض منافع را پیش از تصمیم و کتبی افشا کنید؛ افشای بعد از امضا دیر است.',
      'خطای خود را زود، مستند و با اقدام اصلاحی گزارش کنید.'
    ],
    practicalNotesEn: [
      'In an ethical dilemma, write facts, stakeholders, safety/legal constraints, and options before deciding.',
      'Disclose conflicts in writing before deciding; after signing is too late.',
      'Report your own errors early, documented, with corrective action.'
    ],
    exercises: [
      {
        id: 'gen_eth_ex1',
        questionFa: 'گزینه‌ای در ایمنی ۱۰ (وزن ۰٫۵)، هزینه ۶ (۰٫۳) و زمان ۵ (۰٫۲) امتیاز می‌گیرد؛ امتیاز وزنی چقدر است؟',
        questionEn: 'Option scores safety 10 (w 0.5), cost 6 (0.3), time 5 (0.2); weighted score?',
        solutionFa: '$S=5.0+1.8+1.0=7.8$.',
        solutionEn: '$S=7.8$.',
        solutionLatex: 'S=7.8'
      },
      {
        id: 'gen_eth_ex2',
        questionFa: 'فروشندهٔ مصالح به مهندس ناظر هدیهٔ گران می‌دهد و تأیید محمولهٔ او در پیش است. اقدام حرفه‌ای چیست؟',
        questionEn: 'A materials vendor gives the supervising engineer an expensive gift before a delivery approval. Professional action?',
        solutionFa: 'هدیه را طبق سیاست سازمان و قانون رد یا اعلام می‌کند، تعارض را کتبی افشا می‌کند و در صورت اثر بر بی‌طرفی از تأیید آن محموله کنار می‌کشد.',
        solutionEn: 'Decline or declare the gift per policy/law, disclose the conflict in writing, and recuse from that approval if impartiality is affected.'
      },
      {
        id: 'gen_eth_ex3',
        questionFa: 'کارفرما از مهندس می‌خواهد محاسبهٔ سازه‌ای خارج از صلاحیتش را برای سرعت امضا کند. پاسخ درست چیست؟',
        questionEn: 'A client asks an engineer to sign structural calculations beyond their competence for speed. Correct response?',
        solutionFa: 'امضا نمی‌کند؛ محدودیت صلاحیت را شفاف می‌گوید و کار را به مهندس صلاحیت‌دار ارجاع می‌دهد یا با نظارت و مسئولیت او انجام می‌شود.',
        solutionEn: 'Refuse to sign; state the competence limit transparently and refer the work to a qualified engineer or do it under their responsibility.'
      },
      {
        id: 'gen_eth_ex4',
        questionFa: 'سه ذی‌نفع تصمیم اخلاقی مهندس و وظیفه در برابر هرکدام را بنویسید.',
        questionEn: 'Three stakeholders of an engineering ethical decision and the duty to each.',
        solutionFa: 'عموم: ایمنی و سلامت؛ کارفرما: صداقت، رازداری و منفعت مشروع؛ جامعه و محیط زیست: کاهش آسیب و هزینهٔ منتقل‌شده و اطلاع‌رسانی شفاف.',
        solutionEn: 'Public: safety/health; client: honesty, confidentiality, legitimate interest; society/environment: minimize harm/shifted cost and inform transparently.'
      }
    ],
    summaryFa: 'ایمنی عمومی قید اول، صداقت و صلاحیت و افشای تعارض، ستون‌های اخلاق مهندسی‌اند و با هزینه و مهلت معامله نمی‌شوند.',
    summaryEn: 'Public safety first, plus honesty, competence, and conflict disclosure, are engineering ethics’ pillars — never traded for cost or deadlines.',
    references: [
      'آیین‌نامهٔ اخلاق حرفه‌ای مهندسان و قانون نظام مهندسی و کنترل ساختمان (ایران).',
      'NSPE Code of Ethics for Engineers, National Society of Professional Engineers.',
      'ASCE Code of Ethics, American Society of Civil Engineers.'
    ],
    academicExt: {
      lastReviewedDate: '2026-12-27',
      reviewStatus: 'published',
      version: '1.0-internship-general',
      standardDisclaimerFa: 'محتوای آموزشی با اعداد فرضی و بازحساب مستقل با پایتون؛ برای اجرا، قرارداد و ایمنی واقعی به ویرایش جاری مبحث ۱۲، نشریه ۵۵، اسناد پیمان و آیین‌نامه دانشگاه/نظام مهندسی مراجعه شود.',
      standardDisclaimerEn: 'Teaching content with hypothetical numbers independently recomputed in Python; for real execution, contracts and safety use the current Code Chapter 12, Publication 55, contract documents, and university/engineering-organization regulations.',
      tieredExercises: [
        {
          id: 'gen_eth_t1',
          category: 'conceptual',
          categoryFa: 'تمرین مفهومی',
          categoryEn: 'Conceptual',
          questionFa: 'چرا ایمنی عمومی قید است و نه یک معیار هم‌وزن هزینه؟',
          questionEn: 'Why is public safety a constraint, not a criterion weighted like cost?',
          solutionFa: 'چون جان و سلامت مردم قابل‌جبران با پول و زمان نیست و آیین‌نامه‌های اخلاق آن را وظیفهٔ اول مهندس می‌دانند؛ گزینهٔ ناایمن پیش از مقایسه حذف می‌شود.',
          solutionEn: 'Lives and health cannot be compensated with money/time and ethics codes rank it first; unsafe options are eliminated before comparison.'
        },
        {
          id: 'gen_eth_t2',
          category: 'numerical',
          categoryFa: 'تمرین عددی',
          categoryEn: 'Numerical',
          questionFa: 'امتیاز وزنی گزینه‌ای با ایمنی ۸ (۰٫۵)، هزینه ۸ (۰٫۳) و زمان ۴ (۰٫۲) چقدر است؟',
          questionEn: 'Weighted score: safety 8 (0.5), cost 8 (0.3), time 4 (0.2)?',
          solutionFa: '$S=4.0+2.4+0.8=7.2$.',
          solutionEn: '$S=7.2$.',
          solutionLatex: 'S=7.2'
        },
        {
          id: 'gen_eth_t3',
          category: 'combined',
          categoryFa: 'تمرین ترکیبی',
          categoryEn: 'Combined',
          questionFa: 'مهندس در محاسبهٔ خود خطایی می‌یابد که هزینهٔ پروژه را بالا می‌برد و کارفرما هنوز نمی‌داند. اقدام حرفه‌ای چیست؟',
          questionEn: 'An engineer finds their own error that raises project cost; the client does not know yet. Professional action?',
          solutionFa: 'خطا را زود و مستند به کارفرما اعلام، اثر هزینه و زمان و گزینه‌های اصلاح را شفاف ارائه و مسئولیت را می‌پذیرد؛ پنهان‌کاری تخلف دوم و بزرگ‌تر است.',
          solutionEn: 'Disclose promptly in writing with cost/time effects and correction options, accepting responsibility; concealment is a second, larger violation.'
        },
        {
          id: 'gen_eth_t4',
          category: 'quiz',
          categoryFa: 'کوئیز پایان درس',
          categoryEn: 'End-of-lesson quiz',
          questionFa: 'اولین وظیفهٔ اخلاقی مهندس چیست؟',
          questionEn: 'The engineer’s first ethical duty is?',
          solutionFa: 'در آیین‌نامهٔ اخلاق حرفه‌ای ایران و NSPE، ایمنی عمومی وظیفهٔ اول است.',
          solutionEn: 'In Iran’s ethics code and NSPE, public safety is the first duty.',
          optionsFa: ['کاهش هزینهٔ کارفرما', 'سرعت تحویل پروژه', 'ایمنی و سلامت عمومی', 'رضایت سرپرست مستقیم'],
          optionsEn: ['Reducing client cost', 'Fast project delivery', 'Public safety and health', 'Direct supervisor satisfaction'],
          correctIndex: 2
        }
      ],
      flashcards: [
        {
          id: 'gen_eth_fc1',
          category: 'conceptual',
          frontFa: 'سلسله‌مراتب وظایف اخلاقی؟',
          frontEn: 'Hierarchy of ethical duties?',
          backFa: 'ایمنی عمومی، صداقت، صلاحیت، رازداری مشروط، رفتار حرفه‌ای.',
          backEn: 'Public safety, honesty, competence, conditional confidentiality, professional conduct.'
        },
        {
          id: 'gen_eth_fc2',
          category: 'definition',
          frontFa: 'تعارض منافع و راه‌حلش؟',
          frontEn: 'Conflict of interest and remedy?',
          backFa: 'منفعت شخصی در برابر قضاوت بی‌طرفانه؛ افشای کتبی و در صورت نیاز کنارکشیدن.',
          backEn: 'Personal interest vs. impartial judgment; written disclosure and recusal if needed.'
        },
        {
          id: 'gen_eth_fc3',
          category: 'conceptual',
          frontFa: 'امضا خارج از صلاحیت؟',
          frontEn: 'Signing beyond competence?',
          backFa: 'ممنوع؛ ارجاع به متخصص آن حوزه خودِ اخلاق حرفه‌ای است.',
          backEn: 'Forbidden; referring to the specialist is itself professional ethics.'
        },
        {
          id: 'gen_eth_fc4',
          category: 'formula',
          frontFa: 'امتیاز وزنی گزینه‌ها؟',
          frontEn: 'Weighted option score?',
          backFa: '$S=\\sum w_j s_j$ پس از حذف گزینه‌های ناایمن و خلاف قانون.',
          backEn: '$S=\\sum w_j s_j$ after eliminating unsafe/unlawful options.'
        }
      ],
      crossFacultyLinks: [
        {
          facultyId: 'fac10',
          lessonId: 'f10_contracts_4311',
          labelFa: 'شرایط عمومی نشریه ۴۳۱۱',
          labelEn: 'Pub. 4311 General Conditions',
          relationFa: 'چارچوب قراردادی مسئولیت و ابلاغ در کنار وظیفهٔ اخلاقی.',
          relationEn: 'Contract frame of duties and delivery beside ethical duty.',
          direction: 'application'
        },
        {
          facultyId: 'fac13',
          lessonId: 'eng_esp_transport_cem',
          labelFa: 'مسیر آمادگی ارشد عمران (کد ۱۲۶۴)',
          labelEn: 'Civil M.Sc. Prep Track (Code 1264)',
          relationFa: 'اخلاق و مسئولیت حرفه‌ای در مسیر تحصیلات تکمیلی و پژوهش.',
          relationEn: 'Ethics and professional responsibility in graduate study/research.',
          direction: 'application'
        }
      ]
    }
  },
  f10_general_law_contracts: {
    subtopicId: 'f10_general_law_contracts',
    facultyId: 'fac14',
    code: 'GN-103',
    titleFa: 'دروس عمومی و حرفه‌ای ۳: حقوق مهندسی، قرارداد و نظام مهندسی و پروانهٔ اشتغال (آشنایی)',
    titleEn: 'General & Professional 3: Engineering Law, Contracts & the Engineering Organization/License (Orientation)',
    prerequisitesFa: ['دروس عمومی و حرفه‌ای ۲: اخلاق مهندسی (GN-102)', 'کارآموزی ۳: صورت‌وضعیت مقدماتی (CM-096)'],
    prerequisitesEn: ['General & Professional 2: engineering ethics (GN-102)', 'Internship 3: introductory billing (CM-096)'],
    learningObjectivesFa: [
      'شناخت چارچوب قانون نظام مهندسی و کنترل ساختمان و نقش سازمان نظام مهندسی استان.',
      'آشنایی با پروانهٔ اشتغال، پایه‌ها و صلاحیت‌های طراحی، نظارت و اجرا در حد کلی.',
      'خواندن اسکلت یک قرارداد مهندسی و شرایط عمومی پیمان نشریه ۴۳۱۱ در حد آشنایی، نه مشاورهٔ حقوقی.'
    ],
    learningObjectivesEn: [
      'Know the Construction Engineering Organization law frame and the provincial organization’s role.',
      'Understand the practice license, grades, and design/supervision/execution qualifications in outline.',
      'Read the skeleton of an engineering contract and Pub. 4311 general conditions as orientation, not legal advice.'
    ],
    introductionFa: 'مهندس عمران در خلأ قانونی کار نمی‌کند: پروانه، صلاحیت، قرارداد و مسئولیت امضا همه چارچوب قانونی دارند. این درس در حد آشنایی است و مشاورهٔ حقوقی نیست؛ برای هر پروندهٔ واقعی باید به متن قانون، آیین‌نامهٔ جاری و وکیل یا مشاور حقوقی مراجعه شود.',
    introductionEn: 'Civil engineers do not work in a legal vacuum: license, qualification, contract, and signature liability all have legal frames. This lesson is orientation only, not legal advice; real cases require the current law/regulations and a lawyer or legal adviser.',
    conceptualExplanationFa: [
      '**نظام مهندسی و کنترل ساختمان**: قانون نظام مهندسی و کنترل ساختمان (مصوب ۱۳۷۴ و اصلاحات آن) چارچوب حرفهٔ مهندسی ساختمان در ایران است: سازمان نظام مهندسی ساختمان هر استان، عضویت و پروانهٔ اشتغال، صلاحیت‌های طراحی، محاسبه، نظارت و اجرا، و نظارت بر ساخت‌وساز شهری با شهرداری و وزارت راه و شهرسازی. آیین‌نامه‌های اجرایی و دستورالعمل‌های جاری جزئیات را تعیین می‌کنند و تغییر می‌کنند؛ همیشه ویرایش جاری را از سازمان استان و منابع رسمی بخوانید.',
      '**پروانهٔ اشتغال و پایه‌ها**: فارغ‌التحصیل عمران پس از عضویت و احراز شرایط سابقه و آزمون‌های مقرر، پروانهٔ اشتغال به کار مهندسی می‌گیرد و با سابقه و ارتقای پایه (از پایهٔ سه به دو، یک و ارشد، طبق ضوابط جاری) حدود صلاحیت و ظرفیت کاری‌اش بیشتر می‌شود. امضای طراحی، نظارت یا اجرا بدون پروانه و صلاحیت مربوط، یا واگذاری امضا به دیگری، تخلف انتظامی و مسئولیت حقوقی دارد. جزئیات سابقه، آزمون و ظرفیت را فقط از ضوابط جاری سازمان استان بگیرید؛ این درس عدد و شرط قطعی اعلام نمی‌کند.',
      '**اسکلت قرارداد مهندسی**: هر قرارداد سالم دست‌کم این‌ها را روشن می‌کند: طرف‌ها و نمایندگان مجاز، موضوع و محدودهٔ کار، اسناد و نقشه‌های مبنا، مبلغ و نحوهٔ پرداخت و تعدیل، مدت و برنامه و جریمهٔ تأخیر، تضمین‌ها و سپرده‌ها، تغییر کار و کار اضافی، تحویل موقت و قطعی و دورهٔ تضمین، فسخ و حل اختلاف و مرجع آن. قراردادی که موضوع و مبلغ و مدت مبهم دارد، اختلاف آینده را از روز اول ساخته است؛ پیش از امضا، اسناد را با چک‌لیست و مشاور حقوقی بخوانید.',
      '**شرایط عمومی پیمان نشریه ۴۳۱۱ در حد آشنایی**: در پیمان‌های عمرانی ایران، شرایط عمومی پیمان (نشریه ۴۳۱۱ سازمان برنامه و بودجه) قواعد مشترک کارفرما، مشاور و پیمانکار را می‌دهد: تحویل زمین و تجهیز کارگاه، برنامه و صورت‌جلسه‌ها، صورت‌وضعیت موقت و سپردهٔ حسن انجام کار، تغییر مقادیر و کارهای جدید (از جمله چارچوب مادهٔ ۲۹ برای تغییر مقادیر)، تحویل موقت و قطعی و دورهٔ تضمین. این درس فقط نقشهٔ راه آن است؛ تفسیر ماده‌ها و ادعاها کار دفتر فنی و مشاور حقوقی پیمان است، نه حدس کارگاهی.'
    ],
    conceptualExplanationEn: [
      '**Engineering organization and building control**: the Law of the Construction Engineering Organization and Building Control (enacted 1995/1374 SH, as amended) frames building engineering practice in Iran: provincial engineering organizations, membership and practice licenses, design/calculation/supervision/execution qualifications, and urban construction control with municipalities and the ministry. Executive regulations set changing details; always read the current edition from official/provincial sources.',
      '**Practice license and grades**: after membership and meeting experience/examination requirements, civil graduates obtain an engineering practice license; grade promotion (grade 3 to 2, 1, and senior, per current rules) expands qualification scope and work capacity. Signing design/supervision/execution without the relevant license/qualification, or lending one’s signature, brings disciplinary and legal liability. Take exact experience/exam/capacity rules only from current provincial regulations; this lesson states no fixed numbers.',
      '**Engineering contract skeleton**: a sound contract clarifies at least: parties/authorized representatives, subject and scope, basis documents/drawings, price/payment/escalation, duration/schedule/delay damages, guarantees/retention, variations/extra work, provisional/final handover and defects period, termination and dispute resolution/forum. Vague subject, price, or duration builds the future dispute on day one; read documents with a checklist and legal adviser before signing.',
      '**Pub. 4311 general conditions, orientation only**: in Iranian public works, the general conditions (Publication 4311) set shared employer/consultant/contractor rules: site handover and mobilization, schedule and minutes, interim billing and retention, quantity variation and new work (including the Clause 29 frame for quantity changes), provisional/final handover, and defects period. This lesson is only a roadmap; interpreting clauses and claims belongs to the technical office and contract legal adviser, not site guessing.'
    ],
    definitions: [
      {
        termFa: 'سازمان نظام مهندسی ساختمان',
        termEn: 'Construction Engineering Organization',
        defFa: 'تشکل حرفه‌ای قانونی مهندسان ساختمان در هر استان؛ مرجع عضویت، پروانه و نظارت انتظامی حرفه.',
        defEn: 'Statutory professional body of building engineers in each province; membership, licensing, and discipline.'
      },
      {
        termFa: 'پروانهٔ اشتغال',
        termEn: 'Practice License',
        defFa: 'مجوز قانونی انجام و امضای خدمات مهندسی در صلاحیت و پایهٔ مشخص.',
        defEn: 'Legal permit to perform and sign engineering services within a stated qualification and grade.'
      },
      {
        termFa: 'شرایط عمومی پیمان (۴۳۱۱)',
        termEn: 'General Conditions (Pub. 4311)',
        defFa: 'قواعد مشترک پیمان‌های عمرانی ایران دربارهٔ تعهدات، پرداخت، تغییر و تحویل کار.',
        defEn: 'Shared rules of Iranian public-works contracts on duties, payment, variation, and handover.'
      },
      {
        termFa: 'تحویل موقت و قطعی',
        termEn: 'Provisional & Final Handover',
        defFa: 'تحویل کار پس از اتمام و رفع نقص‌های اساسی (موقت) و پس از دورهٔ تضمین و رفع نقص نهایی (قطعی).',
        defEn: 'Handover after completion/major-defect repair (provisional) and after the defects period/final repair (final).'
      }
    ],
    formulas: [
      {
        nameFa: 'درصد تغییر مقدار یک ردیف',
        nameEn: 'Item Quantity Change Percent',
        latex: '\\Delta Q\\% = \\frac{Q_{\\text{new}} - Q_{\\text{contract}}}{Q_{\\text{contract}}} \\times 100\\%',
        symbolsFa: 'چارچوب مجاز تغییر مقادیر از اسناد پیمان خوانده می‌شود (در ۴۳۱۱ مادهٔ ۲۹).',
        symbolsEn: 'Allowed variation frame comes from contract documents (Clause 29 in 4311).'
      },
      {
        nameFa: 'مبلغ ردیف پس از تغییر مقدار',
        nameEn: 'Item Amount After Variation',
        latex: 'A_{\\text{new}} = Q_{\\text{new}} \\times p',
        symbolsFa: 'با بهای واحد پیمان، مگر کار جدید که بهای آن طبق پیمان تعیین می‌شود.',
        symbolsEn: 'At contract unit rate, unless new work priced per contract rules.'
      }
    ],
    units: [
      {
        quantityFa: 'مقدار ردیف',
        quantityEn: 'Item Quantity',
        siUnit: 'واحد ردیف (m³, kg, ...)',
        noteFa: 'تغییر مقدار با همان واحد و قواعد اندازه‌گیری پیمان سنجیده می‌شود.',
        noteEn: 'Variation measured in the same unit/rules as the contract.'
      },
      {
        quantityFa: 'مبلغ',
        quantityEn: 'Amount',
        siUnit: 'ریال (Rial)',
        noteFa: 'اعداد این درس فرضی آموزشی‌اند.',
        noteEn: 'Numbers here are teaching-hypothetical.'
      },
      {
        quantityFa: 'مهلت قراردادی',
        quantityEn: 'Contract Deadline',
        siUnit: 'روز/ماه',
        noteFa: 'از تاریخ ابلاغ یا تحویل ثبت‌شده شمرده می‌شود.',
        noteEn: 'Counted from recorded delivery/handover dates.'
      }
    ],
    workedExample: {
      titleFa: 'بررسی تغییر مقدار یک ردیف پیمان (مثال آموزشی)',
      titleEn: 'Checking a Contract Item Quantity Variation (Teaching Example)',
      givenFa: 'مقدار پیمانی ردیفی $100\\;\\text{m}^3$ و مقدار اجراشدهٔ جدید $118\\;\\text{m}^3$ است و بهای واحد فرضی $850{,}000$ ریال بر مترمکعب است. درصد تغییر و مبلغ جدید ردیف چقدر است و چه سندی برای پرداخت آن لازم است؟',
      givenEn: 'Contract quantity is $100$ m³, new executed quantity $118$ m³, hypothetical unit rate $850{,}000$ Rial/m³. Percent change, new item amount, and what document payment needs?',
      steps: [
        {
          fa: 'درصد تغییر مقدار:',
          en: 'Percent quantity change:',
          latex: '\\Delta Q\\% = \\frac{118-100}{100}\\times100 = 18\\%'
        },
        {
          fa: 'مبلغ جدید ردیف با بهای فرضی:',
          en: 'New item amount at hypothetical rate:',
          latex: 'A_{\\text{new}} = 118 \\times 850{,}000 = 100{,}300{,}000\\;\\text{Rial}'
        },
        {
          fa: 'سند لازم: دستورکار/صورت‌جلسهٔ تغییر و اندازه‌گیری مستند و بررسی چارچوب مجاز پیمان (در ۴۳۱۱، مادهٔ ۲۹) پیش از ورود به صورت‌وضعیت.',
          en: 'Required: variation instruction/minutes, documented measurement, and checking the contract’s allowed frame (Clause 29 in 4311) before billing.',
          latex: '\\Delta Q = 18\\%'
        }
      ],
      answerFa: 'تغییر مقدار $18\\%$ و مبلغ ردیف با بهای فرضی $100{,}300{,}000$ ریال است؛ پرداخت آن فقط با سند تغییر و در چارچوب اسناد همان پیمان مجاز است و این مثال مشاورهٔ حقوقی نیست.',
      answerEn: 'Quantity change is $18\\%$ and the item amount at the hypothetical rate is $100{,}300{,}000$ Rial; payment requires variation documents within that contract’s frame, and this example is not legal advice.'
    },
    diagramType: 'const_takeoff_frame',
    diagramCaptionFa: 'از مقدار پیمانی تا تغییر مقدار مستند و صورت‌وضعیت؛ سند، شرط پرداخت است.',
    diagramCaptionEn: 'From contract quantity to documented variation and billing; documents condition payment.',
    commonMistakesFa: [
      'امضا بدون پروانه و صلاحیت مربوط یا واگذاری امضا به دیگری.',
      'امضای قرارداد با موضوع، مبلغ یا مدت مبهم و بدون مشاور حقوقی.',
      'اجرای کار اضافی بدون دستورکار و امید پرداخت بر اساس قول شفاهی.',
      'تفسیر ماده‌های پیمان از حافظه به‌جای متن اسناد و مشاور حقوقی.'
    ],
    commonMistakesEn: [
      'Signing without the relevant license/qualification or lending one’s signature.',
      'Signing contracts with vague subject, price, or duration and no legal adviser.',
      'Executing extra work without an instruction, hoping verbal promises pay.',
      'Interpreting contract clauses from memory instead of documents and legal advice.'
    ],
    practicalNotesFa: [
      'جزئیات پروانه، پایه و ظرفیت را فقط از ضوابط جاری سازمان نظام مهندسی استان بگیرید.',
      'پیش از امضای هر قرارداد، اسکلت آن را با چک‌لیست و مشاور حقوقی بخوانید.',
      'این درس آشنایی است؛ برای پروندهٔ واقعی به قانون جاری و وکیل مراجعه کنید.'
    ],
    practicalNotesEn: [
      'Take license/grade/capacity details only from current provincial organization rules.',
      'Read every contract skeleton with a checklist and legal adviser before signing.',
      'This lesson is orientation; real cases need current law and a lawyer.'
    ],
    exercises: [
      {
        id: 'gen_law_ex1',
        questionFa: 'مقدار ردیفی از $200$ به $170$ واحد کم شده است؛ درصد تغییر چقدر است؟',
        questionEn: 'An item quantity fell from $200$ to $170$ units; percent change?',
        solutionFa: '$\\Delta Q\\%=(170-200)/200\\times100=-15\\%$؛ کاهش ۱۵ درصدی.',
        solutionEn: '$\\Delta Q\\%=-15\\%$.',
        solutionLatex: '\\Delta Q\\%=-15\\%'
      },
      {
        id: 'gen_law_ex2',
        questionFa: 'شش جزء اسکلت قرارداد مهندسی را نام ببرید.',
        questionEn: 'Name six parts of an engineering contract skeleton.',
        solutionFa: 'طرف‌ها، موضوع و محدوده، اسناد مبنا، مبلغ و پرداخت، مدت و جریمهٔ تأخیر، تضمین‌ها، تغییر کار، تحویل و تضمین، فسخ و حل اختلاف (شش مورد کافی است).',
        solutionEn: 'Parties, subject/scope, basis documents, price/payment, duration/delay damages, guarantees, variations, handover/defects, termination/disputes (any six).'
      },
      {
        id: 'gen_law_ex3',
        questionFa: 'چرا واگذاری امضای مهندسی به دیگری تخلف است؟',
        questionEn: 'Why is lending an engineering signature a violation?',
        solutionFa: 'چون امضا یعنی مسئولیت قانونی و حرفه‌ایِ کنترل و صحت کار؛ امضاکنندهٔ صوری نه کار را کنترل کرده و نه پاسخ‌گوی واقعی آن است و ایمنی عمومی و اعتماد کارفرما آسیب می‌بیند.',
        solutionEn: 'A signature means legal/professional responsibility for checking and correctness; a nominal signer neither checked the work nor truly answers for it, harming public safety and client trust.'
      },
      {
        id: 'gen_law_ex4',
        questionFa: 'تفاوت تحویل موقت و قطعی چیست؟',
        questionEn: 'Provisional vs. final handover?',
        solutionFa: 'موقت پس از اتمام کار و رفع نقص‌های اساسی و آغاز دورهٔ تضمین است؛ قطعی پس از پایان دورهٔ تضمین و رفع نقص‌های دوره و تسویهٔ نهایی انجام می‌شود.',
        solutionEn: 'Provisional follows completion/major-defect repair and starts the defects period; final follows that period, defect repair, and final settlement.'
      }
    ],
    summaryFa: 'پروانه و صلاحیت، اسکلت قرارداد و نقشهٔ راه نشریه ۴۳۱۱ چارچوب قانونی کار مهندس است؛ جزئیات و پروندهٔ واقعی با قانون جاری و مشاور حقوقی است.',
    summaryEn: 'License/qualification, contract skeleton, and the Pub. 4311 roadmap frame engineering work legally; details and real cases belong to current law and legal advisers.',
    references: [
      'قانون نظام مهندسی و کنترل ساختمان (مصوب ۱۳۷۴) و آیین‌نامه‌های اجرایی جاری.',
      'نشریه ۴۳۱۱ سازمان برنامه و بودجه: شرایط عمومی پیمان.',
      'آیین‌نامهٔ اخلاق حرفه‌ای مهندسان (ایران).'
    ],
    academicExt: {
      lastReviewedDate: '2026-12-27',
      reviewStatus: 'published',
      version: '1.0-internship-general',
      standardDisclaimerFa: 'محتوای آموزشی با اعداد فرضی و بازحساب مستقل با پایتون؛ برای اجرا، قرارداد و ایمنی واقعی به ویرایش جاری مبحث ۱۲، نشریه ۵۵، اسناد پیمان و آیین‌نامه دانشگاه/نظام مهندسی مراجعه شود.',
      standardDisclaimerEn: 'Teaching content with hypothetical numbers independently recomputed in Python; for real execution, contracts and safety use the current Code Chapter 12, Publication 55, contract documents, and university/engineering-organization regulations.',
      tieredExercises: [
        {
          id: 'gen_law_t1',
          category: 'conceptual',
          categoryFa: 'تمرین مفهومی',
          categoryEn: 'Conceptual',
          questionFa: 'چرا این درس مشاورهٔ حقوقی نیست و مرز آن کجاست؟',
          questionEn: 'Why is this lesson not legal advice, and where is its boundary?',
          solutionFa: 'چون قانون و آیین‌نامه تغییر می‌کنند و هر پرونده سند و واقعیت خاص خود را دارد؛ درس فقط چارچوب و سؤال‌های درست را می‌دهد و تصمیم حقوقی با متن جاری و وکیل است.',
          solutionEn: 'Law/regulations change and each case has its own documents/facts; the lesson gives only the frame and right questions, legal decisions need current texts and a lawyer.'
        },
        {
          id: 'gen_law_t2',
          category: 'numerical',
          categoryFa: 'تمرین عددی',
          categoryEn: 'Numerical',
          questionFa: 'مقدار ردیفی از $80$ به $92$ واحد رسیده است؛ درصد تغییر چقدر است؟',
          questionEn: 'Item quantity rose $80\\to92$ units; percent change?',
          solutionFa: '$\\Delta Q\\%=(92-80)/80\\times100=15\\%$.',
          solutionEn: '$\\Delta Q\\%=15\\%$.',
          solutionLatex: '\\Delta Q\\%=15\\%'
        },
        {
          id: 'gen_law_t3',
          category: 'combined',
          categoryFa: 'تمرین ترکیبی',
          categoryEn: 'Combined',
          questionFa: 'پیمانکار کار اضافی را با قول شفاهی کارفرما اجرا کرده و حالا پرداخت نمی‌شود. درس قراردادی چیست؟',
          questionEn: 'A contractor executed extra work on a verbal promise and now is not paid. Contract lesson?',
          solutionFa: 'کار اضافی باید پیش از اجرا دستورکار و صورت‌جلسه و تعیین تکلیف بهای آن را داشته باشد؛ قول شفاهی در اختلاف، سند پرداخت نیست.',
          solutionEn: 'Extra work needs an instruction, minutes, and price determination before execution; verbal promises are not payment evidence in disputes.'
        },
        {
          id: 'gen_law_t4',
          category: 'quiz',
          categoryFa: 'کوئیز پایان درس',
          categoryEn: 'End-of-lesson quiz',
          questionFa: 'مرجع عضویت و پروانهٔ اشتغال مهندسان ساختمان در هر استان چیست؟',
          questionEn: 'Who handles building engineers’ membership and practice license in each province?',
          solutionFa: 'سازمان نظام مهندسی ساختمان استان مرجع عضویت، پروانه و نظارت انتظامی حرفه است.',
          solutionEn: 'The provincial organization handles membership, licensing, and professional discipline.',
          optionsFa: ['کارفرمای پروژه', 'دانشگاه محل تحصیل', 'شهرداری', 'سازمان نظام مهندسی ساختمان استان'],
          optionsEn: ['Project employer', 'Home university', 'Municipality', 'Provincial Construction Engineering Organization'],
          correctIndex: 3
        }
      ],
      flashcards: [
        {
          id: 'gen_law_fc1',
          category: 'definition',
          frontFa: 'پروانهٔ اشتغال چیست؟',
          frontEn: 'What is a practice license?',
          backFa: 'مجوز قانونی انجام و امضای خدمات مهندسی در صلاحیت و پایهٔ مشخص.',
          backEn: 'Legal permit to perform/sign engineering services within stated qualification/grade.'
        },
        {
          id: 'gen_law_fc2',
          category: 'conceptual',
          frontFa: 'اسکلت قرارداد؟',
          frontEn: 'Contract skeleton?',
          backFa: 'طرف‌ها، موضوع، اسناد، مبلغ و پرداخت، مدت، تضمین، تغییر، تحویل، فسخ و حل اختلاف.',
          backEn: 'Parties, subject, documents, price/payment, duration, guarantees, variations, handover, termination/disputes.'
        },
        {
          id: 'gen_law_fc3',
          category: 'formula',
          frontFa: 'درصد تغییر مقدار؟',
          frontEn: 'Quantity change percent?',
          backFa: '$\\Delta Q\\%=(Q_{\\text{new}}-Q_{\\text{contract}})/Q_{\\text{contract}}\\times100\\%$.',
          backEn: '$\\Delta Q\\%=(Q_{\\text{new}}-Q_{\\text{contract}})/Q_{\\text{contract}}\\times100\\%$.'
        },
        {
          id: 'gen_law_fc4',
          category: 'conceptual',
          frontFa: 'نشریه ۴۳۱۱ چیست؟',
          frontEn: 'What is Publication 4311?',
          backFa: 'شرایط عمومی پیمان‌های عمرانی ایران؛ این درس فقط نقشهٔ راه آن است.',
          backEn: 'General conditions of Iranian public-works contracts; this lesson is only its roadmap.'
        }
      ],
      crossFacultyLinks: [
        {
          facultyId: 'fac10',
          lessonId: 'f10_contracts_4311',
          labelFa: 'شرایط عمومی نشریه ۴۳۱۱ و EPC',
          labelEn: 'Pub. 4311 General Conditions & EPC',
          relationFa: 'عمق قراردادی و ماده‌های پیمان در این درس است.',
          relationEn: 'Contract depth and clauses live there.',
          direction: 'application'
        },
        {
          facultyId: 'fac10',
          lessonId: 'f10_billing',
          labelFa: 'صورت‌وضعیت موقت و ماده ۲۹',
          labelEn: 'Interim Billing (IPC) & Clause 29',
          relationFa: 'تغییر مقادیر و پرداخت در عمل صورت‌وضعیت.',
          relationEn: 'Quantity variation and payment in billing practice.',
          direction: 'application'
        }
      ]
    }
  }
};
