import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";

const createSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  durationMin: z.number().int().min(15).max(180),
  mode: z.enum(["linear", "linear_randomized", "bank_random", "adaptive"]).optional(),
  randomizeOrder: z.boolean().optional(),
  randomizeOptions: z.boolean().optional(),
  feedback: z.enum(["none", "deferred", "immediate"]).optional(),
  showResults: z.enum(["score_only", "score_and_feedback", "all"]).optional(),
  academicSession: z.string().optional().nullable(),
  academicLevel: z.string().optional().nullable(),
  startAt: z.string().datetime().optional().nullable(),
  endAt: z.string().datetime().optional().nullable(),
  questionIds: z.array(z.string()).optional(),
  status: z.enum(["draft", "scheduled", "active"]).optional(),
});

function generateAccessCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string })?.id;
  if (!userId || !["teacher", "admin", "super_admin", "institution_admin"].includes((session?.user as { role?: string })?.role ?? "")) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Données invalides", details: parsed.error.flatten() }, { status: 400 });
  }
  const data = parsed.data;
  let accessCode = generateAccessCode();
  let exists = await prisma.evaluation.findUnique({ where: { accessCode } });
  while (exists) {
    accessCode = generateAccessCode();
    exists = await prisma.evaluation.findUnique({ where: { accessCode } });
  }
  const evaluation = await prisma.evaluation.create({
    data: {
      title: data.title,
      description: data.description ?? null,
      teacherId: userId,
      durationMin: data.durationMin,
      settings: {
        mode: data.mode ?? "linear",
        randomizeOrder: data.randomizeOrder ?? true,
        randomizeOptions: data.randomizeOptions ?? true,
        feedback: data.feedback ?? "deferred",
        showResults: data.showResults ?? "score_and_feedback",
      },
      status: data.status ?? "draft",
      accessCode,
      academicSession: data.academicSession ?? null,
      academicLevel: data.academicLevel ?? null,
      startAt: data.startAt ? new Date(data.startAt) : null,
      endAt: data.endAt ? new Date(data.endAt) : null,
    },
  });
  if (data.questionIds?.length) {
    await prisma.evaluationQuestion.createMany({
      data: data.questionIds.map((questionId, order) => ({
        evaluationId: evaluation.id,
        questionId,
        order,
      })),
      skipDuplicates: true,
    });
  }
  return NextResponse.json({
    id: evaluation.id,
    title: evaluation.title,
    accessCode: evaluation.accessCode,
    status: evaluation.status,
  });
}
