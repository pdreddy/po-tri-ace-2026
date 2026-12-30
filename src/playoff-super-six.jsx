import { isTriace2 } from "./roster";
import React from "react";
import css from "./playoff-super-six.css";
import mount from "./playoff-super-six.js";
export default function Pageplayoffsupersix() {
  const stage = React.useRef("regular");
  React.useLayoutEffect(() => {
    document.title = "TriAce 2026 – Super Six Schedule";
    mount(stage);
  }, []);
  return (
    <>
      <style>{css}</style>

      <main className={"container"}>
        <section className={"page-header"}>
          <h1>{"🏆 PLAYOFFS — SUPER SIX SCHEDULE"}</h1>
          <p>{"GOAT and Rising Aces standings"}</p>
        </section>
        <div className={"sub-tabs"}>
          <a className={"sub-tab"} href={"schedule.html"}>
            {"Group A Schedule"}
          </a>
          <a className={"sub-tab"} href={"schedule-b.html"}>
            {"Group B Schedule"}
          </a>
          <a className={"sub-tab active"} href={"playoff-super-six.html"}>
            {"Playoff: Super Six Schedule"}
          </a>
        </div>
        <section className={"scoring-formula"}>
          <div className={"formula-section"}>
            <div className={"formula-title"}>
              {"📊 Scoring System & Ranking"}
            </div>
            <div className={"formula-grid"}>
              <div className={"formula-box"}>
                <div className={"formula-number"}>{"1️⃣"}</div>
                <div className={"formula-label"}>{"Match Result Points"}</div>
                <div className={"formula-detail"}>
                  <div>
                    {"3–0 win: "}
                    <strong>{"+3 pts"}</strong>
                  </div>
                  <div>
                    {"3–1 win: "}
                    <strong>{"+2 pts"}</strong>
                  </div>
                  <div>
                    {"3–2 win: "}
                    <strong>{"+1 pt"}</strong>
                  </div>
                  <div
                    style={{
                      fontSize: "0.8rem",
                      color: "#64748b",
                      marginTop: "0.5rem",
                    }}
                  >
                    {"Bigger win = more points"}
                  </div>
                </div>
              </div>

              <div className={"formula-box"}>
                <div className={"formula-number"}>{"2️⃣"}</div>
                <div className={"formula-label"}>{"Game Difference"}</div>
                <div className={"formula-detail"}>
                  <div>{"Base: Game margin (8–1 = +7)"}</div>
                  <div>{"Bonus: D1/D2 straight (2–0) = +5"}</div>
                  <div
                    style={{
                      fontSize: "0.8rem",
                      color: "#64748b",
                      marginTop: "0.5rem",
                    }}
                  >
                    {"D3: No bonus (excluded)"}
                  </div>
                </div>
              </div>

              <div className={"formula-box"}>
                <div className={"formula-number"}>{"3️⃣"}</div>
                <div className={"formula-label"}>{"Singles Game Diff"}</div>
                <div className={"formula-detail"}>
                  <div>{"Count S1 + S2 games"}</div>
                  <div>{"Used only if tied"}</div>
                  <div
                    style={{
                      fontSize: "0.8rem",
                      color: "#64748b",
                      marginTop: "0.5rem",
                    }}
                  >
                    {"3rd tiebreaker"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className={"standings-grid"}>
          <article className={"standings-card"}>
            <h2>{"🐐 GOAT TIER — Super Six Standings"}</h2>
            <table className={"standings-table"}>
              <thead>
                <tr>
                  <th>{"#"}</th>
                  <th>{"Team"}</th>
                  <th>{"M"}</th>
                  <th>{"W"}</th>
                  <th>{"L"}</th>
                  <th>{"Match Pts"}</th>
                  <th>
                    {"Game Diff"}
                    <br />
                    <span style={{ fontSize: "0.75rem", fontWeight: "400" }}>
                      {"(base + bonus)"}
                    </span>
                  </th>
                  <th>{"Singles +/-"}</th>
                  <th>{"Total Pts"}</th>
                </tr>
              </thead>
              <tbody id={"goatStandingsBody"}>
                <tr>
                  <td
                    colSpan={"9"}
                    style={{ color: "#64748b", padding: "1rem" }}
                  >
                    {"Loading..."}
                  </td>
                </tr>
              </tbody>
            </table>
            <p
              className={"standings-hint"}
              style={{
                marginTop: "1rem",
                padding: "0.75rem",
                background: "#e0f2fe",
                borderLeft: "3px solid #0ea5e9",
                borderRadius: "6px",
              }}
            >
              <strong>{"Ranking Priority:"}</strong>
              {
                " Team is ranked by: 1️⃣ Match Points → 2️⃣ Game Difference (incl. bonus) → 3️⃣ Singles Game Difference → 4️⃣ Head-to-Head"
              }
            </p>
          </article>
          <article className={"standings-card"}>
            <h2>{"🔥 RISING ACES — Super Six Standings"}</h2>
            <table className={"standings-table"}>
              <thead>
                <tr>
                  <th>{"#"}</th>
                  <th>{"Team"}</th>
                  <th>{"M"}</th>
                  <th>{"W"}</th>
                  <th>{"L"}</th>
                  <th>{"Match Pts"}</th>
                  <th>
                    {"Game Diff"}
                    <br />
                    <span style={{ fontSize: "0.75rem", fontWeight: "400" }}>
                      {"(base + bonus)"}
                    </span>
                  </th>
                  <th>{"Singles +/-"}</th>
                  <th>{"Total Pts"}</th>
                </tr>
              </thead>
              <tbody id={"risingStandingsBody"}>
                <tr>
                  <td
                    colSpan={"9"}
                    style={{ color: "#64748b", padding: "1rem" }}
                  >
                    {"Loading..."}
                  </td>
                </tr>
              </tbody>
            </table>
            <p
              className={"standings-hint"}
              style={{
                marginTop: "1rem",
                padding: "0.75rem",
                background: "#e0f2fe",
                borderLeft: "3px solid #0ea5e9",
                borderRadius: "6px",
              }}
            >
              <strong>{"Ranking Priority:"}</strong>
              {
                " Team is ranked by: 1️⃣ Match Points → 2️⃣ Game Difference (incl. bonus) → 3️⃣ Singles Game Difference → 4️⃣ Head-to-Head"
              }
            </p>
          </article>
        </section>
        {isTriace2 ? (
          <section className="card">
            Super Six dates and matchups are pending.
          </section>
        ) : (
          <>
            <section className={"week"}>
              <div className={"week-header"}>{"📅 APRIL 10 — WEEK 1"}</div>
              <div className={"grid"}>
                <article className={"tier-card"}>
                  <div className={"tier-title rising-title"}>
                    {"🔥 RISING ACES"}
                  </div>
                  <div className={"match"}>
                    <div className={"team"}>
                      {"Sreekanth B / Uday P / Sashi R"}
                    </div>
                    <div className={"vs"}>{"VS"}</div>
                    <div className={"team"}>{"Vinod A / Raj K / Krishna"}</div>
                  </div>
                  <div className={"match"}>
                    <div className={"team"}>{"Hari / Ram / Satish"}</div>
                    <div className={"vs"}>{"VS"}</div>
                    <div className={"team"}>
                      {"Narayan P / Ratnesh / Jay S"}
                    </div>
                  </div>
                  <div className={"match"}>
                    <div className={"team"}>{"Sandeep G / Damu / Raj C"}</div>
                    <div className={"vs"}>{"VS"}</div>
                    <div className={"team"}>{"Avinash / Bharat / Sridhar"}</div>
                  </div>
                </article>
                <article className={"tier-card"}>
                  <div className={"tier-title goat-title"}>
                    {"🐐 GOAT TIER"}
                  </div>
                  <div className={"match"}>
                    <div className={"team"}>
                      {"Yogesh / Dinkar / Sudharshan"}
                    </div>
                    <div className={"vs"}>{"VS"}</div>
                    <div className={"team"}>{"Manish / Biju / Ritesh"}</div>
                  </div>
                  <div className={"match"}>
                    <div className={"team"}>{"Prashanth / Vinoth / Vamsi"}</div>
                    <div className={"vs"}>{"VS"}</div>
                    <div className={"team"}>{"Kalyan / Kalam / Uday"}</div>
                  </div>
                  <div className={"match"}>
                    <div className={"team"}>{"Sudhakar / Dinesh / Uma"}</div>
                    <div className={"vs"}>{"VS"}</div>
                    <div className={"team"}>
                      {"Kailas / Raja M / Vivek Reddy"}
                    </div>
                  </div>
                </article>
              </div>
            </section>
            <section className={"week"}>
              <div className={"week-header"}>{"📅 APRIL 17 — WEEK 2"}</div>
              <div className={"grid"}>
                <article className={"tier-card"}>
                  <div className={"tier-title rising-title"}>
                    {"🔥 RISING ACES"}
                  </div>
                  <div className={"match"}>
                    <div className={"team"}>
                      {"Sreekanth B / Uday P / Sashi R"}
                    </div>
                    <div className={"vs"}>{"VS"}</div>
                    <div className={"team"}>
                      {"Narayan P / Ratnesh / Jay S"}
                    </div>
                  </div>
                  <div className={"match"}>
                    <div className={"team"}>{"Hari / Ram / Satish"}</div>
                    <div className={"vs"}>{"VS"}</div>
                    <div className={"team"}>{"Avinash / Bharat / Sridhar"}</div>
                  </div>
                  <div className={"match"}>
                    <div className={"team"}>{"Sandeep G / Damu / Raj C"}</div>
                    <div className={"vs"}>{"VS"}</div>
                    <div className={"team"}>{"Vinod A / Raj K / Krishna"}</div>
                  </div>
                </article>
                <article className={"tier-card"}>
                  <div className={"tier-title goat-title"}>
                    {"🐐 GOAT TIER"}
                  </div>
                  <div className={"match"}>
                    <div className={"team"}>
                      {"Yogesh / Dinkar / Sudharshan"}
                    </div>
                    <div className={"vs"}>{"VS"}</div>
                    <div className={"team"}>{"Kalyan / Kalam / Uday"}</div>
                  </div>
                  <div className={"match"}>
                    <div className={"team"}>{"Prashanth / Vinoth / Vamsi"}</div>
                    <div className={"vs"}>{"VS"}</div>
                    <div className={"team"}>
                      {"Kailas / Raja M / Vivek Reddy"}
                    </div>
                  </div>
                  <div className={"match"}>
                    <div className={"team"}>{"Sudhakar / Dinesh / Uma"}</div>
                    <div className={"vs"}>{"VS"}</div>
                    <div className={"team"}>{"Manish / Biju / Ritesh"}</div>
                  </div>
                </article>
              </div>
            </section>
            <section className={"week"}>
              <div className={"week-header"}>{"📅 APRIL 24 — WEEK 3"}</div>
              <div className={"grid"}>
                <article className={"tier-card"}>
                  <div className={"tier-title rising-title"}>
                    {"🔥 RISING ACES"}
                  </div>
                  <div className={"match"}>
                    <div className={"team"}>
                      {"Sreekanth B / Uday P / Sashi R"}
                    </div>
                    <div className={"vs"}>{"VS"}</div>
                    <div className={"team"}>{"Avinash / Bharat / Sridhar"}</div>
                  </div>
                  <div className={"match"}>
                    <div className={"team"}>{"Hari / Ram / Satish"}</div>
                    <div className={"vs"}>{"VS"}</div>
                    <div className={"team"}>{"Vinod A / Raj K / Krishna"}</div>
                  </div>
                  <div className={"match"}>
                    <div className={"team"}>{"Sandeep G / Damu / Raj C"}</div>
                    <div className={"vs"}>{"VS"}</div>
                    <div className={"team"}>
                      {"Narayan P / Ratnesh / Jay S"}
                    </div>
                  </div>
                </article>
                <article className={"tier-card"}>
                  <div className={"tier-title goat-title"}>
                    {"🐐 GOAT TIER"}
                  </div>
                  <div className={"match"}>
                    <div className={"team"}>
                      {"Yogesh / Dinkar / Sudharshan"}
                    </div>
                    <div className={"vs"}>{"VS"}</div>
                    <div className={"team"}>
                      {"Kailas / Raja M / Vivek Reddy"}
                    </div>
                  </div>
                  <div className={"match"}>
                    <div className={"team"}>{"Prashanth / Vinoth / Vamsi"}</div>
                    <div className={"vs"}>{"VS"}</div>
                    <div className={"team"}>{"Manish / Biju / Ritesh"}</div>
                  </div>
                  <div className={"match"}>
                    <div className={"team"}>{"Sudhakar / Dinesh / Uma"}</div>
                    <div className={"vs"}>{"VS"}</div>
                    <div className={"team"}>{"Kalyan / Kalam / Uday"}</div>
                  </div>
                </article>
              </div>
            </section>
          </>
        )}
        <footer className={"footer"}>
          {"\n        🎾 TRIACE 2026 — Presented by Prosper Open\n    "}
        </footer>
      </main>
    </>
  );
}
