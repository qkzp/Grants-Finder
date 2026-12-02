# FIRST Grant Finder

A grant & sponsorship finder built for **FIRST Robotics teams** — FLL Explore, FLL Challenge, FTC, and FRC.
Teams enter their FIRST profile (program, team stage, organization type, state, funding need) and get the
grants they are actually eligible for, with:

- **Payment-trap warnings**. Many FIRST-administered grants are forfeited if a team pays its FIRST registration
  invoice before the award is announced. Those grants carry a "Do Not Pay FIRST Registration Yet" tag on the card
  and a full alert in the detail view.
- **Source channel badges** that separate *Official FIRST Portal* grants (applied as FIRST invoice credit) from
  *External Sponsor* programs (applied for directly with the company).
- **Live status badges** (Closing Soon, Open Now, Opens Soon, Dates Unannounced, Closed), computed from the
  calendar date in `America/New_York`.
- **Calendar export**. Each grant with a deadline can be downloaded as an `.ics` file with reminders 14 and 3 days before the due date.
- **Community submissions**. "+ Submit a Grant" saves new grants as `PENDING`. A maintainer approves them from the
  command line before they appear publicly.

Everything runs on free tiers: Next.js on Vercel, PostgreSQL on Neon, and no paid APIs.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router) + React 19 + TypeScript |
| Database | PostgreSQL (Neon free tier), one `DATABASE_URL` |
| ORM | Prisma ORM 7 (`prisma-client` generator + `@prisma/adapter-pg`) |
| Validation | zod 4 (one schema shared by the form and the API) |
| Styling | shadcn/ui (Radix) on Tailwind CSS 4 without preflight, themed by global CSS + CSS Modules |
| Animation | Motion (`motion/react`), honoring reduced-motion |

## Project layout

```
prisma/
  schema.prisma          Grant model + enums
  migrations/            SQL migrations (commit these)
  seed-data.ts           Curated, verified grants (see docs/grant-sources.md)
  seed.ts                Idempotent seed (upsert by seedKey)
prisma.config.ts         Prisma 7 config (datasource URL, seed command)
scripts/grants-approve.ts  Moderation CLI for community submissions
src/
  app/page.tsx           Home page (static shell + client results view)
  app/api/grants/route.ts  GET (match) / POST (submit) handlers
  components/            header, results, detail, shortlist, submit, shared (see docs/design-spec.md)
  components/shadcn/     shadcn/ui primitives, restyled for the theme
  components/GrantFinder.tsx  URL-synced results view (fetch + race protection)
  lib/grants/            Shared contracts: types, matching, status, URL params, validation
  lib/ics.ts             Client-side .ics generator
  lib/prisma.ts          Lazy Prisma client singleton
tests/                   node:test unit tests (matching, status, URL params, .ics)
docs/grant-sources.md    Where every curated grant detail was verified
```

---

## Local setup

**Prerequisites:** Node.js 20.19+ (22 LTS recommended) and npm, plus a PostgreSQL database. A free Neon project works, or run
`npx prisma dev` for a local Prisma Postgres server.

```bash
# 1. Install dependencies (postinstall runs `prisma generate`)
npm install

# 2. Configure the database
cp .env.example .env
#    then edit .env and set DATABASE_URL to your Neon connection string

# 3. Create the tables
npm run db:deploy        # applies prisma/migrations (use `npm run db:migrate` while changing the schema)

# 4. Load the curated grants
npm run db:seed

# 5. Start the app
npm run dev              # http://localhost:3000
```

### Getting a free Neon database

1. Create a free account at <https://neon.tech> and create a project. No credit card is required.
2. In the project dashboard click **Connect** and copy the connection string. It looks like
   `postgresql://USER:PASSWORD@ep-xxxx-pooler.region.aws.neon.tech/neondb?sslmode=require`.
3. Paste it into `.env` as `DATABASE_URL`.
4. Optional: if `prisma migrate` has trouble with the pooled (`-pooler`) host, also set `DIRECT_URL` to the
   non-pooled string. Prisma CLI commands prefer `DIRECT_URL` when it is set, and the app always uses `DATABASE_URL`.

---

## Seeding curated grants

```bash
npm run db:seed          # same as: npx prisma db seed
```

- Curated grants live in `prisma/seed-data.ts`. Each one has a stable `seedKey`.
- The seed validates every record (dates, states, URLs, eligibility flags) before writing anything.
- It then **upserts by `seedKey`**: re-running it updates curated grants in place and never creates duplicates.
- Curated grants removed from `seed-data.ts` are deleted. Only rows *with* a `seedKey` are touched, so
  **community submissions (`seedKey = null`) are never modified or deleted by the seed**.

Each season, update `seed-data.ts` and `docs/grant-sources.md` together, then re-run the seed.

## Approving community submissions

Submissions from **+ Submit a Grant** are stored with `publishStatus = "PENDING"` and stay hidden from the public
directory until a maintainer approves them locally against the same database:

```bash
npm run grants:pending               # list pending submissions (id, title, sponsor, submitter, link)
npm run grants:approve -- <id>       # publish one (sets lastVerifiedAt to today)
npm run grants:reject  -- <id>       # delete a pending submission (curated/published grants are refused)
```

Before approving, verify the details on the sponsor's website. You can fix fields first in Prisma Studio
(`npx prisma studio`).

---

## Deploying to Vercel (free Hobby plan)

1. Push this repository to GitHub/GitLab/Bitbucket.
2. In Vercel, choose **Add New → Project** and import the repo. The framework preset is auto-detected as Next.js. No build
   settings need to change.
3. Under **Settings → Environment Variables**, add `DATABASE_URL` (your Neon connection string) for
   Production and Preview.
4. Deploy. `npm install` runs `prisma generate` via `postinstall`, and `next build` does **not** connect to the
   database. The home page is a static shell and the API routes run per request.
5. Apply migrations and seed the production database from your machine, with `.env` pointing at the production
   Neon database:

   ```bash
   npm run db:deploy
   npm run db:seed
   ```

   Alternatively, set the Vercel build command to `prisma migrate deploy && next build` so migrations apply on each
   deploy.

---

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run lint` | ESLint (Next.js core-web-vitals + TypeScript rules) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Unit tests: matching (incl. the Delaware charter FTC case), statuses, URL params, sorting, `.ics` |
| `npm run db:migrate` | `prisma migrate dev` (create/apply migrations while developing) |
| `npm run db:deploy` | `prisma migrate deploy` (apply committed migrations) |
| `npm run db:seed` | Idempotent curated-grant seed |
| `npm run grants:pending` / `grants:approve -- <id>` / `grants:reject -- <id>` | Moderation CLI |

## How matching works

The filter bar holds five optional filters, and "Any" leaves a filter off. A grant matches when **every** set filter matches:

| Filter | Rule |
| --- | --- |
| FIRST Program | grant lists the program |
| Team Stage | grant lists the stage. **Rookie also matches Sibling-team grants**, because a sibling team (an existing organization adding a team) is itself a first-year team. Those grants show a "Verify before applying" note. Veteran and 2nd-year teams never see first-year-only grants. |
| Organization Type | grant lists the org type (501(c)(3)-only grants list only "501(c)(3) Nonprofit") |
| Location | a state matches grants that are nationwide **or** list that state. "National Opportunities Only" shows nationwide grants only |
| Funding Type | grant offers that funding category |

Some conditions can't be checked by the filters, such as distance to a sponsor's facility, an employee mentor, Title I status, or
team gender makeup. Those appear in the detail view with a **Verify before applying** badge.

Status is computed per request using today's date in `America/New_York`:

| Status | Rule |
| --- | --- |
| Closing Soon | open and due in 0–14 calendar days (inclusive) |
| Open Now | open and due in more than 14 days, rolling, or open with no posted deadline |
| Opens Soon | verified future open date |
| Dates Unannounced | next cycle's dates not published |
| Closed | due date passed (hidden unless "Show Past / Closed Grants" is on) |

## API

`GET /api/grants?program=FTC&stage=ROOKIE&org=PUBLIC_CHARTER_SCHOOL&location=DE&funding=DIRECT_CASH&sort=due&closed=1`

- Every parameter is optional. `sort` is `due` (default), `amount`, or `recent`, and `closed=1` includes closed grants.
- Unknown values return `400`.
- Only `PUBLISHED` grants are returned.

`POST /api/grants` takes a JSON body validated by `src/lib/grants/submission.ts`. It responds `201 { id, publishStatus: "PENDING" }`, or
`400 { error, fieldErrors }` on validation errors.

## Data accuracy

The rules for what counts as an in-scope grant, and how to fill each field, are in [`instructions.md`](instructions.md). In short, a grant must fund robotics team costs. Robotics-specific programs and general STEM/community funders such as TD Charitable Foundation, Walmart Spark Good or WSFS both qualify. Follow that file when adding grants or approving submissions.

Curated grants were verified against sponsor and FIRST pages on the date recorded in each record's `lastVerifiedAt`, with
sources in [`docs/grant-sources.md`](docs/grant-sources.md). Grant programs change every season, so teams should always
confirm details on the sponsor's site before applying. This project is an independent community tool and is not
affiliated with or endorsed by *FIRST*®.
