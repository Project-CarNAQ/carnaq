import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms",
  description: "The terms that apply to the CarNAQ pre-launch website and early access list.",
  alternates: { canonical: "/terms" },
};

export default function Terms() {
  return (
    <LegalPage title="Terms" meta="Last updated 1 December 2026. Draft for review before publication.">
      <h2>A pre-launch website</h2>
      <p>
        CarNAQ is in its pre-launch development phase. This website describes the platform we are building and lets you join
        an early access list. It is for general information only.
      </p>

      <h2>Not an offer to invest</h2>
      <p>{site.disclaimer}</p>
      <p>
        Nothing on this website is financial, legal, tax or Shariah advice. Descriptions of the Musharakah and Diminishing
        Musharakah models are proposals; the final arrangements will be set by contracts and by Shariah review.
      </p>

      <h2>The early access list</h2>
      <p>
        Joining the list is free and is not an investment, a reservation or a financial commitment. It does not guarantee
        access to any future offering or any allocation. We may email you about CarNAQ until you unsubscribe.
      </p>

      <h2>Prototype screens and figures</h2>
      <p>
        Screens shown on this website come from the CarNAQ prototype, which runs on sample data and, where blockchain features
        are involved, on a test network. Figures in them are simulated and are not real listings, valuations, returns or
        results. Status labels in the prototype show the intended workflow and do not mean any approval or certification has
        been granted.
      </p>

      <h2>Your use of the website</h2>
      <p>
        Please don’t misuse the website, for example by submitting other people’s details or by trying to overload or break
        the forms. Content on this website belongs to CarNAQ unless credited otherwise on the <a href="/credits">credits page</a>.
      </p>

      <h2>Changes</h2>
      <p>We may update these terms as CarNAQ develops. The date at the top of this page shows the latest version.</p>
    </LegalPage>
  );
}
