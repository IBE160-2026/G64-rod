// Hjelpere for fargekontrollene: WCAG-kontrast og en enkel CSS-leser som finner hvilken
// fargevariabel en velger faktisk bruker. Ikke en full kaskade (ingen spesifisitet): den
// siste regelen som nevner velgeren og egenskapen vinner. Det holder for styles.css, som
// ikke overstyrer farger med mer spesifikke regler enn de tabellen i kontrast.test.js nevner.

export function luminance(hex) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const normalize = (selector) => selector.trim().replace(/\s+/g, " ");

// Regler i dokumentrekkefølge. @media-regler flates ut (innholdet gjelder da uansett bredde,
// som er det strengeste for kontrast). Kommentarer fjernes.
export function parseRules(css) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const rules = [];
  for (const m of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selectors = m[1]
      .trim()
      .replace(/^@media[^{]*$/, "")
      .split(",")
      .map(normalize)
      .filter(Boolean);
    if (selectors.length === 0) continue;
    const declarations = m[2]
      .split(";")
      .map((d) => d.trim())
      .filter(Boolean)
      .map((d) => {
        const i = d.indexOf(":");
        return [d.slice(0, i).trim(), d.slice(i + 1).trim()];
      });
    rules.push({ selectors, declarations });
  }
  return rules;
}

// Fargevariabelen en velger bruker for en av egenskapene, for eksempel
// token(rules, ".answer", ["color"]) → "accent". Kaster hvis ingen regel setter den.
export function token(rules, selector, properties) {
  let found = null;
  for (const rule of rules) {
    if (!rule.selectors.includes(selector)) continue;
    for (const [property, value] of rule.declarations) {
      if (!properties.includes(property)) continue;
      // Siste var(--navn) i verdien: «1px solid var(--accent)» og «inset 0 0 0 1px var(--accent)».
      const names = [...value.matchAll(/var\(--([a-z-]+)\)/g)].map((m) => m[1]);
      if (names.length > 0) found = names.at(-1);
    }
  }
  if (found === null) {
    throw new Error(
      `${selector} har ingen ${properties.join("/")} med var(--…)`,
    );
  }
  return found;
}

// Alle deklarasjoner som setter en farge fra paletten: [velger, egenskap, variabel].
const COLOR_PROPERTIES =
  /^(color|background|background-color|border|border-color|border-bottom|outline|outline-color|fill|stroke|box-shadow)$/;
export function colorDeclarations(rules) {
  const found = [];
  for (const rule of rules) {
    for (const [property, value] of rule.declarations) {
      if (!COLOR_PROPERTIES.test(property) || property.startsWith("--"))
        continue;
      const names = [...value.matchAll(/var\(--([a-z-]+)\)/g)]
        .map((m) => m[1])
        .filter((n) => !n.startsWith("radius") && n !== "hero-image");
      if (names.length === 0) continue;
      for (const selector of rule.selectors) {
        found.push([selector, property, names.at(-1)]);
      }
    }
  }
  return found;
}
