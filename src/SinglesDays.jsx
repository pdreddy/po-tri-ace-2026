import React from "react";
import { singlesDays } from "./singles.js";

const plural = (n, one, many) => n + " " + (n === 1 ? one : many);
const label = {
  done: () => "✅ Everyone is done",
  open: (t) => plural(t.missing, "singles day", "singles days") + " to go",
  tight: () => "⚠️ No spare matches",
  short: () => "⛔ Cannot reach the minimum",
};

function Team({ team }) {
  return (
    <article className={"singles-team " + team.status} data-team={team.id}>
      <header>
        <h3>{team.id}</h3>
        <span className="singles-status">{label[team.status](team)}</span>
        <small>{plural(team.left, "match", "matches")} left</small>
      </header>
      <ul>
        {Object.entries(team.days).map(([name, days]) => (
          <li key={name}>
            <span>{name}</span>
            <span className="singles-dots" aria-hidden="true">
              {Array.from({ length: team.needed }, (_, i) => (
                <i key={i} className={i < days ? "on" : undefined} />
              ))}
            </span>
            <b>
              {days > team.needed ? days + " days" : days + " of " + team.needed}
            </b>
          </li>
        ))}
      </ul>
    </article>
  );
}

export default function SinglesDays({ matches }) {
  const section = React.useRef(null);
  const loaded = !!matches;
  // The section moves down once the tables above have loaded.
  React.useEffect(() => {
    if (loaded && location.hash === "#singles-days")
      section.current.scrollIntoView();
  }, [loaded]);
  const teams = loaded ? singlesDays(matches) : [];
  return (
    <section id="singles-days" className="singles" ref={section}>
      <h2>👤 Singles days</h2>
      <p>
        Every player needs 2 singles days for the team to qualify for the
        playoffs. “No spare matches” means every match left must go to a player
        who still needs one. This counts saved scores only.
      </p>
      {!loaded && <p>Loading…</p>}
      {loaded && (
        <div className="groups-container">
          {["A", "B"].map((group) => (
            <div key={group}>
              <h3 className={"singles-group " + group}>Group {group}</h3>
              {teams
                .filter((t) => t.id[0] === group)
                .map((t) => (
                  <Team key={t.id} team={t} />
                ))}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
