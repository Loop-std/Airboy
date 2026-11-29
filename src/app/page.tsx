import { AircraftExperience } from "@/components/aircraft/AircraftExperience";
import { SiteIntro } from "@/components/intro/SiteIntro";
import { SiteFooter } from "@/components/footer/SiteFooter";
import { Hero } from "@/components/hero/Hero";
import { SiteHeader } from "@/components/navigation/SiteHeader";
import { Alliances } from "@/components/sections/Alliances";
import { Contact } from "@/components/sections/Contact";
import { Introduction } from "@/components/sections/Introduction";
import { Statistics } from "@/components/sections/Statistics";
import { Roadmap } from "@/components/roadmap/Roadmap";

export default function HomePage() {
  return (
    <>
      <SiteIntro />
      <AircraftExperience />
      <SiteHeader />
      <main id="main">
        <Hero />
        <Introduction />
        <Roadmap />
        <Statistics />
        <Alliances />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
