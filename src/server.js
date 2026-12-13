// Inngang for `npm start`: oppretter databasen, importerer banken ved behov, serverer
// public/ og API-et. S2: GET /api/options og POST /api/quizzes. S3: GET /api/quizzes/:code.

import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import {
  CodeUnavailableError,
  ImportError,
  importIfEmpty,
  loadQuestions,
  loadQuiz,
  openDatabase,
  saveQuiz,
} from "./database.js";
import {
  buildQuiz,
  codeProblem,
  coverage,
  defaultRng,
  DIFFICULTIES,
  DIFFICULTY_LABELS,
  formatCoverage,
  generateCode,
  MIN_QUESTIONS_PER_CATEGORY,
  normalizeCode,
  resolveSelection,
  SelectionError,
  usableDifficulties,
} from "./quiz.js";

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

// Feilformat fra arkitekturen: { error: { code, message } }. Meldingen kan vises direkte.
const sendError = (res, status, code, message) =>
  res.status(status).json({ error: { code, message } });

// Nivåer og kategorier med valgbarhet, til oppsettet (FR-2, FR-4).
export function options(questions) {
  const { categories, counts } = coverage(questions);
  const usable = usableDifficulties(questions);
  return {
    difficulties: DIFFICULTIES.map((level) => ({
      level,
      label: DIFFICULTY_LABELS[level],
      usable: usable.includes(level),
      categories: categories.map((name) => ({
        name,
        count: counts.get(name)[level],
        selectable: counts.get(name)[level] >= MIN_QUESTIONS_PER_CATEGORY,
      })),
    })),
  };
}

// rng og makeCode kan injiseres i tester (AD-4, AD-6).
export function createApp({ db, rng = defaultRng, makeCode } = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.locals.db = db;
  // Banken endres ikke mens appen kjører (AD-3), så den leses én gang.
  const questions = loadQuestions(db);
  const createCode = makeCode ?? (() => generateCode(rng));

  app.use(express.static(PUBLIC_DIR));
  app.use("/api", express.json({ limit: "10kb" }));

  app.get("/api/options", (req, res) => {
    res.json(options(questions));
  });

  // Serveren validerer alt på nytt (AD-5), trekker og stokker (AD-4) og lagrer
  // atomisk (AD-6).
  app.post("/api/quizzes", (req, res) => {
    let selection;
    try {
      selection = resolveSelection(questions, req.body, rng);
    } catch (error) {
      if (!(error instanceof SelectionError)) throw error;
      return sendError(res, 400, error.code, error.message);
    }
    const { difficulty, categories, mixed } = selection;
    const quiz = buildQuiz(questions, difficulty, categories, rng);
    const code = saveQuiz(
      db,
      { difficulty, mixed, questionIds: quiz.map((q) => q.id) },
      { makeCode: createCode },
    );
    res.status(201).json({ code, difficulty, categories });
  });

  // Samme kode gir alltid samme quiz i samme rekkefølge (FR-6). Rekkefølgen leses fra
  // databasen og stokkes aldri på nytt (AD-4). Serveren validerer koden selv (FR-7).
  app.get("/api/quizzes/:code", (req, res) => {
    const code = normalizeCode(req.params.code);
    const problem = codeProblem(code);
    if (problem) return sendError(res, 400, problem.code, problem.message);
    const quiz = loadQuiz(db, code);
    if (!quiz) {
      return sendError(
        res,
        404,
        "UNKNOWN_CODE",
        "Vi fant ingen quiz med denne koden.",
      );
    }
    res.json({
      code: quiz.code,
      difficulty: quiz.difficulty,
      questions: quiz.questions,
    });
  });

  app.use("/api", (req, res) =>
    sendError(res, 404, "NOT_FOUND", "Fant ikke denne adressen."),
  );

  // Feil fra JSON-tolkingen og uventede feil gis i samme format, uten detaljer.
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.type === "entity.parse.failed") {
      return sendError(
        res,
        400,
        "INVALID_JSON",
        "Forespørselen kunne ikke leses. Prøv igjen.",
      );
    }
    if (error.type === "entity.too.large") {
      return sendError(res, 413, "TOO_LARGE", "Forespørselen er for stor.");
    }
    if (error instanceof CodeUnavailableError) {
      return sendError(
        res,
        503,
        "CODE_UNAVAILABLE",
        "Klarte ikke å lage en ledig kode. Prøv igjen.",
      );
    }
    console.error(error);
    return sendError(
      res,
      500,
      "SERVER_ERROR",
      "Noe gikk galt i PubQuiz. Prøv igjen.",
    );
  });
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
  // Express 5 sender feilen til callbacken hvis porten ikke kan åpnes (for eksempel
  // EADDRINUSE eller EPERM). Da avslutter appen med en forståelig melding og feilkode.
  const server = app.listen(config.port, (error) => {
    if (error) {
      console.error(
        `Kunne ikke starte webserveren på port ${config.port} (${error.code ?? error.message}). ` +
          "Er porten i bruk? Velg en annen port, for eksempel PORT=3001 npm start.",
      );
      db.close();
      process.exitCode = 1;
      return;
    }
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
