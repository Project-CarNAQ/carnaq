import Image from "next/image";
import { Nav } from "./components/Nav";
import { Reveal } from "./components/Reveal";
import { Rail } from "./components/Rail";
import { WaitlistForm } from "./components/WaitlistForm";
import { Footer } from "./components/Footer";
import { Chevron, Check } from "./components/Icons";

import hero from "@/public/photos/hero-silhouette.jpg";
import highway from "@/public/photos/night-highway.jpg";
import driver from "@/public/photos/driver-dusk.jpg";
import city from "@/public/photos/city-taillights.jpg";
import workshop from "@/public/photos/workshop.jpg";
import road from "@/public/photos/mountain-road.jpg";
import corolla from "@/public/img/corolla-altis.jpg";
import hondaCity from "@/public/img/honda-city.jpg";
import alto from "@/public/img/suzuki-alto.jpg";
import yaris from "@/public/img/toyota-yaris.jpg";
import tucson from "@/public/img/hyundai-tucson.jpg";

/* ------------------------------------------------------------------ content */

const steps = [
  ["Listed", "The owner lists the car and uploads its registration and ownership papers."],
  ["Documents verified", "Identity and papers are checked, and the car is valued against current market prices."],
  ["Shariah certified", "An independent Shariah auditor reviews the contract and certifies it."],
  ["Live for investors", "Shares go on sale. Every month, the car's income is split by ownership."],
];

const listings = [
  { img: corolla, name: "Toyota Corolla Altis", meta: "Ride-hailing · Lahore", sold: 62, status: "Live", tone: "live", contract: "Musharakah", term: "Open-ended" },
  { img: hondaCity, name: "Honda City", meta: "Rental · Karachi", sold: 85, status: "Live", tone: "live", contract: "Diminishing", term: "36 months" },
  { img: alto, name: "Suzuki Alto", meta: "Ride-hailing · Islamabad", sold: 100, status: "Fully funded", tone: "funded", contract: "Musharakah", term: "Open-ended" },
  { img: yaris, name: "Toyota Yaris", meta: "Ride-hailing · Rawalpindi", sold: 0, status: "Shariah review", tone: "review", contract: "Diminishing", term: "24 months" },
  { img: tucson, name: "Hyundai Tucson", meta: "Weddings and events · Lahore", sold: 0, status: "Documents check", tone: "review", contract: "Ijarah", term: "12 months" },
];

const contracts = [
  ["Musharakah", "Permanent co-ownership", "The owner and investors own the car together. Profit and loss are shared in line with each person's stake."],
  ["Diminishing Musharakah", "Gradual buy-back", "Each quarter the owner buys back shares at a fairly valued price, until the car is fully theirs again."],
  ["Ijarah", "Usage rights", "Shareholders can book days to drive the car themselves, in line with the shares they hold."],
];

const safeguards = [
  ["Five independent checks", "Identity, papers, valuation, contract and deposit are all checked before a single share is sold."],
  ["An independent Shariah auditor", "Every contract is certified by a Shariah auditor who doesn't work for the owner or for us."],
  ["Owner security deposit", "Each owner leaves a deposit. If income is misreported, it goes to the investors."],
  ["A 4% risk reserve", "Part of each month's income is set aside to cover repairs and slow months."],
  ["A record you can check", "Every income report and every payout is recorded, and can't be quietly changed later."],
];

const roadmap = [
  ["Now", "Building the platform", "Listings, checks, contracts and monthly payouts, end to end.", true],
  ["Next", "A pilot with partner fleets", "A small group of cars and investors in Pakistan, to prove it on the road.", false],
  ["Then", "Public launch", "Opening to everyone, starting with the people on this waitlist.", false],
  ["Later", "Beyond cars", "Ride-hailing fleets, tractors for farmers and construction equipment.", false],
] as const;

const faqs = [
  ["What exactly do I own when I buy shares?", "A proportional share of one specific, verified car under a certified contract. Your part of the car's income follows your part of its shares."],
  ["How is income calculated and paid?", "Owners report income every month and it is checked before payout. After running costs and the risk reserve, the rest is split across all shareholders by ownership."],
  ["What makes it Shariah-compliant?", "There is no interest anywhere in the structure. Returns come from a real car's real use, profit and loss are shared, and every contract is certified by an independent Shariah auditor."],
  ["Can I sell my shares before the term ends?", "Yes. Verified investors will be able to list shares for resale, and the contract's terms, including any buy-back schedule, move with them."],
  ["What if a car's income is misreported?", "Every listing is backed by an owner security deposit, which goes to the investors if reported income turns out to be false. Disputes follow a documented process."],
  ["When does CarNAQ launch?", "We are building it now. A pilot opens in Pakistan first, and people on the waitlist hear about it before anyone else."],
];

/* ------------------------------------------------------------------ page */

export default function Home() {
  return (
    <>
      <Nav />
      <main id="main">
        {/* HERO */}
        <section className="hero" id="top" aria-labelledby="hero-title">
          <div className="hero__media">
            <Image src={hero} alt="" fill sizes="100vw" placeholder="blur" loading="eager" fetchPriority="high" />
          </div>
          <div className="wrap hero__body">
            <div className="hero__copy">
              <p className="hero__tag">
                <i aria-hidden="true" /> In development · Pilot launching in Pakistan
              </p>
              <h1 className="display" id="hero-title">
                Co-own a car.
                <br />
                The halal way.
              </h1>
              <p className="lead">
                CarNAQ splits verified cars into shares. Owners raise money without interest. Investors earn from what
                the car actually earns.
              </p>
              <div className="btn-row">
                <a className="btn btn--primary" href="#waitlist">
                  Join the waitlist
                </a>
                <a className="btn btn--secondary" href="#how">
                  How it works
                </a>
              </div>
            </div>
          </div>
          <div className="wrap">
            <dl className="hero__facts">
              <div>
                <dt>0%</dt>
                <dd>Interest, ever</dd>
              </div>
              <div>
                <dt>5 checks</dt>
                <dd>Before any car goes live</dd>
              </div>
              <div>
                <dt>Monthly</dt>
                <dd>Payouts by ownership</dd>
              </div>
            </dl>
          </div>
        </section>

        {/* INTRO */}
        <section className="section" aria-labelledby="intro-title">
          <div className="wrap intro">
            <div className="intro__side reveal">
              <h2 className="label" id="intro-title">
                One car. Many owners.
              </h2>
            </div>
            <div className="reveal" style={{ display: "grid", gap: 40 }}>
              <p className="statement">
                A car in Pakistan earns every day — on ride-hailing apps, as a rental, at weddings.{" "}
                <span className="dim">
                  CarNAQ lets the people who own it share that income, and lets everyone else own a real part of it.
                </span>
              </p>
              <a className="link" href="#how">
                <span>See how it works</span>
                <Chevron />
              </a>
            </div>
          </div>
        </section>

        {/* PROBLEM BAND */}
        <section className="band" aria-labelledby="band-title">
          <div className="band__media">
            <Image src={highway} alt="Light trails from traffic on a city motorway at night" fill sizes="100vw" placeholder="blur" />
          </div>
          <div className="wrap">
            <div className="band__copy reveal">
              <span className="label">Why CarNAQ</span>
              <h2 className="h2" id="band-title">
                Vehicles earn every day. Almost nobody can invest in them.
              </h2>
              <p className="lead">
                Car loans charge interest that many people won&apos;t accept, and informal partnerships run on trust alone.
                CarNAQ replaces both with a written, certified contract.
              </p>
            </div>
          </div>
        </section>
        <section className="section section--flush-top" aria-label="Key figures">
          <div className="wrap">
            <dl className="stats reveal">
              <div>
                <dt>16–22%</dt>
                <dd className="body">What a conventional car loan in Pakistan costs a year, charged as interest.</dd>
              </div>
              <div>
                <dt>0%</dt>
                <dd className="body">Interest on CarNAQ. Returns come only from the car&apos;s real income.</dd>
              </div>
              <div>
                <dt>4%</dt>
                <dd className="body">Of monthly income kept in a risk reserve for repairs and slow months.</dd>
              </div>
            </dl>
          </div>
        </section>

        {/* AUDIENCES */}
        <section className="section" aria-labelledby="who-title">
          <div className="wrap">
            <div className="head reveal">
              <span className="label">Two ways in</span>
              <h2 className="h2" id="who-title">
                Built for the people behind the wheel, and beside it.
              </h2>
            </div>
            <div className="tiles">
              <article className="tile reveal">
                <div className="tile__media">
                  <Image src={driver} alt="A driver with both hands on the wheel at dusk" fill sizes="(max-width: 767px) 100vw, 50vw" placeholder="blur" />
                </div>
                <div className="tile__body">
                  <span className="small">For car owners</span>
                  <h3 className="h3">Raise money against your car, without interest.</h3>
                  <p className="body">
                    Sell part of your car to investors, keep driving it to earn, and buy the shares back over time if you
                    choose.
                  </p>
                  <a className="link" href="#waitlist">
                    <span>Join as an owner</span>
                    <Chevron />
                  </a>
                </div>
              </article>
              <article className="tile reveal">
                <div className="tile__media">
                  <Image src={city} alt="Red tail lights of a car on a city street at golden hour" fill sizes="(max-width: 767px) 100vw, 50vw" placeholder="blur" />
                </div>
                <div className="tile__body">
                  <span className="small">For investors</span>
                  <h3 className="h3">Own part of a real, working car.</h3>
                  <p className="body">
                    Buy shares in verified cars that earn from ride-hailing and rentals, and receive your part of the income
                    every month.
                  </p>
                  <a className="link" href="#waitlist">
                    <span>Join as an investor</span>
                    <Chevron />
                  </a>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="section" id="how" aria-labelledby="how-title">
          <div className="wrap">
            <div className="head reveal">
              <span className="label">How it works</span>
              <h2 className="h2" id="how-title">
                From listing to monthly income, in four steps.
              </h2>
            </div>
            <ol className="steps">
              {steps.map(([title, text], i) => (
                <li className="step" key={title}>
                  <span className="step__num">0{i + 1}</span>
                  <h3 className="h4">{title}</h3>
                  <p className="body">{text}</p>
                </li>
              ))}
            </ol>
            <p className="steps__note body reveal">
              <strong>Every month</strong>
              <span>Income, less running costs and a 4% risk reserve, is paid out to every shareholder by ownership.</span>
            </p>
          </div>
        </section>

        {/* MARKETPLACE PREVIEW */}
        <section className="section" id="marketplace" aria-labelledby="market-title">
          <div className="wrap">
            <Rail
              label="Example listings"
              head={
                <>
                  <span className="label">Marketplace preview</span>
                  <h2 className="h2" id="market-title">
                    A first look at what you&apos;ll invest in.
                  </h2>
                </>
              }
            >
              {listings.map((l) => (
                <article className="listing" key={l.name}>
                  <div className="listing__media">
                    <Image src={l.img} alt={l.name} fill sizes="(max-width: 767px) 82vw, 30vw" placeholder="blur" />
                  </div>
                  <div className="listing__body">
                    <div className="listing__top">
                      <div>
                        <h3 className="listing__name">{l.name}</h3>
                        <p className="listing__meta">{l.meta}</p>
                      </div>
                      <span className={`chip chip--${l.tone}`}>
                        <i aria-hidden="true" />
                        {l.status}
                      </span>
                    </div>
                    <div className="meter">
                      <div className="meter__bar" aria-hidden="true">
                        <i style={{ transform: `scaleX(${l.sold / 100})` }} />
                      </div>
                      <div className="meter__row">
                        <span>Shares sold</span>
                        <b>{l.sold}%</b>
                      </div>
                    </div>
                    <dl className="listing__facts">
                      <div>
                        <dt>Contract</dt>
                        <dd>{l.contract}</dd>
                      </div>
                      <div>
                        <dt>Term</dt>
                        <dd>{l.term}</dd>
                      </div>
                    </dl>
                  </div>
                </article>
              ))}
            </Rail>
            <p className="small preview-note">Example listings from the CarNAQ prototype. Not live offers.</p>
          </div>
        </section>

        {/* CONTRACTS */}
        <section className="section" id="contracts" aria-labelledby="contracts-title">
          <div className="wrap">
            <div className="head reveal">
              <span className="label">Shariah contracts</span>
              <h2 className="h2" id="contracts-title">
                Three ways to share a car. Each one certified.
              </h2>
            </div>
            <div className="cards">
              {contracts.map(([name, kicker, text]) => (
                <article className="card reveal" key={name}>
                  <span className="card__kicker">{kicker}</span>
                  <h3 className="h3">{name}</h3>
                  <div className="card__rule" />
                  <p className="body">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* SAFEGUARDS */}
        <section className="section" id="safeguards" aria-labelledby="safe-title">
          <div className="wrap split">
            <div className="split__media reveal">
              <Image src={workshop} alt="A car being inspected in a dimly lit workshop" fill sizes="(max-width: 899px) 100vw, 50vw" placeholder="blur" />
            </div>
            <div>
              <div className="reveal" style={{ display: "grid", gap: 20 }}>
                <span className="label" style={{ marginBottom: 0 }}>
                  Safeguards
                </span>
                <h2 className="h2" id="safe-title">
                  Nobody has to take anyone&apos;s word for it.
                </h2>
                <p className="lead">Every car on CarNAQ goes through the same checks, and stays under them for as long as it earns.</p>
              </div>
              <ol className="list">
                {safeguards.map(([title, text], i) => (
                  <li className="reveal" key={title}>
                    <span className="list__num">0{i + 1}</span>
                    <div className="list__body">
                      <h3 className="h4">{title}</h3>
                      <p className="body">{text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* ROADMAP */}
        <section className="section" id="roadmap" aria-labelledby="road-title">
          <div className="wrap">
            <div className="head reveal">
              <span className="label">Where we are</span>
              <h2 className="h2" id="road-title">
                What we&apos;re building, and what comes next.
              </h2>
            </div>
            <div className="wide-media reveal">
              <Image src={road} alt="A lorry on a mountain road winding into a valley" fill sizes="100vw" placeholder="blur" />
            </div>
            <ol className="roadmap">
              {roadmap.map(([when, title, text, now]) => (
                <li className={`phase reveal${now ? " phase--now" : ""}`} key={when}>
                  <span className="phase__when">
                    <i aria-hidden="true" />
                    {when}
                  </span>
                  <h3 className="h4">{title}</h3>
                  <p className="body">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* FAQ */}
        <section className="section" id="faq" aria-labelledby="faq-title">
          <div className="wrap faq-grid">
            <div className="reveal">
              <span className="label">FAQ</span>
              <h2 className="h2" id="faq-title">
                Questions, answered.
              </h2>
            </div>
            <div className="faq reveal">
              {faqs.map(([q, a], i) => (
                <details key={q} open={i === 0}>
                  <summary>
                    {q}
                    <span className="faq__icon" aria-hidden="true" />
                  </summary>
                  <p className="body">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* WAITLIST */}
        <section className="section join" id="waitlist" aria-labelledby="join-title">
          <div className="join__media" aria-hidden="true">
            <Image src={hero} alt="" fill sizes="100vw" />
          </div>
          <div className="wrap join__grid">
            <div className="join__copy reveal">
              <span className="label" style={{ marginBottom: 0 }}>
                Pre-launch waitlist
              </span>
              <h2 className="h2" id="join-title">
                Be first in line.
              </h2>
              <p className="lead">Join the waitlist and we&apos;ll email you when the CarNAQ pilot opens.</p>
              <ul className="join__points">
                {["Early access to the first listed cars", "One email at launch. No spam", "Leave the list at any time"].map((t) => (
                  <li key={t}>
                    <Check />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="reveal">
              <WaitlistForm />
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <Reveal />
    </>
  );
}
