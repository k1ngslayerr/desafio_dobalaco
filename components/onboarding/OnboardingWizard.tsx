"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Pencil,
  ShieldCheck,
} from "lucide-react";
import {
  activityOptions,
  activitiesFor,
  categoryOptions,
  dayNames,
  firstInvalidStep,
  getSteps,
  goalOptions,
  isUnderage,
  makeJourney,
  obstacleOptions,
  stepNames,
  validateStep,
  type Answers,
  type FieldErrors,
  type Step,
} from "@/lib/preview/onboarding";
import { useOnboarding } from "./OnboardingProvider";
import { Choices, Field, toggle } from "./Fields";

const introductions: Record<Step, { title: string; detail: string }> = {
  objetivo: {
    title: "O que você quer construir?",
    detail:
      "Escolha sua prioridade. Ela ajuda a dar direção aos seus primeiros desafios.",
  },
  perfil: {
    title: "Seu momento, sem comparações.",
    detail:
      "A idade é necessária. As medidas são opcionais e não definem, sozinhas, sua jornada.",
  },
  rotina: {
    title: "Vamos encontrar espaço na sua semana.",
    detail:
      "Pense no que é possível hoje. Pequenos compromissos também contam.",
  },
  movimento: {
    title: "Movimento do seu jeito.",
    detail:
      "Queremos acompanhar sua rotina, sem prescrever exercícios ou intensidade.",
  },
  alimentacao: {
    title: "Uma rotina mais organizada à mesa.",
    detail:
      "Os desafios ajudam na organização. Não são uma dieta ou um plano alimentar.",
  },
  preferencias: {
    title: "O que combina com você?",
    detail: "Escolha o que gostaria de fazer e o que prefere deixar de fora.",
  },
  revisao: {
    title: "Esse é o seu ponto de partida.",
    detail:
      "Confira suas escolhas. Você pode mudar qualquer seção antes de montar a jornada.",
  },
};
const timeOptions = [
  { value: "5", label: "5 min" },
  { value: "10", label: "10 min" },
  { value: "20", label: "20 min" },
  { value: "30", label: "30 min ou mais" },
] as const;
const occupationOptions = [
  { value: "sentado", label: "Principalmente sentado" },
  { value: "ativo", label: "Principalmente em movimento" },
  { value: "misto", label: "Um pouco dos dois" },
] as const;
const experienceOptions = [
  { value: "iniciante", label: "Estou começando" },
  { value: "retorno", label: "Estou retomando" },
  { value: "regular", label: "Já tenho uma rotina" },
] as const;
const locationOptions = [
  { value: "casa", label: "Em casa" },
  { value: "academia", label: "Na academia" },
  { value: "ar-livre", label: "Ao ar livre" },
] as const;
const foodOptions = [
  { value: "planejamento", label: "Planejar as refeições" },
  { value: "compras", label: "Organizar as compras" },
  { value: "preparo", label: "Reservar tempo para o preparo" },
] as const;
const methodOptions = [
  { value: "bioimpedancia", label: "Bioimpedância" },
  { value: "adipometro", label: "Adipômetro" },
  { value: "outro", label: "Outro método" },
  { value: "nao-sei", label: "Não sei o método" },
] as const;
function optionLabel(
  options: readonly { value: string; label: string }[],
  value: string,
) {
  return options.find((o) => o.value === value)?.label ?? "Não informado";
}

export function RestartNotice() {
  return (
    <section className="ob-empty">
      <span className="ob-eyebrow">UM NOVO COMEÇO</span>
      <h1>Vamos começar pelo seu perfil?</h1>
      <p>
        Esta prévia guarda as escolhas somente durante a navegação. Ao atualizar
        a página ou sair do fluxo, você pode começar novamente.
      </p>
      <Link className="ob-primary" href="/register">
        Ir para o cadastro
        <ArrowRight size={17} aria-hidden="true" />
      </Link>
    </section>
  );
}

export function OnboardingWizard() {
  const router = useRouter();
  const {
    identity,
    answers: a,
    patch: patchAnswers,
    journey,
    setJourney,
  } = useOnboarding();
  const [step, setStep] = useState<Step>(() =>
    journey ? "revisao" : "objetivo",
  );
  const [errors, setErrors] = useState<FieldErrors>({});
  const [returnToReview, setReturnToReview] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const stepList = useRef<HTMLOListElement>(null);
  const steps = getSteps(a);
  const current = steps.indexOf(step);
  useEffect(() => {
    const list = stepList.current;
    if (!list) return;
    function revealStep() {
      const active = list?.querySelector<HTMLElement>("[aria-current='step']");
      if (!active || !list || list.scrollWidth <= list.clientWidth) return;
      const box = active.getBoundingClientRect();
      const track = list.getBoundingClientRect();
      list.scrollLeft += box.left - track.left - (track.width - box.width) / 2;
    }
    revealStep();
    const observer = new ResizeObserver(revealStep);
    observer.observe(list);
    return () => observer.disconnect();
  }, [step, steps.length]);
  function patch(value: Partial<Answers>) {
    patchAnswers(value);
    setErrors({});
  }
  function go(next: Step) {
    setErrors({});
    setStep(next);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    });
  }
  function edit(target: Step) {
    setReturnToReview(true);
    go(target);
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const invalid = validateStep(step, a);
    if (Object.keys(invalid).length) {
      setErrors(invalid);
      const form = event.currentTarget;
      requestAnimationFrame(() => {
        const node = form.querySelector<HTMLElement>("[aria-invalid='true']");
        if (node?.matches("input, select, button")) node.focus();
        else node?.querySelector<HTMLElement>("input, select, button")?.focus();
      });
      return;
    }
    if (step === "revisao" || returnToReview) {
      const first = firstInvalidStep(a);
      if (first) {
        go(first);
        setErrors(validateStep(first, a));
        return;
      }
      if (returnToReview) {
        setReturnToReview(false);
        go("revisao");
        return;
      }
      setJourney(makeJourney(a));
      router.push("/minha-jornada");
      return;
    }
    go(steps[current + 1]);
  }
  if (!identity) return <RestartNotice />;
  const intro = introductions[step];
  return (
    <div className="ob-workspace">
      <nav className="ob-stepper" aria-label="Etapas do questionário">
        <span className="ob-eyebrow">SUA JORNADA</span>
        <ol ref={stepList}>
          {steps.map((s, index) => (
            <li key={s}>
              <button
                type="button"
                aria-current={s === step ? "step" : undefined}
                disabled={index > current}
                onClick={() => {
                  setReturnToReview(false);
                  go(s);
                }}
              >
                <span className="ob-step-number">
                  {index < current ? (
                    <Check size={13} aria-hidden="true" />
                  ) : (
                    String(index + 1).padStart(2, "0")
                  )}
                </span>
                {stepNames[s]}
              </button>
            </li>
          ))}
        </ol>
        <p>
          As perguntas acompanham
          <br />
          as suas escolhas.
        </p>
      </nav>
      <section className="ob-panel">
        <header className="ob-section-heading">
          <span className="ob-eyebrow">
            ETAPA {String(current + 1).padStart(2, "0")} DE{" "}
            {String(steps.length).padStart(2, "0")}
          </span>
          <h1 ref={heading} tabIndex={-1}>
            {intro.title}
          </h1>
          <p>{intro.detail}</p>
        </header>
        <form
          method="POST"
          action="#"
          noValidate
          onSubmit={submit}
          className="ob-question-form"
        >
          {!!Object.keys(errors).length && (
            <p role="alert" className="ob-error-summary">
              Revise os campos indicados para continuar.
            </p>
          )}
          <div className="ob-step-content" key={step}>
            {step === "objetivo" && (
              <>
                <Choices
                  label="Minha prioridade agora é…"
                  options={goalOptions}
                  value={a.goal}
                  onChange={(goal) => patch({ goal })}
                  error={errors.goal}
                />
                <Choices
                  label="O que gostaria de incluir na sua jornada?"
                  options={categoryOptions}
                  multiple
                  value={a.categories}
                  onChange={(v) =>
                    patch({ categories: toggle(a.categories, v) })
                  }
                  error={errors.categories}
                />
                <p className="ob-hint">
                  Você pode escolher mais de uma categoria. Sua prioridade
                  orienta a ordem das sugestões.
                </p>
              </>
            )}
            {step === "perfil" && (
              <>
                <div className="ob-input-grid">
                  <Field name="age" label="Sua idade" error={errors.age}>
                    <input
                      id="age"
                      type="number"
                      inputMode="numeric"
                      min={18}
                      max={120}
                      step={1}
                      value={a.age}
                      onChange={(e) => patch({ age: e.target.value })}
                      placeholder="Anos"
                      aria-invalid={!!errors.age}
                      aria-describedby={errors.age ? "age-error" : undefined}
                      required
                    />
                  </Field>
                </div>
                {isUnderage(a) && (
                  <div className="ob-callout" role="status">
                    <ShieldCheck size={22} aria-hidden="true" />
                    <div>
                      <strong>Uma experiência para adultos</strong>
                      <p>
                        Esta demonstração atende pessoas a partir de 18 anos.
                        Não vamos montar uma jornada para menores de idade. Você
                        pode corrigir a idade se a digitou errado.
                      </p>
                    </div>
                  </div>
                )}
                <div className="ob-divider">
                  <span>Medidas opcionais</span>
                  <p>
                    Pode deixar em branco. Não precisamos delas para sugerir
                    hábitos.
                  </p>
                </div>
                <div className="ob-input-grid">
                  {(
                    [
                      {
                        key: "weight",
                        label: "Peso (kg)",
                        placeholder: "Ex.: 72,5",
                      },
                      {
                        key: "height",
                        label: "Altura (cm)",
                        placeholder: "Ex.: 175",
                      },
                      {
                        key: "bodyFat",
                        label: "Gordura corporal · BF (%)",
                        placeholder: "Ex.: 20",
                      },
                    ] as const
                  ).map((f) => (
                    <Field
                      key={f.key}
                      name={f.key}
                      label={f.label}
                      error={errors[f.key]}
                    >
                      <input
                        id={f.key}
                        type="number"
                        inputMode="decimal"
                        step="any"
                        min="0"
                        value={a[f.key]}
                        onChange={(e) => patch({ [f.key]: e.target.value })}
                        placeholder={f.placeholder}
                        aria-invalid={!!errors[f.key]}
                        aria-describedby={
                          errors[f.key] ? `${f.key}-error` : undefined
                        }
                      />
                      <button
                        className="ob-text-button ob-skip"
                        type="button"
                        onClick={() => patch({ [f.key]: "" })}
                      >
                        {f.key === "bodyFat"
                          ? "Não sei meu BF"
                          : "Prefiro não informar"}
                      </button>
                    </Field>
                  ))}
                </div>
                {a.bodyFat && (
                  <Choices
                    label="Como o BF foi medido?"
                    options={methodOptions}
                    value={a.bodyFatMethod}
                    onChange={(bodyFatMethod) => patch({ bodyFatMethod })}
                    error={errors.bodyFatMethod}
                  />
                )}
                <p className="ob-hint">
                  As medidas são apenas um registro do seu momento. Não
                  calculamos composição corporal, dietas ou metas de peso.
                </p>
              </>
            )}
            {step === "rotina" && (
              <>
                <DayPicker
                  days={a.days}
                  onChange={(days) => patch({ days })}
                  error={errors.days}
                />
                <Choices
                  label="Quanto tempo cabe em cada atividade?"
                  options={timeOptions}
                  value={a.minutes}
                  onChange={(minutes) => patch({ minutes })}
                  error={errors.minutes}
                />
                <Choices
                  label="Como é sua rotina de trabalho ou estudo?"
                  options={occupationOptions}
                  value={a.occupation}
                  onChange={(occupation) => patch({ occupation })}
                  error={errors.occupation}
                />
                <Field
                  name="currentTraining"
                  label="Hoje, em quantos dias da semana você se exercita?"
                  hint="Pode ser zero. Isso é diferente dos dias que deseja reservar."
                  error={errors.currentTraining}
                >
                  <input
                    className="ob-short-input"
                    id="currentTraining"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={7}
                    value={a.currentTraining}
                    onChange={(e) => patch({ currentTraining: e.target.value })}
                    aria-invalid={!!errors.currentTraining}
                    aria-describedby={
                      errors.currentTraining
                        ? "currentTraining-error"
                        : "currentTraining-hint"
                    }
                    required
                  />
                </Field>
              </>
            )}
            {step === "movimento" && (
              <>
                <Choices
                  label="Como você se sente em relação à sua rotina?"
                  options={experienceOptions}
                  value={a.experience}
                  onChange={(experience) => patch({ experience })}
                  error={errors.experience}
                />
                <Choices
                  label="Onde pretende se movimentar?"
                  options={locationOptions}
                  value={a.location}
                  onChange={(location) => patch({ location })}
                  error={errors.location}
                />
                <Choices
                  label="Quais recursos tem à disposição? (opcional)"
                  options={[
                    { value: "colchonete", label: "Colchonete" },
                    { value: "pesos", label: "Pesos ou elásticos" },
                    { value: "aparelhos", label: "Aparelhos de academia" },
                  ]}
                  multiple
                  value={a.equipment}
                  onChange={(v) => patch({ equipment: toggle(a.equipment, v) })}
                />
                <Choices
                  label="Quer excluir desafios com esforço físico?"
                  options={[
                    { value: "nenhuma", label: "Não preciso excluir" },
                    {
                      value: "evitar-esforco",
                      label: "Sim, quero evitar esforço físico",
                      detail:
                        "Por uma limitação ou preferência. Não é necessário informar diagnósticos.",
                    },
                  ]}
                  value={a.limitation}
                  onChange={(limitation) => patch({ limitation })}
                  error={errors.limitation}
                />
              </>
            )}
            {step === "alimentacao" && (
              <>
                <Choices
                  label="Quanto tempo costuma ter para preparar uma refeição?"
                  options={timeOptions}
                  value={a.mealTime}
                  onChange={(mealTime) => patch({ mealTime })}
                  error={errors.mealTime}
                />
                <Choices
                  label="O que você gostaria de organizar primeiro?"
                  options={foodOptions}
                  value={a.foodDifficulty}
                  onChange={(foodDifficulty) => patch({ foodDifficulty })}
                  error={errors.foodDifficulty}
                />
                <div className="ob-callout">
                  <ShieldCheck size={21} aria-hidden="true" />
                  <p>
                    As sugestões tratam de planejamento e preparo. Você escolhe
                    os alimentos de acordo com suas preferências, restrições e
                    orientações profissionais.
                  </p>
                </div>
              </>
            )}
            {step === "preferencias" && (
              <>
                <Choices
                  label="Quais atividades gostaria de fazer?"
                  options={activitiesFor(a)}
                  multiple
                  value={a.accepted}
                  onChange={(v) =>
                    patch({
                      accepted: toggle(a.accepted, v),
                      avoided: a.avoided.filter((x) => x !== v),
                    })
                  }
                  error={errors.accepted}
                />
                <Choices
                  label="Quais prefere evitar? (opcional)"
                  options={activitiesFor(a)}
                  multiple
                  value={a.avoided}
                  onChange={(v) =>
                    patch({
                      avoided: toggle(a.avoided, v),
                      accepted: a.accepted.filter((x) => x !== v),
                    })
                  }
                />
                <p className="ob-hint">
                  Uma atividade fica em apenas uma lista. As que você prefere
                  evitar nunca entram nas sugestões.
                </p>
                <Choices
                  label="O que mais dificulta manter sua rotina?"
                  options={obstacleOptions}
                  value={a.obstacle}
                  onChange={(obstacle) => patch({ obstacle })}
                  error={errors.obstacle}
                />
              </>
            )}
            {step === "revisao" && (
              <Review answers={a} name={identity.name} edit={edit} />
            )}
          </div>
          <div className="ob-form-actions">
            {current > 0 ? (
              <button
                className="ob-secondary"
                type="button"
                onClick={() => {
                  setReturnToReview(false);
                  go(steps[current - 1]);
                }}
              >
                <ArrowLeft size={16} aria-hidden="true" />
                Voltar
              </button>
            ) : (
              <Link className="ob-secondary" href="/register">
                <ArrowLeft size={16} aria-hidden="true" />
                Cadastro
              </Link>
            )}
            <button className="ob-primary" type="submit">
              {step === "revisao"
                ? "Montar minha jornada"
                : returnToReview
                  ? "Salvar e revisar"
                  : "Continuar"}
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export function DayPicker({
  days,
  onChange,
  error,
  label = "Quais dias gostaria de reservar?",
  allowed = [0, 1, 2, 3, 4, 5, 6],
}: {
  days: number[];
  onChange: (days: number[]) => void;
  error?: string;
  label?: string;
  allowed?: number[];
}) {
  return (
    <Choices
      label={label}
      days
      options={allowed.map((d) => ({ value: String(d), label: dayNames[d] }))}
      multiple
      value={days.map(String)}
      onChange={(d) => onChange(toggle(days, Number(d)).sort())}
      error={error}
    />
  );
}
function Review({
  answers: a,
  name,
  edit,
}: {
  answers: Answers;
  name: string;
  edit: (step: Step) => void;
}) {
  const blocks: { step: Step; rows: [string, string][] }[] = [
    {
      step: "objetivo",
      rows: [
        ["Prioridade", optionLabel(goalOptions, a.goal)],
        [
          "Categorias",
          categoryOptions
            .filter((c) => a.categories.includes(c.value))
            .map((c) => c.label)
            .join(", "),
        ],
      ],
    },
    {
      step: "perfil",
      rows: [
        ["Idade", `${a.age} anos`],
        [
          "Medidas",
          [
            a.weight && `${a.weight} kg`,
            a.height && `${a.height} cm`,
            a.bodyFat &&
              `${a.bodyFat}% BF (${optionLabel(methodOptions, a.bodyFatMethod)})`,
          ]
            .filter(Boolean)
            .join(" · ") || "Não informadas",
        ],
      ],
    },
    {
      step: "rotina",
      rows: [
        [
          "Disponibilidade",
          `${a.days.map((d) => dayNames[d]).join(", ")} · ${a.minutes === "30" ? "30 min ou mais" : `${a.minutes} min`} por atividade`,
        ],
        ["Rotina", optionLabel(occupationOptions, a.occupation)],
        ["Exercícios hoje", `${a.currentTraining} dias por semana`],
      ],
    },
  ];
  if (a.categories.includes("treinos"))
    blocks.push({
      step: "movimento",
      rows: [
        ["Momento", optionLabel(experienceOptions, a.experience)],
        ["Local", optionLabel(locationOptions, a.location)],
        [
          "Recursos",
          a.equipment
            .map(
              (e) =>
                ({
                  colchonete: "Colchonete",
                  pesos: "Pesos ou elásticos",
                  aparelhos: "Aparelhos de academia",
                })[e],
            )
            .join(", ") || "Não informados",
        ],
        [
          "Esforço físico",
          a.limitation === "evitar-esforco"
            ? "Excluir dos desafios"
            : "Sem exclusão solicitada",
        ],
      ],
    });
  if (a.categories.includes("alimentacao"))
    blocks.push({
      step: "alimentacao",
      rows: [
        [
          "Tempo de preparo",
          `${a.mealTime === "30" ? "30 ou mais" : a.mealTime} minutos`,
        ],
        ["Prioridade", optionLabel(foodOptions, a.foodDifficulty)],
      ],
    });
  blocks.push({
    step: "preferencias",
    rows: [
      [
        "Gostaria de fazer",
        activityOptions
          .filter((o) => a.accepted.includes(o.value))
          .map((o) => o.label)
          .join(", ") || "Nenhuma atividade selecionada",
      ],
      [
        "Prefere evitar",
        activityOptions
          .filter((o) => a.avoided.includes(o.value))
          .map((o) => o.label)
          .join(", ") || "Nenhuma exclusão",
      ],
      ["Principal dificuldade", optionLabel(obstacleOptions, a.obstacle)],
    ],
  });
  return (
    <div className="ob-review">
      <p className="ob-review-name">
        Tudo pronto para começar, <strong>{name}</strong>?
      </p>
      {blocks.map((block) => (
        <section key={block.step}>
          <div className="ob-review-heading">
            <h2>{stepNames[block.step]}</h2>
            <button
              className="ob-text-button"
              type="button"
              onClick={() => edit(block.step)}
              aria-label={`Editar ${stepNames[block.step].toLowerCase()}`}
            >
              <Pencil size={13} aria-hidden="true" />
              Editar
            </button>
          </div>
          <dl>
            {block.rows.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
      <p className="ob-hint">
        Sua jornada será uma combinação ilustrativa de hábitos. Nenhuma
        informação será publicada no feed.
      </p>
    </div>
  );
}
