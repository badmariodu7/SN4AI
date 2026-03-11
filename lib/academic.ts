/**
 * Niveaux académiques et sessions partagés (accès étudiant, création évaluation, export).
 */

export const ACADEMIC_LEVELS = [
  { value: "", label: "Sélectionner…" },
  { value: "M1 MSI-UCAD", label: "M1 MSI-UCAD" },
  { value: "L1", label: "L1" },
  { value: "L2", label: "L2" },
  { value: "L3", label: "L3" },
  { value: "M1", label: "M1" },
  { value: "M2", label: "M2" },
  { value: "D", label: "Doctorat" },
  { value: "OTHER", label: "Autre" },
] as const;

export const ACADEMIC_LEVEL_VALUES = ACADEMIC_LEVELS.filter((l) => l.value !== "").map(
  (l) => l.value
);

export const ACADEMIC_SESSIONS = [
  { value: "", label: "Sélectionner…" },
  { value: "S1", label: "Session 1 (S1)" },
  { value: "S2", label: "Session 2 (S2)" },
  { value: "2024-2025", label: "2024-2025" },
  { value: "2025-2026", label: "2025-2026" },
  { value: "OTHER", label: "Autre" },
] as const;

export const ACADEMIC_SESSION_VALUES = ACADEMIC_SESSIONS.filter((s) => s.value !== "").map(
  (s) => s.value
);
