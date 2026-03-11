import { prisma } from "@/lib/db";

export type SessionMode = "linear" | "linear_randomized" | "bank_random" | "adaptive";

export interface EvalSettings {
  mode?: SessionMode;
  randomizeOrder?: boolean;
  randomizeOptions?: boolean;
  feedback?: "none" | "deferred" | "immediate";
  showResults?: "score_only" | "score_and_feedback" | "all";
}

/**
 * Get ordered question IDs for a session (linear or randomized).
 * Never expose correctAnswer; only IDs and student-safe question data.
 */
export async function getOrderedQuestionIds(
  evaluationId: string,
  settings: EvalSettings
): Promise<string[]> {
  const eqs = await prisma.evaluationQuestion.findMany({
    where: { evaluationId },
    orderBy: { order: "asc" },
    select: { questionId: true },
  });
  let ids = eqs.map((e) => e.questionId);
  if (settings.randomizeOrder) {
    ids = shuffle([...ids]);
  }
  return ids;
}

/**
 * Shuffle array (Fisher-Yates). Deterministic given same seed optional.
 */
export function shuffle<T>(arr: T[], seed?: number): T[] {
  const a = [...arr];
  const rng = seed !== undefined ? seededRng(seed) : Math.random;
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function seededRng(seed: number) {
  return () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
}

/**
 * For a given session, return questions in display order with options shuffled if needed.
 * Excludes correctAnswer. If session has adaptiveState.questionOrder, use that order; otherwise build and persist it.
 */
export async function getSessionQuestionsForStudent(
  sessionId: string,
  settings: EvalSettings
) {
  const session = await prisma.evalSession.findUnique({
    where: { id: sessionId },
    include: {
      evaluation: {
        include: {
          evaluationQuestions: {
            orderBy: { order: "asc" },
            include: { question: true },
          },
        },
      },
    },
  });
  if (!session) return null;
  const allQuestions = session.evaluation.evaluationQuestions.map((eq) => eq.question);
  const state = (session.adaptiveState as { questionOrder?: string[] }) ?? {};
  const randomizeOrder = settings.randomizeOrder ?? true;
  const randomizeOptions = settings.randomizeOptions ?? true;
  let orderedIds = state.questionOrder;
  if (!orderedIds || orderedIds.length !== allQuestions.length) {
    orderedIds = allQuestions.map((q) => q.id);
    if (randomizeOrder) {
      orderedIds = shuffle(orderedIds);
    }
    await prisma.evalSession.update({
      where: { id: sessionId },
      data: { adaptiveState: { ...state, questionOrder: orderedIds } },
    });
  }
  const byId = new Map(allQuestions.map((q) => [q.id, q]));
  const questions = orderedIds
    .map((id) => byId.get(id))
    .filter(Boolean) as typeof allQuestions;
  return questions.map((q) => {
    const { correctAnswer: _, ...safe } = q;
    let options = (safe.options as Array<{ id: string; text: string }>) ?? [];
    if (randomizeOptions && options.length > 0) {
      options = shuffle(options);
    }
    return { ...safe, options };
  });
}

/**
 * Persist session answers (every 30s or on question change). Server-only.
 */
export async function saveSessionAnswers(
  sessionId: string,
  answers: Record<string, unknown>
) {
  await prisma.evalSession.update({
    where: { id: sessionId },
    data: { answers: answers as object, updatedAt: new Date() },
  });
}

/**
 * Start session (set startedAt, compute end time from durationMin).
 */
export async function startSession(sessionId: string) {
  const session = await prisma.evalSession.findUnique({
    where: { id: sessionId },
    include: { evaluation: true },
  });
  if (!session || session.startedAt) return null;
  const startedAt = new Date();
  const endAt = new Date(
    startedAt.getTime() + session.evaluation.durationMin * 60 * 1000
  );
  await prisma.evalSession.update({
    where: { id: sessionId },
    data: { startedAt },
  });
  return { startedAt, endAt, durationMin: session.evaluation.durationMin };
}

/**
 * Submit session (set submittedAt). Scoring is done separately server-side.
 */
export async function submitSession(sessionId: string) {
  const session = await prisma.evalSession.findUnique({
    where: { id: sessionId },
  });
  if (!session || session.submittedAt) return null;
  await prisma.evalSession.update({
    where: { id: sessionId },
    data: { submittedAt: new Date() },
  });
  return { ok: true };
}
