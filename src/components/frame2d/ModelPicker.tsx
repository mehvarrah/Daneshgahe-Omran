import { FRAME_2D_PRESETS } from '../../lib/structural/frame2d_engine';
import { useFrame } from './FrameContext';

export function ModelPicker() {
  const { fa, presetId, activePresetMeta, model, handleNewBlank, handleSelectPreset } = useFrame();
  return (
    <select
      aria-label={fa ? 'انتخاب مدل سازه' : 'Choose a structural model'}
      className="uni-select frame-model"
      value={presetId}
      onChange={(event) =>
        event.target.value === 'custom_blank' ? handleNewBlank() : handleSelectPreset(event.target.value)
      }
    >
      {!activePresetMeta && <option value={presetId}>{fa ? model.titleFa : model.titleEn}</option>}
      <option value="custom_blank">{fa ? 'بوم خالی' : 'Blank canvas'}</option>
      {FRAME_2D_PRESETS.map((p) => (
        <option key={p.id} value={p.id}>
          {fa ? p.titleFa : p.titleEn}
        </option>
      ))}
    </select>
  );
}
