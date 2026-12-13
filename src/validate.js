// Validering av spørsmålsbanken mot datakontrakten (docs/datakontrakt.md, FR-1, AD-2).
// Modulen kjenner verken HTTP eller database: data inn, resultat ut.

export const REQUIRED_FIELDS = [
  "id",
  "category",
  "difficulty",
  "question",
  "answer",
  "source_url",
];
export const DIFFICULTIES = [1, 2, 3];

const TEXT_FIELDS = ["id", "category", "question", "answer", "source_url"];

// Konservativ normalisering for duplikatkontroll (FR-1, S1-05 godkjent med justering):
// små bokstaver, trimmet, sammenslåtte mellomrom og fjernet setningstegnsetting.
// Bare tegnene i SENTENCE_PUNCTUATION fjernes, og bare når de ikke står mellom to
// bokstaver eller sifre. Meningsbærende tegn bevares: «C++», «C#», «3.5», «AC/DC»,
// «e-post», «50 %» og «Don't» endres ikke.
const SENTENCE_PUNCTUATION = ".,;:!?¡¿…\"'«»“”„‘’()[]{}";
const PUNCT = `[${SENTENCE_PUNCTUATION.replace(/[\]\\[]/g, "\\$&")}]`;
const STRIP_PUNCTUATION = new RegExp(
  `(?<![\\p{L}\\p{N}])${PUNCT}|${PUNCT}(?![\\p{L}\\p{N}])`,
  "gu",
);

export function normalizeQuestionText(text) {
  return text
    .toLowerCase()
    .replace(STRIP_PUNCTUATION, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function label(index, id) {
  const where = `Spørsmål nr. ${index + 1}`;
  return typeof id === "string" && id.trim() !== ""
    ? `${where} (id ${id.trim()})`
    : where;
}

// Validerer hele banken og returnerer alle feil. `questions` inneholder bare de seks
// feltene, trimmet, og er tom hvis det finnes én eller flere feil.
export function validateQuestions(data) {
  const errors = [];
  const add = (index, id, field, message) =>
    errors.push({
      index,
      id: typeof id === "string" ? id.trim() : undefined,
      field,
      message:
        index === null
          ? message
          : `${label(index, id)}, felt «${field}»: ${message}`,
    });

  if (!Array.isArray(data)) {
    add(
      null,
      undefined,
      null,
      "Toppnivået i spørsmålsbanken må være en array.",
    );
    return { ok: false, errors, questions: [] };
  }
  if (data.length === 0) {
    add(null, undefined, null, "Spørsmålsbanken er tom.");
    return { ok: false, errors, questions: [] };
  }

  const cleaned = [];
  const seenIds = new Map();
  const seenTexts = new Map();

  data.forEach((item, index) => {
    if (item === null || typeof item !== "object" || Array.isArray(item)) {
      add(index, undefined, "(hele objektet)", "må være et objekt.");
      return;
    }
    const id = item.id;
    let valid = true;

    for (const field of REQUIRED_FIELDS) {
      if (!Object.hasOwn(item, field)) {
        add(index, id, field, "mangler.");
        valid = false;
      }
    }
    for (const field of TEXT_FIELDS) {
      if (!Object.hasOwn(item, field)) continue;
      const value = item[field];
      if (typeof value !== "string") {
        add(
          index,
          id,
          field,
          `må være en streng, fikk ${JSON.stringify(value)}.`,
        );
        valid = false;
      } else if (value.trim() === "") {
        add(index, id, field, "kan ikke være tom.");
        valid = false;
      }
    }
    if (
      Object.hasOwn(item, "difficulty") &&
      !DIFFICULTIES.includes(item.difficulty)
    ) {
      add(
        index,
        id,
        "difficulty",
        `må være heltallet 1, 2 eller 3, fikk ${JSON.stringify(item.difficulty)}.`,
      );
      valid = false;
    }
    if (
      typeof item.source_url === "string" &&
      item.source_url.trim() !== "" &&
      !isHttpUrl(item.source_url.trim())
    ) {
      add(
        index,
        id,
        "source_url",
        "må være en gyldig URL som begynner med http:// eller https://.",
      );
      valid = false;
    }

    if (typeof id === "string" && id.trim() !== "") {
      const key = id.trim();
      if (seenIds.has(key)) {
        add(
          index,
          id,
          "id",
          `er lik id-en til spørsmål nr. ${seenIds.get(key) + 1}.`,
        );
        valid = false;
      } else {
        seenIds.set(key, index);
      }
    }
    if (typeof item.question === "string" && item.question.trim() !== "") {
      const key = normalizeQuestionText(item.question);
      if (seenTexts.has(key)) {
        add(
          index,
          id,
          "question",
          `har samme normaliserte tekst som spørsmål nr. ${seenTexts.get(key) + 1}.`,
        );
        valid = false;
      } else {
        seenTexts.set(key, index);
      }
    }

    if (valid) {
      // Ekstra felt ignoreres og lagres ikke (B-18).
      cleaned.push({
        id: item.id.trim(),
        category: item.category.trim(),
        difficulty: item.difficulty,
        question: item.question.trim(),
        answer: item.answer.trim(),
        source_url: item.source_url.trim(),
      });
    }
  });

  const ok = errors.length === 0;
  return { ok, errors, questions: ok ? cleaned : [] };
}

// Tolker filinnholdet som JSON og validerer det. Ugyldig JSON gir en forståelig feil.
export function parseAndValidate(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch (error) {
    return {
      ok: false,
      errors: [
        {
          index: null,
          field: null,
          message: `Spørsmålsbanken er ikke gyldig JSON: ${error.message}`,
        },
      ],
      questions: [],
    };
  }
  return validateQuestions(data);
}
