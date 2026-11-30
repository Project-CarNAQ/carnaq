/*
  Site-wide settings. Contact details come from environment variables so they can be set in Vercel without a code
  change; anything left empty is simply not shown.
*/
export const site = {
  name: "CarNAQ",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://carnaq.vercel.app",
  title: "CarNAQ | Vehicle Ownership, Reimagined",
  description:
    "Discover CarNAQ, a vehicle real-world asset tokenization platform exploring fractional vehicle ownership through blockchain technology and Shariah-conscious participation. Join early access.",
  tagline: "Own a Share. Unlock an Opportunity.",
  /** The company's real contact email, e.g. hello@carnaq.com. Shown in the footer and on /contact when set. */
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  /** Official social profiles. Shown in the footer when set. */
  linkedin: process.env.NEXT_PUBLIC_LINKEDIN_URL || "",
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "https://www.instagram.com/carnaq.pakistan/",
  disclaimer:
    "CarNAQ is currently in its pre-launch development phase. Information presented on this website is for general informational purposes only and does not constitute an offer, solicitation, or recommendation to invest. No investment opportunities or financial returns are being offered or guaranteed through this website. Any future participation will be subject to applicable legal, regulatory, contractual, and Shariah requirements.",
};

export const nav = [
  { href: "#how-it-works", label: "How It Works" },
  { href: "#models", label: "Participation Models" },
  { href: "#vision", label: "Our Vision" },
  { href: "#faq", label: "FAQ" },
];
