"use client";

import dynamic from "next/dynamic";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), { ssr: false });

interface MonacoREditorProps {
  value: string;
  onChange: (value: string) => void;
  height?: string;
  readOnly?: boolean;
}

export function MonacoREditor({
  value,
  onChange,
  height = "200px",
  readOnly = false,
}: MonacoREditorProps) {
  return (
    <div className="rounded-md border overflow-hidden">
      <MonacoEditor
        height={height}
        language="r"
        theme="vs-light"
        value={value}
        onChange={(v) => onChange(v ?? "")}
        options={{
          readOnly,
          minimap: { enabled: false },
          fontSize: 14,
          lineNumbers: "on",
          scrollBeyondLastLine: false,
          wordWrap: "on",
        }}
      />
    </div>
  );
}
