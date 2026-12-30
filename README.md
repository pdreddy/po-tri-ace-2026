# TriAce Tennis

Schedule, scores, standings and playoffs for the TriAce 2 season. Use Node.js 24 LTS.

    npm ci
    npm start          practice copy, saved in data/triace2.sqlite
    npm run triace2    the live Firebase season

Open http://127.0.0.1:5173 and stop with Ctrl+C. Set PORT=5174 before the command
to use another port. The local passwords are A1# to B9# and ADMIN#2026.

## Where things are

    core/      tournament rules. No database, browser or network code.
    server/    the API, sign-in and databases
    web/       what visitors see
    tests/

Reuse a module by importing it. Nothing in core/ has side effects.

| core/ | Use it for |
| --- | --- |
| teams.js, roster.json | Teams, players, name matching |
| schedule.js | Rounds, fixtures, current week |
| lineups.js | Who may play which court |
| scorecard.js | Reading and checking a text scorecard |
| results.js | Building, editing and listing saved results |
| standings.js, singles.js | Group ranking, singles days |
| performance.js | Player records and the team-against-team grid |
| playoffs.js | Seeds, brackets, best-of-five results |
| share.js | WhatsApp messages for a result or a group table |
| season.js | summarize(season): all of the above from one read |

| server/ | |
| --- | --- |
| db/firebase.js | Connects and signs in to Firebase |
| db/firebaseStore.js, db/sqlite.js | The two databases, both with read, write and merge |
| routes/ | One file per API below |
| api.js | Finds the route, checks the request origin, sends the answer |
| auth.js | Passwords, sessions, who may change what |
| index.js, netlify.js | Start the API on Node or on Netlify |

| web/ | |
| --- | --- |
| api/ | One file per API: session, season, results, playoffs, fixtures, teams |
| components/, pages/, styles/ | Shared parts, one file per page, CSS |
| lib/ | Small helpers |

## API

Reads are public. Changes need a signed-in session and JSON, and answer with
the fresh season under "season", or null if it was saved but could not be read back.

| Request | Body | Who |
| --- | --- | --- |
| GET /api/season | | Everyone. Also /results, /playoffs, /fixtures and /teams alone |
| GET /api/session | | Who is signed in |
| POST /api/session | code | Sign in |
| DELETE /api/session | {} | Sign out |
| POST /api/results | text: one scorecard, or up to 72 from an admin | Own team, admin |
| PUT /api/results/:id | text, original: the record being corrected | Admin |
| DELETE /api/results/:id | original | Admin |
| POST /api/playoffs | slot, teams, singles, scores | Own team, admin |
| PUT /api/playoffs/:slot | singles, scores, original | Admin |
| DELETE /api/playoffs/:slot | {} | Admin |
| PUT /api/fixtures/A2-A9 | done | Own team, admin |
| PATCH /api/teams/A1 | balls, fees or both | Own team, admin |

In the pages, call web/api instead of fetch:

    import { useSeason } from "../api/season.js";
    import { saveResults } from "../api/results.js";

    const season = useSeason();          // stays fresh by itself
    await saveResults("A2 vs A9\nD1: ..."); // every page part updates

## Logos

public/triace-logo.png and public/pprc-logo.webp are the boards behind the
court on Home. Replace a file, keeping its name and shape, to change
a logo. The TriAce file is also the header badge.

## Phone app

public/manifest.webmanifest and public/sw.js make the site installable. The
network always comes first. Without a connection the pages open with the last
scores saved on the device and say so. Saving a score needs a connection. Raise
cacheName in sw.js if a stored file is renamed or removed.

## Tests

    npm test

Set CHROMIUM_PATH to use an installed Chromium. Otherwise run
npx playwright install chromium once.

## Netlify

netlify.toml holds the build settings. Pages are static and one function serves
/api with the live Firebase /triace2 season. Anyone with the link can view scores,
schedules, fees and balls. Writing needs a code.

1. In Netlify, link this repository and set the production branch to
   react-redesign for this design, or react-season for the old one. The two
   branches stay separate and are never merged, so react-season is the backup.
   main holds the older site.
2. Run `npm run codes` and copy the whole output line. Keep a private copy.
3. Under Project configuration → Environment variables add TRIACE_ACCESS_CODES
   with that line as the value.
4. In Firebase Console → Project settings → Service accounts choose Generate new
   private key. Add the whole file content as FIREBASE_SERVICE_ACCOUNT. Never
   commit this file. Without it the function signs in anonymously, which only
   works while the database rules allow anonymous access.
5. Deploy again. Environment changes only apply to new deploys.

Send each captain only their own code. ADMIN can enter and edit everything.
The local codes such as A1# do not work online. Changing the codes signs everyone
out. Drag and drop deploys do not work because the function has to be built.
If data does not load, open Logs → Functions → api for the reason.

See "Close direct database access" below before sharing the link widely.

## Cloud Run

This puts the shared Firebase season online at a public https address. It uses
the live /triace2 data. Anyone with the link can view scores, schedules, fees and
balls. Writing needs a code. The project needs billing enabled.

Sign in with a Google account that owns the project, then run

    gcloud auth login
    npm run deploy

Set PROJECT or REGION before the command to change the defaults, koc2-20fb8 and
us-central1. The script enables the required Google APIs, creates a triace-run
service account with Realtime Database access, lets the default compute account
build from source, generates private codes in Secret Manager and deploys. Run it
again to publish updates. Existing codes are kept.

View the codes and send each captain only their own:

    gcloud secrets versions access latest --secret triace-access-codes --project koc2-20fb8

ADMIN can enter and edit everything. The local codes such as A1# do not work
online. To change codes, add a new secret version and deploy again. That signs
everyone out. Teams can add their own results, mark their own fixtures and
update their own balls and fees. Edits and deletes need the admin code.

### Close direct database access

The codes only protect the website. The Firebase web key is public, so if the
database rules allow anonymous writes, anyone can bypass the site. Once the
hosted app works, open Firebase Console → Realtime Database → Rules and deny
.read and .write for triace2. The service account is not affected. A rule that
grants access at the root overrides a deny below it, so check the root as well,
and check which other apps use this database first. Afterwards npm run triace2
no longer works because it signs in anonymously. Use the hosted site instead.
