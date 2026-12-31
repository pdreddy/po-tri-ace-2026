import design from "./design.css";
import theme from "./theme.css";
import polish from "./polish.css";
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
import Pageplayoffs from "./playoffs.jsx";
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
  "playoffs.html": Pageplayoffs,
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
import {Login,startAuth} from "./webAuth"
import { season, backend,hosted,role } from "./store";
const file = location.pathname.slice(1) || "index";
const current = file.endsWith(".html") ? file : file + ".html";
const links = {
  index: "Home",
  rules: "Rules",
  schedule: "Schedule A",
  "schedule-b": "Schedule B",
  standings: "Standings",
  ...(season === "triace2" && { playoffs: "Playoffs" }),
  scoring: "Score Entry",
  history: "History",
  teams: "Teams",
};
function Header() {
  const [open, setOpen] = React.useState(false);
  return (
    <header className="header">
      <div className="header-bar">
        <a href="index.html" className="brand">
          <img src="/triace-logo.png" alt="TriAce Tennis" height="120" />
          <div>
            <strong>TRIACE 2026</strong>
            <div className="tagline">
              {season === "triace2" ? "Season 02" : "Prosper Open"}
              {backend === "Local" && " · Local"}
            </div>
          </div>
        </a>
        <button
          aria-label="Menu"
          aria-controls="siteNav"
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
// Password boxes outside a form unlock on Enter too.
document.addEventListener("keydown", ({ key, target }) => {
  if (key === "Enter" && target.type === "password" && !target.form)
    target.parentElement.querySelector("button")?.click();
});
const Page = pages[current] || Pageindex;
function render(){createRoot(document.getElementById("root")).render(
  <>
    <Header />
    {hosted&&<Login role={role}/>}
    {(!hosted||role||!["scoring.html","scorecard.html"].includes(current))&&<Page />}
    <style>{fonts + theme + design + polish}</style>
  </>,
);

}
if(hosted)startAuth().then(render).catch(()=>{document.getElementById("root").textContent="Could not connect to sign-in. Refresh or contact the organizer."});else render()
if (!hosted && backend === "Firebase") {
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

if(document.body.dataset.installable && "serviceWorker" in navigator)navigator.serviceWorker.register("/sw.js").catch(()=>console.warn("Install support unavailable"))
