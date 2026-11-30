import type { Metadata } from "next";
import { LegalPage } from "../components/LegalPage";

export const metadata: Metadata = { title: "Terms: CarNAQ waitlist", description: "The terms of the CarNAQ waitlist and this website." };

export default function Terms() {
  return (
    <LegalPage title="Terms">
      <p>CarNAQ is in development. This website describes the product we are building; nothing on it is an offer to invest, a promise of returns or financial advice.</p>
      <p>Joining the waitlist is free and does not commit you to anything. It only means we may email you when the pilot opens.</p>
      <p>The figures shown inside the app screens on this site illustrate how CarNAQ will work. They are not real listings or results.</p>
      <p>Before any investment opens, CarNAQ will publish its full terms, its contracts and the approvals it holds.</p>
    </LegalPage>
  );
}
