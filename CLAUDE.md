# TriAce Tennis

- Every match is team against team, three players a side: two doubles and one
  singles. Never show a team as only its captain. Show the team id with all
  three players (`TeamLabel`, `TeamPlayers` in web/components/ui.jsx).
- White (day) is the default theme, dark navy with lime is the night theme. The
  Day theme / Night theme button must keep a visitor's choice (web/lib/theme.js).
- core/ holds rules, server/ the API and databases, web/ the pages. See README.md.
- Run `npm test` before pushing. `npm run triace2` uses live data, so never test with it.
- react-season (old design, kept as the backup) and react-redesign (new design)
  stay separate. Never merge one into the other. Work on react-redesign only.
