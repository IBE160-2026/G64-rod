// Database og import (AD-2, AD-3): node:sqlite, parametriserte spørringer.

import { mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { CODE_PATTERN, generateCode, QUESTIONS_PER_QUIZ } from "./quiz.js";
import { parseAndValidate } from "./validate.js";

const SCHEMA = readFileSync(new URL("./schema.sql", import.meta.url), "utf8");

export class ImportError extends Error {
  constructor(message, errors = []) {
    super(message);
    this.name = "ImportError";
    this.errors = errors;
  }
}

// Åpner (og oppretter ved behov) databasen og kjører skjemaet.
export function openDatabase(path) {
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec(SCHEMA);
  return db;
}

// Antall forsøk på en ledig kode før opprettelsen gis opp (AD-6, B-14).
export const MAX_CODE_ATTEMPTS = 10;
const SQLITE_CONSTRAINT_UNIQUE = 2067;

export class CodeUnavailableError extends Error {
  constructor(attempts) {
    super(`Fant ingen ledig tilgangskode etter ${attempts} forsøk.`);
    this.name = "CodeUnavailableError";
  }
}

export function countQuestions(db) {
  return db.prepare("SELECT COUNT(*) AS n FROM questions").get().n;
}

// Leser og validerer filen. Kaster ImportError med alle feil, uten å skrive noe.
export function readQuestionBank(questionsPath) {
  let text;
  try {
    text = readFileSync(questionsPath, "utf8");
  } catch (error) {
    throw new ImportError(
      `Fant ikke spørsmålsbanken ${questionsPath} (${error.code ?? error.message}). Se README, avsnittet om spørsmålsbanken.`,
    );
  }
  const result = parseAndValidate(text);
  if (!result.ok) {
    const lines = result.errors.map((e) => `  - ${e.message}`).join("\n");
    throw new ImportError(
      `Spørsmålsbanken ${questionsPath} ble avvist med ${result.errors.length} feil. Ingenting er lagret.\n${lines}`,
      result.errors,
    );
  }
  return result.questions;
}

// Lagrer validerte spørsmål i én transaksjon. Én feil gir ROLLBACK.
export function insertQuestions(db, questions) {
  const insertCategory = db.prepare(
    "INSERT OR IGNORE INTO categories (name) VALUES (?)",
  );
  const categoryId = db.prepare("SELECT id FROM categories WHERE name = ?");
  const insertQuestion = db.prepare(
    `INSERT INTO questions (id, category_id, difficulty, question, answer, source_url)
     VALUES (?, ?, ?, ?, ?, ?)`,
  );
  db.exec("BEGIN IMMEDIATE");
  try {
    for (const q of questions) {
      insertCategory.run(q.category);
      const { id } = categoryId.get(q.category);
      insertQuestion.run(
        q.id,
        id,
        q.difficulty,
        q.question,
        q.answer,
        q.source_url,
      );
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

// Import bare når banken er tom (AD-3). Ellers leses ikke filen, og ingenting endres.
export function importIfEmpty(db, questionsPath) {
  if (countQuestions(db) > 0) return { imported: 0, skipped: true };
  const questions = readQuestionBank(questionsPath);
  insertQuestions(db, questions);
  return { imported: questions.length, skipped: false };
}

// Alle spørsmål i banken, i samme form som datakontrakten.
export function loadQuestions(db) {
  return db
    .prepare(
      `SELECT q.id, c.name AS category, q.difficulty, q.question, q.answer, q.source_url
       FROM questions q JOIN categories c ON c.id = q.category_id
       ORDER BY q.id`,
    )
    .all()
    .map((row) => ({ ...row }));
}

const isCodeConflict = (error) =>
  error?.errcode === SQLITE_CONSTRAINT_UNIQUE &&
  /quizzes\.code/.test(error.message);

// Lagrer quizen og alle 20 koblinger i én transaksjon (AD-6). Ved kollisjon på koden
// lages en ny, opptil MAX_CODE_ATTEMPTS forsøk. Enhver feil gir ROLLBACK, slik at det
// aldri finnes en halvlagret quiz. Rekkefølgen i questionIds blir posisjon 1–20.
export function saveQuiz(
  db,
  { difficulty, mixed, questionIds },
  { makeCode = generateCode, maxAttempts = MAX_CODE_ATTEMPTS } = {},
) {
  if (
    questionIds.length !== QUESTIONS_PER_QUIZ ||
    new Set(questionIds).size !== QUESTIONS_PER_QUIZ
  ) {
    throw new RangeError(
      `En quiz har ${QUESTIONS_PER_QUIZ} unike spørsmål, fikk ${questionIds.length}.`,
    );
  }
  const insertQuiz = db.prepare(
    "INSERT INTO quizzes (code, difficulty, mixed) VALUES (?, ?, ?)",
  );
  const insertLink = db.prepare(
    "INSERT INTO quiz_questions (quiz_id, position, question_id) VALUES (?, ?, ?)",
  );
  db.exec("BEGIN IMMEDIATE");
  try {
    let quizId;
    let code;
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      code = makeCode();
      if (!CODE_PATTERN.test(code)) {
        throw new RangeError("Kodegeneratoren ga en kode med feil format.");
      }
      try {
        quizId = insertQuiz.run(
          code,
          difficulty,
          mixed ? 1 : 0,
        ).lastInsertRowid;
        break;
      } catch (error) {
        if (!isCodeConflict(error)) throw error;
      }
    }
    if (quizId === undefined) throw new CodeUnavailableError(maxAttempts);
    questionIds.forEach((id, index) => insertLink.run(quizId, index + 1, id));
    db.exec("COMMIT");
    return code;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

// En lagret quiz med spørsmålene i lagret rekkefølge (position 1–20), eller null.
// Leser bare lagret posisjon og stokker aldri på nytt (AD-4).
export function loadQuiz(db, code) {
  const quiz = db
    .prepare("SELECT id, code, difficulty, mixed FROM quizzes WHERE code = ?")
    .get(code);
  if (!quiz) return null;
  const questions = db
    .prepare(
      `SELECT qq.position, q.id, c.name AS category, q.question, q.answer, q.source_url
       FROM quiz_questions qq
       JOIN questions q ON q.id = qq.question_id
       JOIN categories c ON c.id = q.category_id
       WHERE qq.quiz_id = ?
       ORDER BY qq.position`,
    )
    .all(quiz.id)
    .map((row) => ({ ...row }));
  return {
    code: quiz.code,
    difficulty: quiz.difficulty,
    mixed: quiz.mixed === 1,
    questions,
  };
}
