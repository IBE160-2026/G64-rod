// Issue #13 (K07): kategorinavn er fri tekst, så også navn som «__proto__», «constructor» og
// «toString» er gyldige og skal gi reserveikonet i stedet for å stoppe gjengivelsen.
// Testet direkte på icon() og gjennom oppsett- og spillervisningen (simulert DOM).
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { Node, startClient } from "./dom.js";

// Navn som finnes som arvede egenskaper på vanlige objekter, og vanlige ukjente navn.
const INHERITED = [
  "__proto__",
  "constructor",
  "toString",
  "hasOwnProperty",
  "valueOf",
  "isPrototypeOf",
  "toLocaleString",
  "__defineGetter__",
];
const ORDINARY = [
  "Ukjent emne",
  "Mat og drikke",
  "",
  "geografi",
  "fallback",
  "check",
];
const UNDEFINED_NAMES = [...INHERITED, ...ORDINARY];
const DEFINED = [
  "Geografi",
  "Historie",
  "Musikk",
  "Sport",
  "Litteratur",
  "Filmregissører",
];

const paths = (svg) => svg.children.filter((n) => n.tag === "path");
const signature = (svg) =>
  JSON.stringify(
    svg.children.map((n) => [n.tag, [...n.attrs.entries()].sort()]),
  );

async function loadIcons(t) {
  const saved = Object.getOwnPropertyDescriptor(globalThis, "document");
  globalThis.document = { createElementNS: (_ns, tag) => new Node(tag) };
  t.after(() => {
    if (saved) Object.defineProperty(globalThis, "document", saved);
    else delete globalThis.document;
  });
  return import("../public/icons.js");
}

// Reserveikonet er spørsmålstegnet: sirkel og stien «M12 17v.01».
const isFallback = (svg) =>
  paths(svg).some((p) => p.attrs.get("d") === "M12 17v.01") &&
  svg.children.some((n) => n.tag === "circle");

describe("icon(): kategorinavn uten definert ikon (issue #13)", () => {
  test("alle navn uten ikon gir reserveikonet, uten feil", async (t) => {
    const { icon } = await loadIcons(t);
    const reference = signature(icon("Ukjent emne"));
    for (const name of UNDEFINED_NAMES) {
      const svg = icon(name);
      assert.ok(isFallback(svg), `«${name}» ga ikke reserveikonet`);
      assert.equal(signature(svg), reference, name);
    }
  });

  test("definerte kategorier har sitt eget ikon, ikke reserveikonet", async (t) => {
    const { icon } = await loadIcons(t);
    const seen = new Set();
    for (const name of DEFINED) {
      const svg = icon(name);
      assert.ok(!isFallback(svg), name);
      seen.add(signature(svg));
    }
    assert.equal(seen.size, DEFINED.length, "hvert ikon er forskjellig");
  });

  test("ikonet er alltid dekor: aria-hidden, ikke fokuserbart, 24 × 24", async (t) => {
    const { icon } = await loadIcons(t);
    for (const name of [...DEFINED, ...UNDEFINED_NAMES]) {
      const svg = icon(name);
      assert.equal(svg.attrs.get("aria-hidden"), "true", name);
      assert.equal(svg.attrs.get("focusable"), "false", name);
      assert.equal(svg.attrs.get("viewBox"), "0 0 24 24", name);
    }
  });

  test("hakeikonet er adskilt fra kategoriene: «check» som kategorinavn gir ikke haken", async (t) => {
    const { icon, checkIcon } = await loadIcons(t);
    assert.ok(!isFallback(checkIcon()));
    assert.notEqual(signature(icon("check")), signature(checkIcon()));
  });
});

const optionsFor = (names) => ({
  difficulties: [1, 2, 3].map((level) => ({
    level,
    label: ["Lett", "Middels", "Vanskelig"][level - 1],
    usable: true,
    categories: names.map((name) => ({ name, count: 9, selectable: true })),
  })),
});
const quizFor = (names) => ({
  code: "ABC234",
  difficulty: 1,
  questions: Array.from({ length: 20 }, (_, i) => ({
    position: i + 1,
    id: `q${i + 1}`,
    category: names[i % names.length],
    question: `Spørsmål ${i + 1}?`,
    answer: `Svar ${i + 1}`,
    source_url: "https://www.eksempel.no/",
  })),
});
const svgs = (node) => [...node.walk()].filter((n) => n.tag === "svg");

describe("visninger med kategorinavn uten ikon (issue #13)", () => {
  test("oppsett: seks kort med arvede og ukjente navn gjengis, alle med reserveikon", async (t) => {
    const names = [
      "__proto__",
      "constructor",
      "toString",
      "Ukjent emne",
      "valueOf",
      "Sport",
    ];
    const c = await startClient(t, "#/lag");
    c.requests[0].respond(200, optionsFor(names));
    await c.flush();
    const cards = [...c.root.walk()].filter((n) =>
      (n.attrs?.get("class") ?? "").split(" ").includes("category"),
    );
    assert.equal(cards.length, 6, "oppsettet ble ikke tegnet");
    for (const [i, card] of cards.entries()) {
      const [svg, ...more] = svgs(card);
      assert.equal(more.length, 0);
      assert.equal(isFallback(svg), names[i] !== "Sport", names[i]);
    }
    assert.match(c.root.text, /__proto__/);
    assert.match(c.root.text, /constructor/);
  });

  test("oppsett: valg og teller virker for slike navn (ny tegning av kortene)", async (t) => {
    const names = ["__proto__", "constructor", "toString", "Ukjent emne"];
    const c = await startClient(t, "#/lag");
    c.requests[0].respond(200, optionsFor(names));
    await c.flush();
    const boxes = () =>
      [...c.root.walk()].filter((n) => n.attrs?.get("type") === "checkbox");
    for (let i = 0; i < 4; i++) {
      boxes()[i].listeners.change({ target: { checked: true } });
    }
    assert.match(c.root.text, /Velg fire kategorier 4\/4/);
    assert.equal(boxes().filter((b) => b.attrs.has("checked")).length, 4);
  });

  test("spiller: spørsmål i kategorier som __proto__, constructor og toString vises med reserveikon", async (t) => {
    const names = ["__proto__", "constructor", "toString", "Ukjent emne"];
    for (const [i, name] of names.entries()) {
      const c = await startClient(t, `#/quiz/ABC234/${i + 1}`);
      c.requests[0].respond(200, quizFor(names));
      await c.flush();
      const card = c.root.find((n) =>
        (n.attrs?.get("class") ?? "").includes("question-card"),
      );
      assert.ok(card, `spørsmålskortet ble ikke tegnet for «${name}»`);
      assert.ok(card.text.includes(name));
      assert.match(card.text, new RegExp(`Spørsmål ${i + 1}\\?`));
      assert.ok(isFallback(svgs(card)[0]), name);
    }
  });
});
