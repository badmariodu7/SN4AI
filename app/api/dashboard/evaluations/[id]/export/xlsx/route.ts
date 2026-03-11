import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import * as XLSX from "xlsx";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string })?.id;
  if (
    !userId ||
    !["teacher", "admin", "super_admin", "institution_admin"].includes(
      (session?.user as { role?: string })?.role ?? ""
    )
  ) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const { id: evaluationId } = await params;
  const { searchParams } = new URL(req.url);
  const filterSession = searchParams.get("session") ?? undefined;
  const filterAcademicLevel = searchParams.get("academicLevel") ?? undefined;

  const evaluation = await prisma.evaluation.findFirst({
    where: { id: evaluationId, teacherId: userId },
    include: {
      evalSessions: true,
    },
  });
  if (!evaluation) {
    return NextResponse.json(
      { error: "Évaluation introuvable" },
      { status: 404 }
    );
  }

  let sessions = evaluation.evalSessions.filter((s) => s.submittedAt != null);
  if (filterSession) {
    sessions = sessions.filter(
      (s) => (s.academicSession ?? evaluation.academicSession) === filterSession
    );
  }
  if (filterAcademicLevel) {
    sessions = sessions.filter(
      (s) =>
        (s.academicLevel ?? evaluation.academicLevel) === filterAcademicLevel
    );
  }

  const headers = [
    "Session",
    "Prénom",
    "Nom",
    "Niveau Académique",
    "Date de démarrage",
    "Date de soumission",
    "Durée",
    "Score (%)",
    "Note (sur 20)",
  ];
  const rows: (string | number)[][] = [headers];

  for (const s of sessions) {
    const sessionLabel = s.academicSession ?? evaluation.academicSession ?? "";
    const firstName = s.studentFirstName ?? "";
    const lastName = s.studentLastName ?? "";
    const levelLabel = s.academicLevel ?? evaluation.academicLevel ?? "";
    const startedAt = s.startedAt
      ? new Date(s.startedAt).toLocaleString("fr-FR")
      : "";
    const submittedAt = s.submittedAt
      ? new Date(s.submittedAt).toLocaleString("fr-FR")
      : "";
    let duration = "";
    if (s.startedAt && s.submittedAt) {
      const ms =
        new Date(s.submittedAt).getTime() - new Date(s.startedAt).getTime();
      const min = Math.floor(ms / 60000);
      const sec = Math.floor((ms % 60000) / 1000);
      duration = `${min} min ${sec} s`;
    }
    const scorePct =
      s.score != null ? Math.round(s.score * 100) : "";
    const noteSur20 =
      s.score != null ? Math.round(s.score * 20 * 100) / 100 : "";

    rows.push([
      sessionLabel,
      firstName,
      lastName,
      levelLabel,
      startedAt,
      submittedAt,
      duration,
      scorePct,
      noteSur20,
    ]);
  }

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, "Résultats");
  const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });

  return new NextResponse(buf, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="evaluation-${evaluationId}-${Date.now()}.xlsx"`,
    },
  });
}
