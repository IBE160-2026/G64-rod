// K01 (automatisk del) og FR-1: validering mot datakontrakten.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  normalizeQuestionText,
  parseAndValidate,
  REQUIRED_FIELDS,
  validateQuestions,
} from "../src/validate.js";
import { loadFixture } from "./helpers.js";

function withChange(change) {
  const data = loadFixture();
  change(data);
  return validateQuestions(data);
}

function assertRejected(result, { id, field }) {
  assert.equal(result.ok, false);
  assert.deepEqual(
    result.questions,
    [],
    "ingen spørsmål skal returneres ved feil",
  );
  const error = result.errors.find(
    (e) => e.field === field && (id === undefined || e.id === id),
  );
  assert.ok(
    error,
    `forventet feil for felt ${field}: ${JSON.stringify(result.errors)}`,
  );
  assert.match(error.message, new RegExp(`felt «${field}»`));
  if (id !== undefined) assert.match(error.message, new RegExp(`id ${id}`));
  return error;
}

describe("gyldig bank", () => {
  test("fixture består og gir bare de seks feltene", () => {
    const result = validateQuestions(loadFixture());
    assert.equal(result.ok, true, JSON.stringify(result.errors));
    assert.equal(result.questions.length, 75);
    for (const q of result.questions)
      assert.deepEqual(Object.keys(q), REQUIRED_FIELDS);
  });

  test("ekstra felt avviser ikke filen og fjernes (B-18)", () => {
    const result = withChange((d) => {
      d[0].kommentar = "lagt til med KI";
    });
    assert.equal(result.ok, true);
    assert.equal(Object.hasOwn(result.questions[0], "kommentar"), false);
  });

  test("verdier trimmes", () => {
    const result = withChange((d) => {
      d[0].category = "  Testkategori A ";
    });
    assert.equal(result.questions[0].category, "Testkategori A");
  });
});

describe("avvisning med spørsmål og felt i meldingen", () => {
  for (const field of REQUIRED_FIELDS) {
    test(`manglende ${field}`, () => {
      const result = withChange((d) => {
        delete d[3][field];
      });
      const error = assertRejected(result, { field });
      assert.match(error.message, /Spørsmål nr\. 4/);
      assert.match(error.message, /mangler/);
    });
  }

  for (const field of ["id", "category", "question", "answer", "source_url"]) {
    test(`tom streng i ${field}`, () => {
      const result = withChange((d) => {
        d[2][field] = "   ";
      });
      assertRejected(result, { field });
    });
    test(`feil type i ${field}`, () => {
      const result = withChange((d) => {
        d[2][field] = 42;
      });
      assertRejected(result, { field });
    });
  }

  for (const value of [0, 4, "2", 1.5, null]) {
    test(`difficulty ${JSON.stringify(value)}`, () => {
      const result = withChange((d) => {
        d[5].difficulty = value;
      });
      assertRejected(result, { id: "T006", field: "difficulty" });
    });
  }

  for (const url of [
    "snl.no/Canberra",
    "ftp://example.org/x",
    "javascript:alert(1)",
    "https://",
  ]) {
    test(`ugyldig URL ${url}`, () => {
      const result = withChange((d) => {
        d[1].source_url = url;
      });
      assertRejected(result, { id: "T002", field: "source_url" });
    });
  }

  test("dobbel id", () => {
    const result = withChange((d) => {
      d[10].id = "T001";
    });
    const error = assertRejected(result, { id: "T001", field: "id" });
    assert.match(error.message, /Spørsmål nr\. 11/);
  });

  test("samme normaliserte spørsmålstekst", () => {
    const result = withChange((d) => {
      d[0].question = "Hva heter hovedstaden i Australia?";
      d[7].question = "  hva HETER   hovedstaden i australia ";
    });
    const error = assertRejected(result, { id: "T008", field: "question" });
    assert.match(error.message, /spørsmål nr\. 1\b/);
  });

  test("element som ikke er et objekt", () => {
    const result = withChange((d) => {
      d[4] = "tekst";
    });
    assert.equal(result.ok, false);
    assert.match(result.errors[0].message, /Spørsmål nr\. 5/);
  });

  test("alle feil rapporteres, ikke bare den første", () => {
    const result = withChange((d) => {
      delete d[0].answer;
      d[1].difficulty = 9;
    });
    assert.equal(result.errors.length, 2);
  });
});

describe("fil og toppnivå", () => {
  test("ugyldig JSON gir forståelig feil", () => {
    const result = parseAndValidate('[{"id": "Q001",');
    assert.equal(result.ok, false);
    assert.match(result.errors[0].message, /ikke gyldig JSON/);
  });

  test("toppnivå som ikke er array", () => {
    const result = parseAndValidate('{"id": "Q001"}');
    assert.equal(result.ok, false);
    assert.match(result.errors[0].message, /må være en array/);
  });

  test("tom array avvises", () => {
    assert.equal(parseAndValidate("[]").ok, false);
  });
});

describe("konservativ normalisering (S1-05)", () => {
  test("små bokstaver, setningstegnsetting og mellomrom fjernes", () => {
    assert.equal(
      normalizeQuestionText("  Hva   heter, «Norges» hovedstad?! "),
      "hva heter norges hovedstad",
    );
    assert.equal(
      normalizeQuestionText("Hva heter hovedstaden (i Norge)?"),
      normalizeQuestionText("hva heter hovedstaden i norge"),
    );
  });

  const kept = [
    ["Hvem laget C++?", "hvem laget c++"],
    ["Hvem laget C#?", "hvem laget c#"],
    ["Hva er 2+2?", "hva er 2+2"],
    ["Hva er 3.5 ganger 2?", "hva er 3.5 ganger 2"],
    ["Hvem er AC/DC?", "hvem er ac/dc"],
    ["Hva er e-post?", "hva er e-post"],
    ["Hva er 50 % av 10?", "hva er 50 % av 10"],
    ["Hvem sang «Don't Stop Me Now»?", "hvem sang don't stop me now"],
  ];
  for (const [input, expected] of kept) {
    test(`meningsbærende tegn bevares: ${input}`, () => {
      assert.equal(normalizeQuestionText(input), expected);
    });
  }

  test("spørsmål som bare skiller seg i meningsbærende tegn, er ikke duplikater", () => {
    for (const [a, b] of [
      ["Hvem laget C++?", "Hvem laget C?"],
      ["Hvem laget C#?", "Hvem laget C?"],
      ["Hva er 2+2?", "Hva er 22?"],
      ["Hva er 3.5 ganger 2?", "Hva er 35 ganger 2?"],
    ]) {
      assert.notEqual(normalizeQuestionText(a), normalizeQuestionText(b));
    }
  });

  test("validering godtar C++ og C# som ulike spørsmål", () => {
    const result = withChange((d) => {
      d[0].question = "Hvem laget programmeringsspråket C++?";
      d[1].question = "Hvem laget programmeringsspråket C#?";
      d[2].question = "Hvem laget programmeringsspråket C?";
    });
    assert.equal(result.ok, true, JSON.stringify(result.errors));
  });
});
