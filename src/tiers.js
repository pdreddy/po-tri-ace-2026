export const GOAT_TEAMS = [
  "Team A1",
  "Team A2",
  "Team A3",
  "Team B1",
  "Team B2",
  "Team B3",
];
export const RISING_TEAMS = [
  "Team A4",
  "Team A5",
  "Team A7",
  "Team B5",
  "Team B6",
  "Team B7",
];

export function tier(name) {
  if (GOAT_TEAMS.includes(name)) return "GOAT";
  if (RISING_TEAMS.includes(name)) return "RISING";
}
