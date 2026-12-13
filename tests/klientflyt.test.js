// Issue #10 (K05, K06), etterkontroll av `34d4787`: tiden mellom at adressen endres og at
// hashchange behandles. Testene kjører de faktiske modulene public/app.js og
// public/quiz-client.js i en minimal simulert DOM, med kontrollerte fetch-svar og
// hashchange som leveres for hånd. Ingen port, nettleser eller ny avhengighet.
import assert from "node:assert/strict";
import { describe, test } from "node:test";

class Node {
  constructor(tag) {
    this.tag = tag;
    this.attrs = new Map();
    this.children = [];
    this.listeners = {};
    this.textContent = "";
    this.value = "";
  }
  setAttribute(key, value) {
    this.attrs.set(key, value);
  }
  removeAttribute(key) {
    this.attrs.delete(key);
  }
  addEventListener(type, fn) {
    this.listeners[type] = fn;
  }
  append(...nodes) {
    this.children.push(...nodes);
  }
  replaceChildren(...nodes) {
    this.children = nodes;
  }
  focus() {
    this.focused = true;
  }
  select() {
    this.selected = true;
  }
  *walk() {
    yield this;
    for (const child of this.children) yield* child.walk();
  }
  querySelector(tag) {
    return [...this.walk()].find((n) => n !== this && n.tag === tag) ?? null;
  }
  find(predicate) {
    return [...this.walk()].find(predicate);
  }
  get text() {
    return [...this.walk()].map((n) => n.textContent).join(" ");
  }
}

// Gir en frisk app: globaler, et første fetch-oppslag som holdes tilbake, og hjelpere.
async function startClient(t, initialHash) {
  const saved = {};
  const names = [
    "document",
    "location",
    "history",
    "sessionStorage",
    "window",
    "fetch",
    "CSS",
  ];
  for (const name of names) {
    saved[name] = Object.getOwnPropertyDescriptor(globalThis, name);
  }
  t.after(() => {
    for (const name of names) {
      if (saved[name]) Object.defineProperty(globalThis, name, saved[name]);
      else delete globalThis[name];
    }
  });
  const set = (name, value) =>
    Object.defineProperty(globalThis, name, {
      value,
      configurable: true,
      writable: true,
    });

  const root = new Node("main");
  const doc = { title: "", getElementById: () => root };
  const listeners = [];
  const storage = new Map();
  const replaced = [];
  const location = { hash: initialHash };
  const requests = [];
  set("document", {
    ...doc,
    createElement: (tag) => new Node(tag),
    createRange: () => ({ selectNodeContents() {} }),
  });
  Object.defineProperty(globalThis.document, "title", {
    get: () => doc.title,
    set: (v) => (doc.title = v),
  });
  set("location", location);
  set("history", {
    replaceState: (_s, _t, url) => {
      replaced.push(url);
      location.hash = url; // Som i nettleseren: endrer adressen uten hashchange.
    },
  });
  set("sessionStorage", {
    getItem: (k) => (storage.has(k) ? storage.get(k) : null),
    setItem: (k, v) => void storage.set(k, String(v)),
  });
  set("window", {
    addEventListener: (type, fn) => type === "hashchange" && listeners.push(fn),
  });
  set("CSS", { escape: (v) => v });
  set(
    "fetch",
    (path, options) =>
      new Promise((resolve) => {
        requests.push({
          path,
          options,
          respond: (status, body) =>
            resolve({ ok: status < 400, json: async () => body }),
        });
      }),
  );

  await import(`../public/app.js?klient=${Math.random()}`);
  const flush = () => new Promise((r) => setImmediate(r));
  return {
    root,
    storage,
    replaced,
    location,
    requests,
    flush,
    // Adressen endres uten at hashchange behandles ennå.
    navigateSilently: (hash) => (location.hash = hash),
    // Nettleseren behandler den køede hashchange-hendelsen.
    fireHashchange: () => listeners.forEach((fn) => fn()),
    navigate(hash) {
      location.hash = hash;
      listeners.forEach((fn) => fn());
    },
  };
}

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
