// PubQuiz v2 – klient. Visningen styres av adressen (EXPERIENCE.md).
// S2: visning 2 (Oppsett, #/lag) og 3 (Tilgangskode, #/kode/ABC234).
// Forsiden med kodefelt kommer i S3, og quizspiller og fasit i S4.
// Alt innhold settes med textContent, aldri innerHTML (arkitektur, konvensjoner).

import { createQuiz } from "./quiz-client.js";

const app = document.getElementById("app");
const MAX_CATEGORIES = 4;
const CODE_PATTERN = /^[A-HJ-NP-Z2-9]{6}$/;
const OFFLINE =
  "Får ikke kontakt med PubQuiz. Sjekk at appen kjører, og prøv igjen.";

// Sist opprettede quiz, slik at tilgangskodevisningen kan vise nivå og kategorier.
let created = null;

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === false || value === undefined || value === null) continue;
    if (key === "text") node.textContent = value;
    else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? "" : value);
  }
  node.append(...children.filter(Boolean));
  return node;
}

function render(...children) {
  app.replaceChildren(...children);
  const heading = app.querySelector("h1");
  if (heading) {
    heading.setAttribute("tabindex", "-1");
    heading.focus();
  }
}

async function api(path, options) {
  let response;
  try {
    response = await fetch(path, options);
  } catch {
    throw new Error(OFFLINE);
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.error?.message ?? OFFLINE);
  return body;
}

// Midlertidig startvisning til forsiden lages i S3.
function showHome() {
  document.title = "PubQuiz";
  render(
    el("h1", { text: "PubQuiz" }),
    el("p", { class: "lead", text: "Lag quiz, del koden." }),
    el("a", { class: "button primary", href: "#/lag", text: "Lag quiz" }),
  );
}

// Visning 2: Oppsett (K03, K02).
async function showSetup() {
  document.title = "Lag quiz – PubQuiz";
  render(header("Lag quiz"), el("p", { text: "Henter …" }));
  let data;
  try {
    data = await api("/api/options");
  } catch (error) {
    render(header("Lag quiz"), alertBox(error.message));
    return;
  }
  const usable = data.difficulties.filter((d) => d.usable);
  if (usable.length === 0) {
    render(
      header("Lag quiz"),
      alertBox("Spørsmålsbanken har for få spørsmål til å lage en quiz."),
    );
    return;
  }

  const state = {
    level: (usable.find((d) => d.level === 1) ?? usable[0]).level,
    selected: [],
  };

  const levelFieldset = el(
    "fieldset",
    {},
    el("legend", { text: "Nivå" }),
    ...data.difficulties.map((d) =>
      el(
        "label",
        { class: d.usable ? "choice" : "choice disabled" },
        el("input", {
          type: "radio",
          name: "difficulty",
          value: String(d.level),
          checked: d.level === state.level,
          disabled: !d.usable,
          onchange: () => {
            state.level = d.level;
            // Valg som fortsatt er gyldige på nytt nivå, beholdes.
            const selectable = new Set(
              current()
                .categories.filter((c) => c.selectable)
                .map((c) => c.name),
            );
            state.selected = state.selected.filter((n) => selectable.has(n));
            drawCategories();
          },
        }),
        el("span", {
          text: d.usable ? d.label : `${d.label} (for få kategorier)`,
        }),
      ),
    ),
  );

  const legend = el("legend");
  const categoryList = el("div", { class: "categories" });
  const categoryFieldset = el("fieldset", {}, legend, categoryList);
  const message = el("p", { class: "error", role: "alert" });
  const status = el("p", { class: "status", "aria-live": "polite" });

  const createButton = el("button", {
    type: "button",
    class: "button primary",
    text: "Opprett quiz",
    onclick: () => {
      if (state.selected.length !== MAX_CATEGORIES) {
        message.textContent = "Velg fire kategorier først.";
        return;
      }
      submit({ difficulty: state.level, categories: [...state.selected] });
    },
  });
  const mixedButton = el("button", {
    type: "button",
    class: "button secondary",
    text: "Godt og blandet",
    onclick: () => submit({ difficulty: state.level, mixed: true }),
  });

  const current = () => data.difficulties.find((d) => d.level === state.level);

  function drawCategories() {
    const count = state.selected.length;
    legend.textContent = `Velg fire kategorier ${count}/${MAX_CATEGORIES}`;
    categoryList.replaceChildren(
      ...current().categories.map((c) => {
        const checked = state.selected.includes(c.name);
        const disabled = !c.selectable || (!checked && count >= MAX_CATEGORIES);
        return el(
          "label",
          {
            class: [
              "choice",
              "category",
              checked ? "selected" : "",
              disabled ? "disabled" : "",
            ].join(" "),
          },
          el("input", {
            type: "checkbox",
            value: c.name,
            checked,
            disabled,
            onchange: (event) => {
              state.selected = event.target.checked
                ? [...state.selected, c.name]
                : state.selected.filter((n) => n !== c.name);
              message.textContent = "";
              drawCategories();
              categoryList
                .querySelector(`input[value="${CSS.escape(c.name)}"]`)
                ?.focus();
            },
          }),
          el("span", { text: c.selectable ? c.name : `${c.name} (for få)` }),
        );
      }),
    );
    const ready = count === MAX_CATEGORIES;
    createButton.setAttribute("aria-disabled", String(!ready));
  }

  let busy = false;
  async function submit(body) {
    if (busy) return;
    busy = true;
    message.textContent = "";
    status.textContent = "Henter …";
    try {
      created = await createQuiz(
        (payload) =>
          api("/api/quizzes", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          }),
        body,
        data.difficulties,
      );
      location.hash = `#/kode/${created.code}`;
    } catch (error) {
      status.textContent = "";
      message.textContent = error.message;
    } finally {
      busy = false;
    }
  }

  drawCategories();
  render(
    header("Lag quiz"),
    levelFieldset,
    categoryFieldset,
    message,
    status,
    el("div", { class: "actions" }, mixedButton, createButton),
  );
}

// Visning 3: Tilgangskode (K04).
function showCode(code) {
  document.title = `Kode ${code} – PubQuiz`;
  const info = created?.code === code ? created : null;
  const codeText = el("p", {
    class: "code",
    id: "code",
    text: code,
  });
  const copyStatus = el("p", { class: "status", "aria-live": "polite" });
  const copyButton = el("button", {
    type: "button",
    class: "button primary",
    text: "Kopier",
    onclick: async () => {
      try {
        await navigator.clipboard.writeText(code);
        copyStatus.textContent = "Kopiert.";
      } catch {
        // Feiler kopieringen, markeres koden for manuell kopiering.
        const range = document.createRange();
        range.selectNodeContents(codeText);
        const selection = getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        copyStatus.textContent =
          "Kunne ikke kopiere automatisk. Koden er markert, så du kan kopiere den selv.";
      }
    },
  });
  render(
    el("h1", { text: "Quizen er klar" }),
    el("p", { text: "Del koden med gjengen:" }),
    codeText,
    copyButton,
    copyStatus,
    info &&
      el("p", {
        class: "summary",
        text: `${info.label} · ${info.categories.join(", ")}`,
      }),
    el("a", { class: "button secondary", href: "#/", text: "Til forsiden" }),
  );
}

function header(title) {
  return el(
    "div",
    { class: "topbar" },
    el("a", { href: "#/", class: "back", text: "‹ Tilbake" }),
    el("h1", { text: title }),
  );
}

function alertBox(text) {
  return el("p", { class: "error", role: "alert", text });
}

function route() {
  const hash = location.hash || "#/";
  const codeMatch = hash.match(/^#\/kode\/([^/]+)$/);
  if (hash === "#/lag") return showSetup();
  if (codeMatch && CODE_PATTERN.test(codeMatch[1])) {
    return showCode(codeMatch[1]);
  }
  return showHome();
}

window.addEventListener("hashchange", route);
route();
