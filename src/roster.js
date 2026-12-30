import { backend, season } from "./store";
import { tier } from "./tiers";
import players from "./triace2.json";

const previousA = [
  {
    name: "Team A1",
    abbreviation: "A1",
    players: ["Yogesh", "Dinkar", "Sudarshan"],
  },
  {
    name: "Team A2",
    abbreviation: "A2",
    players: ["Prashant", "Vinoth", "Vamsi"],
  },
  {
    name: "Team A3",
    abbreviation: "A3",
    players: ["Sudhakar", "Dinesh", "Uma"],
  },
  {
    name: "Team A4",
    abbreviation: "A4",
    players: ["Sandeep G", "Damu", "Vidhya Sagar"],
  },
  { name: "Team A5", abbreviation: "A5", players: ["Hari", "Ram", "Satish"] },
  {
    name: "Team A6",
    abbreviation: "A6",
    players: ["Nagarjuna", "Mohan", "Ganesh"],
  },
  {
    name: "Team A7",
    abbreviation: "A7",
    players: ["Sreekanth B", "Uday P", "Sashi R"],
  },
  {
    name: "Team A8",
    abbreviation: "A8",
    players: ["Mayur Patel", "Chandrakant", "Pardeep K"],
  },
  {
    name: "Team A9",
    abbreviation: "A9",
    players: ["Harsha S", "Vijay V", "Kartha V"],
  },
];
const previousB = [
  {
    name: "Team B1",
    abbreviation: "B1",
    players: ["Manish", "Biju", "Ritesh"],
  },
  {
    name: "Team B2",
    abbreviation: "B2",
    players: ["Kalyan", "Sandeep", "Uday"],
  },
  {
    name: "Team B3",
    abbreviation: "B3",
    players: ["Kails", "Raja M", "Vivek Reddy"],
  },
  {
    name: "Team B4",
    abbreviation: "B4",
    players: ["Venky DH", "Kalam", "Vasu"],
  },
  {
    name: "Team B5",
    abbreviation: "B5",
    players: ["Narayan P", "Ratnesh", "Jay S"],
  },
  {
    name: "Team B6",
    abbreviation: "B6",
    players: ["Vinod A", "Raj K", "Krishna"],
  },
  {
    name: "Team B7",
    abbreviation: "B7",
    players: ["Srikanth", "Bharat", "Sridhar"],
  },
  {
    name: "Team B8",
    abbreviation: "B8",
    players: ["Mahi", "Shivaji", "Vikas"],
  },
  {
    name: "Team B9",
    abbreviation: "B9",
    players: ["Chandu M", "Dinesh K", "Malla"],
  },
];

export const isTriace2 = season === "triace2";
function roster(previous) {
  return previous.map(({ name, abbreviation, players: original }) => ({
    name,
    abbreviation,
    details: isTriace2 ? players[abbreviation] : null,
    tier: tier(name) || "GROUP_" + abbreviation[0],
    players:
      backend === "Firebase" || isTriace2
        ? isTriace2
          ? players[abbreviation].players.map((p) => p.name)
          : ["Roster pending"]
        : original,
  }));
}
export const groupA = roster(previousA);
export const groupB = roster(previousB);
