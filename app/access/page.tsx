"use client";

import { useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SiteHeader } from "@/components/SiteHeader";
import { LogIn } from "lucide-react";
import { ACADEMIC_LEVELS } from "@/lib/academic";

const DEFAULT_LEVEL_VALUES = new Set<string>(
  ACADEMIC_LEVELS.filter((l) => l.value !== "").map((l) => l.value)
);

export default function AccessPage() {
  const [code, setCode] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [academicLevel, setAcademicLevel] = useState("");
  const [evaluationAcademicLevel, setEvaluationAcademicLevel] = useState<
    string | null
  >(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const fetchEvaluationInfo = useCallback(async (accessCode: string) => {
    const trimmed = accessCode.trim().toUpperCase();
    if (trimmed.length < 6) {
      setEvaluationAcademicLevel(null);
      return;
    }
    try {
      const res = await fetch(
        `/api/access/evaluation-info?accessCode=${encodeURIComponent(trimmed)}`
      );
      const data = await res.json();
      if (data.valid && data.academicLevel) {
        setEvaluationAcademicLevel(data.academicLevel);
      } else {
        setEvaluationAcademicLevel(null);
      }
    } catch {
      setEvaluationAcademicLevel(null);
    }
  }, []);

  const academicLevelOptions = useMemo(() => {
    const base = [...ACADEMIC_LEVELS];
    if (
      evaluationAcademicLevel &&
      evaluationAcademicLevel.trim() &&
      !DEFAULT_LEVEL_VALUES.has(evaluationAcademicLevel.trim())
    ) {
      const teacherOption = {
        value: evaluationAcademicLevel.trim(),
        label: evaluationAcademicLevel.trim(),
      };
      return [base[0], teacherOption, ...base.slice(1)];
    }
    return base;
  }, [evaluationAcademicLevel]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/access/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accessCode: code.trim().toUpperCase(),
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          academicLevel: academicLevel || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Code invalide ou évaluation non disponible.");
        setLoading(false);
        return;
      }
      router.push(`/waiting-room/${data.evaluationId}?sessionId=${data.sessionId}`);
      router.refresh();
    } catch {
      setError("Erreur de connexion.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <SiteHeader />
      <main className="flex-1 flex items-center justify-center p-6 pt-24">
        <div className="w-full max-w-md p-[1px] rounded-lg bg-gradient-to-b from-neutral-200 to-neutral-300 shadow-sm">
          <Card className="w-full border-slate-200 rounded-[calc(0.5rem-1px)] shadow-none">
            <CardHeader>
              <p className="text-[10px] font-mono text-blue-600 uppercase tracking-widest mb-2 flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-blue-500" aria-hidden />
                Accès
              </p>
              <CardTitle>Accès étudiant</CardTitle>
              <CardDescription>
                Saisissez le code d&apos;accès et vos informations.
              </CardDescription>
            </CardHeader>
            <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="code" className="text-[10px] font-mono uppercase tracking-wider text-slate-600">Code d&apos;accès</Label>
              <Input
                id="code"
                type="text"
                placeholder="ex. DEMO42"
                value={code}
                onChange={(e) => {
                  const next = e.target.value.toUpperCase();
                  setCode(next);
                  if (next.trim().length < 6) setEvaluationAcademicLevel(null);
                }}
                onBlur={() => fetchEvaluationInfo(code)}
                maxLength={20}
                required
                className="font-mono uppercase"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="firstName" className="text-[10px] font-mono uppercase tracking-wider text-slate-600">Prénom</Label>
              <Input
                id="firstName"
                type="text"
                placeholder="Votre prénom"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName" className="text-[10px] font-mono uppercase tracking-wider text-slate-600">Nom</Label>
              <Input
                id="lastName"
                type="text"
                placeholder="Votre nom"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="academicLevel" className="text-[10px] font-mono uppercase tracking-wider text-slate-600">Niveau académique</Label>
              <select
                id="academicLevel"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={academicLevel}
                onChange={(e) => setAcademicLevel(e.target.value)}
              >
                {academicLevelOptions.map((opt) => (
                  <option key={opt.value || "empty"} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}
            <Button type="submit" className="w-full" disabled={loading}>
              <LogIn className="h-4 w-4 mr-2 shrink-0" aria-hidden />
              {loading ? "Vérification..." : "Accéder à l'évaluation"}
            </Button>
          </form>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            <Link href="/" className="underline hover:text-foreground">
              Retour à l&apos;accueil
            </Link>
          </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
