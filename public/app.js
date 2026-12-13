// PubQuiz v2 – klient. Visningen styres av adressen (EXPERIENCE.md).
// S2: visning 2 (Oppsett, #/lag) og 3 (Tilgangskode, #/kode/ABC234).
// S3: visning 1 (Forside med kodefelt) og fremdrift i sessionStorage.
// S4: visning 4 (Quizspiller, #/quiz/ABC234/7) og 5 (Fasit, #/fasit/ABC234).
// Alt innhold settes med textContent, aldri innerHTML (arkitektur, konvensjoner).

import {
  answerRows,
  codeError,
  createNavigation,
  createQuiz,
  keyTarget,
  normalizeCode,
  quizSummary,
  resolveQuestion,
  sourceLink,
} from "./quiz-client.js";
import { checkIcon, icon } from "./icons.js";

const app = document.getElementById("app");
const MAX_CATEGORIES = 4;
const CODE_PATTERN = /^[A-HJ-NP-Z2-9]{6}$/;
const OFFLINE =
  "Får ikke kontakt med PubQuiz. Sjekk at appen kjører, og prøv igjen.";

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

// `view` styrer bredde og oppsett i styles.css (main[data-view="…"]).
function render(view, ...children) {
  app.setAttribute("data-view", view);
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

  // Fotoplassen er dekor (DESIGN.md): pubfoto kun her, lagt inn som bakgrunn i CSS.
  render(
    "home",
    el(
      "div",
      { class: "home-grid" },
      el("div", { class: "hero", "aria-hidden": "true" }),
      el(
        "div",
        { class: "home-panel" },
        el("h1", { text: "En god kveld. En god quiz." }),
        el("p", {
          class: "lead",
          text: "Lag en quiz og del koden med gjengen.",
        }),
        el("a", {
          class: "button primary",
          href: "#/lag",
          text: "Lag en quiz",
        }),
        el("p", { class: "or", text: "eller" }),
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
            text: "Bli med på quiz",
          }),
        ),
      ),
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

// Spørsmål som vises nå, for piltastene. Null når en annen visning er aktiv.
let player = null;

// Skjermlesere leser fremdriften i et fast element utenfor #app (index.html), siden
// #app byttes ut ved hvert spørsmål.
function announce(text) {
  const live = document.getElementById("announce");
  if (live && live !== app) live.textContent = text;
}

// Nivåetikettene fra /api/options, hentet én gang per innlasting.
let options = null;
async function getOptions() {
  options ??= await api("/api/options");
  return options;
}

// Visning 4: Quizspiller (K05, K07). Posisjonen lagres per kode i sessionStorage, som er
// separat per fane, så én deltaker flytter ikke en annen.
async function showQuestion(code, requested, isCurrent) {
  document.title = `Quiz ${code} – PubQuiz`;
  player = null;
  render(
    "player",
    el("h1", { text: "PubQuiz" }),
    el("p", { text: "Henter …" }),
  );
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
  const progress = `Spørsmål ${position} av ${total}`;
  const go = (hash) => () => (location.hash = hash);
  // «Forrige» på spørsmål 1 er deaktivert på samme måte som i oppsettet: aria-disabled,
  // nåbar med Tab, men uten handling.
  const previous =
    position > 1
      ? el("button", {
          type: "button",
          class: "button secondary",
          text: "Forrige",
          onclick: go(`#/quiz/${code}/${position - 1}`),
        })
      : el("button", {
          type: "button",
          class: "button secondary",
          text: "Forrige",
          "aria-disabled": "true",
        });
  const next =
    position < total
      ? el("button", {
          type: "button",
          class: "button primary",
          text: "Neste",
          onclick: go(`#/quiz/${code}/${position + 1}`),
        })
      : el("button", {
          type: "button",
          class: "button primary",
          text: "Se fasit",
          onclick: go(`#/fasit/${code}`),
        });
  const questionNode = el("p", {
    class: "question",
    tabindex: "-1",
    text: question.question,
  });
  render(
    "player",
    el("h1", { class: "progress", text: progress }),
    el(
      "div",
      { class: "bar", "aria-hidden": "true" },
      el("div", {
        class: "fill",
        style: `width: ${Math.round((position / total) * 100)}%`,
      }),
    ),
    el(
      "div",
      { class: "question-card" },
      el(
        "p",
        { class: "q-category" },
        icon(question.category),
        el("span", { text: question.category }),
      ),
      questionNode,
    ),
    el("div", { class: "actions" }, previous, next),
    el("a", { class: "button secondary", href: "#/", text: "Til forsiden" }),
  );
  // Fokus til spørsmålsteksten når spørsmålet byttes (EXPERIENCE.md, flyt 4).
  questionNode.focus();
  announce(progress);
  player = { code, position, total };
}

// Visning 5: Fasit (K08). Alle spørsmål, svar og kilder i lagret rekkefølge.
async function showAnswers(code, isCurrent) {
  document.title = `Fasit ${code} – PubQuiz`;
  player = null;
  render(
    "answers",
    el("h1", { text: `Fasit · ${code}` }),
    el("p", { text: "Henter …" }),
  );
  let quiz;
  try {
    quiz = await getQuiz(code);
  } catch (error) {
    if (isCurrent()) showHome(error.message, isCurrent);
    return;
  }
  if (!isCurrent()) return;
  const items = answerRows(quiz).map((row) => {
    const source = sourceLink(row.source);
    return el(
      "li",
      { class: "answer-row", value: row.number, "data-id": row.id },
      el("p", { class: "question", text: row.question }),
      el("p", { class: "answer", text: `Svar: ${row.answer}` }),
      el(
        "p",
        { class: "source" },
        "Kilde: ",
        source.href
          ? el(
              "a",
              {
                href: source.href,
                target: "_blank",
                rel: "noopener noreferrer",
              },
              source.label,
              el("span", { class: "sr-only", text: " (åpnes i ny fane)" }),
            )
          : source.label,
      ),
    );
  });
  render(
    "answers",
    el("h1", { text: `Fasit · ${code}` }),
    el("ol", { class: "answers", role: "list" }, ...items),
    el("a", {
      class: "button secondary",
      href: `#/quiz/${code}/${quiz.questions.length}`,
      text: "Tilbake til spørsmål",
    }),
    el("a", { class: "button secondary", href: "#/", text: "Til forsiden" }),
  );
}

// Visning 2: Oppsett (K03, K02).
async function showSetup(isCurrent) {
  document.title = "Lag quiz – PubQuiz";
  render("setup", header("Sett opp quiz"), el("p", { text: "Henter …" }));
  let data;
  try {
    data = await api("/api/options");
  } catch (error) {
    if (isCurrent()) {
      render("setup", header("Sett opp quiz"), alertBox(error.message));
    }
    return;
  }
  if (!isCurrent()) return;
  const usable = data.difficulties.filter((d) => d.usable);
  if (usable.length === 0) {
    render(
      "setup",
      header("Sett opp quiz"),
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
    el(
      "div",
      { class: "levels" },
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
    text: "Lag quiz",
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
          icon(c.name),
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
      if (isCurrent()) location.hash = `#/kode/${result.code}`;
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
    "setup",
    header("Sett opp quiz"),
    levelFieldset,
    categoryFieldset,
    message,
    status,
    el("div", { class: "actions stacked" }, createButton, mixedButton),
  );
}

// Visning 3: Tilgangskode (K04).
async function showCode(code, isCurrent) {
  document.title = `Kode ${code} – PubQuiz`;
  player = null;
  const codeText = el("p", {
    class: "code",
    id: "code",
    text: code,
  });
  const copyStatus = el("p", { class: "status", "aria-live": "polite" });
  const copyButton = el("button", {
    type: "button",
    class: "button secondary",
    text: "Kopier koden",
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
  const summary = el("p", { class: "summary" });
  render(
    "code",
    checkIcon("icon hero-icon"),
    el("h1", { text: "Quizen er klar!" }),
    el("p", { class: "lead", text: "Del koden med gjengen:" }),
    el("div", { class: "code-card" }, codeText, copyButton, copyStatus),
    summary,
    el("a", {
      class: "button primary",
      href: `#/quiz/${code}`,
      text: "Start quiz",
    }),
    el("a", { class: "button secondary", href: "#/", text: "Til forsiden" }),
  );
  // Nivå og kategorier slås opp, slik at de også vises etter ny innlasting (S2-08).
  // Feiler oppslaget, vises koden og «Start quiz» uten oppsummering.
  try {
    const [quiz, options] = await Promise.all([
      getQuiz(code),
      getOptions().catch(() => null),
    ]);
    if (isCurrent()) {
      summary.textContent = quizSummary(quiz, options?.difficulties);
    }
  } catch {
    // «Start quiz» viser feilmeldingen fra oppslaget på forsiden.
  }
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
  player = null;
  const isCurrent = navigation.begin();
  const hash = location.hash || "#/";
  const codeMatch = hash.match(/^#\/kode\/([^/]+)$/);
  const answersMatch = hash.match(/^#\/fasit\/([^/]+)$/);
  const quizMatch = hash.match(/^#\/quiz\/([^/]+)(?:\/(\d+))?$/);
  if (hash === "#/lag") return showSetup(isCurrent);
  if (quizMatch && CODE_PATTERN.test(quizMatch[1])) {
    return showQuestion(quizMatch[1], quizMatch[2], isCurrent);
  }
  if (answersMatch && CODE_PATTERN.test(answersMatch[1])) {
    return showAnswers(answersMatch[1], isCurrent);
  }
  if (codeMatch && CODE_PATTERN.test(codeMatch[1])) {
    return showCode(codeMatch[1], isCurrent);
  }
  return showHome("", isCurrent);
}

window.addEventListener("hashchange", route);
window.addEventListener("keydown", (event) => {
  if (!player) return;
  const target = keyTarget(event, player.position, player.total);
  if (target === null) return;
  event.preventDefault();
  location.hash = `#/quiz/${player.code}/${target}`;
});
route();
