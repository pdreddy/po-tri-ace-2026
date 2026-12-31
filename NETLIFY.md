# TriAce 2 on Netlify

Use one HTTPS site for desktop, iPhone and Android. Google sign-in is optional. Email links support players who use another email provider. A magic link may open in the phone's default browser, which can have a separate login session from the installed web app. Use Google inside the installed app when available. If a link opens on another device, confirm the same email address. A link is single use.

## 1. Secure Firebase before publishing

Use project `koc2-20fb8` and Realtime Database path `/triace2`. Back up existing rules and results first. The hosted app uses the Netlify function for all database access. Direct client reads and writes to this path should be denied. Merge the following into existing rules, preserving other seasons. A broader parent grant overrides a child denial, so remove any parent grants covering this path and review deeper rules too.

```json
{
  "rules": {
    "triace2": { ".read": false, ".write": false }
  }
}
```

Test anonymous and authenticated direct writes are denied in the Firebase Rules Playground. The service account still needs access. Closing client access also disables the old anonymous local Firebase connection. Use `npm run triace2:local` for isolated practice, or use the hosted site for shared results. Keep local mode on loopback only.

In Firebase Authentication → Sign-in method, enable Email/Password and Email link (passwordless sign-in). Optionally enable Google and set a support email. Add the exact production hostname under Authentication → Settings → Authorized domains. The return page is `/scoring.html`. Check [email link setup](https://firebase.google.com/docs/auth/web/email-link-auth) and [current email quotas](https://firebase.google.com/docs/auth/limits) before inviting all captains. Check the Google OAuth redirect URI for the Firebase auth domain if you use a custom OAuth client.

## 2. Connect the Git branch

In Netlify import `pdreddy/po-tri-ace-2026` from GitHub and select `react-season` as the production branch. Use the repository root. The checked-in netlify.toml runs `npm run build:netlify`, publishes `dist`, and bundles the API function. A drag-and-drop static upload omits the API.

Create a dedicated Firebase service account with Realtime Database access and permission to read Auth users for token revocation checks. Keep the credential file outside the repository. Set these environment variables in the Netlify UI, scoped to production. Give preview deployments separate test credentials or leave them unset. Never give untrusted preview code live credentials.

| Variable | Scope | Value |
| --- | --- | --- |
| TRIACE_AUTH_MODE | Builds and Functions | Set to email. Without this setting the existing code-based deployment remains in place. |
| FIREBASE_SERVICE_ACCOUNT | Functions, secret | Complete service account JSON for koc2-20fb8. Keep it on one line. |
| TRIACE_ROLES | Functions | JSON mapping lowercase verified emails to ADMIN or a team ID A1–A9 or B1–B9 |
| TRIACE_GOOGLE | Builds | Set to true after enabling Google to show its button |

Example role map using placeholder addresses

```json
{"organizer@example.com":"ADMIN","captain@example.com":"A1","player@example.com":"B2"}
```

Only include people allowed to submit results. Several emails can share a team. Everyone can view the schedule, standings and match history. Fees and ball counts are also public, as in the existing site. Captains can submit their team’s matches, playoff results and completion flags and update their team’s fees and balls. Admins can also upload batches, edit or delete results and manage all teams. The function checks verified Firebase tokens and the role map on every write. Legacy local passwords have no authority on Netlify. In email mode, TRIACE_ACCESS_CODES is unused. The public web Firebase configuration is separate from the private service account.

## 3. Verify and install

Redeploy after changing variables. Open the HTTPS site signed out and check the schedule. Test a registered captain and an admin using separate browser profiles. Confirm that a non-roster address cannot unlock scoring. The first connection can initialize missing metadata and roster data. A bulk save uses the live season, so review the preview carefully. The deploy never imports scores from a text file.

* iPhone users can open Safari, tap Share → Add to Home Screen and enable Open as Web App if offered.
* Android users can open Chrome and choose Install app or Add to Home screen.
* Scores need a network connection. The service worker never caches sign-in links, API data or submissions.

This is an installable web app. App Store and Google Play distribution require separate signed releases. For a future native wrapper, use native provider sign-in and verified app links. Test on physical devices before store review.

## Local checks

Run `npm ci`, install Playwright Chromium and run `npm test` and `npm run test:hosted`. Set CHROMIUM_PATH if using a system Chromium. Hosted tests mock identity and database calls. They do not verify real mail delivery, Google OAuth, production credentials or real devices.
