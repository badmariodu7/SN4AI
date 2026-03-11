"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Download } from "lucide-react";

interface ExportXlsxButtonProps {
  evaluationId: string;
  sessionOptions: string[];
  academicLevelOptions: string[];
}

export function ExportXlsxButton({
  evaluationId,
  sessionOptions,
  academicLevelOptions,
}: ExportXlsxButtonProps) {
  const [session, setSession] = useState("");
  const [academicLevel, setAcademicLevel] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleExport() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (session) params.set("session", session);
      if (academicLevel) params.set("academicLevel", academicLevel);
      const qs = params.toString();
      const url = `/api/dashboard/evaluations/${evaluationId}/export/xlsx${qs ? `?${qs}` : ""}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Export échoué");
      const blob = await res.blob();
      const disposition = res.headers.get("Content-Disposition");
      const filename =
        disposition?.match(/filename="?([^";]+)"?/)?.[1] ||
        `evaluation-${evaluationId}-${Date.now()}.xlsx`;
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objectUrl;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(objectUrl);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="space-y-1">
        <Label className="text-xs text-muted-foreground">Session</Label>
        <select
          className="flex h-9 w-[140px] rounded-md border border-input bg-background px-2 py-1 text-sm"
          value={session}
          onChange={(e) => setSession(e.target.value)}
        >
          <option value="">Toutes</option>
          {sessionOptions.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-1">
        <Label className="text-xs text-muted-foreground">Niveau académique</Label>
        <select
          className="flex h-9 w-[140px] rounded-md border border-input bg-background px-2 py-1 text-sm"
          value={academicLevel}
          onChange={(e) => setAcademicLevel(e.target.value)}
        >
          <option value="">Tous</option>
          {academicLevelOptions.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>
      <Button
        variant="outline"
        onClick={handleExport}
        disabled={loading}
      >
        <Download className="h-4 w-4 mr-2 shrink-0" aria-hidden />
        {loading ? "Export…" : "Exporter XLSX"}
      </Button>
    </div>
  );
}
