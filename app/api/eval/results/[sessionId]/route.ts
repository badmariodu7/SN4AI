import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  const { sessionId } = await params;
  const session = await prisma.evalSession.findUnique({
    where: { id: sessionId },
    include: {
      evaluation: true,
      results: { include: { question: true } },
    },
  });
  if (!session) {
    return NextResponse.json({ error: "Session introuvable" }, { status: 404 });
  }
  const settings = (session.evaluation.settings as Record<string, unknown>) ?? {};
  const showResults = (settings.showResults as string) ?? "score_only";
  const feedbackUnlocked =
    !!session.submittedAt &&
    (showResults === "score_and_feedback" || showResults === "all");

  const results = session.results.map((r) => ({
    questionId: r.question.id,
    content: r.question.content,
    type: r.question.type,
    isCorrect: r.isCorrect,
    scoreAwarded: r.scoreAwarded,
    explanation: feedbackUnlocked ? r.question.explanation : undefined,
    correctAnswer: undefined,
  }));

  return NextResponse.json({
    title: session.evaluation.title,
    score: session.score,
    totalQuestions: session.results.length,
    results,
    feedbackUnlocked,
  });
}
