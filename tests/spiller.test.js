// S4 (K07, K08): quizspiller, fasit og «Start quiz». Ren klientlogikk testes direkte.
// Visningene kjører de faktiske modulene public/app.js og public/quiz-client.js i den
// simulerte DOM-en i tests/dom.js. Fasiten sammenlignes med de lagrede dataene i en
// ekte database via det ekte API-et.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  insertQuestions,
  loadQuiz,
  openDatabase,
  readQuestionBank,
} from "../src/database.js";
import { createApp } from "../src/server.js";
import {
  answerRows,
  keyTarget,
  quizCategories,
  quizSummary,
  sourceLink,
} from "../public/quiz-client.js";
import { startClient } from "./dom.js";
import { FIXTURE, sequenceRng } from "./helpers.js";

const FOUR = [
  "Testkategori A",
  "Testkategori B",
  "Testkategori C",
  "Testkategori D",
];

const quizBody = (code = "ABC234") => ({
  code,
  difficulty: 2,
  questions: Array.from({ length: 20 }, (_, i) => ({
    position: i + 1,
    id: `${code}-${i + 1}`,
    category: `Kategori ${Math.floor(i / 5) + 1}`,
    question: `Spørsmål ${i + 1}?`,
    answer: `Svar ${i + 1}`,
    source_url: `https://www.eksempel.no/kilde/${i + 1}`,
  })),
});
const optionsBody = {
  difficulties: [1, 2, 3].map((level) => ({
    level,
    label: ["Lett", "Middels", "Vanskelig"][level - 1],
    usable: true,
    categories: [],
  })),
};

const buttons = (c) =>
  c.root.find
    ? [...c.root.walk()].filter((n) => n.tag === "button" || n.tag === "a")
    : [];
const byText = (c, text) => buttons(c).find((n) => n.textContent === text);

async function openPlayer(t, hash = "#/quiz/ABC234/1") {
  const c = await startClient(t, hash);
  c.requests[0].respond(200, quizBody());
  await c.flush();
  return c;
}

describe("ren klientlogikk (K07, K08)", () => {
  test("quizCategories og quizSummary gir nivå og kategorier i rekkefølge", () => {
    const quiz = quizBody();
    assert.deepEqual(quizCategories(quiz), [
      "Kategori 1",
      "Kategori 2",
      "Kategori 3",
      "Kategori 4",
    ]);
    assert.equal(
      quizSummary(quiz, optionsBody.difficulties),
      "Middels · Kategori 1, Kategori 2, Kategori 3, Kategori 4",
    );
    assert.equal(
      quizSummary(quiz),
      "Kategori 1, Kategori 2, Kategori 3, Kategori 4",
    );
  });

  test("sourceLink: domene som tekst, bare http og https blir lenke", () => {
    assert.deepEqual(sourceLink("https://www.snl.no/Canberra"), {
      href: "https://www.snl.no/Canberra",
      label: "snl.no",
    });
    assert.equal(sourceLink("http://example.org/a").label, "example.org");
    for (const bad of ["javascript:alert(1)", "ikke en url", "ftp://x.no/a"]) {
      const link = sourceLink(bad);
      assert.equal(link.href, null, bad);
      assert.equal(link.label, bad);
    }
  });

  test("keyTarget: piler flytter, men ikke i felt, med modifikator eller utenfor grensene", () => {
    const key = (k, extra = {}) => ({
      key: k,
      target: { tagName: "BODY" },
      ...extra,
    });
    assert.equal(keyTarget(key("ArrowRight"), 5, 20), 6);
    assert.equal(keyTarget(key("ArrowLeft"), 5, 20), 4);
    assert.equal(keyTarget(key("ArrowLeft"), 1, 20), null);
    assert.equal(keyTarget(key("ArrowRight"), 20, 20), null);
    assert.equal(keyTarget(key("Enter"), 5, 20), null);
    assert.equal(keyTarget(key("ArrowRight", { altKey: true }), 5, 20), null);
    assert.equal(
      keyTarget(key("ArrowRight", { defaultPrevented: true }), 5, 20),
      null,
    );
    for (const tagName of ["INPUT", "TEXTAREA", "SELECT"]) {
      assert.equal(
        keyTarget({ key: "ArrowRight", target: { tagName } }, 5, 20),
        null,
      );
    }
  });
});

describe("visning 4: quizspiller (K07)", () => {
  test("viser ett spørsmål, kategori og «Spørsmål x av 20»", async (t) => {
    const c = await openPlayer(t, "#/quiz/ABC234/7");
    assert.match(c.root.text, /Spørsmål 7 av 20/);
    assert.match(c.root.text, /Kategori 2/);
    assert.match(c.root.text, /Spørsmål 7\?/);
    assert.doesNotMatch(c.root.text, /Spørsmål 8\?|Spørsmål 6\?/);
    assert.doesNotMatch(c.root.text, /Svar 7/);
  });

  test("spørsmål 1: «Forrige» er deaktivert, «Neste» finnes", async (t) => {
    const c = await openPlayer(t);
    const prev = byText(c, "Forrige");
    assert.equal(prev.attrs.get("aria-disabled"), "true");
    assert.equal(prev.listeners.click, undefined);
    assert.ok(byText(c, "Neste"));
    assert.equal(byText(c, "Se fasit"), undefined);
  });

  test("spørsmål 20: «Se fasit» i stedet for «Neste», «Forrige» virker", async (t) => {
    const c = await openPlayer(t, "#/quiz/ABC234/20");
    assert.equal(byText(c, "Neste"), undefined);
    assert.equal(byText(c, "Forrige").attrs.get("aria-disabled"), undefined);
    byText(c, "Se fasit").listeners.click();
    assert.equal(c.location.hash, "#/fasit/ABC234");
  });

  test("Neste og Forrige flytter og lagrer fremdriften", async (t) => {
    const c = await openPlayer(t);
    byText(c, "Neste").listeners.click();
    c.fireHashchange();
    await c.flush();
    assert.match(c.root.text, /Spørsmål 2 av 20/);
    assert.equal(c.storage.get("pubquiz:ABC234"), "2");
    byText(c, "Forrige").listeners.click();
    c.fireHashchange();
    await c.flush();
    assert.match(c.root.text, /Spørsmål 1 av 20/);
  });

  test("fokus flyttes til spørsmålsteksten når spørsmålet byttes", async (t) => {
    const c = await openPlayer(t);
    const question = c.root.find((n) => n.attrs.get("class") === "question");
    assert.equal(question.focused, true);
    assert.equal(question.attrs.get("tabindex"), "-1");
  });

  test("piltaster flytter, men ikke på første/siste spørsmål eller i felt", async (t) => {
    const c = await openPlayer(t, "#/quiz/ABC234/5");
    assert.equal(c.key("ArrowRight").prevented, true);
    await c.flush();
    assert.match(c.root.text, /Spørsmål 6 av 20/);
    c.key("ArrowLeft");
    await c.flush();
    c.key("ArrowLeft");
    await c.flush();
    assert.match(c.root.text, /Spørsmål 4 av 20/);
    assert.equal(c.key("ArrowRight", { tagName: "INPUT" }).prevented, false);
    assert.match(c.root.text, /Spørsmål 4 av 20/);
  });

  test("piltaster er av utenfor spilleren (forside og fasit)", async (t) => {
    const c = await startClient(t, "#/");
    assert.equal(c.key("ArrowRight").prevented, false);
    assert.equal(c.location.hash, "#/");
  });

  test("fremdriften er individuell: to faner har hver sin lagring", async (t) => {
    const a = await openPlayer(t, "#/quiz/ABC234/5");
    const b = await openPlayer(t);
    assert.equal(a.storage.get("pubquiz:ABC234"), "5");
    assert.equal(b.storage.get("pubquiz:ABC234"), "1");
    assert.match(b.root.text, /Spørsmål 1 av 20/);
  });

  test("utdatert quizsvar i spilleren endrer ikke visning (issue #10 bevart)", async (t) => {
    const c = await startClient(t, "#/quiz/ABC234/3");
    c.navigateSilently("#/");
    c.requests[0].respond(200, quizBody());
    await c.flush();
    assert.equal(c.storage.size, 0);
    assert.equal(c.key("ArrowRight").prevented, false);
    c.fireHashchange();
    assert.match(c.root.text, /Har du en kode\?/);
  });
});

describe("visning 5: fasit (K08)", () => {
  test("20 rader i lagret rekkefølge med spørsmål, svar og kilde", async (t) => {
    const c = await startClient(t, "#/fasit/ABC234");
    c.requests[0].respond(200, quizBody());
    await c.flush();
    const rows = c.root.find((n) => n.tag === "ol").children;
    assert.equal(rows.length, 20);
    rows.forEach((row, i) => {
      assert.match(row.text, new RegExp(`Spørsmål ${i + 1}\\?`));
      assert.match(row.text, new RegExp(`Svar: Svar ${i + 1}\\b`));
      const link = row.find((n) => n.tag === "a");
      assert.equal(
        link.attrs.get("href"),
        `https://www.eksempel.no/kilde/${i + 1}`,
      );
      assert.equal(link.attrs.get("target"), "_blank");
      assert.match(link.attrs.get("rel"), /noopener/);
      assert.match(link.text.trim(), /^eksempel\.no/);
    });
    assert.match(c.root.text, /Fasit · ABC234/);
    assert.equal(
      byText(c, "Tilbake til spørsmål").attrs.get("href"),
      "#/quiz/ABC234/20",
    );
    assert.equal(byText(c, "Til forsiden").attrs.get("href"), "#/");
  });

  test("ukjent kode gir feilmeldingen på forsiden", async (t) => {
    const c = await startClient(t, "#/fasit/ABC234");
    c.requests[0].respond(404, {
      error: { message: "Vi fant ingen quiz med denne koden." },
    });
    await c.flush();
    assert.match(c.root.text, /Vi fant ingen quiz med denne koden\./);
  });

  test("utdatert fasitsvar endrer ikke visningen", async (t) => {
    const d = await startClient(t, "#/fasit/ABC234");
    d.navigateSilently("#/");
    d.requests[0].respond(200, quizBody());
    await d.flush();
    assert.doesNotMatch(d.root.text, /Svar 1/);
  });

  test("sammenligning med lagrede data, posisjon for posisjon (issue #3, B-22)", async (t) => {
    const db = openDatabase(":memory:");
    insertQuestions(db, readQuestionBank(FIXTURE));
    const app = createApp({ db, rng: sequenceRng([3, 1, 4, 1, 5]) });
    const server = await new Promise((resolve) => {
      const s = app.listen(0, "127.0.0.1", () => resolve(s));
    });
    t.after(() => {
      server.closeAllConnections();
      return new Promise((r) => server.close(r));
    });
    const base = `http://127.0.0.1:${server.address().port}`;
    const { code } = await (
      await fetch(`${base}/api/quizzes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ difficulty: 1, categories: FOUR }),
      })
    ).json();
    const served = await (await fetch(`${base}/api/quizzes/${code}`)).json();
    const stored = loadQuiz(db, code).questions;
    const rows = answerRows(served);

    assert.equal(rows.length, 20);
    const compare = (rows) =>
      rows.flatMap((row, i) =>
        ["id", "question", "answer", "source"]
          .filter(
            (field) =>
              row[field] !==
              stored[i][field === "source" ? "source_url" : field],
          )
          .map((field) => `${i + 1}:${field}`),
      );
    assert.deepEqual(compare(rows), []);
    assert.deepEqual(
      rows.map((r) => r.number),
      Array.from({ length: 20 }, (_, i) => i + 1),
    );

    // Kontroll av testen selv: ett avvik i ett felt gir feil.
    for (const field of ["id", "question", "answer", "source"]) {
      const changed = rows.map((r) => ({ ...r }));
      changed[11][field] += "x";
      assert.deepEqual(compare(changed), [`12:${field}`]);
    }
    const swapped = [...rows];
    [swapped[0], swapped[1]] = [swapped[1], swapped[0]];
    assert.ok(compare(swapped).length > 0);
  });
});

describe("visning 3: «Start quiz» og oppsummering etter ny innlasting (S2-08)", () => {
  test("viser kode, nivå, kategorier og «Start quiz» etter ny innlasting", async (t) => {
    const c = await startClient(t, "#/kode/ABC234");
    assert.match(c.root.text, /ABC234/);
    assert.equal(byText(c, "Start quiz").attrs.get("href"), "#/quiz/ABC234");
    for (const r of [...c.requests]) {
      r.respond(
        200,
        r.path.startsWith("/api/options") ? optionsBody : quizBody(),
      );
    }
    await c.flush();
    assert.match(
      c.root.text,
      /Middels · Kategori 1, Kategori 2, Kategori 3, Kategori 4/,
    );
  });

  test("oppslag som feiler: koden og «Start quiz» vises uten oppsummering", async (t) => {
    const c = await startClient(t, "#/kode/ABC234");
    for (const r of [...c.requests])
      r.respond(404, { error: { message: "x" } });
    await c.flush();
    assert.ok(byText(c, "Start quiz"));
    assert.doesNotMatch(c.root.text, /Middels/);
  });

  test("utdatert oppsummering endrer ikke en annen visning", async (t) => {
    const c = await startClient(t, "#/kode/ABC234");
    c.navigate("#/");
    for (const r of [...c.requests]) {
      r.respond(
        200,
        r.path.startsWith("/api/options") ? optionsBody : quizBody(),
      );
    }
    await c.flush();
    assert.doesNotMatch(c.root.text, /Middels/);
  });
});
