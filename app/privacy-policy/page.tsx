import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What CarNAQ collects when you join the early access list or contact us, why, and how to have it removed.",
  alternates: { canonical: "/privacy-policy" },
};

const reach = site.contactEmail ? (
  <>
    email <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a> or use the <a href="/contact">contact page</a>
  </>
) : (
  <>
    use the <a href="/contact">contact page</a> or reply to any email we send you
  </>
);

export default function PrivacyPolicy() {
  return (
    <LegalPage title="Privacy Policy" meta="Last updated 1 December 2026. Draft for review before publication.">
      <p>
        This policy explains what CarNAQ collects through this pre-launch website, why, and what you can ask us to do with it.
        CarNAQ is in development and this website only collects early access registrations and contact messages.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>When you join the early access list: your full name, email address and consent to receive updates, and, if you choose to give them, your phone number, city and participation interest.</li>
        <li>When you send a message: your name, email address and the message.</li>
        <li>For every registration: the time you registered and gave consent, and the source of the signup (this website).</li>
        <li>Anonymous visit statistics through Vercel Web Analytics, which uses no cookies and doesn’t identify you.</li>
      </ul>
      <p>We never ask for your CNIC, bank details, deposits, wallet details or private keys on this website.</p>

      <h2>Why we collect it</h2>
      <ul>
        <li>To send you CarNAQ product updates, launch announcements and invitations to the early rollout, with your consent.</li>
        <li>To understand which cities and participation models people are interested in, so we can plan the launch.</li>
        <li>To reply to messages you send us.</li>
      </ul>

      <h2>How it is stored and protected</h2>
      <p>
        Registrations and messages are stored in a private Google Sheet that only the CarNAQ team can open. They reach it through
        this website’s server, which holds the access key; the key and the data are never exposed in the browser. We keep your
        details only for as long as we need them for the purposes above.
      </p>

      <h2>Service providers</h2>
      <ul>
        <li>Vercel, which hosts this website and provides the anonymous visit statistics.</li>
        <li>Google (Google Workspace / Apps Script), which stores registrations and messages.</li>
      </ul>
      <p>We don’t sell your details or share them with anyone else for marketing.</p>

      <h2>Your choices</h2>
      <p>
        You can withdraw your consent to updates at any time with the unsubscribe link in any email, or by asking us. To see,
        correct or delete the details we hold about you, {reach}. We act on requests within 30 days.
      </p>

      <h2>Changes</h2>
      <p>If we change this policy, we will update the date at the top of this page.</p>
    </LegalPage>
  );
}
