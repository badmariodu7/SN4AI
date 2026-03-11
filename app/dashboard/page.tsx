import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Plus, BookOpen } from "lucide-react";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { ChartsPlaceholder } from "@/components/dashboard/ChartsPlaceholder";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string })?.id;
  if (!userId) return null;

  const [evaluations, questionCount] = await Promise.all([
    prisma.evaluation.findMany({
      where: { teacherId: userId },
      orderBy: { updatedAt: "desc" },
      take: 5,
    }),
    prisma.question.count(),
  ]);

  return (
    <div className="space-y-10">
      <div className="pb-4">
        <h1 className="text-2xl font-semibold text-slate-900">Tableau de bord</h1>
        <p className="mt-1 text-slate-600">
          Bienvenue, {session?.user?.name ?? session?.user?.email}.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="p-[1px] rounded-lg bg-gradient-to-b from-neutral-200 to-neutral-300 shadow-sm">
          <Card className="border-slate-200 rounded-[calc(0.5rem-1px)] shadow-none bg-card h-full">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg text-slate-900">Évaluations</CardTitle>
              <CardDescription>Dernières évaluations</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
            {evaluations.length === 0 ? (
              <p className="text-sm text-slate-600">
                Aucune évaluation. Créez-en une pour commencer.
              </p>
            ) : (
              <ul className="space-y-3">
                {evaluations.map((e) => (
                  <li key={e.id} className="border-b border-slate-100 last:border-0 pb-2 last:pb-0">
                    <Link
                      href={`/dashboard/evaluations/${e.id}`}
                      className="text-sm font-medium text-blue-600 hover:underline"
                    >
                      {e.title}
                    </Link>
                    <span className="ml-2 text-xs text-slate-500">
                      {e.status} · {e.accessCode}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <Button asChild className="mt-4">
              <Link href="/dashboard/evaluations/new"><Plus className="h-4 w-4 mr-2 shrink-0" aria-hidden />Nouvelle évaluation</Link>
            </Button>
          </CardContent>
          </Card>
        </div>
        <div className="p-[1px] rounded-lg bg-gradient-to-b from-neutral-200 to-neutral-300 shadow-sm">
          <Card className="border-slate-200 rounded-[calc(0.5rem-1px)] shadow-none bg-card h-full">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg text-slate-900">Banque de questions</CardTitle>
              <CardDescription>Questions disponibles</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-slate-600">{questionCount} question(s) au total.</p>
              <Button asChild variant="outline" className="border-slate-200 mt-4">
                <Link href="/dashboard/question-bank"><BookOpen className="h-4 w-4 mr-2 shrink-0" aria-hidden />Voir la banque</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
      <ChartsPlaceholder />
    </div>
  );
}
