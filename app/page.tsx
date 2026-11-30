import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Reveal } from "@/components/ui/Reveal";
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

/* The homepage, in the blueprint's order. All copy lives in lib/content.ts. */
export default function Home() {
  return (
    <>
      <Navbar />
      <main id="main">
        <Hero />
        <Opportunity />
        <Solution />
        <HowItWorks />
        <ParticipationModels />
        <Trust />
        <ProductPreview />
        <Vision />
        <Waitlist />
        <FAQ />
      </main>
      <Footer />
      <Reveal />
    </>
  );
}
