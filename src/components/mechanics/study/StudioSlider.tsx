import './force-studio.css';

export function Slider({ name, value, min = 0, max, unit, step = 1, set }: {
  name: string; value: number; min?: number; max: number; step?: number; unit: string; set: (value: number) => void;
}) {
  return <label>
    <span>{name}</span><bdi dir="ltr">{value} {unit}</bdi>
    <input type="range" dir="ltr" min={min} max={max} step={step} value={value}
      aria-label={name} aria-valuetext={value + ' ' + unit} onChange={event => set(event.target.valueAsNumber)}/>
  </label>;
}
