import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ChapterIndicator } from "@/components/layout/ChapterIndicator";
import { Reveal } from "@/components/ui/Reveal";
import { ScrollFocus } from "@/components/ui/ScrollFocus";
import { Flight } from "@/components/ui/Rich";
import { Experience } from "@/components/three/Experience";
import { Hero } from "@/components/sections/Hero";
import { Opportunity } from "@/components/sections/Opportunity";
import { Solution } from "@/components/sections/Solution";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { ParticipationModels } from "@/components/sections/ParticipationModels";
import { Trust } from "@/components/sections/Trust";
import { ProductPreview } from "@/components/sections/ProductPreview";
import { Vision } from "@/components/sections/Vision";
import { Waitlist } from "@/components/sections/Waitlist";
import { FAQ } from "@/components/sections/FAQ";

/*
  The homepage: a fixed 3D scene behind nine chapters. Each chapter's panels tell the scene which stage to show
  (data-stage); the Flight stretches between some chapters are where the scene flies through cloud into a new world.
  All copy lives in lib/content.ts.
*/
export default function Home() {
  return (
    <>
      <Experience />
      <Navbar />
      <main id="main">
        <Hero />
        <Opportunity />
        <Solution />
        <Flight />
        <HowItWorks />
        <ParticipationModels />
        <Flight />
        <Trust />
        <ProductPreview />
        <Vision />
        <Waitlist />
        <FAQ />
      </main>
      <Footer />
      <ChapterIndicator />
      <Reveal />
      <ScrollFocus />
    </>
  );
}
