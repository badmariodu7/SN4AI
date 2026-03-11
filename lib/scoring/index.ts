/**
 * Server-only scoring. PRD Section 5.1.
 * - QCM 1 response: binary 1/0, optional penalty -0.25
 * - Code complete: binary per blank, score = mean of correct blanks
 */

export interface ScoreResult {
  isCorrect: boolean;
  scoreAwarded: number;
  details?: unknown;
}

const DEFAULT_PENALTY = 0;

export function scoreQcmSingle(
  correctAnswer: { selected?: string },
  answerGiven: { selected?: string } | null,
  options?: { penaltyWrong?: number }
): ScoreResult {
  const penalty = options?.penaltyWrong ?? DEFAULT_PENALTY;
  const correct = correctAnswer?.selected;
  const given = answerGiven?.selected;
  if (given == null || given === "") {
    return { isCorrect: false, scoreAwarded: 0 };
  }
  const isCorrect = correct === given;
  const scoreAwarded = isCorrect ? 1 : (penalty > 0 ? -penalty : 0);
  return {
    isCorrect,
    scoreAwarded: Math.max(0, scoreAwarded),
  };
}

export function scoreCodeComplete(
  correctAnswer: { blanks?: string[] },
  answerGiven: { blanks?: string[] } | null
): ScoreResult {
  const correctBlanks = correctAnswer?.blanks ?? [];
  const givenBlanks = answerGiven?.blanks ?? [];
  if (correctBlanks.length === 0) {
    return { isCorrect: givenBlanks.length === 0, scoreAwarded: givenBlanks.length === 0 ? 1 : 0 };
  }
  let correctCount = 0;
  for (let i = 0; i < correctBlanks.length; i++) {
    const c = (correctBlanks[i] ?? "").toString().trim().toLowerCase();
    const g = (givenBlanks[i] ?? "").toString().trim().toLowerCase();
    if (c === g) correctCount++;
  }
  const scoreAwarded = correctCount / correctBlanks.length;
  return {
    isCorrect: scoreAwarded >= 1,
    scoreAwarded,
    details: { correctCount, total: correctBlanks.length },
  };
}

export function scoreQuestion(
  type: string,
  correctAnswer: unknown,
  answerGiven: unknown,
  options?: { penaltyWrong?: number }
): ScoreResult {
  const ca = correctAnswer as Record<string, unknown>;
  const ag = answerGiven as Record<string, unknown> | null;
  if (type === "qcm_single") {
    return scoreQcmSingle(
      ca as { selected?: string },
      ag as { selected?: string } | null,
      options
    );
  }
  if (type === "code_complete") {
    return scoreCodeComplete(
      ca as { blanks?: string[] },
      ag as { blanks?: string[] } | null
    );
  }
  return { isCorrect: false, scoreAwarded: 0 };
}
