// Local demonstration only. No prescriptions, remote inference or persistence.
import type { ChallengeCategory } from "./categories";

export type Goal = "constancia" | "movimento" | "alimentacao" | "bem-estar";
export type Activity =
  | "caminhar"
  | "academia"
  | "movimento-livre"
  | "cozinhar"
  | "planejar"
  | "ler"
  | "pausar";
export type Step =
  | "objetivo"
  | "perfil"
  | "rotina"
  | "movimento"
  | "alimentacao"
  | "preferencias"
  | "revisao";
export type Answers = {
  goal: Goal | "";
  categories: ChallengeCategory[];
  age: string;
  weight: string;
  height: string;
  bodyFat: string;
  bodyFatMethod: string;
  days: number[];
  minutes: string;
  occupation: string;
  currentTraining: string;
  experience: string;
  location: string;
  equipment: string[];
  limitation: string;
  mealTime: string;
  foodDifficulty: string;
  accepted: Activity[];
  avoided: Activity[];
  obstacle: string;
};
export type FieldErrors = Partial<Record<keyof Answers, string>>;
export type Habit = {
  id: string;
  category: ChallengeCategory;
  title: string;
  description: string;
  minutes: number;
  activity: Activity;
  location?: string;
  equipment?: string;
  experienced?: boolean;
  obstacles: string[];
};
export type Suggestion = { habitId: string; days: number[] };

export const goalOptions = [
  {
    value: "constancia",
    label: "Criar constância",
    detail: "Encontrar pequenos compromissos que cabem na minha semana.",
  },
  {
    value: "movimento",
    label: "Movimentar-me mais",
    detail: "Dar espaço ao movimento ou acompanhar os treinos que já faço.",
  },
  {
    value: "alimentacao",
    label: "Organizar a alimentação",
    detail: "Preparar a rotina, as compras e o momento das refeições.",
  },
  {
    value: "bem-estar",
    label: "Cuidar do bem-estar",
    detail: "Reservar tempo para ler, fazer pausas e desacelerar.",
  },
] as const;
export const categoryOptions = [
  { value: "treinos", label: "Movimento e treinos" },
  { value: "alimentacao", label: "Alimentação" },
  { value: "leitura", label: "Leitura" },
  { value: "bem-estar", label: "Bem-estar" },
] as const;
export const activityOptions = [
  { value: "caminhar", label: "Caminhar", category: "treinos" },
  { value: "academia", label: "Academia", category: "treinos" },
  { value: "movimento-livre", label: "Movimento em casa", category: "treinos" },
  { value: "cozinhar", label: "Preparar refeições", category: "alimentacao" },
  { value: "planejar", label: "Organizar compras", category: "alimentacao" },
  { value: "ler", label: "Ler", category: "leitura" },
  { value: "pausar", label: "Fazer pausas", category: "bem-estar" },
] as const;
export const dayNames = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
export const stepNames: Record<Step, string> = {
  objetivo: "Seu objetivo",
  perfil: "Seu perfil",
  rotina: "Sua rotina",
  movimento: "Movimento",
  alimentacao: "Alimentação",
  preferencias: "Preferências",
  revisao: "Revisão",
};
export const obstacleOptions = [
  { value: "tempo", label: "Falta de tempo" },
  { value: "organizacao", label: "Organização da rotina" },
  { value: "motivacao", label: "Manter a motivação" },
  { value: "recursos", label: "Acesso a recursos" },
] as const;
export function emptyAnswers(): Answers {
  return {
    goal: "",
    categories: [],
    age: "",
    weight: "",
    height: "",
    bodyFat: "",
    bodyFatMethod: "",
    days: [],
    minutes: "",
    occupation: "",
    currentTraining: "",
    experience: "",
    location: "",
    equipment: [],
    limitation: "",
    mealTime: "",
    foodDifficulty: "",
    accepted: [],
    avoided: [],
    obstacle: "",
  };
}
export function getSteps(a: Answers): Step[] {
  return [
    "objetivo",
    "perfil",
    "rotina",
    ...(a.categories.includes("treinos") ? ["movimento" as const] : []),
    ...(a.categories.includes("alimentacao") ? ["alimentacao" as const] : []),
    "preferencias",
    "revisao",
  ];
}
export function activitiesFor(a: Answers) {
  return activityOptions.filter((option) =>
    a.categories.includes(option.category),
  );
}
// Changing a branch drops its dependent answers, including hidden preferences.
export function updateAnswers(
  current: Answers,
  patch: Partial<Answers>,
): Answers {
  const a = { ...current, ...patch };
  if (!a.categories.includes("treinos"))
    Object.assign(a, {
      experience: "",
      location: "",
      equipment: [],
      limitation: "",
    });
  if (!a.categories.includes("alimentacao"))
    Object.assign(a, { mealTime: "", foodDifficulty: "" });
  if (patch.location !== undefined && patch.location !== current.location)
    a.equipment = [];
  if (!a.bodyFat) a.bodyFatMethod = "";
  const relevant = activitiesFor(a).map((o) => o.value as Activity);
  a.accepted = a.accepted.filter((v) => relevant.includes(v));
  a.avoided = a.avoided.filter(
    (v) => relevant.includes(v) && !a.accepted.includes(v),
  );
  return a;
}
export function isUnderage(a: Answers) {
  return (
    a.age.trim() !== "" &&
    Number.isInteger(Number(a.age)) &&
    Number(a.age) >= 0 &&
    Number(a.age) < 18
  );
}
export function validateStep(step: Step, a: Answers): FieldErrors {
  const e: FieldErrors = {};
  if (step === "objetivo") {
    if (!goalOptions.some((o) => o.value === a.goal))
      e.goal = "Escolha sua prioridade.";
    if (!a.categories.length)
      e.categories = "Escolha pelo menos uma categoria.";
  }
  if (step === "perfil") {
    if (
      !a.age.trim() ||
      !Number.isInteger(Number(a.age)) ||
      Number(a.age) < 18 ||
      Number(a.age) > 120
    )
      e.age = isUnderage(a)
        ? "Esta demonstração está disponível apenas para pessoas a partir de 18 anos."
        : "Informe uma idade entre 18 e 120 anos.";
    for (const key of ["weight", "height", "bodyFat"] as const) {
      if (
        a[key].trim() &&
        (!Number.isFinite(Number(a[key])) ||
          Number(a[key]) <= 0 ||
          (key === "bodyFat" && Number(a[key]) >= 100))
      )
        e[key] =
          key === "bodyFat"
            ? "Informe um percentual maior que 0 e menor que 100."
            : "Informe um número positivo ou deixe em branco.";
    }
    if (
      a.bodyFat &&
      !["bioimpedancia", "adipometro", "outro", "nao-sei"].includes(
        a.bodyFatMethod,
      )
    )
      e.bodyFatMethod = "Selecione como esse valor foi obtido.";
  }
  if (step === "rotina") {
    if (
      !a.days.length ||
      a.days.some((d) => !Number.isInteger(d) || d < 0 || d > 6)
    )
      e.days = "Escolha pelo menos um dia.";
    if (!["5", "10", "20", "30"].includes(a.minutes))
      e.minutes = "Escolha o tempo disponível.";
    if (!["sentado", "ativo", "misto"].includes(a.occupation))
      e.occupation = "Selecione como costuma ser sua rotina.";
    if (
      !a.currentTraining.trim() ||
      !Number.isInteger(Number(a.currentTraining)) ||
      Number(a.currentTraining) < 0 ||
      Number(a.currentTraining) > 7
    )
      e.currentTraining = "Informe de 0 a 7 dias por semana.";
  }
  if (step === "movimento") {
    if (!["iniciante", "retorno", "regular"].includes(a.experience))
      e.experience = "Selecione seu momento atual.";
    if (!["casa", "academia", "ar-livre"].includes(a.location))
      e.location = "Escolha onde pretende se movimentar.";
    if (!["nenhuma", "evitar-esforco"].includes(a.limitation))
      e.limitation = "Informe se deseja evitar esforço físico.";
  }
  if (step === "alimentacao") {
    if (!["5", "10", "20", "30"].includes(a.mealTime))
      e.mealTime = "Escolha o tempo disponível para preparar refeições.";
    if (!["planejamento", "compras", "preparo"].includes(a.foodDifficulty))
      e.foodDifficulty = "Escolha o que gostaria de organizar.";
  }
  if (step === "preferencias") {
    if (!a.accepted.length)
      e.accepted = "Escolha pelo menos uma atividade que gostaria de fazer.";
    if (!obstacleOptions.some((o) => o.value === a.obstacle))
      e.obstacle = "Escolha a principal dificuldade.";
  }
  return e;
}
export function firstInvalidStep(a: Answers): Step | undefined {
  return getSteps(a).find((s) => Object.keys(validateStep(s, a)).length > 0);
}

export const habitCatalog: Habit[] = [
  {
    id: "caminhada",
    category: "treinos",
    title: "Um momento para caminhar",
    description:
      "Reserve um momento para uma caminhada no seu ritmo, se essa atividade já é adequada para você.",
    minutes: 5,
    activity: "caminhar",
    location: "ar-livre",
    obstacles: ["tempo", "motivacao", "recursos"],
  },
  {
    id: "treino-registro",
    category: "treinos",
    title: "Registre o treino que você já faz",
    description:
      "Nos dias em que já treina, marque sua participação. A proposta acompanha sua rotina, sem definir exercícios.",
    minutes: 5,
    activity: "academia",
    location: "academia",
    experienced: true,
    obstacles: ["motivacao", "organizacao"],
  },
  {
    id: "movimento-casa",
    category: "treinos",
    title: "Separe seu momento de movimento",
    description:
      "Organize um espaço e registre uma atividade em casa que você já conhece e pode realizar.",
    minutes: 5,
    activity: "movimento-livre",
    location: "casa",
    obstacles: ["tempo", "recursos"],
  },
  {
    id: "refeicao-planejada",
    category: "alimentacao",
    title: "Planeje uma refeição da semana",
    description:
      "Escolha uma refeição que costuma fazer e anote o que precisa para prepará-la.",
    minutes: 5,
    activity: "planejar",
    obstacles: ["tempo", "organizacao"],
  },
  {
    id: "lista-compras",
    category: "alimentacao",
    title: "Organize sua lista de compras",
    description:
      "Confira o que já tem e faça uma lista para uma refeição que você escolheu.",
    minutes: 10,
    activity: "planejar",
    obstacles: ["organizacao", "recursos"],
  },
  {
    id: "refeicao-preparo",
    category: "alimentacao",
    title: "Prepare uma refeição conhecida",
    description:
      "Reserve um momento para preparar uma receita que já faz parte da sua rotina e respeita suas restrições.",
    minutes: 20,
    activity: "cozinhar",
    obstacles: ["motivacao", "organizacao"],
  },
  {
    id: "leitura-momento",
    category: "leitura",
    title: "Abra espaço para a leitura",
    description:
      "Escolha algo que gostaria de ler e reserve um pequeno intervalo, sem meta de páginas.",
    minutes: 5,
    activity: "ler",
    obstacles: ["tempo", "motivacao"],
  },
  {
    id: "leitura-preparo",
    category: "leitura",
    title: "Deixe sua próxima leitura à mão",
    description:
      "Separe o livro ou texto e escolha em que momento pretende retomá-lo.",
    minutes: 5,
    activity: "ler",
    obstacles: ["organizacao", "recursos"],
  },
  {
    id: "leitura-ideia",
    category: "leitura",
    title: "Guarde uma ideia da sua leitura",
    description:
      "Depois de ler, anote uma frase com suas próprias palavras sobre o que chamou sua atenção.",
    minutes: 10,
    activity: "ler",
    obstacles: ["motivacao"],
  },
  {
    id: "pausa",
    category: "bem-estar",
    title: "Faça uma pausa na rotina",
    description:
      "Escolha um intervalo para parar o que está fazendo e ter um momento tranquilo.",
    minutes: 5,
    activity: "pausar",
    obstacles: ["tempo", "motivacao"],
  },
  {
    id: "pausa-agenda",
    category: "bem-estar",
    title: "Reserve um intervalo na agenda",
    description:
      "Olhe seus compromissos e separe um horário para uma pausa que caiba no seu dia.",
    minutes: 5,
    activity: "pausar",
    obstacles: ["organizacao", "recursos"],
  },
  {
    id: "pausa-desconectar",
    category: "bem-estar",
    title: "Tenha um momento longe das telas",
    description:
      "Se for viável na sua rotina, escolha um intervalo para deixar as telas de lado.",
    minutes: 10,
    activity: "pausar",
    obstacles: ["motivacao", "organizacao"],
  },
];
const goalCategories: Record<Goal, ChallengeCategory[]> = {
  constancia: [],
  movimento: ["treinos"],
  alimentacao: ["alimentacao"],
  "bem-estar": ["bem-estar", "leitura"],
};
export function eligibleHabits(a: Answers): Habit[] {
  if (firstInvalidStep(a)) return [];
  return habitCatalog
    .filter(
      (h) =>
        a.categories.includes(h.category) &&
        a.accepted.includes(h.activity) &&
        !a.avoided.includes(h.activity) &&
        h.minutes <= Number(a.minutes) &&
        (!h.location || h.location === a.location) &&
        (!h.equipment || a.equipment.includes(h.equipment)) &&
        (!h.experienced ||
          (a.experience === "regular" && Number(a.currentTraining) > 0)) &&
        !(h.category === "treinos" && a.limitation === "evitar-esforco") &&
        !(h.activity === "cozinhar" && h.minutes > Number(a.mealTime)),
    )
    .sort(
      (x, y) =>
        score(y, a) - score(x, a) ||
        habitCatalog.indexOf(x) - habitCatalog.indexOf(y),
    );
}
function score(h: Habit, a: Answers) {
  return (
    (a.goal && goalCategories[a.goal].includes(h.category) ? 100 : 0) +
    (h.obstacles.includes(a.obstacle) ? 10 : 0) +
    (a.foodDifficulty === "compras" && h.id === "lista-compras" ? 5 : 0) +
    (a.foodDifficulty === "planejamento" && h.id === "refeicao-planejada"
      ? 5
      : 0) +
    (a.foodDifficulty === "preparo" && h.activity === "cozinhar" ? 5 : 0)
  );
}
export function makeJourney(a: Answers): Suggestion[] {
  return eligibleHabits(a)
    .slice(0, 3)
    .map((h) => ({ habitId: h.id, days: [...a.days] }));
}
export function explainHabit(h: Habit, a: Answers): string {
  const category = categoryOptions
    .find((c) => c.value === h.category)
    ?.label.toLowerCase();
  return `Você escolheu ${category} e essa atividade cabe nos seus ${a.minutes} minutos disponíveis.${h.obstacles.includes(a.obstacle) ? ` Também considera o que você apontou como dificuldade: ${obstacleOptions.find((o) => o.value === a.obstacle)?.label.toLowerCase()}.` : ""}`;
}
