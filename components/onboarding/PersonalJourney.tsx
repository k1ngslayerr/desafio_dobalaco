"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  ArrowRight,
  ArrowLeft,
  ArrowLeftRight,
  Check,
  Clock3,
  Pencil,
  Trash2,
} from "lucide-react";
import {
  categoryOptions,
  dayNames,
  eligibleHabits,
  explainHabit,
  habitCatalog,
  makeJourney,
} from "@/lib/preview/onboarding";
import { useOnboarding } from "./OnboardingProvider";
import { DayPicker, RestartNotice } from "./OnboardingWizard";

export function PersonalJourney() {
  const { identity, answers, journey, setJourney } = useOnboarding();
  const [notice, setNotice] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  if (!identity) return <RestartNotice />;
  if (journey === null)
    return (
      <section className="ob-empty">
        <h1>Sua jornada começa nas suas escolhas.</h1>
        <p>
          Responda ao questionário e revise seu perfil para receber as
          sugestões.
        </p>
        <Link className="ob-primary" href="/onboarding">
          Continuar questionário
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </section>
    );
  const eligible = eligibleHabits(answers);
  const missingDays = journey.some((s) => !s.days.length);
  function announce(message: string) {
    setNotice(message);
    requestAnimationFrame(() => heading.current?.focus());
  }
  return (
    <section className="ob-journey">
      <header className="ob-section-heading">
        <span className="ob-eyebrow">
          <Check size={14} aria-hidden="true" />
          SEU PRIMEIRO CAPÍTULO
        </span>
        <h1 ref={heading} tabIndex={-1}>
          Uma jornada que cabe
          <br />
          na sua vida, {identity.name.split(" ")[0]}.
        </h1>
        <p>
          Pequenos compromissos, escolhidos a partir da sua rotina. Ajuste os
          dias ou troque as sugestões para começar do seu jeito.
        </p>
      </header>
      <div className="ob-journey-summary">
        <span>{answers.days.map((d) => dayNames[d]).join(" · ")}</span>
        <span>
          Até {answers.minutes} min por atividade
          {answers.minutes === "30" ? " sugerida" : ""}
        </span>
        <Link href="/onboarding">
          <Pencil size={13} aria-hidden="true" />
          Revisar perfil
        </Link>
      </div>
      <p role="status" className="ob-status">
        {notice}
      </p>
      {journey.length > 0 ? (
        <ol className="ob-habit-list">
          {journey.map((s, index) => {
            const habit = habitCatalog.find((h) => h.id === s.habitId)!;
            const replacement = eligible.find(
              (h) =>
                h.id !== habit.id &&
                !journey.some((item) => item.habitId === h.id),
            );
            const category = categoryOptions.find(
              (c) => c.value === habit.category,
            )?.label;
            return (
              <li key={habit.id} className="ob-habit">
                <div className="ob-habit-number">
                  {String(index + 1).padStart(2, "0")}
                </div>
                <div className="ob-habit-body">
                  <div className="ob-habit-meta">
                    <span>{category}</span>
                    <span>
                      <Clock3 size={12} aria-hidden="true" />
                      {habit.minutes} min
                    </span>
                  </div>
                  <h2>{habit.title}</h2>
                  <p>{habit.description}</p>
                  <div className="ob-habit-reason">
                    <strong>Por que está aqui</strong>
                    <p>{explainHabit(habit, answers)}</p>
                  </div>
                  <DayPicker
                    label={`Dias para “${habit.title}”`}
                    days={s.days}
                    allowed={answers.days}
                    onChange={(days) =>
                      setJourney(
                        journey.map((item) =>
                          item.habitId === habit.id ? { ...item, days } : item,
                        ),
                      )
                    }
                    error={
                      !s.days.length
                        ? "Escolha pelo menos um dia ou remova este desafio."
                        : undefined
                    }
                  />
                  <div className="ob-habit-actions">
                    <span>
                      {s.days.length}{" "}
                      {s.days.length === 1
                        ? "dia escolhido"
                        : "dias escolhidos"}{" "}
                      por semana
                    </span>
                    <button
                      className="ob-text-button"
                      type="button"
                      disabled={!replacement}
                      title={
                        replacement
                          ? undefined
                          : "Não há outra sugestão compatível. Você pode revisar suas preferências."
                      }
                      onClick={() => {
                        if (!replacement) return;
                        setJourney(
                          journey.map((item) =>
                            item.habitId === habit.id
                              ? {
                                  habitId: replacement.id,
                                  days: [...item.days],
                                }
                              : item,
                          ),
                        );
                        announce(`Sugestão trocada por ${replacement.title}.`);
                      }}
                      aria-label={`Trocar ${habit.title}`}
                    >
                      <ArrowLeftRight size={14} aria-hidden="true" />
                      Trocar
                    </button>
                    <button
                      className="ob-text-button"
                      type="button"
                      onClick={() => {
                        setJourney(
                          journey.filter((item) => item.habitId !== habit.id),
                        );
                        announce(`${habit.title} removido da jornada.`);
                      }}
                      aria-label={`Remover ${habit.title}`}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      Remover
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="ob-journey-empty">
          <h2>
            {eligible.length
              ? "Você pode começar de novo."
              : "Vamos ajustar suas escolhas?"}
          </h2>
          <p>
            {eligible.length
              ? "Você removeu todas as sugestões. Recompose a jornada ou revise suas preferências."
              : "Nenhum desafio do catálogo demonstrativo atende a todas as suas escolhas. Revise categorias, atividades, local ou tempo disponível."}
          </p>
          <div className="ob-empty-actions">
            {eligible.length > 0 && (
              <button
                className="ob-secondary"
                type="button"
                onClick={() => {
                  setJourney(makeJourney(answers));
                  announce(
                    "Sugestões recompostas a partir das suas respostas.",
                  );
                }}
              >
                Recompor sugestões
              </button>
            )}
            <Link className="ob-primary" href="/onboarding">
              Revisar preferências
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
      {journey.length > 0 && eligible.length <= journey.length && (
        <p className="ob-hint ob-all-options">
          Estas são todas as opções compatíveis do catálogo. Para ver outras,
          revise suas preferências.
        </p>
      )}
      <div className="ob-journey-disclaimer">
        <strong>Uma prévia do seu começo</strong>
        <p>
          Os desafios são exemplos de hábitos, não recomendações clínicas. A
          seleção desta demonstração usa regras locais, sem IA. Nada será
          publicado ou salvo no servidor.
        </p>
      </div>
      <div className="ob-form-actions">
        <Link className="ob-secondary" href="/onboarding">
          <ArrowLeft size={16} aria-hidden="true" />
          Revisar respostas
        </Link>
        {journey.length > 0 && !missingDays ? (
          <Link className="ob-primary" href="/pending">
            Continuar para aprovação
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        ) : (
          <button className="ob-primary" type="button" disabled>
            Continuar para aprovação
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        )}
      </div>
      {missingDays && (
        <p className="ob-error">
          Selecione os dias dos desafios para continuar.
        </p>
      )}
    </section>
  );
}
