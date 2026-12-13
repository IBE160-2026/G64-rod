// K01 (automatisk del) og K02: datatest mot den faktiske, godkjente spørsmålsbanken.
// Testen hoppes over til P1-banken ligger i data/questions.json. S1 kan ikke lukkes før den består.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import {
  formatCoverage,
  selectableCategories,
  usableDifficulties,
} from "../src/quiz.js";
import { PROJECT_ROOT } from "../src/server.js";
import { parseAndValidate } from "../src/validate.js";

const BANK = join(PROJECT_ROOT, "data", "questions.json");
const skip = existsSync(BANK)
  ? false
  : "data/questions.json finnes ikke ennå (venter på godkjent P1-bank)";

test(
  "den godkjente banken består valideringen, og alle tre nivåene er brukbare",
  { skip },
  () => {
    const result = parseAndValidate(readFileSync(BANK, "utf8"));
    assert.equal(
      result.ok,
      true,
      result.errors.map((e) => e.message).join("\n"),
    );
    console.log(formatCoverage(result.questions));
    for (const level of [1, 2, 3]) {
      assert.ok(
        selectableCategories(result.questions, level).length >= 4,
        `nivå ${level} har færre enn fire valgbare kategorier`,
      );
    }
    assert.deepEqual(usableDifficulties(result.questions), [1, 2, 3]);
  },
);
