import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";

const questionTypes = ["qcm_single", "qcm_multiple", "code_complete", "code_free", "interpretation", "debug", "ordering", "matching"] as const;
const bloomLevels = ["memorization", "comprehension", "application", "analysis", "evaluation"] as const;

const createSchema = z.object({
  type: z.enum(questionTypes),
  content: z.string().min(1),
  rCodeSnippet: z.string().optional(),
  options: z.array(z.object({ id: z.string(), text: z.string() })).optional(),
  correctAnswer: z.record(z.unknown()),
  difficulty: z.number().min(1).max(5),
  bloomLevel: z.enum(bloomLevels),
  tags: z.array(z.string()).optional(),
  estimatedTimeSec: z.number().int().positive().optional(),
  explanation: z.string().optional(),
});

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || !["teacher", "admin", "super_admin", "institution_admin"].includes((session.user as { role?: string }).role ?? "")) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");
  const bloom = searchParams.get("bloomLevel");
  const tag = searchParams.get("tag");
  const difficulty = searchParams.get("difficulty");
  const search = searchParams.get("search");

  const where: Record<string, unknown> = {};
  if (type) where.type = type;
  if (bloom) where.bloomLevel = bloom;
  if (tag) where.tags = { has: tag };
  if (difficulty) where.difficulty = parseInt(difficulty, 10);
  if (search) where.content = { contains: search, mode: "insensitive" };

  const questions = await prisma.question.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      type: true,
      content: true,
      difficulty: true,
      bloomLevel: true,
      tags: true,
      estimatedTimeSec: true,
      updatedAt: true,
      // never select correctAnswer for list
    },
  });
  return NextResponse.json(questions);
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
  const question = await prisma.question.create({
    data: {
      type: data.type,
      content: data.content,
      rCodeSnippet: data.rCodeSnippet ?? undefined,
      options: data.options ? (data.options as object) : undefined,
      correctAnswer: data.correctAnswer as object,
      difficulty: data.difficulty,
      bloomLevel: data.bloomLevel,
      tags: data.tags ?? [],
      estimatedTimeSec: data.estimatedTimeSec ?? undefined,
      explanation: data.explanation ?? undefined,
    },
  });
  return NextResponse.json({
    id: question.id,
    type: question.type,
    content: question.content,
    difficulty: question.difficulty,
    bloomLevel: question.bloomLevel,
    tags: question.tags,
    estimatedTimeSec: question.estimatedTimeSec,
    updatedAt: question.updatedAt,
  });
}
