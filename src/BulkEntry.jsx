import React, { useState } from "react";
import { previewBatch } from "./bulk";
import { storageKey, ref, backend } from "./store";

async function submit(password, text) {
  const response = await fetch("/api/" + storageKey, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "bulk", password, text }),
  });
  if (!response.ok) throw Error(await response.text());
}

export default function BulkEntry() {
  const [password, setPassword] = useState("");
  const [existing, setExisting] = useState(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const reports = previewBatch(text, existing);
  const ready =
    reports.length &&
    reports.length <= 72 &&
    reports.every((r) => !r.errs.length);
  async function run() {
    setMessage("");
    setBusy(true);
    try {
      if (!existing) {
        await submit(password);
        setExisting((await ref("regular").once("value")).val() || {});
      } else if (
        ready &&
        confirm(
          "Save all " +
            reports.length +
            " matches to " +
            backend +
            " · triace2?",
        )
      ) {
        await submit(password, text);
        setMessage(
          "Saved " + reports.length + " matches. View results in History.",
        );
        setText("");
        setPassword("");
        setExisting(null);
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
      {!existing ? (
        <>
          <p>
            Use the admin password from the server terminal or
            TRAICE_ADMIN_PASSWORD.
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
          <p>
            Paste one scorecard per pairing. Start each with a group heading or
            team pairing. Omit the round to look it up automatically.
          </p>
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
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setMessage("");
            }}
            placeholder={
              "TriAce 2 Group B\nB2 vs B1\nB2 won 3-0\nS1: Vivek vs Volkan: 8-4\nD1: Raja/Dinesh vs Rajib/Bernard: 4-1,4-2\nD2: Vivek/Dinesh vs Volkan/Bernard: 4-1,4-2"
            }
          />
          <h3>
            {reports.length} matches ·{" "}
            {reports.filter((r) => r.errs.length).length} need review
          </h3>
          {reports.map(({ ids, errs, res, round }, i) => {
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
            Save all {reports.length} matches
          </button>
        </>
      )}
      <p role="status">{busy ? "Checking…" : message}</p>
    </section>
  );
}
