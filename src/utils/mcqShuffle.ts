/**
 * Shuffles multiple-choice options with Fisher-Yates and updates correctIndex
 * so the right answer never concentrates on a fixed letter (like B).
 */
export function shuffleMcqOptions(
  options: string[],
  correctIndex: number
): { options: string[]; correctIndex: number } {
  if (!Array.isArray(options) || options.length <= 1) {
    return { options: options || [], correctIndex: 0 };
  }

  const safeCorrect =
    correctIndex >= 0 && correctIndex < options.length ? correctIndex : 0;

  const indexed = options.map((text, idx) => ({
    text,
    isCorrect: idx === safeCorrect,
  }));

  for (let i = indexed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
  }

  const nextCorrect = indexed.findIndex((item) => item.isCorrect);
  return {
    options: indexed.map((item) => item.text),
    correctIndex: nextCorrect >= 0 ? nextCorrect : 0,
  };
}
