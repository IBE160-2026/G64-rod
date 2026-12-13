// Issue #10 (K05, K06): et utdatert asynkront svar skal ikke kunne endre visning,
// adresse eller fremdrift etter en nyere navigasjon. Deterministisk: svarene holdes
// tilbake og fullføres i den rekkefølgen testen bestemmer.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  createNavigation,
  loadPosition,
  progressKey,
  resolveQuestion,
} from "../public/quiz-client.js";

const quizOf = (code) => ({
  code,
  difficulty: 1,
  questions: Array.from({ length: 20 }, (_, i) => ({
    position: i + 1,
    id: `${code}-${i + 1}`,
    category: `Kategori ${code}`,
    question: `Spørsmål ${i + 1} i ${code}`,
  })),
});

function fakeStorage() {
  const data = new Map();
  return {
    data,
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => void data.set(key, String(value)),
  };
}

// Oppslag som holdes tilbake til testen fullfører dem. Flere oppslag på samme kode
// fullføres samlet.
function heldFetch() {
  const pending = new Map();
  const fetchQuiz = (code) =>
    new Promise((resolve, reject) => {
      pending.set(code, [...(pending.get(code) ?? []), { resolve, reject }]);
    });
  return {
    fetchQuiz,
    resolve: (code) =>
      pending.get(code).forEach((p) => p.resolve(quizOf(code))),
    reject: (code, error) => pending.get(code).forEach((p) => p.reject(error)),
  };
}

// Samme oppsett som route() og showQuestion i app.js: «screen» er det som vises.
function setup() {
  const navigation = createNavigation();
  const storage = fakeStorage();
  const held = heldFetch();
  const screen = { code: null, position: null, error: null };
  const open = async (code, requested) => {
    const isCurrent = navigation.begin();
    const result = await resolveQuestion({
      isCurrent,
      fetchQuiz: held.fetchQuiz,
      storage,
      code,
      requested,
    });
    if (result === null) return null;
    Object.assign(screen, {
      code: result.quiz?.code ?? null,
      position: result.position ?? null,
      error: result.error?.message ?? null,
    });
    return result;
  };
  return { storage, held, screen, open };
}

describe("utdaterte svar (issue #10)", () => {
  test("to oppslag fullført i motsatt rekkefølge: bare det nyeste vises og lagres", async () => {
    const { storage, held, screen, open } = setup();
    const first = open("ABC234", "1");
    const second = open("XYZ789", "1");
    // Det nyeste oppslaget fullføres først, deretter det gamle.
    held.resolve("XYZ789");
    const newest = await second;
    held.resolve("ABC234");
    const stale = await first;

    assert.equal(stale, null);
    assert.equal(newest.quiz.code, "XYZ789");
    assert.deepEqual(screen, { code: "XYZ789", position: 1, error: null });
    assert.equal(storage.getItem(progressKey("XYZ789")), "1");
    assert.equal(storage.getItem(progressKey("ABC234")), null);
  });

  test("svarene i vanlig rekkefølge gir samme resultat: det nyeste gjelder", async () => {
    const { storage, held, screen, open } = setup();
    const first = open("ABC234", "1");
    const second = open("XYZ789", "1");
    held.resolve("ABC234");
    held.resolve("XYZ789");
    assert.equal(await first, null);
    assert.equal((await second).quiz.code, "XYZ789");
    assert.equal(screen.code, "XYZ789");
    assert.equal(storage.getItem(progressKey("ABC234")), null);
  });

  test("et utdatert svar overskriver ikke lagret fremdrift for samme kode", async () => {
    const { storage, held, screen, open } = setup();
    storage.setItem(progressKey("ABC234"), "9");
    const old = open("ABC234", "3");
    const current = open("ABC234", "5");
    held.resolve("ABC234");
    // Begge oppslagene gjelder samme kode, så ett svar fullfører begge forespørslene.
    await Promise.all([old, current]);
    assert.equal(screen.position, 5);
    assert.equal(loadPosition(storage, "ABC234"), 5);
  });

  test("en utdatert feil vises ikke på den gjeldende visningen", async () => {
    const { held, screen, open } = setup();
    const first = open("ABC234", "1");
    const second = open("XYZ789", "1");
    held.resolve("XYZ789");
    await second;
    held.reject("ABC234", new Error("Vi fant ingen quiz med denne koden."));
    assert.equal(await first, null);
    assert.deepEqual(screen, { code: "XYZ789", position: 1, error: null });
  });

  test("en feil som er gjeldende, gis videre til visningen", async () => {
    const { held, screen, open } = setup();
    const only = open("ABC234");
    held.reject("ABC234", new Error("Vi fant ingen quiz med denne koden."));
    const result = await only;
    assert.equal(result.error.message, "Vi fant ingen quiz med denne koden.");
    assert.equal(screen.error, "Vi fant ingen quiz med denne koden.");
  });

  test("createNavigation: bare den siste navigasjonen er gjeldende", () => {
    const navigation = createNavigation();
    const a = navigation.begin();
    assert.equal(a(), true);
    const b = navigation.begin();
    assert.equal(a(), false);
    assert.equal(b(), true);
  });
});
