// PubQuiz v2 – klient. Visningen styres av adressen (EXPERIENCE.md).
// S2: visning 2 (Oppsett, #/lag) og 3 (Tilgangskode, #/kode/ABC234).
// S3: visning 1 (Forside med kodefelt) og en minimal spørsmålsvisning (#/quiz/ABC234/7)
// som lagrer fremdriften i sessionStorage. Endelig quizspiller og fasit kommer i S4.
// Alt innhold settes med textContent, aldri innerHTML (arkitektur, konvensjoner).

import {
  clampPosition,
  codeError,
  createNavigation,
  createQuiz,
  normalizeCode,
  resolveQuestion,
} from "./quiz-client.js";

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

// Visning 1: Forside med kodefelt (K06, S2-08). Koden valideres her før oppslag, og
// serveren validerer på nytt. Etter en feil får feltet fokus og teksten markeres.
function showHome(notice = "", isCurrent = () => true) {
  document.title = "PubQuiz";
  const input = el("input", {
    id: "code-input",
    name: "code",
    type: "text",
    autocomplete: "off",
    autocapitalize: "characters",
    spellcheck: "false",
    "aria-describedby": "code-message",
  });
  const message = el("p", {
    class: "error",
    id: "code-message",
    role: "alert",
    text: notice,
  });
  const status = el("p", { class: "status", "aria-live": "polite" });
  let busy = false;

  function fail(text) {
    message.textContent = text;
    input.setAttribute("aria-invalid", "true");
    status.textContent = "";
    input.focus();
    input.select();
  }

  async function open(event) {
    event.preventDefault();
    if (busy) return;
    const code = normalizeCode(input.value);
    message.textContent = "";
    input.removeAttribute("aria-invalid");
    const problem = codeError(code);
    if (problem) return fail(problem);
    busy = true;
    status.textContent = "Henter …";
    try {
      await getQuiz(code);
      if (isCurrent()) location.hash = `#/quiz/${code}`;
    } catch (error) {
      if (isCurrent()) fail(error.message);
    } finally {
      busy = false;
    }
  }

  render(
    el("h1", { text: "PubQuiz" }),
    el("p", { class: "lead", text: "Lag quiz, del koden." }),
    el("a", { class: "button primary", href: "#/lag", text: "Lag quiz" }),
    el(
      "form",
      { class: "code-form", novalidate: true, onsubmit: open },
      el("label", { for: "code-input", text: "Har du en kode?" }),
      input,
      message,
      status,
      el("button", {
        type: "submit",
        class: "button secondary",
        text: "Åpne quiz",
      }),
    ),
  );
  if (notice) input.setAttribute("aria-invalid", "true");
}

// Oppslag av en quiz. Svaret huskes per kode i denne innlastingen, slik at Forrige og
// Neste ikke henter på nytt. Serveren lagrer ingen fremdrift (AD-8).
const quizzes = new Map();
async function getQuiz(code) {
  if (!quizzes.has(code)) {
    quizzes.set(code, await api(`/api/quizzes/${encodeURIComponent(code)}`));
  }
  return quizzes.get(code);
}

// Minimal spørsmålsvisning (K05). Viser bare spørsmålet. Svar, fasit, piltaster og
// endelig stil kommer i S4. Posisjonen lagres per kode i sessionStorage, som er
// separat per fane, så én deltaker flytter ikke en annen.
async function showQuestion(code, requested, isCurrent) {
  document.title = `Quiz ${code} – PubQuiz`;
  render(el("h1", { text: "PubQuiz" }), el("p", { text: "Henter …" }));
  // Et utdatert svar gir null og endrer hverken visning, adresse eller fremdrift.
  const result = await resolveQuestion({
    isCurrent,
    fetchQuiz: getQuiz,
    storage: sessionStorage,
    code,
    requested,
  });
  if (result === null) return;
  if (result.error) return showHome(result.error.message, isCurrent);
  const { quiz, position, total } = result;
  if (String(position) !== requested) {
    history.replaceState(null, "", `#/quiz/${code}/${position}`);
  }
  const question = quiz.questions[position - 1];
  const go = (n) => () => (location.hash = `#/quiz/${code}/${n}`);
  render(
    el("h1", { class: "progress", text: `Spørsmål ${position} av ${total}` }),
    el("p", { class: "category", text: question.category }),
    el("p", { class: "question", text: question.question }),
    el(
      "div",
      { class: "actions" },
      position > 1 &&
        el("button", {
          type: "button",
          class: "button secondary",
          text: "Forrige",
          onclick: go(position - 1),
        }),
      position < total &&
        el("button", {
          type: "button",
          class: "button primary",
          text: "Neste",
          onclick: go(position + 1),
        }),
    ),
    el("a", { class: "button secondary", href: "#/", text: "Til forsiden" }),
  );
}

// Visning 2: Oppsett (K03, K02).
async function showSetup(isCurrent) {
  document.title = "Lag quiz – PubQuiz";
  render(header("Lag quiz"), el("p", { text: "Henter …" }));
  let data;
  try {
    data = await api("/api/options");
  } catch (error) {
    if (isCurrent()) render(header("Lag quiz"), alertBox(error.message));
    return;
  }
  if (!isCurrent()) return;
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
      const result = await createQuiz(
        (payload) =>
          api("/api/quizzes", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          }),
        body,
        data.difficulties,
      );
      if (isCurrent()) {
        created = result;
        location.hash = `#/kode/${result.code}`;
      }
    } catch (error) {
      if (isCurrent()) {
        status.textContent = "";
        message.textContent = error.message;
      }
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

// Adressen leses på samme måte som i route(), slik at utdaterte svar også forkastes
// i tiden mellom at adressen endres og at hashchange behandles.
const navigation = createNavigation(() => location.hash || "#/");

function route() {
  const isCurrent = navigation.begin();
  const hash = location.hash || "#/";
  const codeMatch = hash.match(/^#\/kode\/([^/]+)$/);
  const quizMatch = hash.match(/^#\/quiz\/([^/]+)(?:\/(\d+))?$/);
  if (hash === "#/lag") return showSetup(isCurrent);
  if (quizMatch && CODE_PATTERN.test(quizMatch[1])) {
    return showQuestion(quizMatch[1], quizMatch[2], isCurrent);
  }
  if (codeMatch && CODE_PATTERN.test(codeMatch[1])) {
    return showCode(codeMatch[1]);
  }
  return showHome("", isCurrent);
}

window.addEventListener("hashchange", route);
route();
