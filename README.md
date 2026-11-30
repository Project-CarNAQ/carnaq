# CarNAQ — pre-launch site and waitlist

The public landing page for CarNAQ, a Shariah-compliant platform for co-owning cars in Pakistan.
It is a Next.js 16 app (App Router, TypeScript, plain CSS) meant to be deployed on Vercel. Waitlist sign-ups are
stored in a Google Sheet.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:3000
```

With no environment variables set, `npm run dev` accepts sign-ups and only logs them to the terminal, so the form
can be tried without the Sheet. A production build (`npm run build && npm start`) refuses sign-ups until the Sheet
is configured.

## Where things are

| Path | What it is |
| --- | --- |
| `app/page.tsx` | The landing page: every section and all its copy |
| `app/globals.css` | The design system: colours, type, buttons, cards and every section's layout |
| `app/components/` | Nav, waitlist form, listing rail, scroll reveal, footer |
| `app/api/waitlist/route.ts` | `POST /api/waitlist`: validates a sign-up and forwards it to the Sheet |
| `google-apps-script/Code.gs` | The Apps Script that appends sign-ups to the Sheet |
| `app/privacy`, `app/terms`, `app/credits` | Short legal and credit pages |
| `public/photos`, `public/img` | Photographs and the CarNAQ logo |

## Set up the waitlist Sheet (once)

1. Create a Google Sheet, for example "CarNAQ waitlist". Open **Extensions → Apps Script** and paste in
   `google-apps-script/Code.gs`.
2. In Apps Script, open **Project Settings → Script properties** and add `WAITLIST_SECRET` with a long random
   value. You can generate one with `node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"`.
3. Click **Deploy → New deployment → Web app**, set *Execute as: Me* and *Who has access: Anyone*, then deploy.
   Copy the web app URL that ends in `/exec`.
4. Each time you change the script, deploy a new version under **Manage deployments**. Otherwise the old code keeps
   running.

Sign-ups land on a `Waitlist` tab with these columns: time, email, name, city, role, consent time and source. An email that
is already on the list is not added twice.

## Deploy on Vercel

1. Push this folder to a GitHub repository, then in Vercel choose **Add New → Project** and import it. The
   defaults are correct for Next.js.
2. Under **Settings → Environment Variables**, add:
   - `GOOGLE_SHEETS_WEBHOOK_URL`: the Apps Script `/exec` URL
   - `WAITLIST_SECRET`: the same value as the script property
   - `NEXT_PUBLIC_SITE_URL` (optional): the site's public URL, for example `https://carnaq.com`
3. Deploy. To count visits, turn on **Analytics** in the Vercel project. The site already includes the script,
   and it sets no cookies.

`.env.example` lists the same variables, so you can copy it to `.env.local` and test against the real Sheet
locally.

## Photographs

The large photographs are from Unsplash (Unsplash License). The five car photographs in the marketplace preview
are from Wikimedia Commons; `/credits` links each one to its licence. Replace any of them in `public/photos` or
`public/img`, keeping the file names, or update the imports at the top of `app/page.tsx`.
