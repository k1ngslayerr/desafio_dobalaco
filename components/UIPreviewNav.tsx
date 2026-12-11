"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { PanelsTopLeft } from "lucide-react";
import { AppearanceTrigger } from "@/components/appearance/AppearanceProvider";

const screens = [
  ["Propostas de UI", "/ui-lab"],
  ["Dashboard", "/dashboard"],
  ["Desafios", "/challenges"],
  ["Feed do desafio", "/challenges/20000000-0000-4000-8000-000000000001"],
  ["Ranking", "/ranking"],
  ["Resumo semanal", "/weekly"],
  ["Meu perfil", "/profile"],
  ["Perfil de participante", "/u/marina"],
  ["Login", "/login"],
  ["Cadastro", "/register"],
  ["Questionário adaptativo", "/onboarding"],
  ["Minha jornada", "/minha-jornada"],
  ["Recuperar senha", "/forgot-password"],
  ["Redefinir senha", "/reset-password"],
  ["Aguardando aprovação", "/pending"],
  ["Admin · Desafios", "/admin/challenges"],
  ["Admin · Submissões", "/admin/submissions"],
  ["Admin · Usuários", "/admin/users"],
  ["Admin · Punições", "/admin/penalties"],
  ["Galeria de níveis", "/admin/level-art"],
] as const;

export function UIPreviewNav({ inline = false }: { inline?: boolean }) {
  const pathname = usePathname();
  const detailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const details = detailsRef.current;
    if (!details) return;
    function dismiss(event: PointerEvent) {
      if (details && !details.contains(event.target as Node))
        details.open = false;
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape" || !details?.open) return;
      details.open = false;
      details.querySelector("summary")?.focus({ preventScroll: true });
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [pathname]);

  const onboarding = ["/register", "/onboarding", "/minha-jornada"].includes(
    pathname,
  );
  if (
    !inline &&
    (onboarding ||
      pathname.startsWith("/ui-lab") ||
      ["/dashboard", "/challenges", "/ranking", "/profile"].includes(pathname))
  )
    return null;

  return (
    <details
      ref={detailsRef}
      className={`ui-preview-nav ${inline ? "relative is-inline" : "fixed bottom-4 right-4"} z-40 text-sm`}
      onToggle={(event) => {
        if (event.currentTarget.open)
          event.currentTarget.querySelector("div")?.scrollTo(0, 0);
      }}
    >
      <summary
        aria-label="Explorar telas de demonstração"
        className="flex cursor-pointer list-none items-center gap-2 rounded-lg border border-border bg-background px-4 py-3 font-medium shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring [&::-webkit-details-marker]:hidden"
      >
        <PanelsTopLeft className="h-4 w-4 text-primary" aria-hidden="true" />
        {inline ? "Telas" : "Modo UI · Telas"}
      </summary>
      <div
        className={`absolute right-0 ${inline ? "top-full mt-2" : "bottom-full mb-2"} max-h-[calc(100dvh-6rem)] w-72 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-xl border border-border bg-background p-3 shadow-xl`}
      >
        <p className="px-2 py-1 font-semibold">Explorar as telas</p>
        <p className="mb-3 px-2 text-xs text-muted-foreground">
          Dados fictícios. Ações não são salvas.
        </p>
        <div
          onClick={() => {
            if (detailsRef.current) detailsRef.current.open = false;
          }}
        >
          <AppearanceTrigger />
        </div>
        <nav aria-label="Telas de demonstração" className="space-y-0.5">
          {screens.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              onClick={() => {
                if (detailsRef.current) detailsRef.current.open = false;
              }}
              className="block rounded-md px-3 py-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:bg-accent aria-[current=page]:text-foreground"
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </details>
  );
}
