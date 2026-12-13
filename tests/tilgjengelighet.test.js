// K07: kontrast etter WCAG 2.1 AA, beregnet fra fargene i DESIGN.md og de faktiske tekst- og
// bakgrunnskombinasjonene i styles.css. Testen sjekker også at styles.css bruker de samme
// fargene, at paletten ikke har grønt, at ingenting hentes utenfra, og (statisk, uten
// nettleser) at trykkflater, fokus og layout følger kravene i DESIGN.md.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, test } from "node:test";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const design = read(
  "../_bmad-output/planning-artifacts/ux-designs/ux-PubQuiz-2026-12-13/DESIGN.md",
);
const css = read("../public/styles.css");
const html = read("../public/index.html");
const icons = read("../public/icons.js");
const cssCode = css.replace(/\/\*[\s\S]*?\*\//g, "");

function colorsFrom(text, pattern) {
  return Object.fromEntries(
    [...text.matchAll(pattern)].map((m) => [m[1], m[2].toUpperCase()]),
  );
}
const designColors = colorsFrom(
  design,
  /^ {2}([a-z-]+): '(#[0-9A-Fa-f]{6})'/gm,
);
const cssColors = colorsFrom(css, /^ {2}--([a-z-]+): (#[0-9A-Fa-f]{6});/gm);

function luminance(hex) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// Innholdet i første regel som har nøyaktig denne velgeren.
function ruleBody(selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = cssCode.match(
    new RegExp(`(?:^|\\})\\s*${escaped}\\s*\\{([^}]*)\\}`),
  );
  assert.ok(match, `fant ikke regelen ${selector}`);
  return match[1];
}
const px = (body, property) =>
  Number(body.match(new RegExp(`${property}:\\s*(\\d+)px`))?.[1]);

describe("fargene (K07, WCAG 2.1 AA)", () => {
  const c = designColors;

  test("styles.css bruker fargene fra DESIGN.md", () => {
    for (const [name, value] of Object.entries(designColors)) {
      assert.equal(cssColors[name], value, name);
    }
    assert.equal(Object.keys(designColors).length, 9);
    assert.deepEqual(Object.keys(cssColors).sort(), Object.keys(c).sort());
  });

  test("paletten er den godkjente (13.12)", () => {
    assert.equal(c.accent, "#F4BB55");
    assert.equal(c["surface-base"], "#171717");
    assert.equal(c["surface-raised"], "#292522");
    assert.equal(c["ink-primary"], "#FFF5E3");
    assert.equal(c["ink-secondary"], "#A49A8C");
  });

  test("ingen grønnfarge i paletten eller i CSS-en", () => {
    const hexes = new Set([
      ...Object.values(c),
      ...[...cssCode.matchAll(/#[0-9a-fA-F]{6}\b/g)].map((m) =>
        m[0].toUpperCase(),
      ),
    ]);
    for (const hex of hexes) {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
      assert.ok(!(g > r && g > b), `${hex} er grønnlig`);
    }
  });

  test("CSS og SVG bruker bare fargene i paletten", () => {
    const palette = new Set(Object.values(c));
    for (const [file, text] of [
      ["styles.css", cssCode],
      ["index.html", html],
    ]) {
      for (const m of text.matchAll(/#[0-9a-fA-F]{6}\b/g)) {
        assert.ok(palette.has(m[0].toUpperCase()), `${file}: ${m[0]}`);
      }
    }
    // Lysskjæret på forsiden er ravgult med gjennomsiktighet, ikke en egen farge.
    assert.match(cssCode, /rgb\(244 187 85 \/ \d+%\)/);
  });

  // Faktiske kombinasjoner av tekst og bakgrunn i styles.css.
  const text = [
    ["ink-primary", "surface-base", "brødtekst og overskrifter"],
    ["ink-primary", "surface-raised", "tekst i kort, felt og valg"],
    ["ink-secondary", "surface-base", "fremdrift, bunntekst, «eller»"],
    ["ink-secondary", "surface-raised", "hjelpetekst i kort, deaktiverte valg"],
    ["ink-on-accent", "accent", "toppfelt, primærknapp, valgt nivå, hake"],
    ["accent", "surface-base", "kodefarge og fokus på mørk flate"],
    ["accent", "surface-raised", "svar, kildelenke, kategori på kort"],
    ["error", "surface-base", "feilmelding på siden"],
    ["error", "surface-raised", "feilmelding i kort"],
  ];
  for (const [fg, bg, use] of text) {
    test(`tekst ${fg} på ${bg} er minst 4,5:1 (${use})`, () => {
      const ratio = contrast(c[fg], c[bg]);
      assert.ok(ratio >= 4.5, `${ratio.toFixed(2)}`);
    });
  }

  const nonText = [
    ["border-strong", "surface-base", "kant på felt og valg"],
    ["border-strong", "surface-raised", "kant på valg i kort"],
    ["accent", "surface-base", "fokusring og valgt ramme"],
    ["accent", "surface-raised", "valgt ramme på kort"],
    ["ink-on-accent", "accent", "fokusring i toppfeltet"],
    ["accent", "border", "fremdriftsfyll mot sporet"],
    ["error", "surface-raised", "ramme på felt med feil"],
  ];
  for (const [fg, bg, use] of nonText) {
    test(`grense ${fg} mot ${bg} er minst 3:1 (${use})`, () => {
      const ratio = contrast(c[fg], c[bg]);
      assert.ok(ratio >= 3, `${ratio.toFixed(2)}`);
    });
  }

  test("dekorative kantfarger bærer ikke informasjon", () => {
    // `border` brukes bare på kort, fremdriftsspor og skillelinjer, aldri på felt eller valg.
    const interactive = [".code-form input", ".choice", ".button.secondary"];
    for (const selector of interactive) {
      assert.doesNotMatch(
        ruleBody(selector),
        /border[^;]*var\(--border\)(?!-)/,
        selector,
      );
    }
  });

  test("DESIGN.md-tabellen oppgir forholdene som testen beregner", () => {
    for (const [fg, bg] of [
      ["ink-primary", "surface-base"],
      ["ink-primary", "surface-raised"],
      ["ink-secondary", "surface-base"],
      ["ink-secondary", "surface-raised"],
      ["ink-on-accent", "accent"],
    ]) {
      const ratio = contrast(c[fg], c[bg]).toFixed(1).replace(".", ",");
      assert.ok(design.includes(`${ratio}:1`), `${fg}/${bg} ${ratio}:1`);
    }
  });
});

describe("fokus, trykkflater og layout (statisk kontroll av CSS, ikke nettleser)", () => {
  test("synlig fokus på lenker, knapper og felt: 3 px ravgul ring", () => {
    assert.match(
      css,
      /a:focus-visible,\s*button:focus-visible,\s*input:focus-visible\s*\{\s*outline: 3px solid var\(--accent\)/,
    );
  });

  test("valgkort med skjult valgfelt får fokusring når feltet har fokus", () => {
    assert.match(
      ruleBody(".choice:has(input:focus-visible)"),
      /outline: 3px solid var\(--accent\)/,
    );
    // Valgfeltet er usynlig, men fortsatt i tilgjengelighetstreet og dekker kortet.
    const input = ruleBody(".choice input");
    assert.match(input, /opacity: 0/);
    assert.match(input, /inset: 0/);
    assert.doesNotMatch(input, /display: none|visibility: hidden/);
  });

  test("fokus i toppfeltet er svart, siden ravgult ikke synes mot ravgult", () => {
    assert.match(
      ruleBody(".site-header a:focus-visible"),
      /outline-color: var\(--ink-on-accent\)/,
    );
  });

  test("trykkflater er minst 48 px (toppfeltet 56 px)", () => {
    for (const selector of [
      ".button",
      ".choice",
      ".back",
      ".code-form input",
    ]) {
      assert.ok(
        px(ruleBody(selector), "min-height") >= 48,
        `${selector}: ${px(ruleBody(selector), "min-height")}`,
      );
    }
    assert.ok(px(ruleBody(".category"), "min-height") >= 48);
    assert.ok(px(ruleBody(".brand"), "min-height") >= 48);
  });

  test("tekststørrelser i px på rotelementet: zoom og skalering virker", () => {
    assert.match(css, /font-size: 18px;/);
    assert.doesNotMatch(
      html,
      /user-scalable\s*=\s*no|maximum-scale|minimum-scale/,
    );
    assert.match(html, /width=device-width, initial-scale=1/);
  });

  test("ingen vannrett rulling ved 360 px: brytbar tekst og krympbare kolonner", () => {
    assert.match(ruleBody("main"), /overflow-wrap: anywhere/);
    assert.match(ruleBody("main"), /width: 100%/);
    assert.match(ruleBody(".categories"), /minmax\(0, 1fr\)/);
    assert.match(ruleBody(".actions .button"), /min-width: 0/);
    assert.match(ruleBody("fieldset"), /min-width: 0/);
    // Bare to- og tokolonne-oppsett over 800 px. Ingen faste bredder over 360 px.
    for (const m of cssCode.matchAll(/(?<!max-|min-)width:\s*(\d+)px/g)) {
      assert.ok(Number(m[1]) <= 360, `fast bredde ${m[1]}px`);
    }
  });

  test("200 % zoom på 360 px (ca. 180 px): toppfelt krymper, valg i én kolonne", () => {
    const media = css.match(/@media \(max-width: 260px\) \{([\s\S]*?)\n\}\n/);
    assert.ok(media, "mangler @media (max-width: 260px)");
    assert.match(media[1], /\.wordmark \{\s*font-size: 20px/);
    assert.match(
      media[1],
      /\.levels,\s*\.categories \{\s*grid-template-columns: minmax\(0, 1fr\)/,
    );
  });

  test("kildelenker i fasit har trykkflate på minst 44 px", () => {
    assert.ok(px(ruleBody(".source a"), "min-height") >= 44);
  });

  test("spørsmålskortet vokser med lange spørsmål, uten fast høyde", () => {
    const card = ruleBody(".question-card");
    assert.match(card, /min-height/);
    assert.doesNotMatch(card, /(?<!min-)height:/);
    assert.doesNotMatch(ruleBody(".question"), /overflow|(?<!line-)height/);
  });

  test("breddene følger designet: 520 px oppsett og kode, 600 px spiller og fasit", () => {
    assert.equal(px(ruleBody("main"), "max-width"), 600);
    assert.equal(
      px(
        ruleBody('main[data-view="setup"],\nmain[data-view="code"]'),
        "max-width",
      ),
      520,
    );
    assert.equal(px(ruleBody('main[data-view="home"]'), "max-width"), 1040);
    assert.match(
      css,
      /@media \(min-width: 800px\)[\s\S]*grid-template-columns: 1fr 1fr/,
    );
  });

  test("ingen animasjoner eller overganger", () => {
    assert.doesNotMatch(cssCode, /@keyframes|animation:|transition:/);
  });
});

describe("ingen eksterne ressurser (lokal SVG, systemfonter)", () => {
  test("HTML og CSS laster ingenting fra nett, og eneste url() er det lokale pubfotoet", () => {
    assert.doesNotMatch(html, /(?:src|href)=["']?(?:https?:)?\/\//);
    assert.doesNotMatch(html, /https?:\/\//);
    assert.doesNotMatch(cssCode, /https?:\/\/|@import|@font-face/);
    // Eneste url() er det lokale pubfotoet, uten skjema eller dobbel skråstrek.
    const urls = [...cssCode.matchAll(/url\(([^)]*)\)/g)].map((m) => m[1]);
    assert.deepEqual(urls, ['"img/pub.webp"']);
  });

  test("ikonkoden nevner bare SVG-navnerommet, aldri en adresse som hentes", () => {
    const urls = [...icons.matchAll(/https?:\/\/[^"'\s]+/g)].map((m) => m[0]);
    assert.deepEqual(urls, ["http://www.w3.org/2000/svg"]);
    const iconCode = icons.replace(/\/\/.*$/gm, "");
    assert.doesNotMatch(iconCode, /innerHTML|fetch\(|<img|new Image/);
  });

  test("systemfonter, ingen nedlastede fonter", () => {
    assert.match(css, /font-family:\s*system-ui/);
  });
});

describe("toppfelt og bunntekst (felles for alle visninger)", () => {
  test("toppfeltet er ravgult med svart logo, to snakkebobler, skillelinje og ordmerke", () => {
    assert.match(ruleBody(".site-header"), /background: var\(--accent\)/);
    assert.match(ruleBody(".site-header"), /color: var\(--ink-on-accent\)/);
    assert.equal((html.match(/class="bubble/g) ?? []).length, 2);
    assert.match(html, /class="divider"/);
    assert.match(html, /<span class="wordmark">PubQuiz<\/span>/);
    // Logoen er dekor: lenken har navn, grafikken er skjult for skjermleser.
    assert.match(html, /aria-label="PubQuiz, til forsiden"/);
    assert.match(html, /<svg[^>]*aria-hidden="true"/);
    assert.match(html, /href="#\/"/);
  });

  test("bunnteksten er «PubQuiz · 2026»", () => {
    assert.match(html, /<footer class="site-footer">PubQuiz · 2026<\/footer>/);
  });

  test("semantikk: header, main, footer og skjermleservarsling", () => {
    for (const tag of ["header", "main", "footer"]) {
      assert.match(html, new RegExp(`<${tag}[ >]`));
    }
    assert.match(html, /id="announce"[^>]*aria-live="polite"/);
    assert.match(html, /<html lang="nb">/);
  });
});

describe("pubfoto (kun forsiden)", () => {
  test("filen finnes, er WebP og er bare koblet til forsidens .hero", () => {
    const file = readFileSync(
      new URL("../public/img/pub.webp", import.meta.url),
    );
    assert.equal(file.subarray(0, 4).toString(), "RIFF");
    assert.equal(file.subarray(8, 12).toString(), "WEBP");
    assert.match(ruleBody(".hero"), /var\(--hero-image/);
    assert.equal(
      css.split("--hero-image").length - 1,
      2,
      "definert og brukt ett sted",
    );
    assert.doesNotMatch(
      readFileSync(new URL("../public/app.js", import.meta.url), "utf8"),
      /pub\.webp|<img/,
    );
  });
});
