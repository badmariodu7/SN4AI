import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { z } from "zod";

const bodySchema = z.object({
  accessCode: z.string().min(1).max(20),
  firstName: z.string().min(1, "Prénom requis."),
  lastName: z.string().min(1, "Nom requis."),
  academicLevel: z.string().optional(),
});

export async function POST(req: Request) {
  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) {
    const first = parsed.error.errors[0];
    const message = first?.message ?? "Données invalides.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
  const { accessCode, firstName, lastName, academicLevel } = parsed.data;
  const now = new Date();
  const evaluation = await prisma.evaluation.findUnique({
    where: { accessCode: accessCode.trim().toUpperCase() },
    include: {
      evaluationQuestions: { orderBy: { order: "asc" }, include: { question: true } },
    },
  });
  if (!evaluation) {
    return NextResponse.json(
      { error: "Code invalide ou évaluation introuvable." },
      { status: 404 }
    );
  }
  if (evaluation.status === "draft") {
    return NextResponse.json(
      { error: "Cette évaluation n'est pas encore activée." },
      { status: 400 }
    );
  }
  if (evaluation.startAt && now < evaluation.startAt) {
    return NextResponse.json(
      { error: "L'évaluation n'est pas encore ouverte." },
      { status: 400 }
    );
  }
  if (evaluation.endAt && now > evaluation.endAt) {
    return NextResponse.json(
      { error: "L'évaluation est terminée." },
      { status: 400 }
    );
  }

  const session = await prisma.evalSession.create({
    data: {
      evaluationId: evaluation.id,
      accessCode: evaluation.accessCode,
      studentFirstName: firstName.trim(),
      studentLastName: lastName.trim(),
      academicLevel: academicLevel?.trim() || null,
      academicSession: evaluation.academicSession ?? null,
    },
  });

  return NextResponse.json({
    evaluationId: evaluation.id,
    sessionId: session.id,
  });
}
