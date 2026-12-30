import React from "react";
import css from "./history.css";
import mount from "./history.js";
export default function Pagehistory() {
  const stage = React.useRef("regular");
  React.useLayoutEffect(() => {
    document.title = "TriAce 2026 – Tournament Scorecard";
    mount(stage);
  }, []);
  return (
    <>
      <style>{css}</style>

      <main className={"container"}>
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
              <p className={"hint"}>
                {"Top 3 teams (highlighted) advance. Win = 3 pts."}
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
              <p className={"hint"}>
                {"Top 3 teams (highlighted) advance. Win = 3 pts."}
              </p>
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
        <div id={"history"} className={"tab-content active"}>
          <section className={"card"}>
            <h2>{"📜 Match History"}</h2>
            <div className={"table-container"}>
              <table className={"responsive-table"} id={"historyTable"}>
                <thead id={"historyTableHead"}>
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
          <section className={"card access-card"} id={"adminAccessCard"}>
            <h2>{"🔐 Admin Access"}</h2>
            <div className={"access-controls"} style={{ margin: ".5rem 0" }}>
              <input
                type={"password"}
                id={"adminAccessCode"}
                placeholder={"Enter admin password"}
                className={"access-input"}
              />
              <button className={"btn"} id={"adminUnlockBtn"}>
                {"Unlock Admin"}
              </button>
              <button className={"btn secondary hidden"} id={"adminLockBtn"}>
                {"Lock Admin"}
              </button>
            </div>
            <p className={"access-status"} id={"adminAccessStatus"}>
              {"Admin tools are locked."}
            </p>
          </section>
          <section id={"adminPanel"} className={"card admin-panel hidden"}>
            <h2>{"🛠️ Admin: History Editor"}</h2>
            <p className={"hint"}>
              {
                "Admins can load any match record, update fields, and save changes directly to the database."
              }
            </p>
            <div className={"admin-grid"}>
              <div>
                <label htmlFor={"adminMatchSelect"}>{"Match Record"}</label>
                <select id={"adminMatchSelect"} className={"admin-select"}>
                  <option value={""}>{"Loading..."}</option>
                </select>
                <div className={"admin-meta"} id={"adminMatchMeta"}>
                  {"Select a record to view details."}
                </div>
                <div className={"admin-actions"}>
                  <button className={"btn secondary"} id={"adminLoadBtn"}>
                    {"Load JSON"}
                  </button>
                  <button className={"btn ghost"} id={"adminCopyBtn"}>
                    {"Copy JSON"}
                  </button>
                  <button className={"btn"} id={"adminSaveBtn"}>
                    {"Save Changes"}
                  </button>
                  <button className={"btn-delete"} id={"adminDeleteBtn"}>
                    {"Delete Record"}
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor={"adminJson"}>{"Editable JSON"}</label>
                <textarea
                  id={"adminJson"}
                  className={"admin-textarea"}
                  placeholder={"Load a match record to edit its JSON."}
                />
                <div className={"admin-meta"}>
                  {
                    "Required: t1, t2, g1, g2, win, ts, s1, s2 (lines optional)."
                  }
                </div>
              </div>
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
