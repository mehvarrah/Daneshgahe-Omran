import React from 'react';
import { FRAME_2D_PRESETS, type FrameModel } from '../../../lib/structural/frame2d_engine';
import { generateFrame2DReportHtml } from '../../../lib/structural/frame2d_report';
import {
  buildMembersTableCsv,
  buildNodesTableCsv,
  clearFrame2DDraft,
  loadFrame2DDraft,
  parseAndValidateFrame2DJson,
  serializeStandaloneSvg,
} from '../../../lib/structural/frame2d_utils';
import type { CanvasTool } from '../types';
import { computeFitCamera } from '../canvas/geometry';
import { BLANK_STARTER_MODEL, cloneModel } from './model';
import type { FrameState } from '../useFrameState';
import type { Analysis } from '../useAnalysis';

export function createProjectActions(state: FrameState & Analysis) {
  const {
    activeDiagram,
    setActiveDiagram,
    setShowReactions,
    setShowLoads,
    setIsAnimating,
    baseline,
    dragInfoRef,
    hasUserEditedRef,
    flushDraft,
    model,
    presetId,
    reference,
    setReference,
    commitModel,
    savedDraft,
    setActiveDragKind,
    setCamera,
    setHoverInfo,
    setLayersOpen,
    setLoadDragPreview,
    setPendingStartNodeId,
    setPresetId,
    setSavedDraft,
    setSelectedLoad,
    setSelectedMemberId,
    setSelectedNodeId,
    setSupportDragPreview,
    setTool,
    showToast,
    solved,
    storeHistory,
    svgH,
    svgRef,
    svgW,
    switchPage,
    uiLang,
  } = state;
  const resetToModel = (target: FrameModel, nextPresetId: string, initialTool: CanvasTool = 'select') => {
    const cloned = cloneModel(target);
    setReference(null);
    state.setInspectorTab('member_diag');
    setActiveDiagram('none');
    setShowReactions(false);
    setShowLoads(true);
    setIsAnimating(false);
    setPresetId(nextPresetId);
    baseline.current = target;
    storeHistory({ items: [cloned], idx: 0 });
    setSelectedNodeId('');
    setSelectedMemberId('');
    setHoverInfo(null);
    setActiveDragKind(null);
    dragInfoRef.current = null;
    setSupportDragPreview(null);
    setLoadDragPreview(null);
    setSelectedLoad(null);
    setPendingStartNodeId(null);
    setTool(initialTool);

    setLayersOpen(false);
    switchPage('design');

    setCamera(computeFitCamera(cloned.nodes, svgW, svgH));
  };

  function preserveLastDraft() {
    if (!hasUserEditedRef.current) return;
    flushDraft();
    hasUserEditedRef.current = false;
    setSavedDraft(loadFrame2DDraft());
  }
  const handleSelectPreset = (id: string) => {
    const found = FRAME_2D_PRESETS.find((p) => p.id === id) || FRAME_2D_PRESETS[0];
    preserveLastDraft();
    resetToModel(found, found.id, 'select');
  };

  const handleNewBlank = () => {
    preserveLastDraft();
    resetToModel(BLANK_STARTER_MODEL, 'custom_blank', 'add_frame');
  };

  const handleReset = () =>
    resetToModel(baseline.current, presetId, baseline.current.nodes.length ? 'select' : 'add_frame');

  const restoreReference = () => {
    if (!reference || reference.model === model) return;
    // Keep this a single undoable edit, separate from a project reset.
    commitModel(() => reference.model);
    setSelectedLoad(null);
    setSelectedNodeId('');
    setSelectedMemberId('');
    setCamera(computeFitCamera(reference.model.nodes, svgW, svgH));
    showToast(
      uiLang === 'fa'
        ? 'مدل مبنا برگشت. با «واگرد» می‌توانی به تغییرات برگردی.'
        : 'Reference restored. Undo to return to your edits.',
      'info'
    );
  };
  const handleGeneratedModel = (genModel: FrameModel) => {
    hasUserEditedRef.current = true;
    setSavedDraft(null);
    resetToModel(genModel, genModel.id, 'select');
    showToast(
      uiLang === 'fa'
        ? `سازه «${genModel.titleFa}» ساخته شد (${genModel.nodes.length} گره، ${genModel.members.length} عضو).`
        : `Generated "${genModel.titleEn}" (${genModel.nodes.length} nodes, ${genModel.members.length} members).`,
      'ok'
    );
  };

  const handleRestoreDraft = () => {
    if (!savedDraft) return;
    hasUserEditedRef.current = true;
    resetToModel(savedDraft.model, savedDraft.presetId, 'select');
    setSavedDraft(null);
    showToast(
      uiLang === 'fa' ? 'پیش‌نویس ذخیره‌شده قبلی بازیابی شد.' : 'Restored previous auto-saved draft.',
      'info'
    );
  };

  const handleDiscardDraft = () => {
    clearFrame2DDraft();
    setSavedDraft(null);
  };

  const handleImportJsonFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const res = parseAndValidateFrame2DJson(text);
      if (!res.ok) {
        showToast(uiLang === 'fa' ? res.errorFa : res.errorEn, 'err');
        return;
      }
      hasUserEditedRef.current = true;
      setSavedDraft(null);
      resetToModel(res.model, res.model.id, 'select');
      showToast(
        uiLang === 'fa'
          ? `مدل «${res.model.titleFa}» با موفقیت بارگذاری شد (${res.model.nodes.length} گره، ${res.model.members.length} عضو).`
          : `Imported "${res.model.titleEn}" (${res.model.nodes.length} nodes, ${res.model.members.length} members).`,
        'ok'
      );
    };
    reader.onerror = () => {
      showToast(uiLang === 'fa' ? 'خطا در خواندن فایل انتخاب‌شده.' : 'Failed to read selected file.', 'err');
    };
    reader.readAsText(file);
  };
  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportSvg = () => {
    if (!svgRef.current) return;
    const xml = serializeStandaloneSvg(svgRef.current);
    triggerDownload(
      new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }),
      `frame2d-${model.id}-${activeDiagram}.svg`
    );
    showToast(
      uiLang === 'fa' ? 'فایل برداری SVG با رنگ‌بندی کامل ذخیره شد.' : 'Standalone vector SVG exported.',
      'ok'
    );
  };

  const handleExportJson = () => {
    const payload = { model, solved };
    triggerDownload(
      new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }),
      `frame2d-project-${model.id}.json`
    );
    showToast(uiLang === 'fa' ? 'فایل پروژه JSON ذخیره شد.' : 'Project JSON exported.', 'ok');
  };

  const handleExportReport = () => {
    const html = generateFrame2DReportHtml(model, solved, uiLang);
    triggerDownload(
      new Blob([html], { type: 'text/html;charset=utf-8' }),
      `frame2d-calc-report-${model.id}-${uiLang}.html`
    );
    showToast(
      uiLang === 'fa' ? 'گزارش محاسباتی HTML آماده و ذخیره شد.' : 'HTML calculation report exported.',
      'ok'
    );
  };

  const handleExportNodesCsv = () => {
    if (!solved.ok) return;
    const csv = buildNodesTableCsv(model, solved);
    triggerDownload(new Blob([csv], { type: 'text/csv;charset=utf-8' }), `frame2d-nodes-${model.id}.csv`);
    showToast(uiLang === 'fa' ? 'جدول گره‌ها به فرمت CSV ذخیره شد.' : 'Nodes table exported as CSV.', 'ok');
  };

  const handleExportMembersCsv = () => {
    if (!solved.ok) return;
    const csv = buildMembersTableCsv(model, solved);
    triggerDownload(new Blob([csv], { type: 'text/csv;charset=utf-8' }), `frame2d-members-${model.id}.csv`);
    showToast(uiLang === 'fa' ? 'جدول اعضا به فرمت CSV ذخیره شد.' : 'Members table exported as CSV.', 'ok');
  };

  const activePresetMeta =
    presetId === 'custom_blank' ? BLANK_STARTER_MODEL : FRAME_2D_PRESETS.find((p) => p.id === presetId);

  return {
    resetToModel,
    handleSelectPreset,
    handleNewBlank,
    handleReset,
    restoreReference,
    handleGeneratedModel,
    handleRestoreDraft,
    handleDiscardDraft,
    handleImportJsonFile,
    triggerDownload,
    handleExportSvg,
    handleExportJson,
    handleExportReport,
    handleExportNodesCsv,
    handleExportMembersCsv,
    activePresetMeta,
  };
}
export type ProjectActions = ReturnType<typeof createProjectActions>;
