# Merge plan: Sponsorship Tracker into Grants Finder

Source (read-only reference): `C:\Users\Found\AppData\Local\Temp\claude\3cddecec97d91d68\5702a347-cd38-426b-af56-ff62eb4d3ba2\scratchpad\merge-backup-20261202\sponsorship-tracker`

Decisions (from the user):
- One database and ORM: **Prisma** (Grants Finder's existing setup). Tracker SQL and Drizzle code are ported, not kept.
- Keep the tracker's **sign-in, approval and roles** (better-auth, ported to the Prisma adapter).
- The tracker has **no real data** (no `.env`, only `.env.example`). No data migration.

## Routes
- Grant browsing stays at `/` and `/grants...`. Nothing changes there.
- Tracker screens live under `/sponsors/*`: `/sponsors` (dashboard), `/sponsors/companies`, `/sponsors/companies/new`, `/sponsors/companies/[id]`, `/sponsors/emails`, `/sponsors/emails/[id]`, `/sponsors/money`, `/sponsors/money/[id]`, `/sponsors/import`, `/sponsors/settings`.
- Auth pages: `/sign-in`, `/pending`, `/reset-password`, and `/api/auth/[...all]`.
- Inbound mail: `/api/sponsors/inbound`. Export: `/api/sponsors/export`. Version: `/api/sponsors/version`.

## Prisma model names (owned by the schema agent; everyone else uses these)
Auth (better-auth defaults): `User`, `Session`, `Account`, `Verification`.
Tracker: `Organization`, `Claim`, `Contact`, `Outreach`, `Email`, `Tier`, `Award`, `Payment`, `AuditLog`.
Grant data stays as it is: `Grant` and the existing Grants Finder models.

## File ownership (one agent per area; do not edit another area's files)
- **schema**: `prisma/schema.prisma`, `prisma/migrations/**`, `src/lib/db.ts` (or the Prisma client module already in use).
- **auth**: `src/lib/auth*.ts`, `src/lib/session*.ts`, `src/app/api/auth/**`, `src/app/sign-in`, `src/app/pending`, `src/app/reset-password`, `src/components/auth-*`, `proxy.ts`.
- **logic**: `src/lib/sponsors/**` except import and inbound files (duplicates, orgs, awards, queries, emails, exporter, labels, money, match, admin, actor).
- **intake**: `src/lib/sponsors/import*`, `src/lib/sponsors/inbound*`, `src/lib/sponsors/mail*`, `src/app/api/sponsors/inbound/**`, `src/app/api/sponsors/export/**` (uses **logic**'s exporter), plus their tests.
- **ui** (runs last): `src/app/sponsors/**`, `src/components/sponsors/**`, and any new CSS module files. Restyle to the Grants Finder look (Figtree, Bricolage Grotesque, the ultramarine accent). Keep the tracker's behavior.
- **shared files** (`package.json`, `tsconfig.json`, `next.config.*`, `.env.example`, `README.md`, `AGENTS.md`): the lead (me) edits these. Agents report the changes they need and do not edit them.

## Security items to fix while porting (from the 2026-11-30 reviews)
1. Add an attempt limit to first-admin setup and claim-admin.
2. Pre-registration of another person's address when account email is off: block it unless an admin is approving it.
3. Show `email_verified` in the members list; do not let admins approve unconfirmed accounts without warning.
4. Enforce the 90-day session limit in the session check, not only in `getUser`.
5. Inbound mail: do not trust the `From` header. Verify the sender (svix signature plus sender allowlist) and fix the spoofing issue in `senderAddress`.
6. No hard-coded development secret: fail when `BETTER_AUTH_SECRET` is missing outside development.

## Phases
1. Round 1, in parallel: **schema**, **auth**, **logic**, **intake**.
2. Round 2: **ui** (after schema and logic are done).
3. Lead: shared-file edits, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, then screenshots of sign-in and each sponsor screen at 375px and 1280px.
