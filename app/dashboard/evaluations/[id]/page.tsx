import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ExportXlsxButton } from "./ExportXlsxButton";

export default async function EvaluationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string })?.id;
  if (!userId) return null;

  const evaluation = await prisma.evaluation.findFirst({
    where: { id, teacherId: userId },
    include: {
      evalSessions: {
        include: { results: true },
      },
      evaluationQuestions: { orderBy: { order: "asc" }, include: { question: true } },
    },
  });
  if (!evaluation) notFound();

  const submitted = evaluation.evalSessions.filter((s) => s.submittedAt);
  const activeCount = evaluation.evalSessions.filter(
    (s) => s.startedAt && !s.submittedAt
  ).length;
  const sessionOptions = Array.from(
    new Set(
      evaluation.evalSessions
        .map((s) => s.academicSession ?? evaluation.academicSession)
        .filter(Boolean) as string[]
    )
  ).sort();
  const academicLevelOptions = Array.from(
    new Set(
      evaluation.evalSessions
        .map((s) => s.academicLevel ?? evaluation.academicLevel)
        .filter(Boolean) as string[]
    )
  ).sort();
  const avgScore =
    submitted.length > 0
      ? submitted.reduce((acc, s) => acc + (s.score ?? 0), 0) / submitted.length
      : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{evaluation.title}</h1>
          <p className="text-muted-foreground">
            Code d&apos;accès : <span className="font-mono">{evaluation.accessCode}</span>
          </p>
        </div>
        <ExportXlsxButton
          evaluationId={evaluation.id}
          sessionOptions={sessionOptions}
          academicLevelOptions={academicLevelOptions}
        />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Participants actifs</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{activeCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Soumis</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{submitted.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Score moyen</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {avgScore != null ? `${Math.round(avgScore * 100)} %` : "—"}
            </p>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Sessions</CardTitle>
          <CardDescription>Liste des participants et résultats</CardDescription>
        </CardHeader>
        <CardContent>
          {evaluation.evalSessions.length === 0 ? (
            <p className="text-muted-foreground">Aucune session.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Session</th>
                    <th className="text-left py-2">Démarrée</th>
                    <th className="text-left py-2">Soumise</th>
                    <th className="text-left py-2">Score</th>
                  </tr>
                </thead>
                <tbody>
                  {evaluation.evalSessions.map((s) => (
                    <tr key={s.id} className="border-b">
                      <td className="py-2 font-mono text-xs">{s.id.slice(0, 8)}…</td>
                      <td className="py-2">
                        {s.startedAt
                          ? new Date(s.startedAt).toLocaleString()
                          : "—"}
                      </td>
                      <td className="py-2">
                        {s.submittedAt
                          ? new Date(s.submittedAt).toLocaleString()
                          : "—"}
                      </td>
                      <td className="py-2">
                        {s.score != null ? `${Math.round(s.score * 100)} %` : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
      <Button asChild variant="outline">
        <Link href="/dashboard/evaluations">Retour aux évaluations</Link>
      </Button>
    </div>
  );
}
