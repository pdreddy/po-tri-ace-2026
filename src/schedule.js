export default {
  january: {
    name: "JANUARY (Single-Round Sundays)",
    weeks: [
      {
        date: "Sunday – Jan 4",
        matches: [
          { home: "A1", away: "A2" },
          { home: "A3", away: "A4" },
          { home: "A5", away: "A6" },
          { home: "A7", away: "A8" },
        ],
        bye: "A9",
      },
      {
        date: "Sunday – Jan 11",
        matches: [
          { home: "A3", away: "A1" },
          { home: "A4", away: "A2" },
          { home: "A5", away: "A7" },
          { home: "A6", away: "A9" },
        ],
        bye: "A8",
      },
      {
        date: "Sunday – Jan 18",
        matches: [
          { home: "A1", away: "A4" },
          { home: "A5", away: "A2" },
          { home: "A6", away: "A3" },
          { home: "A8", away: "A9" },
        ],
        bye: "A7",
      },
      {
        date: "Sunday – Jan 25",
        matches: [
          { home: "A5", away: "A1" },
          { home: "A6", away: "A2" },
          { home: "A7", away: "A3" },
          { home: "A4", away: "A8" },
        ],
        bye: "A9",
      },
    ],
  },
  february: {
    name: "FEBRUARY",
    weeks: [
      {
        date: "Sunday – Feb 1",
        matches: [
          { home: "A1", away: "A6" },
          { home: "A7", away: "A2" },
          { home: "A8", away: "A3" },
          { home: "A9", away: "A4" },
        ],
        bye: "A5",
      },
      {
        date: "Sunday – Feb 8",
        matches: [
          { home: "A7", away: "A1" },
          { home: "A8", away: "A2" },
          { home: "A9", away: "A3" },
          { home: "A4", away: "A5" },
        ],
        bye: "A6",
      },
      {
        date: "Sunday – Feb 15",
        matches: [
          { home: "A8", away: "A1" },
          { home: "A9", away: "A2" },
          { home: "A3", away: "A5" },
          { home: "A6", away: "A7" },
        ],
        bye: "A4",
      },
      {
        date: "Sunday – Feb 13",
        buffer: true,
        matches: [],
      },
    ],
  },
  march: {
    name: "MARCH (Double-Header Sundays)",
    weeks: [
      {
        date: "Sunday – Mar 1",
        doubleHeader: true,
        rounds: [
          {
            round: "Round 9",
            matches: [
              { home: "A9", away: "A1" },
              { home: "A6", away: "A4" },
              { home: "A8", away: "A5" },
              { home: "A7", away: "A9" },
            ],
          },
          {
            round: "Round 10",
            matches: [
              { home: "A2", away: "A3" },
              { home: "A7", away: "A4" },
              { home: "A9", away: "A5" },
              { home: "A6", away: "A8" },
            ],
          },
        ],
      },
      {
        date: "Sunday – Mar 8",
        doubleHeader: true,
        rounds: [
          {
            round: "Round 11",
            matches: [
              { home: "A2", away: "A1" },
              { home: "A4", away: "A3" },
              { home: "A6", away: "A5" },
              { home: "A8", away: "A7" },
            ],
          },
          {
            round: "Round 12",
            matches: [
              { home: "A1", away: "A3" },
              { home: "A2", away: "A4" },
              { home: "A7", away: "A5" },
              { home: "A9", away: "A6" },
            ],
          },
        ],
      },
      {
        date: "Sunday – Mar 15",
        doubleHeader: true,
        rounds: [
          {
            round: "Round 13",
            matches: [
              { home: "A4", away: "A1" },
              { home: "A5", away: "A2" },
              { home: "A6", away: "A3" },
              { home: "A9", away: "A8" },
            ],
          },
          {
            round: "Round 14",
            matches: [
              { home: "A1", away: "A5" },
              { home: "A2", away: "A6" },
              { home: "A3", away: "A7" },
              { home: "A8", away: "A4" },
            ],
          },
        ],
      },
      {
        date: "Sunday – Mar 13",
        doubleHeader: true,
        rounds: [
          {
            round: "Round 15",
            matches: [
              { home: "A6", away: "A1" },
              { home: "A7", away: "A2" },
              { home: "A8", away: "A3" },
              { home: "A9", away: "A4" },
            ],
          },
          {
            round: "Round 16",
            matches: [
              { home: "A7", away: "A1" },
              { home: "A8", away: "A2" },
              { home: "A9", away: "A3" },
              { home: "A5", away: "A4" },
            ],
          },
        ],
      },
    ],
  },
};
