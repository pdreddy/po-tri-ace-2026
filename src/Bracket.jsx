import React from "react";

export const Icon = ({ children }) => (
  <span className="icon" aria-hidden="true">
    {children}
  </span>
);
export const nth = ["", "1st", "2nd", "3rd", "4th", "5th", "6th"];
// A finishing position, such as 2nd in Group A.
// team is the team holding it, once results exist.
const Seat = ({ group, place, bye, seeds }) => {
  const team = seeds?.[group].teams[place - 1];
  return (
    <span className={bye ? "seat bye" : "seat"}>
      <i className={"group-" + group}>{team || group}</i>{" "}
      {team ? <em>{nth[place]}</em> : nth[place]}
    </span>
  );
};
const Game = ({ name, children }) => (
  <div className="game">
    <small>{name}</small>
    {children}
  </div>
);
const Winner = ({ children }) => (
  <span className="seat winner">Winner {children}</span>
);
// first is the best group position in the tier: 1 for GOAT, 4 for Rising Aces.
function Bracket({ icon, name, places, first, tone, seeds }) {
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
            <Seat group="A" place={first + 2} seeds={seeds} />
            <Seat group="B" place={first + 1} seeds={seeds} />
          </Game>
          <Game name="Match 2">
            <Seat group="A" place={first + 1} seeds={seeds} />
            <Seat group="B" place={first + 2} seeds={seeds} />
          </Game>
        </div>
        <div className="stage semis">
          <Game name="Semi 1">
            <Seat group="A" place={first} bye seeds={seeds} />
            <Winner>M1</Winner>
          </Game>
          <Game name="Semi 2">
            <Seat group="B" place={first} bye seeds={seeds} />
            <Winner>M2</Winner>
          </Game>
        </div>
        <div className="stage final">
          <div className="game">
            <span className="trophy" aria-hidden="true">
              🏆
            </span>
            <Winner>S1</Winner>
            <Winner>S2</Winner>
          </div>
        </div>
      </div>
      <p className="note">
        <Icon>⭐</Icon> {nth[first]} in each group skips the first round.
      </p>
    </article>
  );
}

export const Tiers = ({ seeds }) => (
  <>
    <Bracket
      icon="🐐"
      name="GOAT"
      places="1st, 2nd and 3rd"
      first={1}
      tone="goat"
      seeds={seeds}
    />
    <Bracket
      icon="🚀"
      name="Rising Aces"
      places="4th, 5th and 6th"
      first={4}
      tone="aces"
      seeds={seeds}
    />
  </>
);
