import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Compass,
  HelpCircle,
  Lightbulb,
  Play,
  ShieldAlert,
  Sparkles,
  Wrench,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import {
  MASTERY_LEVEL_MAP,
  PLACEMENT_SKILL_DOMAINS,
  type PlacementQuestionSpec,
  type PlacementSkillDomain,
} from '../../data/journey/journey_mastery_catalog';
import {
  appendMasteryEvidence,
  appendMistakeEntry,
  evaluateAdaptivePlacement,
  isSuspectedGuess,
  pickNextAdaptiveQuestion,
  type AdaptivePlacementAnswer,
  type AdaptivePlacementReport,
  type MasteryNotebookStore,
} from '../../lib/journey/mastery_engine';
import { useJourneyOwner } from './useJourneyOwner';
import { readPlacement, placementKey } from '../../lib/journey/session_draft';
import { removeSafe, saveValidatedJson } from '../../platform/storage/safe_storage';
import { RichMathText } from '../lesson/TextbookMath';

export interface AdaptivePlacementRunnerProps {
  langMode: LangMode;
  store: MasteryNotebookStore;
  onComplete: (report: AdaptivePlacementReport, nextStore: MasteryNotebookStore) => void;
  onCancel: () => void;
  onLaunchRemedialMission: (missionId: string) => void;
  onLaunchInteractiveLab: (exerciseId: string) => void;
}

interface ActiveStep {
  domainIndex: number;
  domain: PlacementSkillDomain;
  question: PlacementQuestionSpec;
}

function findNextAdaptiveStep(
  answers: AdaptivePlacementAnswer[]
): ActiveStep | null {
  for (let idx = 0; idx < PLACEMENT_SKILL_DOMAINS.length; idx++) {
    const domain = PLACEMENT_SKILL_DOMAINS[idx];
    const domainAnswers = answers.filter((a) => a.skillId === domain.skillId);
    const nextQ = pickNextAdaptiveQuestion(domain, domainAnswers);
    if (nextQ) {
      return { domainIndex: idx, domain, question: nextQ };
    }
  }
  return null;
}

export const AdaptivePlacementRunner: React.FC<AdaptivePlacementRunnerProps> = ({
  langMode,
  store,
  onComplete,
  onCancel,
  onLaunchRemedialMission,
  onLaunchInteractiveLab,
}) => {
  const fa = langMode !== 'en';
  const i = fa ? 0 : 1;
  const t = (a: string, b: string) => (fa ? a : b);
  const n = (v: number) => v.toLocaleString(fa ? 'fa-IR' : 'en');
  const BackArrow = fa ? ArrowRight : ArrowLeft;

  const owner = useJourneyOwner();
  const [resume] = useState(() => readPlacement(owner));
  const [answers, setAnswers] = useState<AdaptivePlacementAnswer[]>(resume?.answers ?? []);
  const [selectedOption, setSelectedOption] = useState<number | null>(resume?.selectedOption ?? null);
  const [hintRevealed, setHintRevealed] = useState(resume?.hintRevealed ?? false);
  const [lastFeedback, setLastFeedback] = useState<{
    step: ActiveStep;
    answer: AdaptivePlacementAnswer;
    chosenIndex: number;
  } | null>(() => {
    const step = findNextAdaptiveStep(answers);
    return step && resume?.feedback && step.question.id === resume.feedback.answer.questionId
      ? { step, ...resume.feedback } : null;
  });
  const [finalReport, setFinalReport] = useState<AdaptivePlacementReport | null>(null);

  const [saveError, setSaveError] = useState(false);
  React.useLayoutEffect(() => {
    if (finalReport) return;
    const feedback = lastFeedback && { answer: lastFeedback.answer, chosenIndex: lastFeedback.chosenIndex };
    setSaveError(!saveValidatedJson(placementKey(owner), { answers, selectedOption, hintRevealed, feedback }));
  }, [answers, selectedOption, hintRevealed, lastFeedback, finalReport, owner]);
  const cancel = () => { removeSafe(placementKey(owner)); onCancel(); };

  const questionStartRef = useRef<number>(Date.now());
  const activeStep = useMemo(() => findNextAdaptiveStep(answers), [answers]);

  useEffect(() => {
    if (activeStep && !lastFeedback) {
      questionStartRef.current = Date.now();
    }
  }, [activeStep?.question.id, lastFeedback]);

  const domainMap = useMemo(
    () =>
      Object.fromEntries(PLACEMENT_SKILL_DOMAINS.map((d) => [d.skillId, d])) as Record<
        string,
        PlacementSkillDomain
      >,
    []
  );

  const finalizePlacement = (allAnswers: AdaptivePlacementAnswer[]) => {
    const report = evaluateAdaptivePlacement(allAnswers, PLACEMENT_SKILL_DOMAINS);
    const nowIso = new Date().toISOString();
    let nextStore: MasteryNotebookStore = {
      ...store,
      lastPlacementAt: nowIso,
    };

    for (const ans of allAnswers) {
      const domain = domainMap[ans.skillId];
      const question = domain?.questions.find((q) => q.id === ans.questionId);
      if (!domain || !question) continue;

      nextStore = appendMasteryEvidence(nextStore, {
        skillId: domain.skillId,
        missionId: domain.missionId,
        itemKey: question.id,
        ok: ans.ok,
        hintUsed: ans.hintUsed,
        elapsedMs: ans.elapsedMs,
        suspectedGuess: ans.suspectedGuess,
        isFreshItem: true,
        source: 'placement',
        answeredAt: nowIso,
      });

      if (!ans.ok) {
        const res = appendMistakeEntry(nextStore, {
          skillId: domain.skillId,
          missionId: domain.missionId,
          slot: question.tier - 1,
          questionId: question.id,
          prompt: question.prompt[i],
          category: question.likelyErrorCategory,
          studentClassified: false,
          remedialMissionId: domain.missionId,
          remedialExerciseId: domain.interactiveExerciseId,
          lessonUrl: domain.lessonUrl,
          createdAt: nowIso,
        });
        nextStore = res.store;
      }
    }

    setFinalReport(report);
    onComplete(report, nextStore);
    removeSafe(placementKey(owner));
  };

  const handleSubmitAnswer = () => {
    if (!activeStep || selectedOption === null || lastFeedback) return;
    const elapsedMs = Math.max(100, Date.now() - questionStartRef.current);
    const ok = selectedOption === activeStep.question.correctIndex;
    const suspectedGuess = isSuspectedGuess(elapsedMs, activeStep.question.expectedMinMs);

    const record: AdaptivePlacementAnswer = {
      skillId: activeStep.domain.skillId,
      questionId: activeStep.question.id,
      tier: activeStep.question.tier,
      ok,
      hintUsed: hintRevealed,
      elapsedMs,
      suspectedGuess,
    };

    setLastFeedback({ step: activeStep, answer: record, chosenIndex: selectedOption });
  };

  const handleContinueAfterFeedback = () => {
    if (!lastFeedback) return;
    const nextAnswers = [...answers, lastFeedback.answer];
    setAnswers(nextAnswers);
    setSelectedOption(null);
    setHintRevealed(false);
    setLastFeedback(null);

    const upcoming = findNextAdaptiveStep(nextAnswers);
    if (!upcoming) {
      finalizePlacement(nextAnswers);
    }
  };

  const handleFinishEarly = () => {
    const merged = lastFeedback ? [...answers, lastFeedback.answer] : answers;
    setLastFeedback(null);
    finalizePlacement(merged);
  };

  if (finalReport) {
    const placedCount = finalReport.skills.filter((s) => s.verdict === 'placed').length;
    const weakCount = finalReport.weakPrerequisiteIds.length;
    const assessCount = finalReport.skills.filter(
      (s) => s.verdict === 'needs_more_assessment'
    ).length;

    return (
      <section className="trip-panel trip-m4-placement" data-testid="adaptive-placement-report">
        <div className="trip-m4-placement-head">
          <div>
            <span className="trip-m4-kicker">
              <Sparkles size={15} aria-hidden="true" />
              <span>{t('گزارش تعیین سطح تطبیقی', 'Adaptive Placement Report')}</span>
            </span>
            <h2>
              {t(
                'نتیجهٔ سنجش چندپرسشی و نقشهٔ پیش‌نیازها',
                'Multi-Question Diagnostic & Prerequisite Map'
              )}
            </h2>
            <p className="trip-map-sub">
              {t(
                'تک‌پاسخ، پاسخ حدسی یا پاسخ با راهنما هرگز باعث عبور اشتباه از مهارت نمی‌شود. امتیاز XP معیار تسلط نیست و «تسلط پایدار» پس از مرور مستقل ۲۴ ساعته ثبت می‌شود.',
                'A single answer, fast guess, or hinted solve never falsely skips a skill. XP alone never grants mastery; Durable Mastery unlocks after >=24h independent review.'
              )}
            </p>
          </div>
          <button
            type="button"
            className="trip-ilab-back"
            data-testid="placement-close-report"
            onClick={cancel}
          >
            <BackArrow size={17} aria-hidden="true" />
            <span>{t('بازگشت به داشبورد تسلط', 'Back to Mastery Hub')}</span>
          </button>
        </div>

        <div className="trip-m4-kpi-row">
          <div className="trip-m4-kpi ok">
            <strong className="tabular-nums">{n(placedCount)}</strong>
            <span>{t('مهارت تأییدشده', 'Skills confirmed')}</span>
          </div>
          <div className="trip-m4-kpi warn">
            <strong className="tabular-nums">{n(weakCount)}</strong>
            <span>{t('پیش‌نیاز ضعیف شناسایی‌شده', 'Weak prerequisites')}</span>
          </div>
          <div className="trip-m4-kpi info">
            <strong className="tabular-nums">{n(assessCount)}</strong>
            <span>{t('نیاز به سنجش بیشتر', 'Needs more assessment')}</span>
          </div>
        </div>

        {finalReport.weakPrerequisiteIds.length > 0 && (
          <div
            className="trip-m4-prereq-alert"
            role="status"
            data-testid="placement-weak-prereq-banner"
          >
            <ShieldAlert size={20} aria-hidden="true" />
            <div>
              <strong>
                {t(
                  'پیش‌نیازهای ضعیف شناسایی شدند — اول این‌ها را تقویت کن:',
                  'Weak prerequisites detected — reinforce these first:'
                )}
              </strong>
              <p>
                {finalReport.weakPrerequisiteIds
                  .map((id) => domainMap[id]?.title[i] ?? id)
                  .join(' · ')}
              </p>
            </div>
          </div>
        )}

        <div className="trip-m4-report-grid">
          {finalReport.skills.map((skillReport) => {
            const domain = domainMap[skillReport.skillId];
            if (!domain) return null;
            const levelSpec = MASTERY_LEVEL_MAP[skillReport.recommendedLevel];
            const verdictMeta = {
              placed: {
                cls: 'placed',
                label: t('تأیید تسلط عملی (قابل عبور)', 'Confirmed (Placed Out)'),
              },
              weak_prerequisite: {
                cls: 'weak',
                label: t('پیش‌نیاز ضعیف', 'Weak Prerequisite'),
              },
              needs_practice: {
                cls: 'practice',
                label: t('نیاز به تمرین هدفمند', 'Needs Practice'),
              },
              needs_more_assessment: {
                cls: 'assess',
                label: t('نیاز به سنجش بیشتر', 'Needs More Assessment'),
              },
            }[skillReport.verdict];

            return (
              <article
                key={domain.skillId}
                className={`trip-m4-report-card ${verdictMeta.cls}`}
                data-testid={`placement-skill-result-${domain.skillId}`}
              >
                <div className="trip-m4-report-top">
                  <h3>{domain.title[i]}</h3>
                  <span className={`trip-m4-verdict-pill ${verdictMeta.cls}`}>
                    {verdictMeta.label}
                  </span>
                </div>

                <div className="trip-m4-meta-chips tabular-nums">
                  <span>{levelSpec.label[i]}</span>
                  <span>
                    {t(
                      `${n(skillReport.independentCorrectCount)} از ${n(skillReport.answeredCount)} پاسخ مستقل`,
                      `${skillReport.independentCorrectCount}/${skillReport.answeredCount} independent`
                    )}
                  </span>
                  {skillReport.guessedCount > 0 && (
                    <span className="warn">
                      {t(
                        `${n(skillReport.guessedCount)} پاسخ حدسی/سریع`,
                        `${skillReport.guessedCount} fast guess`
                      )}
                    </span>
                  )}
                  {skillReport.hintedCount > 0 && (
                    <span className="warn">
                      {t(
                        `${n(skillReport.hintedCount)} با راهنما`,
                        `${skillReport.hintedCount} with hint`
                      )}
                    </span>
                  )}
                </div>

                <p className="trip-m4-report-desc">
                  {fa ? skillReport.summaryFa : skillReport.summaryEn}
                </p>

                <div className="trip-m4-card-actions">
                  <button
                    type="button"
                    className="trip-m4-btn primary"
                    onClick={() => onLaunchRemedialMission(domain.missionId)}
                  >
                    <Wrench size={15} aria-hidden="true" />
                    <span>{t('شروع تمرین جبرانی', 'Start Remedial Practice')}</span>
                  </button>
                  {domain.interactiveExerciseId && (
                    <button
                      type="button"
                      className="trip-m4-btn"
                      onClick={() => onLaunchInteractiveLab(domain.interactiveExerciseId!)}
                    >
                      <Play size={14} aria-hidden="true" />
                      <span>{t('آزمایشگاه تعاملی', 'Interactive Lab')}</span>
                    </button>
                  )}
                  <a className="trip-m4-btn link" href={domain.lessonUrl}>
                    <span>{t('درس دانشگاه', 'University Lesson')}</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  const displayedStep = lastFeedback?.step ?? activeStep;
  if (!displayedStep) {
    return null;
  }

  const { domain, domainIndex, question } = displayedStep;
  const domainAnswerCount = answers.filter((a) => a.skillId === domain.skillId).length;
  const options = question.options[i];

  return (
    <section className="trip-panel trip-m4-placement" data-testid="adaptive-placement-runner">
      {saveError && <p role="alert">{t('ذخیرهٔ جلسه انجام نشد.', 'Session could not be saved.')}</p>}
      <div className="trip-m4-placement-head">
        <div>
          <span className="trip-m4-kicker">
            <Compass size={15} aria-hidden="true" />
            <span>
              {t(
                `سنجش تطبیقی · مهارت ${n(domainIndex + 1)} از ${n(PLACEMENT_SKILL_DOMAINS.length)}`,
                `Adaptive Diagnostic · Skill ${domainIndex + 1} of ${PLACEMENT_SKILL_DOMAINS.length}`
              )}
            </span>
          </span>
          <h2>{domain.title[i]}</h2>
        </div>

        <div className="trip-m4-placement-controls">
          <button
            type="button"
            className="trip-m4-btn"
            data-testid="placement-finish-early"
            onClick={handleFinishEarly}
          >
            <span>{t('پایان و مشاهدهٔ نتیجه تا اینجا', 'Finish & view results so far')}</span>
          </button>
          <button
            type="button"
            className="trip-ilab-back"
            onClick={cancel}
          >
            <BackArrow size={17} aria-hidden="true" />
            <span>{t('انصراف', 'Cancel')}</span>
          </button>
        </div>
      </div>

      {/* Domain Progress Dots */}
      <div className="trip-m4-domain-bar" aria-label={t('پیشرفت مهارت‌ها', 'Skill progress')}>
        {PLACEMENT_SKILL_DOMAINS.map((d, idx) => {
          const isCurrent = idx === domainIndex;
          const isDone = idx < domainIndex;
          return (
            <div
              key={d.skillId}
              className={`trip-m4-domain-step${isCurrent ? ' current' : ''}${isDone ? ' done' : ''}`}
            >
              <span className="tabular-nums">{n(idx + 1)}</span>
              <strong>{d.title[i]}</strong>
            </div>
          );
        })}
      </div>

      <div className="trip-m4-question-box">
        <div className="trip-m4-question-meta">
          <span className="trip-m4-tier-pill">{question.tierLabel[i]}</span>
          <span className="trip-m4-tier-note tabular-nums">
            {t(
              `پرسش ${n(domainAnswerCount + 1)} این مهارت · بدون پرش با تک‌پاسخ`,
              `Question ${domainAnswerCount + 1} for this skill · No single-answer skip`
            )}
          </span>
        </div>

        <h3 className="trip-m4-question-prompt uni-prose">
          <RichMathText text={question.prompt[i]} />
        </h3>

        <div className="trip-m4-options" role="radiogroup" aria-label={t('گزینه‌های پاسخ', 'Answer choices')}>
          {options.map((optText, idx) => {
            const isSelected = selectedOption === idx;
            const isCorrectChoice = Boolean(lastFeedback && idx === question.correctIndex);
            const isWrongChosen = Boolean(
              lastFeedback && idx === lastFeedback.chosenIndex && !lastFeedback.answer.ok
            );
            return (
              <button
                key={idx}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={Boolean(lastFeedback)}
                data-testid={`placement-option-${idx}`}
                className={`trip-m4-option${isSelected ? ' selected' : ''}${
                  isCorrectChoice ? ' correct' : ''
                }${isWrongChosen ? ' incorrect' : ''}`}
                onClick={() => setSelectedOption(idx)}
              >
                <span className="trip-m4-option-radio">
                  {isCorrectChoice || isSelected ? (
                    <Check size={14} strokeWidth={3} />
                  ) : (
                    <span className="tabular-nums">{n(idx + 1)}</span>
                  )}
                </span>
                <span className="trip-m4-option-text">
                  <RichMathText text={optText} disableInteractive />
                </span>
              </button>
            );
          })}
        </div>

        {!lastFeedback && (
          <div className="trip-m4-question-footer">
            <button
              type="button"
              className="trip-m4-btn"
              data-testid="placement-reveal-hint"
              aria-expanded={hintRevealed}
              onClick={() => setHintRevealed(true)}
            >
              <Lightbulb size={16} aria-hidden="true" />
              <span>
                {hintRevealed
                  ? t('راهنما باز شد (ثبت به‌عنوان حل با راهنما)', 'Hint shown (logged as assisted)')
                  : t('نمایش راهنما (تسلط به سطح آشنایی محدود می‌شود)', 'Show hint (caps at Familiarity)')}
              </span>
            </button>

            <button
              type="button"
              className="trip-primary"
              data-testid="placement-submit-answer"
              disabled={selectedOption === null}
              onClick={handleSubmitAnswer}
            >
              <span>{t('ثبت پاسخ', 'Submit Answer')}</span>
              <Check size={18} />
            </button>
          </div>
        )}

        {hintRevealed && !lastFeedback && (
          <div className="trip-m4-hint-box" role="note">
            <HelpCircle size={17} aria-hidden="true" />
            <div>
              <strong>{t('راهنمای مهندسی:', 'Engineering Hint:')}</strong>
              <p>
                <RichMathText text={question.hint[i]} />
              </p>
            </div>
          </div>
        )}

        {lastFeedback && (
          <div
            className={`trip-m4-feedback ${lastFeedback.answer.ok ? 'ok' : 'err'}`}
            role="status"
            data-testid="placement-answer-feedback"
          >
            <div className="trip-m4-feedback-head">
              {lastFeedback.answer.ok ? (
                <CheckCircle2 size={20} aria-hidden="true" />
              ) : (
                <AlertTriangle size={20} aria-hidden="true" />
              )}
              <strong>
                {lastFeedback.answer.ok
                  ? t('پاسخ درست بود', 'Correct response')
                  : t(
                      'نیاز به تقویت — این مورد در دفترچهٔ اشتباهات ثبت می‌شود',
                      'Needs reinforcement — logged to your Mistake Notebook'
                    )}
              </strong>
            </div>

            {lastFeedback.answer.ok && lastFeedback.answer.suspectedGuess && (
              <p className="trip-m4-guard-note">
                {t(
                  'توجه: پاسخ خیلی سریع ثبت شد (احتمال حدس). برای جلوگیری از عبور اشتباه، یک پرسش مستقل دیگر می‌پرسیم.',
                  'Note: Response was very fast (suspected guess). We will verify with another independent question.'
                )}
              </p>
            )}

            {lastFeedback.answer.ok && lastFeedback.answer.hintUsed && (
              <p className="trip-m4-guard-note">
                {t(
                  'توجه: چون راهنما باز شد، این پاسخ به‌عنوان «آشنایی» ثبت می‌شود و برای تأیید تسلط، پرسش مستقل بعدی می‌آید.',
                  'Note: Since a hint was opened, this counts toward Familiarity and an independent check follows.'
                )}
              </p>
            )}

            <p className="trip-m4-feedback-exp">
              <RichMathText text={question.explanation[i]} />
            </p>

            <button
              type="button"
              className="trip-primary"
              data-testid="placement-next-question"
              onClick={handleContinueAfterFeedback}
            >
              <span>{t('ادامهٔ سنجش تطبیقی', 'Continue Adaptive Check')}</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
