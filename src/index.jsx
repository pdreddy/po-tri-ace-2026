import React from "react";
import css from "./index.css";

export default function Pageindex() {
  const stage = React.useRef("regular");
  React.useLayoutEffect(() => {
    document.title = "TriAce 2026 – Home";
  }, []);
  return (
    <>
      <style>{css}</style>

      <main className={"container"}>
        <section className={"page-header"}>
          <h1>{"🎾 TRIACE 2026"}</h1>
          <p>{"18 Teams · 2 Groups · Round Robin · Playoffs"}</p>
        </section>
        <section className={"card"} style={{ textAlign: "center" }}>
          <p
            style={{
              maxWidth: "800px",
              margin: "0 auto",
              color: "var(--muted)",
              lineHeight: "1.7",
              fontSize: "1rem",
            }}
          >
            {
              "\n            TriAce returns with a bigger, bolder tournament format. Two massive groups with nine powerhouse teams each.\n            Whether you're chasing "
            }
            <strong style={{ color: "var(--bg1)" }}>{"GOAT Tier glory"}</strong>
            {" or rising through the\n            "}
            <strong style={{ color: "var(--groupA)" }}>
              {"Rising Aces Division"}
            </strong>
            {",\n            every point matters.\n        "}
          </p>
          <div className={"stats"}>
            <div className={"stat-box"}>
              <div className={"stat-num"}>{"18"}</div>
              <div className={"stat-lbl"}>{"Teams"}</div>
            </div>
            <div className={"stat-box"}>
              <div className={"stat-num"}>{"2"}</div>
              <div className={"stat-lbl"}>{"Groups"}</div>
            </div>
            <div className={"stat-box"}>
              <div className={"stat-num"}>{"∞"}</div>
              <div className={"stat-lbl"}>{"Drama"}</div>
            </div>
          </div>
        </section>

        <section style={{ marginTop: "2rem" }}>
          <h2 className={"section-title"}>{"Quick Access"}</h2>
          <div className={"grid"}>
            <a href={"rules.html"} className={"card link-card"}>
              <div className={"card-head"}>
                <span className={"card-emoji"}>{"📋"}</span>
                <div className={"card-title"}>{"Tournament Rules"}</div>
              </div>
              <div className={"val"}>
                {"View complete rules, format, and competition structure"}
              </div>
            </a>
            <a href={"teams.html"} className={"card link-card"}>
              <div className={"card-head"}>
                <span className={"card-emoji"}>{"👥"}</span>
                <div className={"card-title"}>{"Teams"}</div>
              </div>
              <div className={"val"}>
                {"See all 18 teams across both groups"}
              </div>
            </a>
            <a href={"schedule.html"} className={"card link-card"}>
              <div className={"card-head"}>
                <span className={"card-emoji"}>{"📅"}</span>
                <div className={"card-title"}>{"Schedule"}</div>
              </div>
              <div className={"val"}>
                {"Match schedules and weekly fixtures"}
              </div>
            </a>
            <a href={"standings.html"} className={"card link-card"}>
              <div className={"card-head"}>
                <span className={"card-emoji"}>{"📊"}</span>
                <div className={"card-title"}>{"Standings"}</div>
              </div>
              <div className={"val"}>
                {"Live standings, scores, and match history"}
              </div>
            </a>
          </div>
        </section>

        <section style={{ marginTop: "2rem" }}>
          <h2 className={"section-title"}>{"Tournament Highlights"}</h2>
          <div className={"grid"}>
            <article className={"card"}>
              <div className={"card-head"}>
                <span className={"card-emoji"}>{"🏆"}</span>
                <div className={"card-title"}>{"GOAT TIER"}</div>
              </div>
              <div className={"val"}>
                {
                  "Top 3 teams from each group compete for the ultimate championship through IPL-style playoffs"
                }
              </div>
            </article>
            <article className={"card"}>
              <div className={"card-head"}>
                <span className={"card-emoji"}>{"🚀"}</span>
                <div className={"card-title"}>{"RISING ACES"}</div>
              </div>
              <div className={"val"}>
                {
                  "Teams 4-6 from each group battle for the Rising Aces Division title"
                }
              </div>
            </article>
            <article className={"card"}>
              <div className={"card-head"}>
                <span className={"card-emoji"}>{"🌀"}</span>
                <div className={"card-title"}>{"THE TWIST"}</div>
              </div>
              <div className={"val"}>
                {
                  "Top Rising Aces teams get ONE chance to challenge GOAT teams mid-season!"
                }
              </div>
            </article>
          </div>
        </section>

        <footer className={"footer"}>
          {"\n        🎾 TRIACE 2026 — Presented by Prosper Open\n    "}
        </footer>
      </main>
    </>
  );
}
