"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Home } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface ResultItem {
  questionId: string;
  content: string;
  type: string;
  isCorrect: boolean | null;
  scoreAwarded: number | null;
  explanation?: string | null;
  correctAnswer?: unknown;
}

interface ResultsData {
  title: string;
  score: number | null;
  totalQuestions: number;
  results: ResultItem[];
  feedbackUnlocked: boolean;
}

export default function ResultsPage() {
  const params = useParams();
  const sessionId = params.sessionId as string;
  const [data, setData] = useState<ResultsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/eval/results/${sessionId}`)
      .then((res) => {
        if (!res.ok) throw new Error("Résultats introuvables");
        return res.json();
      })
      .then(setData)
      .catch(() => setError("Session ou résultats introuvables."))
      .finally(() => setLoading(false));
  }, [sessionId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
        <p className="text-muted-foreground">Chargement…</p>
      </div>
    );
  }
  if (error || !data) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <Card className="max-w-md shadow-sm border-slate-200">
          <CardHeader>
            <CardTitle>Erreur</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild><Link href="/"><Home className="h-4 w-4 mr-2 shrink-0" aria-hidden />Accueil</Link></Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 container py-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="p-[1px] rounded-lg bg-gradient-to-b from-neutral-200 to-neutral-300 shadow-sm">
          <Card className="border-slate-200 rounded-[calc(0.5rem-1px)] shadow-none bg-card">
            <CardHeader>
              <CardTitle>{data.title}</CardTitle>
              <CardDescription>Résultats de l&apos;évaluation</CardDescription>
            </CardHeader>
            <CardContent>
            <p className="text-2xl font-bold">
              Score : {data.score != null ? `${Math.round(data.score * 100)} %` : "—"}
            </p>
            <p className="text-sm text-muted-foreground">
              {data.results.filter((r) => r.isCorrect).length} / {data.totalQuestions} réponses correctes
            </p>
            </CardContent>
          </Card>
        </div>
        {data.feedbackUnlocked && data.results.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Détail par question</h2>
            {data.results.map((r, i) => (
              <Card key={r.questionId} className="border-slate-200">
                <CardHeader className="py-3">
                  <CardTitle className="text-base">
                    Question {i + 1} {r.isCorrect ? "✓" : "✗"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <p className="text-muted-foreground line-clamp-2">{r.content}</p>
                  {r.scoreAwarded != null && (
                    <p>Points : {r.scoreAwarded}</p>
                  )}
                  {r.explanation && (
                    <div className="rounded bg-muted p-2 text-muted-foreground">
                      {r.explanation}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
        <Button asChild variant="outline">
          <Link href="/"><Home className="h-4 w-4 mr-2 shrink-0" aria-hidden />Retour à l&apos;accueil</Link>
        </Button>
      </div>
    </main>
  );
}
