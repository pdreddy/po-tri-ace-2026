// Each pair lists the home team first. The final digit is the bye.
// Both groups reverse 5–4, 3–7 and 5–8 from the supplied draw for a 4/4 split.
const rounds = [
  ["Nov 30 to Dec 6", "29 38 47 56 1", "12 49 85 67 3"],
  ["Dec 7 to Dec 13", "91 72 63 45 8", "91 72 63 45 8"],
  ["Dec 14 to Dec 20", "18 97 25 34 6", "18 97 25 34 6"],
  ["Dec 21 to Dec 27", "71 68 59 32 4", "71 68 59 32 4"],
  ["Jan 11 to Jan 17", "16 75 84 93 2", "16 75 84 93 2"],
  ["Jan 18 to Jan 24", "51 46 73 28 9", "51 46 73 28 9"],
  ["Jan 25 to Jan 31", "14 53 62 89 7", "14 53 62 89 7"],
  ["Feb 1 to Feb 7", "31 24 96 87 5", "31 24 96 87 5"],
  ["Feb 8 to Feb 14", "12 49 85 67 3", "29 38 47 56 1"],
];
export function seasonSchedule(group) {
  const weeks = rounds.map(([range, a, b], i) => {
    const pairs = (group === "A" ? a : b).split(" ");
    const bye = group + pairs.pop();
    return {
      date: `Round ${i + 1} · ${range} · Due Sun, ${range.split(" to ")[1]}`,
      bye,
      matches: pairs.map(([home, away]) => ({
        home: group + home,
        away: group + away,
      })),
    };
  });
  const pause = (date) => ({ date, buffer: true });
  return {
    december: { name: "December 2026", weeks: weeks.slice(0, 4) },
    january: {
      name: "January 2027",
      weeks: [
        pause("Dec 28 to Jan 3 · Holiday break"),
        pause("Jan 4 to Jan 10 · Holiday break"),
        ...weeks.slice(4, 7),
      ],
    },
    february: {
      name: "February 2027",
      weeks: [
        ...weeks.slice(7),
        pause("Feb 15 to Feb 21 · Makeup matches only"),
        pause("Feb 22 to Feb 28 · Makeup matches only"),
      ],
    },
  };
}
