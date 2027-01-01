import type { AutoPresentationStage } from './auto_presentation_types';

export type FocusSectionId =
  | 'analogy'
  | 'formula'
  | 'interactive'
  | 'takeaway'
  | 'narration';

export interface StageFocusSegment {
  id: string;
  index: number;
  section: FocusSectionId;
  /** Inclusive start in [0, 1). */
  startRatio: number;
  /** Exclusive end in (0, 1] (inclusive at 1.0 for the final segment). */
  endRatio: number;
  labelFa: string;
  labelEn: string;
  /** Optional simulator/diagram sub-element tag highlighted during this segment (never moves sliders). */
  diagramPart?: string;
}

export interface NarrationSentenceChunk {
  index: number;
  /** Exact verbatim substring; joining all chunks reproduces the original text byte-for-byte. */
  text: string;
  startRatio: number;
  endRatio: number;
}

export interface ActiveFocusResolution {
  progress01: number;
  segment: StageFocusSegment;
  segments: readonly StageFocusSegment[];
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function makeSegments(
  stageId: string,
  defs: readonly {
    section: FocusSectionId;
    startRatio: number;
    endRatio: number;
    labelFa: string;
    labelEn: string;
    diagramPart?: string;
  }[]
): readonly StageFocusSegment[] {
  return defs.map((def, idx) => ({
    id: `${stageId}-seg-${idx + 1}`,
    index: idx,
    section: def.section,
    startRatio: def.startRatio,
    endRatio: def.endRatio,
    labelFa: def.labelFa,
    labelEn: def.labelEn,
    ...(def.diagramPart ? { diagramPart: def.diagramPart } : {}),
  }));
}

/**
 * Returns true iff the given stage renders an interactive diagram, simulator,
 * worked-example explorer, or quiz widget in SingleCardPresentationPlayer.
 * Ensures focus-sync segments map 1-to-1 to actually rendered card blocks.
 */
export function stageHasInteractiveWidget(stage: AutoPresentationStage): boolean {
  const p = stage.preset;
  switch (p.kind) {
    case 'differential_equations':
      return (
        p.highlightMode === 'separable' ||
        p.highlightMode === 'sdof_sim' ||
        p.highlightMode === 'frame_example' ||
        p.highlightMode === 'quiz'
      );
    case 'centroid_inertia':
      return (
        p.highlightMode === 'ibeam_hook' ||
        p.highlightMode === 't_section_example' ||
        p.highlightMode === 'section_sim' ||
        p.highlightMode === 'bending_stress_example' ||
        p.highlightMode === 'quiz'
      );
    case 'shear_torsion':
      return (
        p.highlightMode === 'shear_flow' ||
        p.highlightMode === 'dual_sim' ||
        p.highlightMode === 'worked_examples' ||
        p.highlightMode === 'quiz'
      );
    case 'soil_compaction':
      return (
        p.highlightMode === 'three_phase_diagram' ||
        p.highlightMode === 'phase_relations' ||
        p.highlightMode === 'atterberg_limits' ||
        p.highlightMode === 'proctor_sim' ||
        p.highlightMode === 'relative_compaction' ||
        p.highlightMode === 'quiz'
      );
    case 'road_pavement':
      return (
        p.highlightMode === 'pavement_layers' ||
        p.highlightMode === 'esal_fourth_power' ||
        p.highlightMode === 'stress_bulb_sim' ||
        p.highlightMode === 'case_comparison' ||
        p.highlightMode === 'quiz'
      );
    default:
      return true;
  }
}

/**
 * Returns deterministic, contiguous [0, 1] narration focus segments tailored to each stage's
 * instructional structure (hook, concept, interactive simulator, worked example, traps, or quiz).
 * Used to keep the active card section, diagram sub-part, and spoken sentence synchronized with
 * audio currentTime/duration (or the watchdog timer fallback) with zero page scroll and zero
 * automated slider movement.
 */
export function getStageFocusSegments(stage: AutoPresentationStage): readonly StageFocusSegment[] {
  const preset = stage.preset;
  const hasInteractive = stageHasInteractiveWidget(stage);

  // Main interactive simulator stages (Stage 6 across the 5 new lessons):
  // Give extended spotlight to the interactive diagram and split into two focused diagram sub-parts.
  if (
    (preset.kind === 'differential_equations' && preset.highlightMode === 'sdof_sim') ||
    (preset.kind === 'centroid_inertia' && preset.highlightMode === 'section_sim') ||
    (preset.kind === 'shear_torsion' && preset.highlightMode === 'dual_sim') ||
    (preset.kind === 'soil_compaction' && preset.highlightMode === 'proctor_sim') ||
    (preset.kind === 'road_pavement' && preset.highlightMode === 'stress_bulb_sim')
  ) {
    const partLabels: Record<
      string,
      { aFa: string; aEn: string; aTag: string; bFa: string; bEn: string; bTag: string }
    > = {
      differential_equations: {
        aFa: 'منحنی پاسخ نوسانگر SDOF',
        aEn: 'SDOF Response Curve',
        aTag: 'primary_visual',
        bFa: 'خروجی فرکانس و رژیم میرایی',
        bEn: 'Frequency & Damping Readout',
        bTag: 'secondary_visual',
      },
      centroid_inertia: {
        aFa: 'هندسهٔ مقطع و محور خنثی',
        aEn: 'Cross-Section & Neutral Axis',
        aTag: 'primary_visual',
        bFa: 'ممان اینرسی و تنش خمشی',
        bEn: 'Inertia & Bending Stress',
        bTag: 'secondary_visual',
      },
      shear_torsion: {
        aFa: 'شبیه‌ساز برش تیر مستطیلی',
        aEn: 'Beam Shear Simulator',
        aTag: 'primary_visual',
        bFa: 'شبیه‌ساز پیچش محور دایره‌ای',
        bEn: 'Shaft Torsion Simulator',
        bTag: 'secondary_visual',
      },
      soil_compaction: {
        aFa: 'منحنی پروکتور و خط ZAV',
        aEn: 'Proctor Curve & ZAV Line',
        aTag: 'primary_visual',
        bFa: 'چگالی خشک و رطوبت بهینه',
        bEn: 'Dry Density & OMC Readout',
        bTag: 'secondary_visual',
      },
      road_pavement: {
        aFa: 'پخش تنش لایه‌های روسازی',
        aEn: 'Pavement Layer Stress Bulb',
        aTag: 'primary_visual',
        bFa: 'تنش بستر و ارزیابی CBR',
        bEn: 'Subgrade Stress & CBR Check',
        bTag: 'secondary_visual',
      },
    };
    const p = partLabels[preset.kind];
    return makeSegments(stage.id, [
      {
        section: 'analogy',
        startRatio: 0,
        endRatio: 0.14,
        labelFa: 'مقدمهٔ شبیه‌ساز',
        labelEn: 'Simulator Intro',
      },
      {
        section: 'formula',
        startRatio: 0.14,
        endRatio: 0.28,
        labelFa: 'رابطهٔ حاکم',
        labelEn: 'Governing Equation',
      },
      {
        section: 'interactive',
        startRatio: 0.28,
        endRatio: 0.56,
        labelFa: p.aFa,
        labelEn: p.aEn,
        diagramPart: p.aTag,
      },
      {
        section: 'interactive',
        startRatio: 0.56,
        endRatio: 0.8,
        labelFa: p.bFa,
        labelEn: p.bEn,
        diagramPart: p.bTag,
      },
      {
        section: 'takeaway',
        startRatio: 0.8,
        endRatio: 0.92,
        labelFa: 'نکتهٔ مهندسی و دام رایج',
        labelEn: 'Takeaway & Trap',
      },
      {
        section: 'narration',
        startRatio: 0.92,
        endRatio: 1,
        labelFa: 'جمع‌بندی روایت',
        labelEn: 'Narration Summary',
      },
    ]);
  }

  // Conceptual stages without an interactive diagram/widget: 4 exact visible-block segments
  if (!hasInteractive) {
    if (stage.index === 1) {
      return makeSegments(stage.id, [
        {
          section: 'analogy',
          startRatio: 0,
          endRatio: 0.4,
          labelFa: 'مسئلهٔ واقعی و شهود',
          labelEn: 'Real-World Hook',
        },
        {
          section: 'formula',
          startRatio: 0.4,
          endRatio: 0.64,
          labelFa: 'رابطهٔ کلیدی',
          labelEn: 'Key Equation',
        },
        {
          section: 'takeaway',
          startRatio: 0.64,
          endRatio: 0.86,
          labelFa: 'نکتهٔ کلیدی',
          labelEn: 'Engineering Takeaway',
        },
        {
          section: 'narration',
          startRatio: 0.86,
          endRatio: 1,
          labelFa: 'متن کامل روایت',
          labelEn: 'Full Narration',
        },
      ]);
    }
    if (stage.index === 8) {
      return makeSegments(stage.id, [
        {
          section: 'analogy',
          startRatio: 0,
          endRatio: 0.24,
          labelFa: 'چرا خطا رخ می‌دهد؟',
          labelEn: 'Why Mistakes Happen',
        },
        {
          section: 'formula',
          startRatio: 0.24,
          endRatio: 0.44,
          labelFa: 'قاعدهٔ ایمن',
          labelEn: 'Safety Rule',
        },
        {
          section: 'takeaway',
          startRatio: 0.44,
          endRatio: 0.84,
          labelFa: 'هشدار و دام‌های رایج',
          labelEn: 'Common Traps Alert',
        },
        {
          section: 'narration',
          startRatio: 0.84,
          endRatio: 1,
          labelFa: 'متن کامل روایت',
          labelEn: 'Full Narration',
        },
      ]);
    }
    return makeSegments(stage.id, [
      {
        section: 'analogy',
        startRatio: 0,
        endRatio: 0.3,
        labelFa: 'درک شهودی',
        labelEn: 'Core Intuition',
      },
      {
        section: 'formula',
        startRatio: 0.3,
        endRatio: 0.6,
        labelFa: 'رابطهٔ کلیدی',
        labelEn: 'Key Equation',
      },
      {
        section: 'takeaway',
        startRatio: 0.6,
        endRatio: 0.85,
        labelFa: 'نکتهٔ مهندسی و دام رایج',
        labelEn: 'Takeaway & Trap',
      },
      {
        section: 'narration',
        startRatio: 0.85,
        endRatio: 1,
        labelFa: 'متن کامل روایت',
        labelEn: 'Full Narration',
      },
    ]);
  }

  // Stage 1 with interactive visual hook (e.g. Centroid I-Beam visual)
  if (stage.index === 1) {
    return makeSegments(stage.id, [
      {
        section: 'analogy',
        startRatio: 0,
        endRatio: 0.32,
        labelFa: 'مسئلهٔ واقعی و شهود',
        labelEn: 'Real-World Hook',
      },
      {
        section: 'formula',
        startRatio: 0.32,
        endRatio: 0.52,
        labelFa: 'رابطهٔ کلیدی',
        labelEn: 'Key Equation',
      },
      {
        section: 'interactive',
        startRatio: 0.52,
        endRatio: 0.76,
        labelFa: 'نمای گرافیکی مسئله',
        labelEn: 'Visual Concept',
        diagramPart: 'primary_visual',
      },
      {
        section: 'takeaway',
        startRatio: 0.76,
        endRatio: 0.9,
        labelFa: 'نکتهٔ کلیدی',
        labelEn: 'Engineering Takeaway',
      },
      {
        section: 'narration',
        startRatio: 0.9,
        endRatio: 1,
        labelFa: 'متن کامل روایت',
        labelEn: 'Full Narration',
      },
    ]);
  }

  // Stage 7 worked numerical examples: highlight setup -> equation -> calculation table -> verification
  if (stage.index === 7) {
    return makeSegments(stage.id, [
      {
        section: 'analogy',
        startRatio: 0,
        endRatio: 0.18,
        labelFa: 'صورت مثال عددی',
        labelEn: 'Problem Statement',
      },
      {
        section: 'formula',
        startRatio: 0.18,
        endRatio: 0.4,
        labelFa: 'فرمول‌های حل',
        labelEn: 'Solution Equations',
      },
      {
        section: 'interactive',
        startRatio: 0.4,
        endRatio: 0.78,
        labelFa: 'محاسبهٔ گام‌به‌گام',
        labelEn: 'Worked Calculation',
        diagramPart: 'primary_visual',
      },
      {
        section: 'takeaway',
        startRatio: 0.78,
        endRatio: 0.91,
        labelFa: 'کنترل نهایی و نکته',
        labelEn: 'Verification & Takeaway',
      },
      {
        section: 'narration',
        startRatio: 0.91,
        endRatio: 1,
        labelFa: 'متن کامل روایت',
        labelEn: 'Full Narration',
      },
    ]);
  }

  // Stage 9 quiz & synthesis: spotlight quiz interaction cleanly
  if (stage.index === 9) {
    return makeSegments(stage.id, [
      {
        section: 'analogy',
        startRatio: 0,
        endRatio: 0.18,
        labelFa: 'مرور کلی درس',
        labelEn: 'Lesson Recap',
      },
      {
        section: 'formula',
        startRatio: 0.18,
        endRatio: 0.32,
        labelFa: 'فرمول‌های طلایی',
        labelEn: 'Key Formulas',
      },
      {
        section: 'interactive',
        startRatio: 0.32,
        endRatio: 0.78,
        labelFa: 'آزمون سریع جمع‌بندی',
        labelEn: 'Quick Synthesis Quiz',
        diagramPart: 'primary_visual',
      },
      {
        section: 'takeaway',
        startRatio: 0.78,
        endRatio: 0.91,
        labelFa: 'جمع‌بندی مهندسی',
        labelEn: 'Final Takeaway',
      },
      {
        section: 'narration',
        startRatio: 0.91,
        endRatio: 1,
        labelFa: 'متن کامل روایت',
        labelEn: 'Full Narration',
      },
    ]);
  }

  // Interactive conceptual stages (Stages 2–5 with sliders/diagrams)
  return makeSegments(stage.id, [
    {
      section: 'analogy',
      startRatio: 0,
      endRatio: 0.22,
      labelFa: 'درک شهودی',
      labelEn: 'Core Intuition',
    },
    {
      section: 'formula',
      startRatio: 0.22,
      endRatio: 0.46,
      labelFa: 'رابطهٔ کلیدی',
      labelEn: 'Key Equation',
    },
    {
      section: 'interactive',
      startRatio: 0.46,
      endRatio: 0.76,
      labelFa: 'نمودار و کاوشگر زنده',
      labelEn: 'Interactive Visual',
      diagramPart: 'primary_visual',
    },
    {
      section: 'takeaway',
      startRatio: 0.76,
      endRatio: 0.91,
      labelFa: 'نکتهٔ مهندسی و دام رایج',
      labelEn: 'Takeaway & Trap',
    },
    {
      section: 'narration',
      startRatio: 0.91,
      endRatio: 1,
      labelFa: 'متن کامل روایت',
      labelEn: 'Full Narration',
    },
  ]);
}

/**
 * Resolves the exact active focus segment for a given playback clock reading.
 * Works identically for real HTMLAudioElement currentTime/duration and the fallback watchdog timer.
 */
export function resolveActiveFocusSegment(
  stage: AutoPresentationStage,
  currentTimeSec: number,
  durationSec: number | null | undefined
): ActiveFocusResolution {
  const safeDuration =
    typeof durationSec === 'number' && Number.isFinite(durationSec) && durationSec > 0.5
      ? durationSec
      : Math.max(1, stage.estimatedDurationSec);
  const safeTime = Number.isFinite(currentTimeSec) && currentTimeSec > 0 ? currentTimeSec : 0;
  const progress01 = clamp01(safeTime / safeDuration);
  const segments = getStageFocusSegments(stage);

  for (let i = 0; i < segments.length; i += 1) {
    const seg = segments[i];
    const isLast = i === segments.length - 1;
    if (progress01 >= seg.startRatio && (isLast ? progress01 <= seg.endRatio : progress01 < seg.endRatio)) {
      return { progress01, segment: seg, segments };
    }
  }

  return { progress01, segment: segments[segments.length - 1], segments };
}

/**
 * Splits a verbatim narration string into natural sentence chunks while preserving every single
 * character byte-for-byte (`chunks.map(c => c.text).join('') === text`).
 * Each chunk receives a [startRatio, endRatio] window proportional to its non-whitespace length.
 */
export function buildNarrationSentenceTimeline(text: string): readonly NarrationSentenceChunk[] {
  if (!text) return [];

  // Split after sentence-ending punctuation (. ! ? ؟ ؛) followed by whitespace, without breaking decimals like 17.6
  const rawParts: string[] = [];
  let cursor = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const isPunct = ch === '؟' || ch === '!' || ch === '?' || ch === '؛' || ch === '.';
    if (!isPunct) continue;

    // Avoid splitting decimal numbers like 17.6 or 0.05
    if (ch === '.' && i > 0 && /\d/.test(text[i - 1]) && i + 1 < text.length && /\d/.test(text[i + 1])) {
      continue;
    }

    // Consume any immediately following closing quotes/parens and trailing spaces so joining is exact
    let end = i + 1;
    while (end < text.length && /["'»)\]]/.test(text[end])) {
      end += 1;
    }
    const nextChar = text[end];
    if (end >= text.length || /\s/.test(nextChar)) {
      while (end < text.length && /\s/.test(text[end])) {
        end += 1;
      }
      const slice = text.slice(cursor, end);
      if (slice.length > 0) {
        rawParts.push(slice);
        cursor = end;
        i = end - 1;
      }
    }
  }

  if (cursor < text.length) {
    rawParts.push(text.slice(cursor));
  }

  // If the narration is a single compound sentence (e.g. separated by Persian comma ، or colon :),
  // split into natural clauses so synced text highlighting still tracks smoothly across the stage.
  let finalParts = rawParts;
  if (rawParts.length === 1 && text.length >= 60) {
    const clauseParts: string[] = [];
    let cCursor = 0;
    for (let i = 0; i < text.length; i += 1) {
      const ch = text[i];
      if (ch !== '،' && ch !== ':') continue;
      let end = i + 1;
      while (end < text.length && /\s/.test(text[end])) {
        end += 1;
      }
      if (end - cCursor >= 20 && text.length - end >= 15) {
        clauseParts.push(text.slice(cCursor, end));
        cCursor = end;
        i = end - 1;
      }
    }
    if (cCursor < text.length) {
      clauseParts.push(text.slice(cCursor));
    }
    if (clauseParts.length >= 2) {
      finalParts = clauseParts;
    }
  }

  if (finalParts.length === 0) {
    return [{ index: 0, text, startRatio: 0, endRatio: 1 }];
  }

  // Weight each chunk by its spoken character weight (minimum 4 to avoid zero-width slices)
  const weights = finalParts.map((part) => Math.max(4, part.replace(/\s+/g, '').length));
  const totalWeight = weights.reduce((acc, w) => acc + w, 0);

  let acc = 0;
  return finalParts.map((part, idx) => {
    const startRatio = acc / totalWeight;
    acc += weights[idx];
    const endRatio = idx === finalParts.length - 1 ? 1 : acc / totalWeight;
    return {
      index: idx,
      text: part,
      startRatio,
      endRatio,
    };
  });
}

/** Resolves which verbatim sentence chunk is currently being spoken at progress01 ∈ [0, 1]. */
export function resolveActiveNarrationSentenceIndex(
  chunks: readonly NarrationSentenceChunk[],
  progress01: number
): number {
  if (chunks.length === 0) return -1;
  const p = clamp01(progress01);
  for (let i = 0; i < chunks.length; i += 1) {
    const c = chunks[i];
    const isLast = i === chunks.length - 1;
    if (p >= c.startRatio && (isLast ? p <= c.endRatio : p < c.endRatio)) {
      return i;
    }
  }
  return chunks.length - 1;
}
