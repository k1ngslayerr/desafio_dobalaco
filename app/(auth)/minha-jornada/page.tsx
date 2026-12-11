import { notFound } from "next/navigation";
import { isUiPreview } from "@/lib/ui-preview";
import { PersonalJourney } from "@/components/onboarding/PersonalJourney";

export default function JourneyPage() {
  if (!isUiPreview) notFound();
  return <PersonalJourney />;
}
