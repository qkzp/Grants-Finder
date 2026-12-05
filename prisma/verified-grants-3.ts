// Delaware search of 2026-12-05 for FTC and VEX teams. Sources and gaps: docs/grant-sources.md.
import type { SeedGrant } from "../src/lib/grants/types";

export const verifiedBatch3Grants: SeedGrant[] = [
  {
    "seedKey": "fulton-bank-sponsorship-donation-request",
    "title": "Fulton Bank Sponsorship and Donation Requests",
    "organization": "Fulton Bank",
    "description": "Fulton Bank takes general donation and sponsorship requests from organizations that foster growth and development in the communities it serves, including Delaware. Requests are decided case by case, and no amounts or deadlines are published. A robotics team should apply through its school or booster organization with the online application, describing the team as a youth STEM education program and attaching a signed W-9, mission statement and a 1-2 page request.",
    "amountDisplay": "Varies",
    "dueDate": null,
    "frequency": "ROLLING",
    "requiresNonprofit": false,
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "PRIVATE_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleStates": [
      "PA",
      "NJ",
      "MD",
      "DE",
      "VA"
    ],
    "qualifications": [
      "Organization fosters growth and development in a community Fulton Bank serves (PA, NJ, MD, DE, VA)",
      "Signed current W-9, mission statement, and event flyer or 1-2 page description of the request",
      "501(c)(3) letter if applicable",
      "Requests are handled case by case"
    ],
    "confirmationNeeded": [
      "The page does not say whether public charter schools or school clubs are eligible; ask Fulton Bank",
      "Must be in a community Fulton Bank serves; ask whether the Middletown area qualifies",
      "Confirm with the funder that VEX teams are eligible",
      "No timing or amounts are published for general requests"
    ],
    "allowedUses": [
      "Team sponsorship for season costs, if approved in the request",
      "STEM outreach events run by the team"
    ],
    "applicationUrl": "https://fultonbank.kadince.com/external/forms/972a052bb6b7865618c5488d1e299a18",
    "sourceUrl": "https://www.fultonbank.com/About-Fulton-Bank/Fulton-Forward/Instructions-for-Requesting-Funds",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "openDate": null,
    "doNotPayRegistrationFirst": false,
    "eligiblePrograms": [
      "FTC",
      "VEX"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "lastVerifiedAt": "2026-12-05"
  },
  {
    "seedKey": "crestlea-foundation-grant",
    "title": "Crestlea Foundation Grants",
    "organization": "Crestlea Foundation",
    "description": "The Crestlea Foundation funds 501(c)(3) nonprofits serving Delaware and southeastern Chester County, PA, including in education, with New Castle County first in priority. It accepts capital, program and operating requests, and the average grant is $15,000. A robotics team should ask the school (or another 501(c)(3)) to apply for a youth STEM program: email info@crestlea.org for the required meeting well before the January 15 deadline.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "Varies (average grant $15,000)",
    "openDate": null,
    "dueDate": "2027-01-15",
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": true,
    "eligiblePrograms": [
      "FTC",
      "VEX"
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
      "DE"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Current 501(c)(3) in good standing",
      "New Castle County, DE is the first geographic priority",
      "A meeting with the foundation is required to get the application access code",
      "Requests from organizations serving children are prioritized",
      "Grantees must skip a full funding cycle between grants",
      "Funds may not be used for travel, fundraising events or sponsorships of individuals"
    ],
    "confirmationNeeded": [
      "The applicant needs its own 501(c)(3) status; ask whether MOT Charter or a related nonprofit qualifies",
      "Email info@crestlea.org for the meeting now; requests within 10 days of the deadline may not be honored",
      "Crestlea expects applicants to have first applied to other local foundations and says it is not an early-stage funder",
      "Travel costs are excluded",
      "Confirm with the funder that VEX teams are eligible"
    ],
    "allowedUses": [
      "Robotics program expenses such as parts and equipment",
      "Tools and capital items",
      "Program or operating costs (not travel)"
    ],
    "applicationUrl": "https://www.crestlea.org/application",
    "sourceUrl": "https://www.crestlea.org/eligibility",
    "lastVerifiedAt": "2026-12-05"
  },
  {
    "seedKey": "laffey-mchugh-foundation-grant",
    "title": "Laffey-McHugh Foundation Grants",
    "organization": "Laffey-McHugh Foundation",
    "description": "This Wilmington foundation funds independent 501(c)(3) public charities that primarily serve Delaware, with Education and Youth Enrichment among its focus areas, and its recent education grants include Delaware charter schools. Most grants are about $20,000 to $30,000. A robotics team should work with school leadership, which would submit a Request to Apply and describe the team as a youth STEM program; an invitation to apply follows if eligible.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "Typically $20,000 – $30,000",
    "openDate": "2027-02-01",
    "dueDate": "2027-04-01",
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FTC",
      "VEX"
    ],
    "eligibleOrgTypes": [
      "NONPROFIT_501C3",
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
      "DE"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Independent 501(c)(3) public charity in good standing",
      "Must primarily serve Delaware communities and residents",
      "Spring cycle opens February 1, due April 1; fall cycle opens August 1, due October 1",
      "Every applicant starts with a Request to Apply; applications are by invitation after that",
      "Fundraising events and sponsorships are not funded"
    ],
    "confirmationNeeded": [
      "The school needs 501(c)(3) public charity status; contact foundation staff to confirm MOT Charter qualifies",
      "The request would come from the school, so coordinate with school leadership",
      "Typical grants are far larger than a single team's budget; ask staff whether a smaller request fits",
      "Confirm with the funder that VEX teams are eligible",
      "Confirm whether a charter school without its own 501(c)(3) status may apply"
    ],
    "allowedUses": [
      "STEM program costs",
      "Pilot initiatives",
      "Selected capital items"
    ],
    "applicationUrl": "https://laffeymchugh.org/start-new-grant-application",
    "sourceUrl": "https://laffeymchugh.org/grant-application-guidelines",
    "lastVerifiedAt": "2026-12-05"
  },
  {
    "seedKey": "chichester-dupont-foundation-grant",
    "title": "Chichester duPont Foundation Grants",
    "organization": "Chichester duPont Foundation",
    "description": "This foundation makes grants to 501(c)(3) organizations, with emphasis on education, health care and the environment; its Lydia Fund focuses on underprivileged children in Delaware. Priority goes to new initiatives, program expansions and capital improvements. A robotics team should apply through a 501(c)(3) via the foundation's online portal and frame the request as a youth STEM education project. The 2026 deadline (June 1) has passed and 2027 dates are not posted.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": 50000,
    "amountDisplay": "Generally up to $50,000",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": true,
    "eligiblePrograms": [
      "FTC",
      "VEX"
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
      "DE"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "501(c)(3) organizations only; no individuals",
      "Requests above $50,000 are generally not considered",
      "One application per organization per calendar year",
      "The 2026 cycle had a June 1 deadline"
    ],
    "confirmationNeeded": [
      "The applicant needs its own 501(c)(3) status; ask whether a charter school qualifies",
      "2027 dates are not posted; the FAQ cites a June 1 deadline",
      "The foundation says applicants familiar with its programs and a trustee are more likely to be funded",
      "Confirm that Delaware organizations of your type are being funded",
      "Confirm with the funder that VEX teams are eligible"
    ],
    "allowedUses": [
      "New STEM initiatives and program expansion",
      "Equipment and capital improvements"
    ],
    "applicationUrl": "https://chichesterdupont.org/pages/application.html",
    "sourceUrl": "https://chichesterdupont.org/pages/funding.html",
    "lastVerifiedAt": "2026-12-05"
  },
  {
    "seedKey": "milton-hattie-kutz-foundation-grant",
    "title": "Milton and Hattie Kutz Foundation Grants",
    "organization": "Milton and Hattie Kutz Foundation",
    "description": "This foundation, administered through the Jewish Federation of Delaware, grants to 501(c)(3) organizations for charitable, scientific or educational purposes, with preference for those serving Delawareans. It prefers capital requests but will consider program or operating requests, and is not restricted by faith. A robotics team should apply through a 501(c)(3) and describe the team as a youth STEM education program. Proposals were due April 1, 2026; the 2027 cycle is not posted yet.",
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
      "FTC",
      "VEX"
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
      "DE"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "501(c)(3) organizations only",
      "Preference for Delaware charities and services to Delawareans",
      "Preference for organizations and organization types named in the founder's will",
      "Proposals due April 1 of the year considered; awards in June",
      "An evaluation report is required"
    ],
    "confirmationNeeded": [
      "The applicant needs its own 501(c)(3) letter",
      "2027 deadline not yet posted (historically April 1)",
      "Capital requests and organizations named in the will get preference, so a robotics request is not a priority",
      "Confirm with the funder that VEX teams are eligible"
    ],
    "allowedUses": [
      "Equipment and capital items",
      "STEM program or operating costs"
    ],
    "applicationUrl": "https://shalomdelaware.org/what-we-do/scholarships-grants.html",
    "sourceUrl": "https://shalomdelaware.org/what-we-do/scholarships-grants.html",
    "lastVerifiedAt": "2026-12-05"
  },
  {
    "seedKey": "artisans-bank-community-funding",
    "title": "Artisans' Bank Request for Funding (Grants and Sponsorships)",
    "organization": "Artisans' Bank",
    "description": "Artisans' Bank, a Delaware bank, gives sponsorships, grants and charitable donations to nonprofit and service organizations in Delaware and nearby areas. Education development, including mentorship and workforce development programs, is one of its focus areas, and requests are reviewed on an ongoing basis. Apply through your school or robotics club with the Request for Funding form and describe the team as a youth STEM education and mentorship program.",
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
      "FTC",
      "VEX"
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
      "DE"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Nonprofit and service organizations in Delaware and its closest neighbors",
      "Request must fit a focus area, such as education development",
      "No funding for individuals",
      "Programs must not discriminate on legally protected characteristics"
    ],
    "confirmationNeeded": [
      "Confirm that a public charter school or its robotics club counts as a nonprofit or service organization",
      "Frame the request as education, mentorship or workforce development",
      "No award amounts are published",
      "Confirm with the funder that VEX teams are eligible"
    ],
    "allowedUses": [
      "Youth STEM education programming",
      "Team sponsorship",
      "Robot parts and program materials (confirm with the bank)"
    ],
    "applicationUrl": "https://www.artisansbank.com/community-resources/community-investment/corporate-giving",
    "sourceUrl": "https://www.artisansbank.com/community-resources/community-investment/corporate-giving",
    "lastVerifiedAt": "2026-12-05"
  },
  {
    "seedKey": "nasa-recf-robot-team-support",
    "title": "NASA Robot Team Support (2026-2027)",
    "organization": "NASA (administered through the REC Foundation)",
    "description": "NASA funds annual RECF season registrations, valued at $175, for high school RECF robotics teams in the United States. This is for the REC Foundation's Achieve Robotics Competition, whose robots use VEX V5 electronics; it is separate from the VEX V5 Robotics Competition run by the Global Robotics & Science Foundation. Teams apply through the link on the RECF grant page. No application deadline is posted.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": 175,
    "amountMax": 175,
    "amountDisplay": "RECF season registration (valued at $175)",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "VEX"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "PRIVATE_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN"
    ],
    "eligibleStates": [
      "NATIONAL"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "High school RECF robotics team in the United States",
      "Proof of equipment to compete (a legal robot)",
      "Registered as a high school team",
      "Must compete in one official RECF Achieve competition this season"
    ],
    "confirmationNeeded": [
      "Covers the REC Foundation's Achieve program, not VEX V5 Robotics Competition (GRSF) registration",
      "No deadline or open/closed status is posted; confirm applications are still accepted",
      "Ask before paying registration whether an already-paid team can still be covered"
    ],
    "allowedUses": [
      "RECF season team registration"
    ],
    "applicationUrl": "https://recf.org/grant/nasa-team-registration-grants/",
    "sourceUrl": "https://recf.org/grant/nasa-team-registration-grants/",
    "lastVerifiedAt": "2026-12-05"
  },
  {
    "seedKey": "mathworks-vex-robotics-software",
    "title": "MathWorks Software for VEX Robotics Teams",
    "organization": "MathWorks",
    "description": "MathWorks offers eligible VEX Robotics teams complimentary MATLAB and Simulink software, self-paced online training, access to MathWorks engineering mentors and technical support. A team requests it with the Student Competition Software Request Form. The request period for the 2026 form has closed and no new window is posted.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "In-kind software, training and mentor support",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "VEX"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "PRIVATE_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN"
    ],
    "eligibleStates": [
      "NATIONAL"
    ],
    "fundingCategories": [
      "SOFTWARE_CAD"
    ],
    "qualifications": [
      "Team competing in VEX Robotics (the page describes it as a middle and high school competition)",
      "Complete the Student Competition Software Request Form"
    ],
    "confirmationNeeded": [
      "Request period is closed; check whether a 2026-27 request form opens",
      "Confirm current eligibility terms with MathWorks, including for teams in either the VEX or RECF competition"
    ],
    "allowedUses": [
      "Programming and modeling software",
      "Online training",
      "Mentor and technical support"
    ],
    "applicationUrl": "https://www.mathworks.com/academia/student-competitions/vex-robotics.html",
    "sourceUrl": "https://www.mathworks.com/academia/student-competitions/vex-robotics.html",
    "lastVerifiedAt": "2026-12-05"
  },
  {
    "seedKey": "solidworks-student-team-sponsorship",
    "title": "SOLIDWORKS Student Team Sponsorship",
    "organization": "Dassault Systèmes SOLIDWORKS",
    "description": "SOLIDWORKS provides its software at no cost to student competition teams. It is open to student teams generally, and is separate from the SOLIDWORKS offer specific to FIRST teams. Apply online from the sponsorship page; a teacher or mentor applies for students under 18.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "In-kind CAD software",
    "openDate": null,
    "dueDate": null,
    "frequency": "ROLLING",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "VEX"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "PRIVATE_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN"
    ],
    "eligibleStates": [
      "NATIONAL"
    ],
    "fundingCategories": [
      "SOFTWARE_CAD"
    ],
    "qualifications": [
      "Student competition team",
      "Applicant must be 18 or older; a teacher or mentor can apply for younger students"
    ],
    "confirmationNeeded": [
      "Confirm with the funder that VEX teams are eligible",
      "Confirm that high school teams qualify and how often the sponsorship must be renewed"
    ],
    "allowedUses": [
      "CAD and engineering design software"
    ],
    "applicationUrl": "https://discover.solidworks.com/student-teams-free-sponsorship",
    "sourceUrl": "https://discover.solidworks.com/student-teams-free-sponsorship",
    "lastVerifiedAt": "2026-12-05"
  },
  {
    "seedKey": "mathworks-first-tech-challenge-software",
    "title": "MathWorks Complimentary Software for FIRST Teams",
    "organization": "MathWorks",
    "description": "MathWorks offers FIRST Robotics Competition and FIRST Tech Challenge teams free MATLAB and Simulink software, self-paced online training and technical support. A team leader or faculty advisor submits the Student Competition Software Request Form.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "Free software",
    "openDate": null,
    "dueDate": null,
    "frequency": "ROLLING",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FTC"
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
      "SOFTWARE_CAD"
    ],
    "qualifications": [
      "Team competes in FIRST Tech Challenge or FIRST Robotics Competition",
      "Request is made by the team leader or faculty advisor"
    ],
    "confirmationNeeded": [
      "Confirm the request form is accepting submissions (it showed as unavailable when fetched on 2026-12-05)",
      "MathWorks approval is needed before use"
    ],
    "allowedUses": [
      "MATLAB and Simulink licenses",
      "Online training and technical support"
    ],
    "applicationUrl": "https://www.mathworks.com/academia/student-competitions/software-request-registration.html",
    "sourceUrl": "https://www.mathworks.com/first-robotics",
    "lastVerifiedAt": "2026-12-05"
  },
  {
    "seedKey": "siemens-solid-edge-teacher-edition",
    "title": "Designcenter Solid Edge Teacher Edition (free school license)",
    "organization": "Siemens",
    "description": "Siemens offers teachers a free campus-wide license of its Solid Edge 3D CAD software for academic use, and names school clubs as a place to use it. A robotics team can use it to design robot parts. A teacher requests the download from the official page.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "Free CAD software",
    "openDate": null,
    "dueDate": null,
    "frequency": "ROLLING",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FTC",
      "VEX"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "PRIVATE_SCHOOL",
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
      "SOFTWARE_CAD"
    ],
    "qualifications": [
      "Requested by a teacher",
      "Academic use only"
    ],
    "confirmationNeeded": [
      "Confirm a robotics club counts as academic use",
      "Files cannot be opened in commercial versions of the software, and 2D drawings are watermarked",
      "Confirm with the funder that VEX teams are eligible"
    ],
    "allowedUses": [
      "3D CAD software for robot design",
      "CAD instruction for team members"
    ],
    "applicationUrl": "https://resources.sw.siemens.com/en-US/download-solid-edge-teacher-edition/",
    "sourceUrl": "https://resources.sw.siemens.com/en-US/download-solid-edge-teacher-edition/",
    "lastVerifiedAt": "2026-12-05"
  },
  {
    "seedKey": "toshiba-america-foundation-grades-6-12",
    "title": "Toshiba America Foundation Grants for Grades 6-12",
    "organization": "Toshiba America Foundation",
    "description": "Toshiba America Foundation funds innovative STEM classroom projects for grades 6-12, with grants up to $5,000 for projects that can be done on a budget of $5,000 or less, and larger grants for bigger projects. A robotics team should apply through a grades 6-12 teacher, such as its advisor, and describe the robotics club as a STEM classroom project. The official page lists recurring deadlines without years, and its December 1 deadline has passed, so no dates are listed for the current cycle.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": 5000,
    "amountDisplay": "Up to $5,000 (larger grants also offered)",
    "openDate": null,
    "dueDate": null,
    "frequency": "QUARTERLY",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FTC",
      "VEX"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN"
    ],
    "eligibleStates": [
      "NATIONAL"
    ],
    "fundingCategories": [
      "DIRECT_CASH"
    ],
    "qualifications": [
      "Grants go to schools, not individuals; a school may not hold more than one Toshiba America Foundation grant at a time",
      "Teachers in grades 6-12 are encouraged to apply online",
      "Computer hardware (laptops, desktops and tablets) is not funded",
      "Audio-visual equipment is not funded",
      "Organizations that discriminate on the basis of sex, race, age, disability or religion are not eligible"
    ],
    "confirmationNeeded": [
      "The application is made by a grades 6-12 teacher; confirm that an after-school robotics club qualifies as a classroom project",
      "Confirm with the funder that VEX teams are eligible",
      "Confirm that public charter schools are eligible; the page says funding is usually directed to K-12 schools",
      "Confirm that robot kits and parts are fundable; the page does not name them",
      "Confirm the current deadline; the page gives recurring dates without years"
    ],
    "allowedUses": [
      "Innovative STEM classroom project with a budget of $5,000 or less (robot kits and parts are not named on the page)"
    ],
    "applicationUrl": "https://www.toshiba.com/taf/612-2/",
    "sourceUrl": "https://www.toshiba.com/taf/612-2/",
    "lastVerifiedAt": "2026-12-05"
  },
  {
    "seedKey": "gobilda-first-team-discount",
    "title": "goBILDA FIRST Team Discount (25% discount)",
    "organization": "goBILDA",
    "description": "goBILDA gives all FIRST teams a 25% discount on nearly every product on its site, and the discount stays active for the life of the team. It is a discount on purchases, not cash, and it cannot be applied to orders already placed. Apply by creating a team account, filling out the form on goBILDA's FIRST Team Discount page, and waiting for goBILDA's sales team to confirm activation by email.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "25% team discount on nearly all products (discount, not cash)",
    "openDate": null,
    "dueDate": null,
    "frequency": "ROLLING",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FTC"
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
      "Open to all FIRST teams: \"We offer all FIRST Teams a 25% discount to help them on their journey.\"",
      "Discount is tied to the team account and stays active for the life of the team",
      "Discount cannot be applied retroactively to previously placed orders",
      "A few exclusions apply; the page does not list them"
    ],
    "confirmationNeeded": [
      "Create and activate the team account before ordering; the discount shows only after goBILDA's sales team confirms it by email",
      "The page says 'all FIRST Teams' and does not name VEX, so this record is for FTC only",
      "The page does not name school-based teams; confirm that the school's FTC team account qualifies"
    ],
    "allowedUses": [
      "Robot kits, parts and electronics from goBILDA's catalog (nearly all products, minus the listed exclusions)"
    ],
    "applicationUrl": "https://www.gobilda.com/ftc/",
    "sourceUrl": "https://www.gobilda.com/ftc/",
    "lastVerifiedAt": "2026-12-05"
  },
  {
    "seedKey": "servocity-first-team-discount",
    "title": "ServoCity FIRST Team Discount (25% discount)",
    "organization": "ServoCity",
    "description": "ServoCity offers FIRST teams a 25% discount on all future orders, activated on the team's ServoCity account. It is a discount on purchases, not cash, and orders placed before activation are not refunded. Apply by filling out the FTC Team Discount Application form on ServoCity's FIRST team discount page; the sales team emails once the discount is active.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "25% team discount on future orders (discount, not cash)",
    "openDate": null,
    "dueDate": null,
    "frequency": "ROLLING",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FTC"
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
      "Eligibility: \"we offer great discounts to FIRST teams, and all FIRST teams are eligible.\"",
      "Discount applies to orders placed after activation; orders placed before activation are not refunded",
      "Activation is normally the same day to one business day after the form is approved"
    ],
    "confirmationNeeded": [
      "The discount is activated on the team's ServoCity account only after the form is approved and the sales team emails",
      "The page does not name school-based teams, list exclusions, or name VEX; this record is for FTC only",
      "Confirm with ServoCity that a school-based team account qualifies"
    ],
    "allowedUses": [
      "Any future ServoCity order for the team's robot parts and supplies (page lists no product exclusions)"
    ],
    "applicationUrl": "https://www.servocity.com/first_team_discounts",
    "sourceUrl": "https://www.servocity.com/first_team_discounts",
    "lastVerifiedAt": "2026-12-05"
  },
  {
    "seedKey": "servocity-educational-discount",
    "title": "ServoCity Educational Discount for K-12 Schools (discount, percentage not stated)",
    "organization": "ServoCity",
    "description": "ServoCity offers educational discounts to public or private colleges, vocational schools, K-12 institutions, homeschools and competitions. It is a discount on ServoCity purchases, not cash; the page does not state the percentage, and the discount does not apply to taxes or shipping. Apply by completing ServoCity's educational discount form and submitting the required identification; the discounts team then emails the activation details.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "Educational discount, percentage not stated (discount, not cash)",
    "openDate": null,
    "dueDate": null,
    "frequency": "ROLLING",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FTC",
      "VEX"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "PRIVATE_SCHOOL",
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
      "Eligibility: \"ServoCity offers Educational Discounts to public or private colleges, universities, vocational schools, K-12 institutions, homeschools, and competitions.\"",
      "The discount does not apply to taxes and shipping",
      "Tax exemption requires a copy of the tax exempt certificate",
      "Orders placed before activation are not refunded"
    ],
    "confirmationNeeded": [
      "Confirm with ServoCity that VEX teams are eligible (the page does not name FTC, FRC or VEX; VEX is included because the program is an open education discount)",
      "Confirm that the school counts as a K-12 institution under this program",
      "Find out the percentage and the identification required before ordering",
      "Confirm whether this discount can be combined with ServoCity's FIRST team discount (not stated)"
    ],
    "allowedUses": [
      "ServoCity parts and supplies for school robotics programs (taxes and shipping not covered)"
    ],
    "applicationUrl": "https://www.servocity.com/educational-discounts",
    "sourceUrl": "https://www.servocity.com/educational-discounts",
    "lastVerifiedAt": "2026-12-05"
  },
  {
    "seedKey": "rev-robotics-ftc-team-discount",
    "title": "REV Robotics FTC Team Discount (15% discount)",
    "organization": "REV Robotics",
    "description": "REV Robotics gives every registered FIRST Tech Challenge team an exclusive 15% discount on select items in its FTC discount category. It is a discount on purchases, not cash. Teams find their discount code in the FIRST Dashboard, or request it through REV's team registration form if it is missing, and must enter the code before placing the order because codes cannot be applied retroactively.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "15% team discount on select items (discount, not cash)",
    "openDate": null,
    "dueDate": null,
    "frequency": "ROLLING",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FTC"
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
      "Eligibility: \"REV Robotics is excited to support FIRST Tech Challenge teams this season with an exclusive 15% discount on select items for every registered team!\"",
      "Only the products listed in the discount category are eligible",
      "Codes must be entered before the order is placed and cannot be applied retroactively",
      "Discount codes expire May 31, 2027"
    ],
    "confirmationNeeded": [
      "Confirm the team's discount code in the FIRST Dashboard, or request it through REV's team registration form",
      "Check the discount category for the items you need; only those items qualify",
      "The page does not name school-based teams, FRC or VEX; this record is for FTC only"
    ],
    "allowedUses": [
      "Select REV items in the FTC discount category (robot electronics, motors and parts)"
    ],
    "applicationUrl": "https://www.revrobotics.com/ftc/discounts/",
    "sourceUrl": "https://www.revrobotics.com/ftc/discounts/",
    "lastVerifiedAt": "2026-12-05"
  },
  {
    "seedKey": "first-tech-challenge-storefront-discount",
    "title": "FIRST Tech Challenge Storefront Team Discount",
    "organization": "FIRST Tech Challenge (FIRST)",
    "description": "FIRST's FTC storefront gives all FIRST Tech Challenge teams a discount on control equipment, electronics and starter kits. It is a discount on purchases, not cash, and the page does not state the percentage. Teams can buy only one of each item per category each season, and the discounted-parts purchase steps are in the Kit of Parts PDF linked from FIRST's discounts page.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "Discount on control equipment, electronics and starter kits (percentage not stated)",
    "openDate": null,
    "dueDate": null,
    "frequency": "ANNUAL",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FTC"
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
      "Eligibility: \"All FIRST Tech Challenge Teams are eligible for discounts on control equipment, electronics, and starter kits.\"",
      "Limit: \"Teams are limited to one purchase per item per category each season.\"",
      "Good for the current FIRST Tech Challenge competition season; no promo code"
    ],
    "confirmationNeeded": [
      "Read the Kit of Parts PDF for the discounted-parts purchase steps (linked from FIRST's page; not opened)",
      "Confirm how storefront purchases are paid and credited (the page does not say whether they go on the FIRST invoice)"
    ],
    "allowedUses": [
      "FTC control equipment, electronics and starter kits (one purchase per item per category per season)"
    ],
    "applicationUrl": "https://ftc-docs.firstinspires.org/sponsors/discounts/discounts.html",
    "sourceUrl": "https://ftc-docs.firstinspires.org/sponsors/discounts/discounts.html",
    "lastVerifiedAt": "2026-12-05"
  },
  {
    "seedKey": "sparkfun-xrp-first-educator-discount",
    "title": "SparkFun XRP FIRST Educator and Team Discount (discount)",
    "organization": "SparkFun Electronics",
    "description": "SparkFun offers FIRST mentors, coaches, participants and teams an educator discount on its XRP (Experiential Robotics Platform) kit. Its educator page shows the XRP kit at $88.49 under the heading for the educator and FIRST team discount, against a $119.95 list price. It is a discount on a hardware purchase, not cash; apply through the education account form on SparkFun's educator page before buying.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "FIRST team price $88.49 vs $119.95 list (discount, not cash)",
    "openDate": null,
    "dueDate": null,
    "frequency": "ROLLING",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FTC"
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
      "Eligibility: \"As a FIRST mentor, coach, participant or team, you are entitled to receive an educator discount on XRP, please apply before purchasing.\"",
      "Apply before purchasing; the discount is tied to an education account"
    ],
    "confirmationNeeded": [
      "Apply before buying: the page says 'please apply before purchasing'",
      "Confirm the discount percentage and whether the $88.49 price is the FIRST team rate (the page does not state a percentage)",
      "Confirm that a school-based team and the club adviser's account qualify (the page does not mention schools)",
      "The page says FIRST only and does not name VEX; this record is for FTC only"
    ],
    "allowedUses": [
      "XRP Experiential Robotics Platform kit (hardware) for FTC programs and workshops"
    ],
    "applicationUrl": "https://www.sparkfun.com/educator_discount",
    "sourceUrl": "https://www.sparkfun.com/xrp-for-first",
    "lastVerifiedAt": "2026-12-05"
  },
  {
    "seedKey": "sendcutsend-stem-sponsorship",
    "title": "SendCutSend STEM Sponsorship (discount)",
    "organization": "SendCutSend",
    "description": "SendCutSend supports STEM projects, including robotics, with discounted laser cutting and metal fabrication plus technical help. This is a discount on services, not cash. Apply on its sponsorship page during an open window, with a timeline, budget and expected outcomes.",
    "sourceChannel": "EXTERNAL_SPONSOR",
    "amountMin": null,
    "amountMax": null,
    "amountDisplay": "Service discount, typically $250 – $1,500",
    "openDate": "2027-01-01",
    "dueDate": "2027-03-10",
    "frequency": "QUARTERLY",
    "doNotPayRegistrationFirst": false,
    "requiresNonprofit": false,
    "eligiblePrograms": [
      "FTC",
      "VEX"
    ],
    "eligibleOrgTypes": [
      "PUBLIC_CHARTER_SCHOOL",
      "PRIVATE_SCHOOL",
      "NONPROFIT_501C3"
    ],
    "eligibleTeamStages": [
      "ROOKIE",
      "SECOND_YEAR",
      "VETERAN"
    ],
    "eligibleStates": [
      "NATIONAL"
    ],
    "fundingCategories": [
      "IN_KIND_HARDWARE"
    ],
    "qualifications": [
      "Based in the United States or Canada",
      "Project focuses on engineering and manufacturing",
      "Primary focus is supporting educational institutions"
    ],
    "confirmationNeeded": [
      "The page lists the windows without a year; 2027 is assumed",
      "Confirm that high school FTC and VEX teams are accepted",
      "About 10-15% of applications are sponsored each year"
    ],
    "allowedUses": [
      "Laser-cut and fabricated robot parts"
    ],
    "applicationUrl": "https://sendcutsend.com/stem-sponsorships/",
    "sourceUrl": "https://sendcutsend.com/stem-sponsorships/",
    "lastVerifiedAt": "2026-12-05"
  }
];
