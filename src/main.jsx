import theme from "./theme.css";
import heading from "@fontsource/barlow-condensed/files/barlow-condensed-latin-700-normal.woff2";
import body from "@fontsource/inter/files/inter-latin-400-normal.woff2";
import bold from "@fontsource/inter/files/inter-latin-700-normal.woff2";
const fonts = [
  ["Barlow Condensed", 700, heading],
  ["Inter", 400, body],
  ["Inter", 700, bold],
]
  .map(
    ([name, weight, file]) =>
      `@font-face{font-family:"${name}";font-weight:${weight};font-display:swap;src:url(${file}) format("woff2")}`,
  )
  .join("");
import Pagehistory from "./history.jsx";
import Pageindex from "./index.jsx";
import Pageplayoffsupersix from "./playoff-super-six.jsx";
import Pagerules from "./rules.jsx";
import Pagescheduleb from "./schedule-b.jsx";
import Pageschedule from "./schedule.jsx";
import Pagescorecard from "./scorecard.jsx";
import Pagescoring from "./scoring.jsx";
import Pagestandings from "./standings.jsx";
import Pageteams from "./teams.jsx";
const pages = {
  "history.html": Pagehistory,
  "index.html": Pageindex,
  "playoff-super-six.html": Pageplayoffsupersix,
  "rules.html": Pagerules,
  "schedule-b.html": Pagescheduleb,
  "schedule.html": Pageschedule,
  "scorecard.html": Pagescorecard,
  "scoring.html": Pagescoring,
  "standings.html": Pagestandings,
  "teams.html": Pageteams,
};
import React from "react";
import { createRoot } from "react-dom/client";
import { season, backend } from "./store";
const current = location.pathname.slice(1) || "index.html";
const links = {
  index: "Home",
  rules: "Rules",
  schedule: "Schedule A",
  "schedule-b": "Schedule B",
  "playoff-super-six": "Super Six",
  standings: "Standings",
  scoring: "Score Entry",
  history: "History",
  teams: "Teams",
};
function Header() {
  const [open, setOpen] = React.useState(false);
  return (
    <header className="header">
      <div className="header-bar">
        <div className="brand">
          <img src="/triace-logo.png" alt="TriAce Tennis" height="120" />
          <div>
            <strong>TRIACE 2026</strong>
            <div className="tagline">
              18 Teams · 2 Groups · {backend} season {season}
            </div>
          </div>
        </div>
        <button
          aria-label="Menu"
          aria-expanded={open}
          id="menuBtn"
          className="menu-btn"
          onClick={() => setOpen(!open)}
        >
          ☰
        </button>
      </div>
      <nav id="siteNav" className={open ? "nav open" : "nav"}>
        {Object.entries(links).map(([id, label]) => (
          <a
            key={id}
            href={id + ".html"}
            aria-current={current === id + ".html" ? "page" : undefined}
          >
            {label}
          </a>
        ))}
      </nav>
    </header>
  );
}
const Page = pages[current] || Pageindex;
createRoot(document.getElementById("root")).render(
  <>
    <Header />
    <Page />
    <style>{fonts + theme}</style>
  </>,
);

if (backend === "Firebase") {
  Promise.all([
    import("firebase/app"),
    import("firebase/analytics"),
    import("../firebase.config.json"),
  ])
    .then(
      async ([{ initializeApp }, { getAnalytics, isSupported }, config]) => {
        const { path, ...options } = config.default;
        const app = initializeApp(options);
        if (await isSupported()) getAnalytics(app);
      },
    )
    .catch(() => console.warn("Firebase Analytics unavailable"));
}
