import React from "react";

export const Icon = ({ children }) => (
  <span className="icon" aria-hidden="true">
    {children}
  </span>
);
export const nth = ["", "1st", "2nd", "3rd", "4th", "5th", "6th"];
// A finishing position, such as 2nd in Group A.
const Game = ({ name, children }) => (
  <div className="game">
    <small>{name}</small>
    {children}
  </div>
);
// One side of a match: a finishing position, or the winner of an earlier match.
// state fills in real teams and results once they exist.
function Side({ state, slot, index, group, place, from, bye }) {
  const team = state?.teams[slot][index];
  const result = state?.saved[slot];
  const wins = result?.lines.filter((l) => l.winnerTeamNum === index + 1).length;
  const won = result && result.win === "Team " + team;
  const classes = ["seat"];
  if (!group && !team) classes.push("winner");
  if (bye && !result) classes.push("bye");
  if (result) classes.push(won ? "won" : "lost");
  return (
    <span className={classes.join(" ")}>
      {(team || group) && (
        <i className={"group-" + (team?.[0] || group)}>{team || group}</i>
      )}
      {!group && !team && "Winner " + from}
      {group && (team ? <em>{nth[place]}</em> : nth[place])}
      {result && <b className="wins">{wins}</b>}
    </span>
  );
}
function Bracket({ icon, name, places, first, tone, state }) {
  const side = (stage, index) => ({ state, slot: tone + "-" + stage, index });
  const champion = state?.saved[tone + "-f"]?.win.slice(5);
  return (
    <article className={"tier " + tone}>
      <header>
        <h3>
          <Icon>{icon}</Icon> {name}
        </h3>
        <p>{places} from each group</p>
      </header>
      <div className="bracket">
        <h4>First round</h4>
        <h4>Semifinals</h4>
        <h4>Final</h4>
        <div className="stage first-round">
          <Game name="Match 1">
            <Side {...side("m1", 0)} group="A" place={first + 2} />
            <Side {...side("m1", 1)} group="B" place={first + 1} />
          </Game>
          <Game name="Match 2">
            <Side {...side("m2", 0)} group="A" place={first + 1} />
            <Side {...side("m2", 1)} group="B" place={first + 2} />
          </Game>
        </div>
        <div className="stage semis">
          <Game name="Semi 1">
            <Side {...side("s1", 0)} group="A" place={first} bye />
            <Side {...side("s1", 1)} from="M1" />
          </Game>
          <Game name="Semi 2">
            <Side {...side("s2", 0)} group="B" place={first} bye />
            <Side {...side("s2", 1)} from="M2" />
          </Game>
        </div>
        <div className="stage final">
          <div className="game">
            <span className="trophy" aria-hidden="true">
              🏆
            </span>
            <Side {...side("f", 0)} from="S1" />
            <Side {...side("f", 1)} from="S2" />
          </div>
        </div>
      </div>
      <p className={champion ? "champion" : "note"}>
        {champion ? (
          <>
            🏆 {champion} wins {name}!
          </>
        ) : (
          <>
            <Icon>⭐</Icon> {nth[first]} in each group skips the first round.
          </>
        )}
      </p>
    </article>
  );
}

export const Tiers = ({ state }) => (
  <>
    <Bracket
      icon="🐐"
      name="GOAT"
      places="1st, 2nd and 3rd"
      first={1}
      tone="goat"
      state={state}
    />
    <Bracket
      icon="🚀"
      name="Rising Aces"
      places="4th, 5th and 6th"
      first={4}
      tone="aces"
      state={state}
    />
  </>
);
