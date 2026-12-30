// Group table with the playoff tiers marked.
import React from "react";
import { captain } from "../../core/teams.js";
import { Tag } from "./ui.jsx";

const signed = (n) => (n > 0 ? "+" + n : String(n).replace("-", "−"));
export default function Table({ group, rows, seeds, mine }) {
  const tier = (id) => {
    const place = seeds.teams.indexOf(id);
    return place < 0 ? "" : place < 3 ? "goat" : "aces";
  };
  return (
    <section className="standings">
      <h2 className={"group-" + group}>Group {group}</h2>
      <table id={"table" + group}>
        <thead>
          <tr>
            <th scope="col">#</th>
            <th scope="col">Team</th>
            <th scope="col"><abbr title="Matches played">P</abbr></th>
            <th scope="col"><abbr title="Won and lost">W–L</abbr></th>
            <th scope="col"><abbr title="Game difference with doubles bonus">Games</abbr></th>
            <th scope="col"><abbr title="Singles game difference">Singles</abbr></th>
            <th scope="col">Pts</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.team} data-team={r.team} className={[tier(r.team), r.team === mine && "mine"].filter(Boolean).join(" ")}>
              <td>{i + 1}</td>
              <th scope="row">
                <div>
                  <Tag id={r.team} />
                  <span>{captain(r.team)}</span>
                </div>
              </th>
              <td>{r.matches}</td>
              <td>{r.wins}–{r.losses}</td>
              <td data-col="games">{signed(r.gameDiff)}</td>
              <td>{signed(r.singlesGameDiff)}</td>
              <td>{signed(r.points)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
