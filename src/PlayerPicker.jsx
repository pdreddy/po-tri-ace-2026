import React, { useState, useEffect } from "react";
import { teamIds, names, resolvePlayer } from "./playerValidation.js";
import css from "./picker.css";

// Keep the score text as the single draft. Replacing a name preserves the score and winner.
function readRows(text) {
  const lines = text.split("\n");
  const header = lines
    .find((l) => l.trim())
    ?.trim()
    .match(/^([AB][1-9])\s+vs\.?\s+([AB][1-9])$/i);
  if (!header) return null;
  const ids = header.slice(1).map((id) => id.toUpperCase());
  const rows = [];
  lines.forEach((line, index) => {
    const m = line.match(
      /^(\s*([SD]\d+):\s*)(.+?)\s+vs\.?\s+(.+?)(\s+(?:\d+-\d+|\[score\]).*)$/i,
    );
    if (m)
      rows.push({
        index,
        label: m[2],
        prefix: m[1],
        sides: [m[3].split("/"), m[4].split("/")],
        suffix: m[5],
      });
  });
  return { lines, ids, rows };
}
export default function PlayerPicker() {
  const [text, setText] = useState(""),
    [team, setTeam] = useState(""),
    [opponent, setOpponent] = useState("");
  useEffect(() => {
    const input = document.getElementById("scoreText");
    const sync = () => setText(input.value);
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
        "\nS1: ? vs ? [score] (won) ?\nS2: ? vs ? [score] (won) ?\nD1: ?/? vs ?/? [score] (won) ?",
    );
  }
  const parsed = readRows(text);
  function choose(row, side, slot, value) {
    row.sides[side][slot] = value;
    parsed.lines[row.index] =
      row.prefix +
      row.sides
        .map((players) => players.map((p) => p.trim()).join("/"))
        .join(" vs ") +
      row.suffix;
    update(parsed.lines.join("\n"));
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
            Choose players to correct the draft. Replace [score] and the winner
            placeholder with the actual result.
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
                            disabled={players.some(
                              (other, k) =>
                                k !== j &&
                                resolvePlayer(parsed.ids[i], other) === name,
                            )}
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
        Singles example <code>1-0(8-5) (won) A2</code>
        <br />
        Doubles example <code>4-2,2-4,4-1 (won) A2</code>
      </p>
    </section>
  );
}
