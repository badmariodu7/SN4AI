"use client";

import { useState } from "react";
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

const STEPS = [
  { id: 1, title: "Informations générales" },
  { id: 2, title: "Sélection des questions" },
  { id: 3, title: "Paramètres avancés" },
  { id: 4, title: "Activation & partage" },
];

export default function NewEvaluationWizardPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [durationMin, setDurationMin] = useState(30);
  const [mode, setMode] = useState<"linear" | "linear_randomized">("linear_randomized");
  const [randomizeOrder, setRandomizeOrder] = useState(true);
  const [randomizeOptions, setRandomizeOptions] = useState(true);
  const [feedback, setFeedback] = useState<"none" | "deferred" | "immediate">("deferred");
  const [showResults, setShowResults] = useState<"score_only" | "score_and_feedback" | "all">("score_and_feedback");
  const [academicLevel, setAcademicLevel] = useState("");
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [questionIds, setQuestionIds] = useState<string[]>([]);
  const [questions, setQuestions] = useState<Array<{ id: string; content: string; type: string }>>([]);
  const [created, setCreated] = useState<{ id: string; accessCode: string } | null>(null);

  const loadQuestions = async () => {
    const res = await fetch("/api/dashboard/questions");
    if (res.ok) {
      const list = await res.json();
      setQuestions(list);
    }
  };

  const toggleQuestion = (id: string) => {
    setQuestionIds((prev) =>
      prev.includes(id) ? prev.filter((q) => q !== id) : [...prev, id]
    );
  };

  const handleNext = () => {
    if (step === 1 && !title.trim()) {
      setError("Titre requis.");
      return;
    }
    if (step < 4) setStep(step + 1);
    if (step === 2) loadQuestions();
  };

  const handlePrev = () => {
    if (step > 1) setStep(step - 1);
    setError("");
  };

  const handleSaveDraft = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/dashboard/evaluations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title || "Sans titre",
          description: description || undefined,
          durationMin,
          mode: mode === "linear_randomized" ? "linear_randomized" : "linear",
          randomizeOrder,
          randomizeOptions,
          feedback,
          showResults,
          academicLevel: academicLevel || null,
          startAt: startAt || null,
          endAt: endAt || null,
          questionIds,
          status: "draft",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur");
      setCreated({ id: data.id, accessCode: data.accessCode });
      setStep(4);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur");
    } finally {
      setLoading(false);
    }
  };

  const handleActivate = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/dashboard/evaluations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title || "Sans titre",
          description: description || undefined,
          durationMin,
          mode: mode === "linear_randomized" ? "linear_randomized" : "linear",
          randomizeOrder,
          randomizeOptions,
          feedback,
          showResults,
          academicLevel: academicLevel || null,
          startAt: startAt || null,
          endAt: endAt || null,
          questionIds,
          status: "active",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur");
      setCreated({ id: data.id, accessCode: data.accessCode });
      setStep(4);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Nouvelle évaluation</h1>
        <p className="text-muted-foreground">Assistant en 4 étapes</p>
      </div>
      <div className="flex gap-2">
        {STEPS.map((s) => (
          <div
            key={s.id}
            className={`px-3 py-1 rounded text-sm ${
              step === s.id ? "bg-primary text-primary-foreground" : "bg-muted"
            }`}
          >
            {s.id}. {s.title}
          </div>
        ))}
      </div>

      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Informations générales</CardTitle>
            <CardDescription>Titre, durée, mode de passage</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Titre *</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Contrôle R - L3"
              />
            </div>
            <div>
              <Label>Description / instructions</Label>
              <textarea
                className="mt-1 flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div>
              <Label>Durée (minutes)</Label>
              <Input
                type="number"
                min={15}
                max={180}
                step={5}
                value={durationMin}
                onChange={(e) => setDurationMin(parseInt(e.target.value, 10) || 15)}
              />
            </div>
            <div>
              <Label>Mode</Label>
              <select
                className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={mode}
                onChange={(e) => setMode(e.target.value as "linear" | "linear_randomized")}
              >
                <option value="linear">Linéaire fixe</option>
                <option value="linear_randomized">Linéaire randomisé</option>
              </select>
            </div>
            <div>
              <Label>Niveau académique (optionnel)</Label>
              <Input
                type="text"
                placeholder="ex. M1 MSI-UCAD"
                value={academicLevel}
                onChange={(e) => setAcademicLevel(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label>Plage d&apos;accès (optionnel)</Label>
              <div className="grid grid-cols-2 gap-2 mt-1">
                <Input
                  type="datetime-local"
                  value={startAt}
                  onChange={(e) => setStartAt(e.target.value)}
                />
                <Input
                  type="datetime-local"
                  value={endAt}
                  onChange={(e) => setEndAt(e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>Sélection des questions</CardTitle>
            <CardDescription>
              Cochez les questions à inclure. Chargez la liste si vide.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button type="button" variant="outline" onClick={loadQuestions} className="mb-4">
              Charger la banque
            </Button>
            {questions.length === 0 ? (
              <p className="text-muted-foreground">Aucune question. Créez-en dans la banque.</p>
            ) : (
              <ul className="space-y-2 max-h-60 overflow-auto">
                {questions.map((q) => (
                  <li key={q.id} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={questionIds.includes(q.id)}
                      onChange={() => toggleQuestion(q.id)}
                    />
                    <span className="text-sm truncate flex-1">{q.content.slice(0, 80)}…</span>
                    <span className="text-xs text-muted-foreground">{q.type}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-2 text-sm text-muted-foreground">
              {questionIds.length} question(s) sélectionnée(s).
            </p>
          </CardContent>
        </Card>
      )}

      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle>Paramètres avancés</CardTitle>
            <CardDescription>Randomisation, scoring, feedback</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={randomizeOrder}
                onChange={(e) => setRandomizeOrder(e.target.checked)}
              />
              <span>Randomiser l&apos;ordre des questions</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={randomizeOptions}
                onChange={(e) => setRandomizeOptions(e.target.checked)}
              />
              <span>Randomiser l&apos;ordre des options QCM</span>
            </label>
            <div>
              <Label>Feedback</Label>
              <select
                className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={feedback}
                onChange={(e) => setFeedback(e.target.value as "none" | "deferred" | "immediate")}
              >
                <option value="none">Désactivé</option>
                <option value="deferred">Différé (après clôture)</option>
                <option value="immediate">Immédiat (entraînement)</option>
              </select>
            </div>
            <div>
              <Label>Affichage résultats étudiants</Label>
              <select
                className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={showResults}
                onChange={(e) => setShowResults(e.target.value as "score_only" | "score_and_feedback" | "all")}
              >
                <option value="score_only">Score seulement</option>
                <option value="score_and_feedback">Score + corrigé / explications</option>
                <option value="all">Tout</option>
              </select>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 4 && !created && (
        <Card>
          <CardHeader>
            <CardTitle>Activation & partage</CardTitle>
            <CardDescription>
              Sauvegarder en brouillon, planifier ou activer maintenant.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Un code d&apos;accès à 6 caractères sera généré. Les étudiants l&apos;utiliseront sur la page Accès étudiant.
            </p>
            <div className="flex gap-2">
              <Button onClick={handleSaveDraft} disabled={loading}>
                Sauvegarder brouillon
              </Button>
              <Button onClick={handleActivate} disabled={loading}>
                Activer maintenant
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 4 && created && (
        <Card>
          <CardHeader>
            <CardTitle>Évaluation créée</CardTitle>
            <CardDescription>Partagez le code avec les étudiants</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="font-mono text-lg font-bold">{created.accessCode}</p>
            <p className="text-sm text-muted-foreground">
              Lien direct : {typeof window !== "undefined" ? window.location.origin : ""}/access
            </p>
            <div className="flex gap-2">
              <Button asChild>
                <Link href={`/dashboard/evaluations/${created.id}`}>Voir l&apos;évaluation</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/dashboard/evaluations">Liste des évaluations</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {error && <p className="text-destructive">{error}</p>}
      {step < 4 && !created && (
        <div className="flex gap-2">
          <Button variant="outline" onClick={handlePrev} disabled={step === 1}>
            Précédent
          </Button>
          <Button onClick={handleNext}>
            {step === 3 ? "Suivant (résumé)" : "Suivant"}
          </Button>
        </div>
      )}
    </div>
  );
}
