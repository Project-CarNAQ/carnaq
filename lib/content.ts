/*
  All homepage copy, as the chapters of the scroll journey. Edit words here; components only lay them out.
  Wrap words in *asterisks* to set them in the italic display face.

  Claims rules (from the pre-launch blueprint): say "Shariah-conscious" / "designed with Shariah principles in mind",
  never "certified"; no guaranteed or fixed returns; no unsourced statistics; label prototype, testnet and planned
  features as such; a token is never described as legal title to a car. Token counts in the 3D scenes are
  illustrations and are labelled as such.
*/

export const chapters = [
  { n: "01", id: "top", name: "Welcome" },
  { n: "02", id: "opportunity", name: "The Opportunity" },
  { n: "03", id: "solution", name: "Introducing CarNAQ" },
  { n: "04", id: "how-it-works", name: "How It Works" },
  { n: "05", id: "models", name: "Participation Models" },
  { n: "06", id: "trust", name: "Trust & Transparency" },
  { n: "07", id: "preview", name: "Platform Preview" },
  { n: "08", id: "vision", name: "Our Vision" },
  { n: "09", id: "early-access", name: "Early Access" },
] as const;

export const hero = {
  title: "Own a *Share.* Unlock an *Opportunity.*",
  subtitle: "Vehicle ownership, reimagined.",
  body: "CarNAQ is building a Shariah-conscious platform that makes shared vehicle ownership more accessible through real-world asset tokenization.",
  micro: "Be among the first to explore a new approach to vehicle ownership in Pakistan.",
  facts: [
    { label: "Status", value: "Pre-launch" },
    { label: "Market", value: "Pakistan first" },
    { label: "Models", value: "Musharakah · Diminishing Musharakah" },
  ],
  scroll: "Scroll to explore",
};

export const opportunity = {
  title: "An asset worth owning *shouldn’t be out of reach.*",
  body: [
    "Vehicles are valuable real-world assets, but owning one requires substantial capital. Vehicle-based commercial opportunities often remain out of reach for anyone who can’t buy an entire vehicle.",
    "Traditional ownership isn’t the only way to take part. CarNAQ is exploring a more accessible approach: bringing people together to co-own vehicles through structured, transparent and technology-enabled arrangements.",
  ],
  points: [
    { title: "High upfront capital", text: "Buying a whole vehicle takes money most people don’t have at once." },
    { title: "Little structured co-ownership", text: "Shared ownership today usually means informal arrangements between people who know each other." },
    { title: "A need for transparency", text: "Co-owners need clear records of who owns what, what was earned and what was paid out." },
  ],
  caption: "The highlighted slice: one share of one real vehicle.",
};

export const solution = {
  title: "A new dimension of *vehicle ownership.*",
  body: [
    "CarNAQ is a vehicle real-world asset (RWA) tokenization platform that aims to connect vehicle owners and investors through fractional digital ownership.",
    "After vehicle verification, independent valuation and Shariah review, eligible vehicles can be represented through digital tokens on a blockchain, so several people can hold defined interests in one vehicle under the applicable contracts.",
  ],
  cards: [
    { title: "Real assets", text: "Ownership interests linked to physical, verified vehicles." },
    { title: "Blockchain", text: "A digital representation of those interests and a transparent record of transactions." },
    { title: "Co-ownership", text: "Structured participation in a vehicle, set out in a written agreement." },
  ],
  note: "What a token represents: a record of a participant’s defined interest under the co-ownership contract. The contract, not the token on its own, sets out each person’s rights in the vehicle.",
};

export const steps = {
  title: "From physical assets to *shared digital ownership.*",
  items: [
    { n: "Step 01", title: "Vehicle verification", text: "A vehicle undergoes identity checks, documentation verification and an eligibility assessment before anything else happens." },
    { n: "Step 02", title: "Independent valuation", text: "The vehicle receives an assessed value, which provides the basis for determining ownership interests." },
    { n: "Step 03", title: "Digital tokenization", text: "Eligible ownership interests are represented through digital tokens using smart contracts on a blockchain. Here, one vehicle becomes 100 tokens." },
    { n: "Step 04", title: "Structured participation", text: "Participants take part under the applicable ownership and contractual arrangements, with financial records kept transparently." },
  ],
  note: "Blockchain records support the arrangement. On their own they don’t guarantee ownership, prevent fraud or provide legal protection; the contracts and checks around them do that work.",
};

export const models = {
  title: "Different participation needs. *A structured approach.*",
  status: "Proposed models. The final structure is set by the contracts and by Shariah review.",
  legendNote: "Token counts in the scene are an illustration, not a real listing.",
  items: [
    {
      kicker: "Model 01 · Musharakah",
      title: "Commercial *participation*",
      text: "A vehicle is jointly owned and used for commercial purposes, such as ride-hailing or rental. Participants share the resulting profit according to agreed terms, while losses are allocated according to applicable Shariah principles and ownership contributions.",
      split: [40, 25, 20, 15],
    },
    {
      kicker: "Model 02 · Diminishing Musharakah",
      title: "Ownership *buyback*",
      text: "A vehicle owner may progressively acquire investors’ ownership interests through an agreed buyback arrangement, subject to contractual terms and applicable Shariah requirements. Buybacks are set by the contract, not guaranteed.",
      split: [75, 10, 9, 6],
    },
  ],
  owners: ["Vehicle owner", "Investor A", "Investor B", "Investor C"],
};

export type PillarStatus = "Prototype" | "Testnet" | "Planned";
export const trust = {
  title: "Trust should be *built into the structure.*",
  body: "The questions people ask first are about the asset, its value, who owns what and how it meets Shariah principles. Here is how CarNAQ approaches each, and how far along each part is.",
  pillars: [
    { title: "Vehicle verification", text: "Documentation and eligibility checks before a vehicle is listed.", status: "Prototype" as PillarStatus },
    { title: "Independent valuation", text: "A valuation-based approach to assessing each vehicle.", status: "Prototype" as PillarStatus },
    { title: "Smart contracts", text: "Digital records of tokenized interests and relevant transactions.", status: "Testnet" as PillarStatus },
    { title: "Financial transparency", text: "Clear reporting of contributions and distributions to every participant.", status: "Prototype" as PillarStatus },
    { title: "Shariah review", text: "Structuring and review against applicable Shariah principles, by qualified scholars.", status: "Planned" as PillarStatus },
  ],
  legend: {
    Prototype: "Built in the prototype",
    Testnet: "Running on a test network",
    Planned: "Planned, not yet in place",
  } as Record<PillarStatus, string>,
};

export const preview = {
  title: "A smarter way to *experience shared ownership.*",
  body: "We’re building a digital platform that brings vehicle assets, ownership interests and participation records into one connected experience. Here is an early look at the prototype.",
  note: "Screens from the CarNAQ prototype, running on sample data. Figures are simulated, and status labels such as “Certified” show the intended workflow; no certification has been granted.",
  cta: "Get Early Access",
  screens: [
    { key: "portfolio", tab: "Investor portfolio", src: "/preview/investor-portfolio.jpg", caption: "An investor’s holdings: tokens held in each vehicle, the share of the vehicle they represent, and simulated profit." },
    { key: "buy", tab: "Ownership interest", src: "/preview/buy-shares.jpg", caption: "Choosing a number of tokens shows the cost and the percentage of the vehicle it represents." },
    { key: "owner", tab: "Owner dashboard", src: "/preview/owner-dashboard.jpg", caption: "A vehicle owner’s view: funding status, monthly reporting and buyback progress under Diminishing Musharakah." },
    { key: "admin", tab: "Platform oversight", src: "/preview/admin-overview.jpg", caption: "The administration view: listings and KYC waiting for review, disputes, flagged vehicles and the reserve fund." },
  ],
};

export const vision = {
  title: "Making asset ownership *more accessible.*",
  body: [
    "We believe access to valuable assets should not be limited to those who can afford to own them entirely.",
    "CarNAQ aims to bridge the gap between traditional asset ownership and emerging financial technologies by introducing a structured approach to vehicle co-ownership.",
    "Starting with vehicles in Pakistan, our vision is to explore how real-world assets can become more accessible, transparent and digitally connected.",
  ],
  closing: "This is not just about tokenizing vehicles. It’s about *rethinking how people participate in ownership.*",
};

export const waitlist = {
  title: "Be part of *what’s next.*",
  body: "Get closer to the future of vehicle co-ownership. Join the CarNAQ early access community for product updates, launch announcements and invitations to our early rollout.",
  support: "Be among the first to hear from us.",
  notInvestment: "Registering is not an investment, a reservation or a financial commitment, and it doesn’t guarantee access to any future offering.",
  cta: "Join the Early Access List",
  points: ["Product updates as we build", "Launch announcements before anyone else", "Invitations to the early rollout"],
};

export const faqs = [
  { q: "What is CarNAQ?", a: "CarNAQ is a vehicle RWA tokenization platform being developed to enable structured fractional participation in vehicle ownership through digital tokens." },
  { q: "How does fractional ownership work?", a: "Eligible vehicles can be represented by digital tokens that correspond to defined ownership interests, allowing multiple participants to hold portions of an asset under the applicable contractual structure." },
  { q: "Is CarNAQ Shariah-compliant?", a: "CarNAQ is being designed around Shariah principles, including Musharakah and Diminishing Musharakah structures. Its final arrangements are subject to appropriate Shariah review and approval." },
  { q: "Is CarNAQ launching soon?", a: "We are currently preparing for launch. Join the early access list to receive announcements and product updates." },
  { q: "Can I invest right now?", a: "No. This pre-launch website is for information and early access registration only. No investment offers or deposits are being accepted through this website." },
  { q: "Does CarNAQ guarantee profits?", a: "No. Commercial participation involves risks, and profits are not guaranteed. Any future participation will be subject to specific contractual terms and disclosures." },
  { q: "Where does blockchain fit in?", a: "CarNAQ’s prototype uses Polygon-based blockchain infrastructure, currently on the Polygon Amoy test network, to represent ownership interests digitally and record relevant transactions." },
  { q: "Is the platform available throughout Pakistan?", a: "CarNAQ is being developed with the Pakistani market in mind. Availability and eligibility will be announced as the platform progresses." },
];
