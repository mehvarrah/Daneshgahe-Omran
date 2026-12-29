import type { LangMode } from '../../../contracts/app';
import type { AnimSceneKind } from '../../../data/lesson_storyboards';
import type { NativeModuleSpec } from '../../../data/module_specs';
import type { Inputs } from '../../../lib/mechanics/lesson_motion';
import { resolveSubVariant } from '../../../lib/reader/diagram_subvariant';
import { EngineeringDiagram } from '../../diagrams/EngineeringDiagram';
import { DirectShearPlate, SpherePlate } from './ElementPlate';
import { PinPlate } from './PinPlate';
import { SectionPlate } from './Profiles';

type Figure = { spec: NativeModuleSpec; p: Inputs; reveal?: boolean };

// These models can also show the givens alone, without changing their geometry.
export function sharedPlate(props: Figure & { fa: boolean; phase: number; scene: AnimSceneKind }) {
  const { spec } = props;
  const variant = resolveSubVariant(spec.diagram, spec.key);
  if (variant === 'direct_shear') return <DirectShearPlate {...props} />;
  if (variant === 'spherical_vessel') return <SpherePlate {...props} />;
  if (spec.diagram === 'pin_clevis' || spec.diagram === 'double_shear')
    return <PinPlate {...props} double={spec.diagram === 'double_shear'} />;
  if (spec.diagram === 'beam_flexure' || spec.diagram === 'transverse_shear')
    return <SectionPlate {...props} />;
  return null;
}

export function ProblemFigure({ spec, p, lang, reveal = true }: Figure & { lang: LangMode }) {
  const fa = lang !== 'en';
  const plate = sharedPlate({ spec, p, fa, phase: 0.65, scene: 'overview', reveal });
  return (
    <div className="ce-problem-figure" dir="ltr" data-results={reveal}>
      {plate ?? (
        <div className="me-legacy" role="img" aria-label={fa ? spec.problemFa : spec.problemEn}>
          <EngineeringDiagram
            diagram={spec.diagram}
            modKey={spec.key}
            params={p}
            animPhase={0.65}
            mode={reveal ? 'stage' : 'thumb'}
            langMode={lang}
          />
        </div>
      )}
    </div>
  );
}
