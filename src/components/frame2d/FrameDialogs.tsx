import { X } from 'lucide-react';
import { Frame2DQuickGeneratorModal, Frame2DShortcutsModal } from '../structural/Frame2DQuickGeneratorModal';
import { CadSvgIcon } from './canvas/symbols';
import { useFrame } from './FrameContext';

export function FrameDialogs() {
  const {
    fileInputRef,
    handleGeneratedModel,
    handleImportJsonFile,
    loadDragPreview,
    setShowGeneratorModal,
    setShowShortcutsModal,
    setToast,
    showGeneratorModal,
    showShortcutsModal,
    toast,
    uiLang,
  } = useFrame();

  return (
    <>
      {' '}
      {/* Hidden File Input for JSON Project Import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleImportJsonFile}
        className="hidden"
      />
      {/* Inline Toast Feedback Banner */}
      {toast && !showGeneratorModal && !showShortcutsModal && (
        <div
          role="status"
          className={`frame-toast fixed bottom-4 left-1/2 -translate-x-1/2 z-[80] max-w-[92vw] px-4 py-2.5 rounded-xl shadow-xl border text-xs font-semibold flex items-center gap-2 backdrop-blur-md ${
            toast.tone === 'err'
              ? 'bg-rose-600/95 border-rose-400 text-white'
              : toast.tone === 'info'
                ? 'bg-slate-900/95 border-slate-700 text-white dark:bg-slate-100/95 dark:border-slate-300 dark:text-slate-900'
                : 'bg-teal-700/95 border-teal-500 text-white'
          }`}
        >
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="opacity-80 hover:opacity-100 cursor-pointer"
            aria-label="Dismiss"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
      {/* Floating Cursor Badge while dragging load token outside the SVG stage */}
      {loadDragPreview && !loadDragPreview.overSvg && (
        <div
          style={{ left: loadDragPreview.clientX + 14, top: loadDragPreview.clientY + 14 }}
          className={`fixed pointer-events-none z-50 px-2.5 py-1.5 rounded-lg shadow-xl border font-mono-tabular text-xs font-bold flex items-center gap-1.5 ${
            loadDragPreview.loadTool === 'load_w'
              ? 'bg-amber-500 text-white border-amber-300'
              : loadDragPreview.loadTool === 'load_m0' || loadDragPreview.loadTool === 'load_mz'
                ? 'bg-violet-600 text-white border-violet-400'
                : 'bg-rose-600 text-white border-rose-400'
          }`}
        >
          <CadSvgIcon
            kind={
              loadDragPreview.loadTool === 'load_w'
                ? 'udl'
                : loadDragPreview.loadTool === 'load_m0' || loadDragPreview.loadTool === 'load_mz'
                  ? 'moment'
                  : 'point_load'
            }
          />
          <span dir="ltr">
            {loadDragPreview.loadTool === 'load_w'
              ? `w = ${loadDragPreview.val} kN/m`
              : loadDragPreview.loadTool === 'load_p'
                ? `P = ${loadDragPreview.val} kN`
                : loadDragPreview.loadTool === 'load_m0'
                  ? `M₀ = ${loadDragPreview.val} kN·m`
                  : loadDragPreview.loadTool === 'load_fy'
                    ? `Fy = ${-loadDragPreview.val > 0 ? `+${-loadDragPreview.val}` : -loadDragPreview.val} kN`
                    : loadDragPreview.loadTool === 'load_fx'
                      ? `Fx = ${loadDragPreview.val} kN`
                      : `Mz = ${loadDragPreview.val} kN·m`}
          </span>
        </div>
      )}
      {/* Parametric Structure Generator & Keyboard Shortcuts Modals */}
      <Frame2DQuickGeneratorModal
        open={showGeneratorModal}
        uiLang={uiLang}
        onClose={() => setShowGeneratorModal(false)}
        onGenerate={handleGeneratedModel}
      />
      <Frame2DShortcutsModal
        open={showShortcutsModal}
        uiLang={uiLang}
        onClose={() => setShowShortcutsModal(false)}
      />
    </>
  );
}
