import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";

const questionTypes = ["qcm_single", "qcm_multiple", "code_complete", "code_free", "interpretation", "debug", "ordering", "matching"] as const;
const bloomLevels = ["memorization", "comprehension", "application", "analysis", "evaluation"] as const;

const updateSchema = z.object({
  type: z.enum(questionTypes).optional(),
  content: z.string().min(1).optional(),
  rCodeSnippet: z.string().optional().nullable(),
  options: z.array(z.object({ id: z.string(), text: z.string() })).optional().nullable(),
  correctAnswer: z.record(z.unknown()).optional(),
  difficulty: z.number().min(1).max(5).optional(),
  bloomLevel: z.enum(bloomLevels).optional(),
  tags: z.array(z.string()).optional(),
  estimatedTimeSec: z.number().int().positive().optional().nullable(),
  explanation: z.string().optional().nullable(),
});

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user || !["teacher", "admin", "super_admin", "institution_admin"].includes((session.user as { role?: string }).role ?? "")) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const { id } = await params;
  const question = await prisma.question.findUnique({
    where: { id },
  });
  if (!question) return NextResponse.json({ error: "Question introuvable" }, { status: 404 });
  return NextResponse.json(question);
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user || !["teacher", "admin", "super_admin", "institution_admin"].includes((session.user as { role?: string }).role ?? "")) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const { id } = await params;
  const parsed = updateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Données invalides", details: parsed.error.flatten() }, { status: 400 });
  }
  const data = parsed.data;
  const update: Record<string, unknown> = {};
  if (data.type !== undefined) update.type = data.type;
  if (data.content !== undefined) update.content = data.content;
  if (data.rCodeSnippet !== undefined) update.rCodeSnippet = data.rCodeSnippet;
  if (data.options !== undefined) update.options = data.options;
  if (data.correctAnswer !== undefined) update.correctAnswer = data.correctAnswer;
  if (data.difficulty !== undefined) update.difficulty = data.difficulty;
  if (data.bloomLevel !== undefined) update.bloomLevel = data.bloomLevel;
  if (data.tags !== undefined) update.tags = data.tags;
  if (data.estimatedTimeSec !== undefined) update.estimatedTimeSec = data.estimatedTimeSec;
  if (data.explanation !== undefined) update.explanation = data.explanation;

  const question = await prisma.question.update({
    where: { id },
    data: update as never,
  });
  return NextResponse.json(question);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user || !["teacher", "admin", "super_admin", "institution_admin"].includes((session.user as { role?: string }).role ?? "")) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const { id } = await params;
  await prisma.question.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
