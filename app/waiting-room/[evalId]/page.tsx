"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Play } from "lucide-react";

export default function WaitingRoomPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const evalId = params.evalId as string;
  const sessionIdFromQuery = searchParams.get("sessionId");
  const [info, setInfo] = useState<{
    title: string;
    description?: string;
    durationMin: number;
    sessionId: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const url = sessionIdFromQuery
      ? `/api/eval/waiting-room/${evalId}?sessionId=${sessionIdFromQuery}`
      : `/api/eval/waiting-room/${evalId}`;
    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error("Évaluation introuvable");
        return res.json();
      })
      .then((data) => setInfo(data))
      .catch(() => setError("Évaluation introuvable ou non disponible."))
      .finally(() => setLoading(false));
  }, [evalId, sessionIdFromQuery]);

  async function handleStart() {
    if (!info?.sessionId) return;
    const res = await fetch(`/api/eval/session/${info.sessionId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ startedAt: true }),
    });
    if (!res.ok) {
      setError("Impossible de démarrer la session.");
      return;
    }
    router.push(`/eval/${info.sessionId}`);
    router.refresh();
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
        <p className="text-muted-foreground">Chargement…</p>
      </div>
    );
  }
  if (error || !info) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full p-[1px] rounded-lg bg-gradient-to-b from-neutral-200 to-neutral-300 shadow-sm">
          <Card className="w-full border-slate-200 rounded-[calc(0.5rem-1px)] shadow-none bg-card">
            <CardHeader>
            <CardTitle>Accès impossible</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <a href="/access">Saisir un autre code</a>
            </Button>
          </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-lg w-full p-[1px] rounded-lg bg-gradient-to-b from-neutral-200 to-neutral-300 shadow-sm">
        <Card className="w-full border-slate-200 rounded-[calc(0.5rem-1px)] shadow-none bg-card">
          <CardHeader>
          <CardTitle>{info.title}</CardTitle>
          <CardDescription>
            Durée : {info.durationMin} minutes. Lisez les instructions ci-dessous avant de commencer.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {info.description && (
            <div className="rounded-md bg-muted p-4 text-sm whitespace-pre-wrap">
              {info.description}
            </div>
          )}
          <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
            <li>Le chronomètre démarre dès que vous cliquez sur &quot;Commencer&quot;.</li>
            <li>Vos réponses sont enregistrées automatiquement toutes les 30 secondes.</li>
            <li>Ne quittez pas la page avant d&apos;avoir soumis.</li>
            <li>La perte de focus (changement d&apos;onglet/fenêtre) peut être enregistrée pour l&apos;intégrité de l&apos;évaluation (RGPD).</li>
          </ul>
          <Button className="w-full" size="lg" onClick={handleStart}>
            <Play className="h-4 w-4 mr-2 shrink-0" aria-hidden />
            Commencer l&apos;évaluation
          </Button>
        </CardContent>
        </Card>
      </div>
    </div>
  );
}
