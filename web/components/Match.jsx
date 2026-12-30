// One match as a small scoreboard that opens to its details.
import React from "react";
import { courtsWon } from "../../core/results.js";
import { team, teamId } from "../../core/teams.js";
import { markPlayed } from "../api/fixtures.js";
import { canEdit, useRole } from "../api/session.js";
import { useAction } from "../lib/useAction.js";
import Courts from "./Courts.jsx";
import { Feedback, Tag, TeamLabel } from "./ui.jsx";

const rating = (n) => n?.toFixed(2) ?? "–";
export const Players = ({ id }) => (
  <table className="players">
    <thead>
      <tr>
        <th scope="col">
          <Tag id={id} />
        </th>
        <th scope="col">Rating</th>
        <th scope="col">PPRC</th>
      </tr>
    </thead>
    <tbody>
      {team(id).players.map((p) => (
        <tr key={p.name}>
          <th scope="row">
            {p.name}
            {p.role === "Captain" && <small>Captain</small>}
          </th>
          <td>{rating(p.rating)}</td>
          <td>{rating(p.pprc)}</td>
        </tr>
      ))}
    </tbody>
    <tfoot>
      <tr>
        <th scope="row">Combined</th>
        <td>{rating(team(id).combined)}</td>
        <td />
      </tr>
    </tfoot>
  </table>
);
export function Scoreboard({ ids, score, note, mine, children }) {
  const winner = score && (score[0] > score[1] ? 0 : 1);
  return (
    <details className={mine ? "match mine" : "match"}>
      <summary>
        <span className="sides">
          {ids.map((id, i) => (
            <span
              key={id}
              className={score ? (winner === i ? "side won" : "side lost") : "side"}
            >
              <TeamLabel id={id} />
              {score && <b className="points">{score[i]}</b>}
            </span>
          ))}
        </span>
        <span className="match-note">{note}</span>
      </summary>
      <div className="match-body">{children}</div>
    </details>
  );
}
function Upcoming({ match }) {
  const role = useRole();
  const action = useAction();
  const { id, home, away, marked } = match;
  return (
    <>
      <div className="lineups">
        <Players id={home} />
        <Players id={away} />
      </div>
      {canEdit(role, home, away) && (
        <div className="actions">
          <a className="button" href={"scoring.html?match=" + id}>
            Enter score
          </a>
          <button
            type="button"
            className="button quiet"
            disabled={action.busy}
            onClick={() => action.run(() => markPlayed(id, !marked))}
          >
            {marked ? "Mark as not played" : "Mark as played"}
          </button>
          <Feedback action={action} />
        </div>
      )}
    </>
  );
}
// A scheduled round-robin match, played or not.
export default function Match({ match, mine }) {
  const { home, away, result, score, marked } = match;
  return (
    <Scoreboard
      ids={[home, away]}
      score={score}
      mine={mine && [home, away].includes(mine)}
      note={result ? "Final" : marked ? "Played, score to come" : "To play"}
    >
      {result ? <Courts match={result} /> : <Upcoming match={match} />}
    </Scoreboard>
  );
}
// A saved result in the order it was entered.
export const Result = ({ result, note, children }) => (
  <Scoreboard
    ids={[teamId(result.t1), teamId(result.t2)]}
    score={courtsWon(result)}
    note={note}
  >
    <Courts match={result} />
    {children}
  </Scoreboard>
);
