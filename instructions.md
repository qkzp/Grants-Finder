# Grant Inclusion Instructions

These are the rules for deciding **which grants belong in FIRST Grant Finder** and **how to record them**. Follow them when you:

- add or update curated grants in `prisma/seed-data.ts`
- review community submissions before running `npm run grants:approve -- <id>`
- ask an AI agent to research new grants (give it this file)

---

## 1. The core rule

> **A grant is included only if a FIRST robotics team can realistically win it and spend it on the team.**

The money (or in-kind support) must be usable for robotics team costs, such as:

- FIRST season registration and event fees
- robot kits, parts, electronics, raw materials and 3D-printing filament
- tools and shop equipment (CNC, hand and power tools)
- CAD and programming software
- travel to competitions
- outreach and STEM-education events run by the team

The grant does **not** need the word "robotics" in its name. A general community or education grant qualifies when a robotics team is an eligible applicant and can use the funds for team costs.

---

## 2. Grant tiers

Every grant fits one of these tiers. Tiers 1 and 2 are included; Tier 3 is excluded.

### Tier 1: Robotics-specific (always in scope)
These programs exist specifically to fund FIRST or robotics teams.

Examples already in the directory: FTC Sibling Grant, John Deere FIRST Grant, Boeing / BAE Systems / Dow FIRST grants, Gene Haas Foundation, NASA Robotics Alliance, REV Robotics sponsorship, Onshape/PTC.

### Tier 2: General STEM, education or community grants (in scope; they work the same way)
These are open funders that support schools, youth programs or local nonprofits, where a robotics team qualifies and can direct the money to team costs. **Treat them exactly like Tier 1 grants**: same fields, same verification, same display.

Examples of this kind of funder:

| Funder (example) | Why it fits |
| --- | --- |
| **TD Charitable Foundation** | A bank foundation that funds community and education nonprofits in its service area. A school or booster club can request support for a youth STEM program such as a robotics team. |
| **Walmart Spark Good (local community grants)** | Local store and community grants for eligible nonprofits and schools. A team can apply through its school or booster organization for team expenses. |
| **WSFS (WSFS Bank / WSFS CARES Foundation)** | Regional community giving that supports education and youth programs in WSFS's market area. This is relevant for Delaware-area teams. |

Include a Tier 2 grant **only if all of these are true**:

1. **An eligible applicant** can be a public or charter school, a private school, a 501(c)(3), a booster club or parent organization, or a community team with a fiscal sponsor.
2. **The stated purpose allows** education, STEM, youth development or community programs. A grant for an unrelated cause such as housing or health care alone does not qualify.
3. **The funds can be spent on team costs** (see the list in section 1).
4. **The application is open to the public.** If it is by invitation only or needs an employee nomination, include it only when that path is realistic for teams, and record it in `confirmationNeeded`.
5. **The program is current**, meaning it ran in the current or most recent cycle and is expected to recur.

The specific facts for the examples above change often: service areas, amounts, deadlines and eligible applicant types. **Verify every detail on the funder's own site before adding a record.** Never copy these details from this file.

### Tier 3: Out of scope (do not add)
- Scholarships or awards to **individual students** rather than teams or organizations.
- Grants for causes unrelated to youth, education or STEM.
- Programs that require a **purchase, entry fee or paid membership** to apply.
- Coupons and affiliate offers. Team discounts from robotics suppliers are allowed (decided 2026-12-05) when the title or amount says "discount". Real in-kind sponsorship, such as free parts or software, is fine.
- Programs for which you can't find an official source page.
- One-time programs that have ended and will not recur.
- Anything aimed only at outside the U.S. (the directory covers the 50 states and D.C.).

---

## 3. Verification checklist (required for every record)

Before adding or approving a grant:

- [ ] The source is the **funder's official page** or FIRST's official page, not a blog or aggregator.
- [ ] The tier is confirmed (Tier 1 or 2) using the rules above.
- [ ] Eligible applicant types are confirmed.
- [ ] The geographic area is confirmed: nationwide, or an exact list of states.
- [ ] Amounts are confirmed, or left `null` with a clear `amountDisplay` such as "Varies".
- [ ] Open and due dates for the **current** cycle are confirmed. If the cycle is closed and the next one isn't announced, leave both dates `null` and say so in the description.
- [ ] The payment rule is checked: does paying FIRST registration early forfeit the award? Set `doNotPayRegistrationFirst: true` only when the funder or FIRST says so.
- [ ] Every condition the filters can't check (local service area, employee mentor, Title I status, team makeup) is listed in `confirmationNeeded`.
- [ ] `docs/grant-sources.md` has a row with the URLs checked, the date checked, what was confirmed and what was not.

**Never invent dates, amounts, states or URLs.** If you can't verify something, leave it `null` and record the gap.

---

## 4. Field parameters

Each grant record (`SeedGrant` in `src/lib/grants/types.ts`) must follow these rules.

| Field | Rule |
| --- | --- |
| `seedKey` | Stable kebab-case ID, e.g. `wsfs-cares-community-grant`. Never reuse or rename it. |
| `title` | The funder's official program name. Add the season, e.g. "(2026–2027)", for seasonal FIRST grants. |
| `organization` | The funder's legal or common name, e.g. "TD Charitable Foundation". |
| `description` | 2–4 plain sentences: who funds it, what it pays for, and how it applies to a robotics team. For Tier 2, add one sentence on **how a team should apply**, e.g. "Apply through your school or booster club and describe the team as a youth STEM program." |
| `sourceChannel` | `OFFICIAL_FIRST_PORTAL` if applied for through FIRST and credited to the FIRST invoice; otherwise `EXTERNAL_SPONSOR`. Tier 2 is always `EXTERNAL_SPONSOR`. |
| `amountMin` / `amountMax` | Whole USD, or `null` if not published or not a dollar amount. |
| `amountDisplay` | Short and honest: "$500 – $1,500", "Up to $5,000", "Varies", "In-kind parts", "50% registration credit". |
| `openDate` / `dueDate` | `"YYYY-MM-DD"` for the current cycle, or `null` (see the checklist). Status badges are computed from these in America/New_York time. |
| `frequency` | `ANNUAL`, `QUARTERLY` or `ROLLING` (apply any time). Many Tier 2 community programs are `ROLLING` or `QUARTERLY`; confirm which. |
| `doNotPayRegistrationFirst` | `true` only when early payment of FIRST registration forfeits the award. Almost always `false` for Tier 2. |
| `requiresNonprofit` | `true` only if a 501(c)(3) is **strictly** required and schools can't apply. Otherwise `false`. |
| `eligiblePrograms` | FIRST programs that can use it. A Tier 2 grant that doesn't care about program gets all four: `FLL_EXPLORE`, `FLL_CHALLENGE`, `FTC`, `FRC`. |
| `eligibleOrgTypes` | Every applicant type the funder accepts. Tier 2 typically includes `PUBLIC_CHARTER_SCHOOL`, `PRIVATE_SCHOOL` and `NONPROFIT_501C3`, plus `INDEPENDENT_COMMUNITY` only if community groups or fiscal sponsors are allowed. |
| `eligibleTeamStages` | Stages that qualify. Tier 2 is usually all four: `ROOKIE`, `SECOND_YEAR`, `VETERAN`, `SIBLING`. |
| `eligibleStates` | `["NATIONAL"]` **or** a list of state codes, never both. Regional funders (banks, local programs) **must** list their service-area states, e.g. `["DE", "PA", "NJ"]`. |
| `fundingCategories` | `DIRECT_CASH`, `FIRST_DASHBOARD_CREDIT`, `IN_KIND_HARDWARE` and/or `SOFTWARE_CAD`. Tier 2 cash grants use `DIRECT_CASH`. |
| `qualifications` | Short bullets of the funder's real rules. |
| `confirmationNeeded` | Conditions teams must check themselves. These show with a "Verify before applying" badge. Tier 2 examples: "Must be inside the funder's local service area", "Apply through a school or 501(c)(3); individual teams cannot apply directly", "Requests must be framed as youth STEM / education programming". |
| `allowedUses` | Concrete team costs the funds may cover. |
| `applicationUrl` | The official page where teams apply (https only). |
| `sourceUrl` | The official page where the details were verified (https only). |
| `lastVerifiedAt` | The date you checked, `"YYYY-MM-DD"`. |

---

## 5. Approving community submissions

Before you run `npm run grants:approve -- <id>`:

1. Confirm the grant is **Tier 1 or Tier 2** (section 2). Reject Tier 3 with `npm run grants:reject -- <id>`.
2. Open its links and complete the **verification checklist** (section 3).
3. Correct any fields that break the **field parameters** (section 4), for example in `npx prisma studio`. Pay extra attention to `sourceChannel` and `doNotPayRegistrationFirst`, which control the "Official FIRST Portal" label and the red payment warning.
4. If the grant is important enough to keep every season, move it into `prisma/seed-data.ts` with a `seedKey` and a row in `docs/grant-sources.md`.

---

## 6. Re-verifying each season

At the start of every FIRST season, and before major deadlines:

- Re-check every record in `prisma/seed-data.ts` against its `sourceUrl`.
- Update dates, amounts and states, and set `lastVerifiedAt`.
- Remove programs that have ended, or mark them with `null` dates and a note.
- Run `npm test` (the matching tests depend on the seed data), then `npm run db:seed`.
