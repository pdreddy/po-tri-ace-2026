import { isTriace2 } from "./roster";
import React from "react";
import css from "./teams.css";
import mount from "./teams.js";
export default function Pageteams() {
  React.useLayoutEffect(() => {
    document.title = "TriAce 2026 – Teams";
    mount();
  }, []);
  return (
    <>
      <style>{css}</style>

      <main className="container">
        <div className="page-title">
          <small>Team directory</small>
          <h1>Teams</h1>
        </div>
        <div id={"standings"} className={"tab-content"}>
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
                      <th>{"GF"}</th>
                      <th>{"GA"}</th>
                      <th>{"+/-"}</th>
                      <th>{"Pts"}</th>
                    </tr>
                  </thead>
                  <tbody id={"standingsBodyA"}>
                    <tr>
                      <td
                        colSpan={"9"}
                        style={{ textAlign: "center", color: "var(--muted)" }}
                      >
                        {"Loading..."}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className={"hint"}>{"Win = 3 pts."}</p>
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
                      <th>{"GF"}</th>
                      <th>{"GA"}</th>
                      <th>{"+/-"}</th>
                      <th>{"Pts"}</th>
                    </tr>
                  </thead>
                  <tbody id={"standingsBodyB"}>
                    <tr>
                      <td
                        colSpan={"9"}
                        style={{ textAlign: "center", color: "var(--muted)" }}
                      >
                        {"Loading..."}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className={"hint"}>{"Win = 3 pts."}</p>
            </section>
          </div>
        </div>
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
        <div id={"teams"} className={"tab-content active"}>
          <section
            className={"card"}
            style={{
              background: "var(--surface)",
              border: "2px solid var(--accent)",
              textAlign: "center",
              padding: "1rem",
            }}
          >
            <div
              id={"adminLockControls"}
              style={{
                display: "flex",
                gap: ".6rem",
                justifyContent: "center",
                alignItems: "center",
                flexWrap: "wrap",
              }}
            >
              <input
                type={"password"}
                id={"adminAccessCode"}
                placeholder={"Team password"}
                aria-label="Team password"
                className={"access-input"}
                style={{ minWidth: "200px" }}
              />
              <button className={"btn"} id={"unlockAdminBtn"}>
                {"Edit my team"}
              </button>
              <p className="edit-hint">
                Captains can update balls and fees for their own team only.
              </p>
            </div>
            <div
              id={"adminUnlockControls"}
              className={"hidden"}
              style={{
                display: "flex",
                gap: ".6rem",
                justifyContent: "center",
                alignItems: "center",
                flexWrap: "wrap",
              }}
            >
              <span
                id="editModeLabel"
                style={{ fontWeight: "700", color: "var(--groupA)" }}
              />
              <button className={"btn secondary"} id={"lockAdminBtn"}>
                {"🔒 Lock"}
              </button>
            </div>
          </section>

          <div className={"groups-container"}>
            <section
              className={"card"}
              style={{ borderTop: "4px solid var(--groupA)" }}
            >
              <h2>
                <span className={"group-badge a"}>{"GROUP A"}</span>
                {" Teams"}
              </h2>
              {isTriace2 && (
                <p className="roster-summary">
                  9 teams · Reported average 14.8 ·{" "}
                  <a href="schedule.html">Open schedule</a>
                </p>
              )}
              <div className={"table-container"}>
                <table className={"responsive-table"}>
                  <thead>
                    <tr>
                      <th>{"#"}</th>
                      <th style={{ textAlign: "left" }}>{"Team"}</th>
                      <th style={{ textAlign: "left" }}>{"Players"}</th>
                      <th>{"Balls Collected"}</th>
                      <th>{"Fees Status"}</th>
                    </tr>
                  </thead>
                  <tbody id={"teamTableA"} />
                </table>
              </div>
            </section>
            <section
              className={"card"}
              style={{ borderTop: "4px solid var(--groupB)" }}
            >
              <h2>
                <span className={"group-badge b"}>{"GROUP B"}</span>
                {" Teams"}
              </h2>
              {isTriace2 && (
                <p className="roster-summary">
                  9 teams · Reported average 14.9 ·{" "}
                  <a href="schedule-b.html">Open schedule</a>
                </p>
              )}
              <div className={"table-container"}>
                <table className={"responsive-table"}>
                  <thead>
                    <tr>
                      <th>{"#"}</th>
                      <th style={{ textAlign: "left" }}>{"Team"}</th>
                      <th style={{ textAlign: "left" }}>{"Players"}</th>
                      <th>{"Balls Collected"}</th>
                      <th>{"Fees Status"}</th>
                    </tr>
                  </thead>
                  <tbody id={"teamTableB"} />
                </table>
              </div>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
