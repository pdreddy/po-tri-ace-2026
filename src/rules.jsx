import React from "react";
import css from "./rules.css";

export default function Pagerules() {
  const stage = React.useRef("regular");
  React.useLayoutEffect(() => {
    document.title = "TriAce 2026 – Tournament Rules";
  }, []);
  return (
    <>
      <style>{css}</style>

      <main className={"container"}>
        <section className={"page-header"}>
          <h1>{"📋 TOURNAMENT RULES"}</h1>
          <p>{"Complete guidelines and competition format"}</p>
        </section>

        <section id={"format"}>
          <h2 className={"section-title"} style={{ color: "var(--text)" }}>
            <span
              style={{
                background:
                  "linear-gradient(45deg, #dc2626, #ef4444, #f87171, #dc2626)",
                backgroundSize: "200% 200%",
                animation: "glitterShine 2s linear infinite",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                fontWeight: "900",
                textShadow: "0 0 20px rgba(220,38,38,0.5)",
              }}
            >
              {"\n🎯 MATCH FORMAT (Both Tiers)           "}
            </span>
          </h2>
          <div className={"grid"}>
            <article className={"card"}>
              <div className={"card-head"}>
                <span className={"card-emoji"}>{"📅"}</span>
                <div className={"card-title"} style={{ color: "var(--text)" }}>
                  {"DAILY MATCH STRUCTURE"}
                </div>
              </div>
              <div className={"item"}>
                <span>{"👥"}</span>
                <div>
                  <div className={"lbl"} style={{ color: "var(--text)" }}>
                    {"Team Size"}
                  </div>
                  <div className={"val"} style={{ color: "var(--text)" }}>
                    {"Each team plays with 2 players in a single day"}
                  </div>
                </div>
              </div>
              <div className={"item"}>
                <span>{"🎾"}</span>
                <div>
                  <div className={"lbl"} style={{ color: "var(--text)" }}>
                    {"Singles"}
                  </div>
                  <div className={"val"} style={{ color: "var(--text)" }}>
                    {"2 matches × 1 set of 8 games each"}
                  </div>
                </div>
              </div>
              <div className={"item"}>
                <span>{"🤝"}</span>
                <div>
                  <div className={"lbl"} style={{ color: "var(--text)" }}>
                    {"Doubles"}
                  </div>
                  <div className={"val"} style={{ color: "var(--text)" }}>
                    {"1 match × 3 sets of 4 games each"}
                  </div>
                </div>
              </div>
            </article>
            <article className={"card"}>
              <div className={"card-head"}>
                <span className={"card-emoji"}>{"🧍‍♂️"}</span>
                <div className={"card-title"} style={{ color: "var(--text)" }}>
                  {"SINGLES (2 Matches)"}
                </div>
              </div>
              <div className={"item"}>
                <span>{"🎾"}</span>
                <div>
                  <div className={"lbl"} style={{ color: "var(--text)" }}>
                    {"Format"}
                  </div>
                  <div className={"val"} style={{ color: "var(--text)" }}>
                    {"1 set to 8 games"}
                  </div>
                </div>
              </div>
              <div className={"item"}>
                <span>{"⚡"}</span>
                <div>
                  <div className={"lbl"} style={{ color: "var(--text)" }}>
                    {"No Deuces"}
                  </div>
                  <div className={"val"} style={{ color: "var(--text)" }}>
                    {"Sudden-death at 40–40"}
                  </div>
                </div>
              </div>
            </article>
            <article className={"card"}>
              <div className={"card-head"}>
                <span className={"card-emoji"}>{"🤝"}</span>
                <div className={"card-title"} style={{ color: "var(--text)" }}>
                  {"DOUBLES (1 Match)"}
                </div>
              </div>
              <div className={"item"}>
                <span>{"🎾"}</span>
                <div>
                  <div className={"lbl"} style={{ color: "var(--text)" }}>
                    {"Format"}
                  </div>
                  <div className={"val"} style={{ color: "var(--text)" }}>
                    {"Best of 3 mini-sets (each to 4 points)"}
                  </div>
                </div>
              </div>
              <div className={"item"}>
                <span>{"🚫"}</span>
                <div>
                  <div className={"lbl"} style={{ color: "var(--text)" }}>
                    {"Rules"}
                  </div>
                  <div className={"val"} style={{ color: "var(--text)" }}>
                    {"No deuces · No super tie-break"}
                  </div>
                </div>
              </div>
            </article>
          </div>
        </section>

        <section style={{ marginTop: "2rem" }}>
          <article
            className={"card"}
            style={{
              border: "3px solid var(--accent)",
              background: "var(--surface)",
            }}
          >
            <div
              className={"card-head"}
              style={{
                borderBottom: "3px solid var(--accent)",
                paddingBottom: "1rem",
                marginBottom: "1rem",
              }}
            >
              <span className={"card-emoji"} style={{ fontSize: "2rem" }}>
                {"🔁"}
              </span>
              <div className={"card-title"} style={{ fontSize: "1.3rem" }}>
                {"DOUBLES ROTATION RULE"}
              </div>
            </div>
            <div
              style={{
                background: "rgba(34,211,238,0.15)",
                border: "2px solid var(--accent)",
                borderRadius: "12px",
                padding: "1.5rem",
                textAlign: "center",
              }}
            >
              <p
                style={{
                  fontSize: "1.15rem",
                  fontWeight: "700",
                  color: "var(--ink)",
                  lineHeight: "1.7",
                }}
              >
                {"\n                    If the same teams meet again, they "}
                <strong style={{ color: "var(--bg1)" }}>
                  {"cannot repeat the same doubles pair."}
                </strong>
              </p>
            </div>
          </article>
        </section>

        <section id={"tiers"} className={"tier-section"}>
          <h2 className={"section-title"} style={{ color: "var(--text)" }}>
            <span
              style={{
                background:
                  "linear-gradient(45deg, #dc2626, #ef4444, #f87171, #dc2626)",
                backgroundSize: "200% 200%",
                animation: "glitterShine 2s linear infinite",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                fontWeight: "900",
                textShadow: "0 0 20px rgba(220,38,38,0.5)",
              }}
            >
              {"\n🏆 COMPETITION TIERS          "}
            </span>
          </h2>
          <div className={"tier-grid"}>
            <div className={"tier-card goat"}>
              <div className={"tier-badge"}>{"🐐 GOAT TIER"}</div>
              <div className={"tier-content"} style={{ color: "var(--text)" }}>
                <strong style={{ color: "var(--text)" }}>
                  {"Top 3 teams from each group:"}
                </strong>
                {" A1, A2, A3 & B1, B2, B3 (6 teams total)"}
                <br />
                <br />
                <strong style={{ color: "var(--text)" }}>{"Format:"}</strong>
                {" Super 6 → Playoffs → Final\n                    "}
                <br />
                <br />
                {"\n\n                    1️⃣ 3 cross-group matches"}
                <br />
                {"\n                    2️⃣ Super 6 points table"}
                <br />
                {
                  "\n                    3️⃣ Top 4 → IPL-style playoffs\n                    "
                }
                <br />
                <br />
                <strong style={{ color: "var(--text)" }}>{"Playoffs:"}</strong>
                <br />
                {
                  "\n                    • Qualifier 1: Rank 1 vs Rank 2 → Winner → FINAL"
                }
                <br />
                {"\n                    • Eliminator: Rank 3 vs Rank 4"}
                <br />
                {
                  "\n                    • Qualifier 2: Loser Q1 vs Winner Eliminator"
                }
                <br />
                {"\n                    • FINAL: Winner Q1 vs Winner Q2"}
                <br />
                <br />
                {"\n\n                    🏆 "}
                <strong style={{ color: "var(--text)" }}>
                  {"Winner = TriAce 2026 GOAT Champion"}
                </strong>
              </div>
            </div>

            <div className={"tier-card rising"}>
              <div className={"tier-badge"}>{"🚀 RISING ACES"}</div>
              <div className={"tier-content"} style={{ color: "var(--text)" }}>
                <strong style={{ color: "var(--text)" }}>
                  {"Next 3 teams from each group:"}
                </strong>
                {" A4, A5, A6 & B4, B5, B6\n                    "}
                <br />
                <br />
                <strong style={{ color: "var(--text)" }}>{"Format:"}</strong>
                {
                  " Super 6 → Playoffs → Rising Aces Final\n                    "
                }
                <br />
                <br />
                {"\n\n                    1️⃣ 3 cross-group matches"}
                <br />
                {"\n                    2️⃣ Super 6 points table"}
                <br />
                {
                  "\n                    3️⃣ Top 4 → IPL-style playoffs\n                    "
                }
                <br />
                <br />
                <strong style={{ color: "var(--text)" }}>{"Playoffs:"}</strong>
                <br />
                {
                  "\n                    • Qualifier 1: Rank 1 vs Rank 2 → Winner → FINAL"
                }
                <br />
                {"\n                    • Eliminator: Rank 3 vs Rank 4"}
                <br />
                {
                  "\n                    • Qualifier 2: Loser Q1 vs Winner Eliminator"
                }
                <br />
                {"\n                    • FINAL: Winner Q1 vs Winner Q2"}
                <br />
                <br />
                {"\n\n                    🏆 "}
                <strong style={{ color: "var(--text)" }}>
                  {"Winner = TriAce 2026 Rising Aces Champion"}
                </strong>
              </div>
            </div>
          </div>
        </section>

        <section id={"participation"}>
          <h2 className={"section-title"} style={{ color: "var(--text)" }}>
            <span
              style={{
                background:
                  "linear-gradient(45deg, #dc2626, #ef4444, #f87171, #dc2626)",
                backgroundSize: "200% 200%",
                animation: "glitterShine 2s linear infinite",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                fontWeight: "900",
                textShadow: "0 0 20px rgba(220,38,38,0.5)",
              }}
            >
              {
                "\n                👥 WEEKLY PARTICIPATION & FLEXIBILITY\n            "
              }
            </span>
          </h2>
          <div className={"grid"}>
            <article className={"card"}>
              <div className={"card-head"}>
                <span className={"card-emoji"}>{"👥"}</span>
                <div className={"card-title"} style={{ color: "var(--text)" }}>
                  {"WEEKLY PARTICIPATION"}
                </div>
              </div>
              <div className={"item"}>
                <span>{"🎾"}</span>
                <div>
                  <div className={"lbl"} style={{ color: "var(--text)" }}>
                    {"Players"}
                  </div>
                  <div className={"val"} style={{ color: "var(--text)" }}>
                    {"Only 2 players play each week"}
                  </div>
                </div>
              </div>
              <div className={"item"}>
                <span>{"🔁"}</span>
                <div>
                  <div className={"lbl"} style={{ color: "var(--text)" }}>
                    {"Flexibility"}
                  </div>
                  <div className={"val"} style={{ color: "var(--text)" }}>
                    {"Players may play 2 matches in the same week"}
                  </div>
                </div>
              </div>
              <div className={"item"}>
                <span>{"📆"}</span>
                <div>
                  <div className={"lbl"} style={{ color: "var(--text)" }}>
                    {"Scheduling"}
                  </div>
                  <div className={"val"} style={{ color: "var(--text)" }}>
                    {"Teams may play early, late, or multiple matches"}
                  </div>
                </div>
              </div>
            </article>
            <article className={"card"}>
              <div className={"card-head"}>
                <span className={"card-emoji"}>{"📅"}</span>
                <div className={"card-title"} style={{ color: "var(--text)" }}>
                  {"WEEKLY FLEXIBILITY"}
                </div>
              </div>
              <div className={"item"}>
                <span>{"✔"}</span>
                <div>
                  <div className={"val"} style={{ color: "var(--text)" }}>
                    {"Play any available opponent that week"}
                  </div>
                </div>
              </div>
              <div className={"item"}>
                <span>{"✔"}</span>
                <div>
                  <div className={"val"} style={{ color: "var(--text)" }}>
                    {"Play 2–3 matches if free"}
                  </div>
                </div>
              </div>
              <div className={"item"}>
                <span>{"✔"}</span>
                <div>
                  <div className={"val"} style={{ color: "var(--text)" }}>
                    {"Finish full schedules early to avoid congestion"}
                  </div>
                </div>
              </div>
            </article>
          </div>
        </section>

        <section id={"rules"}>
          <h2 className={"section-title"} style={{ color: "var(--text)" }}>
            <span
              style={{
                background:
                  "linear-gradient(45deg, #dc2626, #ef4444, #f87171, #dc2626)",
                backgroundSize: "200% 200%",
                animation: "glitterShine 2s linear infinite",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                fontWeight: "900",
                textShadow: "0 0 20px rgba(220,38,38,0.5)",
              }}
            >
              {"\n                📋 RULES & PENALTIES\n            "}
            </span>
          </h2>
          <article className={"card"}>
            <div className={"card-head"}>
              <span className={"card-emoji"}>{"🔴"}</span>
              <div className={"card-title"} style={{ color: "var(--text)" }}>
                {"RED ALERT RULE"}
              </div>
            </div>
            <div className={"alert-box"}>
              {
                "\n                ⚠ From Week 2 onward: Missing a weekly match = "
              }
              <strong>{"-1 set penalty"}</strong>
            </div>
          </article>
        </section>

        <section id={"twist"}>
          <h2 className={"section-title"} style={{ color: "var(--text)" }}>
            <span
              style={{
                background:
                  "linear-gradient(45deg, #dc2626, #ef4444, #f87171, #dc2626)",
                backgroundSize: "200% 200%",
                animation: "glitterShine 2s linear infinite",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                fontWeight: "900",
                textShadow: "0 0 20px rgba(220,38,38,0.5)",
              }}
            >
              {
                "\n                🌀 THE TWIST RULE — MISSED YOUR GOAT FLIGHT? ONE LAST SHOT!\n            "
              }
            </span>
          </h2>

          <div className={"twist-flash"}>
            <div className={"twist-main"} style={{ color: "var(--text)" }}>
              <span
                className={"twist-highlight"}
                style={{ color: "var(--text)" }}
              >
                {
                  "Think you're actually a GOAT-tier team, but missed your flight narrowly?"
                }
              </span>
              {"\n                You get "}
              <strong style={{ color: "var(--text)" }}>
                {"ONE final chance"}
              </strong>
              {" to prove it.\n            "}
            </div>
          </div>

          <div className={"twist-grid"}>
            <div className={"twist-card"}>
              <div className={"twist-badge twist-rising"}>
                {"🔥 FOR NON-GOAT TEAMS (TOP 3)"}
              </div>
              <div className={"twist-content"} style={{ color: "var(--text)" }}>
                {"\n                    After half the season:"}
                <br />
                <br />
                {"\n\n                    ➡️ The "}
                <strong style={{ color: "var(--text)" }}>
                  {"Top 3 Rising Aces teams"}
                </strong>
                {" may challenge\n                    "}
                <strong style={{ color: "var(--text)" }}>
                  {"ANY GOAT team — ONCE."}
                </strong>
                <br />
                <br />
                <span className={"twist-win"}>
                  {"Win it → Boost your points + reopen your path to the top."}
                </span>
              </div>
            </div>

            <div className={"twist-card"}>
              <div className={"twist-badge twist-goat"}>
                {"🐐 GOAT TEAMS — RECLAIM RULE"}
              </div>
              <div className={"twist-content"} style={{ color: "var(--text)" }}>
                {
                  "\n                    If a GOAT team loses their spot due to a challenge match:"
                }
                <br />
                <br />
                {"\n\n                    ➡️ They get "}
                <strong style={{ color: "var(--text)" }}>
                  {"ONE challenge"}
                </strong>
                {" to reclaim their place."}
                <br />
                <br />
                <span className={"twist-win"}>
                  {"High-risk. High-reward. High drama."}
                </span>
              </div>
            </div>
          </div>
        </section>

        <footer className={"footer"}>
          {"\n        🎾 TRIACE 2026 — Presented by Prosper Open\n    "}
        </footer>
      </main>
    </>
  );
}
