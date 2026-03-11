"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

interface DeleteEvaluationButtonProps {
  evaluationId: string;
  title: string;
  sessionCount: number;
}

export function DeleteEvaluationButton({ evaluationId, title, sessionCount }: DeleteEvaluationButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    const message =
      sessionCount > 0
        ? `Supprimer « ${title} » ? Les ${sessionCount} session(s) et tous les résultats associés seront définitivement perdus.`
        : `Supprimer « ${title} » ? Cette action est irréversible.`;
    if (!window.confirm(message)) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/dashboard/evaluations/${evaluationId}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data.error ?? "Impossible de supprimer l'évaluation.");
        return;
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-700 hover:border-red-200"
      onClick={handleDelete}
      disabled={loading}
      aria-label={`Supprimer l'évaluation ${title}`}
    >
      <Trash2 className="h-4 w-4 mr-1.5 shrink-0" aria-hidden />
      {loading ? "Suppression…" : "Supprimer"}
    </Button>
  );
}
