import { notFound } from "next/navigation";
import { isUiPreview } from "@/lib/ui-preview";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";

export default function OnboardingPage() {
  if (!isUiPreview) notFound();
  return <OnboardingWizard />;
}
