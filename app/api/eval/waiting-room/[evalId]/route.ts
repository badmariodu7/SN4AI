import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ evalId: string }> }
) {
  const { evalId } = await params;
  const { searchParams } = new URL(req.url);
  const sessionIdParam = searchParams.get("sessionId");
  const evaluation = await prisma.evaluation.findUnique({
    where: { id: evalId },
  });
  if (!evaluation) {
    return NextResponse.json({ error: "Évaluation introuvable" }, { status: 404 });
  }
  if (evaluation.status === "draft") {
    return NextResponse.json({ error: "Évaluation non activée" }, { status: 400 });
  }
  const now = new Date();
  if (evaluation.startAt && now < evaluation.startAt) {
    return NextResponse.json({ error: "Pas encore ouverte" }, { status: 400 });
  }
  if (evaluation.endAt && now > evaluation.endAt) {
    return NextResponse.json({ error: "Terminée" }, { status: 400 });
  }
  let session;
  if (sessionIdParam) {
    session = await prisma.evalSession.findFirst({
      where: { id: sessionIdParam, evaluationId: evalId },
    });
  }
  if (!session) {
    session = await prisma.evalSession.findFirst({
      where: { evaluationId: evalId },
      orderBy: { createdAt: "desc" },
    });
  }
  if (!session) {
    return NextResponse.json({ error: "Aucune session. Utilisez le code d'accès depuis la page Accès étudiant." }, { status: 400 });
  }
  return NextResponse.json({
    title: evaluation.title,
    description: evaluation.description,
    durationMin: evaluation.durationMin,
    sessionId: session.id,
  });
}
