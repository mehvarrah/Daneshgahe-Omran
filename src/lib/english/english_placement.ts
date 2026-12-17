/**
 * Pure CEFR Placement Evaluator & Adaptive Skill Recommender for Faculty 13 (ENG-000).
 */

import {
  CEFR_ORDER,
  type CefrLevel,
  type EnglishSkillNode,
  type PlacementQuestion,
  type PlacementResult,
} from '../../data/faculties/fac13/fac13_english_types';

export function mapWeightedPercentToCefr(weightedPercent: number): CefrLevel {
  if (weightedPercent < 15) return 'Pre-A1';
  if (weightedPercent < 30) return 'A1';
  if (weightedPercent < 46) return 'A2';
  if (weightedPercent < 62) return 'B1';
  if (weightedPercent < 77) return 'B2';
  if (weightedPercent < 90) return 'C1';
  return 'C2';
}

export function cefrIndex(level: CefrLevel): number {
  return CEFR_ORDER.indexOf(level);
}

export function evaluateEnglishPlacement(
  questions: PlacementQuestion[],
  answers: Record<string, number>,
  now: Date = new Date()
): PlacementResult {
  const sectionScores: PlacementResult['sectionScores'] = {
    grammar: { correct: 0, total: 0 },
    vocabulary: { correct: 0, total: 0 },
    reading: { correct: 0, total: 0 },
    esp_civil: { correct: 0, total: 0 },
  };

  let correctCount = 0;
  let earnedWeight = 0;
  let totalWeight = 0;

  for (const q of questions) {
    totalWeight += q.weight;
    sectionScores[q.section].total += 1;
    const chosen = answers[q.id];
    if (typeof chosen === 'number' && chosen === q.correctIndex) {
      correctCount += 1;
      earnedWeight += q.weight;
      sectionScores[q.section].correct += 1;
    }
  }

  const weightedPercent =
    totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;
  const overallLevel = mapWeightedPercentToCefr(weightedPercent);

  const espStats = sectionScores.esp_civil;
  const espRatio = espStats.total > 0 ? espStats.correct / espStats.total : 0;
  let espReadiness: PlacementResult['espReadiness'] = 'foundation';
  if (cefrIndex(overallLevel) >= cefrIndex('C1') && espRatio >= 0.66) {
    espReadiness = 'advanced_esp';
  } else if (cefrIndex(overallLevel) >= cefrIndex('B1') && espRatio >= 0.33) {
    espReadiness = 'ready_for_esp';
  }

  const levelToNode: Record<CefrLevel, string> = {
    'Pre-A1': 'gen_pre_a1',
    A1: 'gen_a1',
    A2: 'gen_a2',
    B1: 'gen_b1',
    B2: 'gen_b2',
    C1: 'gen_c1',
    C2: 'gen_c2',
  };

  const recommendedNodeId =
    espReadiness === 'advanced_esp' ? 'msc_1264_track' : levelToNode[overallLevel];

  let recommendedSummaryFa = '';
  let recommendedSummaryEn = '';

  if (cefrIndex(overallLevel) <= cefrIndex('A2')) {
    recommendedSummaryFa = `سطح فعلی شما ${overallLevel} برآورد شد. پیشنهاد می‌شود مسیر انگلیسی عمومی را از گره ${levelToNode[overallLevel].toUpperCase()} آغاز کنید تا پایه گرامر و واژگان برای ورود روان به متون عمران تقویت شود.`;
    recommendedSummaryEn = `Your estimated level is ${overallLevel}. Start with General English at ${overallLevel} to build core grammar and vocabulary before tackling full Civil ESP texts.`;
  } else if (espReadiness === 'ready_for_esp') {
    recommendedSummaryFa = `سطح عمومی شما ${overallLevel} است و آمادگی شروع هم‌زمان «انگلیسی تخصصی ۷ گرایش عمران» را در کنار ارتقای سطح عمومی دارید.`;
    recommendedSummaryEn = `Your General English is ${overallLevel} and you are ready to combine Civil Engineering ESP modules alongside B1–C1 academic progression.`;
  } else if (espReadiness === 'advanced_esp') {
    recommendedSummaryFa = `تسلط عالی (${overallLevel}) در انگلیسی عمومی و تخصصی عمران! مسیر پیشنهادی شما نگارش پژوهشی پیشرفته (C1–C2) و آمادگی تخصصی آزمون کارشناسی ارشد عمران (کد ۱۲۶۴) است.`;
    recommendedSummaryEn = `Strong mastery (${overallLevel}) across general and civil technical English. Focus on C1–C2 research discourse and Civil M.Sc. (Code 1264) prep.`;
  } else {
    recommendedSummaryFa = `سطح عمومی شما ${overallLevel} است؛ توصیه می‌شود ابتدا واژگان کلیدی و زبان ریاضی/سازه عمران را تقویت کنید و هم‌زمان دروس سطح ${overallLevel} را ادامه دهید.`;
    recommendedSummaryEn = `Your general level is ${overallLevel}; pair ${overallLevel} academic modules with foundational Civil ESP terminology.`;
  }

  return {
    completedAt: now.toISOString(),
    overallLevel,
    espReadiness,
    score: correctCount,
    total: questions.length,
    weightedPercent,
    sectionScores,
    recommendedNodeId,
    recommendedSummaryFa,
    recommendedSummaryEn,
    answers: { ...answers },
  };
}

export function getRecommendedSkillNode(
  nodes: EnglishSkillNode[],
  completedNodeIds: string[],
  placement?: PlacementResult
): EnglishSkillNode | null {
  if (nodes.length === 0) return null;
  const completedSet = new Set(completedNodeIds);

  if (placement) {
    const direct = nodes.find(
      (n) => n.id === placement.recommendedNodeId && !completedSet.has(n.id)
    );
    if (direct) return direct;
  }

  const nextAvailable = nodes.find(
    (n) =>
      !completedSet.has(n.id) &&
      n.prereqNodeIds.every((pre) => completedSet.has(pre))
  );
  return nextAvailable ?? nodes.find((n) => !completedSet.has(n.id)) ?? nodes[0];
}
