"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface TimerHeaderProps {
  durationMin: number;
  startedAt: string; // ISO
  onExpire: () => void;
  className?: string;
}

export function TimerHeader({
  durationMin,
  startedAt,
  onExpire,
  className,
}: TimerHeaderProps) {
  const [remainingSec, setRemainingSec] = useState<number | null>(null);

  useEffect(() => {
    const start = new Date(startedAt).getTime();
    const totalSec = durationMin * 60;
    const tick = () => {
      const elapsed = Math.floor((Date.now() - start) / 1000);
      const rem = Math.max(0, totalSec - elapsed);
      setRemainingSec(rem);
      if (rem <= 0) {
        onExpire();
        return;
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [startedAt, durationMin, onExpire]);

  if (remainingSec === null) return <div className={cn("h-10", className)} />;
  const totalSec = durationMin * 60;
  const pct = totalSec > 0 ? (remainingSec / totalSec) * 100 : 0;
  const mm = Math.floor(remainingSec / 60);
  const ss = remainingSec % 60;
  const color =
    pct > 50 ? "bg-green-500" : pct > 25 ? "bg-yellow-500" : "bg-red-500";

  return (
    <div
      className={cn(
        "flex items-center gap-4 py-2 px-4 border-b bg-card",
        className
      )}
    >
      <div className="flex-1 flex items-center gap-2">
        <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
          <div
            className={cn("h-full transition-all duration-1000", color)}
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className="font-mono text-sm tabular-nums shrink-0">
          {mm}:{ss.toString().padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}
