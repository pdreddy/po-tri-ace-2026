import React, { useState, useEffect } from "react";
import { teamIds, names, resolvePlayer } from "./playerValidation.js";
import css from "./picker.css";

import { readRows } from "./scoreReport.js";
export default function PlayerPicker() {
  const [text, setText] = useState(""),
    [team, setTeam] = useState(""),
    [opponent, setOpponent] = useState("");
  useEffect(() => {
    const input = document.getElementById("scoreText");
    const sync = () => {
      setText(input.value);
      const draft = readRows(input.value);
      if (draft) {
        setTeam(draft.ids[0]);
        setOpponent(draft.ids[1]);
      }
    };
    const reset = () => {
      sync();
      const id = document.getElementById("teamBadge").textContent;
      setTeam(teamIds.includes(id) ? id : "");
      setOpponent("");
    };
    input.addEventListener("input", sync);
    input.addEventListener("roster-reset", reset);
    return () => {
      input.removeEventListener("input", sync);
      input.removeEventListener("roster-reset", reset);
    };
  }, []);
  function update(value) {
    const input = document.getElementById("scoreText");
    input.value = value;
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }
  function template() {
    if (
      text.trim() &&
      !confirm("Replace the current draft with a blank scorecard?")
    )
      return;
    update(
      team +
        " vs " +
        opponent +
        "\nD1: ?/? vs ?/?: [score]\nD2: ?/? vs ?/?: [score]\nS1: ? vs ?: [score]",
    );
  }
  const parsed = readRows(text);
  const resolvedSide = (label, side) =>
    parsed.rows
      .find((r) => r.label === label)
      ?.sides[side].map((p) => resolvePlayer(parsed.ids[side], p)) ?? [];
  // D2 cannot repeat the D1 pair.
  function repeatsPair(row, side, slot, name) {
    if (row.label !== "D2") return false;
    const d1 = resolvedSide("D1", side);
    const partner = resolvePlayer(parsed.ids[side], row.sides[side][1 - slot]);
    return partner && d1.includes(partner) && d1.includes(name);
  }
  function choose(row, side, slot, value) {
    row.sides[side][slot] = value;
    write(row);
    // The player who sits out D2 plays singles.
    const d2 = resolvedSide("D2", side);
    const single = parsed.rows.find((r) => r.label === "S1");
    if (row.label === "D2" && single && !d2.includes(null)) {
      single.sides[side] = [
        names(parsed.ids[side]).find((n) => !d2.includes(n)),
      ];
      write(single);
    }
    update(parsed.lines.join("\n"));
  }
  function write(row) {
    parsed.lines[row.index] =
      row.prefix +
      row.sides
        .map(
          (players, i) => players.map((p) => p.trim()).join("/") + row.tags[i],
        )
        .join(" vs ") +
      row.suffix;
  }
  return (
    <section className="picker">
      <style>{css}</style>
      <h2>Team lineups</h2>
      <p>
        Paste a result below or start a scorecard. First names work when they
        identify one player on that team.
      </p>
      <div className="picker-teams">
        <label>
          Team
          <select
            value={team}
            onChange={(e) => {
              setTeam(e.target.value);
              setOpponent("");
            }}
          >
            <option value="">Select team</option>
            {teamIds.map((id) => (
              <option key={id}>{id}</option>
            ))}
          </select>
        </label>
        <label>
          Opponent
          <select
            value={opponent}
            onChange={(e) => setOpponent(e.target.value)}
          >
            <option value="">Select opponent</option>
            {teamIds
              .filter((id) => id[0] === team[0] && id !== team)
              .map((id) => (
                <option key={id}>{id}</option>
              ))}
          </select>
        </label>
        <button type="button" disabled={!team || !opponent} onClick={template}>
          Start scorecard
        </button>
      </div>
      {parsed?.rows.length > 0 && (
        <>
          <p>
            Choose D1, then D2. Singles fills in with the player who sat out D2.
            Winners are calculated from scores.
          </p>
          {parsed.rows.map((row) => (
            <div key={row.index} className="picker-row">
              <b>{row.label}</b>
              {row.sides.map((players, i) => (
                <div key={i}>
                  <strong>{parsed.ids[i]}</strong>
                  {players.map((player, j) => {
                    const resolved = resolvePlayer(parsed.ids[i], player);
                    return (
                      <select
                        key={j}
                        aria-label={
                          row.label + " " + parsed.ids[i] + " player " + (j + 1)
                        }
                        aria-invalid={!resolved}
                        value={resolved || ""}
                        onChange={(e) => choose(row, i, j, e.target.value)}
                      >
                        <option disabled value="">
                          {player.trim() === "?"
                            ? "Select player"
                            : "Check “" + player.trim() + "”"}
                        </option>
                        {names(parsed.ids[i]).map((name) => (
                          <option
                            key={name}
                            disabled={
                              players.some(
                                (other, k) =>
                                  k !== j &&
                                  resolvePlayer(parsed.ids[i], other) === name,
                              ) || repeatsPair(row, i, j, name)
                            }
                          >
                            {name}
                          </option>
                        ))}
                      </select>
                    );
                  })}
                </div>
              ))}
            </div>
          ))}
        </>
      )}
      <p>
        Singles example <code>8-5</code>
        <br />
        Doubles example <code>4-1,4-2</code>
      </p>
    </section>
  );
}
