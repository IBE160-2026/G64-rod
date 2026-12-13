// K08 / FR-9 (issue #3, B-22, #12): de faktisk rendrerte 20 fasitradene sammenlignes eksakt
// med lagrede data per posisjon. Forventet verdi hentes med egen SQL mot SQLite, ikke med
// loadQuiz eller answerRows. Rekkefølge, intern ID (skjult i `data-id`), spørsmål, svar
// og kilde kontrolleres. En mutasjonstest viser at avvik i hvert felt og i rekkefølgen
// får sammenligningen til å feile, både i dataene og i selve visningskoden.
// Portfri: ingen server startes. Visningen kjører i den simulerte DOM-en i tests/dom.js.
import assert from "node:assert/strict";
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, test } from "node:test";
import {
  insertQuestions,
  loadQuestions,
  loadQuiz,
  openDatabase,
  readQuestionBank,
  saveQuiz,
} from "../src/database.js";
import { buildQuiz } from "../src/quiz.js";
import { startClient } from "./dom.js";
import { FIXTURE, sequenceRng, tempDir } from "./helpers.js";

const FOUR = [
  "Testkategori A",
  "Testkategori B",
  "Testkategori C",
  "Testkategori D",
];
const FIELDS = ["id", "question", "answer", "source"];
const APP = new URL("../public/app.js", import.meta.url);
const CLIENT = new URL("../public/quiz-client.js", import.meta.url);
const ICONS = new URL("../public/icons.js", import.meta.url);

function storedQuiz() {
  const db = openDatabase(":memory:");
  insertQuestions(db, readQuestionBank(FIXTURE));
  const picked = buildQuiz(
    loadQuestions(db),
    1,
    FOUR,
    sequenceRng([3, 1, 4, 1, 5]),
  );
  const code = saveQuiz(
    db,
    { difficulty: 1, mixed: false, questionIds: picked.map((q) => q.id) },
    { makeCode: () => "ABC234" },
  );
  return { db, code };
}

// Forventede rader: egen SQL mot SQLite, i lagret posisjon.
function expectedRows(db, code) {
  return db
    .prepare(
      `SELECT qq.position, q.id, q.question, q.answer, q.source_url
       FROM quizzes z
       JOIN quiz_questions qq ON qq.quiz_id = z.id
       JOIN questions q ON q.id = qq.question_id
       WHERE z.code = ?
       ORDER BY qq.position`,
    )
    .all(code)
    .map((r) => ({
      position: r.position,
      id: r.id,
      question: r.question,
      answer: r.answer,
      source: r.source_url,
    }));
}

// Teksten i et element slik en leser ser den, uten skilletegn mellom delene.
function plainText(node) {
  if (typeof node === "string") return node;
  return node.textContent + node.children.map(plainText).join("");
}

// Radene slik de faktisk er rendret: lest ut av DOM-treet, ikke fra datamodellen.
function renderedRows(root) {
  const list = root.find((n) => n.tag === "ol");
  if (!list) return [];
  return list.children.map((li) => {
    const [q, a, s] = li.children;
    const link = s.find((n) => n.tag === "a");
    return {
      position: Number(li.attrs.get("value")),
      id: li.attrs.get("data-id"),
      question: q.textContent,
      answer: a.textContent,
      source: link?.attrs.get("href"),
      sourceText: plainText(s),
    };
  });
}

// Alle avvik som «posisjon:felt». Tom liste betyr eksakt likhet i alle 20 rader.
function differences(rendered, expected) {
  const found = [];
  if (rendered.length !== expected.length) found.push("antall");
  expected.forEach((exp, i) => {
    const got = rendered[i];
    if (!got) return found.push(`${i + 1}:mangler`);
    const checks = {
      position: got.position === i + 1 && got.position === exp.position,
      id: got.id === exp.id,
      question: got.question === exp.question,
      answer: got.answer === `Svar: ${exp.answer}`,
      source: got.source === exp.source,
      sourceText:
        got.sourceText ===
        `Kilde: ${new URL(exp.source).hostname.replace(/^www\./, "")} (åpnes i ny fane)`,
    };
    for (const [field, ok] of Object.entries(checks)) {
      if (!ok) found.push(`${i + 1}:${field}`);
    }
  });
  return found;
}

async function renderFasit(t, body, appUrl) {
  const c = await startClient(t, `#/fasit/${body.code}`, { appUrl });
  c.requests[0].respond(200, body);
  await c.flush();
  return renderedRows(c.root);
}

describe("K08: rendret fasit mot lagrede data (issue #12)", () => {
  const { db, code } = storedQuiz();
  const expected = expectedRows(db, code);
  const served = () => JSON.parse(JSON.stringify(loadQuiz(db, code)));

  test("forutsetning: 20 unike spørsmål og felt som kan skilles fra hverandre", () => {
    assert.equal(expected.length, 20);
    for (const field of FIELDS) {
      assert.equal(new Set(expected.map((r) => r[field])).size, 20, field);
    }
  });

  test("de 20 rendrerte radene er eksakt like de lagrede, per posisjon", async (t) => {
    const rows = await renderFasit(t, served());
    assert.equal(rows.length, 20);
    assert.deepEqual(differences(rows, expected), []);
  });

  test("mutasjon i dataene: hvert felt på hver posisjon (80) gir feil, og bare der", async (t) => {
    let caught = 0;
    for (let i = 0; i < 20; i += 1) {
      for (const field of FIELDS) {
        const body = served();
        const q = body.questions[i];
        if (field === "source") q.source_url += "x";
        else q[field] += " FEIL";
        const found = differences(await renderFasit(t, body), expected);
        assert.ok(found.length > 0, `${i + 1}:${field} ble ikke oppdaget`);
        assert.ok(
          found.every((f) => f.startsWith(`${i + 1}:`)),
          found.join(),
        );
        caught += 1;
      }
    }
    assert.equal(caught, 80);
  });

  test("mutasjon i rekkefølgen: bytte av naboer (19) og omvendt rekkefølge gir feil", async (t) => {
    for (let i = 0; i < 19; i += 1) {
      const body = served();
      [body.questions[i], body.questions[i + 1]] = [
        body.questions[i + 1],
        body.questions[i],
      ];
      const found = differences(await renderFasit(t, body), expected);
      assert.ok(found.length > 0, `bytte ${i + 1}/${i + 2} ble ikke oppdaget`);
    }
    const reversed = served();
    reversed.questions.reverse();
    assert.ok(differences(await renderFasit(t, reversed), expected).length > 0);
  });

  // Mutasjoner i selve visningskoden (public/app.js), kjørt i en midlertidig kopi.
  const CODE_MUTATIONS = [
    [
      "svar + « FEIL» (issue #12)",
      "`Svar: ${row.answer}`",
      "`Svar: ${row.answer} FEIL`",
      "answer",
    ],
    [
      "svar uten «Svar: »-prefiks",
      "`Svar: ${row.answer}`",
      "row.answer",
      "answer",
    ],
    [
      "spørsmål + « FEIL»",
      "text: row.question",
      'text: row.question + " FEIL"',
      "question",
    ],
    ["intern ID endret", '"data-id": row.id', '"data-id": row.id + "x"', "id"],
    [
      "kilde-lenke endret",
      "href: source.href,",
      'href: source.href + "x",',
      "source",
    ],
    [
      "kilde hentet fra feil verdi",
      "sourceLink(row.source)",
      'sourceLink(row.source + "x")',
      "source",
    ],
    [
      "rad 1 og 2 byttet",
      "answerRows(quiz).map((row) => {",
      "answerRows(quiz).map((r0, i, all) => { const row = all[i === 0 ? 1 : i === 1 ? 0 : i];",
      "question",
    ],
    [
      "omvendt rekkefølge",
      "answerRows(quiz).map((row) => {",
      "answerRows(quiz).reverse().map((row) => {",
      "question",
    ],
    [
      "siste rad utelatt",
      "answerRows(quiz).map((row) => {",
      "answerRows(quiz).slice(0, 19).map((row) => {",
      "antall",
    ],
  ];
  for (const [name, from, to, field] of CODE_MUTATIONS) {
    test(`mutasjon i visningskoden: ${name}`, async (t) => {
      const source = readFileSync(APP, "utf8");
      assert.equal(
        source.split(from).length - 1,
        1,
        "mutasjonen må treffe nøyaktig ett sted",
      );
      const dir = tempDir(t);
      copyFileSync(CLIENT, join(dir, "quiz-client.js"));
      copyFileSync(ICONS, join(dir, "icons.js"));
      writeFileSync(
        join(dir, "app.js"),
        source.replace(from, () => to),
      );
      const rows = await renderFasit(
        t,
        served(),
        pathToFileURL(join(dir, "app.js")).href,
      );
      const found = differences(rows, expected);
      assert.ok(found.length > 0, `${name} ble ikke oppdaget`);
      assert.ok(
        found.some((f) => f.endsWith(`:${field}`) || f === field),
        `${name}: ventet avvik i ${field}, fikk ${found.slice(0, 3)}`,
      );
    });
  }

  test("kontroll: umutert kopi av visningskoden gir ingen avvik", async (t) => {
    const dir = tempDir(t);
    copyFileSync(CLIENT, join(dir, "quiz-client.js"));
    copyFileSync(ICONS, join(dir, "icons.js"));
    copyFileSync(APP, join(dir, "app.js"));
    const rows = await renderFasit(
      t,
      served(),
      pathToFileURL(join(dir, "app.js")).href,
    );
    assert.deepEqual(differences(rows, expected), []);
  });
});
