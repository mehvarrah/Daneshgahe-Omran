import React, { useMemo, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import {
  computeRoadPavementState,
  computeSoilCompactionState,
  type ProctorEnergyMode,
  type RoadPavementStagePreset,
  type SoilCompactionStagePreset,
} from '../../lib/presentation/auto_presentation';

interface SliderControlProps {
  id: string;
  label: string;
  value: number;
  valueDisplay: string;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}

const UserSliderControl: React.FC<SliderControlProps> = ({
  id,
  label,
  value,
  valueDisplay,
  min,
  max,
  step,
  onChange,
}) => (
  <div className="space-y-1 min-w-0 max-w-full box-border">
    <div className="flex items-center justify-between gap-2 text-xs">
      <label
        htmlFor={id}
        className="font-semibold text-slate-700 dark:text-slate-200 leading-snug"
      >
        {label}
      </label>
      <bdi
        dir="ltr"
        className="font-mono font-bold text-[#0066D6] dark:text-sky-400 tabular-nums shrink-0"
      >
        {valueDisplay}
      </bdi>
    </div>
    <input
      id={id}
      data-control-id={id}
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      aria-label={label}
      className="w-full h-3 accent-[#0066D6] cursor-pointer touch-none"
    />
  </div>
);

// ============================================================================
// 4. SOIL PHASES & PROCTOR COMPACTION (f3_compaction)
// ============================================================================

export const SoilCompactionStageWidget: React.FC<{
  preset: SoilCompactionStagePreset;
  isFa: boolean;
  onUserInteract: () => void;
}> = ({ preset, isFa, onUserInteract }) => {
  const [p2E, setP2E] = useState(preset.voidRatioE);
  const [p2S, setP2S] = useState(preset.saturationPct);
  const [f3W, setF3W] = useState(preset.waterContentPct);
  const [f3E, setF3E] = useState(preset.voidRatioE);
  const [f3Gs, setF3Gs] = useState(preset.gs);
  const [attW, setAttW] = useState(preset.attW);
  const [attPL, setAttPL] = useState(preset.attPL);
  const [attLL, setAttLL] = useState(preset.attLL);
  const [proctorW, setProctorW] = useState(preset.proctorW);
  const [proctorMode, setProctorMode] = useState<ProctorEnergyMode>(preset.proctorMode);
  const [fieldGamma, setFieldGamma] = useState(preset.fieldGamma);
  const [fieldW, setFieldW] = useState(preset.fieldW);
  const [proctorMax, setProctorMax] = useState(preset.proctorMax);
  const [quizNumeric, setQuizNumeric] = useState('');
  const [quizChoice, setQuizChoice] = useState<number | null>(null);

  const st = useMemo(
    () =>
      computeSoilCompactionState({
        voidRatioE: preset.highlightMode === 'phase_relations' ? f3E : p2E,
        saturationPct: p2S,
        waterContentPct: f3W,
        gs: f3Gs,
        attW,
        attPL,
        attLL,
        proctorW,
        proctorMode,
        fieldGamma,
        fieldW,
        proctorMax,
      }),
    [preset.highlightMode, f3E, p2E, p2S, f3W, f3Gs, attW, attPL, attLL, proctorW, proctorMode, fieldGamma, fieldW, proctorMax]
  );

  // Stage 2: Three-Phase Diagram (p2eSlider, p2sSlider)
  if (preset.highlightMode === 'three_phase_diagram') {
    const airH = Math.max(2, st.p2AirFrac * 120);
    const waterH = Math.max(2, st.p2WaterFrac * 120);
    const solidH = Math.max(10, st.p2SolidFrac * 120);
    return (
      <div
        data-testid="sim-f3_compaction-phase2"
        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D161A] p-3.5 sm:p-4 space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <UserSliderControl
            id="p2eSlider"
            label={isFa ? 'نسبت تخلخل ( e = Vv / Vs )' : 'Void ratio (e = Vv / Vs)'}
            value={p2E}
            valueDisplay={p2E.toFixed(2)}
            min={0.3}
            max={1.1}
            step={0.01}
            onChange={(v) => {
              onUserInteract();
              setP2E(v);
            }}
          />
          <UserSliderControl
            id="p2sSlider"
            label={isFa ? 'درجه اشباع ( S = Vw / Vv )' : 'Degree of saturation (S)'}
            value={p2S}
            valueDisplay={`${p2S}%`}
            min={0}
            max={100}
            step={1}
            onChange={(v) => {
              onUserInteract();
              setP2S(v);
            }}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
          <svg viewBox="0 0 220 144" className="w-full h-36 rounded-lg bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 p-2" role="img" aria-label="Three-phase soil diagram">
            <rect x="40" y="10" width="90" height={airH} fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.2" />
            <rect x="40" y={10 + airH} width="90" height={waterH} fill="#38BDF8" fillOpacity="0.65" stroke="#0284C7" strokeWidth="1.2" />
            <rect x="40" y={10 + airH + waterH} width="90" height={solidH} fill="#B45309" fillOpacity="0.65" stroke="#92400E" strokeWidth="1.2" />
            <text x="140" y={10 + airH / 2 + 4} fontSize="10" fill="currentColor" className="text-slate-600 dark:text-slate-300">
              {`Air: ${(st.p2AirFrac * 100).toFixed(0)}%`}
            </text>
            <text x="140" y={10 + airH + waterH / 2 + 4} fontSize="10" fill="#0284C7" fontWeight="700">
              {`Water: ${(st.p2WaterFrac * 100).toFixed(0)}%`}
            </text>
            <text x="140" y={10 + airH + waterH + solidH / 2 + 4} fontSize="10" fill="#B45309" fontWeight="700">
              {`Solids: ${(st.p2SolidFrac * 100).toFixed(0)}%`}
            </text>
          </svg>
          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'تخلخل n' : 'Porosity n'}</div>
              <bdi dir="ltr" className="text-sm font-mono font-bold text-[#0066D6] dark:text-sky-400">
                {st.p2PorosityPct.toFixed(1)}%
              </bdi>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'نسبت حجم هوا' : 'Air fraction'}</div>
              <bdi dir="ltr" className="text-sm font-mono font-bold text-slate-700 dark:text-slate-200">
                {(st.p2AirFrac * 100).toFixed(1)}%
              </bdi>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Stage 3: Phase Relations Calculator (f3wSlider, f3eSlider, f3gsSlider)
  if (preset.highlightMode === 'phase_relations') {
    return (
      <div
        data-testid="sim-f3_compaction-phase3"
        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D161A] p-3.5 sm:p-4 space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <UserSliderControl
            id="f3wSlider"
            label={isFa ? 'رطوبت ( w )' : 'Moisture (w)'}
            value={f3W}
            valueDisplay={`${f3W}%`}
            min={5}
            max={30}
            step={1}
            onChange={(v) => {
              onUserInteract();
              setF3W(v);
            }}
          />
          <UserSliderControl
            id="f3eSlider"
            label={isFa ? 'نسبت تخلخل ( e )' : 'Void ratio (e)'}
            value={f3E}
            valueDisplay={f3E.toFixed(2)}
            min={0.35}
            max={1}
            step={0.01}
            onChange={(v) => {
              onUserInteract();
              setF3E(v);
            }}
          />
          <UserSliderControl
            id="f3gsSlider"
            label={isFa ? 'چگالی ویژه ( Gs )' : 'Specific gravity (Gs)'}
            value={f3Gs}
            valueDisplay={f3Gs.toFixed(2)}
            min={2.6}
            max={2.8}
            step={0.01}
            onChange={(v) => {
              onUserInteract();
              setF3Gs(v);
            }}
          />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'درجه اشباع S' : 'Saturation S'}</div>
            <bdi dir="ltr" className="text-sm font-mono font-bold text-[#0066D6] dark:text-sky-400">{st.f3SatPct.toFixed(1)}%</bdi>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'تخلخل n' : 'Porosity n'}</div>
            <bdi dir="ltr" className="text-sm font-mono font-bold text-slate-800 dark:text-slate-100">{st.f3PorosityPct.toFixed(1)}%</bdi>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'وزن خشک γd' : 'Dry γd'}</div>
            <bdi dir="ltr" className="text-sm font-mono font-bold text-emerald-700 dark:text-emerald-400">{st.f3GammaD.toFixed(2)} kN/m³</bdi>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'وزن مرطوب γ' : 'Bulk γ'}</div>
            <bdi dir="ltr" className="text-sm font-mono font-bold text-amber-700 dark:text-amber-300">{st.f3GammaTotal.toFixed(2)} kN/m³</bdi>
          </div>
        </div>
      </div>
    );
  }

  // Stage 4: Atterberg Limits (attWSlider, attPLSlider, attLLSlider)
  if (preset.highlightMode === 'atterberg_limits') {
    const posPct = (v: number) => `${((v - 5) / 55) * 100}%`;
    const stateLabelFa =
      st.attState === 'solid'
        ? 'حالت جامد / نیمه‌جامد (شکننده)'
        : st.attState === 'plastic'
          ? 'حالت خمیری (شکل‌پذیر)'
          : 'حالت روان (جاری‌شدن خاک)';
    return (
      <div
        data-testid="sim-f3_compaction-atterberg"
        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D161A] p-3.5 sm:p-4 space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <UserSliderControl
            id="attWSlider"
            label={isFa ? 'رطوبت فعلی خاک ( w )' : 'Current moisture (w)'}
            value={attW}
            valueDisplay={`${attW}%`}
            min={5}
            max={60}
            step={1}
            onChange={(v) => {
              onUserInteract();
              setAttW(v);
            }}
          />
          <UserSliderControl
            id="attPLSlider"
            label={isFa ? 'مقدار PL' : 'Plastic Limit (PL)'}
            value={attPL}
            valueDisplay={`${attPL}%`}
            min={10}
            max={30}
            step={1}
            onChange={(v) => {
              onUserInteract();
              setAttPL(v);
            }}
          />
          <UserSliderControl
            id="attLLSlider"
            label={isFa ? 'مقدار LL' : 'Liquid Limit (LL)'}
            value={attLL}
            valueDisplay={`${st.attLL}%`}
            min={25}
            max={55}
            step={1}
            onChange={(v) => {
              onUserInteract();
              setAttLL(v);
            }}
          />
        </div>
        <div dir="ltr" className="relative h-8 rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700 flex text-[10px] font-bold">
          <div style={{ width: posPct(st.attPL) }} className="bg-amber-200/80 dark:bg-amber-900/50 text-amber-950 dark:text-amber-100 flex items-center justify-center">
            Solid
          </div>
          <div style={{ width: `${((st.attLL - st.attPL) / 55) * 100}%` }} className="bg-emerald-200/85 dark:bg-emerald-900/50 text-emerald-950 dark:text-emerald-100 flex items-center justify-center">
            Plastic (PI={st.attPI}%)
          </div>
          <div className="flex-1 bg-sky-200/85 dark:bg-sky-900/50 text-sky-950 dark:text-sky-100 flex items-center justify-center">
            Liquid
          </div>
          <div
            style={{ left: posPct(st.attW) }}
            className="absolute top-0 bottom-0 w-1 bg-rose-600"
            aria-hidden="true"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-[#173B59] dark:text-white">{isFa ? stateLabelFa : `State: ${st.attState}`}</span>
          <bdi dir="ltr" className="font-mono font-bold text-[#0066D6] dark:text-sky-400">
            PI = {st.attPI}% · LI = {st.attLI.toFixed(2)}
          </bdi>
        </div>
      </div>
    );
  }

  // Stage 6: Proctor Compaction Curve + ZAV + Standard/Modified Energy (simWSlider)
  if (preset.highlightMode === 'proctor_sim') {
    const mapX = (w: number) => 44 + ((w - 8) / 16) * 308;
    const mapY = (g: number) => 162 - ((g - 13) / 9) * 142;
    const stdPoints = st.standardCurve.map((p) => `${mapX(p.w).toFixed(1)},${mapY(p.gammaD).toFixed(1)}`).join(' ');
    const modPoints = st.modifiedCurve.map((p) => `${mapX(p.w).toFixed(1)},${mapY(p.gammaD).toFixed(1)}`).join(' ');
    const zavPoints = st.standardCurve.map((p) => `${mapX(p.w).toFixed(1)},${mapY(Math.min(22, p.zav)).toFixed(1)}`).join(' ');
    const sideLabelFa =
      st.proctorSide === 'dry' ? 'سمت خشکِ قله' : st.proctorSide === 'optimum' ? 'نزدیک رطوبت بهینه (OMC)' : 'سمت ترِ قله';

    return (
      <div
        data-testid="sim-f3_compaction-proctor"
        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D161A] p-3.5 sm:p-4 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs sm:text-sm font-extrabold text-[#173B59] dark:text-white">
            {isFa ? 'شبیه‌ساز منحنی پروکتور و خط صفر درصد هوا (ZAV)' : 'Proctor Compaction Curve & ZAV Simulator'}
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-0.5">
            {(['standard', 'modified'] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={proctorMode === m}
                onClick={() => {
                  onUserInteract();
                  setProctorMode(m);
                }}
                className={`min-h-[40px] px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  proctorMode === m
                    ? 'bg-[#0066D6] text-white'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {m === 'standard' ? (isFa ? 'پروکتور استاندارد' : 'Standard') : isFa ? 'پروکتور اصلاح‌شده' : 'Modified'}
              </button>
            ))}
          </div>
        </div>

        <UserSliderControl
          id="simWSlider"
          label={isFa ? 'رطوبت خاک ( w )' : 'Soil moisture (w)'}
          value={proctorW}
          valueDisplay={`${proctorW.toFixed(1)}%`}
          min={8}
          max={24}
          step={0.2}
          onChange={(v) => {
            onUserInteract();
            setProctorW(v);
          }}
        />

        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#111D22] p-2">
          <svg viewBox="0 0 370 185" className="w-full h-auto max-h-56" role="img" aria-label="Proctor compaction curve">
            <line x1="44" y1="162" x2="352" y2="162" stroke="currentColor" className="text-slate-400" strokeWidth="1.2" />
            <line x1="44" y1="20" x2="44" y2="162" stroke="currentColor" className="text-slate-400" strokeWidth="1.2" />
            <polyline fill="none" stroke="#DC2626" strokeWidth="1.6" strokeDasharray="5 3" points={zavPoints} />
            <polyline
              fill="none"
              stroke="#0066D6"
              strokeWidth={proctorMode === 'standard' ? 2.8 : 1.5}
              strokeOpacity={proctorMode === 'standard' ? 1 : 0.45}
              points={stdPoints}
            />
            <polyline
              fill="none"
              stroke="#059669"
              strokeWidth={proctorMode === 'modified' ? 2.8 : 1.5}
              strokeOpacity={proctorMode === 'modified' ? 1 : 0.45}
              points={modPoints}
            />
            <circle
              cx={mapX(st.proctorW)}
              cy={mapY(st.proctorGammaD)}
              r="5.5"
              fill={proctorMode === 'standard' ? '#0066D6' : '#059669'}
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
            <text x="275" y="36" fontSize="9.5" fill="#DC2626" fontWeight="700">ZAV (S=100%)</text>
            <text x="48" y="177" fontSize="9.5" fill="currentColor" className="text-slate-500">w = 8%</text>
            <text x="315" y="177" fontSize="9.5" fill="currentColor" className="text-slate-500">24%</text>
          </svg>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'وزن خشک γd' : 'Dry γd'}</div>
            <bdi dir="ltr" className="text-sm font-mono font-bold text-[#0066D6] dark:text-sky-400">
              {st.proctorGammaD.toFixed(2)} kN/m³
            </bdi>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'قله (OMC / γd,max)' : 'Peak'}</div>
            <bdi dir="ltr" className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
              {st.proctorOmc}% · {st.proctorGammaDMax}
            </bdi>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'درجه اشباع S' : 'Saturation S'}</div>
            <bdi dir="ltr" className="text-sm font-mono font-bold text-slate-800 dark:text-slate-100">
              {st.proctorSatPct.toFixed(1)}%
            </bdi>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'ناحیه' : 'Region'}</div>
            <span className="text-xs font-bold text-[#173B59] dark:text-sky-300">
              {isFa ? sideLabelFa : st.proctorSide}
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Stage 7: Relative Compaction QC (exGammaSlider, exWSlider, exMaxSlider)
  if (preset.highlightMode === 'relative_compaction') {
    return (
      <div
        data-testid="sim-f3_compaction-rc"
        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D161A] p-3.5 sm:p-4 space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <UserSliderControl
            id="exGammaSlider"
            label={isFa ? 'وزن مرطوب صحرایی ( γ )' : 'Field bulk γ'}
            value={fieldGamma}
            valueDisplay={`${fieldGamma.toFixed(1)} kN/m³`}
            min={17}
            max={22}
            step={0.1}
            onChange={(v) => {
              onUserInteract();
              setFieldGamma(v);
            }}
          />
          <UserSliderControl
            id="exWSlider"
            label={isFa ? 'رطوبت صحرایی ( w )' : 'Field moisture (w)'}
            value={fieldW}
            valueDisplay={`${fieldW}%`}
            min={8}
            max={25}
            step={1}
            onChange={(v) => {
              onUserInteract();
              setFieldW(v);
            }}
          />
          <UserSliderControl
            id="exMaxSlider"
            label={isFa ? 'حداکثر خشک پروکتور ( γd,max )' : 'Lab Proctor γd,max'}
            value={proctorMax}
            valueDisplay={`${proctorMax.toFixed(1)} kN/m³`}
            min={16.5}
            max={20}
            step={0.1}
            onChange={(v) => {
              onUserInteract();
              setProctorMax(v);
            }}
          />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'وزن خشک صحرایی' : 'Field γd'}</div>
            <bdi dir="ltr" className="text-sm font-mono font-bold text-[#173B59] dark:text-white">
              {st.fieldGammaD.toFixed(2)} kN/m³
            </bdi>
          </div>
          <div
            className={`rounded-lg border p-2 ${
              st.fieldPasses95
                ? 'border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
                : 'border-rose-300 bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300'
            }`}
          >
            <div className="text-[11px]">{isFa ? 'تراکم نسبی RC' : 'Relative Compaction'}</div>
            <bdi dir="ltr" className="text-sm font-mono font-bold">
              {st.relativeCompactionPct.toFixed(1)}% {st.fieldPasses95 ? (isFa ? '✓ قبول' : '✓ PASS') : isFa ? '✕ رد' : '✕ FAIL'}
            </bdi>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'نسبت تخلخل e' : 'Void ratio e'}</div>
            <bdi dir="ltr" className="text-sm font-mono font-bold text-[#0066D6] dark:text-sky-400">
              {st.fieldVoidRatio.toFixed(2)}
            </bdi>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'درجه اشباع S' : 'Saturation S'}</div>
            <bdi dir="ltr" className="text-sm font-mono font-bold text-slate-800 dark:text-slate-100">
              {st.fieldSatPct.toFixed(0)}%
            </bdi>
          </div>
        </div>
      </div>
    );
  }

  // Stage 9: Field Quiz + optional numeric input (quizNumericInput)
  if (preset.highlightMode === 'quiz') {
    const numVal = Number(quizNumeric);
    const hasNum = quizNumeric.trim().length > 0 && Number.isFinite(numVal);
    const numCorrect = hasNum && Math.abs(numVal - 16.67) <= 0.15;
    const options = [
      { fa: 'RC = 92.6% — رد می‌شود؛ نیاز به کوبش مجدد', en: 'RC = 92.6% — Fail; must re-compact', correct: true },
      { fa: 'RC = 111.1% — قبول است', en: 'RC = 111.1% — Pass', correct: false },
      { fa: 'RC = 96.8% — قبول است', en: 'RC = 96.8% — Pass', correct: false },
    ];
    return (
      <div
        data-testid="sim-f3_compaction-quiz"
        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D161A] p-3.5 sm:p-4 space-y-3"
      >
        <div className="text-xs sm:text-sm font-extrabold text-[#173B59] dark:text-white">
          {isFa
            ? 'آزمون کارگاهی: γ = 20 kN/m³، رطوبت w = 20% و γd,max = 18 kN/m³ — آیا لایه معیار ۹۵٪ را قبول می‌شود؟'
            : 'Field Quiz: γ = 20 kN/m³, w = 20%, γd,max = 18 kN/m³ — does it pass 95% RC?'}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="quizNumericInput" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            {isFa ? 'بررسی اختیاری γd,field (kN/m³) :' : 'Optional check γd,field (kN/m³):'}
          </label>
          <input
            id="quizNumericInput"
            data-control-id="quizNumericInput"
            type="number"
            step="0.01"
            inputMode="decimal"
            value={quizNumeric}
            onChange={(e) => {
              onUserInteract();
              setQuizNumeric(e.target.value);
            }}
            placeholder="16.67"
            className="min-h-[44px] w-28 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#111D22] text-xs font-mono text-slate-900 dark:text-white"
          />
          {hasNum && (
            <span
              className={`text-xs font-bold ${
                numCorrect ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-300'
              }`}
            >
              {numCorrect
                ? isFa
                  ? 'دقیق است (20 / 1.20 = 16.67 kN/m³)!'
                  : 'Exact (20 / 1.20 = 16.67 kN/m³)!'
                : isFa
                  ? 'راهنما: γd = 20 / (1 + 0.20)'
                  : 'Hint: γd = 20 / (1 + 0.20)'}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {options.map((opt, idx) => {
            const selected = quizChoice === idx;
            return (
              <button
                key={idx}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  onUserInteract();
                  setQuizChoice(idx);
                }}
                className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold text-start transition-colors cursor-pointer ${
                  selected
                    ? opt.correct
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-rose-600 text-white border-rose-600'
                    : 'bg-white dark:bg-[#111D22] text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700'
                }`}
              >
                {isFa ? opt.fa : opt.en}
              </button>
            );
          })}
        </div>

        {quizChoice !== null && (
          <div
            className={`rounded-xl border p-3 text-xs leading-relaxed flex items-start gap-2 ${
              options[quizChoice].correct
                ? 'border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                : 'border-rose-300 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200'
            }`}
          >
            {options[quizChoice].correct ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <XCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <span>
              {isFa
                ? 'γd,field = 20 / 1.20 = 16.67 kN/m³ و RC = (16.67 / 18) × 100 = 92.6% که کمتر از ۹۵٪ است؛ پس این لایه رد می‌شود و باید دوباره کوبیده شود.'
                : 'γd,field = 20 / 1.20 = 16.67 kN/m³, giving RC = 92.6% < 95%, so the lift fails and requires re-compaction.'}
            </span>
          </div>
        )}
      </div>
    );
  }

  return null;
};

// ============================================================================
// 5. ROAD PAVEMENT & STRESS BULB (f4_flex_pave)
// ============================================================================

export const RoadPavementStageWidget: React.FC<{
  preset: RoadPavementStagePreset;
  isFa: boolean;
  onUserInteract: () => void;
}> = ({ preset, isFa, onUserInteract }) => {
  const [axleLoadS4KN, setAxleLoadS4KN] = useState(preset.axleLoadS4KN);
  const [asphaltHaCm, setAsphaltHaCm] = useState(preset.asphaltHaCm);
  const [baseHbCm, setBaseHbCm] = useState(preset.baseHbCm);
  const [axleLoadSimKN, setAxleLoadSimKN] = useState(preset.axleLoadSimKN);
  const [subgradeCbr, setSubgradeCbr] = useState(preset.subgradeCbr);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);

  const st = useMemo(
    () =>
      computeRoadPavementState({
        axleLoadS4KN,
        asphaltHaCm,
        baseHbCm,
        axleLoadSimKN,
        subgradeCbr,
      }),
    [axleLoadS4KN, asphaltHaCm, baseHbCm, axleLoadSimKN, subgradeCbr]
  );

  // Stage 3: Pavement Layers Stack
  if (preset.highlightMode === 'pavement_layers') {
    const layers = [
      { fa: 'رویه آسفالتی (Surface / HMA)', en: 'Asphalt Surface (HMA)', cls: 'bg-slate-800 text-white' },
      { fa: 'لایه اساس (Base — سنگدانهٔ مرغوب)', en: 'Base Course (Crushed Aggregate)', cls: 'bg-slate-500 text-white' },
      { fa: 'لایه زیراساس (Subbase)', en: 'Subbase Course', cls: 'bg-amber-600/85 text-white' },
      { fa: 'بستر / ساب‌گرید (Subgrade — خاک طبیعی)', en: 'Natural Subgrade', cls: 'bg-amber-200 dark:bg-amber-900/70 text-amber-950 dark:text-amber-100' },
    ];
    return (
      <div
        data-testid="sim-f4_flex_pave-layers"
        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D161A] p-3.5 space-y-1.5"
      >
        {layers.map((l, idx) => (
          <div key={idx} className={`rounded-lg px-3 py-2.5 text-xs font-bold text-center ${l.cls}`}>
            {isFa ? l.fa : l.en}
          </div>
        ))}
      </div>
    );
  }

  // Stage 4: ESAL 4th-Power Law (s4PSlider)
  if (preset.highlightMode === 'esal_fourth_power') {
    return (
      <div
        data-testid="sim-f4_flex_pave-esal"
        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D161A] p-3.5 sm:p-4 space-y-3"
      >
        <UserSliderControl
          id="s4PSlider"
          label={isFa ? 'بار محور انتخابی ( P )' : 'Selected axle load (P)'}
          value={axleLoadS4KN}
          valueDisplay={`${axleLoadS4KN} kN`}
          min={10}
          max={160}
          step={5}
          onChange={(v) => {
            onUserInteract();
            setAxleLoadS4KN(v);
          }}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-center">
          <div className="rounded-lg border border-sky-300 dark:border-sky-700 bg-sky-50/70 dark:bg-sky-950/30 p-2.5">
            <div className="text-[11px] text-slate-600 dark:text-slate-300">
              {isFa ? 'ضریب آسیب نسبت به محور استاندارد 80 kN' : 'ESAL vs 80 kN standard axle'}
            </div>
            <bdi dir="ltr" className="text-base font-mono font-extrabold text-[#0066D6] dark:text-sky-400">
              {st.esalVs80.toFixed(2)}×
            </bdi>
          </div>
          <div className="rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/30 p-2.5">
            <div className="text-[11px] text-slate-600 dark:text-slate-300">
              {isFa ? 'نسبت آسیب به یک محور سواری 10 kN' : 'Damage vs 10 kN passenger car'}
            </div>
            <bdi dir="ltr" className="text-base font-mono font-extrabold text-amber-800 dark:text-amber-300">
              {Math.round(st.esalVsCar10).toLocaleString('en-US')}×
            </bdi>
          </div>
        </div>
      </div>
    );
  }

  // Stage 6: Stress Bulb & Subgrade Response Simulator (simHa, simHb, simP, simCbr)
  if (preset.highlightMode === 'stress_bulb_sim') {
    const haPx = 14 + ((asphaltHaCm - 4) / 16) * 26;
    const hbPx = 22 + ((baseHbCm - 10) / 35) * 44;
    const yBase = 30 + haPx;
    const ySub = yBase + hbPx;
    const bulbSpread = 38 + (asphaltHaCm * 1.5 + baseHbCm * 0.85) * 1.55;
    const statusColor =
      st.sim.status === 'safe' ? '#059669' : st.sim.status === 'marginal' ? '#D97706' : '#DC2626';
    const statusFa =
      st.sim.status === 'safe' ? 'ایمن (تنش زیر حد مجاز)' : st.sim.status === 'marginal' ? 'مرزی (نیاز به احتیاط)' : 'بحرانی (خطر شیارافتادگی)';

    return (
      <div
        data-testid="sim-f4_flex_pave-bulb"
        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D161A] p-3.5 sm:p-4 space-y-3 min-w-0 max-w-full box-border"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <UserSliderControl
            id="simHa"
            label={isFa ? 'ضخامت رویه آسفالتی ( hₐ )' : 'Asphalt thickness (hₐ)'}
            value={asphaltHaCm}
            valueDisplay={`${asphaltHaCm} cm`}
            min={4}
            max={20}
            step={1}
            onChange={(v) => {
              onUserInteract();
              setAsphaltHaCm(v);
            }}
          />
          <UserSliderControl
            id="simHb"
            label={isFa ? 'ضخامت اساس ( h_b )' : 'Base thickness (h_b)'}
            value={baseHbCm}
            valueDisplay={`${baseHbCm} cm`}
            min={10}
            max={45}
            step={1}
            onChange={(v) => {
              onUserInteract();
              setBaseHbCm(v);
            }}
          />
          <UserSliderControl
            id="simP"
            label={isFa ? 'بار محور ( P )' : 'Axle load (P)'}
            value={axleLoadSimKN}
            valueDisplay={`${axleLoadSimKN} kN`}
            min={20}
            max={160}
            step={5}
            onChange={(v) => {
              onUserInteract();
              setAxleLoadSimKN(v);
            }}
          />
          <UserSliderControl
            id="simCbr"
            label={isFa ? 'مقاومت بستر ( CBR )' : 'Subgrade CBR'}
            value={subgradeCbr}
            valueDisplay={`${subgradeCbr}%`}
            min={2}
            max={20}
            step={1}
            onChange={(v) => {
              onUserInteract();
              setSubgradeCbr(v);
            }}
          />
        </div>

        {/* Live Stress Bulb SVG */}
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#111D22] p-2">
          <svg viewBox="0 0 360 190" className="w-full h-auto max-h-56" role="img" aria-label="Pavement stress bulb diagram">
            {/* Wheel Load */}
            <rect x="155" y="6" width="50" height="22" rx="6" fill="#0F172A" />
            <text x="180" y="21" textAnchor="middle" fontSize="9.5" fill="#FFFFFF" fontWeight="700">{`${axleLoadSimKN} kN`}</text>
            {/* Asphalt */}
            <rect x="16" y="30" width="328" height={haPx} fill="#334155" />
            {/* Base */}
            <rect x="16" y={yBase} width="328" height={hbPx} fill="#94A3B8" />
            {/* Subgrade */}
            <rect x="16" y={ySub} width="328" height={Math.max(30, 180 - ySub)} fill="#D97706" fillOpacity="0.28" />
            {/* Stress Spread Polygon */}
            <polygon
              points={`158,30 202,30 ${Math.min(340, 180 + bulbSpread)},${ySub} ${Math.max(20, 180 - bulbSpread)},${ySub}`}
              fill={statusColor}
              fillOpacity="0.34"
              stroke={statusColor}
              strokeWidth="2"
            />
            <text x="24" y={30 + haPx / 2 + 3} fontSize="9" fill="#FFFFFF">{`HMA ${asphaltHaCm}cm`}</text>
            <text x="24" y={yBase + hbPx / 2 + 3} fontSize="9" fill="#0F172A">{`Base ${baseHbCm}cm`}</text>
            <text x="180" y={Math.min(176, ySub + 20)} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={statusColor}>
              {`σ_sub = ${st.sim.subgradeStressKPa.toFixed(1)} kPa (CBR ${subgradeCbr}%)`}
            </text>
          </svg>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'تنش روی بستر' : 'Subgrade σ'}</div>
            <bdi dir="ltr" className="text-sm font-mono font-bold text-[#0066D6] dark:text-sky-400">
              {st.sim.subgradeStressKPa.toFixed(1)} kPa
            </bdi>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'مدول برجهندگی Mᵣ' : 'Resilient Mᵣ'}</div>
            <bdi dir="ltr" className="text-sm font-mono font-bold text-[#173B59] dark:text-white">
              {st.sim.mrMPa.toFixed(1)} MPa
            </bdi>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'ضریب ایمنی FS' : 'Safety Factor'}</div>
            <bdi dir="ltr" className="text-sm font-mono font-bold text-emerald-700 dark:text-emerald-400">
              {st.sim.safetyFactor.toFixed(2)}
            </bdi>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'وضعیت بستر' : 'Status'}</div>
            <span className="text-[11px] font-bold" style={{ color: statusColor }}>
              {isFa ? statusFa : st.sim.status.toUpperCase()}
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Stage 7: Case A vs Case B Comparison
  if (preset.highlightMode === 'case_comparison') {
    return (
      <div
        data-testid="sim-f4_flex_pave-comparison"
        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D161A] p-3.5 sm:p-4 space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50/60 dark:bg-rose-950/30 p-3 space-y-1">
            <div className="text-xs font-extrabold text-rose-800 dark:text-rose-300">
              {isFa ? 'حالت الف (نازک): ۶ سانت آسفالت + ۱۵ سانت اساس' : 'Case A (Thin): 6 cm HMA + 15 cm Base'}
            </div>
            <bdi dir="ltr" className="block text-base font-mono font-extrabold text-rose-700 dark:text-rose-300">
              σ ≈ {st.caseA.subgradeStressKPa.toFixed(1)} kPa
            </bdi>
          </div>
          <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/30 p-3 space-y-1">
            <div className="text-xs font-extrabold text-emerald-800 dark:text-emerald-300">
              {isFa ? 'حالت ب (تقویت‌شده): ۱۲ سانت آسفالت + ۳۰ سانت اساس' : 'Case B (Strengthened): 12 cm HMA + 30 cm Base'}
            </div>
            <bdi dir="ltr" className="block text-base font-mono font-extrabold text-emerald-700 dark:text-emerald-300">
              σ ≈ {st.caseB.subgradeStressKPa.toFixed(1)} kPa ({st.caseABDamageRatio.toFixed(0)}× {isFa ? 'آسیب کمتر' : 'less damage'})
            </bdi>
          </div>
        </div>
      </div>
    );
  }

  // Stage 9: Quiz
  if (preset.highlightMode === 'quiz') {
    const options = [
      { fa: 'لایه‌بندی مناسب + بستر متراکم + زهکشی مؤثر', en: 'Proper layers + compacted subgrade + effective drainage', correct: true },
      { fa: 'فقط ضخیم کردن رویه آسفالت بدون توجه به زهکشی', en: 'Only making asphalt thicker without drainage', correct: false },
      { fa: 'حذف لایهٔ اساس و ریختن آسفالت مستقیم روی خاک', en: 'Skipping the base layer directly on raw soil', correct: false },
    ];
    return (
      <div
        data-testid="sim-f4_flex_pave-quiz"
        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D161A] p-3.5 sm:p-4 space-y-3"
      >
        <div className="text-xs sm:text-sm font-extrabold text-[#173B59] dark:text-white">
          {isFa
            ? 'آزمونک: برای جلوگیری از نشست و ترک‌های زودرس روی یک بستر ضعیف، کدام راهکار مهندسی درست است؟'
            : 'Quiz: Which engineering strategy best prevents premature rutting and cracking on weak subgrade?'}
        </div>
        <div className="grid grid-cols-1 gap-2">
          {options.map((opt, idx) => {
            const selected = quizChoice === idx;
            return (
              <button
                key={idx}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  onUserInteract();
                  setQuizChoice(idx);
                }}
                className={`min-h-[44px] px-3 py-2.5 rounded-xl border text-xs font-bold text-start transition-colors cursor-pointer ${
                  selected
                    ? opt.correct
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-rose-600 text-white border-rose-600'
                    : 'bg-white dark:bg-[#111D22] text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700'
                }`}
              >
                {isFa ? opt.fa : opt.en}
              </button>
            );
          })}
        </div>
        {quizChoice !== null && (
          <div
            className={`rounded-xl border p-3 text-xs leading-relaxed flex items-start gap-2 ${
              options[quizChoice].correct
                ? 'border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                : 'border-rose-300 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200'
            }`}
          >
            {options[quizChoice].correct ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <XCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <span>
              {isFa
                ? 'روسازی یک سامانهٔ هماهنگ است: پخش بار لایه‌ای، بستر متراکم و خروج سریع آب در کنار هم عمر جاده را تضمین می‌کنند.'
                : 'A durable pavement requires all three working together: layered load spreading, compacted subgrade, and rapid drainage.'}
            </span>
          </div>
        )}
      </div>
    );
  }

  return null;
};
