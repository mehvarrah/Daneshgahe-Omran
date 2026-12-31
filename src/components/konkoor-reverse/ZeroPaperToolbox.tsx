import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Calculator,
  Delete,
  Eraser,
  Grid,
  Pencil,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import {
  convertEngineeringUnit,
  ENGINEERING_UNIT_FAMILIES,
  evaluateMentalExpression,
  KONKOOR_CALC_CONSTANTS,
  ZERO_PAPER_CHEAT_GROUPS,
  type UnitFamilyId,
} from '../../lib/konkoor_reverse/mental_math_engine';
import { MathExpr } from './RichText';
import './zero_paper_toolbox.css';

type ToolboxTab = 'pad' | 'calc' | 'units';
type PadBackground = 'blank' | 'grid' | 'axes';
type InkChoice = 'primary' | 'crimson' | 'emerald';

interface StrokePoint {
  x: number;
  y: number;
}

interface Stroke {
  ink: InkChoice;
  points: StrokePoint[];
}

function resolveInkColor(ink: InkChoice, isDark: boolean): string {
  if (ink === 'crimson') return isDark ? '#FB7185' : '#E11D48';
  if (ink === 'emerald') return isDark ? '#34D399' : '#059669';
  return isDark ? '#EDF4FB' : '#102B42';
}

export function ZeroPaperToolbox() {
  const [open, setOpen] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);
  const drawer = useRef<HTMLElement>(null);
  const wasOpen = useRef(false);
  const [tab, setTab] = useState<ToolboxTab>('pad');

  /* --- Tab 1: Finger Scratchpad State --- */
  const [padBg, setPadBg] = useState<PadBackground>('grid');
  const [ink, setInk] = useState<InkChoice>('primary');
  const [strokeCount, setStrokeCount] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const strokesRef = useRef<Stroke[]>([]);
  const activeStrokeRef = useRef<Stroke | null>(null);

  /* --- Tab 2: Mini Scientific Calc State --- */
  const [expr, setExpr] = useState('');
  const [mem1, setMem1] = useState<string | null>(null);
  const [mem2, setMem2] = useState<string | null>(null);

  /* --- Tab 3: Unit Converter + Cheat State --- */
  const [unitFamily, setUnitFamily] = useState<UnitFamilyId>('stress');
  const [fromUnit, setFromUnit] = useState<string>('MPa');
  const [unitInput, setUnitInput] = useState<string>('25');
  const [activeCheatGroup, setActiveCheatGroup] = useState<string>('beams');

  const liveEval = useMemo(() => {
    if (!expr.trim()) return null;
    return evaluateMentalExpression(expr);
  }, [expr]);

  const activeFamilyDef = useMemo(
    () => ENGINEERING_UNIT_FAMILIES.find((f) => f.id === unitFamily) ?? ENGINEERING_UNIT_FAMILIES[0],
    [unitFamily]
  );

  const convertedRows = useMemo(() => {
    if (!unitInput.trim()) return [];
    const cleaned = unitInput
      .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
      .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
      .replace(/[٫،]/g, '.');
    const num = Number(cleaned);
    if (!Number.isFinite(num)) return [];
    return convertEngineeringUnit(unitFamily, fromUnit, num);
  }, [fromUnit, unitFamily, unitInput]);

  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const rect = wrap.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);

    const isDark =
      document.documentElement.classList.contains('dark') ||
      document.documentElement.getAttribute('data-theme') === 'dark';

    // Background guide (Grid or Coordinate Axes)
    if (padBg === 'grid' || padBg === 'axes') {
      ctx.save();
      ctx.strokeStyle = isDark ? 'rgba(148, 184, 214, 0.14)' : 'rgba(16, 43, 66, 0.08)';
      ctx.lineWidth = 1;
      const step = 24;
      for (let x = step; x < rect.width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, rect.height);
        ctx.stroke();
      }
      for (let y = step; y < rect.height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(rect.width, y);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (padBg === 'axes') {
      ctx.save();
      ctx.strokeStyle = isDark ? 'rgba(100, 181, 255, 0.55)' : 'rgba(0, 102, 214, 0.45)';
      ctx.lineWidth = 1.5;
      const cx = Math.round(rect.width / 2);
      const cy = Math.round(rect.height / 2);
      ctx.beginPath();
      ctx.moveTo(12, cy);
      ctx.lineTo(rect.width - 12, cy);
      ctx.moveTo(cx, 12);
      ctx.lineTo(cx, rect.height - 12);
      ctx.stroke();
      ctx.restore();
    }

    // Strokes
    const allStrokes = activeStrokeRef.current
      ? [...strokesRef.current, activeStrokeRef.current]
      : strokesRef.current;

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.6;

    for (const stroke of allStrokes) {
      if (stroke.points.length === 0) continue;
      ctx.strokeStyle = resolveInkColor(stroke.ink, isDark);
      ctx.fillStyle = resolveInkColor(stroke.ink, isDark);
      if (stroke.points.length === 1) {
        ctx.beginPath();
        ctx.arc(stroke.points[0].x, stroke.points[0].y, 1.8, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }
      ctx.beginPath();
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i += 1) {
        ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
      }
      ctx.stroke();
    }
  }, [padBg]);

  useEffect(() => {
    if (!open || tab !== 'pad') return;
    redrawCanvas();
    const wrap = wrapRef.current;
    if (!wrap || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => redrawCanvas());
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [open, tab, redrawCanvas]);

  useEffect(() => {
    if (!open) {
      if (wasOpen.current) launcher.current?.focus({preventScroll: true});
      wasOpen.current = false;
      return;
    }
    wasOpen.current = true;
    drawer.current?.querySelector<HTMLButtonElement>('[aria-selected=true]')?.focus({preventScroll: true});
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const pointFromEvent = (e: React.PointerEvent<HTMLCanvasElement>): StrokePoint => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    activeStrokeRef.current = { ink, points: [pointFromEvent(e)] };
    redrawCanvas();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!activeStrokeRef.current) return;
    activeStrokeRef.current.points.push(pointFromEvent(e));
    redrawCanvas();
  };

  const finishStroke = () => {
    if (!activeStrokeRef.current) return;
    strokesRef.current = [...strokesRef.current, activeStrokeRef.current];
    activeStrokeRef.current = null;
    setStrokeCount(strokesRef.current.length);
    redrawCanvas();
  };

  const handleUndo = () => {
    if (strokesRef.current.length === 0) return;
    strokesRef.current = strokesRef.current.slice(0, -1);
    setStrokeCount(strokesRef.current.length);
    redrawCanvas();
  };

  const handleClearCanvas = () => {
    strokesRef.current = [];
    activeStrokeRef.current = null;
    setStrokeCount(0);
    redrawCanvas();
  };

  const appendExpr = (snippet: string) => {
    setExpr((prev) => prev + snippet);
  };

  const handleEquals = () => {
    if (liveEval && liveEval.ok) {
      setExpr(liveEval.formatted);
    }
  };

  const handleMemoryTap = (slot: 1 | 2) => {
    const currentVal = slot === 1 ? mem1 : mem2;
    const setter = slot === 1 ? setMem1 : setMem2;
    if (!currentVal) {
      if (liveEval && liveEval.ok) setter(liveEval.formatted);
    } else {
      appendExpr(currentVal);
    }
  };

  const handleSelectFamily = (famId: UnitFamilyId) => {
    setUnitFamily(famId);
    const fam = ENGINEERING_UNIT_FAMILIES.find((f) => f.id === famId);
    if (fam) setFromUnit(fam.units[0].id);
  };

  const currentCheat =
    ZERO_PAPER_CHEAT_GROUPS.find((g) => g.id === activeCheatGroup) ?? ZERO_PAPER_CHEAT_GROUPS[0];

  if (!open) {
    return (
      <button
        type="button"
        ref={launcher}
        className="zpt-fab"
        onClick={() => setOpen(true)}
        data-testid="zero-paper-fab"
        aria-label="باز کردن جعبهٔ چرکنویس و ماشین‌حساب بی‌قلم"
      >
        <Pencil size={16} />
        <span>چرکنویس بی‌قلم</span>
      </button>
    );
  }

  return (
    <aside
      ref={drawer}
      className="zpt-drawer"
      dir="rtl"
      role="region"
      aria-label="جعبهٔ چرکنویس و ماشین‌حساب بی‌قلم"
      data-testid="zero-paper-drawer"
    >
      <div className="zpt-header">
        <div className="zpt-tabs" role="tablist" aria-label="ابزارهای بی‌قلم">
          <button
            type="button"
            role="tab"
            className="zpt-tab"
            aria-selected={tab === 'pad'}
            onClick={() => setTab('pad')}
            data-testid="zpt-tab-pad"
          >
            <Pencil size={14} />
            تختهٔ انگشتی
          </button>
          <button
            type="button"
            role="tab"
            className="zpt-tab"
            aria-selected={tab === 'calc'}
            onClick={() => setTab('calc')}
            data-testid="zpt-tab-calc"
          >
            <Calculator size={14} />
            حساب‌گر
          </button>
          <button
            type="button"
            role="tab"
            className="zpt-tab"
            aria-selected={tab === 'units'}
            onClick={() => setTab('units')}
            data-testid="zpt-tab-units"
          >
            <ArrowLeftRight size={14} />
            واحد و تقلب
          </button>
        </div>

        <button
          type="button"
          className="zpt-close"
          onClick={() => setOpen(false)}
          aria-label="بستن جعبهٔ بی‌قلم"
          data-testid="zpt-close"
        >
          <X size={17} />
        </button>
      </div>

      {/* TAB 1: FINGER SCRATCHPAD */}
      {tab === 'pad' && (
        <div className="zpt-body">
          <div className="zpt-pad-toolbar">
            <div className="zpt-tool-group" aria-label="رنگ قلم">
              {(
                [
                  { id: 'primary', color: '#0066D6', label: 'قلم اصلی' },
                  { id: 'crimson', color: '#E11D48', label: 'قلم قرمز نیروها' },
                  { id: 'emerald', color: '#059669', label: 'قلم سبز جواب' },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="zpt-ink-btn"
                  aria-label={c.label}
                  aria-pressed={ink === c.id}
                  onClick={() => setInk(c.id)}
                >
                  <span className="zpt-ink-dot" style={{ background: c.color }} />
                </button>
              ))}
            </div>

            <div className="zpt-tool-group">
              <button
                type="button"
                className="zpt-mini-btn"
                aria-pressed={padBg === 'grid'}
                onClick={() =>
                  setPadBg((b) => (b === 'blank' ? 'grid' : b === 'grid' ? 'axes' : 'blank'))
                }
                data-testid="zpt-pad-bg"
              >
                <Grid size={13} />
                {padBg === 'blank' ? 'ساده' : padBg === 'grid' ? 'شطرنجی' : 'محور XY'}
              </button>
              <button
                type="button"
                className="zpt-mini-btn"
                onClick={handleUndo}
                disabled={strokeCount === 0}
                aria-label="برگرداندن خط قبلی"
              >
                <Undo2 size={13} />
              </button>
              <button
                type="button"
                className="zpt-mini-btn"
                onClick={handleClearCanvas}
                disabled={strokeCount === 0}
                aria-label="پاک کردن تخته"
                data-testid="zpt-pad-clear"
              >
                <Eraser size={13} />
                پاک
              </button>
            </div>
          </div>

          <div className="zpt-canvas-wrap" ref={wrapRef}>
            <canvas
              ref={canvasRef}
              className="zpt-canvas"
              data-testid="zpt-canvas"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishStroke}
              onPointerCancel={finishStroke}
            />
            {strokeCount === 0 && (
              <div className="zpt-canvas-hint">
                با انگشت دیاگرام تیر، دایرهٔ مور یا حساب سرانگشتی بکش — سؤال بالا هنوز دیده می‌شود!
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: ONE-THUMB SCIENTIFIC CALCULATOR + CONSTANTS */}
      {tab === 'calc' && (
        <div className="zpt-body">
          <div className="zpt-calc-screen">
            <input
              type="text"
              className="zpt-calc-input"
              value={expr}
              onChange={(e) => setExpr(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleEquals();
              }}
              placeholder="10*4^2/8  یا  sqrt(50)"
              aria-label="عبارت ریاضی"
              data-testid="zpt-calc-input"
            />
            <div className="zpt-calc-out-row">
              {liveEval === null ? (
                <span className="text-xs text-[#6E889D] dark:text-[#8FB0CC]">
                  ضرب، توان، رادیکال، سینوس (درجه) و تبدیل به کسر خودکار
                </span>
              ) : liveEval.ok ? (
                <>
                  <span className="zpt-calc-result" data-testid="zpt-calc-result">
                    = {liveEval.formatted}
                  </span>
                  {liveEval.fractionHint && (
                    <span className="zpt-calc-frac" data-testid="zpt-calc-fraction">
                      {liveEval.fractionHint}
                    </span>
                  )}
                </>
              ) : (
                <span className="zpt-calc-err">{liveEval.errorFa}</span>
              )}
            </div>
          </div>

          <div className="zpt-const-strip" aria-label="ثابت‌های کنکوری و حافظه">
            <button
              type="button"
              className="zpt-const-chip"
              data-mem={mem1 ? 'filled' : 'empty'}
              onClick={() => handleMemoryTap(1)}
              onDoubleClick={() => setMem1(null)}
              title="ذخیره یا فراخوانی حافظه ۱"
              data-testid="zpt-mem-1"
            >
              {mem1 ? `M1:${mem1}` : 'M1+'}
            </button>
            <button
              type="button"
              className="zpt-const-chip"
              data-mem={mem2 ? 'filled' : 'empty'}
              onClick={() => handleMemoryTap(2)}
              onDoubleClick={() => setMem2(null)}
              title="ذخیره یا فراخوانی حافظه ۲"
            >
              {mem2 ? `M2:${mem2}` : 'M2+'}
            </button>
            {mem1 && (
              <button
                type="button"
                className="zpt-mini-btn"
                onClick={() => {
                  setMem1(null);
                  setMem2(null);
                }}
                aria-label="پاک کردن حافظه"
              >
                <Trash2 size={12} />
              </button>
            )}
            {KONKOOR_CALC_CONSTANTS.map((c) => (
              <button
                key={c.id}
                type="button"
                className="zpt-const-chip"
                onClick={() => appendExpr(c.insert)}
                title={c.hintFa}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="zpt-keypad">
            <button type="button" className="zpt-key" data-kind="clear" onClick={() => setExpr('')}>
              C
            </button>
            <button
              type="button"
              className="zpt-key"
              data-kind="op"
              onClick={() => setExpr((p) => p.slice(0, -1))}
              aria-label="پاک کردن آخرین کاراکتر"
            >
              <Delete size={16} className="mx-auto" />
            </button>
            <button type="button" className="zpt-key" data-kind="op" onClick={() => appendExpr('sqrt(')}>
              √
            </button>
            <button type="button" className="zpt-key" data-kind="op" onClick={() => appendExpr('/')}>
              ÷
            </button>

            <button type="button" className="zpt-key" onClick={() => appendExpr('7')}>7</button>
            <button type="button" className="zpt-key" onClick={() => appendExpr('8')}>8</button>
            <button type="button" className="zpt-key" onClick={() => appendExpr('9')}>9</button>
            <button type="button" className="zpt-key" data-kind="op" onClick={() => appendExpr('*')}>×</button>

            <button type="button" className="zpt-key" onClick={() => appendExpr('4')}>4</button>
            <button type="button" className="zpt-key" onClick={() => appendExpr('5')}>5</button>
            <button type="button" className="zpt-key" onClick={() => appendExpr('6')}>6</button>
            <button type="button" className="zpt-key" data-kind="op" onClick={() => appendExpr('-')}>−</button>

            <button type="button" className="zpt-key" onClick={() => appendExpr('1')}>1</button>
            <button type="button" className="zpt-key" onClick={() => appendExpr('2')}>2</button>
            <button type="button" className="zpt-key" onClick={() => appendExpr('3')}>3</button>
            <button type="button" className="zpt-key" data-kind="op" onClick={() => appendExpr('+')}>+</button>

            <button type="button" className="zpt-key" onClick={() => appendExpr('0')}>0</button>
            <button type="button" className="zpt-key" onClick={() => appendExpr('.')}>.</button>
            <button type="button" className="zpt-key" data-kind="op" onClick={() => appendExpr('^2')}>x²</button>
            <button type="button" className="zpt-key" data-kind="eq" onClick={handleEquals} data-testid="zpt-calc-eq">=</button>

            <button type="button" className="zpt-key" data-kind="op" onClick={() => appendExpr('(')}>(</button>
            <button type="button" className="zpt-key" data-kind="op" onClick={() => appendExpr(')')}>)</button>
            <button type="button" className="zpt-key" data-kind="op" onClick={() => appendExpr('sin(')}>sin</button>
            <button type="button" className="zpt-key" data-kind="op" onClick={() => appendExpr('cos(')}>cos</button>
          </div>
        </div>
      )}

      {/* TAB 3: UNIT CONVERTER + GOLDEN CHEAT SHEET */}
      {tab === 'units' && (
        <div className="zpt-body">
          <div className="zpt-unit-families">
            {ENGINEERING_UNIT_FAMILIES.map((f) => (
              <button
                key={f.id}
                type="button"
                className="zpt-mini-btn justify-center"
                aria-pressed={unitFamily === f.id}
                onClick={() => handleSelectFamily(f.id)}
              >
                {f.titleFa}
              </button>
            ))}
          </div>

          <div className="zpt-unit-input-row">
            <input
              type="text"
              inputMode="decimal"
              className="zpt-unit-input"
              dir="ltr"
              value={unitInput}
              onChange={(e) => setUnitInput(e.target.value)}
              aria-label="مقدار عددی برای تبدیل واحد"
              data-testid="zpt-unit-input"
            />
            <select
              className="zpt-unit-select"
              dir="ltr"
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value)}
              aria-label="واحد مبدأ"
            >
              {activeFamilyDef.units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>

          <div className="zpt-unit-results" data-testid="zpt-unit-results">
            {convertedRows.map((row) => (
              <div key={row.unitId} className="zpt-unit-card">
                <span className="zpt-unit-val">{row.formatted}</span>
                <span className="zpt-unit-lbl">{row.label}</span>
              </div>
            ))}
          </div>

          <div className="zpt-tip" dir="rtl">
            {unitFamily === 'stress' ? (
              <>
                قاعدهٔ طلایی بی‌قلم:{' '}
                <bdi dir="ltr" className="inline-block font-mono-tabular">
                  1 MPa ≈ 10 kgf/cm² = 1000 kPa = 1 N/mm²
                </bdi>
              </>
            ) : unitFamily === 'moment' ? (
              <>
                برای تبدیل <bdi dir="ltr">kN·m</bdi> به <bdi dir="ltr">N·mm</bdi> شش صفر اضافه کن{' '}
                <bdi dir="ltr">(×10⁶)</bdi> ·{' '}
                <bdi dir="ltr" className="inline-block font-mono-tabular">
                  1 tonf·m ≈ 10 kN·m
                </bdi>
              </>
            ) : unitFamily === 'inertia' ? (
              <>
                هر ۱ متر = ۱۰۰ سانتی‌متر ⇒{' '}
                <bdi dir="ltr" className="inline-block font-mono-tabular">
                  1 m⁴ = 10⁸ cm⁴ = 10¹² mm⁴
                </bdi>
              </>
            ) : unitFamily === 'angle' ? (
              <bdi dir="ltr" className="inline-block font-mono-tabular">
                180° = π rad · 30° = π/6 · 45° = π/4 · 60° = π/3 · 1 rad ≈ 57.3°
              </bdi>
            ) : (
              activeFamilyDef.konkoorTipFa
            )}
          </div>

          {/* Quick-Peek Golden Formulas */}
          <div className="zpt-tool-group flex-wrap pt-1">
            {ZERO_PAPER_CHEAT_GROUPS.map((g) => (
              <button
                key={g.id}
                type="button"
                className="zpt-mini-btn"
                aria-pressed={activeCheatGroup === g.id}
                onClick={() => setActiveCheatGroup(g.id)}
              >
                {g.titleFa}
              </button>
            ))}
          </div>

          <div className="zpt-cheat-list">
            {currentCheat.items.map((item) => (
              <div key={item.labelFa} className="zpt-cheat-item">
                <span className="zpt-cheat-lbl">{item.labelFa}</span>
                <div dir="ltr" className="text-left overflow-x-auto">
                  <MathExpr expr={item.expr} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
