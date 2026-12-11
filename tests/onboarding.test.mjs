import assert from "node:assert/strict";
import test from "node:test";
import {
  emptyAnswers,
  updateAnswers,
  getSteps,
  validateStep,
  firstInvalidStep,
  isUnderage,
  eligibleHabits,
  makeJourney,
  habitCatalog,
} from "../lib/preview/onboarding.ts";

function profile(patch = {}) {
  return {
    ...emptyAnswers(),
    goal: "constancia",
    categories: ["bem-estar", "leitura"],
    age: "28",
    days: [0, 2],
    minutes: "10",
    occupation: "sentado",
    currentTraining: "0",
    accepted: ["pausar", "ler"],
    obstacle: "tempo",
    ...patch,
  };
}
const movement = {
  categories: ["treinos"],
  goal: "movimento",
  accepted: ["caminhar"],
  experience: "iniciante",
  location: "ar-livre",
  limitation: "nenhuma",
};
const food = {
  categories: ["alimentacao"],
  goal: "alimentacao",
  accepted: ["planejar", "cozinhar"],
  mealTime: "20",
  foodDifficulty: "planejamento",
};

test("five shared steps become six or seven only for the selected branches", () => {
  const a = profile();
  assert.deepEqual(getSteps(a), [
    "objetivo",
    "perfil",
    "rotina",
    "preferencias",
    "revisao",
  ]);
  assert.equal(getSteps(profile(movement)).length, 6);
  assert.equal(getSteps(profile(food)).length, 6);
  assert.equal(
    getSteps(profile({ categories: ["treinos", "alimentacao"] })).length,
    7,
  );
});

test("removing branches discards dependent answers and hidden activity preferences", () => {
  const a = profile({
    ...movement,
    ...food,
    categories: ["treinos", "alimentacao", "leitura"],
    accepted: ["caminhar", "cozinhar", "ler"],
    avoided: ["academia"],
    equipment: ["pesos"],
  });
  const next = updateAnswers(a, { categories: ["leitura"] });
  for (const key of [
    "experience",
    "location",
    "limitation",
    "mealTime",
    "foodDifficulty",
  ])
    assert.equal(next[key], "");
  assert.deepEqual(next.equipment, []);
  assert.deepEqual(next.accepted, ["ler"]);
  assert.deepEqual(next.avoided, []);
  assert.equal(validateStep("preferencias", next).accepted, undefined);
  assert.equal(updateAnswers(a, { location: "casa" }).equipment.length, 0);
});

test("adult age, optional measurements and BF method validate independently", () => {
  const a = profile();
  assert.deepEqual(validateStep("perfil", a), {});
  for (const age of ["", "17", "-1", "28.5", "121", "NaN"])
    assert.ok(validateStep("perfil", { ...a, age }).age, age);
  assert.equal(isUnderage({ ...a, age: "17" }), true);
  assert.equal(isUnderage({ ...a, age: "18" }), false);
  assert.equal(isUnderage({ ...a, age: "" }), false);
  assert.ok(validateStep("perfil", { ...a, bodyFat: "20" }).bodyFatMethod);
  assert.deepEqual(
    validateStep("perfil", { ...a, bodyFat: "20", bodyFatMethod: "nao-sei" }),
    {},
  );
  for (const bodyFat of ["0", "100", "-1", "Infinity"])
    assert.ok(
      validateStep("perfil", { ...a, bodyFat, bodyFatMethod: "outro" }).bodyFat,
    );
  for (const weight of ["-10", "0", "NaN"])
    assert.ok(validateStep("perfil", { ...a, weight }).weight);
  assert.equal(
    updateAnswers(
      { ...a, bodyFat: "20", bodyFatMethod: "outro" },
      { bodyFat: "" },
    ).bodyFatMethod,
    "",
  );
});

test("invalid or incomplete profiles cannot produce suggestions", () => {
  assert.equal(firstInvalidStep(emptyAnswers()), "objetivo");
  assert.deepEqual(makeJourney(profile({ age: "17" })), []);
  for (const patch of [
    { days: [] },
    { minutes: "0" },
    { currentTraining: "" },
    { currentTraining: "8" },
    { accepted: [] },
    { categories: [] },
  ]) {
    assert.ok(firstInvalidStep(profile(patch)));
    assert.equal(eligibleHabits(profile(patch)).length, 0);
  }
});

test("the twelve unique fixtures cover all four existing categories", () => {
  assert.equal(habitCatalog.length, 12);
  assert.equal(new Set(habitCatalog.map((h) => h.id)).size, 12);
  for (const category of ["treinos", "alimentacao", "leitura", "bem-estar"])
    assert.equal(habitCatalog.filter((h) => h.category === category).length, 3);
});

test("beginner movement respects selected activity, location and available time", () => {
  const a = profile({ ...movement, minutes: "5" });
  assert.equal(firstInvalidStep(a), undefined);
  assert.deepEqual(
    eligibleHabits(a).map((h) => h.id),
    ["caminhada"],
  );
  assert.deepEqual(makeJourney(a), [{ habitId: "caminhada", days: [0, 2] }]);
  assert.equal(eligibleHabits({ ...a, location: "casa" }).length, 0);
});

test("existing gym participation is distinct from starting exercise", () => {
  const a = profile({
    ...movement,
    accepted: ["academia"],
    location: "academia",
    experience: "regular",
    currentTraining: "3",
  });
  assert.deepEqual(
    eligibleHabits(a).map((h) => h.id),
    ["treino-registro"],
  );
  assert.equal(eligibleHabits({ ...a, experience: "iniciante" }).length, 0);
  assert.equal(eligibleHabits({ ...a, currentTraining: "0" }).length, 0);
});

test("food selection respects both activity time and preparation time", () => {
  const a = profile({ ...food, minutes: "30" });
  assert.equal(firstInvalidStep(a), undefined);
  assert.equal(eligibleHabits(a)[0].id, "refeicao-planejada");
  assert.equal(eligibleHabits(a).length, 3);
  assert.equal(
    eligibleHabits({ ...a, mealTime: "5" }).some(
      (h) => h.activity === "cozinhar",
    ),
    false,
  );
  assert.equal(eligibleHabits({ ...a, minutes: "5" }).length, 1);
});

test("explicit exclusions and effort limits override objective priority", () => {
  const a = profile({
    ...movement,
    categories: ["treinos", "bem-estar"],
    accepted: ["caminhar", "pausar"],
    limitation: "evitar-esforco",
  });
  assert.ok(eligibleHabits(a).length);
  assert.equal(
    eligibleHabits(a).some((h) => h.category === "treinos"),
    false,
  );
  assert.equal(eligibleHabits({ ...a, avoided: ["pausar"] }).length, 0);
});

test("combined paths rank the main objective first without using body measurements", () => {
  const a = profile({
    ...movement,
    ...food,
    categories: ["treinos", "alimentacao"],
    accepted: ["caminhar", "planejar", "cozinhar"],
    minutes: "30",
    goal: "movimento",
  });
  assert.equal(firstInvalidStep(a), undefined);
  assert.equal(eligibleHabits(a)[0].category, "treinos");
  assert.equal(
    eligibleHabits({ ...a, goal: "alimentacao" })[0].category,
    "alimentacao",
  );
  assert.deepEqual(
    makeJourney(a),
    makeJourney({
      ...a,
      weight: "110",
      height: "190",
      bodyFat: "30",
      bodyFatMethod: "bioimpedancia",
    }),
  );
  const journey = makeJourney(a);
  assert.equal(journey.length, 3);
  journey[0].days.push(5);
  assert.deepEqual(a.days, [0, 2]);
  assert.deepEqual(journey[1].days, [0, 2]);
});

test("well-being and reading work without either physical or food questionnaires", () => {
  const a = profile({ goal: "bem-estar" });
  assert.equal(firstInvalidStep(a), undefined);
  assert.equal(makeJourney(a).length, 3);
  assert.ok(
    eligibleHabits(a).every((h) =>
      ["leitura", "bem-estar"].includes(h.category),
    ),
  );
});

test("a valid profile can deliberately have no compatible suggestions", () => {
  const a = profile({
    ...food,
    accepted: ["cozinhar"],
    minutes: "5",
    mealTime: "5",
  });
  assert.equal(firstInvalidStep(a), undefined);
  assert.deepEqual(makeJourney(a), []);
});
