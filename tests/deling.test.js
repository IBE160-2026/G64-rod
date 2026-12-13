// K05 og K06 (FR-6, FR-7, FR-3 omstart): oppslag av quiz med kode, feilhåndtering og
// fremdrift per nettleserfane. Integrasjonstester mot app.listen(0) med innebygd fetch.
import assert from "node:assert/strict";
import { join } from "node:path";
import { describe, test } from "node:test";
import {
  insertQuestions,
  loadQuiz,
  openDatabase,
  readQuestionBank,
} from "../src/database.js";
import { codeProblem, normalizeCode } from "../src/quiz.js";
import { createApp } from "../src/server.js";
import {
  clampPosition,
  codeError,
  loadPosition,
  normalizeCode as clientNormalize,
  progressKey,
  savePosition,
} from "../public/quiz-client.js";
import { FIXTURE, sequenceRng, tempDir } from "./helpers.js";

const FOUR = [
  "Testkategori A",
  "Testkategori B",
  "Testkategori C",
  "Testkategori D",
];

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
    create: (body) =>
      fetch(`${base}/api/quizzes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
  };
}

function fixtureDb(path = ":memory:") {
  const db = openDatabase(path);
  insertQuestions(db, readQuestionBank(FIXTURE));
  return db;
}

// En vanlig minnebasert sessionStorage, én per fane.
function fakeStorage() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => void data.set(key, String(value)),
  };
}

describe("GET /api/quizzes/:code (K05, FR-6)", () => {
  test("to oppslag gir de samme 20 ID-ene i lagret rekkefølge", async (t) => {
    const db = fixtureDb();
    const app = await startApp(t, db, { rng: sequenceRng([3, 1, 4, 1, 5]) });
    const created = await (
      await app.create({ difficulty: 1, categories: FOUR })
    ).json();

    const first = await (await app.get(`/api/quizzes/${created.code}`)).json();
    const second = await (await app.get(`/api/quizzes/${created.code}`)).json();
    const stored = loadQuiz(db, created.code).questions.map((q) => q.id);

    assert.equal(first.questions.length, 20);
    assert.deepEqual(
      first.questions.map((q) => q.id),
      stored,
    );
    assert.deepEqual(second, first);
    assert.equal(new Set(stored).size, 20);
    assert.deepEqual(
      first.questions.map((q) => q.position),
      Array.from({ length: 20 }, (_, i) => i + 1),
    );
  });

  test("svaret følger API-tabellen: code, difficulty og spørsmål med alle felt", async (t) => {
    const app = await startApp(t, fixtureDb());
    const { code } = await (
      await app.create({ difficulty: 1, categories: FOUR })
    ).json();
    const response = await app.get(`/api/quizzes/${code}`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type"), /application\/json/);
    const body = await response.json();
    assert.deepEqual(Object.keys(body).sort(), [
      "code",
      "difficulty",
      "questions",
    ]);
    assert.equal(body.code, code);
    assert.equal(body.difficulty, 1);
    assert.deepEqual(Object.keys(body.questions[0]).sort(), [
      "answer",
      "category",
      "id",
      "position",
      "question",
      "source_url",
    ]);
  });

  test("samme quiz etter omstart av serveren (databasefil)", async (t) => {
    const path = join(tempDir(t), "pubquiz.db");
    const db1 = fixtureDb(path);
    const app1 = await startApp(null, db1, { rng: sequenceRng([2, 7, 1, 8]) });
    const { code } = await (
      await app1.create({ difficulty: 1, mixed: true })
    ).json();
    const before = await (await app1.get(`/api/quizzes/${code}`)).json();
    await app1.close();
    db1.close();

    // Ny database-tilkobling og ny app, som etter `npm start` på nytt.
    const db2 = openDatabase(path);
    t.after(() => db2.close());
    const app2 = await startApp(t, db2);
    const after = await (await app2.get(`/api/quizzes/${code}`)).json();
    assert.deepEqual(
      after.questions.map((q) => q.id),
      before.questions.map((q) => q.id),
    );
    assert.deepEqual(after, before);
  });

  test("koden normaliseres: små bokstaver og mellomrom gir samme quiz (FR-7)", async (t) => {
    const app = await startApp(t, fixtureDb());
    const { code } = await (
      await app.create({ difficulty: 1, categories: FOUR })
    ).json();
    const exact = await (await app.get(`/api/quizzes/${code}`)).json();
    for (const variant of [
      ` ${code.toLowerCase()} `,
      code.toLowerCase(),
      `  ${code}`,
    ]) {
      const response = await app.get(
        `/api/quizzes/${encodeURIComponent(variant)}`,
      );
      assert.equal(response.status, 200, variant);
      assert.deepEqual(await response.json(), exact, variant);
    }
  });

  test("feil kode gir riktig melding i feilformatet (K06)", async (t) => {
    const app = await startApp(t, fixtureDb());
    const cases = [
      ["%20", 400, "EMPTY_CODE", "Skriv inn koden du har fått."],
      ["ABC", 400, "INVALID_CODE", "Koden har seks tegn, bokstaver og tall."],
      [
        "ABC12O",
        400,
        "INVALID_CODE",
        "Koden har seks tegn, bokstaver og tall.",
      ],
      [
        "ABC1234",
        400,
        "INVALID_CODE",
        "Koden har seks tegn, bokstaver og tall.",
      ],
      [
        "AB-234",
        400,
        "INVALID_CODE",
        "Koden har seks tegn, bokstaver og tall.",
      ],
      [
        "%C3%86BC234",
        400,
        "INVALID_CODE",
        "Koden har seks tegn, bokstaver og tall.",
      ],
      ["ABC234", 404, "UNKNOWN_CODE", "Vi fant ingen quiz med denne koden."],
      ["abc234", 404, "UNKNOWN_CODE", "Vi fant ingen quiz med denne koden."],
    ];
    for (const [path, status, code, message] of cases) {
      const response = await app.get(`/api/quizzes/${path}`);
      assert.equal(response.status, status, path);
      assert.deepEqual(
        await response.json(),
        { error: { code, message } },
        path,
      );
    }
  });

  test("meldingen gjentar ikke koden brukeren skrev", async (t) => {
    const app = await startApp(t, fixtureDb());
    const response = await app.get("/api/quizzes/%3Cb%3Ex%3C%2Fb%3E");
    assert.equal(response.status, 400);
    assert.ok(!JSON.stringify(await response.json()).includes("<b>"));
  });

  test("en feil stopper ikke neste oppslag: gyldig kode åpner quizen (K06)", async (t) => {
    const app = await startApp(t, fixtureDb());
    const { code } = await (
      await app.create({ difficulty: 1, categories: FOUR })
    ).json();
    assert.equal((await app.get("/api/quizzes/ABC")).status, 400);
    assert.equal((await app.get("/api/quizzes/ZZZZZ2")).status, 404);
    assert.equal((await app.get(`/api/quizzes/${code}`)).status, 200);
  });

  test("oppslag lagrer ingenting og endrer ikke databasen", async (t) => {
    const db = fixtureDb();
    const app = await startApp(t, db);
    const { code } = await (
      await app.create({ difficulty: 1, categories: FOUR })
    ).json();
    const count = () => db.prepare("SELECT COUNT(*) AS n FROM quizzes").get().n;
    const before = count();
    await app.get(`/api/quizzes/${code}`);
    await app.get("/api/quizzes/ZZZZZ2");
    assert.equal(count(), before);
  });
});

describe("kodenormalisering og -validering (FR-7, K06)", () => {
  const inputs = [
    "",
    " ",
    "ABC",
    "ABC12O",
    "abc234",
    " abc234 ",
    "ABC234",
    "ABCDEFG",
    "ÆBC234",
    "ab c234",
    undefined,
    null,
    234567,
  ];

  test("serveren: trim og store bokstaver", () => {
    assert.equal(normalizeCode(" abc234 "), "ABC234");
    assert.equal(normalizeCode(undefined), "");
    assert.equal(codeProblem("ABC234"), null);
    assert.equal(codeProblem("").code, "EMPTY_CODE");
    assert.equal(codeProblem("ABC12O").code, "INVALID_CODE");
  });

  test("klienten gir samme normalisering og samme melding som serveren", () => {
    for (const input of inputs) {
      const code = normalizeCode(input);
      assert.equal(clientNormalize(input), code, String(input));
      assert.equal(
        codeError(clientNormalize(input)),
        codeProblem(code)?.message ?? null,
        String(input),
      );
    }
  });
});

describe("fremdrift i sessionStorage (K05, AD-8)", () => {
  test("nøkkelen er pubquiz:<kode>", () => {
    assert.equal(progressKey("ABC234"), "pubquiz:ABC234");
  });

  test("ny fane starter på spørsmål 1 og påvirkes ikke av en annen fane", () => {
    const tabA = fakeStorage();
    const tabB = fakeStorage();
    assert.equal(loadPosition(tabA, "ABC234"), 1);
    savePosition(tabA, "ABC234", 5);
    assert.equal(loadPosition(tabA, "ABC234"), 5);
    assert.equal(loadPosition(tabB, "ABC234"), 1);
    savePosition(tabB, "ABC234", 2);
    assert.equal(loadPosition(tabA, "ABC234"), 5);
    assert.equal(loadPosition(tabB, "ABC234"), 2);
  });

  test("fremdriften er separat per kode", () => {
    const tab = fakeStorage();
    savePosition(tab, "ABC234", 7);
    savePosition(tab, "XYZ789", 3);
    assert.equal(loadPosition(tab, "ABC234"), 7);
    assert.equal(loadPosition(tab, "XYZ789"), 3);
  });

  test("ugyldig lagret verdi og utilgjengelig lagring gir spørsmål 1", () => {
    for (const bad of ["abc", "0", "-3", "2.5", "", "NaN"]) {
      const tab = fakeStorage();
      tab.setItem(progressKey("ABC234"), bad);
      assert.equal(loadPosition(tab, "ABC234"), 1, bad);
    }
    const broken = {
      getItem() {
        throw new Error("blokkert");
      },
      setItem() {
        throw new Error("blokkert");
      },
    };
    assert.equal(loadPosition(broken, "ABC234"), 1);
    assert.doesNotThrow(() => savePosition(broken, "ABC234", 4));
  });

  test("posisjonen holdes mellom 1 og antall spørsmål", () => {
    assert.equal(clampPosition(0), 1);
    assert.equal(clampPosition(21), 20);
    assert.equal(clampPosition("7"), 7);
    assert.equal(clampPosition("x"), 1);
    const tab = fakeStorage();
    tab.setItem(progressKey("ABC234"), "99");
    assert.equal(loadPosition(tab, "ABC234"), 20);
  });
});
