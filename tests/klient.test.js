// Issue #8 (K03, K04): kodevisningen skal vise nivået serveren returnerte, også når
// brukeren bytter nivå mens POST /api/quizzes venter.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createQuiz, levelLabel } from "../public/quiz-client.js";

const difficulties = [
  { level: 1, label: "Lett" },
  { level: 2, label: "Middels" },
  { level: 3, label: "Vanskelig" },
];

test("nivåbytte mens forespørselen venter endrer ikke nivået i kodevisningen", async () => {
  // Skjematilstand som i showSetup: Lett er valgt når «Godt og blandet» trykkes.
  const state = { level: 1 };
  let resolvePost;
  const sent = [];
  const post = (body) => {
    sent.push(body);
    return new Promise((resolve) => (resolvePost = resolve));
  };

  const pending = createQuiz(
    post,
    { difficulty: state.level, mixed: true },
    difficulties,
  );
  // Brukeren bytter til Middels før svaret kommer.
  state.level = 2;
  resolvePost({
    code: "ABC234",
    difficulty: 1,
    categories: ["Geografi", "Historie", "Sport", "Musikk"],
  });
  const created = await pending;

  assert.deepEqual(sent, [{ difficulty: 1, mixed: true }]);
  assert.equal(created.difficulty, 1);
  assert.equal(created.label, "Lett");
  assert.notEqual(created.label, levelLabel(difficulties, state.level));
  assert.deepEqual(created.categories, [
    "Geografi",
    "Historie",
    "Sport",
    "Musikk",
  ]);
});

test("etiketten følger serverens difficulty for alle nivåer", async () => {
  for (const { level, label } of difficulties) {
    const created = await createQuiz(
      async () => ({ code: "ABC234", difficulty: level, categories: [] }),
      { difficulty: 1, mixed: true },
      difficulties,
    );
    assert.equal(created.label, label);
  }
});

test("feil fra forespørselen sendes videre uten etikett", async () => {
  await assert.rejects(
    createQuiz(
      async () => {
        throw new Error("Velg fire kategorier først.");
      },
      { difficulty: 1, categories: [] },
      difficulties,
    ),
    /Velg fire kategorier først\./,
  );
});
