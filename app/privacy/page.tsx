import type { Metadata } from "next";
import { LegalPage } from "../components/LegalPage";

export const metadata: Metadata = { title: "Privacy: CarNAQ waitlist", description: "What CarNAQ keeps when you join the waitlist, and why." };

export default function Privacy() {
  return (
    <LegalPage title="Privacy">
      <p>When you join the CarNAQ waitlist we keep your email address, and the name, city and interest you choose to give, with the time you agreed to hear from us.</p>
      <p>We use them for one thing: to email you about CarNAQ&apos;s pilot and launch. We never sell or share them, and we do not keep your IP address with your sign-up.</p>
      <p>The sign-ups are stored in a private Google Sheet that only the CarNAQ team can open. The site counts page visits with Vercel Web Analytics, which sets no cookies and stores no personal data.</p>
      <p>To be removed from the list, reply to any email we send and ask. We delete your details within 30 days.</p>
    </LegalPage>
  );
}
