# Redesign spec: "deadline planner"

Users: a coach or student on a FIRST team, often on a phone, asking "what can we still apply for, and what closes first?"

## UX
1. Header: wordmark, "Shortlist (n)" button (opens drawer), "Add a grant".
2. Short title, then the team profile as ONE fill-in sentence: "We're an [program] [stage] team at a [organization] in [state]." Each blank is an inline dropdown. Below: search, funding type, sort, "pay-first only", "show closed", "Clear all". Result count is live. A link opens the payment rule.
3. Results grouped by deadline: "This week" (0-7 days), "Next 30 days" (8-30), "Later", "No deadline posted" (rolling, unannounced, opens later without a due date), "Closed". Sticky group headings. 8 per group then "Show more". When sort is not "due": one flat list, 20 then "Show more".
4. A row answers, in order: when, what, who, how much; plus the pay-first warning and a save toggle. Clicking the row opens details.
5. Details: right-hand panel on desktop, full-screen on phones. "Apply on sponsor's site" always visible.
6. Shortlist: side drawer, sorted by deadline.
7. Submit: same fields, in clearly titled sections that are easy to scan.

## Visual
Clean, calm, high-contrast, editorial. NOT a SaaS dashboard: no gradients, glassmorphism, drop-shadow cards, emoji, icon tiles or pill soup. NOT the old datasheet: no grid paper, rulers, mono telemetry or crosshairs.
White surface, near-black text, ONE accent (ultramarine), red only for urgency and pay-first, amber for soon. Fonts: Figtree for text, Bricolage Grotesque for headings and the wordmark. Body 16px or more, generous spacing, thin rules to separate, radius 6px.
Use the CSS variables and shared classes (.btn, .control, .menu, .check, .link-btn, .container, .num) in src/app/globals.css.

## Required (do not regress)
- WCAG AA, visible focus, keyboard operable, 44px minimum targets, no horizontal scroll at 375px, reduced motion respected.
- Pay-first grants say "Don't pay FIRST registration yet". confirmationNeeded items are labelled "Verify before applying".
- Plain, short copy. Not affiliated with FIRST (the footer already says so).
- Stack: shadcn/ui primitives (src/components/shadcn), plain CSS in your own stylesheet, Motion (motion/react). No new packages.
- Dialogs and panels use src/components/shared/Overlay.tsx.

## Rules for builders
- Edit ONLY your own files. Everything else is read-only.
- Keep the exported component names and prop types in your stub.
- Prefix your class names (hd-, rs-, dt-, sl-, sf-).
- Old components (src/components/{list,rail,theme,interactive,ui} and src/styles/grants.css) show current behaviour. Read them for logic; never import them (they will be deleted).
- Check with `npx tsc --noEmit` and `npx eslint <your files>`. Do NOT run build, dev servers, npm install or database commands.
