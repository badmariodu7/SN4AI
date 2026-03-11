import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus, Pencil } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function QuestionBankPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;

  const questions = await prisma.question.findMany({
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
    },
  });

  const typeLabels: Record<string, string> = {
    qcm_single: "QCM (1 réponse)",
    qcm_multiple: "QCM (multi)",
    code_complete: "Code à compléter",
    code_free: "Code libre R",
    interpretation: "Interprétation output",
    debug: "Débogage",
    ordering: "Ordonnancement",
    matching: "Appariement",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Banque de questions</h1>
          <CardDescription>
            Créez et gérez vos questions (QCM, code à compléter, etc.)
          </CardDescription>
        </div>
        <Button asChild>
          <Link href="/dashboard/question-bank/new"><Plus className="h-4 w-4 mr-2 shrink-0" aria-hidden />Nouvelle question</Link>
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Questions</CardTitle>
          <CardDescription>
            {questions.length} question(s). Filtres à venir (type, Bloom, thème).
          </CardDescription>
        </CardHeader>
        <CardContent>
          {questions.length === 0 ? (
            <p className="text-muted-foreground py-8 text-center">
              Aucune question. Ajoutez-en une ou exécutez le seed.
            </p>
          ) : (
            <ul className="divide-y">
              {questions.map((q) => (
                <li key={q.id} className="py-3 flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium truncate">{q.content.slice(0, 120)}…</p>
                    <div className="flex flex-wrap gap-2 mt-1 text-xs text-muted-foreground">
                      <span>{typeLabels[q.type] ?? q.type}</span>
                      <span>·</span>
                      <span>Bloom: {q.bloomLevel}</span>
                      <span>·</span>
                      <span>Difficulté {q.difficulty}/5</span>
                      {q.tags.length > 0 && (
                        <>
                          <span>·</span>
                          <span>{q.tags.join(", ")}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/dashboard/question-bank/${q.id}`}><Pencil className="h-4 w-4 mr-1.5 shrink-0" aria-hidden />Modifier</Link>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
