// Lokale SVG-ikoner (DESIGN.md). Ingen eksterne ressurser. Ikonene er dekor: aria-hidden,
// og betydningen står alltid i teksten ved siden av. Bygges med createElementNS, aldri
// innerHTML (arkitektur, konvensjoner).
const SVG_NS = "http://www.w3.org/2000/svg";

// Linjeikoner på 24 × 24, tegnet med currentColor. «c» er sirkler: [cx, cy, r].
const CATEGORY_ICONS = {
  Geografi: {
    d: ["M3 12h18", "M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18"],
    c: [[12, 12, 9]],
  },
  Historie: {
    d: [
      "M6 3h12",
      "M6 21h12",
      "M7 3c0 5 5 6 5 9s-5 4-5 9",
      "M17 3c0 5-5 6-5 9s5 4 5 9",
    ],
  },
  Musikk: {
    d: ["M9 18V5l11-2v13"],
    c: [
      [6, 18, 3],
      [17, 16, 3],
    ],
  },
  Sport: {
    d: ["M3 12h18", "M12 3c3 3 3 15 0 18", "M12 3c-3 3-3 15 0 18"],
    c: [[12, 12, 9]],
  },
  Litteratur: {
    d: [
      "M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z",
      "M6.5 17H20v4H6.5A2.5 2.5 0 0 1 4 19.5",
    ],
  },
  Filmregissører: {
    d: [
      "M4 10h16v10H4z",
      "M4 10l-.8-4.3 15.7-3.2.9 4.3",
      "M8 6.8l2 3.2",
      "M13 5.7l2 3.2",
    ],
  },
};

// Ikoner som ikke hører til en kategori. Ligger adskilt, så et kategorinavn som «check» eller
// «fallback» ikke gir dem.
const INTERNAL_ICONS = {
  // Ukjent kategori: spørsmålstegn i en sirkel.
  fallback: {
    d: ["M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.1 1-1.1 1.8", "M12 17v.01"],
    c: [[12, 12, 9]],
  },
  // Hake i en sirkel, øverst på kodevisningen.
  check: { d: ["M7.5 12.5l3 3 6-6"], c: [[12, 12, 9]] },
};

function draw(spec, className) {
  const svg = document.createElementNS(SVG_NS, "svg");
  const attrs = {
    class: className,
    viewBox: "0 0 24 24",
    width: "24",
    height: "24",
    "aria-hidden": "true",
    focusable: "false",
  };
  for (const [key, value] of Object.entries(attrs)) {
    svg.setAttribute(key, value);
  }
  for (const [cx, cy, r] of spec.c ?? []) {
    const circle = document.createElementNS(SVG_NS, "circle");
    circle.setAttribute("cx", String(cx));
    circle.setAttribute("cy", String(cy));
    circle.setAttribute("r", String(r));
    svg.append(circle);
  }
  for (const d of spec.d) {
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", d);
    svg.append(path);
  }
  return svg;
}

// Ikon for en kategori. Kategorinavn er fri tekst (datakontrakten), så bare egne nøkler i
// tabellen gir et eget ikon. Alt annet, også arvede navn som «__proto__», «constructor» og
// «toString», gir reserveikonet (issue #13).
export function icon(name, className = "icon") {
  const spec = Object.hasOwn(CATEGORY_ICONS, name)
    ? CATEGORY_ICONS[name]
    : INTERNAL_ICONS.fallback;
  return draw(spec, className);
}

// Hake i en sirkel, øverst på kodevisningen.
export function checkIcon(className = "icon") {
  return draw(INTERNAL_ICONS.check, className);
}
