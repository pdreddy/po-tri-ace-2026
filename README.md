# TriAce 2026 • local tournament

Based on pdreddy/po-tri-ace-2026 at b7cf8e1. Use Node.js 24 LTS.
Open this folder in IntelliJ or VS Code. In the terminal run

    npm ci
    npm start

After the first build, run node server.js to start without rebuilding.
Open http://127.0.0.1:5173 and stop with Ctrl+C. Set PORT=5174 before the command if needed.

## Season workflow

The first run creates data/2026.sqlite with empty results, schedule completion flags and team payments. No cloud service, account or .env file is needed. The default local command does not contact Firebase. To practice separately run

    SEASON=practice node server.js

Stop the server and run node server.js again to return to 2026. Each ID opens its own file. Back up the data folder with the server stopped. Keep it when upgrading. Changing IDs keeps the 2026 roster, dates, playoff configuration and rules. It does not generate a calendar for another year.

Use team codes such as A1# or the original local admin code ADMIN#2026. Score Entry saves group matches. Try this regular example in practice

    A1 vs A2
    S1: P1 vs P2 1-0(8-2) (won) A1
    S2: P2 vs P3 0-1(5-8) (won) A2
    D1: P1/P3 vs P1/P2 4-0,2-4,1-0 (won) A1

Check Standings and History. Saving a group score automatically marks the fixture complete. You can still mark a match complete manually before a score is available. The home page follows Monday through Sunday in US Central time and shows completed matches across all rounds. Previous playoff results remain in History. Use the Teams page for fees and balls.

## Development

React renders each page and the shared navigation. ScheduleView manages both groups. Several pages retain original DOM-based controllers for score parsing, tables and editing. Source changes require npm run build and a browser refresh. Restart after server changes.

The server checks access codes and every write. The local codes are easy to guess, so do not publish or tunnel the local server. To put the app online, use Netlify or Cloud Run below. The SQLite file is local to this computer and changes are not synced to other devices.

## Browser regression tests

Run `npx playwright install chromium` once, then `npm test`. Alternatively set
`CHROMIUM_PATH` to an installed Chromium executable. The tests use a temporary port
and a temporary SQLite season. They never access Firebase or the active season.

## TriAce 2

On macOS or Linux run `npm run triace2:local` to use data/triace2.sqlite.
The triace2 roster in src/triace2.json contains 18 teams and 54 players. Missing ratings are null. The Teams page shows the supplied group averages. B9 includes the 3.50 rating from the new schedule. A5 remains unrated. Firebase mode initializes /triace2/teams only when absent. Existing cloud rosters are preserved. The display uses the bundled roster. Firebase Analytics runs only in supported browsers in Firebase mode.

### Shared Firebase season

Use Node 24, run `npm ci` and then `npm run triace2`. Open the printed URL.
This command signs in anonymously to project koc2-20fb8 and reads only
`/triace2`. On an empty season it conditionally creates metadata and verifies
it before starting. It never imports SQLite records. Scores, playoffs, schedules
and fees use regular, playoff, Schedule, ScheduleB and TeamData under that path.
Rosters still come from src/triace2.json. Stop the server with Ctrl+C.
Anonymous Auth and rules permitting the required operations are necessary.
The server checks team codes, but anyone allowed by Firebase rules
can still write to the database directly. Keep the app on localhost and use trusted devices.
Do not open database-wide permissions. Check Firebase Console for path-specific
rules if access fails. The app will not silently switch to SQLite.

Edit the **path** field in firebase.config.json to select a different top-level
node. Use a single name like triace2 without slashes. Restart the server.
Keep databaseURL and apiKey unchanged when using the same Firebase project.
Only use a Firebase web API key here, never a service account key.
The path selects the data location. The tournament format and team file stay the same.

To initialize manually, in Firebase Console open Realtime Database → Data.
Under the root add triace2 with a nested metadata object containing season
set to the string triace2. Skip this step if the path already exists.

## TriAce 2 schedule

The nine weekly rounds use Sunday deadlines from December 6, 2026 through February 14, 2027. Two holiday weeks follow round four. February 15–28 is reserved for makeups. In each group the hosts for 5 vs 4, 3 vs 7 and 5 vs 8 are reversed to give every team four home and four away matches. See src/seasonSchedule.js. Earlier seasons retain the old fixtures.

### Season 2 score entry

Unlock Score Entry, choose an opponent, and select Start scorecard. Select
players from each team's roster. Replace [score] in the draft before submitting. Or paste the entire scorecard directly.

    A2 vs A9
    D1: Durga/Srinath vs Vikas/Vinod: 4-2,2-4,1-0(10-7)
    D2: Satish/Srinath vs Sivaji/Vinod: 4-1,4-2
    S1: Durga vs Vikas: 6-8

Every match is two doubles and one singles. D2 cannot repeat the D1 pair, and
S1 is the player who sat out D2. Single entry, Bulk Entry and the server all
check this. Results saved earlier in another format stay valid and editable.

Unique first names and full names are matched within each team, ignoring
case and extra spaces. Review the expanded names in Live Preview. Use the
lineup selectors to replace unknown names. Doubles partners must be distinct.
The server validates regular match rosters against src/triace2.json before
writing to SQLite or Firebase. This does not secure direct Firebase access.

For pasted team reports you can also use a heading, optional overall result,
and a singles court followed by two doubles courts. For example

    TriAce 2 Group B Round 1
    B2 vs B1
    B2 won 3-0
    S1: Vivek(B2) vs Volkan (B1): 8-4
    D1: Vivek/Dinesh (B2) vs Volkan/Bernard (B1): 4-1,4-2
    D2: Raja/Dinesh (B2) vs Rajib/Bernard(B1): 4-1,4-2

Scores are in the order of the pairing. The preview checks the group and
round if given, derives the court winners and compares the summary with
the results. B2 recognizes Vivek and Raja. Review the expanded names and
click Save Match to submit. Pasting alone does not submit a score.

### Bulk entry for TriAce 2

Open Score Entry → Bulk Entry · Admin. Use the session password printed in
the server terminal, or set TRAICE_ADMIN_PASSWORD (at least 8 characters)
before starting the server. Keep it private. The bulk endpoint checks this
password on the server. Existing single-entry access and Firebase rules are
unchanged.

Paste multiple plain-text scorecards in the format above. Start each with a
group heading or a pairing like B2 vs B1. Missing rounds come from the draw.
Use 4-3(7-3) for a set tiebreak and 1-0(10-5) or 0-1(8-10) for a deciding
match tiebreak. Review expanded names, rounds and winners. Edit the pasted
text to fix errors. Existing pairings in either order are skipped. Repeated
new pairings within one paste require review. Confirm the new results to
save them together. SQLite uses a transaction and Firebase uses a conditional
write with the regular results ETag. Single entry also rejects saved pairings.

To correct a result, unlock Bulk Entry and choose a pairing under Edit saved
score, or use the edit button on a skipped match. Update the prefilled
scorecard, review the calculated winner, and choose Save changes. The
original ID, submission time and submitter stay attached. A concurrent
change blocks the edit. Reload the saved score before retrying.

### Singles days

Standings shows how many match days each player has played singles, from saved
scores. The minimum is 30% of the scheduled match days, rounded down. The page
warns when a team has no spare matches left or can no longer reach it. It does
not remove a team from the standings.

### Playoffs

The Playoffs page fills the GOAT and Rising Aces brackets from the saved
round-robin results, using the same ranking as Standings. It is marked
Projected until every round-robin score is saved. A team that cannot reach the
singles minimum is skipped.

Captains of the two teams, or an admin, enter playoff scores on that page. They
choose two singles players for each team and the doubles pairs follow from the
rules. Doubles 3 is one tiebreak such as 10-7. The server works out the teams
and the winner from the bracket. Captains can start once every round-robin
score is saved. An admin can start earlier. The first saved result locks the
places. To correct a result, an admin deletes it and enters it again, latest
round first.

## Netlify

For passwordless login and mobile installation use [the Netlify setup guide](NETLIFY.md).
Set TRIACE_AUTH_MODE=email for both builds and functions. The code-based
instructions below remain available for existing deployments.

### Legacy access codes

netlify.toml holds the build settings. Pages are static and one function serves
/api with the live Firebase /triace2 season. Anyone with the link can view scores,
schedules, fees and balls. Writing needs a code.

1. In Netlify, link this repository and set the production branch to react-season.
   main holds the older site.
2. Run `npm run codes` and copy the whole output line. Keep a private copy.
3. Under Project configuration → Environment variables add TRIACE_ACCESS_CODES
   with that line as the value.
4. In Firebase Console → Project settings → Service accounts choose Generate new
   private key. Add the whole file content as FIREBASE_SERVICE_ACCOUNT. Never
   commit this file. Without it the function signs in anonymously, which only
   works while the database rules allow anonymous access.
5. Deploy again. Environment changes only apply to new deploys.

Send each captain only their own code. ADMIN is also the Bulk Entry password.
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

ADMIN is also the Bulk Entry password. The local codes such as A1# do not work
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
