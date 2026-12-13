-- PubQuiz v2 – databaseskjema (arkitektur, datamodell). Kjøres ved hver oppstart.
CREATE TABLE IF NOT EXISTS categories (
  id   INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS questions (
  id          TEXT PRIMARY KEY,
  category_id INTEGER NOT NULL REFERENCES categories(id),
  difficulty  INTEGER NOT NULL CHECK (difficulty IN (1, 2, 3)),
  question    TEXT NOT NULL,
  answer      TEXT NOT NULL,
  source_url  TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS quizzes (
  id         INTEGER PRIMARY KEY,
  code       TEXT NOT NULL UNIQUE CHECK (length(code) = 6),
  difficulty INTEGER NOT NULL CHECK (difficulty IN (1, 2, 3)),
  mixed      INTEGER NOT NULL DEFAULT 0 CHECK (mixed IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS quiz_questions (
  quiz_id     INTEGER NOT NULL REFERENCES quizzes(id),
  position    INTEGER NOT NULL CHECK (position BETWEEN 1 AND 20),
  question_id TEXT NOT NULL REFERENCES questions(id),
  PRIMARY KEY (quiz_id, position),
  UNIQUE (quiz_id, question_id)
);
