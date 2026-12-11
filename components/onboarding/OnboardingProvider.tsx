"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import {
  emptyAnswers,
  updateAnswers,
  type Answers,
  type Suggestion,
} from "@/lib/preview/onboarding";

type Identity = { name: string; username: string };
type OnboardingState = {
  identity: Identity | null;
  answers: Answers;
  journey: Suggestion[] | null;
  registerIdentity: (identity: Identity) => void;
  patch: (values: Partial<Answers>) => void;
  setJourney: (journey: Suggestion[]) => void;
};
const Context = createContext<OnboardingState | null>(null);

// Lives in the shared auth layout: client navigation keeps the draft;
// reloading or leaving that layout discards it. Credentials never enter it.
export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [answers, setAnswers] = useState(emptyAnswers);
  const [journey, setJourney] = useState<Suggestion[] | null>(null);
  function registerIdentity(value: Identity) {
    setIdentity(value);
    setAnswers(emptyAnswers());
    setJourney(null);
  }
  function patch(values: Partial<Answers>) {
    setAnswers((current) => updateAnswers(current, values));
    setJourney(null);
  }
  return (
    <Context.Provider
      value={{
        identity,
        answers,
        journey,
        registerIdentity,
        patch,
        setJourney,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useOnboarding() {
  const state = useContext(Context);
  if (!state) throw new Error("OnboardingProvider is missing");
  return state;
}
