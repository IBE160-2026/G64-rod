// K01 (automatisk del) og K02: datatest mot den faktiske, godkjente spørsmålsbanken
// i data/questions.json. Testen feiler hvis filen mangler (S1-03).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { importIfEmpty, loadQuestions, openDatabase } from "../src/database.js";
import {
  formatCoverage,
  selectableCategories,
  usableDifficulties,
} from "../src/quiz.js";
import { PROJECT_ROOT } from "../src/server.js";
import { parseAndValidate, REQUIRED_FIELDS } from "../src/validate.js";

const BANK = join(PROJECT_ROOT, "data", "questions.json");
const raw = () => JSON.parse(readFileSync(BANK, "utf8"));

test("den godkjente banken består valideringen, og alle tre nivåene er brukbare", () => {
  const result = parseAndValidate(readFileSync(BANK, "utf8"));
  assert.equal(result.ok, true, result.errors.map((e) => e.message).join("\n"));
  console.log(formatCoverage(result.questions));
  for (const level of [1, 2, 3]) {
    assert.ok(
      selectableCategories(result.questions, level).length >= 4,
      `nivå ${level} har færre enn fire valgbare kategorier`,
    );
  }
  assert.deepEqual(usableDifficulties(result.questions), [1, 2, 3]);
});

test("alle spørsmålene i banken importeres uendret", () => {
  const db = openDatabase(":memory:");
  const expected = raw().map((q) =>
    Object.fromEntries(REQUIRED_FIELDS.map((f) => [f, q[f]])),
  );
  assert.deepEqual(importIfEmpty(db, BANK), {
    imported: expected.length,
    skipped: false,
  });
  const byId = (a, b) => a.id.localeCompare(b.id);
  assert.deepEqual(loadQuestions(db).sort(byId), expected.sort(byId));
  db.close();
});
