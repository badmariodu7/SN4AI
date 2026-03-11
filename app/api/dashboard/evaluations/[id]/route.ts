import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

/**
 * DELETE /api/dashboard/evaluations/[id]
 * Supprime une évaluation (et en cascade ses sessions et résultats).
 * Réservé à l'enseignant propriétaire ou aux rôles admin.
 */
export async function DELETE(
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
  });

  if (!evaluation) {
    return NextResponse.json({ error: "Évaluation introuvable" }, { status: 404 });
  }

  await prisma.evaluation.delete({
    where: { id: evaluationId },
  });

  return NextResponse.json({ ok: true });
}
