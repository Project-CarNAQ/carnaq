import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/LegalPage";
import { ContactForm } from "@/components/sections/ContactForm";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with the CarNAQ team about the platform, partnerships or your early access registration.",
  alternates: { canonical: "/contact" },
};

export default function Contact() {
  return (
    <LegalPage title="Contact" meta="Questions about CarNAQ, partnerships or your registration." wide>
      <div className="contact-grid">
        <div className="prose">
          <p>
            We’d like to hear from you, whether you have a question about how CarNAQ will work, want to explore a partnership,
            or need to change or remove your early access registration.
          </p>
          {(site.contactEmail || site.instagram || site.linkedin) && (
            <ul className="plain">
              {site.contactEmail && (
                <li>
                  Email: <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
                </li>
              )}
              {site.instagram && (
                <li>
                  Instagram:{" "}
                  <a href={site.instagram} target="_blank" rel="noopener noreferrer">
                    @carnaq.pakistan
                  </a>
                </li>
              )}
              {site.linkedin && (
                <li>
                  LinkedIn:{" "}
                  <a href={site.linkedin} target="_blank" rel="noopener noreferrer">
                    CarNAQ on LinkedIn
                  </a>
                </li>
              )}
            </ul>
          )}
          <p className="small">
            Please don’t send CNIC, bank or wallet details. We will never ask for them by message or email.
          </p>
        </div>
        <ContactForm />
      </div>
    </LegalPage>
  );
}
