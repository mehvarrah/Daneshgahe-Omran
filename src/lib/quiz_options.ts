/**
 * Deterministic (seeded) MCQ option shuffling with balanced correct-answer
 * positions.
 *
 * Why: authored lesson quizzes put the correct answer in slot 1 or 2 about
 * 90% of the time (338/292/62/5 across faculty data), so students learn to
 * guess "option 1 or 2" instead of learning. Shuffling at presentation time
 * fixes the distribution without rewriting authored content, and seeding by
 * question id keeps the order stable across re-renders, language switches
 * (the same permutation is applied to fa/en option lists) and tests.
 */

/** FNV-1a hash of a string seed into a uint32. */
export function hashQuizSeed(seed: string | number): number {
  const text = String(seed);
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** mulberry32 PRNG: tiny, fast and reproducible for a given seed. */
export function seededQuizRng(seed: string | number): () => number {
  let state = hashQuizSeed(seed) || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffledIndices(count: number, rng: () => number): number[] {
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export interface ShuffledMcq<T> {
  options: T[];
  correctIndex: number;
  /** order[newPosition] = original index, so parallel lists stay in sync. */
  order: number[];
}

/**
 * Shuffle one question's options deterministically. The correct option is
 * never lost: `options[correctIndex]` is always the authored correct text.
 * Invalid input (empty options, out-of-range key) is returned unchanged.
 */
export function shuffleMcqOptions<T>(
  options: readonly T[],
  correctIndex: number,
  seed: string | number
): ShuffledMcq<T> {
  const identity = options.map((_, i) => i);
  if (options.length < 2 || correctIndex < 0 || correctIndex >= options.length) {
    return { options: [...options], correctIndex, order: identity };
  }
  const order = shuffledIndices(options.length, seededQuizRng(seed));
  return {
    options: order.map((i) => options[i]),
    correctIndex: order.indexOf(correctIndex),
    order,
  };
}

/**
 * Balanced target positions for the correct answer across a set of
 * questions: positions cycle through shuffled blocks of [0..optionCount-1],
 * so in any full block every slot is used exactly once and no slot dominates
 * a short quiz either. Deterministic for a given seed.
 */
export function balancedCorrectPositions(
  count: number,
  optionCount: number,
  seed: string | number
): number[] {
  if (count <= 0 || optionCount <= 0) return [];
  const rng = seededQuizRng(seed);
  const positions: number[] = [];
  while (positions.length < count) {
    positions.push(...shuffledIndices(optionCount, rng));
  }
  return positions.slice(0, count);
}

/**
 * Place the correct option at `targetPosition`, shuffling the distractors
 * deterministically around it. Used to balance a whole quiz set.
 */
export function placeCorrectOption<T>(
  options: readonly T[],
  correctIndex: number,
  targetPosition: number,
  seed: string | number
): ShuffledMcq<T> {
  const identity = options.map((_, i) => i);
  if (options.length < 2 || correctIndex < 0 || correctIndex >= options.length) {
    return { options: [...options], correctIndex, order: identity };
  }
  const target = Math.max(0, Math.min(options.length - 1, targetPosition));
  const distractors = identity.filter((i) => i !== correctIndex);
  const rng = seededQuizRng(seed);
  for (let i = distractors.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [distractors[i], distractors[j]] = [distractors[j], distractors[i]];
  }
  const order = [
    ...distractors.slice(0, target),
    correctIndex,
    ...distractors.slice(target),
  ];
  return { options: order.map((i) => options[i]), correctIndex: target, order };
}

export interface SingleListMcq {
  id: string;
  options: readonly string[];
  correctIndex: number;
}

/** Same balancing for single-option-list MCQs (e.g. English placement). */
export function balanceMcqSet<T extends SingleListMcq>(
  questions: readonly T[]
): Array<T & { optionOrder: number[] }> {
  if (questions.length === 0) return [];
  const optionCount = Math.max(...questions.map((q) => q.options.length));
  const targets = balancedCorrectPositions(
    questions.length,
    optionCount,
    questions.map((q) => q.id).join('|')
  );
  return questions.map((q, idx) => {
    if (q.options.length < 2 || q.correctIndex < 0 || q.correctIndex >= q.options.length) {
      return { ...q, optionOrder: q.options.map((_, i) => i) };
    }
    const placed = placeCorrectOption(q.options, q.correctIndex, targets[idx], q.id);
    return {
      ...q,
      options: placed.options,
      correctIndex: placed.correctIndex,
      optionOrder: placed.order,
    } as T & { optionOrder: number[] };
  });
}

export interface BilingualMcq {
  id: string;
  optionsFa: readonly string[];
  optionsEn?: readonly string[];
  correctIndex: number;
}

/**
 * Balance a set of bilingual MCQs (readiness / placement / hub quizzes):
 * returns copies whose fa and en option lists share one permutation and
 * whose correct positions are evenly spread across the set. The seed is
 * derived from the question ids, so the result is stable per set and the
 * authored data is never mutated.
 */
export type BalancedMcq<T extends BilingualMcq> = T & {
  /** optionOrder[displayPosition] = authored index (for storing answers). */
  optionOrder: number[];
};

export function balanceBilingualQuiz<T extends BilingualMcq>(
  questions: readonly T[]
): Array<BalancedMcq<T>> {
  if (questions.length === 0) return [];
  const optionCount = Math.max(...questions.map((q) => q.optionsFa.length));
  const seed = questions.map((q) => q.id).join('|');
  const targets = balancedCorrectPositions(questions.length, optionCount, seed);
  return questions.map((q, idx) => {
    if (q.optionsFa.length < 2 || q.correctIndex < 0 || q.correctIndex >= q.optionsFa.length) {
      return { ...q, optionOrder: q.optionsFa.map((_, i) => i) };
    }
    const placed = placeCorrectOption(q.optionsFa, q.correctIndex, targets[idx], q.id);
    const optionsEn =
      q.optionsEn && q.optionsEn.length === q.optionsFa.length
        ? placed.order.map((i) => q.optionsEn![i])
        : q.optionsEn;
    return {
      ...q,
      optionsFa: placed.options,
      ...(optionsEn ? { optionsEn } : {}),
      correctIndex: placed.correctIndex,
      optionOrder: placed.order,
    } as BalancedMcq<T>;
  });
}
