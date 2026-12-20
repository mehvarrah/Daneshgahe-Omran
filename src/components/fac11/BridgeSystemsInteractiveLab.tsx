import React, { useMemo } from 'react';
import { Calculator, Scale } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { CALCULATORS } from '../../data/calculators_catalog';
import { evaluateThreeAxleTruckReference } from '../../lib/special_structures/bridge_moving_load';
import { BridgeMovingLoadWidget } from './BridgeMovingLoadWidget';
import { BridgeAnatomyAndTypologies } from './BridgeAnatomyAndTypologies';

interface BridgeSystemsInteractiveLabProps {
  langMode: LangMode;
  onOpenSpecialStructuresLab?: () => void;
}

export const BridgeSystemsInteractiveLab: React.FC<BridgeSystemsInteractiveLabProps> = ({
  langMode,
  onOpenSpecialStructuresLab,
}) => {
  const isEn = langMode === 'en';
  const specialCalc = useMemo(
    () => CALCULATORS.find((c) => c.id === 'special_structures_lab'),
    []
  );
  const threeAxleRef = useMemo(() => evaluateThreeAxleTruckReference(), []);

  return (
    <section
      className="space-y-4"
      aria-label={
        isEn ? 'Interactive Bridge Systems Laboratory' : 'آزمایشگاه تعاملی سیستم‌های پل و بار متحرک'
      }
    >
      {/* 1. Guess-first Moving Load Experiment */}
      <BridgeMovingLoadWidget
        langMode={langMode}
        variant="lesson_lab"
        onOpenSpecialCalc={onOpenSpecialStructuresLab}
        calcCatalogNum={specialCalc?.num}
      />

      {/* 2. Bridge Anatomy Load-Path & 4 Typologies */}
      <BridgeAnatomyAndTypologies langMode={langMode} />

      {/* 3. Bridge from Single-Load Model to 3-Axle Moving Truck & Full Calculator */}
      <div className="rounded-2xl border border-[#0065CF]/25 bg-[#F2F8FF]/85 dark:bg-[#122436] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-extrabold text-[#102B42] dark:text-white">
            <Scale className="w-4 h-4 text-[#0065CF] dark:text-[#8DCAFF] shrink-0" aria-hidden="true" />
            <span>
              {isEn
                ? 'From One Point Load to a Real 3-Axle Truck (L = 30 m)'
                : 'گذار از یک بار متمرکز به کامیون سه‌محورهٔ واقعی (دهانهٔ ۳۰ متر)'}
            </span>
          </div>
          {onOpenSpecialStructuresLab && (
            <button
              type="button"
              onClick={onOpenSpecialStructuresLab}
              className="min-h-11 rounded-full bg-[#0065CF] hover:bg-[#0054B5] text-white text-xs font-bold px-4 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Calculator className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {isEn
                  ? `Open Special Structures Lab (Tool #${specialCalc?.num ?? '28'})`
                  : `باز کردن آزمایشگاه سازه‌های خاص (ابزار ${specialCalc?.num ?? '۲۸'})`}
              </span>
            </button>
          )}
        </div>

        <p className="text-xs sm:text-sm text-[#2D4A63] dark:text-[#C8D9E8] leading-relaxed">
          {isEn
            ? `In the 3-axle worked example below (35, 145, and 145 kN spaced at 4.3 m on a 30 m span), total weight is ${threeAxleRef.totalLoad_kN} kN. If all ${threeAxleRef.totalLoad_kN} kN sat at one single point at midspan, M_max would be P·L/4 = ${threeAxleRef.singleLumpedLoadMoment_kNm.toFixed(1)} kN·m. Because the axles spread the weight along 8.6 m, Barré's theorem gives M_max = ${threeAxleRef.maxMoment_kNm.toFixed(1)} kN·m — about ${threeAxleRef.momentReductionPercent.toFixed(1)}% lower!`
            : `در مثال تشریحی کامیون سه‌محوره (محورهای ۳۵، ۱۴۵ و ۱۴۵ کیلونیوتن با فاصلهٔ ۴.۳ متر روی دهانهٔ ۳۰ متر)، وزن کل برابر ${threeAxleRef.totalLoad_kN} kN است. اگر کل این وزن در یک نقطهٔ وسط دهانه جمع می‌شد، لنگر بیشینه برابر P·L/4 = ${threeAxleRef.singleLumpedLoadMoment_kNm.toFixed(1)} kN·m می‌شد؛ اما چون بار روی سه محور در طول ۸.۶ متر پخش شده، بر پایهٔ قضیهٔ باره لنگر بیشینه به ${threeAxleRef.maxMoment_kNm.toFixed(1)} kN·m کاهش می‌یابد (حدود ${threeAxleRef.momentReductionPercent.toFixed(1)}٪ کمتر).`}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="rounded-xl bg-white dark:bg-[#0B1722] border border-[#173B59]/12 dark:border-[#243B4E] p-3">
            <div className="text-[#476177] dark:text-[#9CB2C2] font-semibold">
              {isEn ? 'Single-Lumped Model (P·L/4)' : 'مدل یک بار متمرکز معادل'}
            </div>
            <div className="mt-1 font-mono-tabular font-extrabold text-sm text-[#102B42] dark:text-white" dir="ltr">
              {threeAxleRef.singleLumpedLoadMoment_kNm.toFixed(1)} kN·m
            </div>
          </div>
          <div className="rounded-xl bg-white dark:bg-[#0B1722] border border-violet-500/25 p-3">
            <div className="text-violet-700 dark:text-violet-300 font-semibold">
              {isEn ? '3-Axle Truck (Barré Exact)' : 'کامیون ۳محوره (قضیهٔ باره)'}
            </div>
            <div className="mt-1 font-mono-tabular font-extrabold text-sm text-[#102B42] dark:text-white" dir="ltr">
              {threeAxleRef.maxMoment_kNm.toFixed(1)} kN·m
            </div>
          </div>
          <div className="rounded-xl bg-white dark:bg-[#0B1722] border border-emerald-500/25 p-3">
            <div className="text-emerald-700 dark:text-emerald-300 font-semibold">
              {isEn ? 'Load-Spread Relief' : 'کاهش لنگر به‌دلیل پخش محورها'}
            </div>
            <div className="mt-1 font-mono-tabular font-extrabold text-sm text-emerald-700 dark:text-emerald-300" dir="ltr">
              −{threeAxleRef.momentReductionPercent.toFixed(1)}%
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
