// K03 og K04 (FR-4, FR-5): atomisk lagring og API for opprettelse av quiz.
// Integrasjonstester mot app.listen(0) med innebygd fetch (B-13).
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { after, before, describe, test } from "node:test";
import {
  CodeUnavailableError,
  insertQuestions,
  loadQuestions,
  loadQuiz,
  MAX_CODE_ATTEMPTS,
  openDatabase,
  readQuestionBank,
  saveQuiz,
} from "../src/database.js";
import { buildQuiz, CODE_PATTERN, selectableCategories } from "../src/quiz.js";
import { createApp } from "../src/server.js";
import { countRows, FIXTURE, makeQuestions, sequenceRng } from "./helpers.js";

const BANK = fileURLToPath(new URL("../data/questions.json", import.meta.url));
const FOUR = [
  "Testkategori A",
  "Testkategori B",
  "Testkategori C",
  "Testkategori D",
];

function fixtureDb(path = FIXTURE) {
  const db = openDatabase(":memory:");
  insertQuestions(db, readQuestionBank(path));
  return db;
}

// Starter appen på en ledig port og gir post/get-hjelpere. Serveren stoppes med
// t.after, eller med close() når den deles av flere tester.
async function startApp(t, db, options = {}) {
  const app = createApp({ db, ...options });
  const server = await new Promise((resolve, reject) => {
    const s = app.listen(0, "127.0.0.1", (error) =>
      error ? reject(error) : resolve(s),
    );
  });
  const close = () => new Promise((r) => server.close(r));
  t?.after(close);
  const base = `http://127.0.0.1:${server.address().port}`;
  return {
    close,
    get: (path) => fetch(base + path),
    post: (body, raw = false) =>
      fetch(`${base}/api/quizzes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: raw ? body : JSON.stringify(body),
      }),
  };
}

describe("saveQuiz og loadQuiz (K04, AD-6)", () => {
  const ids = (db, level, categories, rng) =>
    buildQuiz(loadQuestions(db), level, categories, rng).map((q) => q.id);

  test("lagret rekkefølge (posisjon 1–20) er lik rekkefølgen fra buildQuiz", () => {
    const db = fixtureDb();
    const order = ids(db, 1, FOUR);
    const code = saveQuiz(db, {
      difficulty: 1,
      mixed: false,
      questionIds: order,
    });
    assert.match(code, CODE_PATTERN);
    const rows = db
      .prepare(
        `SELECT qq.position, qq.question_id FROM quiz_questions qq
         JOIN quizzes z ON z.id = qq.quiz_id WHERE z.code = ? ORDER BY qq.position`,
      )
      .all(code);
    assert.deepEqual(
      rows.map((r) => r.position),
      Array.from({ length: 20 }, (_, i) => i + 1),
    );
    assert.deepEqual(
      rows.map((r) => r.question_id),
      order,
    );
  });

  test("flere oppslag gir samme rekkefølge, uten ny stokking", () => {
    const db = fixtureDb();
    const order = ids(db, 2, FOUR);
    const code = saveQuiz(db, {
      difficulty: 2,
      mixed: false,
      questionIds: order,
    });
    for (let i = 0; i < 5; i += 1) {
      const quiz = loadQuiz(db, code);
      assert.deepEqual(
        quiz.questions.map((q) => q.id),
        order,
      );
      assert.deepEqual(
        quiz.questions.map((q) => q.position),
        Array.from({ length: 20 }, (_, n) => n + 1),
      );
    }
    assert.equal(loadQuiz(db, "ZZZZZZ"), null);
  });

  test("kodekollisjon gir ny kode", () => {
    const db = fixtureDb();
    const order = ids(db, 1, FOUR);
    saveQuiz(
      db,
      { difficulty: 1, mixed: false, questionIds: order },
      { makeCode: () => "AAAAAA" },
    );
    const codes = ["AAAAAA", "AAAAAA", "BBBBBB"];
    const code = saveQuiz(
      db,
      { difficulty: 1, mixed: false, questionIds: order },
      { makeCode: () => codes.shift() },
    );
    assert.equal(code, "BBBBBB");
    assert.equal(codes.length, 0);
    assert.equal(countRows(db, "quizzes"), 2);
    assert.equal(countRows(db, "quiz_questions"), 40);
  });

  test(`når alle ${MAX_CODE_ATTEMPTS} forsøk kolliderer, feiler opprettelsen uten at noe lagres`, () => {
    const db = fixtureDb();
    const order = ids(db, 1, FOUR);
    saveQuiz(
      db,
      { difficulty: 1, mixed: false, questionIds: order },
      { makeCode: () => "AAAAAA" },
    );
    let attempts = 0;
    assert.throws(
      () =>
        saveQuiz(
          db,
          { difficulty: 1, mixed: false, questionIds: order },
          { makeCode: () => (attempts++, "AAAAAA") },
        ),
      CodeUnavailableError,
    );
    assert.equal(attempts, MAX_CODE_ATTEMPTS);
    assert.equal(countRows(db, "quizzes"), 1);
    assert.equal(countRows(db, "quiz_questions"), 20);
    assert.equal(db.isTransaction, false);
  });

  test("feil midt i lagringen gir ROLLBACK uten halvlagret quiz", () => {
    const db = fixtureDb();
    const order = ids(db, 1, FOUR);
    order[19] = "FINNES-IKKE"; // brudd på fremmednøkkel ved posisjon 20
    assert.throws(() =>
      saveQuiz(db, { difficulty: 1, mixed: false, questionIds: order }),
    );
    assert.equal(countRows(db, "quizzes"), 0);
    assert.equal(countRows(db, "quiz_questions"), 0);
    assert.equal(db.isTransaction, false);
  });

  test("avviser feil antall, like ID-er og kode med feil format", () => {
    const db = fixtureDb();
    const order = ids(db, 1, FOUR);
    assert.throws(
      () => saveQuiz(db, { difficulty: 1, questionIds: order.slice(1) }),
      RangeError,
    );
    assert.throws(
      () =>
        saveQuiz(db, {
          difficulty: 1,
          questionIds: [...order.slice(1), order[1]], // 20 ID-er, én dobbel
        }),
      RangeError,
    );
    assert.throws(
      () =>
        saveQuiz(
          db,
          { difficulty: 1, questionIds: order },
          { makeCode: () => "abc0O1" },
        ),
      RangeError,
    );
    assert.equal(countRows(db, "quizzes"), 0);
  });
});

describe("GET /api/options (K02, K03)", () => {
  test("viser nivåer, brukbarhet og valgbare kategorier fra banken", async (t) => {
    const api = await startApp(t, fixtureDb());
    const response = await api.get("/api/options");
    assert.equal(response.status, 200);
    const { difficulties } = await response.json();
    assert.deepEqual(
      difficulties.map((d) => [d.level, d.label, d.usable]),
      [
        [1, "Lett", true],
        [2, "Middels", true],
        [3, "Vanskelig", true],
      ],
    );
    assert.deepEqual(
      difficulties[1].categories.find((c) => c.name === "Testkategori E"),
      { name: "Testkategori E", count: 4, selectable: false },
    );
    assert.equal(
      difficulties[0].categories.filter((c) => c.selectable).length,
      5,
    );
  });

  test("nivå med for få kategorier er ikke brukbart", async (t) => {
    const db = openDatabase(":memory:");
    insertQuestions(db, [
      ...["A", "B", "C", "D"].flatMap((c) => makeQuestions(c, 1, 5)),
      ...["A", "B", "C"].flatMap((c) => makeQuestions(c, 2, 5)),
    ]);
    const api = await startApp(t, db);
    const { difficulties } = await (await api.get("/api/options")).json();
    assert.deepEqual(
      difficulties.map((d) => d.usable),
      [true, false, false],
    );
  });
});

describe("POST /api/quizzes – ugyldige valg gir 400 og lagrer ingenting (K03)", () => {
  const cases = [
    ["tre kategorier", { difficulty: 1, categories: FOUR.slice(0, 3) }],
    [
      "fem kategorier",
      { difficulty: 1, categories: [...FOUR, "Testkategori E"] },
    ],
    [
      "to like kategorier",
      { difficulty: 1, categories: [...FOUR.slice(0, 3), FOUR[0]] },
    ],
    [
      "ukjent kategori",
      { difficulty: 1, categories: [...FOUR.slice(0, 3), "Ukjent"] },
    ],
    [
      "ikke-valgbar kategori på nivå 2",
      { difficulty: 2, categories: [...FOUR.slice(0, 3), "Testkategori E"] },
    ],
    ["ikke-valgbar kategori på nivå 3", { difficulty: 3, categories: FOUR }],
    ["nivå 0", { difficulty: 0, categories: FOUR }],
    ["nivå 4", { difficulty: 4, categories: FOUR }],
    ['nivå "x"', { difficulty: "x", categories: FOUR }],
    ['nivå "2"', { difficulty: "2", categories: FOUR }],
    ["manglende nivå", { categories: FOUR }],
    ["manglende nivå med blandet", { mixed: true }],
    ["blandet og kategorier", { difficulty: 1, mixed: true, categories: FOUR }],
    ["tom forespørsel", {}],
    ["array i stedet for objekt", [1, FOUR]],
  ];

  let db;
  let api;
  before(async () => {
    db = fixtureDb();
    api = await startApp(null, db);
  });
  after(() => api.close());

  for (const [name, body] of cases) {
    test(name, async () => {
      const response = await api.post(body);
      assert.equal(response.status, 400);
      const { error } = await response.json();
      assert.equal(typeof error.code, "string");
      assert.ok(error.message.length > 0);
      assert.doesNotMatch(error.message, /[A-Z_]{6,}|Error|undefined/);
      assert.equal(countRows(db, "quizzes"), 0);
      assert.equal(countRows(db, "quiz_questions"), 0);
    });
  }

  test("ugyldig JSON", async () => {
    const response = await api.post("{ikke json", true);
    assert.equal(response.status, 400);
    assert.equal((await response.json()).error.code, "INVALID_JSON");
    assert.equal(countRows(db, "quizzes"), 0);
  });
});

describe("POST /api/quizzes – gyldig valg (K04)", () => {
  test("201 med kode, 20 unike spørsmål, fem per kategori og valgt nivå", async (t) => {
    const db = fixtureDb();
    const api = await startApp(t, db);
    const response = await api.post({ difficulty: 2, categories: FOUR });
    assert.equal(response.status, 201);
    const body = await response.json();
    assert.match(body.code, /^[A-HJ-NP-Z2-9]{6}$/);
    assert.deepEqual(body, {
      code: body.code,
      difficulty: 2,
      categories: FOUR,
    });
    const quiz = loadQuiz(db, body.code);
    assert.equal(quiz.difficulty, 2);
    assert.equal(quiz.mixed, false);
    assert.equal(quiz.questions.length, 20);
    assert.equal(new Set(quiz.questions.map((q) => q.id)).size, 20);
    assert.deepEqual(
      quiz.questions.map((q) => q.position),
      Array.from({ length: 20 }, (_, i) => i + 1),
    );
    const bank = new Map(loadQuestions(db).map((q) => [q.id, q]));
    assert.ok(quiz.questions.every((q) => bank.get(q.id).difficulty === 2));
    for (const category of FOUR) {
      assert.equal(
        quiz.questions.filter((q) => q.category === category).length,
        5,
      );
    }
  });

  test("lagret rekkefølge er lik buildQuiz med samme generator", async (t) => {
    const SEQUENCE = [7, 2, 9, 4, 1, 8, 3, 6, 5, 0, 11, 13];
    const db = fixtureDb();
    const api = await startApp(t, db, {
      rng: sequenceRng(SEQUENCE),
      makeCode: () => "QWXZ23",
    });
    const response = await api.post({ difficulty: 1, categories: FOUR });
    assert.equal(response.status, 201);
    const expected = buildQuiz(
      loadQuestions(db),
      1,
      FOUR,
      sequenceRng(SEQUENCE),
    ).map((q) => q.id);
    assert.deepEqual(
      loadQuiz(db, "QWXZ23").questions.map((q) => q.id),
      expected,
    );
  });

  test("kodekollisjon via API gir ny kode", async (t) => {
    const db = fixtureDb();
    const codes = ["AAAAAA", "AAAAAA", "CCCCCC"];
    const api = await startApp(t, db, { makeCode: () => codes.shift() });
    assert.equal(
      (await (await api.post({ difficulty: 1, mixed: true })).json()).code,
      "AAAAAA",
    );
    assert.equal(
      (await (await api.post({ difficulty: 1, mixed: true })).json()).code,
      "CCCCCC",
    );
    assert.equal(countRows(db, "quizzes"), 2);
  });

  test("alle kodeforsøk kolliderer: 503, forståelig melding og ingenting lagret", async (t) => {
    const db = fixtureDb();
    const api = await startApp(t, db, { makeCode: () => "AAAAAA" });
    assert.equal(
      (await api.post({ difficulty: 1, categories: FOUR })).status,
      201,
    );
    const response = await api.post({ difficulty: 1, categories: FOUR });
    assert.equal(response.status, 503);
    const { error } = await response.json();
    assert.equal(error.code, "CODE_UNAVAILABLE");
    assert.equal(
      error.message,
      "Klarte ikke å lage en ledig kode. Prøv igjen.",
    );
    assert.equal(countRows(db, "quizzes"), 1);
    assert.equal(countRows(db, "quiz_questions"), 20);
  });
});

describe("Godt og blandet (K03, randomisering)", () => {
  test("200 quizer: fire ulike valgbare kategorier og minst to kombinasjoner", async (t) => {
    const db = fixtureDb();
    const api = await startApp(t, db);
    const selectable = selectableCategories(loadQuestions(db), 1);
    assert.equal(selectable.length, 5); // mer enn fire valgbare
    const combinations = new Set();
    for (let i = 0; i < 200; i += 1) {
      const response = await api.post({ difficulty: 1, mixed: true });
      assert.equal(response.status, 201);
      const { code, categories } = await response.json();
      assert.equal(new Set(categories).size, 4);
      assert.ok(categories.every((c) => selectable.includes(c)));
      const stored = loadQuiz(db, code);
      assert.equal(stored.mixed, true);
      assert.deepEqual(
        [...new Set(stored.questions.map((q) => q.category))].sort(),
        [...categories].sort(),
      );
      combinations.add([...categories].sort().join("|"));
    }
    assert.ok(combinations.size >= 2, `bare ${combinations.size} kombinasjon`);
    assert.equal(countRows(db, "quizzes"), 200);
    assert.equal(countRows(db, "quiz_questions"), 4000);
  });
});

describe("regresjon mot den godkjente banken (data/questions.json)", () => {
  test("alle tre nivåene gir gyldig quiz, både med valgte kategorier og blandet", async (t) => {
    const db = fixtureDb(BANK);
    const api = await startApp(t, db);
    const bank = loadQuestions(db);
    for (const level of [1, 2, 3]) {
      const chosen = selectableCategories(bank, level).slice(0, 4);
      for (const body of [
        { difficulty: level, categories: chosen },
        { difficulty: level, mixed: true },
      ]) {
        const response = await api.post(body);
        assert.equal(response.status, 201);
        const { code, categories } = await response.json();
        const quiz = loadQuiz(db, code);
        assert.equal(new Set(quiz.questions.map((q) => q.id)).size, 20);
        const byId = new Map(bank.map((q) => [q.id, q]));
        assert.ok(
          quiz.questions.every((q) => byId.get(q.id).difficulty === level),
        );
        for (const c of categories) {
          assert.equal(
            quiz.questions.filter((q) => q.category === c).length,
            5,
          );
        }
      }
    }
  });
});
