import { BookOpen, Lightbulb, Sigma } from 'lucide-react';
import { OMRAN_C_ASSETS } from '../../data/journey/journey_mascot_assets';
import { coaching, practiceFormula, solutionSteps } from '../../lib/journey/question_practice';
import type { Item, Mission, Question } from '../../lib/journey/missions';
import { useFormulaIntelligence } from '../formula_intelligence/FormulaIntelligenceContext';
import { RichMathText } from '../lesson/TextbookMath';

type Props = { item: Item; mission: Mission; q: Question; fa: boolean };

function FormulaButton({ tex, fa, onUse }: { tex: string; fa: boolean; onUse?: () => void }) {
  const { openFormulaExplorer } = useFormulaIntelligence();
  return <button type="button" className="qp-tool" data-testid="practice-formula"
    onClick={e => { onUse?.(); openFormulaExplorer(tex, e.currentTarget); }}>
    <Sigma size={18}/>{fa ? 'فرمول هوشمند' : 'Explore formula'}
  </button>;
}

export function QuestionCoach({ item, mission, q, fa, stage, reveal }: Props & { stage: number; reveal: () => void }) {
  const hints = coaching(item, mission, q, fa);
  const formula = practiceFormula(item.id, q);
  const lesson = q.lessonUrl ?? mission.lessonUrl;
  return <aside className="qp-coach">
    <div className="qp-tools">
      <button type="button" className="qp-tool" disabled={stage === 3} data-testid="practice-hint" onClick={reveal}>
        <Lightbulb size={18}/>{stage === 0 ? (fa ? 'راهنمایی' : 'Hint') : (fa ? 'راهنما' : 'Hint') + ' ' + stage.toLocaleString(fa ? 'fa-IR' : 'en') + (fa ? '/۳' : '/3')}
      </button>
      {formula && <FormulaButton fa={fa} tex={formula} onUse={stage === 0 ? reveal : undefined}/>}
      <a className="qp-tool" href={lesson} onClick={stage === 0 ? reveal : undefined}><BookOpen size={18}/>{fa ? 'درس' : 'Lesson'}</a>
    </div>
    {stage > 0 && <div className="qp-hint" aria-live="polite">
      <img src={OMRAN_C_ASSETS.tutor} width="54" height="54" alt={fa ? 'عمران‌سی' : 'Omran-C'}/>
      <ol>{hints.slice(0, stage).map((text, i) => <li key={i}><RichMathText text={text}/></li>)}</ol>
    </div>}
  </aside>;
}

function solutionStepDir(text: string, fa: boolean, hasOptions: boolean): 'rtl' | 'ltr' {
  if (!hasOptions) return 'ltr';
  if (!fa) return 'ltr';
  return /[\u0600-\u06FF]/.test(text) ? 'rtl' : 'ltr';
}

export function Solution({ q, mission, item, fa }: Props) {
  const formula = practiceFormula(item.id, q, true);
  const steps = solutionSteps(q);
  const status = q.keyStatus && {
    matched_final: fa ? 'کلید نهایی سنجش' : 'Final official key',
    matched_preliminary: fa ? 'کلید اولیهٔ سنجش' : 'Preliminary official key',
    solved_from_booklet: fa ? 'استنتاج از دفترچه' : 'Inferred from booklet',
  }[q.keyStatus];
  return <section className="qp-solution">
    <h3>{fa ? 'مسیر حل' : 'Worked solution'}</h3>
    <ol>
      {!q.options && <li><RichMathText text={mission.notes[0]}/></li>}
      {formula && !q.options && <li><div dir="ltr"><RichMathText text={'$' + formula + '$'}/></div></li>}
      {steps.map((text, i) => (
        <li key={i}>
          <div dir={solutionStepDir(text, fa, Boolean(q.options))}>
            <RichMathText text={text}/>
          </div>
        </li>
      ))}
      {q.options && <li><strong>{fa ? 'پاسخ درست' : 'Correct answer'}{q.examBadge ? ' · ' + (q.answer + 1).toLocaleString(fa ? 'fa-IR' : 'en') : ''}</strong>
        <div dir={fa ? 'rtl' : 'ltr'}><bdi dir="auto"><RichMathText text={q.options[q.answer]}/></bdi></div></li>}
    </ol>
    {status && <small>{status}</small>}
    {formula && <FormulaButton fa={fa} tex={formula}/>}
  </section>;
}
