"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { registerSchema } from "@/lib/validators";
import { Field } from "./Fields";
import { useOnboarding } from "./OnboardingProvider";

export function PreviewRegister() {
  const router = useRouter();
  const { registerIdentity } = useOnboarding();
  const [errors, setErrors] = useState<Record<string, string>>({});
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const result = registerSchema.safeParse(values);
    const issues: Record<string, string> = {};
    if (!result.success)
      for (const issue of result.error.issues)
        issues[String(issue.path[0])] ??= issue.message;
    if (typeof values.full_name !== "string" || !values.full_name.trim())
      issues.full_name = "Informe como gostaria de ser chamado.";
    setErrors(issues);
    if (!result.success || Object.keys(issues).length) {
      requestAnimationFrame(() =>
        form.querySelector<HTMLInputElement>("[aria-invalid='true']")?.focus(),
      );
      return;
    }
    registerIdentity({
      name: result.data.full_name!.trim(),
      username: result.data.username,
    });
    form.reset(); // Discard email and password before navigating.
    router.push("/onboarding");
  }
  return (
    <section className="ob-register">
      <div className="ob-register-intro">
        <span className="ob-eyebrow">SEU PONTO DE PARTIDA</span>
        <h1>Uma rotina que faz sentido para você.</h1>
        <p>
          Conte um pouco sobre seu momento. Vamos encontrar pequenos desafios
          que cabem na sua vida.
        </p>
        <ol className="ob-intro-list">
          <li>
            <span>01</span>Seu perfil, no seu ritmo
          </li>
          <li>
            <span>02</span>Uma jornada feita de escolhas
          </li>
          <li>
            <span>03</span>Um grupo para continuar junto
          </li>
        </ol>
        <p className="ob-demo-note">
          <Check size={15} aria-hidden="true" />
          Prévia navegável. Nenhuma conta será criada.
        </p>
      </div>
      <div className="ob-register-form">
        <span className="ob-eyebrow">VAMOS COMEÇAR</span>
        <h2>Crie seu perfil</h2>
        <p className="ob-lead">O primeiro passo para a sua jornada.</p>
        <form method="POST" action="#" noValidate onSubmit={submit}>
          {[
            {
              name: "full_name",
              label: "Como podemos chamar você?",
              placeholder: "Seu nome",
              autoComplete: "name",
              type: "text",
              max: 100,
            },
            {
              name: "username",
              label: "Nome de usuário",
              placeholder: "seu_usuario",
              autoComplete: "username",
              type: "text",
              max: 30,
            },
            {
              name: "email",
              label: "E-mail",
              placeholder: "voce@exemplo.com",
              autoComplete: "email",
              type: "email",
              max: 254,
            },
            {
              name: "password",
              label: "Senha",
              placeholder: "Crie uma senha",
              autoComplete: "new-password",
              type: "password",
              max: 128,
            },
          ].map((f) => (
            <Field
              key={f.name}
              name={f.name}
              label={f.label}
              error={errors[f.name]}
              hint={
                f.name === "password"
                  ? "12 caracteres ou mais, com uma maiúscula e um número. Use dados fictícios nesta prévia."
                  : undefined
              }
            >
              <input
                id={f.name}
                name={f.name}
                type={f.type}
                autoComplete={f.autoComplete}
                placeholder={f.placeholder}
                maxLength={f.max}
                required
                aria-invalid={!!errors[f.name]}
                aria-describedby={
                  errors[f.name]
                    ? `${f.name}-error`
                    : f.name === "password"
                      ? "password-hint"
                      : undefined
                }
              />
            </Field>
          ))}
          <button className="ob-primary" type="submit">
            Começar minha jornada
            <ArrowRight size={17} aria-hidden="true" />
          </button>
          <p className="ob-form-note">
            Seus dados ficam apenas nesta navegação. Atualizar a página reinicia
            a demonstração.
          </p>
        </form>
        <p className="ob-login-link">
          Já faz parte do grupo? <Link href="/login">Entrar</Link>
        </p>
      </div>
    </section>
  );
}
