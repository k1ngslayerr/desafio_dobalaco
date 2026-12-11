import type { ReactNode } from "react";
import { Zap } from "lucide-react";
import { isUiPreview } from "@/lib/ui-preview";
import { OnboardingProvider } from "@/components/onboarding/OnboardingProvider";
import { PreviewAuthFrame } from "@/components/onboarding/PreviewAuthFrame";
import "@/components/onboarding/onboarding.css";

export default function AuthLayout({ children }: { children: ReactNode }) {
  const original = (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-background via-background to-violet-950/20 p-4">
      {/* Logo */}
      <div className="mb-8 flex items-center gap-2 text-2xl font-bold">
        <Zap className="h-7 w-7 text-violet-500" />
        <span className="bg-gradient-to-r from-violet-400 to-pink-400 bg-clip-text text-transparent">
          DesafioHub
        </span>
      </div>

      {children}
    </div>
  );
  if (!isUiPreview) return original;
  return <OnboardingProvider><PreviewAuthFrame fallback={original}>{children}</PreviewAuthFrame></OnboardingProvider>;
}
