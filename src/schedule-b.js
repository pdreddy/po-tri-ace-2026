export default {
  january: {
    name: "JANUARY (Single-Round Sundays)",
    weeks: [
      {
        date: "Sunday – Jan 4",
        matches: [
          { home: "B1", away: "B2" },
          { home: "B3", away: "B4" },
          { home: "B5", away: "B6" },
          { home: "B7", away: "B8" },
        ],
        bye: "B9",
      },
      {
        date: "Sunday – Jan 11",
        matches: [
          { home: "B3", away: "B1" },
          { home: "B4", away: "B2" },
          { home: "B5", away: "B7" },
          { home: "B6", away: "B9" },
        ],
        bye: "B8",
      },
      {
        date: "Sunday – Jan 18",
        matches: [
          { home: "B1", away: "B4" },
          { home: "B5", away: "B2" },
          { home: "B6", away: "B3" },
          { home: "B8", away: "B9" },
        ],
        bye: "B7",
      },
      {
        date: "Sunday – Jan 25",
        matches: [
          { home: "B5", away: "B1" },
          { home: "B6", away: "B2" },
          { home: "B7", away: "B3" },
          { home: "B4", away: "B8" },
        ],
        bye: "B9",
      },
    ],
  },
  february: {
    name: "FEBRUARY",
    weeks: [
      {
        date: "Sunday – Feb 1",
        matches: [
          { home: "B1", away: "B6" },
          { home: "B7", away: "B2" },
          { home: "B8", away: "B3" },
          { home: "B9", away: "B4" },
        ],
        bye: "B5",
      },
      {
        date: "Sunday – Feb 8",
        matches: [
          { home: "B7", away: "B1" },
          { home: "B8", away: "B2" },
          { home: "B9", away: "B3" },
          { home: "B4", away: "B5" },
        ],
        bye: "B6",
      },
      {
        date: "Sunday – Feb 15",
        matches: [
          { home: "B8", away: "B1" },
          { home: "B9", away: "B2" },
          { home: "B3", away: "B5" },
          { home: "B6", away: "B7" },
        ],
        bye: "B4",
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
              { home: "B9", away: "B1" },
              { home: "B6", away: "B4" },
              { home: "B8", away: "B5" },
              { home: "B7", away: "B9" },
            ],
          },
          {
            round: "Round 10",
            matches: [
              { home: "B2", away: "B3" },
              { home: "B7", away: "B4" },
              { home: "B9", away: "B5" },
              { home: "B6", away: "B8" },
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
              { home: "B2", away: "B1" },
              { home: "B4", away: "B3" },
              { home: "B6", away: "B5" },
              { home: "B8", away: "B7" },
            ],
          },
          {
            round: "Round 12",
            matches: [
              { home: "B1", away: "B3" },
              { home: "B2", away: "B4" },
              { home: "B7", away: "B5" },
              { home: "B9", away: "B6" },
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
              { home: "B4", away: "B1" },
              { home: "B5", away: "B2" },
              { home: "B6", away: "B3" },
              { home: "B9", away: "B8" },
            ],
          },
          {
            round: "Round 14",
            matches: [
              { home: "B1", away: "B5" },
              { home: "B2", away: "B6" },
              { home: "B3", away: "B7" },
              { home: "B8", away: "B4" },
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
              { home: "B6", away: "B1" },
              { home: "B7", away: "B2" },
              { home: "B8", away: "B3" },
              { home: "B9", away: "B4" },
            ],
          },
          {
            round: "Round 16",
            matches: [
              { home: "B7", away: "B1" },
              { home: "B8", away: "B2" },
              { home: "B9", away: "B3" },
              { home: "B5", away: "B4" },
            ],
          },
        ],
      },
    ],
  },
};
