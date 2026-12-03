# FIRST Grant Finder (GitHub Pages version)

| Layer | Choice |
| --- | --- |
| Hosting | GitHub Pages |
| Framework | Vite + React + TypeScript |
| Styling | CSS Modules, with colors in `src/styles.css` |
| Components | Plain HTML; Radix Dialog for pop-up panels |
| Login | Firebase Authentication (Google sign-in) |
| Database | Cloud Firestore (free Spark plan) |
| Validation | zod, plus `firestore.rules` |

Grants come from `../prisma/seed-data.ts` and are written to `public/grants.json` at build time.
Matching, status and form validation are shared with `../src/lib`.

## Run it

```
npm install
npm run dev
```

## Publish

```
npm run deploy
```

Then in the repository: **Settings → Pages → Deploy from a branch → `gh-pages` → `/ (root)`**.
The address is `https://<user>.github.io/Grants-Finder/`. If the repository is renamed, change `base`
in `vite.config.ts`.

## Switch on sign-in, submissions and the sponsor tracker

1. Create a project at <https://console.firebase.google.com> and stay on the free Spark plan.
2. **Authentication → Sign-in method:** enable Google.
3. **Authentication → Settings → Authorized domains:** add `<user>.github.io`.
4. **Firestore Database:** create a database in production mode.
5. **Firestore Database → Rules:** paste the contents of `firestore.rules` and publish.
6. **Project settings → Your apps → Web:** register an app and copy its config into
   `src/firebase-config.ts`.
7. Run `npm run deploy` again.
8. **Make yourself the first admin:** sign in on the site and open the Sponsors tab once. Then in
   the console open Firestore → `users` → your document, and set `role` to `admin` and `status` to
   `approved`. You approve everyone else from the Members screen.

## Tests

```
npm test            # data conversion and validation
npm run test:rules  # security rules in the Firestore emulator; needs Java 21 or newer
```

## Not carried over from the Next.js app

These need a server, which this stack does not have, or were left out of the first version:

- Forwarding email into the tracker (paste the email into a contact note instead)
- Account emails and password sign-in (Google sign-in replaces them)
- Spreadsheet import (CSV export is included)
- Sponsor tiers, the audit log, and the saved shortlist
