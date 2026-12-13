// K07: kontrast for faktisk bruk i styles.css (Codex' merknad til PR #11). Forrige test sjekket
// forhåndsvalgte fargepar. Her leses hvilken farge hver komponent FAKTISK setter (tekst,
// bakgrunn, kant, fokus) ut av CSS-en, og kontrasten regnes av det. Endres for eksempel
// `.answer { color }` til kortets bakgrunn, feiler testen. Nye fargedeklarasjoner som ikke
// står i tabellen under, feiler også (dekningstesten), slik at de må vurderes.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, test } from "node:test";
import {
  colorDeclarations,
  contrast,
  parseRules,
  token,
} from "./css-farger.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const design = read(
  "../_bmad-output/planning-artifacts/ux-designs/ux-PubQuiz-2026-12-13/DESIGN.md",
);
const css = read("../public/styles.css");
const palette = Object.fromEntries(
  [...design.matchAll(/^ {2}([a-z-]+): '(#[0-9A-Fa-f]{6})'/gm)].map((m) => [
    m[1],
    m[2].toUpperCase(),
  ]),
);

const TEXT = 4.5;
const UI = 3; // grenser, ikoner, fokus og markeringer (WCAG 1.4.11)

const COLOR = ["color"];
const BG = ["background", "background-color"];
const BORDER = ["border", "border-color"];
const OUTLINE = ["outline", "outline-color"];
const FILL = ["fill"];
const STROKE = ["stroke"];
const SHADOW = ["box-shadow"];

const ROOT = ":root";
const FOCUS = "a:focus-visible";

// [bruk, forgrunn [velger, egenskaper], bakgrunn [velger, egenskaper], minstekrav]
// Teksten arver `color` fra :root når komponenten ikke setter egen farge.
const PAIRS = [
  // Tekst
  ["brødtekst på siden", [ROOT, COLOR], [ROOT, BG], TEXT],
  ["ingress", [".lead", COLOR], [ROOT, BG], TEXT],
  ["«eller»", [".or", COLOR], [ROOT, BG], TEXT],
  ["bunntekst", [".site-footer", COLOR], [ROOT, BG], TEXT],
  ["tilbakelenke", [".back", COLOR], [ROOT, BG], TEXT],
  ["fremdriftstekst", [".progress", COLOR], [ROOT, BG], TEXT],
  ["oppsummering", [".summary", COLOR], [ROOT, BG], TEXT],
  ["status og oppsummering", [".status", COLOR], [ROOT, BG], TEXT],
  ["feilmelding", [".error", COLOR], [ROOT, BG], TEXT],
  ["toppfelt: ordmerke", [".site-header", COLOR], [".site-header", BG], TEXT],
  ["primærknapp", [".button.primary", COLOR], [".button.primary", BG], TEXT],
  ["sekundærknapp på siden", [".button.secondary", COLOR], [ROOT, BG], TEXT],
  [
    "sekundærknapp i kodekortet",
    [".button.secondary", COLOR],
    [".code-card", BG],
    TEXT,
  ],
  [
    "deaktivert knapp",
    ['.button[aria-disabled="true"]', COLOR],
    [ROOT, BG],
    TEXT,
  ],
  [
    "kodefelt: tekst",
    [".code-form input", COLOR],
    [".code-form input", BG],
    TEXT,
  ],
  ["valgkort: tekst", [ROOT, COLOR], [".choice", BG], TEXT],
  [
    "valgkort: deaktivert tekst",
    [".choice.disabled", COLOR],
    [".choice", BG],
    TEXT,
  ],
  [
    "valgt nivå: tekst",
    [".levels .choice:has(input:checked)", COLOR],
    [".levels .choice:has(input:checked)", BG],
    TEXT,
  ],
  ["kategoriikon", [".category .icon", COLOR], [".choice", BG], UI],
  [
    "deaktivert kategoriikon",
    [".category.disabled .icon", COLOR],
    [".choice", BG],
    UI,
  ],
  [
    "hake på valgt kategori",
    [".category.selected::after", COLOR],
    [".category.selected::after", BG],
    TEXT,
  ],
  ["tilgangskode", [".code", COLOR], [".code-card", BG], TEXT],
  [
    "kategori på spørsmålskort",
    [".q-category", COLOR],
    [".question-card", BG],
    TEXT,
  ],
  ["spørsmålstekst", [ROOT, COLOR], [".question-card", BG], TEXT],
  ["fasit: spørsmål", [ROOT, COLOR], [".answer-row", BG], TEXT],
  ["fasit: svar", [".answer", COLOR], [".answer-row", BG], TEXT],
  ["fasit: kilde (tekst)", [".source", COLOR], [".answer-row", BG], TEXT],
  ["fasit: kildelenke", [".source a", COLOR], [".answer-row", BG], TEXT],
  ["fasit: nummer", [ROOT, COLOR], [".answer-row::before", BG], TEXT],
  // Ikke-tekst: grenser, fokus, markeringer
  ["sekundærknapp: kant", [".button.secondary", BORDER], [ROOT, BG], UI],
  [
    "deaktivert knapp: kant",
    ['.button[aria-disabled="true"]', BORDER],
    [ROOT, BG],
    UI,
  ],
  ["kodefelt: kant mot siden", [".code-form input", BORDER], [ROOT, BG], UI],
  [
    "kodefelt: kant mot feltet",
    [".code-form input", BORDER],
    [".code-form input", BG],
    UI,
  ],
  [
    "kodefelt med feil: kant",
    ['.code-form input[aria-invalid="true"]', BORDER],
    [".code-form input", BG],
    UI,
  ],
  ["valgkort: kant", [".choice", BORDER], [".choice", BG], UI],
  ["valgkort: kant mot siden", [".choice", BORDER], [ROOT, BG], UI],
  [
    "valgt kort: ramme",
    [".choice:has(input:checked)", BORDER],
    [".choice", BG],
    UI,
  ],
  [
    "valgt kort: indre ramme",
    [".choice:has(input:checked)", SHADOW],
    [".choice", BG],
    UI,
  ],
  ["fokus på siden", [FOCUS, OUTLINE], [ROOT, BG], UI],
  ["fokus på kort", [FOCUS, OUTLINE], [".choice", BG], UI],
  ["fokus: knapp på siden", ["button:focus-visible", OUTLINE], [ROOT, BG], UI],
  [
    "fokus: knapp i kodekortet",
    ["button:focus-visible", OUTLINE],
    [".code-card", BG],
    UI,
  ],
  ["fokus: kodefelt", ["input:focus-visible", OUTLINE], [ROOT, BG], UI],
  ["valgt kategori: ramme", [".choice.selected", BORDER], [".choice", BG], UI],
  [
    "valgt kategori: indre ramme",
    [".choice.selected", SHADOW],
    [".choice", BG],
    UI,
  ],
  [
    "fokus på valgkort",
    [".choice:has(input:focus-visible)", OUTLINE],
    [ROOT, BG],
    UI,
  ],
  [
    "fokus i toppfeltet",
    [".site-header a:focus-visible", OUTLINE],
    [".site-header", BG],
    UI,
  ],
  ["fremdriftsfyll mot sporet", [".fill", BG], [".bar", BG], UI],
  [
    "fasit: nummerring",
    [".answer-row::before", BORDER],
    [".answer-row", BG],
    1,
  ],
  ["hakeikon på kodevisning", [".hero-icon", COLOR], [ROOT, BG], UI],
  ["logo: skillelinje", [".divider", BG], [".site-header", BG], UI],
  ["logo: boble", [".logo-mark .bubble", FILL], [".site-header", BG], UI],
  [
    "logo: tegn i boble",
    [".logo-mark .glyph", STROKE],
    [".logo-mark .bubble", FILL],
    UI,
  ],
  [
    "logo: prikk i boble",
    [".logo-mark .dot", FILL],
    [".logo-mark .bubble", FILL],
    UI,
  ],
];

// Deklarasjoner som med vilje ikke er kontrastpar: dekorative kanter (`--border`), og
// toppfeltets nedre linje. Hver har en begrunnelse, og må være i CSS-en for å telle.
const EXEMPT = [
  [
    ".site-header",
    "border-bottom",
    "linje i samme farge som logoen, bærer ingen informasjon",
  ],
  [
    ".logo-mark .bubble.outlined",
    "stroke",
    "ravgul kant mot ravgult felt skiller bare boblene fra hverandre",
  ],
  [".button.primary", "border", "kant i samme farge som flaten"],
  [".answer-row::before", "background", "se «fasit: nummer»"],
  [
    ".hero",
    "background",
    "pubfotoet og lysflaten er dekor, og ingen tekst ligger over dem",
  ],
];

function failures(rules) {
  const bad = [];
  for (const [use, [fgSel, fgProps], [bgSel, bgProps], min] of PAIRS) {
    let fg, bg;
    try {
      fg = token(rules, fgSel, fgProps);
      bg = token(rules, bgSel, bgProps);
    } catch (error) {
      bad.push(`${use}: ${error.message}`);
      continue;
    }
    const ratio = contrast(palette[fg], palette[bg]);
    if (ratio < min) {
      bad.push(
        `${use}: ${fg} mot ${bg} er ${ratio.toFixed(2)}:1, kreves ${min}:1`,
      );
    }
  }
  return bad;
}

// Deklarasjoner med palettfarge som verken står i tabellen, er dekorative kanter eller er
// unntatt med begrunnelse.
function uncovered(rules) {
  const covered = new Set();
  for (const [, [s1, p1], [s2, p2]] of PAIRS) {
    for (const prop of p1) covered.add(`${s1}|${prop}`);
    for (const prop of p2) covered.add(`${s2}|${prop}`);
  }
  for (const [selector, property] of EXEMPT)
    covered.add(`${selector}|${property}`);
  return colorDeclarations(rules)
    .filter(([selector, property, name]) => {
      if (covered.has(`${selector}|${property}`)) return false;
      // Dekorative kortkanter (`--border`) er ikke kontrastpar.
      if (/^border/.test(property) && name === "border") return false;
      return true;
    })
    .map(
      ([selector, property, name]) => `${selector} { ${property}: ${name} }`,
    );
}

// Kopi av reglene der én deklarasjon er byttet ut, for mutasjonstestene.
function mutate(rules, selector, property, name) {
  let changed = 0;
  const copy = rules.map((rule) => ({
    selectors: rule.selectors,
    declarations: rule.declarations.map(([p, v]) => {
      if (rule.selectors.includes(selector) && p === property) {
        changed += 1;
        return [
          p,
          v.replace(/var\(--[a-z-]+\)(?!.*var\(--)/, `var(--${name})`),
        ];
      }
      return [p, v];
    }),
  }));
  assert.ok(changed > 0, `mutasjonen traff ingenting: ${selector} ${property}`);
  return copy;
}

describe("kontrast for faktisk bruk i styles.css (K07)", () => {
  const rules = parseRules(css);

  test("tabellen dekker alle fargedeklarasjoner i CSS-en", () => {
    assert.deepEqual(uncovered(rules), []);
  });

  test("hver tekst- og UI-kombinasjon som CSS-en faktisk bruker, oppfyller kravet", () => {
    assert.deepEqual(failures(rules), []);
    assert.ok(PAIRS.length >= 50, `${PAIRS.length} par`);
    assert.ok(PAIRS.filter((p) => p[3] === TEXT).length >= 25);
  });

  test("alle variablene i tabellen finnes i DESIGN.md", () => {
    for (const [, [s1, p1], [s2, p2]] of PAIRS) {
      assert.ok(palette[token(rules, s1, p1)], `${s1} ${p1}`);
      assert.ok(palette[token(rules, s2, p2)], `${s2} ${p2}`);
    }
  });

  test("unntakene er faktiske deklarasjoner i CSS-en", () => {
    const all = colorDeclarations(rules).map(([s, p]) => `${s}|${p}`);
    for (const [selector, property] of EXEMPT) {
      assert.ok(
        all.includes(`${selector}|${property}`),
        `${selector} ${property}`,
      );
    }
  });

  test("ny, ikke vurdert fargedeklarasjon fanges", () => {
    const extra = [
      ...rules,
      {
        selectors: [".ny-komponent"],
        declarations: [["color", "var(--accent)"]],
      },
    ];
    assert.deepEqual(uncovered(extra), [".ny-komponent { color: accent }"]);
  });

  // Mutasjoner: én fargedeklarasjon byttes til en farge som er uleselig i den konteksten.
  const MUTATIONS = [
    // [navn, velger, egenskap, ny variabel, forventet treff i meldingen]
    [
      "Codex: svar i samme farge som kortet",
      ".answer",
      "color",
      "surface-raised",
      "fasit: svar",
    ],
    [
      "kildelenke i kortfargen",
      ".source a",
      "color",
      "surface-raised",
      "fasit: kildelenke",
    ],
    [
      "kildetekst i bakgrunnsfargen",
      ".source",
      "color",
      "surface-base",
      "fasit: kilde (tekst)",
    ],
    [
      "kategori på spørsmålskort i kortfargen",
      ".q-category",
      "color",
      "surface-raised",
      "kategori på spørsmålskort",
    ],
    [
      "tilgangskode i kortfargen",
      ".code",
      "color",
      "surface-raised",
      "tilgangskode",
    ],
    [
      "primærknapp med ravgul tekst",
      ".button.primary",
      "color",
      "accent",
      "primærknapp",
    ],
    [
      "primærknapp med svart flate",
      ".button.primary",
      "background",
      "ink-on-accent",
      "primærknapp",
    ],
    [
      "fasitkort i ravgult",
      ".answer-row",
      "background",
      "accent",
      "fasit: svar",
    ],
    [
      "spørsmålskort i kremhvitt",
      ".question-card",
      "background",
      "ink-primary",
      "spørsmålstekst",
    ],
    [
      "deaktivert valg i kortfargen",
      ".choice.disabled",
      "color",
      "surface-raised",
      "deaktivert tekst",
    ],
    [
      "feilmelding i bakgrunnsfargen",
      ".error",
      "color",
      "surface-base",
      "feilmelding",
    ],
    [
      "dempet tekst i bakgrunnsfargen",
      ".lead",
      "color",
      "surface-base",
      "ingress",
    ],
    [
      "valgkort-kant i dekorativ farge",
      ".choice",
      "border",
      "border",
      "valgkort: kant",
    ],
    [
      "kodefelt-kant i dekorativ farge",
      ".code-form input",
      "border",
      "border",
      "kodefelt: kant",
    ],
    [
      "fokusring i kortfargen",
      "a:focus-visible",
      "outline",
      "surface-raised",
      "fokus på kort",
    ],
    [
      "fokus i toppfeltet i ravgult",
      ".site-header a:focus-visible",
      "outline-color",
      "accent",
      "fokus i toppfeltet",
    ],
    [
      "fremdriftsfyll i sporfargen",
      ".fill",
      "background",
      "border",
      "fremdriftsfyll",
    ],
    [
      "valgt nivå med kremhvit tekst",
      ".levels .choice:has(input:checked)",
      "color",
      "ink-primary",
      "valgt nivå",
    ],
    [
      "hake med ravgul tekst",
      ".category.selected::after",
      "color",
      "accent",
      "hake på valgt kategori",
    ],
    [
      "logo-tegn i boblefarge",
      ".logo-mark .glyph",
      "stroke",
      "ink-on-accent",
      "logo: tegn",
    ],
  ];
  for (const [name, selector, property, to, expected] of MUTATIONS) {
    test(`mutasjon fanges: ${name}`, () => {
      const bad = failures(mutate(rules, selector, property, to));
      assert.ok(bad.length > 0, `${name} ble ikke oppdaget`);
      assert.ok(
        bad.some((b) => b.includes(expected)),
        `${name}: ventet «${expected}», fikk ${bad.join(" | ")}`,
      );
    });
  }

  test("kontroll: umutert CSS gir ingen avvik", () => {
    assert.deepEqual(failures(rules), []);
  });
});
