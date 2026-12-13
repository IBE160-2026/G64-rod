// Database og import (AD-2, AD-3): node:sqlite, parametriserte spørringer.

import { mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";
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
