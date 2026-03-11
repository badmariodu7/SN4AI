"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { TimerHeader } from "@/components/eval/TimerHeader";
import { QuestionRenderer } from "@/components/eval/QuestionRenderer";
import { createFocusLogger } from "@/lib/focus-detection";
import { ChevronLeft, ChevronRight, Send } from "lucide-react";

const SAVE_INTERVAL_MS = 30_000;
const FOCUS_FLUSH_INTERVAL_MS = 15_000;

interface QuestionItem {
  id: string;
  type: string;
  content: string;
  rCodeSnippet?: string | null;
  options?: Array<{ id: string; text: string }>;
  estimatedTimeSec?: number | null;
}

interface SessionData {
  sessionId: string;
  title: string;
  durationMin: number;
  startedAt: string | null;
  submittedAt: string | null;
  answers: Record<string, unknown>;
  questions: QuestionItem[];
}

export default function EvalPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;
  const [data, setData] = useState<SessionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [submitConfirm, setSubmitConfirm] = useState(false);

  const loadSession = useCallback(async () => {
    const res = await fetch(`/api/eval/session/${sessionId}`);
    if (!res.ok) {
      router.push("/access");
      return;
    }
    const d = await res.json();
    setData(d);
    setAnswers(d.answers ?? {});
  }, [sessionId, router]);

  useEffect(() => {
    loadSession().finally(() => setLoading(false));
  }, [loadSession]);

  const saveAnswers = useCallback(async (next: Record<string, unknown>) => {
    setSaving(true);
    try {
      await fetch(`/api/eval/session/${sessionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: next }),
      });
    } finally {
      setSaving(false);
    }
  }, [sessionId]);

  useEffect(() => {
    if (!data?.questions?.length || data.submittedAt) return;
    const id = setInterval(() => {
      saveAnswers(answers);
    }, SAVE_INTERVAL_MS);
    return () => clearInterval(id);
  }, [data?.submittedAt, data?.questions?.length, answers, saveAnswers]);

  const focusLogRef = useRef<ReturnType<typeof createFocusLogger> | null>(null);
  useEffect(() => {
    if (!sessionId || data?.submittedAt) return;
    const logger = createFocusLogger(
      () => {},
      () => {}
    );
    focusLogRef.current = logger;
    logger.start();
    const flush = () => {
      if (logger.log.length === 0) return;
      const events = logger.log.splice(0, logger.log.length);
      fetch(`/api/eval/session/${sessionId}/focus-log`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ events }),
      }).catch(() => {});
    };
    const intervalId = setInterval(flush, FOCUS_FLUSH_INTERVAL_MS);
    return () => {
      clearInterval(intervalId);
      flush();
      logger.stop();
      focusLogRef.current = null;
    };
  }, [sessionId, data?.submittedAt]);

  const handleAnswerChange = useCallback(
    (questionId: string, value: unknown) => {
      const next = { ...answers, [questionId]: value };
      setAnswers(next);
      saveAnswers(next);
    },
    [answers, saveAnswers]
  );

  const handleExpire = useCallback(async () => {
    await saveAnswers(answers);
    const res = await fetch(`/api/eval/session/${sessionId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ submit: true }),
    });
    if (res.ok) router.push(`/results/${sessionId}`);
    router.refresh();
  }, [sessionId, answers, saveAnswers, router]);

  const handleSubmit = useCallback(async () => {
    if (!submitConfirm) {
      const unanswered = data!.questions.filter((q) => !answers[q.id]);
      if (unanswered.length > 0) {
        const ok = window.confirm(
          `${unanswered.length} question(s) sans réponse. Soumettre quand même ?`
        );
        if (!ok) return;
      }
      setSubmitConfirm(true);
      return;
    }
    await saveAnswers(answers);
    const res = await fetch(`/api/eval/session/${sessionId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ submit: true }),
    });
    if (res.ok) {
      router.push(`/results/${sessionId}`);
      router.refresh();
    }
  }, [sessionId, answers, data, submitConfirm, saveAnswers, router]);

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-slate-600">Chargement…</p>
      </div>
    );
  }

  if (!data.startedAt) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <p className="text-slate-600">Cette session n&apos;a pas encore été démarrée.</p>
      </div>
    );
  }

  if (data.submittedAt) {
    router.replace(`/results/${sessionId}`);
    return null;
  }

  const questions = data.questions;
  const current = questions[currentIndex];
  const total = questions.length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <TimerHeader
        durationMin={data.durationMin}
        startedAt={data.startedAt}
        onExpire={handleExpire}
      />
      <div className="flex flex-1 overflow-hidden">
        <aside className="w-56 shrink-0 border-r border-slate-200 bg-white p-4 flex flex-col">
          <p className="text-xs font-medium text-muted-foreground mb-2">
            Questions
          </p>
          <div className="flex flex-col gap-1 overflow-auto min-h-0">
            {questions.map((q, i) => (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIndex(i)}
                className={`text-left px-2 py-1 rounded text-sm truncate ${
                  i === currentIndex
                    ? "bg-primary text-primary-foreground"
                    : answers[q.id]
                      ? "bg-muted"
                      : "hover:bg-muted/50"
                }`}
              >
                {i + 1}. {answers[q.id] ? "✓" : "—"}
                {!answers[q.id] && " *"}
              </button>
            ))}
          </div>
          <div className="mt-auto pt-2 border-t border-slate-200">
            {saving && <p className="text-xs text-muted-foreground">Sauvegarde…</p>}
            <Button
              className="w-full"
              size="sm"
              onClick={handleSubmit}
            >
              <Send className="h-4 w-4 mr-1.5 shrink-0" aria-hidden />
              {submitConfirm ? "Confirmer la soumission" : "Soumettre"}
            </Button>
          </div>
        </aside>
        <main className="flex-1 overflow-auto p-6">
          {current && (
            <QuestionRenderer
              question={current}
              index={currentIndex}
              total={total}
              value={answers[current.id]}
              onChange={(v) => handleAnswerChange(current.id, v)}
            />
          )}
          <div className="flex gap-4 mt-8">
            <Button
              variant="outline"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            >
              <ChevronLeft className="h-4 w-4 mr-1 shrink-0" aria-hidden />
              Précédent
            </Button>
            <Button
              disabled={currentIndex >= total - 1}
              onClick={() => setCurrentIndex((i) => Math.min(total - 1, i + 1))}
            >
              Suivant
              <ChevronRight className="h-4 w-4 ml-1 shrink-0" aria-hidden />
            </Button>
          </div>
        </main>
      </div>
    </div>
  );
}
