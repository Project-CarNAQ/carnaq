import { Nav } from "./Nav";
import { Footer } from "./Footer";

/* A plain text page (Privacy, Terms, Credits) in the site's frame. */
export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <Nav home="/" />
      <main id="main" className="page">
        <div className="wrap">
          <h1 className="h2">{title}</h1>
          <div className="prose">{children}</div>
        </div>
      </main>
      <Footer onHome={false} />
    </>
  );
}
