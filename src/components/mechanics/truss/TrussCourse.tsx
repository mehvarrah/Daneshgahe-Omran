import { TRUSS_UNITS, type TrussUnit } from '../../../data/faculties/fac01/truss_reading';
import { GuidedCourse, type CourseProps } from '../study/GuidedCourse';
import { axlePosition, TrussFigure } from './TrussFigure';
import TrussStudio, { type StudioStart } from './TrussStudio';

const demonstrations: Partial<Record<TrussUnit['id'], StudioStart>> = {
  reactions: { mode: 'joints', step: 0 },
  pin: { mode: 'joints', step: 1 },
  transfer: { mode: 'joints', step: 3 },
  section: { mode: 'sections', step: 2 },
  graphic: { mode: 'cremona', step: 1 },
  moving: { mode: 'truck', step: 0 },
};

function exampleFor(unit: TrussUnit, figure: number) {
  const example = demonstrations[unit.id];
  return example?.mode === 'truck' ? { ...example, position: axlePosition(figure) } : example;
}

export default function TrussCourse(props: CourseProps) {
  return <GuidedCourse {...props} units={TRUSS_UNITS} Figure={TrussFigure} Studio={TrussStudio}
    label={['بخش درس خرپا', 'Truss lesson section']} exampleFor={exampleFor}/>;
}
