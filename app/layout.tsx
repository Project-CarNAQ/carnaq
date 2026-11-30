import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const sans = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://carnaq.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "CarNAQ — Co-own a car. The halal way.",
  description:
    "CarNAQ splits verified cars in Pakistan into shares. Owners raise money without interest, investors earn from what the car earns. Join the waitlist.",
  openGraph: {
    type: "website",
    siteName: "CarNAQ",
    title: "CarNAQ — Co-own a car. The halal way.",
    description: "Own a share of a real, verified car and earn from what it earns. No interest. Join the pre-launch waitlist.",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#000000",
};

// Marks the page as script-enabled before first paint, so scroll reveals can start hidden
// without ever hiding content from visitors who have JavaScript turned off.
const jsFlag = "document.documentElement.classList.add('js')";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={sans.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: jsFlag }} />
      </head>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
