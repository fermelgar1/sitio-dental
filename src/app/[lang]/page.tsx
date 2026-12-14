import { notFound } from "next/navigation";
import { getContent, hasLocale } from "@/content";
import { buildHomeGraph } from "@/config/schema.config";
import { ELEVENLABS_AGENT_ID, voiceAgentEnabled } from "@/config/site.config";
import { JsonLd } from "@/components/JsonLd";
import { TopBar } from "@/components/TopBar";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { HeroSection } from "@/components/HeroSection";
import { ServicesGrid } from "@/components/ServicesGrid";
import { DoctorsSection } from "@/components/DoctorsSection";
import { ReceptionistSection } from "@/components/ReceptionistSection";
import { ReviewsSection } from "@/components/ReviewsSection";
import { FaqAccordion } from "@/components/FaqAccordion";
import { VisitSection } from "@/components/VisitSection";
import { VoiceWidget } from "@/components/VoiceWidget";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const content = getContent(lang);
  return (
    <>
      <JsonLd data={buildHomeGraph(lang, content)} />
      <TopBar locale={lang} content={content} />
      <SiteHeader locale={lang} content={content} />
      <main id="contenido" className="flex-1">
        <HeroSection locale={lang} content={content} />
        <ServicesGrid content={content} />
        <DoctorsSection locale={lang} content={content} />
        <ReceptionistSection locale={lang} content={content} />
        <ReviewsSection locale={lang} content={content} />
        <FaqAccordion locale={lang} content={content} />
        <VisitSection locale={lang} content={content} />
      </main>
      <SiteFooter content={content} locale={lang} />
      {voiceAgentEnabled && <VoiceWidget agentId={ELEVENLABS_AGENT_ID} />}
    </>
  );
}
