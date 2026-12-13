// K02 og FR-2: dekning og valgbarhet.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  coverage,
  formatCoverage,
  MIN_CATEGORIES_PER_DIFFICULTY,
  MIN_QUESTIONS_PER_CATEGORY,
  QUESTIONS_PER_QUIZ,
  selectableCategories,
  usableDifficulties,
} from "../src/quiz.js";
import { loadFixture, makeQuestions } from "./helpers.js";

test("tersklene er navngitte konstanter", () => {
  assert.equal(MIN_QUESTIONS_PER_CATEGORY, 5);
  assert.equal(MIN_CATEGORIES_PER_DIFFICULTY, 4);
  assert.equal(QUESTIONS_PER_QUIZ, 20);
});

describe("valgbar kategori (minst fem spørsmål på nivået)", () => {
  const bank = [
    ...makeQuestions("Fire", 1, 4),
    ...makeQuestions("Fem", 1, 5),
    ...makeQuestions("Seks", 1, 6),
  ];
  test("fire er ikke valgbar, fem og seks er valgbare", () => {
    assert.deepEqual(selectableCategories(bank, 1), ["Fem", "Seks"]);
  });
  test("spørsmål på andre nivåer teller ikke", () => {
    const mixed = [
      ...makeQuestions("Fire", 1, 4),
      ...makeQuestions("Fire", 2, 6),
    ];
    assert.deepEqual(selectableCategories(mixed, 1), []);
    assert.deepEqual(selectableCategories(mixed, 2), ["Fire"]);
  });
});

describe("brukbart nivå (minst fire valgbare kategorier)", () => {
  test("tre valgbare kategorier gir ikke brukbart nivå", () => {
    const bank = ["A", "B", "C"].flatMap((c) => makeQuestions(c, 2, 5));
    assert.deepEqual(usableDifficulties(bank), []);
  });
  test("fire valgbare kategorier gir brukbart nivå", () => {
    const bank = ["A", "B", "C", "D"].flatMap((c) => makeQuestions(c, 2, 5));
    assert.deepEqual(usableDifficulties(bank), [2]);
  });
  test("tre valgbare og én med fire spørsmål gir ikke brukbart nivå", () => {
    const bank = [
      ...["A", "B", "C"].flatMap((c) => makeQuestions(c, 3, 5)),
      ...makeQuestions("D", 3, 4),
    ];
    assert.deepEqual(usableDifficulties(bank), []);
  });
});

describe("fixture", () => {
  const bank = loadFixture();
  test("dekningsmatrisen teller per kategori og nivå", () => {
    const { categories, counts } = coverage(bank);
    assert.equal(categories.length, 5);
    assert.deepEqual(counts["Testkategori E"], { 1: 6, 2: 4, 3: 6 });
    assert.deepEqual(counts["Testkategori D"], { 1: 5, 2: 5, 3: 4 });
  });
  test("valgbare kategorier per nivå", () => {
    assert.equal(selectableCategories(bank, 1).length, 5);
    assert.equal(selectableCategories(bank, 2).length, 4);
    assert.deepEqual(selectableCategories(bank, 3), [
      "Testkategori A",
      "Testkategori B",
      "Testkategori C",
      "Testkategori E",
    ]);
    assert.deepEqual(usableDifficulties(bank), [1, 2, 3]);
  });
  test("matrisen for loggen viser kategorier, antall og ikke-valgbare celler", () => {
    const text = formatCoverage(bank);
    assert.match(text, /Testkategori E\s+\| 6\s+\| 4 \(ikke valgbar\)\s+\| 6/);
    assert.match(text, /Valgbare kategorier\s+\| 5\s+\| 4\s+\| 4/);
  });
  test("matrisen markerer nivå som ikke er brukbart", () => {
    const text = formatCoverage(
      ["A", "B", "C"].flatMap((c) => makeQuestions(c, 1, 5)),
    );
    assert.match(text, /3\s+\(nivå ikke brukbart\)|3 \(nivå ikke brukbart\)/);
  });
});
