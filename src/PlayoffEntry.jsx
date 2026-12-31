import React, { useState } from "react";
import { names } from "./playerValidation.js";
import { courts, lineup, readPlayoff, slots, stageName } from "./playoff.js";
import * as store from "./store";

const hints = { D: "4-1,4-2", S: "8-5" };
const blank = { singles: [["", ""], ["", ""]], scores: ["", "", "", "", ""] };

function Scorecard({ slot, teams, warn, done }) {
  const [{ singles, scores }, setCard] = useState(blank);
  const [busy, setBusy] = useState(false);
  const { errs, wins } = readPlayoff(teams, singles, scores);
  const over = wins.indexOf(3);
  const pick = (i, n, name) =>
    setCard((c) => {
      const next = c.singles.map((s) => [...s]);
      next[i][n] = name;
      if (next[i][1 - n] === name) next[i][1 - n] = "";
      return { ...c, singles: next };
    });
  const type = (n, text) =>
    setCard((c) => ({ ...c, scores: c.scores.map((s, i) => (i === n ? text : s)) }));
  // Courts show their players as soon as the singles choices settle them.
  const side = (i, label) => {
    const [one, two] = singles[i];
    const known = { D1: one, S1: one, D2: two, S2: two, D3: one && two };
    return known[label] ? lineup(teams[i], singles[i])[label].join(" / ") : "?";
  };
  async function save() {
    const summary =
      "Save " + stageName(slot) + "?\n\n" + teams[over] + " won " +
      wins[over] + "–" + wins[1 - over] + " against " + teams[1 - over] + ".";
    if (!confirm(warn ? summary + "\n\n" + warn : summary)) return;
    setBusy(true);
    try {
      await store.send({ action: "playoff", slot, teams, singles, scores });
      done(stageName(slot) + " saved. " + teams[over] + " won.");
    } catch (e) {
      alert("❌ " + e.message);
      setBusy(false);
    }
  }
  return (
    <>
      <p>
        Choose the two singles players. The doubles pairs follow from the rules.
      </p>
      <div className="singles-choice">
        {teams.map((id, i) => (
          <fieldset key={id}>
            <legend>{id}</legend>
            {["Singles 1", "Singles 2"].map((label, n) => (
              <label key={label}>
                {label}
                <select
                  aria-label={id + " " + label}
                  value={singles[i][n]}
                  onChange={(e) => pick(i, n, e.target.value)}
                >
                  <option value="">Select player</option>
                  {names(id).map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </label>
            ))}
          </fieldset>
        ))}
      </div>
      <p>
        Enter scores as {teams[0]} first, {teams[1]} second. Stop when a team has
        won 3.
      </p>
      <ol className="playoff-courts">
        {courts.map((label, n) => (
          <li key={label}>
            <b>{label}</b>
            <span>
              {side(0, label)} <i>vs</i> {side(1, label)}
            </span>
            <input
              aria-label={label + " score"}
              value={scores[n]}
              placeholder={label === "D3" ? "10-7" : hints[label[0]]}
              onChange={(e) => type(n, e.target.value)}
            />
          </li>
        ))}
      </ol>
      <p className="playoff-status" role="status">
        {errs.length
          ? errs.join(" ")
          : "✅ " + teams[over] + " wins " + wins[over] + "–" + wins[1 - over]}
      </p>
      <button
        className="btn-save"
        id="savePlayoff"
        disabled={busy || errs.length > 0}
        onClick={save}
      >
        {busy ? "Saving…" : "Save playoff score"}
      </button>
    </>
  );
}

export default function PlayoffEntry({ state, final }) {
  const [role, setRole] = useState(store.role);
  const [password, setPassword] = useState("");
  const [slot, setSlot] = useState("");
  const [message, setMessage] = useState("");
  const admin = role === "ADMIN";
  async function unlock(e) {
    e.preventDefault();
    const result = await store.login(password);
    if (!result) return;
    setRole(result);
    setPassword("");
  }
  function lock() {
    store.logout();
    setRole(null);
    setSlot("");
    setMessage("");
  }
  async function remove(id) {
    if (!confirm("Delete the saved result of " + stageName(id) + "?")) return;
    try {
      await store.ref("playoff/" + id).remove();
      setMessage(stageName(id) + " deleted.");
    } catch (e) {
      alert("❌ " + e.message);
    }
  }
  if(store.hosted && !role)return null;
  if (!role)
    return (
      <form className="playoff-entry" onSubmit={unlock}>
        <p>Captains of the two teams, or an admin, can enter a playoff score.</p>
        <div className="unlock-row">
          <input
            type="password"
            aria-label="Team password"
            placeholder="Enter team password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button className="btn-save" disabled={!password}>
            Unlock
          </button>
        </div>
      </form>
    );
  const waiting = !state.locked && !final;
  const open = slots.filter((s) => {
    const teams = state.teams[s];
    return (
      !state.saved[s] &&
      teams[0] &&
      teams[1] &&
      (admin || (!waiting && teams.includes(role)))
    );
  });
  const current = open.includes(slot) ? slot : "";
  const teams = state.teams[current];
  return (
    <div className="playoff-entry">
      <div className="unlock-row">
        <b>{admin ? "Admin" : "Team " + role}</b>
        <button hidden={store.hosted} className="btn-clear" onClick={lock}>
          🔒 Lock
        </button>
      </div>
      {message && <p role="status">✅ {message}</p>}
      {open.length ? (
        <label>
          Playoff match
          <select
            value={current}
            onChange={(e) => {
              setSlot(e.target.value);
              setMessage("");
            }}
          >
            <option value="">Select match</option>
            {open.map((s) => (
              <option key={s} value={s}>
                {stageName(s)}: {state.teams[s].join(" vs ")}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <p>
          {waiting && !admin
            ? "Playoff scores open when all round-robin results are in."
            : "No playoff match is ready to enter."}
        </p>
      )}
      {current && (
        <Scorecard
          key={current + teams.join()}
          slot={current}
          teams={teams}
          warn={
            waiting
              ? "⚠️ Round robin is not finished. Saving locks the current playoff places."
              : ""
          }
          done={setMessage}
        />
      )}
      {admin && Object.keys(state.saved).length > 0 && (
        <div className="playoff-saved">
          <h3>Saved results</h3>
          <p>To correct a result, delete it and enter it again.</p>
          <ul>
            {Object.entries(state.saved).map(([id, r]) => (
              <li key={id}>
                <span>
                  {stageName(id)}: {r.win.slice(5)} beat{" "}
                  {(r.win === r.t1 ? r.t2 : r.t1).slice(5)}
                </span>
                <button className="btn-clear" onClick={() => remove(id)}>
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
