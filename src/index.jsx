import React from "react";
import { season, ref } from "./store";
import { seasonSchedule } from "./seasonSchedule";

function Court() {
  return (
    <svg className="court" viewBox="0 0 520 360" aria-hidden="true">
      <defs>
        <linearGradient id="court" x2="0.8" y2="1">
          <stop stopColor="#208c9a" />
          <stop offset="1" stopColor="#114766" />
        </linearGradient>
        <radialGradient id="ball" cx=".32" cy=".22" r=".77">
          <stop stopColor="#faffaf" />
          <stop offset=".65" stopColor="#dbf044" />
          <stop offset="1" stopColor="#99af1c" />
        </radialGradient>
        <pattern id="dots" width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.3" fill="#9ddbeb" opacity=".4" />
        </pattern>
        <clipPath id="clip">
          <circle r="59" />
        </clipPath>
      </defs>
      <path fill="url(#dots)" d="M55 0H510V360H55z" />
      <g transform="translate(300 187) rotate(-25) skewX(16)">
        <rect
          x="-265"
          y="-150"
          width="530"
          height="300"
          fill="url(#court)"
          rx="6"
        />
        <path
          fill="none"
          stroke="#acf2f7"
          strokeWidth="3"
          d="M-227 -105H227V105H-227ZM-227 -80H227M-227 80H227M-122 -80V80M122 -80V80M-122 0H122"
        />
        <path stroke="#061928" strokeWidth="9" d="M0 -118V118" />
        <path stroke="#fff" strokeWidth="3" d="M-3 -118V118" />
      </g>
      <ellipse
        cx="318"
        cy="254"
        rx="67"
        ry="20"
        opacity=".34"
        transform="rotate(-12 318 254)"
      />
      <g transform="translate(303 151) rotate(26)">
        <circle r="59" fill="url(#ball)" />
        <path
          d="M-22 -62C-63 -28 -62 21 -17 63M22 -62C63 -28 62 21 17 63"
          clipPath="url(#clip)"
          fill="none"
          stroke="#fcffe0"
          strokeWidth="5"
        />
      </g>
    </svg>
  );
}
const paths = {
  standings: "M4 20V12H8V20ZM10 20V4H14V20ZM16 20V8H20V20Z",
  teams:
    "M15 20V18Q15 14 9 14T3 18V20M9 4A4 4 0 1 0 9 12A4 4 0 1 0 9 4M17 5Q22 8 17 11M18 15Q22 16 21 20",
  history: "M3 10A9 9 0 1 1 4 17M3 4V10H9M12 7V12L16 14",
  rules: "M5 4Q5 2 8 2H19V22H8Q5 22 5 19ZM5 19Q5 16 8 16H19M9 7H15M9 11H14",
};
function Draw({ group }) {
  const [results, setResults] = React.useState(null);
  const isA = group === "A";
  const url = isA ? "schedule.html" : "schedule-b.html";
  React.useEffect(
    () =>
      ref(isA ? "Schedule" : "ScheduleB").on("value", (s) =>
        setResults(s.val() || {}),
      ),
    [isA],
  );
  const weeks = Object.values(seasonSchedule(group))
    .flatMap((m) => m.weeks)
    .filter((w) => !w.buffer);
  const remaining = weeks.map((w) => ({
    ...w,
    matches: w.matches.filter(
      ({ home, away }) =>
        !results?.[
          (w.date + "_" + home + "_vs_" + away).replace(/[^\w]/g, "_")
        ],
    ),
  }));
  const next = remaining.find((w) => w.matches.length);
  const completed = 36 - remaining.reduce((n, w) => n + w.matches.length, 0);
  return (
    <a className={"draw draw-" + group} href={url}>
      <div className="draw-head">
        <b>{group}</b>
        <h3>Group {group}</h3>
        <span>View schedule ↗</span>
      </div>
      {season === "triace2" && results && (
        <>
          <div className="draw-progress">
            <span>{next ? next.date.split(" · ")[0] : "Complete"}</span>
            <span>{completed} / 36 played</span>
          </div>
          <progress max="36" value={completed} />
          {next && (
            <div className="pairings">
              {next.matches.map((m) => (
                <span key={m.home}>
                  {m.home} <i>vs</i> {m.away}
                </span>
              ))}
            </div>
          )}
        </>
      )}
    </a>
  );
}
export default function Home() {
  const second = season === "triace2";
  React.useEffect(() => {
    document.title = "TriAce · Tournament home";
  }, []);
  return (
    <main className="container dashboard">
      <section className="court-hero">
        <Court />
        <div className="welcome">
          <small>Prosper Open · {second ? "Season 02" : "2026"}</small>
          <h1>
            Tri<span>Ace</span> Tennis
          </h1>
          <p>
            {second ? "Nov 30, 2026 – Feb 28, 2027" : "Round robin"} · 18 teams
            · 2 groups
          </p>
          <div className="actions">
            <a href="scoring.html">
              Enter score <span>↗</span>
            </a>
            <a href="standings.html">Standings</a>
          </div>
        </div>
      </section>
      <div className="heading-row">
        <h2>Group schedules</h2>
        {second && <span>9 rounds · 72 matches</span>}
      </div>
      <section className="draws">
        <Draw group="A" />
        <Draw group="B" />
      </section>
      <div className="heading-row">
        <h2>Tournament</h2>
      </div>
      <section className="shortcuts">
        {Object.entries(paths).map(([name, d]) => (
          <a key={name} href={name + ".html"}>
            <svg viewBox="0 0 24 24">
              <path d={d} />
            </svg>
            {name}
            <span>→</span>
          </a>
        ))}
      </section>
    </main>
  );
}
