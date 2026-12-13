// Issue #10 (K05, K06), etterkontroll av `34d4787`: tiden mellom at adressen endres og at
// hashchange behandles. Testene kjører de faktiske modulene public/app.js og
// public/quiz-client.js i en minimal simulert DOM, med kontrollerte fetch-svar og
// hashchange som leveres for hånd. Ingen port, nettleser eller ny avhengighet.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { startClient } from "./dom.js";

const quizBody = (code) => ({
  code,
  difficulty: 1,
  questions: Array.from({ length: 20 }, (_, i) => ({
    position: i + 1,
    id: `${code}-${i + 1}`,
    category: `Kategori ${code}`,
    question: `Spørsmål ${i + 1} i ${code}`,
  })),
});
const notFound = {
  error: {
    code: "UNKNOWN_CODE",
    message: "Vi fant ingen quiz med denne koden.",
  },
};
const optionsBody = {
  difficulties: [1, 2, 3].map((level) => ({
    level,
    label: `Nivå ${level}`,
    usable: true,
    categories: ["A", "B", "C", "D"].map((name) => ({
      name,
      count: 9,
      selectable: true,
    })),
  })),
};

describe("tiden mellom endret adresse og behandlet hashchange (issue #10)", () => {
  test("sanity: et svar uten navigasjon viser spørsmål 1 og lagrer fremdriften", async (t) => {
    const c = await startClient(t, "#/quiz/ABC234");
    c.requests[0].respond(200, quizBody("ABC234"));
    await c.flush();
    assert.match(c.root.text, /Spørsmål 1 i ABC234/);
    assert.equal(c.storage.get("pubquiz:ABC234"), "1");
    assert.deepEqual(c.replaced, ["#/quiz/ABC234/1"]);
  });

  test("quizsvar etter at adressen er endret, før hashchange: ingen visning, adresse eller fremdrift", async (t) => {
    const c = await startClient(t, "#/quiz/ABC234");
    c.navigateSilently("#/");
    c.requests[0].respond(200, quizBody("ABC234"));
    await c.flush();
    assert.doesNotMatch(c.root.text, /ABC234/);
    assert.equal(c.storage.size, 0);
    assert.deepEqual(c.replaced, []);
    assert.equal(c.location.hash, "#/");

    c.fireHashchange();
    assert.match(c.root.text, /Har du en kode\?/);
    assert.doesNotMatch(c.root.text, /ABC234/);
    assert.equal(c.storage.size, 0);
    assert.equal(c.location.hash, "#/");
  });

  test("feilsvar etter at adressen er endret: ingen melding, fokus eller forside", async (t) => {
    const c = await startClient(t, "#/quiz/ABC234");
    c.navigateSilently("#/lag");
    c.requests[0].respond(404, notFound);
    await c.flush();
    assert.doesNotMatch(c.root.text, /Vi fant ingen quiz/);
    assert.doesNotMatch(c.root.text, /Har du en kode/);
    assert.equal(c.location.hash, "#/lag");

    c.fireHashchange();
    await c.flush();
    assert.doesNotMatch(c.root.text, /Vi fant ingen quiz/);
  });

  test("motsatt svarrekkefølge med behandlet hashchange: bare den nyeste quizen vises", async (t) => {
    const c = await startClient(t, "#/quiz/ABC234");
    c.navigate("#/quiz/XYZ789/1");
    c.requests[1].respond(200, quizBody("XYZ789"));
    await c.flush();
    c.requests[0].respond(200, quizBody("ABC234"));
    await c.flush();
    assert.match(c.root.text, /Spørsmål 1 i XYZ789/);
    assert.doesNotMatch(c.root.text, /ABC234/);
    assert.equal(c.storage.get("pubquiz:XYZ789"), "1");
    assert.equal(c.storage.has("pubquiz:ABC234"), false);
    assert.equal(c.location.hash, "#/quiz/XYZ789/1");
  });

  test("kodefeltet: svar etter at adressen er endret navigerer ikke til quizen", async (t) => {
    const c = await startClient(t, "#/");
    const form = c.root.find((n) => n.tag === "form");
    c.root.find((n) => n.tag === "input").value = "abc234";
    form.listeners.submit({ preventDefault() {} });
    assert.equal(c.requests[0].path, "/api/quizzes/ABC234");
    c.navigateSilently("#/lag");
    c.requests[0].respond(200, quizBody("ABC234"));
    await c.flush();
    assert.equal(c.location.hash, "#/lag");
  });

  test("kodefeltet: feilsvar etter at adressen er endret gir ingen melding eller fokus", async (t) => {
    const c = await startClient(t, "#/");
    const input = c.root.find((n) => n.tag === "input");
    input.value = "ZZZZZ2";
    c.root
      .find((n) => n.tag === "form")
      .listeners.submit({
        preventDefault() {},
      });
    c.navigateSilently("#/lag");
    c.requests[0].respond(404, notFound);
    await c.flush();
    assert.doesNotMatch(c.root.text, /Vi fant ingen quiz/);
    assert.notEqual(input.focused, true);
    assert.equal(input.attrs.has("aria-invalid"), false);
  });

  test("oppsett: options-svar etter at adressen er endret tegner ikke oppsettet", async (t) => {
    const c = await startClient(t, "#/lag");
    c.navigateSilently("#/");
    c.requests[0].respond(200, optionsBody);
    await c.flush();
    assert.doesNotMatch(c.root.text, /Velg fire kategorier/);
    c.fireHashchange();
    assert.match(c.root.text, /Har du en kode\?/);
  });

  test("oppsett: svar på opprettelse etter at adressen er endret navigerer ikke til koden", async (t) => {
    const c = await startClient(t, "#/lag");
    c.requests[0].respond(200, optionsBody);
    await c.flush();
    const mixed = c.root.find(
      (n) => n.tag === "button" && n.textContent === "Godt og blandet",
    );
    mixed.listeners.click();
    assert.equal(c.requests[1].path, "/api/quizzes");
    c.navigateSilently("#/");
    c.requests[1].respond(201, {
      code: "ABC234",
      difficulty: 1,
      categories: ["A", "B", "C", "D"],
    });
    await c.flush();
    assert.equal(c.location.hash, "#/");
  });

  test("oppsett: feilsvar på opprettelse etter at adressen er endret viser ingen melding", async (t) => {
    const c = await startClient(t, "#/lag");
    c.requests[0].respond(200, optionsBody);
    await c.flush();
    const message = c.root.find((n) => n.attrs.get("role") === "alert");
    c.root
      .find((n) => n.tag === "button" && n.textContent === "Godt og blandet")
      .listeners.click();
    c.navigateSilently("#/");
    c.requests[1].respond(503, {
      error: { code: "CODE_UNAVAILABLE", message: "Prøv igjen." },
    });
    await c.flush();
    assert.equal(message.textContent, "");
  });
});
