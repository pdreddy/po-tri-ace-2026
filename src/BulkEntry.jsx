import React, { useState } from "react";
import { previewBatch, scoreText, editOptions } from "./bulk";
import { hosted,apiFetch,storageKey, ref, backend } from "./store";

async function submit(password, text, id, original) {
  const response = await apiFetch("/api/" + storageKey, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: id ? "edit" : "bulk",
      password,
      text,
      id,
      original,
    }),
  });
  if (!response.ok) throw Error(await response.text());
  return response.json();
}

export default function BulkEntry() {
  const [password, setPassword] = useState("");
  const [existing, setExisting] = useState(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState("");
  const [draft, setDraft] = useState("");
  const original = existing?.[editing];
  function select(id, records = existing) {
    setMessage("");
    setEditing(id);
    setDraft(id ? scoreText(records[id]) : "");
  }
  const reports = editing
    ? previewBatch(draft, {}, editOptions(original))
    : previewBatch(text, existing);
  const fresh = reports.filter((r) => !r.skipped);
  const ready =
    fresh.length &&
    reports.length <= 72 &&
    fresh.every((r) => !r.errs.length) &&
    (!editing ||
      (fresh.length === 1 &&
        fresh[0].ids.join(" vs ") === scoreText(original).split("\n")[0]));
  const action = editing
    ? "Save changes"
    : "Save " + fresh.length + " new matches";
  async function run() {
    setMessage("");
    setBusy(true);
    try {
      if (!existing) {
        await submit(password);
        const records = (await ref("regular").once("value")).val() || {};
        setExisting(records);
        const id = new URLSearchParams(location.search).get("edit");
        if (id && Object.hasOwn(records, id)) select(id, records);
      } else if (ready && confirm(action + " in " + backend + " · triace2?")) {
        const result = await submit(
          password,
          editing ? draft : fresh.map((r) => r.block).join("\n\n"),
          editing,
          original,
        );
        if (!editing) setText("");
        setEditing("");
        setDraft("");
        setPassword("");
        setExisting(null);
        setMessage(
          editing
            ? "Score updated. View results in History."
            : "Saved " +
                result.saved +
                " matches. Skipped " +
                (reports.length - result.saved) +
                " existing. View results in History.",
        );
      }
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="section-box bulk">
      <h2>Bulk Entry · {backend} / triace2</h2>
      {!existing && hosted ? <button className="btn-save" disabled={busy} onClick={run}>Load saved scores and start bulk entry</button> : !existing ? (
        <>
          <p>
            Use the server admin password. When running locally it is printed in
            the server terminal.
          </p>
          <input
            className="password-input"
            type="password"
            aria-label="Server admin password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={busy}
          />
          <button
            className="btn-save"
            disabled={busy || !password}
            onClick={run}
          >
            Unlock bulk entry
          </button>
        </>
      ) : (
        <>
          <label>
            Edit saved score
            <select
              style={{
                display: "block",
                maxWidth: "100%",
                padding: 10,
                margin: "10px 0",
              }}
              disabled={busy}
              value={editing}
              onChange={(e) => select(e.target.value)}
            >
              <option value="">New matches</option>
              {Object.entries(existing)
                .filter(([, m]) => m?.lines?.length)
                .map(([id, m]) => (
                  <option key={id} value={id}>
                    {m.t1} vs {m.t2} · {m.win} won
                  </option>
                ))}
            </select>
          </label>
          {editing ? (
            <p>
              Change the scores or players below. Keep teams in their original
              order. The winner updates automatically. Choose New matches to
              return to your batch.
            </p>
          ) : (
            <p>
              Paste one scorecard per pairing. Start each with a group heading
              or team pairing. Omit the round to look it up automatically.
            </p>
          )}
          <textarea
            aria-label="Match reports"
            rows={12}
            style={{
              width: "100%",
              padding: "1em",
              boxSizing: "border-box",
              background: "#081925",
              color: "white",
              borderRadius: 12,
            }}
            disabled={busy}
            value={editing ? draft : text}
            onChange={(e) => {
              (editing ? setDraft : setText)(e.target.value);
              setMessage("");
            }}
            placeholder={
              "TriAce 2 Group B\nB2 vs B1\nB2 won 3-0\nS1: Vivek vs Volkan: 8-4\nD1: Raja/Dinesh vs Rajib/Bernard: 4-1,4-2\nD2: Vivek/Dinesh vs Volkan/Bernard: 4-1,4-2"
            }
          />
          <h3>
            {fresh.length} {editing ? "selected" : "new"} ·{" "}
            {reports.length - fresh.length} skipped ·{" "}
            {fresh.filter((r) => r.errs.length).length} need review
          </h3>
          {reports.map(({ ids, errs, res, round, skipped }, i) => {
            if (skipped) {
              const id = Object.keys(existing).find(
                (k) =>
                  [existing[k].t1, existing[k].t2]
                    .map((t) => t.replace(/^Team /, ""))
                    .sort()
                    .join() === [...ids].sort().join(),
              );
              return (
                <article key={i}>
                  <p>{ids.join(" vs ")} · Already saved · Skipped</p>
                  <button
                    className="btn-clear"
                    disabled={busy}
                    onClick={() => select(id)}
                  >
                    Edit saved score
                  </button>
                </article>
              );
            }
            const wins = res.filter((l) => l.winnerTeamNum === 1).length;
            return (
              <article
                key={i}
                style={{
                  padding: "1em 0",
                  borderBottom: "1px solid #39536a",
                  overflowWrap: "anywhere",
                }}
              >
                <strong>
                  {i + 1}. {ids.join(" vs ") || "Check heading"}{" "}
                  {round ? " · Round " + round : ""}{" "}
                  {!errs.length &&
                    " · " +
                      ids[+(wins < 2)] +
                      " won " +
                      Math.max(wins, 3 - wins) +
                      "–" +
                      Math.min(wins, 3 - wins)}
                </strong>
                {errs.map((error, j) => (
                  <p key={j} style={{ color: "#ffac84" }}>
                    {error}
                  </p>
                ))}
                {res.map((l, j) => (
                  <p key={j}>
                    {l.label} · {l.players.team1.join(" / ")} vs{" "}
                    {l.players.team2.join(" / ")} ·{" "}
                    <b>
                      {l.sets
                        .map(
                          (s) =>
                            s.team1 +
                            "-" +
                            s.team2 +
                            (s.tieBreak
                              ? " (" +
                                s.tieBreak.team1 +
                                "-" +
                                s.tieBreak.team2 +
                                ")"
                              : ""),
                        )
                        .join(", ")}
                    </b>
                  </p>
                ))}
              </article>
            );
          })}
          <button className="btn-save" disabled={busy || !ready} onClick={run}>
            {action}
          </button>
        </>
      )}
      <p role="status">{busy ? "Checking…" : message}</p>
    </section>
  );
}
