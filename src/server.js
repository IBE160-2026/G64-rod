// Inngang for `npm start`: oppretter databasen, importerer banken ved behov og serverer public/.
// API-rutene kommer i S2 og S3.

import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import {
  ImportError,
  importIfEmpty,
  loadQuestions,
  openDatabase,
} from "./database.js";
import { formatCoverage } from "./quiz.js";

export const PROJECT_ROOT = fileURLToPath(new URL("..", import.meta.url));
const PUBLIC_DIR = fileURLToPath(new URL("../public", import.meta.url));

// Konfigurasjon uten .env (AD-9). Stier er relative til prosjektroten.
export function loadConfig(env = process.env) {
  return {
    port: env.PORT === undefined || env.PORT === "" ? 3000 : Number(env.PORT),
    dbPath: resolve(PROJECT_ROOT, env.PUBQUIZ_DB || "var/pubquiz.db"),
    questionsPath: resolve(
      PROJECT_ROOT,
      env.PUBQUIZ_QUESTIONS || "data/questions.json",
    ),
  };
}

export function createApp({ db }) {
  const app = express();
  app.disable("x-powered-by");
  app.locals.db = db;
  app.use(express.static(PUBLIC_DIR));
  return app;
}

export function start(config = loadConfig()) {
  const db = openDatabase(config.dbPath);
  const result = importIfEmpty(db, config.questionsPath);
  const questions = loadQuestions(db);
  console.log(`Database: ${config.dbPath}`);
  console.log(
    result.skipped
      ? `Spørsmålsbanken finnes fra før (${questions.length} spørsmål). Ingen ny import.`
      : `Importerte ${result.imported} spørsmål fra ${config.questionsPath}.`,
  );
  console.log(
    `Dekningsmatrise (kategori × nivå):\n${formatCoverage(questions)}`,
  );
  const app = createApp({ db });
  const server = app.listen(config.port, () => {
    console.log(`PubQuiz kjører på http://localhost:${server.address().port}`);
  });
  return { app, server, db };
}

if (import.meta.main) {
  try {
    start();
  } catch (error) {
    if (!(error instanceof ImportError)) throw error;
    console.error(error.message);
    process.exitCode = 1;
  }
}
