// Quizmotoren (AD-4): rene funksjoner uten HTTP og database.
// S1: dekning og valgbarhet (FR-2). S2: valg, trekning, stokking og kode (FR-4, FR-5).

import { randomInt } from "node:crypto";
import { DIFFICULTIES } from "./validate.js";

export { DIFFICULTIES };
export const MIN_QUESTIONS_PER_CATEGORY = 5;
export const MIN_CATEGORIES_PER_DIFFICULTY = 4;
export const QUESTIONS_PER_QUIZ = 20;
export const DIFFICULTY_LABELS = { 1: "Lett", 2: "Middels", 3: "Vanskelig" };
export const CATEGORIES_PER_QUIZ = 4;
export const QUESTIONS_PER_CATEGORY = QUESTIONS_PER_QUIZ / CATEGORIES_PER_QUIZ;

// Tilgangskode (AD-7, B-14): 32 tegn uten 0, O, 1 og I.
export const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const CODE_LENGTH = 6;
export const CODE_PATTERN = /^[A-HJ-NP-Z2-9]{6}$/;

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

// Tilfeldighet injiseres (AD-4). En generator er en funksjon rng(max) som gir et
// heltall i [0, max), som crypto.randomInt. Tester bruker en deterministisk generator.
export const defaultRng = (max) => randomInt(max);

// Fisher–Yates (Durstenfeld) på en kopi: for i fra siste indeks ned til 1 trekkes
// j = rng(i + 1), og element i og j bytter plass. Inndata endres ikke.
export function shuffle(items, rng = defaultRng) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = rng(i + 1);
    if (!Number.isInteger(j) || j < 0 || j > i) {
      throw new RangeError(
        `Generatoren ga ${j}, forventet heltall i [0, ${i}].`,
      );
    }
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// «Godt og blandet» (B-17): fire tilfeldige av de valgbare kategoriene.
export function pickMixed(categories, rng = defaultRng) {
  if (categories.length < CATEGORIES_PER_QUIZ) {
    throw new RangeError(
      `Trenger minst ${CATEGORIES_PER_QUIZ} valgbare kategorier, fikk ${categories.length}.`,
    );
  }
  return shuffle(categories, rng).slice(0, CATEGORIES_PER_QUIZ);
}

// Trekker fem tilfeldige spørsmål fra hver kategori på valgt nivå, og stokker deretter
// alle 20 med Fisher–Yates (B-09). Returnerer spørsmålene i endelig rekkefølge, der
// indeks 0 er posisjon 1. Stokkingen skjer bare her, ved opprettelse (AD-4).
export function buildQuiz(questions, difficulty, categories, rng = defaultRng) {
  if (
    categories.length !== CATEGORIES_PER_QUIZ ||
    new Set(categories).size !== CATEGORIES_PER_QUIZ
  ) {
    throw new RangeError(
      `En quiz trenger ${CATEGORIES_PER_QUIZ} ulike kategorier.`,
    );
  }
  const picked = categories.flatMap((category) => {
    // Fast utgangsrekkefølge (etter id), slik at samme generator gir samme quiz.
    const pool = questions
      .filter((q) => q.category === category && q.difficulty === difficulty)
      .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    if (pool.length < QUESTIONS_PER_CATEGORY) {
      throw new RangeError(
        `Kategorien har ${pool.length} spørsmål på nivå ${difficulty}, trenger ${QUESTIONS_PER_CATEGORY}.`,
      );
    }
    return shuffle(pool, rng).slice(0, QUESTIONS_PER_CATEGORY);
  });
  return shuffle(picked, rng);
}

// Kode fra brukeren (FR-7): mellomrom rundt fjernes og små bokstaver blir store.
export function normalizeCode(input) {
  return typeof input === "string" ? input.trim().toUpperCase() : "";
}

// Gir feilen for en normalisert kode, eller null hvis den har gyldig format (K06).
export function codeProblem(code) {
  if (code === "") {
    return {
      code: "EMPTY_CODE",
      message: "Skriv inn koden du har fått.",
    };
  }
  if (!CODE_PATTERN.test(code)) {
    return {
      code: "INVALID_CODE",
      message: "Koden har seks tegn, bokstaver og tall.",
    };
  }
  return null;
}

export function generateCode(rng = defaultRng) {
  let code = "";
  for (let i = 0; i < CODE_LENGTH; i += 1) {
    code += CODE_ALPHABET[rng(CODE_ALPHABET.length)];
  }
  return code;
}

// Feil ved ugyldige valg. Meldingen kan vises direkte i grensesnittet.
export class SelectionError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "SelectionError";
    this.code = code;
  }
}

// Validerer valget fra klienten (AD-5) og gir { difficulty, categories, mixed }.
// Godtar { difficulty, categories: [4 navn] } eller { difficulty, mixed: true }.
// Kaster SelectionError ved ugyldige valg. Ved «Godt og blandet» trekkes kategoriene her.
export function resolveSelection(questions, input, rng = defaultRng) {
  if (input === null || typeof input !== "object" || Array.isArray(input)) {
    throw new SelectionError(
      "INVALID_REQUEST",
      "Velg nivå og fire kategorier, eller Godt og blandet.",
    );
  }
  const { difficulty, categories, mixed } = input;
  if (!DIFFICULTIES.includes(difficulty)) {
    throw new SelectionError(
      "INVALID_DIFFICULTY",
      "Velg et nivå: lett, middels eller vanskelig.",
    );
  }
  const selectable = selectableCategories(questions, difficulty);
  if (selectable.length < MIN_CATEGORIES_PER_DIFFICULTY) {
    throw new SelectionError(
      "DIFFICULTY_NOT_USABLE",
      "Dette nivået har for få kategorier. Velg et annet nivå.",
    );
  }
  if (mixed !== undefined && mixed !== false) {
    if (mixed !== true || categories !== undefined) {
      throw new SelectionError(
        "INVALID_REQUEST",
        "Velg enten fire kategorier eller Godt og blandet.",
      );
    }
    return {
      difficulty,
      categories: pickMixed(selectable, rng),
      mixed: true,
    };
  }
  if (
    !Array.isArray(categories) ||
    categories.length !== CATEGORIES_PER_QUIZ ||
    !categories.every((name) => typeof name === "string")
  ) {
    throw new SelectionError(
      "INVALID_CATEGORIES",
      "Velg nøyaktig fire kategorier.",
    );
  }
  if (new Set(categories).size !== CATEGORIES_PER_QUIZ) {
    throw new SelectionError(
      "DUPLICATE_CATEGORIES",
      "Velg fire ulike kategorier.",
    );
  }
  const known = new Set(coverage(questions).categories);
  if (!categories.every((name) => known.has(name))) {
    throw new SelectionError(
      "UNKNOWN_CATEGORY",
      "En av kategoriene finnes ikke i spørsmålsbanken.",
    );
  }
  const notSelectable = categories.find((name) => !selectable.includes(name));
  if (notSelectable !== undefined) {
    throw new SelectionError(
      "CATEGORY_NOT_SELECTABLE",
      `Kategorien ${notSelectable} har for få spørsmål på dette nivået.`,
    );
  }
  return { difficulty, categories: [...categories], mixed: false };
}
