import {
  MousePointer2,
  Hand,
  PencilLine,
  Eraser,
  ArrowDownToLine,
  SlidersHorizontal,
  Triangle,
  Play,
  Pause,
  Check,
} from 'lucide-react';
import type { CanvasTool, DiagramOverlay } from '../types';
import { useFrame } from '../FrameContext';
import { LoadSettings } from './LoadSettings';

export function ToolStrip() {
  const { fa, tool, selectCadTool, isDrawGroupActive, isSupportMenuActive, isLoadMenuActive } = useFrame();
  const groups = [
    ['select', MousePointer2, 'انتخاب', 'Select', tool === 'select'],
    ['pan', Hand, 'حرکت', 'Pan', tool === 'pan'],
    ['add_frame', PencilLine, 'ترسیم', 'Draw', isDrawGroupActive],
    ['sup_pin', Triangle, 'تکیه‌گاه', 'Support', isSupportMenuActive],
    ['load_p', ArrowDownToLine, 'بار', 'Load', isLoadMenuActive],
    ['delete_item', Eraser, 'حذف', 'Erase', tool === 'delete_item'],
  ] as const;
  return (
    <div data-frame-tools="" role="group" aria-label={fa ? 'ابزارهای طراحی' : 'Model tools'}>
      {groups.map(([id, Icon, persian, english, active]) => (
        <button
          key={id}
          type="button"
          aria-pressed={active}
          data-tool={id}
          onClick={() => selectCadTool(active ? 'select' : id)}
        >
          <Icon size={18} aria-hidden="true" />
          {fa ? persian : english}
        </button>
      ))}
    </div>
  );
}

function Layers() {
  const {
    fa,
    showLoads,
    setShowLoads,
    showReactions,
    setShowReactions,
    showValues,
    setShowValues,
    model,
    handleToggleAnalysisMode,
    snapStep,
    setSnapStep,
  } = useFrame();
  const controls = [
    [showLoads, setShowLoads, fa ? 'بارها' : 'Loads'],
    [showReactions, setShowReactions, fa ? 'واکنش‌ها' : 'Reactions'],
    [showValues, setShowValues, fa ? 'اعداد' : 'Values'],
  ] as const;
  return (
    <div className="frame-layers">
      {controls.map(([checked, toggle, title]) => (
        <label key={title}>
          <input type="checkbox" checked={checked} onChange={() => toggle(!checked)} />
          {title}
        </label>
      ))}
      <label>
        {fa ? 'شبکه' : 'Grid'}
        <select
          className="uni-select"
          value={snapStep}
          dir="ltr"
          onChange={(e) => setSnapStep(Number(e.target.value))}
        >
          {[0.25, 0.5, 1].map((n) => (
            <option key={n} value={n}>
              {n} m
            </option>
          ))}
        </select>
      </label>
      <div role="group" aria-label={fa ? 'روش تحلیل' : 'Analysis mode'}>
        <button
          type="button"
          aria-pressed={model.analysisMode !== 'p_delta'}
          onClick={() => handleToggleAnalysisMode('first_order')}
        >
          {fa ? 'مرتبه اول' : 'First order'}
        </button>
        <button
          type="button"
          aria-pressed={model.analysisMode === 'p_delta'}
          onClick={() => handleToggleAnalysisMode('p_delta')}
        >
          P-Δ
        </button>
      </div>
    </div>
  );
}

function DeformationControls() {
  const { fa, isAnimating, setIsAnimating, deformScale, setDeformScale } = useFrame();
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <div className="frame-deformation">
      {!reduced && (
        <button type="button" aria-pressed={isAnimating} onClick={() => setIsAnimating(!isAnimating)}>
          {isAnimating ? <Pause size={17} /> : <Play size={17} />}
          {isAnimating ? (fa ? 'توقف' : 'Pause') : fa ? 'پخش' : 'Play'}
        </button>
      )}
      <label>
        {fa ? 'مقیاس' : 'Scale'}
        <input
          type="range"
          min={10}
          max={120}
          step={5}
          value={deformScale}
          onChange={(e) => setDeformScale(Number(e.target.value))}
        />
        <bdi>{deformScale}%</bdi>
      </label>
    </div>
  );
}

export function ViewControls() {
  const {
    fa,
    modes,
    tool,
    selectCadTool,
    isLoadMenuActive,
    layersOpen,
    setLayersOpen,
    activeDiagram,
    setActiveDiagram,
    brushVal,
    setShowReactions,
    setIsAnimating,
  } = useFrame();
  const unit = tool === 'load_w' ? 'kN/m' : tool === 'load_m0' || tool === 'load_mz' ? 'kN·m' : 'kN';
  const diagrams = [
    ['none', 'نمای سازه', 'Structure'],
    ['bmd', 'لنگر خمشی M', 'Moment M'],
    ['sfd', 'نیروی برشی V', 'Shear V'],
    ['afd', 'نیروی محوری N', 'Axial N'],
    ['deformed', 'تغییرشکل', 'Deflection'],
    ['stress', 'تنش', 'Stress'],
  ] as const;
  return (
    <>
      <div className="frame-display">
        {modes ? (
          <select
            className="uni-select"
            aria-label={fa ? 'نوع ابزار' : 'Tool type'}
            value={tool}
            onChange={(event) => selectCadTool(event.target.value as CanvasTool)}
          >
            {modes.map((mode) => (
              <option key={mode.id} value={mode.id}>
                {fa ? mode.fa : mode.en}
              </option>
            ))}
          </select>
        ) : (
          <select
            className="uni-select"
            aria-label={fa ? 'نمودار روی سازه' : 'Overlay'}
            value={activeDiagram}
            onChange={(event) => {
              const diagram = event.target.value as DiagramOverlay;
              setActiveDiagram(diagram);
              setIsAnimating(false);
              setShowReactions(['bmd', 'sfd', 'afd'].includes(diagram));
            }}
          >
            {diagrams.map(([id, faLabel, enLabel]) => (
              <option key={id} value={id}>
                {fa ? faLabel : enLabel}
              </option>
            ))}
          </select>
        )}
        {modes && !isLoadMenuActive ? (
          <button type="button" onClick={() => selectCadTool('select')}>
            <Check size={17} />
            {fa ? 'پایان' : 'Done'}
          </button>
        ) : (
          <button
            type="button"
            aria-expanded={layersOpen}
            onClick={() => setLayersOpen((v) => !v)}
            aria-label={
              isLoadMenuActive
                ? fa
                  ? 'تنظیم بار'
                  : 'Load setup'
                : fa
                  ? 'تنظیمات نمایش و تحلیل'
                  : 'View and analysis settings'
            }
          >
            <SlidersHorizontal size={17} />
            {isLoadMenuActive ? (
              <bdi dir="ltr">
                {tool === 'load_fy' ? -brushVal : brushVal} {unit}
              </bdi>
            ) : fa ? (
              'تنظیمات'
            ) : (
              'Settings'
            )}
          </button>
        )}
      </div>
      {layersOpen && (isLoadMenuActive ? <LoadSettings /> : <Layers />)}
      {activeDiagram === 'deformed' && !modes && <DeformationControls />}
    </>
  );
}
