// Godkjent femvisningsdesign (13.12): struktur, tilgjengelighet og lenker i de fem
// visningene, kjørt mot de faktiske modulene i den simulerte DOM-en (tests/dom.js).
// Dekker også regresjonskontrollene som ble fjernet da fasittesten ble skrevet om i
// issue #12: kildelenkenes target/rel og tilbake-/forsidelenkene.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { startClient } from "./dom.js";

const quizBody = (code = "ABC234") => ({
  code,
  difficulty: 2,
  questions: Array.from({ length: 20 }, (_, i) => ({
    position: i + 1,
    id: `${code}-${i + 1}`,
    category: ["Geografi", "Musikk", "Sport", "Ukjent emne"][Math.floor(i / 5)],
    question: `Spørsmål ${i + 1}?`,
    answer: `Svar ${i + 1}`,
    source_url: `https://www.eksempel.no/kilde/${i + 1}`,
  })),
});
const NAMES = [
  "Geografi",
  "Historie",
  "Musikk",
  "Sport",
  "Litteratur",
  "Filmregissører",
];
const optionsBody = {
  difficulties: [1, 2, 3].map((level) => ({
    level,
    label: ["Lett", "Middels", "Vanskelig"][level - 1],
    usable: true,
    categories: NAMES.map((name) => ({ name, count: 9, selectable: true })),
  })),
};

const all = (c, predicate) => [...c.root.walk()].filter(predicate);
const links = (c) => all(c, (n) => n.tag === "a" || n.tag === "button");
const byText = (c, text) => links(c).find((n) => n.textContent === text);
const cls = (n) => (n.attrs?.get("class") ?? "").split(/\s+/);
const icons = (node) => [...node.walk()].filter((n) => n.tag === "svg");

function assertDecorativeIcon(svg) {
  assert.equal(svg.attrs.get("aria-hidden"), "true");
  assert.equal(svg.attrs.get("focusable"), "false");
  assert.equal(svg.attrs.get("viewBox"), "0 0 24 24");
  assert.ok(svg.children.length > 0);
}

async function open(t, hash, body = quizBody()) {
  const c = await startClient(t, hash);
  c.requests[0].respond(200, body);
  await c.flush();
  return c;
}

describe("visning 1: forside", () => {
  test("overskrift, lag quiz, «eller», kodefelt og «Bli med på quiz»", async (t) => {
    const c = await startClient(t, "#/");
    assert.equal(c.root.attrs.get("data-view"), "home");
    assert.equal(
      c.root.find((n) => n.tag === "h1").textContent,
      "En god kveld. En god quiz.",
    );
    const create = byText(c, "Lag en quiz");
    assert.equal(create.attrs.get("href"), "#/lag");
    assert.ok(cls(create).includes("primary"));
    assert.match(c.root.text, /eller/);
    const label = c.root.find((n) => n.tag === "label");
    const input = c.root.find((n) => n.tag === "input");
    assert.equal(label.textContent, "Har du en kode?");
    assert.equal(label.attrs.get("for"), input.attrs.get("id"));
    assert.equal(byText(c, "Bli med på quiz").attrs.get("type"), "submit");
  });

  test("fotoplassen er dekor og skjult for skjermleser, og det finnes ingen img", async (t) => {
    const c = await startClient(t, "#/");
    const hero = c.root.find((n) => cls(n).includes("hero"));
    assert.equal(hero.attrs.get("aria-hidden"), "true");
    assert.equal(all(c, (n) => n.tag === "img").length, 0);
  });

  test("overskriften får fokus, og feil kode gir feilmelding med fokus i feltet", async (t) => {
    const c = await startClient(t, "#/");
    assert.equal(c.root.find((n) => n.tag === "h1").focused, true);
    const input = c.root.find((n) => n.tag === "input");
    input.value = "xx";
    c.root
      .find((n) => n.tag === "form")
      .listeners.submit({ preventDefault() {} });
    assert.equal(input.attrs.get("aria-invalid"), "true");
    assert.equal(input.focused, true);
    const alert = c.root.find((n) => n.attrs.get("role") === "alert");
    assert.equal(alert.textContent, "Koden har seks tegn, bokstaver og tall.");
  });
});

describe("visning 2: oppsett", () => {
  async function setup(t) {
    return open(t, "#/lag", optionsBody);
  }
  const boxes = (c) =>
    all(c, (n) => n.tag === "input" && n.attrs.get("type") === "checkbox");

  test("tilbakelenke, tre nivåvalg og seks kategorikort med ikoner", async (t) => {
    const c = await setup(t);
    assert.equal(c.root.attrs.get("data-view"), "setup");
    assert.equal(byText(c, "‹ Tilbake").attrs.get("href"), "#/");
    const radios = all(c, (n) => n.attrs?.get("type") === "radio");
    assert.equal(radios.length, 3);
    assert.equal(all(c, (n) => n.tag === "legend")[0].textContent, "Nivå");
    const cards = all(c, (n) => cls(n).includes("category"));
    assert.equal(cards.length, 6);
    for (const card of cards) {
      const svgs = icons(card);
      assert.equal(svgs.length, 1);
      assertDecorativeIcon(svgs[0]);
      assert.ok(
        card.find((n) => n.tag === "input"),
        "valgfelt i kortet",
      );
    }
  });

  test("teller, valgt markering, sperre ved fire og «Lag quiz»", async (t) => {
    const c = await setup(t);
    assert.match(c.root.text, /Velg fire kategorier 0\/4/);
    const create = byText(c, "Lag quiz");
    assert.ok(byText(c, "Godt og blandet"));
    assert.equal(create.attrs.get("aria-disabled"), "true");
    create.listeners.click();
    assert.match(c.root.text, /Velg fire kategorier først\./);

    for (let i = 0; i < 4; i++) {
      boxes(c)[i].listeners.change({ target: { checked: true } });
    }
    assert.match(c.root.text, /Velg fire kategorier 4\/4/);
    assert.equal(byText(c, "Lag quiz").attrs.get("aria-disabled"), "false");
    const cards = all(c, (n) => cls(n).includes("category"));
    assert.equal(cards.filter((n) => cls(n).includes("selected")).length, 4);
    assert.equal(
      boxes(c).filter((b) => b.attrs.has("disabled")).length,
      2,
      "de to siste er sperret",
    );
    assert.equal(boxes(c).filter((b) => b.attrs.has("checked")).length, 4);
  });
});

describe("visning 3: tilgangskode", () => {
  test("«Quizen er klar!», kode, kopiknapp, Start quiz og forsidelenke", async (t) => {
    const c = await startClient(t, "#/kode/ABC234");
    assert.equal(c.root.attrs.get("data-view"), "code");
    assert.equal(
      c.root.find((n) => n.tag === "h1").textContent,
      "Quizen er klar!",
    );
    assert.equal(
      c.root.find((n) => n.attrs.get("id") === "code").textContent,
      "ABC234",
    );
    assert.ok(byText(c, "Kopier koden"));
    assert.equal(byText(c, "Start quiz").attrs.get("href"), "#/quiz/ABC234");
    assert.equal(byText(c, "Til forsiden").attrs.get("href"), "#/");
    const [check] = icons(c.root);
    assertDecorativeIcon(check);
  });
});

describe("visning 4: spiller", () => {
  test("kategoriikon og kategori i spørsmålskortet, fremdriftslinje og forsidelenke", async (t) => {
    const c = await open(t, "#/quiz/ABC234/7");
    assert.equal(c.root.attrs.get("data-view"), "player");
    const card = c.root.find((n) => cls(n).includes("question-card"));
    const [svg] = icons(card);
    assertDecorativeIcon(svg);
    assert.match(card.text, /Musikk/);
    assert.match(card.text, /Spørsmål 7\?/);
    const bar = c.root.find((n) => cls(n).includes("bar"));
    assert.equal(bar.attrs.get("aria-hidden"), "true");
    assert.equal(
      bar.find((n) => cls(n).includes("fill")).attrs.get("style"),
      "width: 35%",
    );
    assert.equal(byText(c, "Til forsiden").attrs.get("href"), "#/");
  });

  test("ukjent kategori får reserveikon, og navnet står som tekst", async (t) => {
    const c = await open(t, "#/quiz/ABC234/16");
    const card = c.root.find((n) => cls(n).includes("question-card"));
    assertDecorativeIcon(icons(card)[0]);
    assert.match(card.text, /Ukjent emne/);
  });
});

describe("visning 5: fasit (regresjon fra issue #12)", () => {
  test("20 nummererte kort, og hver kildelenke åpner trygt i ny fane", async (t) => {
    const c = await open(t, "#/fasit/ABC234");
    assert.equal(c.root.attrs.get("data-view"), "answers");
    const rows = c.root.find((n) => n.tag === "ol").children;
    assert.equal(rows.length, 20);
    rows.forEach((row, i) => {
      assert.equal(Number(row.attrs.get("value")), i + 1);
      assert.ok(cls(row).includes("answer-row"));
      const link = row.find((n) => n.tag === "a");
      assert.equal(
        link.attrs.get("href"),
        `https://www.eksempel.no/kilde/${i + 1}`,
      );
      assert.equal(link.attrs.get("target"), "_blank");
      const rel = link.attrs.get("rel").split(/\s+/);
      assert.ok(rel.includes("noopener"));
      assert.ok(rel.includes("noreferrer"));
      assert.match(link.text.trim(), /^eksempel\.no\b/);
      assert.match(link.text, /åpnes i ny fane/);
    });
  });

  test("tilbake- og forsidelenker er bevart", async (t) => {
    const c = await open(t, "#/fasit/ABC234");
    assert.equal(
      byText(c, "Tilbake til spørsmål").attrs.get("href"),
      "#/quiz/ABC234/20",
    );
    assert.equal(byText(c, "Til forsiden").attrs.get("href"), "#/");
    assert.match(c.root.text, /Fasit · ABC234/);
  });

  test("en kilde som ikke er http(s) blir aldri en lenke", async (t) => {
    const body = quizBody();
    body.questions[0].source_url = "javascript:alert(1)";
    const c = await open(t, "#/fasit/ABC234", body);
    const first = c.root.find((n) => n.tag === "ol").children[0];
    assert.equal(
      first.find((n) => n.tag === "a"),
      undefined,
    );
    assert.match(first.text, /javascript:alert\(1\)/);
  });
});
