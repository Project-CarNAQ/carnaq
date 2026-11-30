import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

/* The frame for supporting pages: navbar, a title, optional meta line, content, footer. */
export function LegalPage({ title, meta, children, wide = false }: { title: string; meta?: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <>
      <Navbar home={false} />
      <main id="main" className="page dark">
        <div className="wrap">
          <h1 className="h2">{title}</h1>
          {meta && <p className="small page__meta">{meta}</p>}
          {wide ? children : <div className="prose">{children}</div>}
        </div>
      </main>
      <Footer home={false} />
    </>
  );
}
