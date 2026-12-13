// Felles hjelpere for testene. Testdata ligger i tests/fixtures/ (AD-10).
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export const FIXTURE = new URL(
  "./fixtures/questions-valid.json",
  import.meta.url,
).pathname;

export function loadFixture() {
  return JSON.parse(readFileSync(FIXTURE, "utf8"));
}

// Lager en midlertidig mappe og rydder den opp når testen er ferdig.
export function tempDir(t) {
  const dir = mkdtempSync(join(tmpdir(), "pubquiz-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

export function writeJson(dir, name, data) {
  const path = join(dir, name);
  writeFileSync(path, typeof data === "string" ? data : JSON.stringify(data));
  return path;
}

// n spørsmål i én kategori på ett nivå, til tester av terskler.
export function makeQuestions(category, difficulty, n, prefix = category) {
  return Array.from({ length: n }, (_, i) => ({
    id: `${prefix}-${difficulty}-${i + 1}`,
    category,
    difficulty,
    question: `Spørsmål ${prefix} ${difficulty} ${i + 1}?`,
    answer: "Svar",
    source_url: "https://example.org/kilde",
  }));
}

// Deterministisk generator (AD-4): rng(max) gir neste tall i sekvensen modulo max.
// Sekvensen gjentas når den er brukt opp. calls() gir antall kall.
export function sequenceRng(sequence) {
  let k = 0;
  const rng = (max) => sequence[k++ % sequence.length] % max;
  rng.calls = () => k;
  return rng;
}

export function countRows(db, table) {
  return db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n;
}
