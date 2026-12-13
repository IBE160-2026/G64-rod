// Ren klientlogikk uten DOM, slik at den kan testes med node:test (issue #8).

// Etiketten for et nivå, slått opp i nivålisten fra /api/options.
export function levelLabel(difficulties, level) {
  return difficulties.find((d) => d.level === level)?.label ?? "";
}

// Oppretter quizen og knytter nivåetiketten til nivået serveren returnerte, ikke til
// nivået som er valgt i skjemaet når svaret kommer. Brukeren kan bytte nivå mens
// forespørselen venter (issue #8).
export async function createQuiz(post, body, difficulties) {
  const created = await post(body);
  return { ...created, label: levelLabel(difficulties, created.difficulty) };
}

// ---- S3: kode og fremdrift (K05, K06) ----

export const TOTAL_QUESTIONS = 20;
const CODE_PATTERN = /^[A-HJ-NP-Z2-9]{6}$/;

// Samme regler som serveren (src/quiz.js): trim og store bokstaver.
export function normalizeCode(input) {
  return typeof input === "string" ? input.trim().toUpperCase() : "";
}

// Meldingen fra EXPERIENCE.md for en ugyldig kode, eller null hvis koden kan slås opp.
export function codeError(code) {
  if (code === "") return "Skriv inn koden du har fått.";
  if (!CODE_PATTERN.test(code))
    return "Koden har seks tegn, bokstaver og tall.";
  return null;
}

// Fremdriften ligger bare i nettleseren, per fane, under pubquiz:<kode> (AD-8).
export const progressKey = (code) => `pubquiz:${code}`;

export function clampPosition(value, total = TOTAL_QUESTIONS) {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) return 1;
  return Math.min(n, total);
}

// Lagret posisjon, eller 1. Ugyldig innhold og utilgjengelig lagring gir 1.
export function loadPosition(storage, code, total = TOTAL_QUESTIONS) {
  try {
    return clampPosition(storage.getItem(progressKey(code)), total);
  } catch {
    return 1;
  }
}

export function savePosition(storage, code, position) {
  try {
    storage.setItem(progressKey(code), String(position));
  } catch {
    // Uten lagring starter en ny innlasting på spørsmål 1. Quizen virker likevel.
  }
}

// ---- Issue #10: utdaterte asynkrone svar ----

// Hver navigasjon får et nytt nummer og husker adressen den startet på. En operasjon
// er bare gjeldende hvis ingen nyere navigasjon er startet OG adressen fortsatt er den
// samme. Adressen kontrolleres fordi nettleseren behandler `hashchange` først etter at
// adressen er endret: i mellomtiden er nummeret ikke oppdatert ennå (issue #10).
// `currentHash` gir adressen akkurat nå, for eksempel () => location.hash.
export function createNavigation(currentHash = () => undefined) {
  let current = 0;
  return {
    begin() {
      const id = (current += 1);
      const hash = currentHash();
      return () => id === current && currentHash() === hash;
    },
  };
}

// Oppslag og fremdrift for spørsmålsvisningen. Gir null hvis navigasjonen er utdatert
// etter at oppslaget kom, uten at fremdriften er lagret. Ellers { quiz, position } eller
// { error } hvis oppslaget feilet.
export async function resolveQuestion({
  isCurrent,
  fetchQuiz,
  storage,
  code,
  requested,
}) {
  let quiz;
  try {
    quiz = await fetchQuiz(code);
  } catch (error) {
    return isCurrent() ? { error } : null;
  }
  if (!isCurrent()) return null;
  const total = quiz.questions.length || TOTAL_QUESTIONS;
  const position =
    requested === undefined
      ? loadPosition(storage, code, total)
      : clampPosition(requested, total);
  savePosition(storage, code, position);
  return { quiz, position, total };
}

// ---- S4: quizspiller og fasit (K07, K08) ----

// Kategoriene i en quiz, i rekkefølgen de først forekommer. Brukes av visning 3 etter ny
// innlasting, siden serveren ikke lagrer kategorivalget separat (S2-08, S4-01).
export function quizCategories(quiz) {
  return [...new Set(quiz.questions.map((q) => q.category))];
}

// Oppsummeringen «Middels · Geografi, Historie, Sport, Musikk». Uten nivåliste (for
// eksempel hvis /api/options feilet) vises bare kategoriene.
export function quizSummary(quiz, difficulties = []) {
  const label = levelLabel(difficulties, quiz.difficulty);
  const categories = quizCategories(quiz).join(", ");
  return label ? `${label} · ${categories}` : categories;
}

// Kilden som lenke med domenet som tekst (EXPERIENCE.md). Bare http og https får en
// klikkbar adresse. Alt annet vises som ren tekst, aldri som href.
export function sourceLink(url) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return {
        href: parsed.href,
        label: parsed.hostname.replace(/^www\./, ""),
      };
    }
  } catch {
    // Ugyldig adresse faller ned til ren tekst.
  }
  return { href: null, label: String(url) };
}

// Fasiten: én rad per spørsmål, i lagret rekkefølge (K08). Ingen sortering eller
// utvalg, slik at en test kan sammenligne rad for rad med de lagrede dataene.
export function answerRows(quiz) {
  return quiz.questions.map((q, i) => ({
    number: i + 1,
    id: q.id,
    question: q.question,
    answer: q.answer,
    source: q.source_url,
  }));
}

// Piltastene venstre og høyre er «Forrige» og «Neste» når fokus ikke står i et felt.
// Gir ny posisjon, eller null hvis tasten ikke skal håndteres (K07).
export function keyTarget(event, position, total) {
  if (event.defaultPrevented) return null;
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
    return null;
  }
  const tag = String(event.target?.tagName ?? "").toUpperCase();
  if (["INPUT", "TEXTAREA", "SELECT"].includes(tag)) return null;
  if (event.target?.isContentEditable) return null;
  if (event.key === "ArrowLeft" && position > 1) return position - 1;
  if (event.key === "ArrowRight" && position < total) return position + 1;
  return null;
}
