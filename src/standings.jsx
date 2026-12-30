import React from "react";
import css from "./standings.css";
import mount from "./standings.js";
import SinglesDays from "./SinglesDays";
import { isTriace2 } from "./roster";
export default function Pagestandings() {
  const [matches, setMatches] = React.useState(null);
  React.useLayoutEffect(() => {
    document.title = "TriAce 2026 – Standings";
    mount(setMatches);
  }, []);
  return (
    <>
      <style>{css}</style>

      <main className="container">
        <div className="page-title">
          <small>Group rankings</small>
          <h1>Standings</h1>
        </div>
        <div id={"standings"} className={"tab-content active"}>
          <div className={"groups-container"}>
            <section
              className={"card"}
              style={{ borderTop: "4px solid var(--groupA)" }}
            >
              <h2>
                <span className={"group-badge a"}>{"GROUP A"}</span>
                {" Standings"}
              </h2>
              <div className={"table-container"}>
                <table className={"standings-table responsive-table"}>
                  <thead>
                    <tr>
                      <th>{"#"}</th>
                      <th style={{ textAlign: "left" }}>{"Team"}</th>
                      <th>{"M"}</th>
                      <th>{"W"}</th>
                      <th>{"L"}</th>
                      <th>{"Game +/-"}</th>
                      <th>{"Singles +/-"}</th>
                      <th>{"Pts"}</th>
                    </tr>
                  </thead>
                  <tbody id={"standingsBodyA"}>
                    <tr>
                      <td
                        colSpan={"8"}
                        style={{ textAlign: "center", color: "var(--muted)" }}
                      >
                        {"Loading..."}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className={"hint"}>
                {
                  "Ranking: Match Points, Game Difference (+ doubles bonus), Singles Game Difference, Head-to-Head."
                }
              </p>
            </section>
            <section
              className={"card"}
              style={{ borderTop: "4px solid var(--groupB)" }}
            >
              <h2>
                <span className={"group-badge b"}>{"GROUP B"}</span>
                {" Standings"}
              </h2>
              <div className={"table-container"}>
                <table className={"standings-table responsive-table"}>
                  <thead>
                    <tr>
                      <th>{"#"}</th>
                      <th style={{ textAlign: "left" }}>{"Team"}</th>
                      <th>{"M"}</th>
                      <th>{"W"}</th>
                      <th>{"L"}</th>
                      <th>{"Game +/-"}</th>
                      <th>{"Singles +/-"}</th>
                      <th>{"Pts"}</th>
                    </tr>
                  </thead>
                  <tbody id={"standingsBodyB"}>
                    <tr>
                      <td
                        colSpan={"8"}
                        style={{ textAlign: "center", color: "var(--muted)" }}
                      >
                        {"Loading..."}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className={"hint"}>
                {
                  "Ranking: Match Points, Game Difference (+ doubles bonus), Singles Game Difference, Head-to-Head."
                }
              </p>
            </section>
          </div>
        </div>
        {isTriace2 && <SinglesDays matches={matches} />}
        <div id={"scoring"} className={"tab-content"}>
          <section className={"card access-card"}>
            <h2>{"🔒 Score Entry Access"}</h2>
            <div className={"access-controls"} style={{ margin: ".5rem 0" }}>
              <input
                type={"password"}
                id={"accessCode"}
                placeholder={"Enter team password"}
                className={"access-input"}
              />
              <button className={"btn"} id={"unlockBtn"}>
                {"Unlock Scoring"}
              </button>
            </div>
            <p className={"hint"}>
              {"Team captains: enter your team's unique password."}
            </p>
          </section>
          <section id={"scoringForm"} className={"card scoring-card hidden"}>
            <div className={"card-header"}>
              <h2>
                {"📝 Quick Score Entry "}
                <span className={"team-badge"} id={"loggedTeamBadge"} />
              </h2>
              <div className={"tools"}>
                <button className={"btn secondary"} id={"lockBtn"}>
                  {"🔒 Lock"}
                </button>
              </div>
            </div>
            <div className={"parser-section"}>
              <textarea
                id={"scoreInput"}
                className={"parser-textarea"}
                placeholder={
                  "Paste match results here...\n\nExample:\nA1 vs A2\nD1: Yogesh/Dinkar vs Prashant/Vinoth 4-2, 4-1, 4-3(10-8) (won) A1\nD2: Sudarshan/Yogesh vs Vamsi/Prashant 4-0, 4-2, 4-1 (won) A1"
                }
              />
              <div className={"preview-section"}>
                <h3>{"📋 Preview"}</h3>
                <div id={"previewContent"} className={"preview-empty"}>
                  {"Enter scores above to see preview"}
                </div>
              </div>
              <div className={"format-help"}>
                <h4>{"📖 Format Guide"}</h4>
                <pre>
                  {
                    "Line 1: TEAM1 vs TEAM2 (e.g., A1 vs A2)\nThen each court:\nD1: Player1/Player2 vs Player3/Player4 4-2, 4-1, 4-0 (won) WINNER\nD2: Player5/Player6 vs Player7/Player8 4-3(10-8), 4-2, 4-1 (won) WINNER\n\n• Tiebreaks: 4-3(10-8) means score 4-3 with tiebreak 10-8\n• Teams: A1-A9 (Group A), B1-B9 (Group B)"
                  }
                </pre>
              </div>
            </div>
            <div className={"form-actions"}>
              <button className={"btn success"} id={"submitBtn"}>
                {"💾 Save Match"}
              </button>
              <button className={"btn ghost"} id={"clearInputBtn"}>
                {"🗑️ Clear"}
              </button>
            </div>
          </section>
        </div>
        <div id={"history"} className={"tab-content"}>
          <section className={"card"}>
            <h2>{"Results"}</h2>
            <div className={"table-container"}>
              <table className={"responsive-table"}>
                <thead>
                  <tr>
                    <th>{"#"}</th>
                    <th>{"Teams"}</th>
                    <th>{"Score"}</th>
                    <th>{"Winner"}</th>
                    <th>{"Details"}</th>
                    <th>{"Date"}</th>
                  </tr>
                </thead>
                <tbody id={"historyBody"}>
                  <tr>
                    <td
                      colSpan={"6"}
                      style={{ textAlign: "center", color: "var(--muted)" }}
                    >
                      {"Loading..."}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>
        <div id={"teams"} className={"tab-content"}>
          <div className={"groups-container"}>
            <section
              className={"card"}
              style={{ borderTop: "4px solid var(--groupA)" }}
            >
              <h2>
                <span className={"group-badge a"}>{"GROUP A"}</span>
                {" Teams"}
              </h2>
              <div className={"team-list"} id={"teamListA"} />
            </section>
            <section
              className={"card"}
              style={{ borderTop: "4px solid var(--groupB)" }}
            >
              <h2>
                <span className={"group-badge b"}>{"GROUP B"}</span>
                {" Teams"}
              </h2>
              <div className={"team-list"} id={"teamListB"} />
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
