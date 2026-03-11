import Link from "next/link";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Plus, Eye } from "lucide-react";
import { DeleteEvaluationButton } from "@/components/dashboard/DeleteEvaluationButton";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function EvaluationsListPage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string })?.id;
  if (!userId) return null;

  const evaluations = await prisma.evaluation.findMany({
    where: { teacherId: userId },
    orderBy: { updatedAt: "desc" },
    include: {
      _count: { select: { evalSessions: true } },
    },
  });

  const statusLabels: Record<string, string> = {
    draft: "Brouillon",
    scheduled: "Planifiée",
    active: "Active",
    closed: "Clôturée",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Évaluations</h1>
          <CardDescription>Créez et gérez vos évaluations</CardDescription>
        </div>
        <Button asChild>
          <Link href="/dashboard/evaluations/new"><Plus className="h-4 w-4 mr-2 shrink-0" aria-hidden />Nouvelle évaluation</Link>
        </Button>
      </div>
      <div className="p-[1px] rounded-lg bg-gradient-to-b from-neutral-200 to-neutral-300 shadow-sm">
        <Card className="border-slate-200 rounded-[calc(0.5rem-1px)] shadow-none bg-card">
          <CardHeader>
            <CardTitle>Liste</CardTitle>
          </CardHeader>
          <CardContent>
          {evaluations.length === 0 ? (
            <p className="text-muted-foreground py-4">
              Aucune évaluation. Créez-en une via le wizard.
            </p>
          ) : (
            <ul className="divide-y">
              {evaluations.map((e) => (
                <li key={e.id} className="py-4 flex items-center justify-between gap-4">
                  <div>
                    <Link
                      href={`/dashboard/evaluations/${e.id}`}
                      className="font-medium hover:underline"
                    >
                      {e.title}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      Code : {e.accessCode} · {statusLabels[e.status] ?? e.status} · {e._count.evalSessions} session(s)
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button asChild variant="outline" size="sm" className="border-slate-200">
                      <Link href={`/dashboard/evaluations/${e.id}`}><Eye className="h-4 w-4 mr-1.5 shrink-0" aria-hidden />Voir</Link>
                    </Button>
                    <DeleteEvaluationButton
                      evaluationId={e.id}
                      title={e.title}
                      sessionCount={e._count.evalSessions}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
