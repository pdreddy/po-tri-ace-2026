import {hosted,role} from "./store";
import BulkEntry from "./BulkEntry";
import PlayerPicker from "./PlayerPicker";
import { isTriace2 } from "./roster";
import React from "react";
import css from "./scoring.css";
import mount from "./scoring.js";
export default function Pagescoring() {
  const [bulk, setBulk] = React.useState(
    isTriace2 && (!hosted||role==="ADMIN") && new URLSearchParams(location.search).has("edit"),
  );
  React.useLayoutEffect(() => {
    document.title = "TriAce 2026 – Score Entry";
    mount(); if(hosted) document.getElementById("unlockBtn").click()
  }, []);
  return (
    <>
      <style>{css}</style>

      <main className={"score-container"}>
        <div className="page-title">
          <small>Submit a result</small>
          <h1>Score entry</h1>
        </div>
        {isTriace2 && (!hosted||role==="ADMIN") && (
          <div className="entry-tabs">
            <button
              aria-pressed={!bulk}
              onClick={() => setBulk(false)}
            >
              Single match
            </button>
            <button
              aria-pressed={bulk}
              onClick={() => {
                if (!bulk && !hosted) document.getElementById("lockBtn").click();
                setBulk(true);
              }}
            >
              Bulk Entry · Admin
            </button>
          </div>
        )}
        {bulk && <BulkEntry />}
        <div hidden={bulk}>
          <div id={"accessSection"}>
            <div className={"access-box"}>
              <div className={"access-title"}>
                <span>{"Unlock with your team password"}</span>
              </div>
              <div className={"access-form"}>
                <input
                  type={"password"}
                  id={"passwordInput"}
                  className={"password-input"}
                  placeholder={"Enter team password"}
                  aria-label="Team password"
                />
                <button className={"unlock-btn"} id={"unlockBtn"}>
                  {"Unlock Scoring"}
                </button>
              </div>
              <div className={"access-hint"}>
                <strong>{"Team captains:"}</strong>
                {" enter your team's unique password.\n            "}
              </div>
            </div>
          </div>

          <div id={"entrySection"} className={"hidden entry-section"}>
            <div className={"entry-header"}>
              <div className={"entry-title"}>
                <span style={{ fontSize: "1.75rem" }}>{"📝"}</span>
                <div>
                  <h2>{"Quick Score Entry"}</h2>
                  <span className={"team-badge"} id={"teamBadge"} />
                </div>
              </div>
              <button className={"lock-btn"} id={"lockBtn"}>
                {"🔒 Lock"}
              </button>
            </div>

            {isTriace2 ? (
              <div className="scoring-box">
                <strong>🎾 Lineup</strong>
                <ul>
                  <li>D1: any two players</li>
                  <li>D2: the third player with either D1 player</li>
                  <li>S1: the player who sat out D2</li>
                </ul>
                <strong>📊 Points</strong>
                <ul>
                  <li>3–0 win: +3, and −3 for the other team</li>
                  <li>2–1 win: +1, and −1 for the other team</li>
                  <li>
                    Ties: game difference (straight-set doubles add 5), then
                    singles game difference. A deciding 10-point tiebreak
                    counts as no games.
                  </li>
                </ul>
              </div>
            ) : (
            <div className={"scoring-box"}>
              <strong>{"📊 TriAce Scoring System:"}</strong>
              <br />
              {
                "\n            • 3-0 win: +3 pts | 3-1 win: +2 pts | 3-2 win: +1 pt"
              }
              <br />
              {
                "\n            • Game Difference (2nd tiebreaker) + 5 bonus games for D1/D2 straight sets (2-0)"
              }
              <br />
              {
                "\n            • Singles Game Difference (3rd tiebreaker)\n        "
              }
            </div>
            )}

            <div
              id={"deleteCard"}
              className={"undo-card"}
              style={{ display: "none" }}
            >
              <div className={"undo-content"}>
                <div className={"undo-text"}>
                  <div className={"undo-label"}>
                    {"🗑️ Delete Last Submitted Match (Admin Only)"}
                  </div>
                  <div className={"undo-info"} id={"deleteInfo"} />
                </div>
                <button
                  className={"undo-btn"}
                  onClick={() => window.deleteLast()}
                >
                  {"🗑️ Delete Last Result"}
                </button>
              </div>
            </div>

            <div className={"form-card"}>
              {isTriace2 && <PlayerPicker />}
              <div style={{ marginBottom: "1rem" }}>
                <label
                  htmlFor={"scoreText"}
                  style={{
                    display: "block",
                    fontWeight: "700",
                    color: "#1a202c",
                    marginBottom: "0.5rem",
                    fontSize: "1rem",
                  }}
                >
                  {
                    "\n                    📝 Enter Match Results\n                "
                  }
                </label>
                <textarea
                  id={"scoreText"}
                  className={"score-textarea"}
                  placeholder={
                    isTriace2
                      ? "A2 vs A9\nD1: Durga/Srinath vs Vikas/Vinod: 4-2,2-4,1-0(10-7)\nD2: Satish/Srinath vs Sivaji/Vinod: 4-1,4-2\nS1: Durga vs Vikas: 6-8"
                      : "A1 vs A2\nS1: P1 vs P2 1-0(8-2) (won) A1\nS2: P2 vs P3 0-1(5-8) (won) A2\nD1: P1/P3 vs P1/P2 4-0,2-4,1-0 (won) A1"
                  }
                />
              </div>

              <div className={"section-box"} style={{ marginTop: "1.5rem" }}>
                <div className={"section-title"}>
                  <span>{"👁️"}</span>
                  <span>{"Live Preview"}</span>
                </div>
                <div id={"preview"} className={"preview-content"}>
                  {"Enter scores above to see preview"}
                </div>
              </div>

              <div className={"action-btns"}>
                <button className={"btn-save"} id={"saveBtn"}>
                  {"💾 Save Match"}
                </button>
                <button className={"btn-clear"} id={"clearBtn"}>
                  {"🗑️ Clear"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
