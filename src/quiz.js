// Quizmotoren (AD-4): rene funksjoner uten HTTP og database.
// S1 dekker dekning og valgbarhet (FR-2). Opprettelse av quiz kommer i S2.

import { DIFFICULTIES } from "./validate.js";

export { DIFFICULTIES };
export const MIN_QUESTIONS_PER_CATEGORY = 5;
export const MIN_CATEGORIES_PER_DIFFICULTY = 4;
export const QUESTIONS_PER_QUIZ = 20;
export const DIFFICULTY_LABELS = { 1: "Lett", 2: "Middels", 3: "Vanskelig" };

const byName = (a, b) => a.localeCompare(b, "nb");

// Dekningsmatrise (kategori × nivå):
// { categories: [navn], counts: Map<navn, { 1: n, 2: n, 3: n }> }
// Kategorinavn er data og brukes derfor som nøkler i en Map, ikke som egenskaper i et
// vanlig objekt. Da fungerer alle gyldige navn, også «__proto__», «constructor» og
// «toString» (issue #6). Bare nivåene 1–3 telles.
export function coverage(questions) {
  const counts = new Map();
  for (const { category, difficulty } of questions) {
    if (!DIFFICULTIES.includes(difficulty)) continue;
    if (!counts.has(category)) {
      counts.set(
        category,
        Object.fromEntries(DIFFICULTIES.map((level) => [level, 0])),
      );
    }
    counts.get(category)[difficulty] += 1;
  }
  return { categories: [...counts.keys()].sort(byName), counts };
}

// Kategorier med minst fem spørsmål på nivået, sortert alfabetisk.
export function selectableCategories(questions, difficulty) {
  const { categories, counts } = coverage(questions);
  return categories.filter(
    (name) => counts.get(name)[difficulty] >= MIN_QUESTIONS_PER_CATEGORY,
  );
}

// Nivåer med minst fire valgbare kategorier.
export function usableDifficulties(questions) {
  return DIFFICULTIES.filter(
    (level) =>
      selectableCategories(questions, level).length >=
      MIN_CATEGORIES_PER_DIFFICULTY,
  );
}

// Dekningsmatrisen som tekst til serverloggen (FR-2).
export function formatCoverage(questions) {
  const { categories, counts } = coverage(questions);
  const usable = usableDifficulties(questions);
  const header = [
    "Kategori",
    ...DIFFICULTIES.map((level) => `${level} ${DIFFICULTY_LABELS[level]}`),
  ];
  const rows = categories.map((name) => [
    name,
    ...DIFFICULTIES.map((level) => {
      const n = counts.get(name)[level];
      return n >= MIN_QUESTIONS_PER_CATEGORY
        ? String(n)
        : `${n} (ikke valgbar)`;
    }),
  ]);
  const summary = [
    "Valgbare kategorier",
    ...DIFFICULTIES.map((level) => {
      const n = selectableCategories(questions, level).length;
      return `${n}${usable.includes(level) ? "" : " (nivå ikke brukbart)"}`;
    }),
  ];
  const table = [header, ...rows, summary];
  const widths = header.map((_, col) =>
    Math.max(...table.map((row) => row[col].length)),
  );
  const line = (row) =>
    row
      .map((cell, col) => cell.padEnd(widths[col]))
      .join(" | ")
      .trimEnd();
  const separator = widths.map((w) => "-".repeat(w)).join("-|-");
  return [
    line(header),
    separator,
    ...rows.map(line),
    separator,
    line(summary),
  ].join("\n");
}
