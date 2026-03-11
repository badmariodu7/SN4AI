import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  getSessionQuestionsForStudent,
  saveSessionAnswers,
  startSession,
  submitSession,
  type SessionMode,
} from "@/lib/session-engine";
import { computeAndPersistScore } from "@/lib/scoring/compute-session";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  const { sessionId } = await params;
  const session = await prisma.evalSession.findUnique({
    where: { id: sessionId },
    include: { evaluation: true },
  });
  if (!session) {
    return NextResponse.json({ error: "Session introuvable" }, { status: 404 });
  }
  const settings = (session.evaluation.settings as Record<string, unknown>) ?? {};
  const questions = await getSessionQuestionsForStudent(sessionId, {
    mode: (settings.mode as SessionMode) ?? "linear",
    randomizeOrder: Boolean(settings.randomizeOrder),
    randomizeOptions: Boolean(settings.randomizeOptions),
  });
  if (!questions) {
    return NextResponse.json({ error: "Session introuvable" }, { status: 404 });
  }
  return NextResponse.json({
    sessionId,
    evaluationId: session.evaluationId,
    title: session.evaluation.title,
    durationMin: session.evaluation.durationMin,
    startedAt: session.startedAt,
    submittedAt: session.submittedAt,
    answers: session.answers ?? {},
    questions: questions.map((q) => ({
      id: q.id,
      type: q.type,
      content: q.content,
      rCodeSnippet: q.rCodeSnippet,
      options: q.options,
      difficulty: q.difficulty,
      bloomLevel: q.bloomLevel,
      tags: q.tags,
      estimatedTimeSec: q.estimatedTimeSec,
    })),
  });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  const { sessionId } = await params;
  const body = await req.json();
  if (body.startedAt === true) {
    const result = await startSession(sessionId);
    if (!result) return NextResponse.json({ error: "Session déjà démarrée ou introuvable" }, { status: 400 });
    return NextResponse.json(result);
  }
  if (body.submit === true) {
    const result = await submitSession(sessionId);
    if (!result) return NextResponse.json({ error: "Session déjà soumise ou introuvable" }, { status: 400 });
    await computeAndPersistScore(sessionId);
    return NextResponse.json(result);
  }
  if (typeof body.answers === "object" && body.answers !== null) {
    await saveSessionAnswers(sessionId, body.answers);
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "Requête invalide" }, { status: 400 });
}
