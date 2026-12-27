import React, { useMemo, useState } from 'react';
import { FrameModel, SECTION_PROFILES } from '../../lib/structural/frame2d_engine';
import {
  ContinuousBeamParams,
  PortalFrameParams,
  TrussParams,
  generateContinuousBeamModel,
  generatePortalFrameModel,
  generateTrussModel,
} from '../../lib/structural/frame2d_utils';
import { Grid3X3, Keyboard, Layers, Sparkles, X } from 'lucide-react';
import { UniversityGlassButton } from '../university-glass';

interface Frame2DQuickGeneratorModalProps {
  open: boolean;
  uiLang: 'fa' | 'en';
  onClose: () => void;
  onGenerate: (model: FrameModel) => void;
}

type GenKind = 'portal' | 'truss' | 'beam';

export const Frame2DQuickGeneratorModal: React.FC<Frame2DQuickGeneratorModalProps> = ({
  open,
  uiLang,
  onClose,
  onGenerate,
}) => {
  const [kind, setKind] = useState<GenKind>('portal');

  const [portal, setPortal] = useState<PortalFrameParams>({
    bays: 2,
    stories: 2,
    bayWidth_m: 5,
    storyHeight_m: 3.5,
    baseSupport: 'fixed',
    floorUdl_kNm: 18,
    roofUdl_kNm: 12,
    lateralStoryForce_kN: 20,
    beamSectionId: 'IPE240',
    colSectionId: 'HEB200',
  });

  const [truss, setTruss] = useState<TrussParams>({
    style: 'pratt',
    panels: 6,
    span_m: 12,
    height_m: 2.5,
    jointLoad_kN: 25,
    loadChord: 'top',
    sectionId: 'BOX120',
  });

  const [beam, setBeam] = useState<ContinuousBeamParams>({
    spans: 3,
    spanLength_m: 5,
    udl_kNm: 16,
    midPointLoad_kN: 20,
    leftSupport: 'pin',
    sectionId: 'IPE240',
  });

  const previewModel = useMemo(() => {
    if (kind === 'portal') return generatePortalFrameModel(portal);
    if (kind === 'truss') return generateTrussModel(truss);
    return generateContinuousBeamModel(beam);
  }, [kind, portal, truss, beam]);

  const previewGeometry = useMemo(() => {
    const xs = previewModel.nodes.map((n) => n.x);
    const ys = previewModel.nodes.map((n) => n.y);
    const minX = Math.min(...xs, 0);
    const maxX = Math.max(...xs, 1);
    const minY = Math.min(...ys, 0);
    const maxY = Math.max(...ys, 1);
    const spanX = Math.max(1, maxX - minX);
    const spanY = Math.max(1, maxY - minY);
    const w = 320;
    const h = 150;
    const pad = 24;
    const scale = Math.min((w - pad * 2) / spanX, (h - pad * 2) / spanY);
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const toX = (x: number) => w / 2 + (x - cx) * scale;
    const toY = (y: number) => h / 2 - (y - cy) * scale;
    return { w, h, toX, toY };
  }, [previewModel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white dark:bg-[#101C26] border border-slate-200 dark:border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              {uiLang === 'fa' ? 'سازنده پارامتریک سازه دوبعدی' : 'Parametric 2D Structure Builder'}
            </h3>
          </div>
          <button
 type="button"
 onClick={onClose}
 className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
 aria-label="Close"
 >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Template Selector Tabs */}
        <div className="grid grid-cols-3 gap-1.5 px-4 sm:px-5 pt-3.5">
          {(
            [
              { id: 'portal' as const, fa: 'قاب چندطبقه', en: 'Portal Frame' },
              { id: 'truss' as const, fa: 'خرپای دوبعدی', en: '2D Truss' },
              { id: 'beam' as const, fa: 'تیر پیوسته', en: 'Cont. Beam' },
            ]
          ).map((t) => (
            <button
 key={t.id}
 type="button"
 onClick={() => setKind(t.id)}
 className={`min-h-[38px] px-2.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
 kind === t.id
 ? 'bg-teal-700 border-teal-700 text-white shadow-sm'
 : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
 }`}
 >
              {uiLang === 'fa' ? t.fa : t.en}
            </button>
          ))}
        </div>

        {/* Scrollable Body */}
        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto">
          {/* Live Wireframe Preview */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#091218] p-2.5">
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1.5 px-1">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {uiLang === 'fa' ? previewModel.titleFa : previewModel.titleEn}
              </span>
              <span dir="ltr" className="font-mono-tabular">
                {previewModel.nodes.length} {uiLang === 'fa' ? 'گره' : 'Nodes'} · {previewModel.members.length}{' '}
                {uiLang === 'fa' ? 'عضو' : 'Members'}
              </span>
            </div>
            <svg viewBox={`0 0 ${previewGeometry.w} ${previewGeometry.h}`} className="w-full h-36 block">
              {previewModel.members.map((m) => {
                const n1 = previewModel.nodes.find((n) => n.id === m.startId);
                const n2 = previewModel.nodes.find((n) => n.id === m.endId);
                if (!n1 || !n2) return null;
                return (
                  <line
                    key={m.id}
                    x1={previewGeometry.toX(n1.x)}
                    y1={previewGeometry.toY(n1.y)}
                    x2={previewGeometry.toX(n2.x)}
                    y2={previewGeometry.toY(n2.y)}
                    className={
                      m.kind === 'truss'
                        ? 'stroke-amber-500 dark:stroke-amber-400'
                        : 'stroke-teal-700 dark:stroke-teal-400'
                    }
                    strokeWidth="2.2"
                  />
                );
              })}
              {previewModel.nodes.map((n) => {
                const x = previewGeometry.toX(n.x);
                const y = previewGeometry.toY(n.y);
                return (
                  <g key={n.id}>
                    <circle
                      cx={x}
                      cy={y}
                      r={n.support !== 'free' ? 4 : 2.8}
                      className={
                        n.support !== 'free'
                          ? 'fill-emerald-600 dark:fill-emerald-400'
                          : 'fill-slate-700 dark:fill-slate-200'
                      }
                    />
                    {Math.abs(n.fx_kN) > 0 && (
                      <line x1={x - 14} y1={y} x2={x - 4} y2={y} className="stroke-rose-500" strokeWidth="1.8" />
                    )}
                    {Math.abs(n.fy_kN) > 0 && (
                      <line x1={x} y1={y - 14} x2={x} y2={y - 4} className="stroke-rose-500" strokeWidth="1.8" />
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Portal Frame Form */}
          {kind === 'portal' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {uiLang === 'fa' ? 'تعداد دهانه (۱–۶)' : 'Bays (1–6)'}
                </span>
                <input
                  type="number"
                  min={1}
                  max={6}
                  dir="ltr"
                  value={portal.bays}
                  onChange={(e) => setPortal((p) => ({ ...p, bays: Math.max(1, Math.min(6, Number(e.target.value) || 1)) }))}
                  className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-[#132230] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {uiLang === 'fa' ? 'تعداد طبقه (۱–۶)' : 'Stories (1–6)'}
                </span>
                <input
                  type="number"
                  min={1}
                  max={6}
                  dir="ltr"
                  value={portal.stories}
                  onChange={(e) => setPortal((p) => ({ ...p, stories: Math.max(1, Math.min(6, Number(e.target.value) || 1)) }))}
                  className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-[#132230] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {uiLang === 'fa' ? 'تکیه‌گاه پایه' : 'Base Support'}
                </span>
                <select
                  value={portal.baseSupport}
                  onChange={(e) => setPortal((p) => ({ ...p, baseSupport: e.target.value as 'fixed' | 'pin' }))}
                  className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-[#132230] border border-slate-200 dark:border-slate-700"
                >
                  <option value="fixed">{uiLang === 'fa' ? 'گیردار (Fixed)' : 'Fixed'}</option>
                  <option value="pin">{uiLang === 'fa' ? 'مفصلی (Pin)' : 'Pinned'}</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {uiLang === 'fa' ? 'عرض دهانه (m)' : 'Bay Width (m)'}
                </span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  step={0.5}
                  dir="ltr"
                  value={portal.bayWidth_m}
                  onChange={(e) => setPortal((p) => ({ ...p, bayWidth_m: Number(e.target.value) || 5 }))}
                  className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-[#132230] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {uiLang === 'fa' ? 'ارتفاع طبقه (m)' : 'Story Height (m)'}
                </span>
                <input
                  type="number"
                  min={1}
                  max={12}
                  step={0.5}
                  dir="ltr"
                  value={portal.storyHeight_m}
                  onChange={(e) => setPortal((p) => ({ ...p, storyHeight_m: Number(e.target.value) || 3.5 }))}
                  className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-[#132230] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {uiLang === 'fa' ? 'بار جانبی بام (kN)' : 'Top Lateral Fx (kN)'}
                </span>
                <input
                  type="number"
                  step={5}
                  dir="ltr"
                  value={portal.lateralStoryForce_kN}
                  onChange={(e) => setPortal((p) => ({ ...p, lateralStoryForce_kN: Number(e.target.value) || 0 }))}
                  className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-[#132230] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {uiLang === 'fa' ? 'بار طبقات w (kN/m)' : 'Floor UDL (kN/m)'}
                </span>
                <input
                  type="number"
                  step={2}
                  dir="ltr"
                  value={portal.floorUdl_kNm}
                  onChange={(e) => setPortal((p) => ({ ...p, floorUdl_kNm: Number(e.target.value) || 0 }))}
                  className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-[#132230] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {uiLang === 'fa' ? 'مقطع تیرها' : 'Beam Profile'}
                </span>
                <select
                  value={portal.beamSectionId}
                  onChange={(e) => setPortal((p) => ({ ...p, beamSectionId: e.target.value }))}
                  className="w-full px-2 py-2 rounded-lg bg-white dark:bg-[#132230] border border-slate-200 dark:border-slate-700"
                >
                  {SECTION_PROFILES.map((sp) => (
                    <option key={sp.id} value={sp.id}>
                      {sp.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {uiLang === 'fa' ? 'مقطع ستون‌ها' : 'Column Profile'}
                </span>
                <select
                  value={portal.colSectionId}
                  onChange={(e) => setPortal((p) => ({ ...p, colSectionId: e.target.value }))}
                  className="w-full px-2 py-2 rounded-lg bg-white dark:bg-[#132230] border border-slate-200 dark:border-slate-700"
                >
                  {SECTION_PROFILES.map((sp) => (
                    <option key={sp.id} value={sp.id}>
                      {sp.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}

          {/* Truss Form */}
          {kind === 'truss' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {uiLang === 'fa' ? 'الگوی خرپا' : 'Truss Style'}
                </span>
                <select
                  value={truss.style}
                  onChange={(e) => setTruss((p) => ({ ...p, style: e.target.value as TrussParams['style'] }))}
                  className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-[#132230] border border-slate-200 dark:border-slate-700"
                >
                  <option value="pratt">{uiLang === 'fa' ? 'پرات (Pratt)' : 'Pratt'}</option>
                  <option value="warren">{uiLang === 'fa' ? 'وارن (Warren)' : 'Warren'}</option>
                  <option value="howe">{uiLang === 'fa' ? 'هاو (Howe)' : 'Howe'}</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {uiLang === 'fa' ? 'تعداد پنل (زوج)' : 'Panels (Even)'}
                </span>
                <input
                  type="number"
                  min={2}
                  max={12}
                  step={2}
                  dir="ltr"
                  value={truss.panels}
                  onChange={(e) => setTruss((p) => ({ ...p, panels: Math.max(2, Math.min(12, Number(e.target.value) || 4)) }))}
                  className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-[#132230] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {uiLang === 'fa' ? 'دهانه کل L (m)' : 'Total Span (m)'}
                </span>
                <input
                  type="number"
                  min={2}
                  max={48}
                  step={1}
                  dir="ltr"
                  value={truss.span_m}
                  onChange={(e) => setTruss((p) => ({ ...p, span_m: Number(e.target.value) || 12 }))}
                  className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-[#132230] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {uiLang === 'fa' ? 'ارتفاع خرپا H (m)' : 'Depth H (m)'}
                </span>
                <input
                  type="number"
                  min={0.8}
                  max={12}
                  step={0.25}
                  dir="ltr"
                  value={truss.height_m}
                  onChange={(e) => setTruss((p) => ({ ...p, height_m: Number(e.target.value) || 2.5 }))}
                  className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-[#132230] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {uiLang === 'fa' ? 'بار هر گره P (kN)' : 'Joint Load P (kN)'}
                </span>
                <input
                  type="number"
                  step={5}
                  dir="ltr"
                  value={truss.jointLoad_kN}
                  onChange={(e) => setTruss((p) => ({ ...p, jointLoad_kN: Number(e.target.value) || 0 }))}
                  className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-[#132230] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {uiLang === 'fa' ? 'محل بارگذاری' : 'Loaded Chord'}
                </span>
                <select
                  value={truss.loadChord}
                  onChange={(e) => setTruss((p) => ({ ...p, loadChord: e.target.value as 'top' | 'bottom' }))}
                  className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-[#132230] border border-slate-200 dark:border-slate-700"
                >
                  <option value="top">{uiLang === 'fa' ? 'یال بالا' : 'Top Chord'}</option>
                  <option value="bottom">{uiLang === 'fa' ? 'یال پایین' : 'Bottom Chord'}</option>
                </select>
              </label>
            </div>
          )}

          {/* Continuous Beam Form */}
          {kind === 'beam' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {uiLang === 'fa' ? 'تعداد دهانه (۱–۶)' : 'Spans (1–6)'}
                </span>
                <input
                  type="number"
                  min={1}
                  max={6}
                  dir="ltr"
                  value={beam.spans}
                  onChange={(e) => setBeam((p) => ({ ...p, spans: Math.max(1, Math.min(6, Number(e.target.value) || 1)) }))}
                  className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-[#132230] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {uiLang === 'fa' ? 'طول هر دهانه (m)' : 'Span Length (m)'}
                </span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  step={0.5}
                  dir="ltr"
                  value={beam.spanLength_m}
                  onChange={(e) => setBeam((p) => ({ ...p, spanLength_m: Number(e.target.value) || 5 }))}
                  className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-[#132230] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {uiLang === 'fa' ? 'تکیه‌گاه ابتدا' : 'Start Support'}
                </span>
                <select
                  value={beam.leftSupport}
                  onChange={(e) => setBeam((p) => ({ ...p, leftSupport: e.target.value as 'pin' | 'fixed' }))}
                  className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-[#132230] border border-slate-200 dark:border-slate-700"
                >
                  <option value="pin">{uiLang === 'fa' ? 'مفصلی (Pin)' : 'Pinned'}</option>
                  <option value="fixed">{uiLang === 'fa' ? 'گیردار (Fixed)' : 'Fixed'}</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {uiLang === 'fa' ? 'بار گسترده w (kN/m)' : 'UDL w (kN/m)'}
                </span>
                <input
                  type="number"
                  step={2}
                  dir="ltr"
                  value={beam.udl_kNm}
                  onChange={(e) => setBeam((p) => ({ ...p, udl_kNm: Number(e.target.value) || 0 }))}
                  className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-[#132230] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {uiLang === 'fa' ? 'بار میانه دهانه P (kN)' : 'Midspan P (kN)'}
                </span>
                <input
                  type="number"
                  step={5}
                  dir="ltr"
                  value={beam.midPointLoad_kN}
                  onChange={(e) => setBeam((p) => ({ ...p, midPointLoad_kN: Number(e.target.value) || 0 }))}
                  className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-[#132230] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {uiLang === 'fa' ? 'مقطع تیر' : 'Section'}
                </span>
                <select
                  value={beam.sectionId}
                  onChange={(e) => setBeam((p) => ({ ...p, sectionId: e.target.value }))}
                  className="w-full px-2 py-2 rounded-lg bg-white dark:bg-[#132230] border border-slate-200 dark:border-slate-700"
                >
                  {SECTION_PROFILES.map((sp) => (
                    <option key={sp.id} value={sp.id}>
                      {sp.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2 px-4 sm:px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0B141C]">
          <UniversityGlassButton
 size="md"
 material="clear"
 tint={0.35}
 onClick={onClose}
 className="text-slate-700 dark:text-slate-200"
 >
            {uiLang === 'fa' ? 'انصراف' : 'Cancel'}
          </UniversityGlassButton>
          <UniversityGlassButton
 size="md"
 material="tinted"
 icon={<Grid3X3 className="w-3.5 h-3.5" />}
 onClick={() => {
 onGenerate(previewModel);
 onClose();
 }}
 className="bg-[#173B59] text-white font-bold dark:bg-[#1F4E75]"
 >
            {uiLang === 'fa' ? 'ساخت و بارگذاری روی بوم' : 'Generate & Load on Canvas'}
          </UniversityGlassButton>
        </div>
      </div>
    </div>
  );
};

interface Frame2DShortcutsModalProps {
  open: boolean;
  uiLang: 'fa' | 'en';
  onClose: () => void;
}

export const Frame2DShortcutsModal: React.FC<Frame2DShortcutsModalProps> = ({ open, uiLang, onClose }) => {
  if (!open) return null;

  const rows: { keys: string; fa: string; en: string }[] = [
    { keys: 'V', fa: 'ابزار انتخاب و کشیدن', en: 'Select & Drag tool' },
    { keys: 'H', fa: 'جابجایی بوم (Pan)', en: 'Pan canvas' },
    { keys: 'F', fa: 'ترسیم عضو قابی (Frame)', en: 'Draw Frame member' },
    { keys: 'T', fa: 'ترسیم عضو خرپایی (Truss)', en: 'Draw Truss member' },
    { keys: 'N', fa: 'افزودن گره جدید', en: 'Add Node' },
    { keys: 'J', fa: 'مفصل داخلی (M = 0)', en: 'Internal Hinge release' },
    { keys: 'E', fa: 'پاک‌کن (حذف گره/عضو/بار)', en: 'Eraser tool' },
    { keys: 'G', fa: 'باز کردن سازنده پارامتریک سازه', en: 'Open Parametric Builder' },
    { keys: '0', fa: 'فیت کردن سازه در کادر (Fit View)', en: 'Fit View to structure' },
    { keys: '+ / −', fa: 'بزرگ‌نمایی / کوچک‌نمایی بوم', en: 'Zoom In / Zoom Out' },
    { keys: 'Ctrl + Z', fa: 'واگرد (Undo)', en: 'Undo last edit' },
    { keys: 'Ctrl + Y', fa: 'ازنو (Redo)', en: 'Redo edit' },
    { keys: 'Delete', fa: 'حذف بار، عضو یا گره انتخاب‌شده', en: 'Delete selected load / member / node' },
    { keys: 'Esc', fa: 'لغو ابزار / پاک کردن انتخاب / بستن تمام‌صفحه', en: 'Cancel tool / Deselect / Exit Fullscreen' },
  ];

  return (
    <div
      className="fixed inset-0 z-[70] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-[#101C26] border border-slate-200 dark:border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Keyboard className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {uiLang === 'fa' ? 'کلیدهای میانبر ایستگاه CAD' : 'CAD Keyboard Shortcuts'}
            </h3>
          </div>
          <button
 type="button"
 onClick={onClose}
 className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
 >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4 max-h-[70vh] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
          {rows.map((r) => (
            <div key={r.keys} className="flex items-center justify-between gap-3 py-2">
              <span className="text-slate-700 dark:text-slate-200">{uiLang === 'fa' ? r.fa : r.en}</span>
              <kbd
                dir="ltr"
                className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 font-mono-tabular text-[11px] font-bold text-slate-800 dark:text-slate-100 shrink-0"
              >
                {r.keys}
              </kbd>
            </div>
          ))}
        </div>
        <div className="px-4 py-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B141C] flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" />
            {uiLang === 'fa' ? 'کلید میانی ماوس = جابجایی بوم · اسکرول = زوم' : 'Middle-click drag = Pan · Scroll = Zoom'}
          </span>
        </div>
      </div>
    </div>
  );
};
