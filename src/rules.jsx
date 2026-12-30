import React from "react";
import css from "./rules.css";
import { Icon, Tiers } from "./Bracket";

const Section = ({ id, icon, title, lead, children }) => (
  <section id={id} className="rule-section">
    <h2>
      <Icon>{icon}</Icon> {title}
    </h2>
    {lead && <p className="lead">{lead}</p>}
    {children}
  </section>
);
const Pair = ({ children, out }) => (
  <span className={out ? "pair out" : "pair"}>{children}</span>
);
function Courts({ list }) {
  return (
    <ol className="courts">
      {list.map(({ name, note, pairs }, i) => (
        <li key={name}>
          <b className="step">{i + 1}</b>
          <div>
            <h3>
              <Icon>{name.startsWith("Doubles") ? "👥" : "👤"}</Icon> {name}
            </h3>
            <p>{note}</p>
          </div>
          <div className="pairs">{pairs}</div>
        </li>
      ))}
    </ol>
  );
}
export default function Pagerules() {
  React.useEffect(() => {
    document.title = "TriAce 2026 – Tournament Rules";
  }, []);
  return (
    <main className="container rules">
      <style>{css}</style>
      <div className="page-title">
        <small>Season 02</small>
        <h1>Tournament rules</h1>
      </div>
      <nav className="rule-nav" aria-label="Rules sections">
        <a href="#round-robin">🎾 Round robin</a>
        <a href="#eligibility">✅ Eligibility</a>
        <a href="#brackets">🏆 Playoff brackets</a>
        <a href="#playoff-match">🔥 Playoff match</a>
      </nav>
      <ol className="path" aria-label="Season path">
        {[
          ["🎾", "8 encounters", "Meet every team in your group"],
          ["📊", "Top 6", "From each group reach the playoffs"],
          ["⚔️", "2 tiers", "GOAT and Rising Aces"],
          ["🏆", "2 champions", "One winner in each tier"],
        ].map(([icon, title, text]) => (
          <li key={title}>
            <Icon>{icon}</Icon>
            <b>{title}</b>
            <span>{text}</span>
          </li>
        ))}
      </ol>

      <Section
        id="round-robin"
        icon="🎾"
        title="Round robin"
        lead="Each team plays every other team in its group once: 8 encounters and one bye. Win two of the three matches to win the encounter."
      >
        <Courts
          list={[
            {
              name: "Doubles 1",
              note: "Any two players pair up.",
              pairs: <Pair>P1 + P2</Pair>,
            },
            {
              name: "Doubles 2",
              note: "The third player pairs with either Doubles 1 player. The Doubles 1 pair cannot play together again.",
              pairs: (
                <>
                  <Pair>P1 + P3</Pair>
                  <i>or</i>
                  <Pair>P2 + P3</Pair>
                  <Pair out>P1 + P2</Pair>
                </>
              ),
            },
            {
              name: "Singles",
              note: "The player who sat out Doubles 2 plays singles.",
              pairs: <Pair>P2</Pair>,
            },
          ]}
        />
        <p className="note">
          Example: P1 + P2 play Doubles 1, P1 + P3 play Doubles 2, and P2 plays
          Singles. P1 and P2 play twice. P3 plays once.
        </p>
        <div className="cards">
          <article>
            <h3>
              <Icon>👤</Icon> Singles scoring
            </h3>
            <ul>
              <li>One pro set to 8 games</li>
              <li>Tiebreak at 7–7, so 8–7 is the longest set</li>
            </ul>
          </article>
          <article>
            <h3>
              <Icon>👥</Icon> Doubles scoring
            </h3>
            <ul>
              <li>Best of three short sets to 4 games</li>
              <li>7-point tiebreak at 3–3</li>
              <li>
                If sets are split, play a 10-point match tiebreak. Captains may
                agree before the match to play a full short set instead.
              </li>
            </ul>
          </article>
          <article>
            <h3>
              <Icon>⚡</Icon> Every match
            </h3>
            <ul>
              <li>No deuces: sudden death at 40–40</li>
              <li>Tiebreak points never count as games</li>
              <li>
                From week 2, missing a weekly match costs a{" "}
                <strong>1-set penalty</strong>
              </li>
            </ul>
          </article>
        </div>
      </Section>

      <Section
        id="eligibility"
        icon="✅"
        title="Playoff eligibility"
        lead="Every player must play singles on at least 30% of the team’s scheduled match days, rounded down."
      >
        <div className="eligibility">
          <div className="big-number">
            <b>2</b>
            <span>
              singles days for each player this season
              <small>30% of 8 match days is 2.4, rounded down</small>
              <span className="days" aria-hidden="true">
                {Array.from({ length: 8 }, (_, i) => (
                  <i key={i} className={i < 2 ? "on" : undefined} />
                ))}
              </span>
            </span>
          </div>
          <table>
            <thead>
              <tr>
                <th scope="col">Match days</th>
                <th scope="col">Singles needed</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["5–6", 1],
                ["7", 2],
                ["8 (this season)", 2],
                ["9", 2],
                ["10–12", 3],
              ].map(([days, needed]) => (
                <tr
                  key={days}
                  className={days.startsWith("8") ? "current" : undefined}
                >
                  <td>{days}</td>
                  <td>{needed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="note warning">
          <Icon>🔄</Icon> Rotate your singles players. A team that misses the minimum does not
          qualify, and the next team in its group moves up.{" "}
          <a href="standings.html#singles-days">See every player’s singles days</a>
        </p>
      </Section>

      <Section
        id="brackets"
        icon="🏆"
        title="Playoff brackets"
        lead="The top six teams in each group qualify, split into two tiers. Seats show where a team finished in Group A or Group B."
      >
        <Tiers />
        <p className="note">
          <a href="playoffs.html">See the teams in each bracket now</a>
        </p>
      </Section>

      <Section
        id="playoff-match"
        icon="🔥"
        title="Every playoff match"
        lead="Best of five. The first team to win three matches advances, and play stops there. Teams share their lineups before starting and play in this order."
      >
        <Courts
          list={[
            {
              name: "Doubles 1",
              note: "Any two players pair up.",
              pairs: <Pair>P1 + P2</Pair>,
            },
            {
              name: "Singles 1",
              note: "The player who sat out Doubles 1.",
              pairs: <Pair>P3</Pair>,
            },
            {
              name: "Doubles 2",
              note: "The Singles 1 player pairs with either Doubles 1 player.",
              pairs: (
                <>
                  <Pair>P3 + P1</Pair>
                  <i>or</i>
                  <Pair>P3 + P2</Pair>
                </>
              ),
            },
            {
              name: "Singles 2",
              note: "The player left out of Doubles 2.",
              pairs: <Pair>P2</Pair>,
            },
            {
              name: "Doubles 3",
              note: "Both singles players, in one 10-point tiebreak.",
              pairs: <Pair>P3 + P2</Pair>,
            },
          ]}
        />
        <p className="note">
          Example: P3 + P1 play Doubles 2, so P2 plays Singles 2.
        </p>
      </Section>
    </main>
  );
}
