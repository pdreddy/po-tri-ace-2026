import {
  matchKey, scoreIndex, fixtureResult, calendar, weekIndex,
} from "./week.js";
import fixtureStyles from "./fixtures.css";
function TeamPanel({ id, side }) {
  const team = roster[id];
  const rating = (value) => value?.toFixed(2) ?? "—";
  return (
    <section className="fixture-side" aria-label={side + " team " + id}>
      <div className="fixture-title">
        <b>{id}</b>
        {side}
        <span>
          Combined <strong>{rating(team.combined)}</strong>
        </span>
      </div>
      {team.players.map((player) => (
        <div key={player.role} className="fixture-player">
          <span title={player.role}>
            {player.role === "Captain" ? (
              <strong>{player.name}</strong>
            ) : (
              player.name
            )}
          </span>
          <strong aria-label={"Rating " + rating(player.rating)}>
            {rating(player.rating)}
          </strong>
          <span aria-label={"PPRC " + rating(player.pprc)}>
            {rating(player.pprc)}
          </span>
        </div>
      ))}
    </section>
  );
}
function RoundHeading({ date }) {
  const [round, range, due] = date.split(" · ");
  return (
    <div className="fixture-round">
      <span>Round</span>
      <b>{round.split(" ")[1]}</b>
      <strong>{range}</strong>
      <span>{due}</span>
    </div>
  );
}
import { seasonSchedule } from "./seasonSchedule";
import roster from "./triace2.json";
import React, { useState, useEffect } from "react";
import { role,season, ref, login as signIn, logout } from "./store";
function Filter({ label, id, options, value, change }) {
  return (
    <div className="filter-group">
      <label htmlFor={id}>{label}</label>
      <select
        className="filter-select"
        id={id}
        value={value}
        onChange={(e) => change(e.target.value)}
      >
        {Object.entries(options).map(([v, text]) => (
          <option value={v} key={v}>
            {text}
          </option>
        ))}
      </select>
    </div>
  );
}
export default function Schedule({ group, fixtures, css }) {
  const current = season === "triace2";
  if (current) fixtures = seasonSchedule(group);
  function teamLabel(id) {
    return current ? id + " · " + roster[id].players[0].name : "Team " + id;
  }
  const table = group === "A" ? "Schedule" : "ScheduleB";
  const [status, setStatus] = useState("all"),
    [month, setMonth] = useState("all"),
    [team, setTeam] = useState("all");
  const [account, login] = useState(role),
    [results, update] = useState(null);
  useEffect(() => {
    document.title = "TriAce 2026 – Match Schedule " + group;
    return ref(table).on("value", (snap) => update(snap.val() || {}));
  }, [table]);
  const teams = Object.fromEntries(
    Array.from({ length: 9 }, (_, i) => [
      group + (i + 1),
      "Team " + group + (i + 1),
    ]),
  );
  async function verify(e) {
    e.preventDefault();
    login(await signIn(e.target.elements.password.value));
  }
  const [scores, setScores] = useState(new Map());
  useEffect(
    () =>
      current
        ? ref("regular").on("value", (s) => setScores(scoreIndex(s.val())))
        : undefined,
    [current],
  );
  // The round being played, or the next one during a break.
  const weeks = current ? calendar(group) : [];
  const now = Math.max(0, weekIndex());
  const next = weeks.slice(now).find((w) => !w.buffer);
  const round = next?.date.split(" · ")[0];
  const playing = next && next === weeks[now];
  function jump() {
    setStatus("all");
    setMonth("all");
    setTeam("all");
    setTimeout(() =>
      document
        .getElementById("currentRound")
        ?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  }
  function visible(date, { home, away }) {
    const { done } = fixtureResult(scores, results, date, home, away);
    return (
      (team === "all" || home === team || away === team) &&
      (status === "all" || status === (done ? "completed" : "pending"))
    );
  }
  function showWeek(w) {
    if (!current) return true;
    if (w.buffer) return status === "all" && team === "all";
    return (
      (status === "all" && team === w.bye) ||
      w.matches.some((match) => visible(w.date, match))
    );
  }
  function matches(list, date) {
    return (
      <div className="match-list">
        {list.map(({ home, away }) => {
          if (!visible(date, { home, away })) return null;
          const key = matchKey(date, home, away);
          const { done, label, score } = fixtureResult(
            scores,
            results,
            date,
            home,
            away,
          );
          const state = done ? "completed" : "pending";
          return (
            <div className="match-item" key={key}>
              {current ? (
                <div className="fixture-pair">
                  <TeamPanel id={home} side="Home" />
                  <span className="fixture-vs">VS</span>
                  <TeamPanel id={away} side="Away" />
                </div>
              ) : (
                <div className="match-teams">
                  <span className="home-team">{teamLabel(home)} (Home)</span>
                  <span className="away-team">{teamLabel(away)} (Away)</span>
                </div>
              )}
              <div className="match-status">
                {score ? (
                  <span className="status-label completed">
                    Final · {label}
                  </span>
                ) : [home, away, "ADMIN"].includes(account) ? (
                  <button
                    className={"btn " + state}
                    onClick={() =>
                      ref(table + "/" + key)
                        .set(!done)
                        .catch((e) => alert(e.message))
                    }
                  >
                    {label}
                  </button>
                ) : (
                  <span className={"status-label " + state}>{label}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }
  return (
    <main className={current ? "container team-schedule" : "container"}>
      <style>{css + fixtureStyles}</style>
      <section className="page-header">
        <h1>Group {group} schedule</h1>
        <p>
          {current
            ? "9 rounds · Nov 30, 2026 to Feb 14, 2027 · Matches due Sundays"
            : "Sunday matches"}
        </p>
      </section>
      <div className="admin-controls">
        {account ? (
          <>
            {account}{" "}
            <button className="btn secondary" onClick={() => (logout(), login(null))}>
              🔒 Logout
            </button>
          </>
        ) : (
          <form onSubmit={verify}>
            <input
              type="password"
              name="password"
              placeholder="Team password"
              aria-label="Team password"
              style={{ padding: ".5rem", borderRadius: 8 }}
            />{" "}
            <button className="btn">Unlock my matches</button>
            <p>Enter your team password to mark your matches as completed</p>
          </form>
        )}
      </div>
      <div className="filter-bar">
        <Filter
          label={current ? "Due month" : "Month"}
          id="monthFilter"
          options={{
            all: "All months",
            ...(current ? { december: "December" } : {}),
            january: "January",
            february: "February",
            ...(!current ? { march: "March" } : {}),
          }}
          value={month}
          change={setMonth}
        />
        <Filter
          label="Status"
          id="statusFilter"
          options={{
            all: "All matches",
            completed: "Completed only",
            pending: "Pending only",
          }}
          value={status}
          change={setStatus}
        />
        <Filter
          label="Team"
          id="teamFilter"
          options={{ all: "All teams", ...teams }}
          value={team}
          change={setTeam}
        />
      </div>
      {next && (
        <button className="btn jump-round" onClick={jump}>
          {playing ? "This week" : "Next up"}: {round} ↓
        </button>
      )}
      <div id="scheduleContent">
        {!results
          ? "Loading…"
          : Object.entries(fixtures)
              .filter(([, m]) => m.weeks.some(showWeek))
              .map(
                ([id, m]) =>
                  (month === "all" || month === id) && (
                    <div className="month-section" key={id}>
                      <div className="month-header">{m.name.toUpperCase()}</div>
                      {current && (
                        <div className="fixture-key">
                          Captain in bold · Rating / PPRC · — Unrated
                        </div>
                      )}
                      {m.weeks.filter(showWeek).map((w) => (
                        <div
                          key={w.date}
                          id={w.date === next?.date ? "currentRound" : undefined}
                          className={
                            "sunday-card " +
                            (w.date === next?.date ? "current-round " : "") +
                            (w.buffer
                              ? "buffer-week"
                              : w.doubleHeader
                                ? "double-header"
                                : "")
                          }
                        >
                          {current && !w.buffer ? (
                            <RoundHeading date={w.date} />
                          ) : (
                            <div className="sunday-header">
                              <div className="sunday-date">
                                {w.date}
                                {w.buffer && !current
                                  ? " — BUFFER (No Matches) 🛑"
                                  : ""}
                              </div>
                            </div>
                          )}
                          {!w.buffer &&
                            (w.rounds || [w]).map((r) => (
                              <React.Fragment key={r.round || w.date}>
                                {r.round && (
                                  <div className="round-label">{r.round}</div>
                                )}
                                {matches(r.matches, w.date)}
                              </React.Fragment>
                            ))}
                          {w.bye &&
                            (team === "all" || team === w.bye) &&
                            status === "all" && (
                              <div className="bye-notice">
                                Bye week for {teamLabel(w.bye)}. No match this
                                round.
                              </div>
                            )}
                        </div>
                      ))}
                    </div>
                  ),
              )}
      </div>
      <footer className="footer">
        🎾 TRIACE 2026 — Presented by Prosper Open
      </footer>
    </main>
  );
}
