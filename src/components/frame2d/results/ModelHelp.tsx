import { AlertTriangle, PencilLine, Triangle } from 'lucide-react';
import { useFrame } from '../FrameContext';
import { findModelIssue } from './modelIssues';

export function ModelHelp() {
  const {
    fa,
    solved,
    model,
    switchPage,
    selectCadTool,
    setSelectedNodeId,
    setSelectedMemberId,
    setSelectedLoad,
  } = useFrame();
  const issue = findModelIssue(model);
  const draw = issue?.kind === 'empty' || issue?.kind === 'isolated';
  const support = !!issue && !draw;
  const name = issue?.node?.label;
  const hints = {
    empty: fa
      ? 'دو نقطه روی شبکه بزن تا اولین عضو را رسم کنی. بعد تکیه‌گاه و بار اضافه کن.'
      : 'Tap two points on the grid to draw a member. Then add supports and a load.',
    isolated: fa
      ? `ترسیم را از گره ${name} شروع کن و به یک گره دیگر وصلش کن.`
      : `Start at node ${name} and draw a member to another node.`,
    unsupported: fa
      ? `بخش متصل به گره ${name} می‌تواند آزادانه حرکت کند. برای یک تیر ساده، یک سر را مفصلی و سر دیگر را غلتکی کن.`
      : `The part containing node ${name} can slide freely. For a simple beam, try a pin at one end and a roller at the other.`,
    translation: fa
      ? `بخش متصل به گره ${name} در یک راستا آزاد است. جهت غلتک‌ها را بررسی کن یا از تکیه‌گاه مفصلی استفاده کن.`
      : `The part containing node ${name} can slide in one direction. Check roller angles or try a pin.`,
    rotation: fa
      ? `بخش متصل به گره ${name} هنوز می‌تواند بچرخد. محل و جهت تکیه‌گاه‌ها را طوری انتخاب کن که جلوی دوران را هم بگیرند.`
      : `The part containing node ${name} can still rotate. Check the support spacing and directions so a reaction can resist rotation.`,
  };
  return (
    <section className="frame-model-help">
      <h3 className="font-bold flex items-center gap-2">
        {support ? <Triangle size={18} /> : draw ? <PencilLine size={18} /> : <AlertTriangle size={18} />}
        {support
          ? fa
            ? 'تکیه‌گاه‌ها را بررسی کن'
            : 'Check the supports'
          : draw
            ? fa
              ? 'ترسیم را کامل کن'
              : 'Complete the drawing'
            : fa
              ? 'بررسی مدل'
              : 'Check the model'}
      </h3>
      {issue?.kind !== 'empty' && (
        <p className="text-rose-700 dark:text-rose-300">{fa ? solved.errorFa : solved.errorEn}</p>
      )}
      {issue && <p>{hints[issue.kind]}</p>}
      <button
        type="button"
        className="frame-action"
        onClick={() => {
          switchPage('design');
          setSelectedLoad(null);
          setSelectedMemberId('');
          setSelectedNodeId(issue?.node?.id ?? '');
          selectCadTool(draw ? 'add_frame' : support ? 'sup_pin' : 'select');
        }}
      >
        {draw
          ? fa
            ? 'ابزار ترسیم'
            : 'Draw a member'
          : support
            ? fa
              ? 'ابزار تکیه‌گاه'
              : 'Open support tool'
            : fa
              ? 'بازگشت به طراحی'
              : 'Back to model'}
      </button>
    </section>
  );
}
