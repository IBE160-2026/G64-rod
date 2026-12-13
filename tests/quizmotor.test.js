// K03 og K04 (FR-4, FR-5): quizmotoren som rene funksjoner, uten server og database.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  buildQuiz,
  CATEGORIES_PER_QUIZ,
  CODE_ALPHABET,
  CODE_PATTERN,
  generateCode,
  pickMixed,
  QUESTIONS_PER_CATEGORY,
  resolveSelection,
  SelectionError,
  selectableCategories,
  shuffle,
} from "../src/quiz.js";
import { loadFixture, makeQuestions, sequenceRng } from "./helpers.js";

// Fast sekvens for de deterministiske testene. Forventede resultater er regnet ut på
// forhånd med en egen Python-implementasjon av Fisher–Yates (Durstenfeld), ikke med
// koden som testes. Se docs/testresultater.md, S2.
const SEQUENCE = [
  3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5, 8, 9, 7, 9, 3, 2, 3, 8, 4, 6, 2, 6, 4, 3, 3,
  8, 3, 2, 7, 9, 5,
];

describe("Fisher–Yates (B-09)", () => {
  test("fem elementer gir håndsporet permutasjon", () => {
    // i=4: j=3%5=3 → a b c e d. i=3: j=1%4=1 → a e c b d.
    // i=2: j=4%3=1 → a c e b d. i=1: j=1%2=1 → uendret.
    const rng = sequenceRng(SEQUENCE);
    assert.deepEqual(shuffle(["a", "b", "c", "d", "e"], rng), [
      "a",
      "c",
      "e",
      "b",
      "d",
    ]);
    assert.equal(rng.calls(), 4);
  });

  test("endrer ikke inndata og gir en permutasjon", () => {
    const input = Array.from({ length: 20 }, (_, i) => i);
    const copy = [...input];
    const result = shuffle(input);
    assert.deepEqual(input, copy);
    assert.deepEqual(
      [...result].sort((a, b) => a - b),
      copy,
    );
  });

  test("avviser en generator som gir tall utenfor området", () => {
    assert.throws(() => shuffle([1, 2, 3], () => 5), RangeError);
    assert.throws(() => shuffle([1, 2, 3], () => 0.5), RangeError);
  });
});

describe("buildQuiz (K04)", () => {
  // Fast fixture: fire kategorier med nøyaktig fem kjente ID-er hver.
  const categories = ["Alfa", "Beta", "Gamma", "Delta"];
  const bank = categories.flatMap((category) =>
    [1, 2, 3, 4, 5].map((n) => ({
      id: `${category[0]}${n}`,
      category,
      difficulty: 1,
      question: `${category} ${n}?`,
      answer: "Svar",
      source_url: "https://example.org/",
    })),
  );

  test("deterministisk generator gir forhåndsberegnet permutasjon av alle 20", () => {
    const rng = sequenceRng(SEQUENCE);
    const ids = buildQuiz(bank, 1, categories, rng).map((q) => q.id);
    // Trekning per kategori i oppgitt rekkefølge (fire ganger fire kall), deretter
    // stokking av alle 20 (19 kall).
    assert.deepEqual(ids, [
      "B3", "G3", "A3", "B4", "G4", "B1", "A1", "G1", "G2", "D1",
      "G5", "D4", "D2", "D3", "D5", "B5", "A4", "B2", "A2", "A5",
    ]); // prettier-ignore
    assert.equal(rng.calls(), 35);
  });

  test("med fixturen: 20 unike, fem per kategori, alle på valgt nivå", () => {
    const fixture = loadFixture();
    for (const level of [1, 2, 3]) {
      const chosen = selectableCategories(fixture, level).slice(0, 4);
      for (let run = 0; run < 50; run += 1) {
        const quiz = buildQuiz(fixture, level, chosen);
        assert.equal(quiz.length, 20);
        assert.equal(new Set(quiz.map((q) => q.id)).size, 20);
        assert.ok(quiz.every((q) => q.difficulty === level));
        for (const category of chosen) {
          assert.equal(
            quiz.filter((q) => q.category === category).length,
            QUESTIONS_PER_CATEGORY,
          );
        }
      }
    }
  });

  test("trekker ulike spørsmål når kategorien har flere enn fem", () => {
    // Testkategori E har seks spørsmål på nivå 1 i fixturen.
    const fixture = loadFixture();
    const chosen = [
      "Testkategori A",
      "Testkategori B",
      "Testkategori C",
      "Testkategori E",
    ];
    const seen = new Set();
    for (let run = 0; run < 200; run += 1) {
      for (const q of buildQuiz(fixture, 1, chosen)) {
        if (q.category === "Testkategori E") seen.add(q.id);
      }
    }
    assert.equal(seen.size, 6);
  });

  test("avviser feil antall, like kategorier og for få spørsmål", () => {
    assert.throws(() => buildQuiz(bank, 1, categories.slice(0, 3)), RangeError);
    assert.throws(
      () => buildQuiz(bank, 1, ["Alfa", "Alfa", "Beta", "Gamma"]),
      RangeError,
    );
    const short = [...bank.filter((q) => q.id !== "D5")];
    assert.throws(() => buildQuiz(short, 1, categories), RangeError);
    assert.throws(() => buildQuiz(bank, 2, categories), RangeError);
  });
});

describe("pickMixed (K03, B-17)", () => {
  test("gir fire ulike av de oppgitte kategoriene", () => {
    const names = ["A", "B", "C", "D", "E", "F"];
    for (let run = 0; run < 100; run += 1) {
      const picked = pickMixed(names);
      assert.equal(picked.length, CATEGORIES_PER_QUIZ);
      assert.equal(new Set(picked).size, CATEGORIES_PER_QUIZ);
      assert.ok(picked.every((name) => names.includes(name)));
    }
  });
  test("deterministisk generator gir forventet utvalg", () => {
    // Fisher–Yates på A–F med sekvensen: i=5 j=3, i=4 j=1, i=3 j=0, i=2 j=1,
    // i=1 j=1 gir F C E A B D (også kontrollert med Python-referansen).
    assert.deepEqual(
      pickMixed(["A", "B", "C", "D", "E", "F"], sequenceRng(SEQUENCE)),
      ["F", "C", "E", "A"],
    );
  });
  test("avviser færre enn fire kategorier", () => {
    assert.throws(() => pickMixed(["A", "B", "C"]), RangeError);
  });
});

describe("tilgangskode (K04, AD-7)", () => {
  test("alfabetet har 32 tegn uten 0, O, 1 og I", () => {
    assert.equal(CODE_ALPHABET.length, 32);
    assert.equal(new Set(CODE_ALPHABET).size, 32);
    for (const ch of "0O1I") assert.ok(!CODE_ALPHABET.includes(ch));
    for (const ch of CODE_ALPHABET) assert.match(ch, /^[A-HJ-NP-Z2-9]$/);
  });
  test("1000 nye koder samsvarer med ^[A-HJ-NP-Z2-9]{6}$", () => {
    for (let i = 0; i < 1000; i += 1) {
      assert.match(generateCode(), /^[A-HJ-NP-Z2-9]{6}$/);
    }
  });
  test("bruker generatoren for hvert tegn", () => {
    assert.equal(
      generateCode(() => 0),
      "AAAAAA",
    );
    assert.equal(
      generateCode((max) => max - 1),
      "999999",
    );
  });
  test("CODE_PATTERN avviser feil lengde og ulovlige tegn", () => {
    for (const bad of ["ABC23", "ABC2345", "ABC23O", "ABC231", "abc234", ""]) {
      assert.doesNotMatch(bad, CODE_PATTERN);
    }
    assert.match("ABC234", CODE_PATTERN);
  });
});

describe("validering av valg (K03, AD-5)", () => {
  const fixture = loadFixture();
  const four = [
    "Testkategori A",
    "Testkategori B",
    "Testkategori C",
    "Testkategori D",
  ];
  const rejects = (input, code, bank = fixture) =>
    assert.throws(
      () => resolveSelection(bank, input),
      (error) => error instanceof SelectionError && error.code === code,
    );

  test("godtar fire ulike valgbare kategorier", () => {
    assert.deepEqual(
      resolveSelection(fixture, { difficulty: 1, categories: four }),
      { difficulty: 1, categories: four, mixed: false },
    );
  });
  test("ugyldig eller manglende nivå", () => {
    for (const difficulty of [0, 4, "x", "2", 1.5, null, undefined, true]) {
      rejects({ difficulty, categories: four }, "INVALID_DIFFICULTY");
    }
  });
  test("tre, fem, ingen eller ikke-tekst som kategorier", () => {
    rejects(
      { difficulty: 1, categories: four.slice(0, 3) },
      "INVALID_CATEGORIES",
    );
    rejects(
      { difficulty: 1, categories: [...four, "Testkategori E"] },
      "INVALID_CATEGORIES",
    );
    rejects({ difficulty: 1 }, "INVALID_CATEGORIES");
    rejects(
      { difficulty: 1, categories: "Testkategori A" },
      "INVALID_CATEGORIES",
    );
    rejects({ difficulty: 1, categories: [1, 2, 3, 4] }, "INVALID_CATEGORIES");
  });
  test("to like kategorier", () => {
    rejects(
      { difficulty: 1, categories: [...four.slice(0, 3), "Testkategori A"] },
      "DUPLICATE_CATEGORIES",
    );
  });
  test("ukjent kategori", () => {
    rejects(
      { difficulty: 1, categories: [...four.slice(0, 3), "Finnes ikke"] },
      "UNKNOWN_CATEGORY",
    );
    rejects(
      { difficulty: 1, categories: [...four.slice(0, 3), "__proto__"] },
      "UNKNOWN_CATEGORY",
    );
  });
  test("ikke-valgbar kategori på valgt nivå (K02)", () => {
    // Testkategori E har fire spørsmål på nivå 2, Testkategori D fire på nivå 3.
    rejects(
      { difficulty: 2, categories: [...four.slice(0, 3), "Testkategori E"] },
      "CATEGORY_NOT_SELECTABLE",
    );
    rejects({ difficulty: 3, categories: four }, "CATEGORY_NOT_SELECTABLE");
  });
  test("nivå som ikke er brukbart", () => {
    const bank = ["A", "B", "C"].flatMap((c) => makeQuestions(c, 1, 5));
    rejects(
      { difficulty: 1, categories: ["A", "B", "C", "A"] },
      "DIFFICULTY_NOT_USABLE",
      bank,
    );
    rejects({ difficulty: 1, mixed: true }, "DIFFICULTY_NOT_USABLE", bank);
  });
  test("Godt og blandet gir fire valgbare kategorier på nivået", () => {
    const result = resolveSelection(fixture, { difficulty: 3, mixed: true });
    assert.equal(result.mixed, true);
    assert.equal(new Set(result.categories).size, 4);
    const selectable = selectableCategories(fixture, 3);
    assert.ok(result.categories.every((c) => selectable.includes(c)));
  });
  test("Godt og blandet sammen med kategorier, eller mixed som ikke er true", () => {
    rejects(
      { difficulty: 1, mixed: true, categories: four },
      "INVALID_REQUEST",
    );
    rejects({ difficulty: 1, mixed: "ja" }, "INVALID_REQUEST");
  });
  test("forespørsel som ikke er et objekt", () => {
    for (const input of [null, undefined, "tekst", 42, [1, 2]]) {
      rejects(input, "INVALID_REQUEST");
    }
  });
});
