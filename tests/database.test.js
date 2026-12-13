// K01, FR-1 og FR-3: import, atomisitet og bevaring av quizer.
import assert from "node:assert/strict";
import { join } from "node:path";
import { describe, test } from "node:test";
import {
  countQuestions,
  ImportError,
  importIfEmpty,
  insertQuestions,
  loadQuestions,
  openDatabase,
} from "../src/database.js";
import { selectableCategories } from "../src/quiz.js";
import {
  FIXTURE,
  loadFixture,
  makeQuestions,
  tempDir,
  writeJson,
} from "./helpers.js";

const count = (db, table) =>
  db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n;

describe("import ved tom database", () => {
  test("oppretter databasefilen og importerer alle spørsmål", (t) => {
    const dir = tempDir(t);
    const db = openDatabase(join(dir, "undermappe", "pubquiz.db"));
    t.after(() => db.close());
    const result = importIfEmpty(db, FIXTURE);
    assert.deepEqual(result, { imported: 75, skipped: false });
    assert.equal(countQuestions(db), 75);
    assert.equal(count(db, "categories"), 5);
    assert.deepEqual(
      loadQuestions(db),
      [...loadFixture()].sort((a, b) => a.id.localeCompare(b.id)),
    );
  });

  test("ekstra felt lagres ikke (B-18)", (t) => {
    const dir = tempDir(t);
    const data = loadFixture();
    data[0].kommentar = "ekstra";
    const db = openDatabase(":memory:");
    importIfEmpty(db, writeJson(dir, "q.json", data));
    const columns = db
      .prepare("PRAGMA table_info(questions)")
      .all()
      .map((c) => c.name);
    assert.deepEqual(columns, [
      "id",
      "category_id",
      "difficulty",
      "question",
      "answer",
      "source_url",
    ]);
    assert.equal(Object.hasOwn(loadQuestions(db)[0], "kommentar"), false);
  });

  test("kategorinavn som «__proto__» og «constructor» importeres og telles (issue #6)", (t) => {
    const data = [
      ...makeQuestions("__proto__", 1, 5, "p"),
      ...makeQuestions("constructor", 1, 5, "c"),
    ];
    const db = openDatabase(":memory:");
    importIfEmpty(db, writeJson(tempDir(t), "q.json", data));
    const stored = loadQuestions(db);
    assert.equal(stored.length, 10);
    assert.deepEqual(
      db
        .prepare("SELECT name FROM categories ORDER BY name")
        .all()
        .map((r) => r.name),
      ["__proto__", "constructor"],
    );
    assert.deepEqual(selectableCategories(stored, 1), [
      "__proto__",
      "constructor",
    ]);
  });

  test("foreign keys er slått på", () => {
    const db = openDatabase(":memory:");
    assert.equal(db.prepare("PRAGMA foreign_keys").get().foreign_keys, 1);
  });
});

describe("ugyldig bank: filen avvises, og ingen rader lagres", () => {
  const variants = {
    "mangler felt": (d) => delete d[0].answer,
    "tom streng": (d) => (d[0].question = ""),
    "difficulty 0": (d) => (d[0].difficulty = 0),
    "difficulty 4": (d) => (d[0].difficulty = 4),
    'difficulty "2"': (d) => (d[0].difficulty = "2"),
    "ugyldig URL": (d) => (d[0].source_url = "ikke en url"),
    "dobbel id": (d) => (d[1].id = d[0].id),
    "samme normaliserte tekst": (d) =>
      (d[1].question = d[0].question.toUpperCase()),
  };
  for (const [name, change] of Object.entries(variants)) {
    test(name, (t) => {
      const data = loadFixture();
      change(data);
      const path = writeJson(tempDir(t), "q.json", data);
      const db = openDatabase(":memory:");
      assert.throws(
        () => importIfEmpty(db, path),
        (error) => {
          assert.ok(error instanceof ImportError);
          assert.match(error.message, /Spørsmål nr\. \d+/);
          assert.match(error.message, /felt «\w+»/);
          assert.match(error.message, /Ingenting er lagret/);
          return true;
        },
      );
      assert.equal(count(db, "questions"), 0);
      assert.equal(count(db, "categories"), 0);
    });
  }

  test("ugyldig JSON", (t) => {
    const path = writeJson(tempDir(t), "q.json", '[{"id": ');
    const db = openDatabase(":memory:");
    assert.throws(() => importIfEmpty(db, path), /ikke gyldig JSON/);
    assert.equal(count(db, "questions"), 0);
  });

  test("manglende fil", () => {
    const db = openDatabase(":memory:");
    assert.throws(
      () => importIfEmpty(db, "/finnes/ikke.json"),
      /Fant ikke spørsmålsbanken/,
    );
  });

  test("feil midt i lagringen gir ROLLBACK", () => {
    const db = openDatabase(":memory:");
    const questions = loadFixture();
    questions[40].difficulty = 7; // forbi valideringen, stoppes av CHECK i skjemaet
    assert.throws(() => insertQuestions(db, questions));
    assert.equal(count(db, "questions"), 0);
    assert.equal(count(db, "categories"), 0);
  });
});

describe("omstart bevarer bank og quizer (FR-3)", () => {
  test("lagret quiz og spørsmål er uendret etter ny oppstart", (t) => {
    const dbPath = join(tempDir(t), "pubquiz.db");
    let db = openDatabase(dbPath);
    importIfEmpty(db, FIXTURE);
    // Quiz lagt inn direkte med SQL: opprettelse via API kommer i S2.
    const { lastInsertRowid } = db
      .prepare("INSERT INTO quizzes (code, difficulty, mixed) VALUES (?, ?, ?)")
      .run("ABC234", 1, 0);
    const ids = loadQuestions(db)
      .slice(0, 20)
      .map((q) => q.id);
    const insert = db.prepare(
      "INSERT INTO quiz_questions (quiz_id, position, question_id) VALUES (?, ?, ?)",
    );
    ids.forEach((id, i) => insert.run(lastInsertRowid, i + 1, id));
    const before = loadQuestions(db);
    db.close();

    db = openDatabase(dbPath);
    t.after(() => db.close());
    // Filen leses ikke når banken finnes: en sti som ikke finnes, gir ingen feil.
    assert.deepEqual(importIfEmpty(db, "/finnes/ikke.json"), {
      imported: 0,
      skipped: true,
    });
    assert.deepEqual(loadQuestions(db), before);
    const quiz = db
      .prepare("SELECT id, code, difficulty, mixed FROM quizzes")
      .all();
    assert.deepEqual(
      quiz.map((q) => ({ ...q })),
      [{ id: lastInsertRowid, code: "ABC234", difficulty: 1, mixed: 0 }],
    );
    const stored = db
      .prepare(
        "SELECT question_id FROM quiz_questions WHERE quiz_id = ? ORDER BY position",
      )
      .all(lastInsertRowid)
      .map((r) => r.question_id);
    assert.deepEqual(stored, ids);
  });
});
