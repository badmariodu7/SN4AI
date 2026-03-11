"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
} from "recharts";

/* Données factices pour les placeholders Recharts — à remplacer par des données réelles */
const barData = [
  { name: "Éval. 1", participations: 24, completions: 22 },
  { name: "Éval. 2", participations: 18, completions: 16 },
  { name: "Éval. 3", participations: 31, completions: 28 },
  { name: "Éval. 4", participations: 12, completions: 11 },
  { name: "Éval. 5", participations: 26, completions: 24 },
];

const lineData = [
  { session: "S1", score: 72 },
  { session: "S2", score: 78 },
  { session: "S3", score: 75 },
  { session: "S4", score: 82 },
  { session: "S5", score: 79 },
  { session: "S6", score: 85 },
  { session: "S7", score: 88 },
];

export function ChartsPlaceholder() {
  return (
    <div className="space-y-8 mt-10">
      <h2 className="text-lg font-semibold text-slate-900 border-b border-slate-200 pb-2">
        Graphiques (Recharts)
      </h2>
      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <h3 className="text-sm font-medium text-slate-700 mb-4">
            Participations par évaluation
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis tick={{ fontSize: 12 }} stroke="#64748b" />
                <Tooltip
                  contentStyle={{
                    border: "1px solid #e2e8f0",
                    borderRadius: "6px",
                    fontSize: "12px",
                  }}
                />
                <Legend />
                <Bar dataKey="participations" fill="#3b82f6" name="Participations" radius={[4, 4, 0, 0]} />
                <Bar dataKey="completions" fill="#94a3b8" name="Soumissions" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <h3 className="text-sm font-medium text-slate-700 mb-4">
            Scores récents (exemple)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="session" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} stroke="#64748b" />
                <Tooltip
                  contentStyle={{
                    border: "1px solid #e2e8f0",
                    borderRadius: "6px",
                    fontSize: "12px",
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  name="Score %"
                  dot={{ fill: "#3b82f6" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
