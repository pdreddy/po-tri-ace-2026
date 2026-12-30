import React from "react";
import css from "./rules.css";

export default function Pagerules() {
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
              {"\n🎯 MATCH FORMAT           "}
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

        <footer className={"footer"}>
          {"\n        🎾 TRIACE 2026 — Presented by Prosper Open\n    "}
        </footer>
      </main>
    </>
  );
}
