# FIRST Grant Finder (GitHub Pages version)

**Website:** <https://qkzp.github.io/Grants-Finder/>

| Layer | Choice |
| --- | --- |
| Hosting | GitHub Pages |
| Framework | Vite + React + TypeScript |
| Styling | CSS Modules, with colors in `src/styles.css` |
| Components | Plain HTML; Radix Dialog for pop-up panels |
| Login | Firebase Authentication (email and password, or Google) |
| Database | Cloud Firestore (free Spark plan) |
| Validation | zod, plus `firestore.rules` |

Grants come from `../prisma/seed-data.ts` and are written to `public/grants.json` at build time.
Matching, status and form validation are shared with `../src/lib`.

## Import a spreadsheet

Your team → **Import** (mods only). Takes .xlsx, .csv, .tsv, or cells pasted from Google Sheets.
Columns are matched automatically and can be changed before importing. Importing the same file twice
does not duplicate anything, and existing values are never overwritten. It needs Firebase set up (below).

## Accounts, teams and groups

- People create an account with email and password (they confirm the email by link) or use Google.
- Anyone with an account can create a team and becomes its first **mod**.
- Others join with the team code or invite link; a mod approves them.
- A team can have any number of mods. Nobody can change their own role, so a team always keeps one.
- **Groups** organise people inside a team (for example Business or Build). They do not change access.
- Each team has its own sponsors, money records and imports, hidden from other teams.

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
The address is <https://qkzp.github.io/Grants-Finder/>. If the repository is renamed, change `base`
in `vite.config.ts` and the links in the README files.

## Switch on accounts, teams and submissions

1. Create a project at <https://console.firebase.google.com> and stay on the free Spark plan.
2. **Authentication → Sign-in method:** enable **Email/Password** and **Google**.
   Under **Settings → Password policy**, set the minimum length to 8 to match the app.
3. **Authentication → Settings → Authorized domains:** add `qkzp.github.io`.
4. **Firestore Database:** create a database in production mode.
5. **Firestore Database → Rules:** paste the contents of `firestore.rules` and publish.
6. **Project settings → Your apps → Web:** register an app and copy its config into
   `src/firebase-config.ts`.
7. Run `npm run deploy` again.
8. **Make yourself the site admin** (approves grants people submit): copy your **User UID** from
   Authentication → Users, then in Firestore create the collection `admins` with a document whose ID
   is that UID (any field, for example `since`). Site admins cannot see teams' data.

## Tests

```
npm test            # data conversion and validation
npm run test:rules  # security rules in the Firestore emulator; needs Java 21 or newer
```

## Not carried over from the Next.js app

These need a server, which this stack does not have, or were left out of the first version:

- Forwarding email into the tracker (paste the email into a contact note instead)
- Sponsor tiers, the audit log, and the saved shortlist
