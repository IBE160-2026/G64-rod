// K07: kontrast etter WCAG 2.1 AA, beregnet fra fargene i DESIGN.md. Testen sjekker også
// at styles.css bruker de samme fargene, slik at dokumentet og koden ikke driver fra hverandre.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, test } from "node:test";

const design = readFileSync(
  new URL(
    "../_bmad-output/planning-artifacts/ux-designs/ux-PubQuiz-2026-12-13/DESIGN.md",
    import.meta.url,
  ),
  "utf8",
);
const css = readFileSync(
  new URL("../public/styles.css", import.meta.url),
  "utf8",
);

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

describe("fargene (K07, WCAG 2.1 AA)", () => {
  test("styles.css bruker fargene fra DESIGN.md", () => {
    for (const [name, value] of Object.entries(designColors)) {
      assert.equal(cssColors[name], value, name);
    }
    assert.ok(Object.keys(designColors).length >= 7);
  });

  const c = designColors;
  const text = [
    ["ink-primary", "surface-base"],
    ["surface-base", "ink-primary"],
    ["ink-primary", "surface-raised"],
    ["ink-secondary", "surface-base"],
    ["ink-secondary", "surface-raised"],
    ["error", "surface-base"],
    ["surface-base", "ink-primary"],
  ];
  for (const [fg, bg] of text) {
    test(`tekst ${fg} på ${bg} er minst 4,5:1`, () => {
      const ratio = contrast(c[fg], c[bg]);
      assert.ok(ratio >= 4.5, `${ratio.toFixed(2)}`);
    });
  }

  test("fokusring (mørkegrønn) mot bakgrunnene er minst 3:1", () => {
    for (const bg of ["surface-base", "surface-raised"]) {
      assert.ok(contrast(c["ink-primary"], c[bg]) >= 3);
    }
  });

  test("gull mot mørkegrønn (fremdriftsfyll, valgt markering) er minst 3:1", () => {
    assert.ok(contrast(c.accent, c["ink-primary"]) >= 3);
  });

  test("gull på krem brukes ikke til tekst, fokus eller grenser", () => {
    assert.ok(contrast(c.accent, c["surface-base"]) < 3);
    const uses = css.split("\n").filter((l) => l.includes("var(--accent)"));
    assert.deepEqual(
      uses.map((l) => l.trim()),
      [
        "box-shadow: inset 6px 0 0 var(--accent);",
        "background: var(--accent);",
      ],
    );
    assert.doesNotMatch(css, /outline[^;]*var\(--accent\)/);
  });

  test("synlig fokus på lenker, knapper og felt: 3 px ring", () => {
    assert.match(
      css,
      /a:focus-visible,\s*button:focus-visible,\s*input:focus-visible\s*\{\s*outline: 3px solid var\(--ink-primary\)/,
    );
  });
});
