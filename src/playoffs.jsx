import React from "react";
import css from "./rules.css";
import { ref } from "./store";
import { isTriace2 } from "./roster";
import { names } from "./playerValidation.js";
import { Icon, Tiers, nth } from "./Bracket";
import { playoffSeeds } from "./seeds.js";

function Qualifiers({ group, seeds }) {
  const { teams, skipped } = seeds;
  return (
    <article className="qualifiers">
      <h3 className={"singles-group " + group}>Group {group}</h3>
      {!teams.length && <p>No results yet.</p>}
      <ol>
        {teams.map((id, i) => (
          <li key={id} className={i < 3 ? "goat" : "aces"}>
            <Icon>{i < 3 ? "🐐" : "🚀"}</Icon>
            <span>{nth[i + 1]}</span>
            <b>{id}</b>
            <small>{names(id).join(", ")}</small>
          </li>
        ))}
      </ol>
      {skipped.map((id) => (
        <p key={id} className="skipped">
          ⛔ {id} cannot reach the singles minimum, so the next team moves up.
        </p>
      ))}
    </article>
  );
}

export default function Pageplayoffs() {
  const [records, setRecords] = React.useState(null);
  React.useEffect(() => {
    document.title = "TriAce 2026 – Playoffs";
    return isTriace2
      ? ref("regular").on("value", (s) => setRecords(s.val() || {}))
      : undefined;
  }, []);
  const seeds = records && playoffSeeds(records);
  const final = seeds?.A.complete && seeds.B.complete;
  return (
    <main className="container rules playoffs">
      <style>{css}</style>
      <div className="page-title">
        <small>GOAT and Rising Aces</small>
        <h1>Playoffs</h1>
      </div>
      <p className="lead" id="seedStatus">
        {!isTriace2
          ? "Playoff brackets are for TriAce 2."
          : !seeds
            ? "Loading…"
            : final
              ? "✅ Final seeds. All round-robin results are in."
              : "📊 Projected from the current standings. Places can change until all round-robin results are in."}
      </p>
      <Tiers seeds={seeds} />
      {seeds && (
        <section className="rule-section">
          <h2>Who is in</h2>
          <div className="qualifier-groups">
            <Qualifiers group="A" seeds={seeds.A} />
            <Qualifiers group="B" seeds={seeds.B} />
          </div>
        </section>
      )}
      <p className="note">
        <a href="standings.html">Standings</a> ·{" "}
        <a href="standings.html#singles-days">Singles days</a> ·{" "}
        <a href="rules.html#playoff-match">Playoff match format</a>
      </p>
    </main>
  );
}
