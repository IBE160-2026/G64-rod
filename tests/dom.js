// Minimal simulert DOM for testene av klientkoden (issue #10, S4). Kjører de faktiske
// modulene public/app.js og public/quiz-client.js uten nettleser, port eller avhengighet.
export class Node {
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
    for (const child of this.children) {
      if (typeof child === "string") yield { textContent: child, tag: "#text" };
      else yield* child.walk();
    }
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

// Originalene hentes én gang, slik at flere klienter i samme test (to faner) ikke kan
// etterlate en simulert global når testen er ferdig.
const NAMES = [
  "document",
  "location",
  "history",
  "sessionStorage",
  "window",
  "fetch",
  "CSS",
];
const saved = Object.fromEntries(
  NAMES.map((n) => [n, Object.getOwnPropertyDescriptor(globalThis, n)]),
);

// Gir en frisk app: globaler, et første fetch-oppslag som holdes tilbake, og hjelpere.
export async function startClient(t, initialHash, { appUrl } = {}) {
  t.after(() => {
    for (const name of NAMES) {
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
    createElementNS: (_ns, tag) => new Node(tag),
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
  const keyListeners = [];
  set("window", {
    addEventListener: (type, fn) => {
      if (type === "hashchange") listeners.push(fn);
      if (type === "keydown") keyListeners.push(fn);
    },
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

  await import(
    `${appUrl ?? new URL("../public/app.js", import.meta.url).href}?klient=${Math.random()}`
  );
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
    // Tastetrykk: gir hendelsen, og hashchange leveres hvis adressen ble endret.
    key(key, target = { tagName: "BODY" }) {
      const before = location.hash;
      const event = {
        key,
        target,
        prevented: false,
        preventDefault() {
          this.prevented = true;
        },
      };
      keyListeners.forEach((fn) => fn(event));
      if (location.hash !== before) listeners.forEach((fn) => fn());
      return event;
    },
    fireHashchange: () => listeners.forEach((fn) => fn()),
    navigate(hash) {
      location.hash = hash;
      listeners.forEach((fn) => fn());
    },
  };
}
