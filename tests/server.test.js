// FR-3 og tidlig K09: oppstart med `node src/server.js` som i `npm start`.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { createServer } from "node:net";
import { join } from "node:path";
import { describe, test } from "node:test";
import { DatabaseSync } from "node:sqlite";
import { loadConfig, PROJECT_ROOT } from "../src/server.js";
import { FIXTURE, loadFixture, tempDir, writeJson } from "./helpers.js";

const SERVER = join(PROJECT_ROOT, "src", "server.js");

// Starter serveren og venter til den lytter, eller til prosessen avslutter.
function startServer(env) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [SERVER], {
      env: { PATH: process.env.PATH, PORT: "0", ...env },
    });
    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error(`Tidsavbrudd.\n${stdout}\n${stderr}`));
    }, 10_000);
    child.stdout.on("data", (chunk) => {
      stdout += chunk;
      const match = stdout.match(/kjører på (http:\/\/localhost:\d+)/);
      if (match) {
        clearTimeout(timer);
        resolve({
          url: match[1],
          stdout,
          stop: () => new Promise((r) => (child.on("exit", r), child.kill())),
        });
      }
    });
    child.stderr.on("data", (chunk) => (stderr += chunk));
    child.on("exit", (code) => {
      clearTimeout(timer);
      resolve({ exitCode: code, stdout, stderr });
    });
  });
}

describe("oppstart", () => {
  test("uten databasefil: oppretter database, importerer og logger dekningsmatrisen", async (t) => {
    const dbPath = join(tempDir(t), "var", "pubquiz.db");
    const server = await startServer({
      PUBQUIZ_DB: dbPath,
      PUBQUIZ_QUESTIONS: FIXTURE,
    });
    t.after(() => server.stop?.());
    assert.ok(server.url, server.stderr);
    assert.ok(existsSync(dbPath));
    assert.match(server.stdout, /Importerte 75 spørsmål/);
    assert.match(server.stdout, /Dekningsmatrise \(kategori × nivå\)/);
    assert.match(server.stdout, /Testkategori A/);

    const response = await fetch(server.url);
    assert.equal(response.status, 200);
    assert.match(await response.text(), /<title>PubQuiz<\/title>/);
  });

  test("med eksisterende database: ingen ny import", async (t) => {
    const dbPath = join(tempDir(t), "pubquiz.db");
    const first = await startServer({
      PUBQUIZ_DB: dbPath,
      PUBQUIZ_QUESTIONS: FIXTURE,
    });
    await first.stop();
    const second = await startServer({
      PUBQUIZ_DB: dbPath,
      PUBQUIZ_QUESTIONS: FIXTURE,
    });
    t.after(() => second.stop?.());
    assert.match(
      second.stdout,
      /finnes fra før \(75 spørsmål\)\. Ingen ny import\./,
    );
  });

  test("ugyldig bank: avslutter med feilkode, peker på felt og lagrer ingenting", async (t) => {
    const dir = tempDir(t);
    const data = loadFixture();
    data[2].difficulty = "2";
    const dbPath = join(dir, "pubquiz.db");
    const result = await startServer({
      PUBQUIZ_DB: dbPath,
      PUBQUIZ_QUESTIONS: writeJson(dir, "q.json", data),
    });
    assert.equal(result.exitCode, 1);
    assert.match(
      result.stderr,
      /Spørsmål nr\. 3 \(id T003\), felt «difficulty»/,
    );
    const db = new DatabaseSync(dbPath);
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM questions").get().n, 0);
    db.close();
  });
});

test("opptatt port: avslutter med feilkode og forståelig melding, uten TypeError", async (t) => {
  const blocker = createServer();
  await new Promise((resolve) => blocker.listen(0, resolve));
  t.after(() => blocker.close());
  const { port } = blocker.address();
  const dbPath = join(tempDir(t), "pubquiz.db");
  const result = await startServer({
    PORT: String(port),
    PUBQUIZ_DB: dbPath,
    PUBQUIZ_QUESTIONS: FIXTURE,
  });
  assert.equal(result.exitCode, 1);
  assert.match(
    result.stderr,
    new RegExp(
      `Kunne ikke starte webserveren på port ${port} \\(EADDRINUSE\\)`,
    ),
  );
  assert.doesNotMatch(result.stderr, /TypeError/);
});

test("konfigurasjon har standardverdier uten .env (AD-9)", () => {
  const config = loadConfig({});
  assert.equal(config.port, 3000);
  assert.equal(config.dbPath, join(PROJECT_ROOT, "var", "pubquiz.db"));
  assert.equal(
    config.questionsPath,
    join(PROJECT_ROOT, "data", "questions.json"),
  );
});
