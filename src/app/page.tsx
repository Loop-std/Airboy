import { FlightScene, FlightSound } from "@/components/horizon/FlightScenes";
import { HorizonProgress } from "@/components/horizon/Horizon";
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
      <HorizonProgress />
      <FlightSound />
      <main id="main">
        <Hero />
        <FlightScene kind="takeoff" />
        <Introduction />
        <Roadmap />
        <FlightScene kind="cruise" />
        <Statistics />
        <Alliances />
        <FlightScene kind="landing" />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
