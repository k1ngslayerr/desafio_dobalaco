"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Flag, ArrowLeft } from "lucide-react";
import { UIPreviewNav } from "@/components/UIPreviewNav";
import { AppearanceTrigger } from "@/components/appearance/AppearanceProvider";
import type { ReactNode } from "react";

export function PreviewAuthFrame({
  children,
  fallback,
}: {
  children: ReactNode;
  fallback: ReactNode;
}) {
  const pathname = usePathname();
  if (!["/register", "/onboarding", "/minha-jornada"].includes(pathname))
    return fallback;
  return (
    <div className="ui-lab ob-app" data-direction="clube">
      <header className="ob-top">
        <Link className="ob-brand" href="/register">
          <Flag size={23} strokeWidth={1.8} aria-hidden="true" />
          <span>
            Desafio<span>Hub</span>
          </span>
        </Link>
        <div className="ob-tools">
          <AppearanceTrigger compact />
          <UIPreviewNav inline />
        </div>
      </header>
      <main className="ob-main">{children}</main>
      <footer className="ob-footer">
        <span>Demonstração · dados apenas nesta navegação</span>
        <Link href="/login">
          <ArrowLeft size={13} aria-hidden="true" />
          Voltar para entrar
        </Link>
      </footer>
    </div>
  );
}
