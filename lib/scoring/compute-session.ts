import { prisma } from "@/lib/db";
import { scoreQuestion } from "./index";

/**
 * Load session with answers and questions (including correctAnswer), compute scores, persist Result rows and session.score.
 * Call this server-side only after submission.
 */
export async function computeAndPersistScore(sessionId: string): Promise<void> {
  const session = await prisma.evalSession.findUnique({
    where: { id: sessionId },
    include: {
      evaluation: true,
    },
  });
  if (!session || !session.submittedAt || !session.answers) return;

  const settings = (session.evaluation.settings as Record<string, unknown>) ?? {};
  const penaltyWrong = (settings.penaltyWrong as number) ?? 0;

  const questionOrder = (session.adaptiveState as { questionOrder?: string[] })?.questionOrder;
  if (!questionOrder?.length) return;

  const questions = await prisma.question.findMany({
    where: { id: { in: questionOrder } },
  });
  const byId = new Map(questions.map((q) => [q.id, q]));
  const answers = session.answers as Record<string, unknown>;

  let totalScore = 0;
  const results: Array<{
    sessionId: string;
    questionId: string;
    answerGiven: unknown;
    isCorrect: boolean;
    scoreAwarded: number;
  }> = [];

  for (const qId of questionOrder) {
    const q = byId.get(qId);
    if (!q) continue;
    const result = scoreQuestion(
      q.type,
      q.correctAnswer as object,
      answers[qId],
      { penaltyWrong }
    );
    totalScore += result.scoreAwarded;
    results.push({
      sessionId,
      questionId: q.id,
      answerGiven: answers[qId],
      isCorrect: result.isCorrect,
      scoreAwarded: result.scoreAwarded,
    });
  }

  const maxPoints = results.length;
  const normalizedScore = maxPoints > 0 ? totalScore / maxPoints : 0;

  await prisma.$transaction([
    ...results.map((r) =>
      prisma.result.upsert({
        where: {
          sessionId_questionId: { sessionId, questionId: r.questionId },
        },
        create: {
          sessionId: r.sessionId,
          questionId: r.questionId,
          answerGiven: r.answerGiven as object,
          isCorrect: r.isCorrect,
          scoreAwarded: r.scoreAwarded,
        },
        update: {
          answerGiven: r.answerGiven as object,
          isCorrect: r.isCorrect,
          scoreAwarded: r.scoreAwarded,
        },
      })
    ),
    prisma.evalSession.update({
      where: { id: sessionId },
      data: { score: normalizedScore },
    }),
  ]);
}
