import { Download, FilePlus2, FileText, Keyboard, RotateCcw, Sparkles, Upload } from 'lucide-react';
import { RichMathText } from '../lesson/TextbookMath';
import { UniversityGlassButton } from '../university-glass';
import { FRAME_2D_PRESETS } from '../../lib/structural/frame2d_engine';
import { useFrame } from './FrameContext';
import { FrameCloudProjectsSection } from './FrameCloudProjectsSection';
import type { FrameCloudProjectsController } from './useFrameCloudProjects';

interface ProjectPanelProps {
  cloud?: FrameCloudProjectsController;
}

export function ProjectPanel({ cloud }: ProjectPanelProps) {
  const {
    activePresetMeta,
    fa,
    fileInputRef,
    handleDiscardDraft,
    handleExportJson,
    handleExportReport,
    handleExportSvg,
    handleNewBlank,
    handleReset,
    handleRestoreDraft,
    handleSelectPreset,
    model,
    presetId,
    savedDraft,
    setShowGeneratorModal,
    setShowShortcutsModal,
    uiLang,
  } = useFrame();

  return (
    <>
      <div className="frame-project uni-panel px-4 py-3.5 sm:px-5 sm:py-4 space-y-3">
        {savedDraft && (
          <div className="uni-callout flex flex-wrap items-center justify-between gap-2 text-xs text-[#173B59] dark:text-[#E6EDF3]">
            <span>
              {uiLang === 'fa'
                ? `پیش‌نویس ذخیره‌شده قبلی («${savedDraft.model.titleFa}» · ${savedDraft.model.nodes.length} گره، ${savedDraft.model.members.length} عضو) موجود است.`
                : `Auto-saved draft ("${savedDraft.model.titleEn}" · ${savedDraft.model.nodes.length} nodes, ${savedDraft.model.members.length} members) found.`}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleRestoreDraft}
                className="px-3 py-1.5 rounded-lg bg-[#173B59] hover:bg-[#1F4E75] text-white font-semibold cursor-pointer"
              >
                {uiLang === 'fa' ? 'بازیابی پیش‌نویس' : 'Restore Draft'}
              </button>
              <button
                type="button"
                onClick={handleDiscardDraft}
                className="px-2.5 py-1.5 rounded-lg text-[#647783] dark:text-[#94A8B6] hover:bg-white/70 dark:hover:bg-[#182C3F] cursor-pointer"
              >
                {uiLang === 'fa' ? 'نادیده گرفتن' : 'Dismiss'}
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2.5 w-full">
          {<h2 className="uni-h2">{fa ? 'پروژهٔ سازه' : 'Frame project'}</h2>}
          <div className="frame-files flex items-center flex-wrap gap-2">
            <UniversityGlassButton
              size="sm"
              material="tinted"
              onClick={() => setShowGeneratorModal(true)}
              title={uiLang === 'fa' ? 'سازنده پارامتریک قاب، خرپا و تیر (G)' : 'Parametric Structure Builder (G)'}
              className="bg-[#173B59] hover:bg-[#1F4E75] text-white font-bold"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{uiLang === 'fa' ? 'سازنده سریع' : 'Builder'}</span>
            </UniversityGlassButton>

            <UniversityGlassButton size="sm" material="clear" tint={0.35} onClick={handleNewBlank}>
              <FilePlus2 className="w-3.5 h-3.5 text-[#647783] dark:text-[#94A8B6]" />
              <span>{uiLang === 'fa' ? 'جدید' : 'Blank'}</span>
            </UniversityGlassButton>
            <UniversityGlassButton size="sm" material="clear" tint={0.35} onClick={handleReset}>
              <RotateCcw className="w-3.5 h-3.5 text-[#173B59] dark:text-[#64B5FF]" />
              <span>{uiLang === 'fa' ? 'بازنشانی' : 'Reset'}</span>
            </UniversityGlassButton>
            <UniversityGlassButton
              size="sm"
              material="clear"
              tint={0.35}
              onClick={() => fileInputRef.current?.click()}
              title={uiLang === 'fa' ? 'بارگذاری فایل پروژه JSON' : 'Import JSON Project'}
            >
              <Upload className="w-3.5 h-3.5 text-[#647783] dark:text-[#94A8B6]" />
              <span>{uiLang === 'fa' ? 'ورود JSON' : 'Import'}</span>
            </UniversityGlassButton>
            <button
              type="button"
              onClick={handleExportReport}
              className="min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-indigo-300 dark:border-indigo-700/70 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-800 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{uiLang === 'fa' ? 'گزارش' : 'Report'}</span>
            </button>
            <button
              type="button"
              onClick={handleExportSvg}
              className="min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>SVG</span>
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>JSON</span>
            </button>
            <button
              type="button"
              onClick={() => setShowShortcutsModal(true)}
              title={uiLang === 'fa' ? 'کلیدهای میانبر (?)' : 'Keyboard Shortcuts (?)'}
              className="min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Keyboard className="w-3.5 h-3.5" />
              {<span>{fa ? 'میانبرها' : 'Shortcuts'}</span>}
            </button>
          </div>
        </div>

        {
          <div className="frame-presets flex items-center gap-1.5 pb-1">
            <button
              type="button"
              onClick={handleNewBlank}
              className={`min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                presetId === 'custom_blank'
                  ? 'bg-teal-700 text-white'
                  : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {uiLang === 'fa' ? 'بوم خالی (از صفر)' : 'Blank Canvas'}
            </button>
            {FRAME_2D_PRESETS.map((p) => {
              const active = p.id === presetId;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectPreset(p.id)}
                  className={`min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-teal-700 text-white'
                      : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {uiLang === 'fa' ? p.titleFa : p.titleEn}
                </button>
              );
            })}
          </div>
        }

        {(activePresetMeta || model.descFa) && (
          <div className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2 sm:line-clamp-none">
            <RichMathText
              text={
                activePresetMeta
                  ? uiLang === 'fa'
                    ? activePresetMeta.descFa
                    : activePresetMeta.descEn
                  : uiLang === 'fa'
                    ? model.descFa
                    : model.descEn
              }
            />
          </div>
        )}

        {cloud && <FrameCloudProjectsSection cloud={cloud} uiLang={uiLang} />}
      </div>
    </>
  );
}
