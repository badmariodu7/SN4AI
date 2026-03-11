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
import { MonacoREditor } from "@/components/question-editor/MonacoREditor";

const TYPES = [
  { value: "qcm_single", label: "QCM (1 réponse)" },
  { value: "code_complete", label: "Code à compléter" },
  { value: "qcm_multiple", label: "QCM (plusieurs réponses)" },
  { value: "code_free", label: "Code libre R" },
  { value: "interpretation", label: "Interprétation output" },
  { value: "debug", label: "Débogage" },
  { value: "ordering", label: "Ordonnancement" },
  { value: "matching", label: "Appariement" },
];

const BLOOM_LEVELS = [
  { value: "memorization", label: "Mémorisation" },
  { value: "comprehension", label: "Compréhension" },
  { value: "application", label: "Application" },
  { value: "analysis", label: "Analyse" },
  { value: "evaluation", label: "Évaluation / Création" },
];

export default function NewQuestionPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [type, setType] = useState("qcm_single");
  const [content, setContent] = useState("");
  const [rCodeSnippet, setRCodeSnippet] = useState("");
  const [difficulty, setDifficulty] = useState(2);
  const [bloomLevel, setBloomLevel] = useState("application");
  const [explanation, setExplanation] = useState("");
  const [tagsStr, setTagsStr] = useState("");
  const [estimatedTimeSec, setEstimatedTimeSec] = useState<number | "">(60);
  // QCM
  const [options, setOptions] = useState([
    { id: "a", text: "" },
    { id: "b", text: "" },
    { id: "c", text: "" },
    { id: "d", text: "" },
  ]);
  const [correctSingle, setCorrectSingle] = useState("a");
  // Code complete
  const [blanksCorrect, setBlanksCorrect] = useState<string[]>([]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    let correctAnswer: object;
    if (type === "qcm_single") {
      correctAnswer = { selected: correctSingle };
    } else if (type === "code_complete") {
      correctAnswer = { blanks: blanksCorrect.filter(Boolean) };
    } else {
      correctAnswer = {};
    }
    const payload = {
      type,
      content,
      difficulty,
      bloomLevel,
      tags: tagsStr ? tagsStr.split(",").map((t) => t.trim()).filter(Boolean) : [],
      estimatedTimeSec: estimatedTimeSec === "" ? undefined : Number(estimatedTimeSec),
      explanation: explanation || undefined,
      correctAnswer,
      ...(type === "qcm_single" || type === "qcm_multiple"
        ? { options: options.filter((o) => o.text.trim()) }
        : {}),
      ...(type === "code_complete" || type === "code_free"
        ? { rCodeSnippet: rCodeSnippet || undefined }
        : {}),
    };
    try {
      const res = await fetch("/api/dashboard/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur");
      router.push("/dashboard/question-bank");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de la création");
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Nouvelle question</h1>
        <p className="text-muted-foreground">
          Choisissez le type et remplissez les champs. Les réponses correctes ne sont jamais exposées aux étudiants avant soumission.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Type et contenu</CardTitle>
            <CardDescription>Énoncé et métadonnées</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Type de question</Label>
              <select
                className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                {TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label>Énoncé (Markdown)</Label>
              <textarea
                className="mt-1 flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Difficulté (1-5)</Label>
                <Input
                  type="number"
                  min={1}
                  max={5}
                  value={difficulty}
                  onChange={(e) => setDifficulty(parseInt(e.target.value, 10) || 1)}
                />
              </div>
              <div>
                <Label>Niveau Bloom</Label>
                <select
                  className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={bloomLevel}
                  onChange={(e) => setBloomLevel(e.target.value)}
                >
                  {BLOOM_LEVELS.map((b) => (
                    <option key={b.value} value={b.value}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Temps estimé (secondes)</Label>
                <Input
                  type="number"
                  min={1}
                  value={estimatedTimeSec}
                  onChange={(e) =>
                    setEstimatedTimeSec(e.target.value === "" ? "" : parseInt(e.target.value, 10))
                  }
                />
              </div>
              <div>
                <Label>Tags (séparés par des virgules)</Label>
                <Input
                  value={tagsStr}
                  onChange={(e) => setTagsStr(e.target.value)}
                  placeholder="bases_R, data_manipulation"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {(type === "code_complete" || type === "code_free") && (
          <Card>
            <CardHeader>
              <CardTitle>Code R</CardTitle>
              <CardDescription>
                Snippet pour code à compléter : utilisez ___ pour un blanc. Ex: x &lt;- ___(1, 10)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <MonacoREditor value={rCodeSnippet} onChange={setRCodeSnippet} height="180px" />
              {type === "code_complete" && (
                <div className="mt-4">
                  <Label>Réponses correctes pour chaque blanc (ordre)</Label>
                  <Input
                    className="mt-1"
                    placeholder='ex: seq, mean'
                    value={blanksCorrect.join(", ")}
                    onChange={(e) =>
                      setBlanksCorrect(
                        e.target.value.split(",").map((s) => s.trim())
                      )
                    }
                  />
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {(type === "qcm_single" || type === "qcm_multiple") && (
          <Card>
            <CardHeader>
              <CardTitle>Options QCM</CardTitle>
              <CardDescription>
                Une seule réponse correcte pour QCM simple. Cochez la bonne réponse.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {options.map((opt, i) => (
                <div key={opt.id} className="flex gap-2 items-center">
                  <span className="w-6 font-mono text-sm">{opt.id}.</span>
                  <Input
                    value={opt.text}
                    onChange={(e) => {
                      const next = [...options];
                      next[i] = { ...next[i], text: e.target.value };
                      setOptions(next);
                    }}
                    placeholder="Texte de l'option"
                  />
                  {type === "qcm_single" && (
                    <input
                      type="radio"
                      name="correct"
                      checked={correctSingle === opt.id}
                      onChange={() => setCorrectSingle(opt.id)}
                    />
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Explication (feedback pédagogique)</CardTitle>
            <CardDescription>Affichée après soumission si activé</CardDescription>
          </CardHeader>
          <CardContent>
            <textarea
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
            />
          </CardContent>
        </Card>

        {error && <p className="text-destructive">{error}</p>}
        <div className="flex gap-4">
          <Button type="submit" disabled={loading}>
            {loading ? "Création…" : "Créer la question"}
          </Button>
          <Button type="button" variant="outline" asChild>
            <Link href="/dashboard/question-bank">Annuler</Link>
          </Button>
        </div>
      </form>
    </div>
  );
}
