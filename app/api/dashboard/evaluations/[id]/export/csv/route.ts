import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string })?.id;
  if (!userId || !["teacher", "admin", "super_admin", "institution_admin"].includes((session?.user as { role?: string })?.role ?? "")) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const { id: evaluationId } = await params;
  const evaluation = await prisma.evaluation.findFirst({
    where: { id: evaluationId, teacherId: userId },
    include: {
      evalSessions: {
        include: { results: { include: { question: true } } },
      },
    },
  });
  if (!evaluation) {
    return NextResponse.json({ error: "Évaluation introuvable" }, { status: 404 });
  }

  const rows: string[][] = [
    ["sessionId", "submittedAt", "score", "questionId", "content", "isCorrect", "scoreAwarded"],
  ];
  for (const s of evaluation.evalSessions) {
    const scorePct = s.score != null ? Math.round(s.score * 100) : "";
    const submittedAt = s.submittedAt ? new Date(s.submittedAt).toISOString() : "";
    if (s.results.length === 0) {
      rows.push([s.id, submittedAt, String(scorePct), "", "", "", ""]);
    } else {
      s.results.forEach((r, i) => {
        rows.push([
          i === 0 ? s.id : "",
          i === 0 ? submittedAt : "",
          i === 0 ? String(scorePct) : "",
          r.questionId,
          (r.question.content ?? "").slice(0, 100).replace(/"/g, '""'),
          r.isCorrect != null ? String(r.isCorrect) : "",
          r.scoreAwarded != null ? String(r.scoreAwarded) : "",
        ]);
      });
    }
  }
  const csv = rows.map((row) => row.map((c) => `"${c}"`).join(",")).join("\n");
  const bom = "\uFEFF";
  return new NextResponse(bom + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="evaluation-${evaluationId}.csv"`,
    },
  });
}
