// Batch 2 of verified grants (added 2026-12-03). Each record was researched on the funder's
// official page and checked against instructions.md. See docs/grant-sources.md for the sources
// and the items that could not be confirmed.
import type { SeedGrant } from "../src/lib/grants/types";

export const verifiedBatch2Grants: SeedGrant[] = [
  {
    "seedKey": "bangor-savings-bank-foundation-grants",
    "title": "Bangor Savings Bank Foundation Grants",
    "organization": "The Bangor Savings Bank Foundation",
    "description": "The Foundation makes grants of $2,000 to $5,000 (due January 1 or July 1) and $5,001 to $25,000 (due April 1 or October 1) to 501(c)(3) organizations in the area Bangor Savings Bank serves. Education is a stated priority area. A robotics team should apply through its booster club or other 501(c)(3) and describe the team as a youth education and workforce-readiness program.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": 2000,
    "amountMax": 25000,
    "amountDisplay": "$2,000 - $25,000",
    "openDate": null,
    "dueDate": null,
    "frequency": "QUARTERLY",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": true,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "ME",
      "NH",
      "MA"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Applicant must hold 501(c)(3) status and show need for private financial support",
      "Awards are generally limited to the area Bangor Savings Bank serves: Maine, New Hampshire and Essex County, Massachusetts",
      "Political, religious and sectarian causes are excluded; scholarships are not generally supported",
      "Applicants who apply must wait one year before applying again"
    ],
    "confirmationNeeded": [
      "The page does not say which cycle is currently open; confirm the next deadline with the Foundation",
      "The page does not say whether schools can apply directly; apply through a 501(c)(3)",
      "Massachusetts is limited to Essex County",
      "Confirm that robotics or youth STEM fits the Education priority"
    ],
    "allowedUses": [
      "Youth education program costs for a robotics team run by a 501(c)(3)",
      "Program equipment and supplies",
      "General operating expenses at the $2,000 - $5,000 level"
    ],
    "applicationUrl": "https://webportalapp.com/sp/login/bsbfoundation",
    "sourceUrl": "https://www.bangor.com/the-bangor-savings-bank-foundation/",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "ct-space-grant-k12-program-grant",
    "title": "NASA Connecticut Space Grant Consortium K-12 Program Grant",
    "organization": "NASA Connecticut Space Grant Consortium (University of Hartford)",
    "description": "The Consortium's K-12 program funds Connecticut educators and lists robotics team startup supplies and equipment, and robotics teams and engineering clubs, as fundable. Applicants complete an online K-12 application with a budget worksheet and a letter of support from a school administrator. The page does not post amounts or a current deadline.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "Varies",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "PRIVATE_SCHOOL"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "CT"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Program serves K-12 educators and students in Connecticut",
      "Application needs a budget worksheet (Appendix A) and a letter of support from a principal, department chair, superintendent or similar administrator",
      "Award recipients submit a final report"
    ],
    "confirmationNeeded": [
      "Award amounts are not published on the page",
      "No current deadline is posted; contact csgcinfo@hartford.edu or 860-768-4890",
      "Detailed eligibility is not listed; confirm whether community teams without a school can apply"
    ],
    "allowedUses": [
      "Robotics team startup supplies and equipment",
      "Support for robotics teams and engineering clubs"
    ],
    "applicationUrl": "https://app.smartsheet.com/b/publish?EQBCT=dd557e7612ad4fc7897d4795ccc066d9",
    "sourceUrl": "https://ctspacegrant.org/funding-programs/k-12",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "vermont-cf-green-mountain-fund",
    "title": "Green Mountain Fund (Vermont Community Foundation)",
    "organization": "Vermont Community Foundation",
    "description": "The Green Mountain Fund makes grants of $500 to $5,000 to nonprofits, schools and municipal entities serving Lamoille or Orleans County or neighboring communities. Applications are accepted at any time and grant activities must occur within one year. A robotics team should apply through its school or nonprofit and frame the request around expanding opportunity for low-income youth and families.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": 500,
    "amountMax": 5000,
    "amountDisplay": "$500 - $5,000",
    "openDate": null,
    "dueDate": null,
    "frequency": "ROLLING",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "VT"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Applicant must be a nonprofit, school or municipal entity whose service area includes Lamoille or Orleans County or a neighboring community",
      "Applicants must meet the Foundation's General Applicant Guidelines",
      "Applications go through the Online Grants Manager; notification takes 8 to 10 weeks"
    ],
    "confirmationNeeded": [
      "Must serve Lamoille County, Orleans County or neighboring communities",
      "Focus areas are low-income youth and families, environment, food security, community belonging and children's health; frame the team accordingly",
      "Capital campaigns, deficit funding and expenses already incurred are not funded"
    ],
    "allowedUses": [
      "Youth program costs that expand opportunity for low-income youth",
      "Program supplies and equipment for new or continuing programs"
    ],
    "applicationUrl": "https://vermontcf.org/our-impact/programs-and-funds/green-mountain-fund",
    "sourceUrl": "https://vermontcf.org/our-impact/programs-and-funds/green-mountain-fund",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "vermont-cf-opportunity-fund-southshire-youth",
    "title": "Opportunity Fund for Southshire Youth",
    "organization": "Vermont Community Foundation",
    "description": "This fund gives small grants of $500 to $5,000, and one large grant of up to $10,000 each year, for youth-focused programs serving teens in grades 6 to 12 in Bennington, North Bennington, Pownal, Shaftsbury and Woodford. Groups without 501(c)(3) status may apply with a tax-exempt organization, school or municipality as fiscal sponsor. A robotics team should present itself as a youth club that brings teens together and opens access to new activities.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": 500,
    "amountMax": 10000,
    "amountDisplay": "$500 - $5,000 (one large grant up to $10,000)",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "NONPROFIT_501C3",
      "INDEPENDENT_COMMUNITY"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "VT"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Programs must serve teens entering or enrolled in grades 6 to 12 in Bennington, North Bennington, Pownal, Shaftsbury or Woodford",
      "Fiscal sponsor allowed for groups without 501(c)(3) status",
      "Applications go through the Online Grants Manager"
    ],
    "confirmationNeeded": [
      "The page shows a window of July 27 to September 7, 2027 but labels headings 2026; confirm the correct cycle with the fund contact",
      "The current-year window has closed; dates are left blank until confirmed",
      "Funds cannot cover activities that already took place"
    ],
    "allowedUses": [
      "Youth-led or youth-focused programs that bring teens together",
      "Costs of a new team or club activity open to local teens"
    ],
    "applicationUrl": "https://vermontcf.org/funds/ofsy/",
    "sourceUrl": "https://vermontcf.org/funds/ofsy/",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "vermont-cf-hills-and-hollows-fund",
    "title": "Hills and Hollows Fund (Poultney Area)",
    "organization": "Vermont Community Foundation",
    "description": "The Hills and Hollows Fund supports educational opportunities, children and families in Poultney and nearby communities. Hollows grants run $250 to $1,500 for educational and enriching activities for children and youth, and Hills grants run $1,501 to $7,500. Schools, municipal entities and nonprofits serving the area may apply; a robotics team should apply through its school or nonprofit as an educational enrichment program.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": 250,
    "amountMax": 7500,
    "amountDisplay": "$250 - $7,500",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "VT"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Applicant must be a school, municipal entity or nonprofit whose service area includes Poultney or nearby communities",
      "Applications accepted January 1 to September 1 on a rolling basis or until funds run out",
      "Grant activities must occur within one year of the award"
    ],
    "confirmationNeeded": [
      "The 2026 window closed September 1; applications submitted September 2 to December 31 are not considered, so the next window opens January 1, 2027 (confirm on the page)",
      "Programs and events must be in ADA-accessible spaces",
      "Capital campaigns, endowments, deficit funding and expenses already incurred are not funded"
    ],
    "allowedUses": [
      "Educational and enrichment activities for children and youth",
      "Seed money for new youth programs"
    ],
    "applicationUrl": "https://vermontcf.org/funds/hills-hollows/",
    "sourceUrl": "https://vermontcf.org/funds/hills-hollows/",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "vermont-cf-walter-cerf-community-fund",
    "title": "Walter Cerf Community Fund",
    "organization": "Vermont Community Foundation",
    "description": "The Walter Cerf Community Fund prioritizes education, historic preservation, social services and the arts, mainly in Addison County and Brandon, with some statewide funding. Small grants of $500 to $5,000 can support project or general operating needs, and large grants go up to $25,000 for project-specific requests. A robotics team should apply through a school or nonprofit as an education project serving Addison County.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": 500,
    "amountMax": 25000,
    "amountDisplay": "$500 - $5,000 (large grants up to $25,000)",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "VT"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Organization must be located in or serve Addison County or Brandon, or have a statewide constituency",
      "Applicants must meet the Foundation's General Applicant Guidelines",
      "About 70% of funds go to Addison County and Brandon programs"
    ],
    "confirmationNeeded": [
      "The page shows an April 20 to June 8, 2027 window but labels it the 2026 deadline; confirm with the fund contact",
      "Whether public schools apply directly or through a nonprofit is not stated on the page",
      "Funds rarely cover an entire project; show multiple funding sources"
    ],
    "allowedUses": [
      "Education project costs",
      "General operating support (small grants only)"
    ],
    "applicationUrl": "https://vermontcf.org/funds/the-walter-cerf-community-fund/",
    "sourceUrl": "https://vermontcf.org/funds/the-walter-cerf-community-fund/",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "liberty-bank-foundation-local-impact-grants",
    "title": "Liberty Bank Foundation Local Impact Grants",
    "organization": "Liberty Bank Foundation",
    "description": "The Foundation funds 501(c)(3) organizations in communities Liberty Bank serves, with education, workforce readiness and small business support as a priority area. Local Impact Grants are typically $2,500 to $5,000 for short-term projects that finish in 6 to 9 months, with a posted deadline of February 1, 2027. A robotics team should apply through its booster club or other 501(c)(3) with a clear project budget.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": 2500,
    "amountMax": 5000,
    "amountDisplay": "$2,500 - $5,000",
    "openDate": null,
    "dueDate": "2027-02-01",
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": true,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "CT"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Applicant must be a 501(c)(3) with proof of nonprofit status",
      "One funding request per organization per calendar year across all grant types",
      "Local Impact deadlines are February 1 and September 1; decisions about 4 weeks later"
    ],
    "confirmationNeeded": [
      "The page does not list the states or towns Liberty Bank serves; CT is assumed from the bank's market and must be confirmed",
      "Confirm the application opening date",
      "Capital campaigns are not accepted at this time"
    ],
    "allowedUses": [
      "Short-term youth education project costs with a project budget",
      "Program supplies and equipment tied to a defined project"
    ],
    "applicationUrl": "https://www.liberty-bank.com/community/liberty-bank-foundation",
    "sourceUrl": "https://www.liberty-bank.com/community/liberty-bank-foundation",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "berkshire-taconic-greylock-abc-fund",
    "title": "Greylock ABC Fund",
    "organization": "Berkshire Taconic Community Foundation",
    "description": "The Greylock ABC Fund gives up to $7,500 for pre-K to grade 12 education projects in Pittsfield and Northern Berkshire County, Massachusetts, in multicultural education and academic preparation. Nonprofits and public school districts are eligible. A robotics team should apply through its nonprofit or district and show how the program prepares students academically; academic preparation projects must benefit students of color or students of low socioeconomic status.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": 7500,
    "amountDisplay": "Up to $7,500",
    "openDate": null,
    "dueDate": "2027-10-15",
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "MA"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Projects must support pre-K to grade 12 students in Pittsfield and Northern Berkshire County",
      "Academic preparation projects must benefit students of color and/or students of low socioeconomic status",
      "Applications go through the foundation's grantinterface portal"
    ],
    "confirmationNeeded": [
      "Specific allowable expenses are not listed",
      "Individual public schools, private schools and individuals are not named as eligible; apply through a nonprofit or the district",
      "Confirm the application opening date"
    ],
    "allowedUses": [
      "Academic preparation and tutoring-style programs that include robotics",
      "Supplies and program costs for qualifying education projects"
    ],
    "applicationUrl": "https://berkshiretaconic.org/grants/greylock-abc-fund",
    "sourceUrl": "https://berkshiretaconic.org/grants/greylock-abc-fund",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "berkshire-taconic-seven-towns-step-grant",
    "title": "Seven Towns' Educational Enrichment Program (STEP) Grant",
    "organization": "Berkshire Taconic Community Foundation",
    "description": "STEP gives roughly $100 to $1,000 for educational enrichment in the Central Berkshire Regional School District in Berkshire County, Massachusetts. Students, educators, parents, local nonprofits and community members connected to the district may apply, and eligible uses include scientific or technical equipment and after-school activities. A robotics team should apply as an after-school or enrichment project and show volunteer support and other funding sources.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": 100,
    "amountMax": 1000,
    "amountDisplay": "$100 - $1,000",
    "openDate": null,
    "dueDate": "2027-10-15",
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "NONPROFIT_501C3",
      "INDEPENDENT_COMMUNITY"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "MA"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Applicant must be connected to the Central Berkshire Regional School District",
      "Grants cannot replace public school funding and cover direct project costs, not salaries",
      "Proposals that rely on volunteers and show other support get priority"
    ],
    "confirmationNeeded": [
      "Only for the Central Berkshire Regional School District area",
      "The endowment is still growing, so award sizes are small",
      "Confirm the application opening date"
    ],
    "allowedUses": [
      "Scientific or technical equipment",
      "After-school activities and new programs",
      "School field trips and guest speakers"
    ],
    "applicationUrl": "https://berkshiretaconic.org/grants/seven-towns-educational-enrichment-program-step",
    "sourceUrl": "https://berkshiretaconic.org/grants/seven-towns-educational-enrichment-program-step",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "cummings-foundation-grant-program",
    "title": "Cummings Foundation $35 Million Grant Program",
    "organization": "Cummings Foundation",
    "description": "Cummings Foundation awards 150 grants a year to 501(c)(3) public charities headquartered in and mainly serving Essex, Middlesex or Suffolk County, or six Norfolk County communities, Massachusetts. Education, including out-of-school time, is a priority, and nearly all grants are unrestricted general operating support. Requested annual installments range from $10,000 to $100,000; a robotics nonprofit applies by submitting a letter of inquiry when the portal opens, usually in July.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": 10000,
    "amountMax": 100000,
    "amountDisplay": "$10,000 - $100,000 per year (multi-year)",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": true,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "MA"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Must be a 501(c)(3) public charity headquartered in and serving mostly Essex, Middlesex or Suffolk County, or Brookline, Dedham, Milton, Needham, Quincy or Wellesley",
      "Relatively new entities, tuition-charging schools, athletics and arts are generally not considered",
      "Installment generally should not exceed 20% of average annual revenue over three years"
    ],
    "confirmationNeeded": [
      "The letter of inquiry window opens around July 15 and closed September 16 for the current cycle; the page says to check back in mid-July 2027",
      "STEM is not a named category; education and out-of-school time are",
      "Grants are mostly general operating support, so a team-only request may not fit; a nonprofit that runs robotics programs fits best"
    ],
    "allowedUses": [
      "General operating support for a nonprofit that runs robotics programs",
      "Out-of-school-time education program costs"
    ],
    "applicationUrl": "https://www.cummingsfoundation.org/grants/",
    "sourceUrl": "https://www.cummingsfoundation.org/grants/",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "cfnova-micron-stem-opportunity-fund",
    "title": "Micron STEM Opportunity Fund",
    "organization": "Community Foundation for Northern Virginia (Micron Foundation)",
    "description": "CFNOVA's Micron STEM Opportunity Fund gives general operating support grants of $15,000 or $30,000 for programs serving rising 6th-12th graders in Northern Virginia. Robotics, computer science, AI and data science programs are strongly encouraged, and Title I schools get preference. The 2026 cycle ran February 17 to March 10, 2026 and closed; 2027 dates are not posted. Apply through the CFNOVA grants portal as a public school or a 501(c)(3) running the team, and include AI-related activities.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": 15000,
    "amountMax": 30000,
    "amountDisplay": "$15,000 or $30,000",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FTC",
      "FRC",
      "FLL_CHALLENGE"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "VA"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Public K-12 school, higher-education institution, or 501(c)(3) serving Arlington, Fairfax, Loudoun or Prince William counties or Alexandria, Fairfax, Falls Church, Manassas or Manassas Park cities",
      "Program must serve rising 6th-12th grade students",
      "Government entities not eligible; one application per organization per cycle"
    ],
    "confirmationNeeded": [
      "Next cycle dates not announced; 2026 window closed March 10, 2026",
      "Program must include AI-related activities, tools or lessons",
      "Awards are general operating support; confirm robotics costs fit your proposal",
      "Title I school preference; life/earth science and health programs not prioritized"
    ],
    "allowedUses": [
      "General operating support for a qualifying STEM/robotics program",
      "Teacher support and family collaboration for the program"
    ],
    "applicationUrl": "https://www.cfnova.org/grants-and-scholarships/grants/micron-opportunity-fund",
    "sourceUrl": "https://www.cfnova.org/grants-and-scholarships/grants/micron-opportunity-fund",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "cfnova-community-investment-funds",
    "title": "CFNOVA Community Investment Funds",
    "organization": "Community Foundation for Northern Virginia",
    "description": "CFNOVA's signature discretionary grant cycle invests in Northern Virginia organizations working in child and youth development and education, among other areas. A robotics team run by a 501(c)(3) could apply with a youth STEM program. The page gives no open or close dates or award amounts, so confirm the next cycle with CFNOVA before planning.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "Varies",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": true,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "VA"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Organization must serve Northern Virginia",
      "One application in one focus area across the Community Investment, Environment and Ross-Roberts cycles",
      "Apply through the CFNOVA grant application portal"
    ],
    "confirmationNeeded": [
      "Open and close dates and award sizes are not on the page",
      "Detailed eligibility (applicant types) is not stated on the overview page; confirm schools and booster clubs can apply",
      "Frame the team as child and youth development / education"
    ],
    "allowedUses": [
      "Youth STEM program costs if accepted under child and youth development or education"
    ],
    "applicationUrl": "https://www.cfnova.org/grants-and-scholarships/grants",
    "sourceUrl": "https://www.cfnova.org/grants-and-scholarships/grants",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "wv-steampowerwv-grant",
    "title": "STEAM PowerWV Grant Program",
    "organization": "West Virginia Department of Tourism (Division of Culture and History)",
    "description": "The state's STEAM program funds up to $7,500 per project to enhance PK-12 or after-school curricula by integrating arts and STEM, with at least 20 projects expected this cycle. West Virginia PK-12 programs, school systems, libraries and arts-related nonprofits may apply with a one-third cash match. The FY2027 deadline was October 1, 2026 and has passed; next cycle dates are not posted. A robotics team would need to frame a project that integrates the arts with STEM.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": 7500,
    "amountDisplay": "Up to $7,500 (1/3 cash match)",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "WV"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "West Virginia PK-12 program, school system, public library, or nonprofit with an arts-related mission",
      "Cash match of at least one-third of the request",
      "Registered state vendor with W-9 and EFT setup"
    ],
    "confirmationNeeded": [
      "FY2027 deadline of October 1, 2026 passed; next cycle not announced",
      "Project must fully integrate arts and STEM, not robotics alone",
      "Specific eligible expenses are in the full guidelines, not the overview page",
      "Private schools and community teams: confirm eligibility in the guidelines"
    ],
    "allowedUses": [
      "Cross-disciplinary arts and STEM project costs in school or after-school programs",
      "Hands-on STEM materials as part of an eligible integrated project"
    ],
    "applicationUrl": "https://wvculture.org/agencies/arts/steam",
    "sourceUrl": "https://wvculture.org/agencies/arts/steam",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "cfov-expand-energy-stem-grants",
    "title": "Expand Energy STEM Grants",
    "organization": "Community Foundation for the Ohio Valley",
    "description": "CFOV awards classroom STEM grants of up to $2,000 to K-12 teachers in Brooke, Ohio, Marshall, Tyler and Wetzel counties. The latest window was September 1 to October 1, 2026 and has closed; next dates are not announced. Teachers apply with an online form for a project that enriches student learning, such as robotics materials used with students.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": 2000,
    "amountDisplay": "Up to $2,000",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "WV"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "K-12 teacher in a public school in Brooke, Ohio, Marshall, Tyler or Wetzel county",
      "One request per classroom",
      "Recipients must report how funds were spent and project outcomes"
    ],
    "confirmationNeeded": [
      "Next application window not announced",
      "The page lists 'Ohio' without 'County'; confirm which county with CFOV",
      "Competition and conference fees, transportation, meals, general lab supplies and media equipment are excluded",
      "Teacher must apply; booster clubs and community teams cannot"
    ],
    "allowedUses": [
      "Classroom STEM project materials",
      "Outside experts who work with students (not teacher or staff pay)"
    ],
    "applicationUrl": "https://cfov.org/?p=2322",
    "sourceUrl": "https://cfov.org/?p=2322",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "exelon-utilities-community-grants-mid-atlantic",
    "title": "Exelon Corporate Giving (BGE, Pepco, PECO, Delmarva Power)",
    "organization": "Exelon Corporation / Exelon Foundation",
    "description": "Exelon funds STEM education and enrichment through its utilities' service territories: PECO (southeastern Pennsylvania), BGE (central Maryland), Delmarva Power (Delaware and eastern Maryland) and Pepco (Montgomery and Prince George's counties in Maryland, and Washington, D.C.). Eligible nonprofits start with a brief inquiry form for the relevant operating company. The page lists no amounts or deadlines. A robotics team's 501(c)(3) sponsor should describe the team as a STEM education program.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "Varies",
    "openDate": null,
    "dueDate": null,
    "frequency": "ROLLING",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": true,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "PA",
      "MD",
      "DE",
      "DC"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Nonprofit within an Exelon operating company's service territory",
      "Program fits the Building Exelon's Future Workforce (STEM education) area",
      "Submit the brief inquiry form for the relevant operating company"
    ],
    "confirmationNeeded": [
      "Amounts and deadlines are not on the page",
      "Whether schools may apply directly is not stated; use a 501(c)(3) sponsor",
      "Must be inside PECO, BGE, Delmarva or Pepco territory",
      "Whether the inquiry form is open year-round is not stated"
    ],
    "allowedUses": [
      "STEM education and enrichment program costs"
    ],
    "applicationUrl": "https://www.exeloncorp.com/community/grants",
    "sourceUrl": "https://www.exeloncorp.com/community/grants",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "mt-charitable-foundation-grants-mid-atlantic",
    "title": "M&T Charitable Foundation Grants",
    "organization": "M&T Charitable Foundation",
    "description": "M&T's foundation gives grants to 501(c)(3) public charities that operate in or serve the cities and towns where M&T Bank does business, across 12 states and Washington, D.C., including Pennsylvania, Maryland, Delaware, Virginia, D.C. and West Virginia. It funds ongoing programs and projects. Requests closed October 30, 2026 and the 2027 window has not been announced. Apply through the online portal as a 501(c)(3) team organization and submit at least 8 weeks before you need a decision.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "Varies",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": true,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "PA",
      "MD",
      "DE",
      "VA",
      "DC",
      "WV"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Recognized 501(c)(3) public charity operating in or serving M&T Bank communities",
      "Requests of $10,000 or more need budget, Form 990, donor list and audited financials",
      "Apply only through the online portal"
    ],
    "confirmationNeeded": [
      "2027 application window not announced; 2026 closed October 30",
      "Booster clubs, PTOs, K-12 public schools and athletics or sports teams are generally not funded",
      "The page does not list focus areas or award sizes",
      "Confirm M&T operates in your town and that your state is covered (page says 12 states plus D.C.)"
    ],
    "allowedUses": [
      "Ongoing youth program or project costs of a 501(c)(3) (confirm STEM fit with local representative)"
    ],
    "applicationUrl": "https://mtb.versaic.com/login",
    "sourceUrl": "https://mtb.com/about-us/getting-involved/giving-back/charitable-foundation",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "publix-charities-nonprofit-donation-request",
    "title": "Publix Charities Donation Request (Other Nonprofit Programs)",
    "organization": "Publix Super Markets Charities",
    "description": "Publix Charities supports nonprofits across the Southeast and lists encouraging youth and supporting education among its focus areas. Requests for other nonprofit programs and sponsorships can be submitted at any time after a one-time registration that is updated annually. A team should apply through its school booster club or a 501(c)(3) sponsor and describe the robotics team as a youth STEM education program.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "Varies",
    "openDate": null,
    "dueDate": null,
    "frequency": "ROLLING",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": true,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "FL",
      "GA",
      "AL",
      "NC",
      "SC",
      "TN",
      "VA",
      "KY"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Applicant is a nonprofit organization operating or serving clients in FL, GA, AL, NC, SC, TN, VA or KY",
      "Organization must register once on the Publix Charitable Donations site and update annually",
      "Volunteers may request on behalf of a nonprofit after an employee registers the organization"
    ],
    "confirmationNeeded": [
      "Funding amounts and exclusions are not published on the request page; see the Publix Charities FAQs",
      "Page does not say whether schools can apply directly; use a booster club or 501(c)(3)",
      "Confirm requests for youth STEM or robotics programming fit the education and youth focus areas"
    ],
    "allowedUses": [
      "Youth STEM and education program costs run by an eligible nonprofit",
      "Team supplies and equipment if approved in the request"
    ],
    "applicationUrl": "https://www.publixcharities.org/request-support/",
    "sourceUrl": "https://www.publixcharities.org/request-support/",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "georgia-power-general-grants-sponsorships",
    "title": "Georgia Power General Grants and Sponsorships",
    "organization": "Georgia Power",
    "description": "Georgia Power funds certain 501(c)(3) organizations and governmental agencies for causes that support the well-being of the communities it serves. Requests of $25,000 or less are evaluated on an ongoing basis, and recipients may receive a contribution once a year. Requests are accepted by invitation only: email your regional representative first, and if accepted you are invited to apply in the online portal. Frame the request as local youth STEM programming.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": 25000,
    "amountDisplay": "Up to $25,000 (ongoing review)",
    "openDate": null,
    "dueDate": null,
    "frequency": "ROLLING",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "GA"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Certain 501(c)(3) organizations and governmental agencies",
      "Individuals, private elementary or secondary schools and religious organizations are not eligible",
      "Requests are reviewed for local impact in communities Georgia Power serves"
    ],
    "confirmationNeeded": [
      "Invitation only: email your regional representative before applying",
      "Confirm a public school or district counts as a governmental agency for this program",
      "Requests over $25,000 need board or committee approval (meetings in May, August and December)",
      "Must be inside Georgia Power's service area; must reapply each year"
    ],
    "allowedUses": [
      "Local youth STEM program costs if the regional representative accepts the request"
    ],
    "applicationUrl": "https://www.georgiapower.com/our-impact/community/giving-back/about-grants.html",
    "sourceUrl": "https://www.georgiapower.com/our-impact/community/giving-back/about-grants.html",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "alabama-power-foundation-foundation-grant",
    "title": "Alabama Power Foundation Foundation Grant",
    "organization": "Alabama Power Foundation",
    "description": "The Foundation Grant is open to nonprofits operating within Alabama Power's service territory and covers educational advancement among five focus areas. There is no maximum request, but the Foundation will not be the sole funder and does not cover salaries. There are two cycles per year, and the 2027 dates are to be posted in early 2027. A booster club or 501(c)(3) running a robotics team should apply with a youth STEM education project, contacting its Division representative first for requests of $10,000 or less.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "Varies; no stated maximum",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": true,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "AL"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Nonprofit operating within Alabama Power's service territory",
      "Project should address a focus area (including Educational Advancement), be replicable and show sound financial management",
      "Requires EIN, project budget, audited financials or three years of Form 990, and board list"
    ],
    "confirmationNeeded": [
      "2027 cycle dates not yet posted; two cycles expected per year",
      "Requests of $10,000 or less require contacting your Division representative first",
      "Private primary and secondary schools and groups acting on behalf of individuals are not funded",
      "Confirm a robotics team project fits Educational Advancement"
    ],
    "allowedUses": [
      "Youth STEM education project costs run by an eligible nonprofit (not salaries or utilities)"
    ],
    "applicationUrl": "https://www.powerofgood.com/grants/foundation",
    "sourceUrl": "https://www.powerofgood.com/grants/foundation",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "alabama-power-foundation-champion-grant",
    "title": "Alabama Power Foundation Champion Grant",
    "organization": "Alabama Power Foundation",
    "description": "Champion Grants give public school teacher teams in grades 9 to 11 up to $5,000 for math and science achievement, paid directly to the school. Funds can cover instructional resources and classroom technology such as laptops and educational software, plus professional development. The current cycles are February 22 to March 12, 2027 and August 2 to September 3, 2027. A high school FTC or FRC mentor team should apply as a subject-area team with a math or science project.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": 5000,
    "amountDisplay": "Up to $5,000",
    "openDate": "2027-02-22",
    "dueDate": "2027-03-12",
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "AL"
    ],
    "fundingCategories": [
      "DIRECT_CASH",
      "SOFTWARE_CAD"
    ],
    "qualifications": [
      "Public school teachers in grades 9 to 11 applying as a grade-level or subject-area team",
      "Proposal must support math and/or science achievement",
      "Priority to Title I schools or schools with 50% or more free or reduced meals and schools in Alabama Power's service territory"
    ],
    "confirmationNeeded": [
      "Second cycle is August 2 to September 3, 2027; dates shown are the first cycle",
      "Page does not mention robotics; confirm robotics equipment is allowable with the Foundation",
      "Awards go to the school, not to a booster club or nonprofit; private schools are not eligible"
    ],
    "allowedUses": [
      "Classroom technology and educational software for math and science instruction",
      "Professional development focused on math and science",
      "Instructional resources"
    ],
    "applicationUrl": "https://bbgm-apply.yourcausegrants.com/apply/programs/308a52de-7936-4287-a80d-f1b3eb4bb8f3",
    "sourceUrl": "https://www.powerofgood.com/grants/champion",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "cfcsra-community-grants-program",
    "title": "Community Foundation for the CSRA Community Grants",
    "organization": "Community Foundation for the Central Savannah River Area",
    "description": "The Community Foundation for the CSRA's signature Community Grants provide up to $15,000 to nonprofits whose programs directly benefit residents of Burke, Columbia, McDuffie and Richmond Counties in Georgia and Aiken and Edgefield Counties in South Carolina. The Foundation has funded robotics and STEAM before, including $13,500 to 100 Black Men of Augusta for robotics kits and software. The 2027 cycle's final deadline (August 14) has passed and the next cycle is not posted. A team should apply through a 501(c)(3) sponsor with a youth education program.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": 15000,
    "amountDisplay": "Up to $15,000",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": true,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "GA",
      "SC"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "501(c)(3) or other qualifying charitable, educational or public entity",
      "Program must directly benefit residents of Burke, Columbia, McDuffie, Richmond (GA) or Aiken, Edgefield (SC) Counties",
      "First-time applicants must attend a June Grant Seeker Session"
    ],
    "confirmationNeeded": [
      "Next cycle dates not posted; the 2027 cycle ran July 1 to August 14 (2026)",
      "Page says it considers only 501(c)(3) applications but also lists public entities; confirm for schools",
      "Must attend a June Grant Seeker Session if a first-time applicant"
    ],
    "allowedUses": [
      "Youth education and STEAM program costs, including robotics kits and software",
      "Programs under Education, Opportunity and Workforce Readiness"
    ],
    "applicationUrl": "https://www.cfcsra.org/nonprofits/grant-opportunities/community-grants/",
    "sourceUrl": "https://www.cfcsra.org/nonprofits/grant-opportunities/community-grants/2027-community-grants/",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "bwf-student-stem-enrichment-program",
    "title": "Burroughs Wellcome Fund Student STEM Enrichment Program",
    "organization": "Burroughs Wellcome Fund",
    "description": "The Student STEM Enrichment Program funds North Carolina nonprofits, including public and private schools and community groups, up to $60,000 per year for up to three years for hands-on, after-school or summer STEM programs for K-12 students. Past awardees have included robotics and FIRST LEGO League projects. The 2026 cycle (deadline June 10, 2026) is closed and the next cycle is not announced. A team would apply through a nonprofit or school as an out-of-school STEM program with at least 10 contact hours per student.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": 60000,
    "amountDisplay": "Up to $60,000 per year (up to 3 years)",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "PRIVATE_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "NC"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Nonprofit organization in North Carolina serving K-12 students (schools, colleges, community groups, museums)",
      "At least 10 contact hours per student, outside the regular school day",
      "All participating students should be North Carolina students; religious programming is not eligible"
    ],
    "confirmationNeeded": [
      "Next cycle dates not announced; last cycle opened March 11 and closed June 10, 2026",
      "Page shows 'Not Open to Applications'; confirm timing with BWF",
      "Applications are by ProposalCentral with evaluation plan and letters of partnership; in-school instruction and curriculum development are not funded"
    ],
    "allowedUses": [
      "Hands-on after-school or summer STEM program costs, including robotics programming",
      "Recruitment of underrepresented students and program evaluation"
    ],
    "applicationUrl": "https://www.bwfund.org/grants/science-education/student-stem-enrichment-program/",
    "sourceUrl": "https://www.bwfund.org/grants/science-education/student-stem-enrichment-program/",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "exelon-foundation-community-grants-stem",
    "title": "Exelon Community Grants (STEM education and enrichment)",
    "organization": "Exelon / ComEd",
    "description": "Exelon supports nonprofit organizations within its utility service territories, and one stated focus is STEM education and enrichment for its future workforce. In Illinois the territory is ComEd's northern Illinois service area. The page lists no amounts or deadlines. A 501(c)(3) sponsor of a robotics team starts with the brief inquiry form for the relevant operating company, then is told whether to submit a full application.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "Varies",
    "openDate": null,
    "dueDate": null,
    "frequency": "ROLLING",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": true,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "IL",
      "MD",
      "DE",
      "NJ",
      "PA",
      "DC"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Organization must be within an Exelon operating company's service territory",
      "Start with the operating company's brief inquiry form",
      "Illinois territory is ComEd (northern Illinois)"
    ],
    "confirmationNeeded": [
      "Whether schools or booster clubs (not 501(c)(3)s) can apply is not stated on the page",
      "Amounts, deadlines and whether the inquiry form is open year-round are not published",
      "Confirm the team's location is inside the ComEd or other operating-company territory"
    ],
    "allowedUses": [
      "STEM education and enrichment programming for youth",
      "Robotics team program costs if the operating company approves the request"
    ],
    "applicationUrl": "https://www.exeloncorp.com/community/grants",
    "sourceUrl": "https://www.exeloncorp.com/community/grants",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "techpoint-youth-robotics-grants-indiana",
    "title": "TechPoint Youth Robotics Grants (Classroom STEM and After School)",
    "organization": "TechPoint Foundation for Youth",
    "description": "TechPoint Youth gives Indiana schools in-kind VEX robotics awards: classroom bundles, or after-school competition kits that include team registration and coach training. After-school awards are open to Indiana educators whose school has no team at that level and to Indiana 501(c)(3)s serving grades 1-12. The 2026-27 application is closed and the page says it may reopen in January 2027. A team applies by naming a robotics educator and getting principal approval.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "In-kind VEX kits and registration",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "PRIVATE_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE"
    ],
    "eligibleStates": [
      "IN"
    ],
    "fundingCategories": [
      "IN_KIND_HARDWARE"
    ],
    "qualifications": [
      "Indiana educator (grades 2-12) at a school not currently using VEX GO, IQ or V5 during the school day, or an Indiana 501(c)(3) serving grades 1-12",
      "After-school awardees must assemble a team and attend at least one competition",
      "Principal or school leader approval and a trained robotics educator are required"
    ],
    "confirmationNeeded": [
      "Awards are VEX hardware, not FIRST equipment; confirm the team can use VEX for FIRST-aligned activities before applying",
      "Application is closed and may reopen January 2027; no deadline posted",
      "Only schools or nonprofits without an existing VEX team at that level qualify"
    ],
    "allowedUses": [
      "VEX IQ or V5 competition kit, field and game elements",
      "VEX team registration and coach training",
      "Classroom robotics bundles"
    ],
    "applicationUrl": "https://techpointyouth.org/robotgrant",
    "sourceUrl": "https://techpointyouth.org/robotgrant",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "osln-stem-education-grant-ohio-2027",
    "title": "OSLN STEM Education Grant Program (2027)",
    "organization": "Ohio STEM Learning Network (funded by Battelle)",
    "description": "OSLN offers $10,000 (Ignite STEM) or $15,000 (Strengthen and Innovate STEM) awards to Ohio public schools, including community/charter and independent STEM schools, for the 2027-2028 school year. The application opens February 2, 2027 and closes March 29, 2027. The page does not list allowed uses or mention robotics; the full RFP is due to be posted in January 2027. A school applies through the OSLN application link once posted, framing a robotics team as part of a school STEM program.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": 10000,
    "amountMax": 15000,
    "amountDisplay": "$10,000 - $15,000",
    "openDate": "2027-02-02",
    "dueDate": "2027-03-29",
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "OH"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Public Ohio school (public, community/charter or independent STEM school)",
      "Ignite STEM is closed to schools that already hold an Ohio STEM or STEAM designation",
      "Funds are for the 2027-2028 school year"
    ],
    "confirmationNeeded": [
      "Allowed uses and whether a robotics team is fundable will be in the RFP posted January 2027",
      "Private schools and 501(c)(3) booster clubs appear ineligible",
      "Application link not yet live; sign up on osln.org for notice"
    ],
    "allowedUses": [
      "School STEM program expansion (confirm robotics team costs against the RFP)"
    ],
    "applicationUrl": "https://osln.org/how-we-help/classroom-opportunities/classroom-grant-program/",
    "sourceUrl": "https://osln.org/how-we-help/classroom-opportunities/classroom-grant-program/",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "wycf-competitive-cycle-spring-2027",
    "title": "WYCF Competitive Cycle (Spring 2027)",
    "organization": "Wyoming Community Foundation",
    "description": "The Wyoming Community Foundation's competitive cycle funds general operating or project/program costs for 501(c)(3) nonprofits in all Wyoming counties, with most awards between $1,000 and $10,000. Public or governmental agencies may occasionally qualify. A team should apply through its booster club or other 501(c)(3) sponsor, framing the request as a youth STEM program with a community-need and partnership story.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": 1000,
    "amountMax": 10000,
    "amountDisplay": "Most awards $1,000 - $10,000",
    "openDate": "2026-12-15",
    "dueDate": "2027-03-15",
    "frequency": "QUARTERLY",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": true,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "WY"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "501(c)(3) nonprofit; governmental agencies only occasionally qualify",
      "One application per organization per deadline",
      "Prior grantees must submit a final report before reapplying and skip the next cycle",
      "No grants to individuals"
    ],
    "confirmationNeeded": [
      "No education or youth priority is stated on the page; request must show an identified community need",
      "Page lists spring and fall cycles; confirm the next cycle after March 2027 on wycf.org",
      "Block grants and one-time special events are low priority",
      "Apply through the WYCF grant portal; confirm direct application link with staff"
    ],
    "allowedUses": [
      "Project or program costs for a youth STEM/robotics program",
      "General operating support for the sponsoring nonprofit"
    ],
    "applicationUrl": "https://wycf.org/wycf-competitive-cycle-spring",
    "sourceUrl": "https://wycf.org/wycf-competitive-cycle-spring",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "wycf-microsoft-technology-grant-laramie",
    "title": "WYCF Microsoft Technology Grant (Winter)",
    "organization": "Wyoming Community Foundation",
    "description": "Wyoming Community Foundation's Microsoft Technology Grant considers requests up to $20,000 for technology projects, including hardware, software and skills building, in Laramie County. 501(c)(3) nonprofits and government entities such as school districts may apply. A team should apply through its school district or a 501(c)(3) sponsor and frame robotics hardware, software and programming training as a technology project. The winter cycle closes December 15, 2026.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": 20000,
    "amountDisplay": "Up to $20,000",
    "openDate": "2026-09-15",
    "dueDate": "2026-12-15",
    "frequency": "QUARTERLY",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "WY"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "501(c)(3) nonprofit or government entity such as a school district",
      "Project must be in Laramie County, Wyoming",
      "Project report due within one year of receiving funds"
    ],
    "confirmationNeeded": [
      "Funding is for technology projects; confirm with WYCF that robotics hardware and software fit",
      "Winter deadline is December 15, 2026; a summer cycle closed June 15, 2026",
      "Discuss eligibility with WYCF staff before applying",
      "Previous Microsoft program recipients must have filed their final report"
    ],
    "allowedUses": [
      "Technology hardware and software for a robotics program",
      "Skills building related to the technology project"
    ],
    "applicationUrl": "https://www.grantinterface.com/Home/Logon?urlkey=wyominggrants",
    "sourceUrl": "https://wycf.org/microsoft-technology-winter",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "wycf-wicip-community-investment-winter",
    "title": "Wyoming Intertie Community Investment Program (Winter)",
    "organization": "Wyoming Community Foundation",
    "description": "WICIP gives general operating grants up to $10,000 and project grants up to $50,000 for projects benefiting Albany, Carbon and Platte Counties in Wyoming. 501(c)(3) nonprofits and government entities such as school districts may apply, and project costs can include equipment and new program start-up. A team should apply through its school district or a nonprofit or fiscal sponsor. The winter cycle closes December 15, 2026.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": 50000,
    "amountDisplay": "Up to $10,000 operating; up to $50,000 project",
    "openDate": "2026-09-15",
    "dueDate": "2026-12-15",
    "frequency": "QUARTERLY",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "NONPROFIT_501C3",
      "INDEPENDENT_COMMUNITY"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "WY"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "501(c)(3) nonprofit or government entity such as a school district",
      "Funded project must benefit Albany, Carbon or Platte County",
      "One application per organization",
      "Individuals and for-profits ineligible unless using a fiscal sponsor"
    ],
    "confirmationNeeded": [
      "Only general operating grants require 501(c)(3) status; project grants may allow other nonprofits",
      "Read the full WICIP guidelines for other exclusions",
      "Confirm the next cycle dates after December 15, 2026"
    ],
    "allowedUses": [
      "Equipment and tools for a youth robotics program",
      "New program start-up costs",
      "General operating costs of the sponsoring nonprofit"
    ],
    "applicationUrl": "https://www.grantinterface.com/Home/Logon?urlkey=wyominggrants",
    "sourceUrl": "https://wycf.org/wicip-winter",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "black-hills-energy-charitable-giving-program",
    "title": "Black Hills Energy Charitable Giving Program",
    "organization": "Black Hills Energy",
    "description": "Black Hills Energy accepts sponsorship and donation requests from IRS-recognized 501(c)(3) nonprofits and from schools or school districts in its service territory. Its stated priorities include future leaders: youth education, STEAM, mentoring and career pathways. A team should apply through its school or booster 501(c)(3) for a STEAM education program, not for the team itself, and apply at least six months ahead.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "Varies",
    "openDate": null,
    "dueDate": null,
    "frequency": "ROLLING",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "CO",
      "IA",
      "KS",
      "NE",
      "SD",
      "WY"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "501(c)(3) nonprofit or school/school district",
      "Must be in or serve residents of Black Hills Energy's service territory",
      "Apply through NPOconnect profile and the state application link"
    ],
    "confirmationNeeded": [
      "Page says requests for a team or group, and travel costs, are generally not funded; frame the request as a school STEAM program",
      "Apply at least six months before the event; decisions can take up to 120 days",
      "No award amounts are published",
      "Page also lists Arkansas; only states in this slice are listed here"
    ],
    "allowedUses": [
      "Youth STEAM education program costs",
      "Materials and equipment for a school or nonprofit STEM program"
    ],
    "applicationUrl": "https://www.blackhillsenergy.com/community/request-charitable-sponsorship-or-donation",
    "sourceUrl": "https://www.blackhillsenergy.com/community/request-charitable-sponsorship-or-donation",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "midamerican-energy-foundation-grant",
    "title": "MidAmerican Energy Foundation Grants",
    "organization": "MidAmerican Energy Foundation",
    "description": "The MidAmerican Energy Foundation supports qualified 501(c)(3) public charities serving MidAmerican's customers and communities, and lists educational efforts focused on STEM, financial literacy and leadership among its focus areas. Requests are made by email with a project description, amount requested, total project cost and IRS determination letter. A team should apply through its booster club or other 501(c)(3) with a youth STEM project request.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "Varies",
    "openDate": null,
    "dueDate": null,
    "frequency": "ROLLING",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": true,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "IA"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "U.S. 501(c)(3) public charity or other IRC 170(c) entity",
      "Must serve MidAmerican Energy customers and communities in its service area",
      "IRS determination letter required"
    ],
    "confirmationNeeded": [
      "Page lists no deadlines or award amounts; contact Foundation@MidAmerican.com",
      "Confirm whether schools qualify as 170(c) entities",
      "MidAmerican's service area may extend beyond Iowa; only Iowa is listed because it was the state verified",
      "Confirm the request fits a project with a stated timeline and total cost"
    ],
    "allowedUses": [
      "Youth STEM education project costs",
      "Equipment and supplies for a robotics outreach project"
    ],
    "applicationUrl": "https://www.midamericanenergy.com/foundation",
    "sourceUrl": "https://www.midamericanenergy.com/foundation",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "omaha-community-foundation-ignite-stem-hubbard-grant",
    "title": "Ignite STEM: Hubbard Classroom Grant",
    "organization": "Omaha Community Foundation / Claire M. Hubbard Foundation",
    "description": "This grant gives K-6 lead or primary classroom teachers at Nebraska public schools up to $500 for supplies, equipment, training or other resources that enrich STEM learning. Applications are taken year-round until funds run out, with decisions in about 30 days. A teacher advising a FIRST LEGO League Explore classroom team applies through the foundation grant portal with principal support.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": 500,
    "amountDisplay": "Up to $500",
    "openDate": null,
    "dueDate": null,
    "frequency": "ROLLING",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "NE"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Applicant must be a K-6 lead or primary classroom teacher at a Nebraska public school",
      "Principal must support the application",
      "Grant is nonrenewable and funds must be spent in the academic year of application"
    ],
    "confirmationNeeded": [
      "Funds cannot be used for field trips or after-school programs; use must be classroom STEM learning",
      "Confirm that the Omaha Community Foundation's service area includes your school",
      "Brief post-grant report required",
      "Funding is available until exhausted"
    ],
    "allowedUses": [
      "Classroom STEM and robotics kits and equipment",
      "STEM supplies and training for the teacher"
    ],
    "applicationUrl": "https://omahafoundation.org/?p=29581",
    "sourceUrl": "https://omahafoundation.org/?p=29581",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "idaho-community-foundation-idaho-future-fund",
    "title": "Idaho Future Fund",
    "organization": "Idaho Community Foundation",
    "description": "The Idaho Future Fund targets gaps in preK-12 education, with focus areas that include charter schools, public schools and supplemental educational programs. Grants are typically $10,000 to $20,000 and the page shows a March 1 deadline. A school or school-affiliated nonprofit should apply through the foundation's online portal with a supplemental robotics program request.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": 10000,
    "amountMax": 20000,
    "amountDisplay": "Typically $10,000 - $20,000",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "ID"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Focused on preK-12 educational gaps in Idaho",
      "Supplemental educational programs, charter schools and public schools are listed focus areas"
    ],
    "confirmationNeeded": [
      "Page lists a March 1 deadline but not the year; 2027 dates not confirmed",
      "Formal eligibility rules are in the guidelines PDF, which could not be read; confirm applicant types and allowed costs",
      "Confirm that robotics team costs fit the fund's priorities"
    ],
    "allowedUses": [
      "Supplemental educational program costs such as a robotics program",
      "Equipment and materials for a school STEM program"
    ],
    "applicationUrl": "https://goapply2.akoyago.com/idahocf",
    "sourceUrl": "https://www.idahocf.org/grants-scholarships.php",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "aep-first-robotics-grant",
    "title": "AEP FIRST Robotics Grant",
    "organization": "American Electric Power (AEP) / AEP Foundation",
    "description": "AEP funds elementary through high school student teams that build robots and compete in local, regional or international events, with awards of $250 to $6,000 depending on the robotics program level. PSO announced its 2026 recipients (Oklahoma schools) and says grants can cover materials, competition entry fees and travel. Teams inside AEP's service area apply through the online application linked from AEP's education page, normally through their school.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": 250,
    "amountMax": 6000,
    "amountDisplay": "$250 - $6,000",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "PRIVATE_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "AR",
      "LA",
      "OK",
      "TX"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Elementary through high school team that builds a robot and competes in local, regional or international events",
      "Team must be within AEP's service area",
      "A completed online application is required"
    ],
    "confirmationNeeded": [
      "Application deadline and open window are not stated on AEP's page; confirm before applying",
      "AEP says it serves an 11-state area but its page does not list the states; only the AR, LA, OK and TX service areas were checked for this slice, and the exact counties and utility territories must be confirmed",
      "Confirm which applicant types (school, booster club, nonprofit) the application accepts",
      "Allowed uses (materials, entry fees, travel) come from PSO's 2026 announcement, not AEP's application page"
    ],
    "allowedUses": [
      "Robot materials and parts",
      "FIRST competition entry fees",
      "Travel to competitions"
    ],
    "applicationUrl": "https://bbgm-apply.yourcausegrants.com/apply/programs/9afe6317-7588-4a47-8ec4-ba4fc24dc9e1",
    "sourceUrl": "https://www.aep.com/community/education/",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "entergy-charitable-foundation-grant",
    "title": "Entergy Charitable Foundation Grants",
    "organization": "Entergy Charitable Foundation",
    "description": "The Entergy Charitable Foundation funds 501(c)(3) organizations and schools in Entergy's service area, with education and workforce development as a focus area. Applications are accepted online for two deadlines a year, February 1 and August 1, and are accepted no earlier than one month before a deadline. A school or nonprofit-sponsored robotics team should frame the request as youth STEM education and apply through the school or a 501(c)(3).",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "Varies",
    "openDate": "2027-01-01",
    "dueDate": "2027-02-01",
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "PRIVATE_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "AR",
      "LA",
      "MS",
      "TX"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Applicant must be a 501(c)(3), or a school, governmental unit or similar entity with comparable status",
      "Priority goes to Entergy's counties and parishes",
      "Online application only; Federal Tax ID is checked against IRS records, and a current W-9 is needed if not found"
    ],
    "confirmationNeeded": [
      "Open date is inferred from the stated rule that applications open one month before the Feb. 1 deadline; confirm in the portal",
      "Exclusions list 'uniforms, equipment, or trips for school or amateur sports groups'; confirm with the Entergy contributions coordinator that robotics equipment and travel are allowed",
      "Grant amounts are not published",
      "Allow at least three months after the deadline for a decision",
      "Team must apply through a school or 501(c)(3), and the team's location must be in Entergy's service area"
    ],
    "allowedUses": [
      "Youth STEM and education program costs",
      "Project costs framed as education and workforce development"
    ],
    "applicationUrl": "https://bbgm-apply.yourcausegrants.com/apply/programs/14aa7e31-1ea1-4818-ba46-fca8c6d26171",
    "sourceUrl": "https://www.entergy.com/community/grants/",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "entergy-micro-grants",
    "title": "Entergy Micro Grants",
    "organization": "Entergy Charitable Foundation",
    "description": "Entergy Micro Grants give up to $1,000 per request to eligible organizations, with education and literacy among the program areas. Applications are accepted on an ongoing basis online and take 8 to 12 weeks to review. A school or 501(c)(3) can apply for a robotics team's youth STEM education costs; apply at least three months before funds are needed.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": 1000,
    "amountDisplay": "Up to $1,000",
    "openDate": null,
    "dueDate": null,
    "frequency": "ROLLING",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "PRIVATE_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "AR",
      "LA",
      "MS",
      "TX"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Organizations only: 501(c)(3), or schools and governmental units with similar status",
      "Priority for programs in Entergy's counties and parishes",
      "Apply at least three months before funds are needed"
    ],
    "confirmationNeeded": [
      "Exclusions list 'uniforms, equipment, or trips for school-related organizations or amateur sports teams'; confirm with the Entergy contributions coordinator that robotics costs qualify",
      "Specific permitted expenses are not listed on the page",
      "Team must apply through a school or 501(c)(3) and be in Entergy's service area"
    ],
    "allowedUses": [
      "Education and literacy program costs framed as youth STEM programming"
    ],
    "applicationUrl": "https://www.entergy.com/communities/micro-grants",
    "sourceUrl": "https://www.entergy.com/communities/micro-grants",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "ocf-edna-harrell-community-childrens-fund",
    "title": "Edna E. Harrell Community Children's Fund (Oregon Community Foundation)",
    "organization": "Oregon Community Foundation",
    "description": "This OCF fund pays for enrichment activities for youth in Baker County and North Powder, Oregon, such as after-school programs and school-provided activities, for children whose families lack the means to pay. Typical grants are $1,000 to $5,000. A school or 501(c)(3) running a robotics team can apply by describing the team as an after-school enrichment program and requesting team costs; submit the completed application PDF by email to OCF.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": 1000,
    "amountMax": 5000,
    "amountDisplay": "Typically $1,000 - $5,000",
    "openDate": "2026-12-02",
    "dueDate": "2027-01-14",
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "PRIVATE_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "OR"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Applicant must be a 501(c)(3) nonprofit, church or school",
      "Activities must take place in Baker County and North Powder, Oregon",
      "Fund serves youth whose families lack financial resources for enrichment"
    ],
    "confirmationNeeded": [
      "Confirm the robotics team costs fit the fund's youth enrichment purpose",
      "Page states a 5:00 PM deadline on January 14, 2027; confirm time zone and format on the application PDF",
      "Prior grant reports must be filed before a new application is considered"
    ],
    "allowedUses": [
      "After-school robotics program costs for eligible youth",
      "School-provided enrichment activity costs"
    ],
    "applicationUrl": "https://oregoncf.org/grants-and-scholarships/grants/edna-e-harrell-community-childrens-fund",
    "sourceUrl": "https://oregoncf.org/grants-and-scholarships/grants/edna-e-harrell-community-childrens-fund",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "ocf-lilja-family-fund",
    "title": "Lilja Family Fund (Oregon Community Foundation)",
    "organization": "Oregon Community Foundation",
    "description": "The Lilja Family Fund makes grants for K-12 education, youth development and community projects in South Douglas County, Oregon, with typical awards of $2,000 to $10,000. K-12 proposals should fund direct student services such as enrichment, not basic equipment and supplies. A 501(c)(3) sponsoring a robotics team can apply through the OCF grants portal framing the team as youth enrichment; the annual window runs June 1 to July 15.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": 2000,
    "amountMax": 10000,
    "amountDisplay": "Typically $2,000 - $10,000",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": true,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "OR"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Applicant must provide IRS 501(c)(3) documentation",
      "Must serve South Douglas County communities (Canyonville, Riddle, Tri-City, Camas Valley, Myrtle Creek, Days Creek, Milo, Azalea, Glendale)",
      "Must register in the OCF grants portal (MyOCF)"
    ],
    "confirmationNeeded": [
      "The 2027 cycle dates are not posted; the page says June 1 to July 15 annually without a year",
      "Fund excludes teacher salaries, basic equipment and supplies and replacement of government funding, so confirm robotics costs fit",
      "Apply through a 501(c)(3) sponsor; schools are not listed as applicants"
    ],
    "allowedUses": [
      "Direct student services and enrichment for a robotics team",
      "Youth development program costs such as event fees and travel, if the funder agrees"
    ],
    "applicationUrl": "https://oregoncf.org/grants-and-scholarships/grants/lilja-family-fund",
    "sourceUrl": "https://oregoncf.org/grants-and-scholarships/grants/lilja-family-fund",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "ocf-chintimini-fund",
    "title": "Chintimini Fund (Oregon Community Foundation)",
    "organization": "Oregon Community Foundation",
    "description": "The Chintimini Fund gives grants averaging $3,000 to $7,000 to schools, public agencies and 501(c)(3) nonprofits in Douglas, Benton, Lane, Linn, Tillamook and Lincoln Counties, Oregon, for project expenses such as materials and staff time. The 2026 window (January 16 to March 12, 2026) has closed and the next window is not posted. Teams apply through their school or sponsoring nonprofit by emailing the application to the fund.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": 3000,
    "amountMax": 7000,
    "amountDisplay": "Average $3,000 - $7,000",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "PRIVATE_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "OR"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Applicant must be a school, public agency or 501(c)(3) in Douglas, Benton, Lane, Linn, Tillamook or Lincoln County",
      "Funds project expenses only; operating costs, fundraising and endowments are excluded"
    ],
    "confirmationNeeded": [
      "Next cycle dates not posted; 2026 window closed March 12, 2026",
      "The fund page did not state its purpose; a third-party listing describes small grants for high-potential students, so confirm the robotics team fits",
      "Confirm which applicant types the 2027 guidelines accept"
    ],
    "allowedUses": [
      "Project materials",
      "Program staff time and project administrative support"
    ],
    "applicationUrl": "https://oregoncf.org/grants-and-scholarships/grants/chintimini-fund",
    "sourceUrl": "https://oregoncf.org/grants-and-scholarships/grants/chintimini-fund",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "innovia-foundation-community-grants",
    "title": "Innovia Foundation Community Grants Program (2027)",
    "organization": "Innovia Foundation",
    "description": "Innovia awards community grants of up to $15,000 (most $2,500 to $15,000) to 501(c)(3) charities, tribes and public entities such as school districts serving its 20-county region of eastern Washington and north Idaho. The 2027 funding theme is Building Stability and Belonging, and the page does not name STEM as a focus. A team can apply through its school district or sponsoring nonprofit with a clear charitable purpose.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": 2500,
    "amountMax": 15000,
    "amountDisplay": "Up to $15,000",
    "openDate": "2026-11-30",
    "dueDate": "2027-02-05",
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "WA",
      "ID"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Applicant must be a 501(c)(3), federally recognized tribe or public entity such as a school district",
      "Services must be in Innovia's 20-county eastern Washington and north Idaho region",
      "No delinquent reports on prior Innovia grants"
    ],
    "confirmationNeeded": [
      "Early bird deadline is January 8, 2027; final close February 5, 2027",
      "Page says individual schools are not addressed; confirm with the grants team at (509) 624-2606",
      "Request must fit the 2027 theme Building Stability and Belonging; STEM is not named",
      "Read the 2027 Community Grant Guidelines PDF for allowed costs"
    ],
    "allowedUses": [
      "Charitable youth program costs, subject to the 2027 guidelines"
    ],
    "applicationUrl": "https://innovia.iphiview.com/innovia/Grantees/OurGrantmaking/tabid/353/Default.aspx",
    "sourceUrl": "https://innovia.org/nonprofits/apply-for-a-grant/",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "cox-charities-west-community-grants",
    "title": "Cox Charities West Community Grants",
    "organization": "Cox Charities",
    "description": "Cox Charities awards $10,000 community grants in its West markets for K-12 STEM education, conservation and sustainability, and food and housing insecurity. Markets listed include Phoenix, Southern Arizona, Las Vegas, Orange County, Palos Verdes, San Diego, Santa Barbara and Sun Valley. A team can apply through its school or sponsoring nonprofit with a K-12 STEM proposal; the current cycle dates are not posted on the page.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": 10000,
    "amountMax": 10000,
    "amountDisplay": "$10,000",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "AZ",
      "CA",
      "NV",
      "ID"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Project must serve one of the listed Cox West markets",
      "K-12 STEM education is a stated focus area"
    ],
    "confirmationNeeded": [
      "The page does not state eligibility or the current cycle; the 2025 cycle ran June 2025 and no 2026 or 2027 dates are posted",
      "A third-party listing says nonprofits only; confirm whether schools can apply directly",
      "The requirements PDF could not be read; read it before applying",
      "Confirm the exact eligible cities and counties"
    ],
    "allowedUses": [
      "K-12 STEM program activities and materials such as robotics team supplies"
    ],
    "applicationUrl": "https://www.coxcharitieswest.org/community-grants-phx",
    "sourceUrl": "https://www.coxcharitieswest.org/community-grants-phx",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "diamondbacks-honeywell-futureshapers-stem-grant",
    "title": "Arizona Diamondbacks and Honeywell Futureshapers STEM Grants Program",
    "organization": "Arizona Diamondbacks Foundation",
    "description": "The Diamondbacks Foundation and Honeywell award $5,000 STEM grants to 10 Arizona schools per season, based on a search-result summary of the official page. Public, private and nonprofit charter schools offering K-12 classes can apply through an online form. A school-sponsored robotics team can request the grant for STEM program costs; the current season's dates were not confirmed.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": 5000,
    "amountMax": 5000,
    "amountDisplay": "$5,000",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "PRIVATE_SCHOOL"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "AZ"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Open to Arizona public, private and nonprofit charter schools offering K-12 classes",
      "Ten schools receive $5,000 per season"
    ],
    "confirmationNeeded": [
      "The official page returned an error when fetched; details come from a search result summary, so confirm on the page",
      "Current-season open and due dates were not confirmed",
      "Confirm that robotics team costs are allowed uses"
    ],
    "allowedUses": [
      "School STEM program costs, which may include robotics team expenses (confirm with the funder)"
    ],
    "applicationUrl": "https://www.mlb.com/dbacks/community/foundation/grant-programs/stem-grants-program",
    "sourceUrl": "https://www.mlb.com/dbacks/community/foundation/grant-programs/stem-grants-program",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "gw-bailey-foundation-stem-stars",
    "title": "Glenn W. Bailey Foundation STEM Stars and Teen Tech Program Grants",
    "organization": "Glenn W. Bailey Foundation",
    "description": "The Bailey Foundation funds advanced STEM programs for grades 9-12 (STEM Stars), including robotics, and teen tech competitions in computer science, robotics or AI, with grants up to $25,000. It accepts a letter of inquiry; the page says applications are closed and will reopen in early 2027. A school or nonprofit running a robotics team should submit the LOI when the window opens.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": 25000,
    "amountDisplay": "Up to $25,000",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FTC",
      "FRC",
      "FLL_CHALLENGE"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "PRIVATE_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "NATIONAL"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "STEM Stars is for organizations serving grades 9-12 with advanced STEM programs",
      "Teen Tech Competition grants go to schools or organizations that create, run or take part in a robotics, AI or computer science competition",
      "Funds advanced, not remedial, STEM"
    ],
    "confirmationNeeded": [
      "Applications closed; page says the LOI form reopens in early 2027 with no dates",
      "The page does not state a 501(c)(3) requirement or grant minimums",
      "Some other programs (STEM Sprouts) are limited to FL, CT, DC and NY; confirm no state limit applies to STEM Stars",
      "Ask the foundation whether a school or team sponsor can apply directly"
    ],
    "allowedUses": [
      "Educational materials and equipment for advanced STEM",
      "Technology and simulation tools for STEM programs",
      "Costs of running or entering a teen robotics competition"
    ],
    "applicationUrl": "https://www.gwbaileyfoundation.org/programgrants",
    "sourceUrl": "https://www.gwbaileyfoundation.org/programgrants",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "rasmuson-foundation-tier-1-grants",
    "title": "Rasmuson Foundation Tier 1 Grants",
    "organization": "Rasmuson Foundation",
    "description": "Rasmuson Tier 1 gives up to $35,000 (most $5,000 to $20,000) to Alaska 501(c)(3) nonprofits and local or Tribal governments for one-time capital needs such as equipment and tools and technology upgrades, accepted year-round. K-12 education is listed as ineligible, so public schools are unlikely to qualify. A robotics nonprofit can apply through the online portal for equipment and tools.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": 35000,
    "amountDisplay": "Up to $35,000 (most $5,000 - $20,000)",
    "openDate": null,
    "dueDate": null,
    "frequency": "ROLLING",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": true,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "AK"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "501(c)(3) (not a private foundation) with at least one year of status and one completed fiscal year of financials, or a local or Tribal government",
      "Organization must be actively working in Alaska",
      "Board members are expected to give financially"
    ],
    "confirmationNeeded": [
      "K-12 education is listed as ineligible; confirm a community robotics nonprofit qualifies with a program officer",
      "Funds one-time capital needs only, not registration, travel or operating costs",
      "Reimbursement for items already purchased is not allowed",
      "Recipients must wait 12 months after a project closes to apply again"
    ],
    "allowedUses": [
      "Robotics equipment and tools",
      "Technology upgrades such as computers and electronics"
    ],
    "applicationUrl": "https://grants.rasmuson.org/s_Login.jsp",
    "sourceUrl": "https://www.rasmuson.org/grants/tier-1/",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "unity-education-grant-license",
    "title": "Unity Education Grant License",
    "organization": "Unity Technologies",
    "description": "Unity offers a free multi-seat Unity Education Grant license for institutional computers at qualifying accredited K-12 schools and verified nonprofit educational institutions. A robotics team could use it for simulation, 3D visualization or game-style programming projects on school computers. A school administrator or teacher applies with a Unity ID after SheerID verification, then submits an Education Grant License request.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "Free software license",
    "openDate": null,
    "dueDate": null,
    "frequency": "ROLLING",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "PRIVATE_SCHOOL"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "NATIONAL"
    ],
    "fundingCategories": [
      "SOFTWARE_CAD"
    ],
    "qualifications": [
      "Accredited public or private K-12 school with full-time instruction, or a nonprofit institution verified by Unity",
      "Institutions generally need a primary purpose of teaching enrolled students",
      "Educational use only, not commercial or research use"
    ],
    "confirmationNeeded": [
      "Unity does not say whether after-school clubs or independent community teams qualify; contact Unity or apply through the school",
      "Unity's pages conflict on which edition the grant provides; confirm on the license page",
      "Terms and renewal can change without notice"
    ],
    "allowedUses": [
      "Unity editor installed on school or lab computers for team programming, simulation or visualization work"
    ],
    "applicationUrl": "https://unity.com/products/unity-education-grant-license",
    "sourceUrl": "https://unity.com/legal/egl-eligibility-criteria",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "jetbrains-classroom-licenses",
    "title": "JetBrains Classroom Licenses (Teacher Pack)",
    "organization": "JetBrains",
    "description": "JetBrains gives free classroom licenses for its professional IDEs (such as PyCharm and IntelliJ IDEA) to representatives of accredited educational institutions. A school teacher or coach running a robotics programming team could use them for Java, Kotlin or Python work. Apply through the JetBrains classroom form with an official verification document such as a school letter or staff ID.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "Free software licenses",
    "openDate": null,
    "dueDate": null,
    "frequency": "ROLLING",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "PRIVATE_SCHOOL"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "NATIONAL"
    ],
    "fundingCategories": [
      "SOFTWARE_CAD"
    ],
    "qualifications": [
      "Applicant represents an accredited school, college or university",
      "Verification document required (school official letter or staff ID)",
      "Paid training centers and bootcamps are not eligible"
    ],
    "confirmationNeeded": [
      "The page lists accredited institutions only; independent community teams should ask classroom@jetbrains.com whether they qualify",
      "Licenses last one year; confirm renewal terms",
      "Page does not mention FIRST; use must be educational"
    ],
    "allowedUses": [
      "Professional IDE licenses for team programming in Java, Kotlin or Python"
    ],
    "applicationUrl": "https://www.jetbrains.com/academy/teacher-pack/",
    "sourceUrl": "https://www.jetbrains.com/academy/teacher-pack/",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "microsoft-azure-grant-for-nonprofits",
    "title": "Microsoft Azure Grant for Nonprofits",
    "organization": "Microsoft",
    "description": "Microsoft donates $2,000 per year in Azure cloud credits to eligible nonprofits that register through Microsoft's nonprofit program. A FIRST team organized as a nonprofit could use the credits for cloud hosting, data tools or team web services. The nonprofit registers and verifies eligibility through the Get Started link on the Azure grant page.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": 2000,
    "amountMax": 2000,
    "amountDisplay": "$2,000 in Azure credits per year",
    "openDate": null,
    "dueDate": null,
    "frequency": "ROLLING",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": true,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "NATIONAL"
    ],
    "fundingCategories": [
      "SOFTWARE_CAD"
    ],
    "qualifications": [
      "Organization must verify eligibility through Microsoft's nonprofit registration",
      "Credits are per year and unused credits do not roll over"
    ],
    "confirmationNeeded": [
      "Page does not state the U.S. eligibility criteria or whether schools qualify; check Microsoft's nonprofit eligibility guidelines",
      "Cloud credits only; not useful for CAD or robot code unless the team needs cloud services",
      "Grants are limited to nonprofit employees and unpaid executive staff"
    ],
    "allowedUses": [
      "Azure cloud services for team web, data or scouting applications"
    ],
    "applicationUrl": "https://www.microsoft.com/en-us/nonprofits/azure",
    "sourceUrl": "https://www.microsoft.com/en-us/nonprofits/azure",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "google-workspace-for-nonprofits",
    "title": "Google Workspace for Nonprofits",
    "organization": "Google",
    "description": "Google provides Google Workspace for Nonprofits at no charge to organizations verified through Google for Nonprofits, with discounted paid tiers also offered. A team run by a registered nonprofit can use it for shared email, documents and drives. The nonprofit signs in to Google for Nonprofits, checks its website and domain, and submits an activation request that is reviewed in several days.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "Free Workspace for Nonprofits edition",
    "openDate": null,
    "dueDate": null,
    "frequency": "ROLLING",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": true,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "NATIONAL"
    ],
    "fundingCategories": [
      "SOFTWARE_CAD"
    ],
    "qualifications": [
      "Organization must have a Google for Nonprofits account",
      "Domain must have a working website that matches the organization name and shows details such as charity ID or mission"
    ],
    "confirmationNeeded": [
      "Full eligibility is on Google's separate eligibility page; schools and governmental entities may not qualify",
      "Review can take several days",
      "Productivity software, not CAD or robot programming tools"
    ],
    "allowedUses": [
      "Shared email, documents, storage and meetings for the team"
    ],
    "applicationUrl": "https://support.google.com/nonprofits/answer/3367223?hl=en",
    "sourceUrl": "https://support.google.com/nonprofits/answer/3367223?hl=en",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "rtx-connect-up-volunteer-grant",
    "title": "RTX Connect Up Volunteer Grant",
    "organization": "RTX",
    "description": "RTX gives volunteer grants of up to $5,000 to nonprofits where an RTX employee volunteers. The employee, not the team, submits the request. A FIRST team with an RTX employee mentor can ask that mentor to request a grant through its sponsoring nonprofit.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": 5000,
    "amountDisplay": "Up to $5,000",
    "openDate": null,
    "dueDate": null,
    "frequency": "ROLLING",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": true,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "NATIONAL"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Request must be submitted by an RTX employee who volunteers with the organization",
      "Organization applies as a nonprofit partner"
    ],
    "confirmationNeeded": [
      "Employee-only submission: team needs an RTX employee mentor",
      "Eligible organization types, minimum volunteer hours and whether requests are accepted year-round are in the Volunteer Grant Nonprofit Guide PDF, which could not be read",
      "Confirm whether a school or booster club qualifies or only a 501(c)(3)"
    ],
    "allowedUses": [
      "Youth STEM program costs of the nonprofit the employee volunteers with, subject to RTX guidelines"
    ],
    "applicationUrl": "https://www.rtx.com/our-responsibility/corporate-citizenship",
    "sourceUrl": "https://www.rtx.com/our-responsibility/corporate-citizenship",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "rtx-connect-up-standard-grants",
    "title": "RTX Connect Up Standard Grants (new nonprofit partners)",
    "organization": "RTX",
    "description": "RTX Connect Up has STEM and lifelong learning as one of three pillars. New nonprofit partners may apply during an annual open period of June 1 to July 31 through the RTX Charitable Giving Requests portal. All partners must work through an RTX employee, and the page describes standard grants as larger, invite-only donations, so this is realistic only for teams with an RTX employee sponsor.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "Varies",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": true,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "NATIONAL"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Must work through an RTX employee to apply",
      "Must show a strong tie to an RTX priority outcome"
    ],
    "confirmationNeeded": [
      "Next open period (June 1 to July 31) not yet confirmed for 2027; dates left null",
      "Page calls standard grants invite-only; confirm access with the Connect Up team",
      "Amounts and eligible organization types are in the Charitable Giving Guidelines PDF, which could not be read",
      "Requires an RTX employee sponsor, e.g. a team mentor"
    ],
    "allowedUses": [
      "STEM education programming consistent with RTX Connect Up lifelong learning priority"
    ],
    "applicationUrl": "https://www.rtx.com/our-responsibility/corporate-citizenship",
    "sourceUrl": "https://www.rtx.com/our-responsibility/corporate-citizenship",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "lockheed-martin-charitable-contributions",
    "title": "Lockheed Martin Charitable Contributions",
    "organization": "Lockheed Martin",
    "description": "Lockheed Martin's official giving page lists public secondary schools and qualifying institutions of higher education, among other applicants, that hold 501(c)(3) status and operate in a community where Lockheed has employees or business interests. Private K-12 schools are not funded. Requests go through its online CyberGrants system; a team should apply through its public school or a 501(c)(3) sponsor and describe a youth STEM program.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "Varies",
    "openDate": null,
    "dueDate": null,
    "frequency": "ROLLING",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "NATIONAL"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Applicant must hold 501(c)(3) status",
      "Must be in a community where Lockheed Martin has employees or business interests",
      "Private K-12 schools are excluded"
    ],
    "confirmationNeeded": [
      "Official page returned 403 when opened; eligibility taken from the page as shown in search results, so re-read it before applying",
      "Application windows, amounts and STEM/robotics priority not verified",
      "Confirm the local community is a Lockheed Martin site",
      "Confirm whether public schools qualify without separate 501(c)(3) status"
    ],
    "allowedUses": [
      "Youth STEM education program costs, subject to Lockheed Martin guidelines"
    ],
    "applicationUrl": "https://lockheedmartin.com/en-us/who-we-are/communities/applying-for-contributions.html",
    "sourceUrl": "https://lockheedmartin.com/en-us/who-we-are/communities/applying-for-contributions.html",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "consumers-energy-foundation-people-grants",
    "title": "Consumers Energy Foundation Grants (People: STEM and Education)",
    "organization": "Consumers Energy Foundation",
    "description": "The Consumers Energy Foundation funds 501(c)(3) nonprofits, municipalities and tribal governments serving Michigan communities, with a People focus that includes STEM education and skilled talent and a stated record of supporting FIRST Robotics. Most awards run $5,000 to $50,000 and proposals are reviewed quarterly. Individual K-12 schools cannot receive grants, so a team should apply through its sponsoring 501(c)(3) (for example a booster club or community nonprofit) and describe the team as a youth STEM program.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": 5000,
    "amountMax": 50000,
    "amountDisplay": "Most $5,000 - $50,000",
    "openDate": null,
    "dueDate": null,
    "frequency": "QUARTERLY",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": true,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "MI"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Applicant must be a 501(c)(3), municipality or federally recognized tribal government",
      "Must operate in Michigan and serve a community in the Consumers Energy service area (focus on the Lower Peninsula)",
      "Individual K-12 schools and organizations operating within a single school are not eligible",
      "Application must include metrics showing how the project supports foundation goals"
    ],
    "confirmationNeeded": [
      "Confirm which of the People, Planet or Prosperity applications fits (People covers STEM) on the grant seekers page",
      "No fixed deadline is published; the page says proposals are reviewed quarterly, so confirm the next review date with the foundation",
      "Team must apply through an eligible 501(c)(3); schools themselves cannot receive grants",
      "Sports teams and athletic events are excluded, so frame the request as STEM education"
    ],
    "allowedUses": [
      "STEM education program costs for a youth robotics team run by an eligible nonprofit",
      "Robot parts, tools and materials as part of a funded STEM program",
      "Team registration and event costs when part of the funded program budget"
    ],
    "applicationUrl": "https://consumersenergy.com/community/foundation/grant-seekers",
    "sourceUrl": "https://consumersenergy.com/community/foundation/grant-seekers",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "exelon-community-grants-stem-workforce",
    "title": "Exelon Community Grants (Building Exelon's Future Workforce / STEM)",
    "organization": "Exelon Corporation and operating companies (ComEd, PECO, BGE, Pepco, Delmarva Power, Atlantic City Electric)",
    "description": "Exelon and its utilities support local nonprofits in their service territories, and one of four focus areas is Building Exelon's Future Workforce, which covers STEM education and mentoring. The grants page lists no amounts or deadlines; applicants review their operating company's guidelines and submit a brief inquiry form. A team should apply through a nonprofit sponsor and describe the team as youth STEM education.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "Varies",
    "openDate": null,
    "dueDate": null,
    "frequency": "ROLLING",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": true,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "IL",
      "MD",
      "DC",
      "NJ",
      "DE",
      "PA"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Organization must be in a service territory: southern NJ, central MD, northern IL, DE and eastern MD, southeastern PA, or Montgomery and Prince George's counties MD and DC",
      "Program must fit the operating company's support guidelines",
      "Start with a brief inquiry form on the operating company page"
    ],
    "confirmationNeeded": [
      "The grants page does not state whether schools can receive grants; confirm applicant types with the operating company",
      "No amounts or deadlines are published; confirm cycle timing with the operating company",
      "Exelon's 501(c)(3) requirement and 12-month repeat-grantee rule come from search-result snippets, not the page read; confirm on the operating company guidelines",
      "Must be inside the operating company's local service area"
    ],
    "allowedUses": [
      "STEM education program costs run by an eligible nonprofit",
      "Youth STEM mentoring and outreach for a robotics team"
    ],
    "applicationUrl": "https://www.exeloncorp.com/community/grants",
    "sourceUrl": "https://www.exeloncorp.com/community/grants",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "entergy-charitable-foundation-open-grants",
    "title": "Entergy Charitable Foundation Open Grants",
    "organization": "Entergy Charitable Foundation",
    "description": "The foundation funds 501(c)(3) organizations and nonprofit schools, with priority to programs in Entergy's counties and parishes, in education and workforce development, poverty solutions, community improvement and other areas. Grants page deadlines are Feb. 1 and Aug. 1, applied for online through the Blackbaud portal. It excludes uniforms, equipment and trips for school-related organizations, so a team must frame the request as a nonprofit-run STEM education or workforce program rather than robot equipment.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "Varies",
    "openDate": null,
    "dueDate": null,
    "frequency": "ROLLING",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "PRIVATE_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "AR",
      "LA",
      "MS",
      "TX"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Applicant must be a 501(c)(3), or a school or similar institution with nonprofit status",
      "Priority to programs in Entergy's counties and parishes (Arkansas, Louisiana, Mississippi, Texas)",
      "Apply online through the Blackbaud applicant portal; submit at least three months before funds are needed"
    ],
    "confirmationNeeded": [
      "Two Entergy pages conflict: one says applications are ongoing and one says Feb. 1 and Aug. 1 deadlines; Mississippi has an April 1 deadline. Confirm the next deadline with the area contributions coordinator",
      "Foundation excludes uniforms, equipment or trips for school-related organizations; confirm that the request (STEM outreach or education programming) is allowed",
      "Page does not list the states explicitly; AR, LA, MS, TX come from the operating company links on the page",
      "No award amounts are published",
      "Must be inside Entergy's service area"
    ],
    "allowedUses": [
      "Youth STEM education and workforce development program costs",
      "Team-run STEM outreach events, if framed as programming"
    ],
    "applicationUrl": "https://www.entergy.com/community/open-grants/",
    "sourceUrl": "https://www.entergy.com/community/open-grants/",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "con-edison-strategic-partnerships-grants",
    "title": "Con Edison Strategic Partnerships Grants",
    "organization": "Consolidated Edison Company of New York",
    "description": "Con Edison funds program support from 501(c)(3) community organizations and educational institutions in New York City and Westchester under three priorities, including clean energy and technology careers. The 2026 cycle is closed and the page says to check back in early 2027, so no dates are set. A team would need a 501(c)(3) (or a 501(c)(3) fiscal agent) and a program tied to the clean energy and technology careers priority.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "Varies",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": true,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "NY"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "501(c)(3) (or designated 501(c)(3) fiscal agent) in Con Edison's service territory: New York City and Westchester",
      "Must support one priority area: extreme weather adaptation, social justice and community resilience, or clean energy and technology careers",
      "Program support only; no general operating, capital projects, scholarship funds or event sponsorships"
    ],
    "confirmationNeeded": [
      "2026 cycle closed; next cycle dates expected early 2027 and not yet posted",
      "Award amounts are not published",
      "Robotics must be framed as a clean energy and technology careers program",
      "Must be inside New York City or Westchester"
    ],
    "allowedUses": [
      "Program costs for a youth clean energy and technology careers (STEM) program",
      "Program supplies and materials, not capital projects"
    ],
    "applicationUrl": "https://coned.com/en/community-affairs/strategic-partnerships/apply-for-a-grant",
    "sourceUrl": "https://coned.com/en/community-affairs/strategic-partnerships/apply-for-a-grant",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "alabama-power-foundation-champion-grants",
    "title": "Alabama Power Foundation Champion Grants",
    "organization": "Alabama Power Foundation",
    "description": "Champion Grants give up to $5,000 to teams of public school teachers in grades 9-11 for projects that prepare students for college and careers in math and science, including classroom technology and instructional resources. Awards are paid to the school. The 2027 windows are Feb. 22 to Mar. 12 and Aug. 2 to Sept. 3; a school FTC or FRC team sponsor can apply with a math or science project that includes professional development.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": 5000,
    "amountDisplay": "Up to $5,000",
    "openDate": "2027-02-22",
    "dueDate": "2027-03-12",
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "AL"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Public school teachers in grades 9-11 applying as a grade-level or subject-area team",
      "Project must aim to raise math and/or science achievement",
      "Priority to Title I schools and schools with at least 50 percent free or reduced-price meals; preference for Alabama Power service territory"
    ],
    "confirmationNeeded": [
      "A second window opens Aug. 2, 2027 and closes Sept. 3, 2027; dates shown are for the first window",
      "Private schools and non-school organizations are excluded",
      "Allowed uses are professional development, instructional resources and classroom technology; confirm robotics parts qualify with the foundation",
      "Awards are paid to the school, not to a booster club or team",
      "Must be inside Alabama Power's service territory"
    ],
    "allowedUses": [
      "Classroom technology such as laptops, tablets and educational software",
      "Instructional resources tied to math or science",
      "Teacher professional development in math or science"
    ],
    "applicationUrl": "https://powerofgood.com/grants/champion",
    "sourceUrl": "https://powerofgood.com/grants/champion",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "alabama-power-foundation-classroom-grants",
    "title": "Alabama Power Foundation Classroom Grants",
    "organization": "Alabama Power Foundation",
    "description": "Classroom Grants give up to $1,000 to K-12 educators for classroom projects, and partner nonprofits may apply in the school's name with funds going to the school. The 2027 windows are Feb. 8 to Feb. 19 and Sept. 13 to Sept. 24, with priority to Title I and high-need schools. The page lists core classroom supplies as allowed uses, so a teacher advising a robotics team should apply with a classroom STEM project.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": 1000,
    "amountDisplay": "Up to $1,000",
    "openDate": "2027-02-08",
    "dueDate": "2027-02-19",
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "PRIVATE_SCHOOL"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "AL"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "K-12 educator applying for a classroom project with student impact",
      "Priority to Title I schools and schools with at least 50 percent free or reduced meals; preference for Alabama Power service territory",
      "Partner nonprofits may apply in the school's name; funds go to the school"
    ],
    "confirmationNeeded": [
      "A second window opens Sept. 13, 2027 and closes Sept. 24, 2027; dates shown are for the first window",
      "Page focuses on core academics and basic classroom supplies; confirm robotics supplies are allowed",
      "Funds go to the school, not directly to a team or booster club",
      "Must be inside Alabama Power's service territory"
    ],
    "allowedUses": [
      "Classroom STEM project supplies, if approved as classroom use",
      "Educational materials and learning resources for students"
    ],
    "applicationUrl": "https://powerofgood.com/grants/classroom",
    "sourceUrl": "https://powerofgood.com/grants/classroom",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "orange-rockland-stem-classroom-grants",
    "title": "Orange & Rockland STEM Classroom Grants",
    "organization": "Orange & Rockland Utilities (Con Edison company)",
    "description": "O&R awards up to $1,000 per project (about $50,000 a year in total) to pre-K through 12 educators and youth groups in its service area for creative science, technology, engineering or math classroom projects. Projects must be completed within one year, and the page excludes competition fees, general lab equipment and transportation. A teacher or youth-group leader applies with a classroom robotics project using the PDF application on the page.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": 1000,
    "amountDisplay": "Up to $1,000",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "PRIVATE_SCHOOL",
      "INDEPENDENT_COMMUNITY"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "NY"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Educator at a pre-K to 12 school, or a youth group, in O&R's service area",
      "Explain why requested items are essential and show other funding for larger projects",
      "Project completed within one year; one grant per school for similar projects"
    ],
    "confirmationNeeded": [
      "No deadline is posted on the page; confirm the current application window with the program manager",
      "Page does not name the service area states; NY is inferred from the Pearl River, NY address, and O&R may also serve NJ and PA",
      "Competition fees, general lab equipment, transportation and meals are not eligible, so cover only classroom project supplies",
      "Must be inside O&R's service area"
    ],
    "allowedUses": [
      "Classroom STEM project materials such as robotics kits and electronics",
      "Resources and experts for a classroom STEM project"
    ],
    "applicationUrl": "https://www.oru.com/en/community-affairs/teachers-students",
    "sourceUrl": "https://www.oru.com/en/community-affairs/teachers-students",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "simmons-first-foundation-mini-grant",
    "title": "Simmons First Foundation Mini Grant",
    "organization": "Simmons First Foundation (Simmons Bank)",
    "description": "The Simmons First Foundation, the charitable arm of Simmons Bank, offers Mini Grants of $1,000 to $2,500 for short-term education or health care needs of K-12 youth. Eligible applicants are 501(c)(3) organizations, and the foundation states that schools qualify as governmental organizations. The 2026 window ran April 6 to October 31; the next window is not yet posted. A team should apply through its school or a 501(c)(3) sponsor and frame the request as K-12 STEM education.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": 1000,
    "amountMax": 2500,
    "amountDisplay": "$1,000 - $2,500",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "PRIVATE_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "AR",
      "KS",
      "MO",
      "OK",
      "TN",
      "TX"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Applicant must be a 501(c)(3) organization; schools qualify as governmental organizations",
      "Must be located in a county where Simmons Bank has a facility; bank customer status not required",
      "Must show it can sustain the program for at least two years after the first-year grant",
      "Organizations that received a Mini Grant in 2025 cannot reapply until 2027"
    ],
    "confirmationNeeded": [
      "Next application window (2026 ran April 6 to October 31) not yet posted",
      "Confirm your county has a Simmons Bank facility; the county list is not published on the page",
      "Request the application through the foundation contact form or grants@simmonsfirstfoundation.com",
      "Does not fund administrative costs, sponsorships, vehicles or construction"
    ],
    "allowedUses": [
      "Robotics parts, tools and supplies for K-12 education",
      "Short-term program needs for a youth STEM team",
      "Event or registration costs tied to K-12 education"
    ],
    "applicationUrl": "https://www.simmonsfirstfoundation.com",
    "sourceUrl": "https://www.simmonsfirstfoundation.com",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "old-national-bank-foundation-grants",
    "title": "Old National Bank Foundation Grants",
    "organization": "Old National Bank Foundation",
    "description": "The Old National Bank Foundation awards over $3 million a year to 501(c)(3) nonprofits serving communities in Old National's banking footprint, with an average grant of about $15,000 and general operating funds welcome. Stated priorities are affordable housing, workforce development, economic development and financial empowerment, with priority for low- and moderate-income and underrepresented communities. STEM is not a stated priority, so only a 501(c)(3) robotics organization with a workforce or opportunity-focused case is a realistic fit. Apply through the online portal during one of two yearly cycles.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "Average about $15,000",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": true,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "IL",
      "IN",
      "KY",
      "MI",
      "MN",
      "WI"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Applicant must be a 501(c)(3) public charity (509(a)(1), (2) or Type I/II 509(a)(3)) in good standing",
      "Must serve communities within Old National's banking footprint",
      "One grant per organization every two years; previous grantees must be current on reporting",
      "School clubs, summer camps, K-12 tuition and childcare fees are not funded"
    ],
    "confirmationNeeded": [
      "2026 cycles were Jan 5 to Feb 13 and Jun 1 to Jul 10; 2027 dates not yet posted",
      "State list is taken from grant examples; the official page says the footprint spans many states, so confirm your county is in the footprint",
      "STEM and robotics are not stated priorities; the request must fit workforce development or financial empowerment and serve low- to moderate-income youth",
      "School teams must apply through a 501(c)(3) partner; K-12 school clubs are excluded"
    ],
    "allowedUses": [
      "Program costs of a 501(c)(3) youth STEM or workforce program",
      "General operating support",
      "Equipment and supplies for a qualifying youth program"
    ],
    "applicationUrl": "https://oldnational.com/about/community/giving/foundation",
    "sourceUrl": "https://oldnational.com/about/community/giving/foundation",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "target-community-engagement-funds",
    "title": "Target Community Engagement Funds",
    "organization": "Target Corporation (Target Foundation)",
    "description": "Target's Community Engagement Funds award $1,000 to $15,000 to 501(c)(3) public charities and to K-12 public, private nonprofit and charter schools, colleges and universities with an NCES number. Funding prioritizes programs in four focus areas, including Thriving Families (basic needs and youth development). The 2026 cycles (April 6 to May 6 and August 3 to September 4) are closed and the page says to return in April 2027. To apply, submit through your school or booster 501(c)(3) and frame the team as a youth development program.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": 1000,
    "amountMax": 15000,
    "amountDisplay": "$1,000 - $15,000",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "PRIVATE_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "NATIONAL"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Applicant must be a 501(c)(3) public charity or a school (K-12 public, nonprofit private, charter, or college) with an NCES number",
      "Program must fit a Target focus area such as youth development, community vitalization or workforce development",
      "An organization can submit up to 10 applications at a time; a program funded in Cycle 1 cannot apply again in Cycle 2"
    ],
    "confirmationNeeded": [
      "Next cycle dates are not posted; the page says to return in April 2027 (two 2026 cycles ran April-May and August-September)",
      "STEM and robotics are not named as a focus area; the request must be framed as youth development or workforce development",
      "Confirm on the guidelines page what program costs are allowed",
      "Apply through a school or 501(c)(3); individual teams cannot apply directly",
      "Most other Target Foundation grants are by invitation only"
    ],
    "allowedUses": [
      "Youth development program costs for a robotics team, if the guidelines allow",
      "Team supplies, parts and event costs framed as youth programming (confirm with guidelines)"
    ],
    "applicationUrl": "https://corporate.target.com/about/purpose-history/communities/grants-corporate-giving/community-engagement-funds",
    "sourceUrl": "https://corporate.target.com/about/purpose-history/communities/grants-corporate-giving/community-engagement-funds",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "pmmi-foundation-pmmi-u-skills-fund",
    "title": "PMMI U Skills Fund (matching funds for sponsored robotics teams)",
    "organization": "PMMI Foundation",
    "description": "The PMMI Foundation's PMMI U Skills Fund matches a PMMI member company's contributions of up to $50,000 per year to regional education programs the company chooses. Sponsoring a robotics team is listed as a qualifying initiative and high schools are eligible partners; PMMI has reported funding FIRST Robotics Competition teams through the fund. A team cannot apply alone: recruit a PMMI member company in your area as sponsor, and that company submits the online application with a letter from your team describing how the donation will be used.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": 50000,
    "amountDisplay": "Matches a member company's gift (company total up to $50,000/yr)",
    "openDate": null,
    "dueDate": null,
    "frequency": "ROLLING",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "PRIVATE_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "NATIONAL"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Application must be submitted by a PMMI member company in good standing (subsidiaries are not eligible)",
      "Recipient program must be in North America",
      "No application deadline is listed; approvals normally take about 10 business days"
    ],
    "confirmationNeeded": [
      "Team needs a PMMI member company willing to sponsor and apply on its behalf",
      "Page does not state specific K-12 robotics eligibility rules; confirm with info@pmmifoundation.org",
      "Funding depends on availability and PMMI may adjust amounts; requests beyond available funds may roll to the next calendar year",
      "Sponsor must agree to provide a case study or summary of the partnership",
      "Confirm which FIRST programs and applicant types PMMI accepts"
    ],
    "allowedUses": [
      "Sponsorship of a school or community robotics team",
      "Team costs funded through the sponsoring company's matched donation",
      "Equipment donations (approved quarterly)"
    ],
    "applicationUrl": "https://www.pmmi.org/skills-fund-application",
    "sourceUrl": "https://www.pmmifoundation.org/skills-fund-for-future-workforce",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "ieee-tryengineering-stem-grants",
    "title": "IEEE TryEngineering STEM Grants",
    "organization": "IEEE (TryEngineering / Pre-University Education Coordinating Committee)",
    "description": "IEEE funds pre-university STEM programs run by IEEE members or IEEE operating units, covering materials, venue fees and supplies. Levels are up to $500, $501-$1,000 and $1,001-$2,000, with society co-funding such as Women in Engineering (up to $3,000) and Computer Society (up to $10,000, computing focus). The 2027 window closed November 30, 2026 and the next window is not announced. A FIRST team would need an active IEEE member or IEEE unit (for example a local section or student branch) to apply for a team-run STEM outreach program.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": 2000,
    "amountDisplay": "Up to $2,000 (higher with society co-funding)",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "NONPROFIT_501C3",
      "INDEPENDENT_COMMUNITY"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "NATIONAL"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Applicant must be an active IEEE member (membership active by the cutoff) or an IEEE organizational unit",
      "Program must be implemented by an IEEE operating unit",
      "Final report required after the grant year"
    ],
    "confirmationNeeded": [
      "2027 cycle (Aug 20 - Nov 30, 2026) is closed; confirm next cycle dates when posted",
      "Teams cannot apply directly; an IEEE member or unit must lead the project",
      "Funds for participation of specific teams at competitions, volunteer travel, honorariums and overhead are not allowed",
      "Page does not mention robotics or FIRST; confirm fit with the PECC before applying"
    ],
    "allowedUses": [
      "Materials and supplies for a pre-university STEM or robotics outreach program",
      "Venue fees for outreach events",
      "Up to 25% of funds for participant refreshments"
    ],
    "applicationUrl": "https://ieee.secure-platform.com/a/solicitations/1495/home",
    "sourceUrl": "https://tryengineering.org/stem-grants/",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "michigan-mde-99h-robotics-competition-grant",
    "title": "Michigan Section 99h Robotics Competition Grant",
    "organization": "Michigan Department of Education",
    "description": "Michigan's Section 99h grant funds school-based robotics teams that compete, including FIRST programs, through districts, public school academies, intermediate school districts and registered nonpublic schools. The FY27 window ran October 19 to December 1, 2026 and is closed; MDE says applications are not reopened after the deadline and the next cycle is not announced. A team applies through its school or district in the state's NexSys system, with a local match of at least 25% of the request.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "Varies; coaching stipends capped at $1,500 per building",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "PRIVATE_SCHOOL"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "MI"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Applicant must be a Michigan school district, public school academy, intermediate school district or registered nonpublic school",
      "Team must be registered for the current season with an MDE-approved program provider",
      "Local in-kind or cash match of at least 25% of the award requested"
    ],
    "confirmationNeeded": [
      "FY27 cycle closed December 1, 2026 at noon; confirm FY28 open and due dates when MDE posts them",
      "Exact maximum award per team or district not confirmed from the page",
      "Community-based teams outside a school are reported not eligible; confirm with MDE-EdTech@Michigan.gov",
      "Equipment or robots not tied to competition preparation or participation are restricted"
    ],
    "allowedUses": [
      "Competition-related team costs such as registration, kits and supplies (confirm in the RFP)",
      "Coaching stipends up to $1,500 per building"
    ],
    "applicationUrl": "https://www.michigan.gov/mde/services/financial-management/grants/oset-grants/99h---robotics",
    "sourceUrl": "https://www.michigan.gov/mde/services/financial-management/grants/oset-grants/99h---robotics",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "nevada-osit-regional-stem-network-grant",
    "title": "Nevada Regional STEM Network Grant (Round 2)",
    "organization": "Nevada Governor's Office of Science, Innovation and Technology (OSIT)",
    "description": "OSIT funds collaborative projects that build awareness, opportunities and retention in Nevada STEM education and workforce pathways in the Southern and Rural network counties. Schools (public, private, charter) and nonprofits in Churchill, Clark, Elko, Esmeralda, Eureka, Humboldt, Lander, Lincoln, Nye, Mineral, Pershing and White Pine counties may apply; funding is reimbursement-based through June 30, 2027. Round 2 closed November 6, 2026 and OSIT expects another round in Spring 2027. A team should apply through its school or a nonprofit partner with a youth STEM project that fits the RFA outcomes.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": 75683,
    "amountDisplay": "$75,683 total for the round; per-award amount varies",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "PRIVATE_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "NV"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Project must be located in Churchill, Clark, Elko, Esmeralda, Eureka, Humboldt, Lander, Lincoln, Nye, Mineral, Pershing or White Pine county",
      "Applicant must be a school, nonprofit, local government, public agency or workforce organization",
      "Project must deliver the outcomes in Section I of the RFA"
    ],
    "confirmationNeeded": [
      "Round 2 closed November 6, 2026; Spring 2027 round dates not posted",
      "Funding is on a reimbursement basis",
      "Whether robotics equipment and team costs are allowable under the RFA was not confirmed; the RFA PDF could not be read",
      "Individual award size not confirmed"
    ],
    "allowedUses": [
      "Collaborative youth STEM awareness and pathway projects (confirm specifics in the RFA)"
    ],
    "applicationUrl": "https://www.osit.nv.gov/grants/",
    "sourceUrl": "https://www.osit.nv.gov/grants/",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "iowa-stem-best-award",
    "title": "Iowa STEM BEST Award",
    "organization": "Iowa Department of Education / Iowa STEM",
    "description": "STEM BEST awards up to $50,000 to accredited Iowa public and nonpublic school districts and K-12 buildings to build business-school partnerships that bring industry-grade equipment, facility upgrades, curriculum integration and teacher professional development to students. A 2:1 cost share applies (a $50,000 award needs $25,000 match, cash or in-kind from the school or a community partner). The 2026 window closed November 3, 2026 with awards expected January 2027, and the next cycle is not announced. A robotics program should apply through its school with a business partner and frame the team as part of a STEM learning model.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": 50000,
    "amountDisplay": "Up to $50,000 with 2:1 cost share",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FLL_EXPLORE",
      "FLL_CHALLENGE",
      "FTC",
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "PRIVATE_SCHOOL"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "IA"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Accredited Iowa public or nonpublic school district or K-12 building; clusters are encouraged with one fiscal agent",
      "Cost share of 2:1 (cash or in-kind) from applicant or community partner",
      "Previously awarded districts must submit a returning-school proposal"
    ],
    "confirmationNeeded": [
      "2026 window closed November 3, 2026 at 4:59 p.m. CT; confirm next cycle dates on the page",
      "The page lists conflicting dates for the Enhancement and Explore awards, which are limited to prior awardees",
      "Competition fees and travel are not listed as allowed uses; confirm with the program coordinator",
      "Applications are submitted through IowaGrants.gov"
    ],
    "allowedUses": [
      "Industry-grade equipment",
      "Facility upgrades and additional space",
      "Curriculum integration and teacher professional development",
      "Partner planning time and exploration travel"
    ],
    "applicationUrl": "https://educate.iowa.gov/iowa-stem/stem-best",
    "sourceUrl": "https://educate.iowa.gov/iowa-stem/stem-best",
    "lastVerifiedAt": "2026-12-03"
  },
  {
    "seedKey": "andymark-first-choice-frc",
    "title": "FIRST Choice by AndyMark",
    "organization": "AndyMark",
    "description": "AndyMark has hosted FIRST Choice since 2012 for FIRST Robotics Competition teams. Teams rank the donated items they want from a list with available quantities, and an automated review after the deadline approves items. The AndyMark page said the site was closed for the summer with no dates posted, so teams should watch for the next window.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "In-kind parts (varies)",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FRC"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "PRIVATE_SCHOOL",
      "NONPROFIT_501C3",
      "INDEPENDENT_COMMUNITY",
      "HOMESCHOOL"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN",
      "SIBLING"
    ],
    "eligibleStates": [
      "NATIONAL"
    ],
    "fundingCategories": [
      "IN_KIND_HARDWARE"
    ],
    "qualifications": [
      "Open to FIRST Robotics Competition teams",
      "Teams rank desired items; approvals are made by an automated review after the deadline"
    ],
    "confirmationNeeded": [
      "Current-season open and close dates are not posted; the AndyMark page said it was closed for the summer",
      "Approval criteria and cost (including any shipping) are not stated on the page",
      "AndyMark points to the FIRST Choice section of the FIRST Kit of Parts page for each year's rules; check it for the current season"
    ],
    "allowedUses": [
      "Donated robot parts and components chosen from the FIRST Choice list"
    ],
    "applicationUrl": "https://andymark.com/pages/first-choice-by-andymark",
    "sourceUrl": "https://andymark.com/pages/first-choice-by-andymark",
    "lastVerifiedAt": "2026-12-03"
  }
];
