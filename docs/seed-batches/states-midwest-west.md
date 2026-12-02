# Batch: states-midwest-west (checked 2026-11-29)

Pages were read through WebFetch, which returns a model summary of each page rather than the raw text (the Indiana PDF was read as extracted text). Spot-check dates and amounts before publishing.

| seedKey | official URL(s) actually read | confirmed | could NOT confirm |
| --- | --- | --- | --- |
| wisconsin-dpi-robotics-league-participation-grant | https://dpi.wi.gov/steam/grants/robotic-league | $6,000 cap, Oct 5 2026 close, eligibility, uses, match | open date |
| indiana-idoe-k12-robotics-competition-grant | https://www.in.gov/doe/students/stem-education/; guidance PDF https://drive.google.com/file/d/1CM7QGBJcVSEyOSezrhvDGh_fi_ZOyTO9/view | dates, caps, match, uses, eligibility | next cycle |
| utah-stem-action-center-competition-grant | https://stem.utah.gov/educators/funding/stem-competition-grant/ | $5,000 cap, Aug 1–31 annual, uses | year attached to the dates |
| high-tech-kids-minnesota-team-grants | https://hightechkids.org/team-funding/; https://hightechkids.org/team-funding/mn-deed-grant/ ; https://form.jotform.com/hightechkids/team-grants-common-application | MN eligibility, reimbursement, form reads closed | amounts, dates, open/closed conflict |
| high-tech-kids-lean-leadership-lab-ftc-grant | https://hightechkids.org/team-funding/mn-deed-grant/ | $500, Mar 31 2027, criteria | uses, org types |
| ortop-oregon-team-support-award | https://ortop.org/for-teams/team-support/ | application open, schools and nonprofits | amount, deadline, programs (application form returned 403) |
| first-in-michigan-fll-challenge-rookie-grant | https://firstinmichigan.us/FLL-Challenge/start-a-rookie-team-with-grants/; https://firstinmichigan.us/FLL-Challenge/grants/ | in-kind items, eligibility | deadline |
| first-in-michigan-ftc-rookie-team-grant | https://firstinmichigan.us/FTC/start-a-team/; https://firstinmichigan.us/FTC/grants/ | coverage, eligibility, hold purchases | deadline |
| kc-stem-alliance-ftc-team-grant | https://www.kcstem.org/what-we-do/targeted-grant-making/ | counties, Sep 18 deadline, eligibility | amounts, uses |
| kc-stem-alliance-frc-team-grant | https://www.kcstem.org/what-we-do/targeted-grant-making/ | counties, Sep 21 opening | deadline (TBD), application link, amounts |
| iowa-stem-scale-up-first-tech-challenge | https://engineering.uiowa.edu/ftc-stem-scale-program; https://educate.iowa.gov/iowa-stem/stem-scale/educator-application ; https://educate.iowa.gov/iowa-stem/stem-scale/stem-scale-program-menu | FTC on 2026-27 menu, coverage, Mar 10 2026 close | 2027 dates and terms |
| triangle-communications-youth-technology-grant | https://www.itstriangle.com/education-support/youth-club-organization-technology-grant; https://www.mtroboticsalliance.org/resources/grants | up to $500, Feb 15, robotics clubs named | county list on funder page, deadline year |
| south-dakota-space-grant-dan-swets-robotics-materials-award | https://www.sdstate.edu/mechanical-engineering/south-dakota-space-grant-consortium/educator-faculty-opportunities-sdsgc | $5,000 max, Jan 22 2027, eligibility | grade levels; application portal did not render |
| wyoming-space-grant-robotics-tech-funding | https://wyomingspacegrant.org/k12programs/robotics-programs/ | $500, rolling, uses | FIRST not named |

## Dropped

- Argosy California rookie grant, PG&E Foundation FIRST grant, HSC FIRST Robotics grant, Autodesk Michigan grant, FIM FRC New Team Grant: also verified here, but removed because prisma/seed-batches/robotics-sponsors.ts already carries them (avoids duplicate seedKeys).
- FIRST Washington grant (closed Oct 5 per a search summary): firstwa.org returned 403.
- Washington OSPI robotics funding: only older sole-source and budget notices found; no team application.
- Minnesota DEED Robotics Teams program: page text did not include program details; no current round found.
- Oregon ODE FIRST grant: ODE page returned 404; a search summary says ORTOP now manages it.
- Illinois Matching Funds and hardship grants (FIRST Illinois Robotics): form returned 401; no terms or season published. The FLL Challenge grants page is last season's.
- FIRST Indiana team grants: site failed to load (TLS error).
- Gianforte Family Foundation robotics club sponsorship (MT): only partner pages describe it; the foundation's pages do not mention it, and partner amounts conflict ($1,000 vs $1,500). Worth a follow-up.
- North Dakota Space Grant competition teams: funding paused; page stale.
- Idaho Space Grant travel grants and Alaska Space Grant pre-college awards: eligibility unclear, cost share required, or equipment excluded.
- Alaska FTC hardship: same program as the existing FTC Hardship Grant.
- Michigan MDE 99h and Toyota: already listed. Gear Up Grant (Michigan): $150, closed, run by one team.
- Arizona (ASU FLL, AZFirst), Colorado FIRST, Ohio FIRST, Wisconsin FIRST: pages unavailable, empty or outdated.
- FRS Community Grant: national, outside this lane (possible lead for the national lane).

## Coverage gaps

No entry for AK, AZ, CO, HI, ID, IL, ND, NE, NM, NV, OH or WA. The shared web search budget ran out before follow-up searches for Indiana, Nevada, Arizona, South Dakota and Montana could run; those states were checked by direct page fetches only after that point.
