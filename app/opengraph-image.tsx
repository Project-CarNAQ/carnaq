import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

/* The share card for links on WhatsApp, LinkedIn and X: the hero car, the logo and the tagline, navy and gold. */
export const alt = "CarNAQ: Own a Share. Unlock an Opportunity.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const dataUrl = async (file: string, type: string) =>
  `data:${type};base64,${(await readFile(join(process.cwd(), "public", file))).toString("base64")}`;

export default async function Image() {
  const [car, logo] = await Promise.all([dataUrl("photos/hero-silhouette.jpg", "image/jpeg"), dataUrl("img/carnaq-logo.png", "image/png")]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#000000", fontFamily: "sans-serif" }}>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={car} width={1200} height={750} style={{ position: "absolute", left: 180, top: -70 }} />
        <div style={{ position: "absolute", left: 0, top: 0, width: 1200, height: 630, display: "flex", backgroundImage: "linear-gradient(90deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.9) 40%, rgba(0,0,0,0) 78%)" }} />
        <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 72px", width: "100%" }}>
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          <img src={logo} width={236} height={60} />
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "flex", width: 56, height: 3, background: "#C5A15B" }} />
            <div style={{ display: "flex", flexDirection: "column", fontSize: 68, fontWeight: 700, color: "#F5F4F0", lineHeight: 1.05, letterSpacing: -2 }}>
              <span>Own a Share.</span>
              <span>Unlock an Opportunity.</span>
            </div>
            <div style={{ display: "flex", fontSize: 28, color: "#C5A15B" }}>Vehicle ownership, reimagined. · Early access open</div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
