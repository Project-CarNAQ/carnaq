# CarNAQ: pre-launch website and early access list

The public pre-launch site for CarNAQ, a Shariah-conscious platform for shared vehicle ownership through real-world
asset tokenization, starting in Pakistan. It is built to the CarNAQ pre-launch blueprint with Next.js 16 (App Router,
TypeScript, plain CSS, Zod) and is meant to be deployed on Vercel. Registrations and contact messages are stored in a
Google Sheet.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:3000
```

With no environment variables set, `npm run dev` accepts registrations and messages and only logs them to the
terminal, so the forms can be tried without the Sheet. A production build (`npm run build && npm start`) refuses
them until the Sheet is configured.

## Where things are

| Path | What it is |
| --- | --- |
| `lib/content.ts` | **All homepage copy**, section by section. Edit words here. |
| `lib/site.ts` | Site name, title, description, disclaimer, navigation, contact settings |
| `lib/validations.ts` | Zod schemas shared by the forms and the API |
| `lib/sheets.ts` | Server-only: sends records to the Sheet, rate limiting |
| `components/sections/` | Hero, Opportunity, Solution, HowItWorks, ParticipationModels, Trust, ProductPreview, Vision, Waitlist, FAQ |
| `components/layout/` | Navbar, Footer, the frame for supporting pages |
| `app/globals.css` | The design system: navy, ivory and gold, type, components |
| `app/api/waitlist`, `app/api/contact` | Server endpoints that validate and store submissions |
| `app/privacy-policy`, `app/terms`, `app/contact`, `app/credits` | Supporting pages |
| `app/opengraph-image.tsx`, `app/sitemap.ts`, `app/robots.ts` | Share image, sitemap, robots.txt |
| `google-apps-script/Code.gs` | The Apps Script that writes to the Sheet |
| `public/preview/` | Real screenshots from the CarNAQ prototype |

## The 3D journey

The homepage is a scroll-driven 3D journey in nine chapters: a drive along a road through a series of worlds, with
the CarNAQ car riding along as a cloud of gold points. A fixed WebGL layer (`components/three/Experience.tsx`, plain
three.js) sits behind the page, and every panel on the page carries `data-stage="n"`. As a panel crosses the middle of
the screen:

- the camera orbits to that stage's keyframe (`KEYS`);
- the car's 43,000 points blend into that stage's shape (`STAGE_SHAPES` in `components/three/shaders.ts`), and once the
  car has come apart each token also gets a solid block;
- the world changes to that stage's sky, sun, ground and horizon (`WORLDS` and `STAGE_WORLD` in
  `components/three/worlds.ts`);
- the road streams past: scrolling is travelling, and glossy blocks drift by.

| Stage | Panel | The scene | World |
| --- | --- | --- | --- |
| 0 | Welcome | The camera flies in through a tunnel of blocks; the car assembles in gold | Midnight gold |
| 1 | The opportunity | One slice of the car (one share) lights up | Royal blue |
| 2 | Introducing CarNAQ | Rear three-quarter view | Royal blue |
| 3–4 | How it works | A scan sweeps the car, then it turns gold (valuation) | Sunset sea |
| 5–6 | How it works | It breaks into 100 token blocks, then splits between owners | Rose dusk |
| 7–8 | Participation models | Owner and investor clusters, then the buyback moves tokens to the owner | Amber dunes |
| 9 | Trust | Tokens form a turning ledger ring | Gold cliffs |
| 10 | Platform preview | The car reassembles and steps back | Starfield |
| 11 | Vision | Head on, stars streaming past | Light speed |
| 12 | Early access | The car beside the form | Gold dawn |

- The `<Flight />` stretches (no words) between Solution and How it works, inside How it works, and before Trust are
  where the camera flies through cloud into the next world (`CLOUD_AT`).
- A final pass adds the cloud, film grain, colour fringing at the edges and a vignette.
- Words pull into focus as they reach the middle of the screen and blur away as they leave (`ScrollFocus`).
- The point cloud is `public/3d/car-points.bin` (301 KB). It was sampled offline from the CC BY 4.0
  [Car Concept](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept) model and is
  credited on `/credits`.
- Phones draw 24,000 points, fewer blocks and no anti-aliasing. Any device that can't hold about 30 frames a second
  drops to a lower resolution after a few seconds.
- With `prefers-reduced-motion` there is no opening flight, no blur on the words, and the scene follows the scroll
  without drifting, turning or twinkling.
- Without WebGL, a still photograph of a car stands in.
- To change what happens in a chapter, edit `KEYS`, `STAGE_SHAPES` and `STAGE_WORLD`, and the matching panel's
  `data-stage`.

## Claims and copy rules

The copy follows the blueprint's safeguards. Keep them when you edit `lib/content.ts`:

- Say "Shariah-conscious" or "designed with Shariah principles in mind". Never say "certified" or "approved"
  until a qualified authority has granted it and allowed you to publish it.
- Never promise fixed or guaranteed returns, and never present simulated figures as performance.
- Label prototype, testnet and planned features as such. The Trust section's `status` field does this.
- Don't describe a token as legal title to a vehicle.
- Don't publish market statistics without a cited, dated source.

The privacy policy and terms are marked as drafts. Have them reviewed before launch.

## Set up the Sheet (once)

1. Create a Google Sheet, for example "CarNAQ early access". Open **Extensions → Apps Script**, paste in
   `google-apps-script/Code.gs` and save.
2. In **Project Settings → Script properties**, add `WAITLIST_SECRET` with a long random value. You can generate
   one with `node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"`.
3. Choose **Deploy → New deployment → Web app**, with *Execute as: Me* and *Who has access: Anyone*. Copy the URL
   that ends in `/exec`.
4. After any change to the script, deploy a new version under **Manage deployments**.

Registrations go to a `Waitlist` tab with these columns: time, email, full name, phone, city, interest, consent,
consent time, status and source. Emails are stored lower-cased, and a repeat registration is not added twice. Contact
messages go to a `Messages` tab.

## Deploy on Vercel

1. Import the GitHub repository in Vercel. The defaults are correct for Next.js.
2. Under **Settings → Environment Variables**, add:
   - `GOOGLE_SHEETS_WEBHOOK_URL`: the Apps Script `/exec` URL (required)
   - `WAITLIST_SECRET`: the same value as the script property (required)
   - `NEXT_PUBLIC_SITE_URL`: the site's public URL, used for canonical links, the sitemap and share cards
   - `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_LINKEDIN_URL`: CarNAQ's real contact email and LinkedIn page. They
     appear in the footer and on `/contact` once set.
3. Deploy, then turn on **Analytics** in the Vercel project. It sets no cookies.
4. Add the site to Google Search Console and submit `/sitemap.xml`.

## Prototype screenshots

`public/preview/` holds screens from the CarNAQ prototype (`carnaq-frontend`), captured at 1440×900 on its built-in
sample data: the investor portfolio, the buy-tokens dialog, the owner dashboard and the admin overview. One change was
made: a Honda City image that the prototype linked to a web page instead of an image file was replaced with the
Honda City photograph the later prototype bundles. The site captions them as prototype screens with simulated figures.
Replace them with fresh captures as the product moves on, keeping the file names.

## Photographs

The large photographs are from Unsplash (Unsplash License). The car photographs credited on `/credits` are from
Wikimedia Commons.
