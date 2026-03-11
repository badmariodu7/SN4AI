"use client";

import { cn } from "@/lib/utils";

export interface QuestionForStudent {
  id: string;
  type: string;
  content: string;
  rCodeSnippet?: string | null;
  options?: Array<{ id: string; text: string }>;
  estimatedTimeSec?: number | null;
}

interface QuestionRendererProps {
  question: QuestionForStudent;
  index: number;
  total: number;
  value: unknown;
  onChange: (value: unknown) => void;
  disabled?: boolean;
}

export function QuestionRenderer({
  question,
  index,
  total,
  value,
  onChange,
  disabled,
}: QuestionRendererProps) {
  if (question.type === "qcm_single") {
    const options = question.options ?? [];
    const selected = (value as { selected?: string })?.selected ?? "";
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Question {index + 1} / {total}
        </p>
        <div className="prose prose-sm max-w-none">
          <p className="whitespace-pre-wrap">{question.content}</p>
        </div>
        <div className="space-y-2">
          {options.map((opt) => (
            <label
              key={opt.id}
              className={cn(
                "flex items-center gap-2 p-3 rounded-md border cursor-pointer transition-colors",
                selected === opt.id ? "border-primary bg-accent" : "border-input hover:bg-muted/50"
              )}
            >
              <input
                type="radio"
                name={`q-${question.id}`}
                value={opt.id}
                checked={selected === opt.id}
                onChange={() => onChange({ selected: opt.id })}
                disabled={disabled}
                className="sr-only"
              />
              <span className="font-mono text-sm">{opt.id}.</span>
              <span>{opt.text}</span>
            </label>
          ))}
        </div>
      </div>
    );
  }

  if (question.type === "code_complete") {
    const snippet = question.rCodeSnippet ?? "";
    const blankCount = (snippet.match(/___/g) || []).length;
    const parts = (value as { blanks?: string[] })?.blanks ?? Array(blankCount).fill("");
    const segments = snippet.split("___");
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Question {index + 1} / {total}
        </p>
        <div className="prose prose-sm max-w-none">
          <p className="whitespace-pre-wrap">{question.content}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground mb-1">Complétez les trous. Un mot ou une fonction par trou.</p>
          <div className="rounded-md border bg-muted/30 p-3 font-mono text-sm">
            {segments.map((seg, i) => (
              <span key={i}>
                {seg}
                {i < segments.length - 1 && (
                  <input
                    type="text"
                    value={parts[i] ?? ""}
                    onChange={(e) => {
                      const next = [...parts];
                      next[i] = e.target.value;
                      onChange({ blanks: next });
                    }}
                    disabled={disabled}
                    className="mx-1 px-2 py-0.5 w-24 rounded border bg-background inline"
                    placeholder="?"
                  />
                )}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Question {index + 1} / {total}
      </p>
      <div className="prose prose-sm max-w-none">
        <p className="whitespace-pre-wrap">{question.content}</p>
      </div>
      <p className="text-muted-foreground">Type de question non supporté dans cette version.</p>
    </div>
  );
}
