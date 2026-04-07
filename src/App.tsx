import React, { useEffect, useMemo, useState } from "react";

const GROUPS = {
  A: ["Mexico", "Korea Republic", "South Africa", "Czechia"],
  B: ["Switzerland", "Canada", "Qatar", "Bosnia and Herzegovina"],
  C: ["Brazil", "Morocco", "Scotland", "Haiti"],
  D: ["USA", "Türkiye", "Australia", "Paraguay"],
  E: ["Germany", "Ecuador", "Côte d’Ivoire", "Curacao"],
  F: ["Netherlands", "Japan", "Sweden", "Tunisia"],
  G: ["Belgium", "Egypt", "IR Iran", "New Zealand"],
  H: ["Spain", "Uruguay", "Saudi Arabia", "Cape Verde"],
  I: ["France", "Senegal", "Norway", "Iraq"],
  J: ["Argentina", "Austria", "Algeria", "Jordan"],
  K: ["Portugal", "Colombia", "DR Congo", "Uzbekistan"],
  L: ["England", "Croatia", "Ghana", "Panama"],
} as const;

type GroupKey = keyof typeof GROUPS;
type GroupPick = { first: string; second: string; third: string };
type GroupPicks = Record<GroupKey, GroupPick>;
type WinnerSelections = Record<string, string>;
type ThirdAssignments = Record<string, string>;
type RoundKey = "r32" | "r16" | "qf" | "sf" | "final";
type TabKey = "inputs" | "bracket" | "filters" | "teamroute";
type MatchRow = {
  match: string;
  stage: string;
  date: string;
  stadium: string;
  city: string;
  country: string;
  officialSlot?: string;
  slotA?: string;
  slotB?: string;
  thirdSlotId?: string;
  teamA?: string;
  teamB?: string;
};

const ROUND_KEYS: RoundKey[] = ["r32", "r16", "qf", "sf", "final"];
const GROUP_ORDER = Object.keys(GROUPS) as GroupKey[];

const TEAM_STRENGTH: Record<string, number> = {
  Mexico: 77,
  "Korea Republic": 73,
  "South Africa": 58,
  Czechia: 62,
  Switzerland: 76,
  Canada: 72,
  Qatar: 58,
  "Bosnia and Herzegovina": 60,
  Brazil: 91,
  Morocco: 79,
  Scotland: 70,
  Haiti: 51,
  USA: 78,
  Türkiye: 74,
  Australia: 66,
  Paraguay: 68,
  Germany: 86,
  Ecuador: 74,
  "Côte d’Ivoire": 70,
  Curacao: 47,
  Netherlands: 84,
  Japan: 78,
  Sweden: 72,
  Tunisia: 63,
  Belgium: 81,
  Egypt: 71,
  "IR Iran": 69,
  "New Zealand": 55,
  Spain: 88,
  Uruguay: 82,
  "Saudi Arabia": 60,
  "Cape Verde": 57,
  France: 92,
  Senegal: 79,
  Norway: 73,
  Iraq: 54,
  Argentina: 90,
  Austria: 73,
  Algeria: 67,
  Jordan: 48,
  Portugal: 85,
  Colombia: 80,
  "DR Congo": 59,
  Uzbekistan: 56,
  England: 87,
  Croatia: 78,
  Ghana: 64,
  Panama: 59,
};

const STADIUMS = {
  MCS: "Mexico City Stadium",
  GDL: "Guadalajara Stadium",
  TOR: "Toronto Stadium",
  LA: "Los Angeles Stadium",
  BOS: "Boston Stadium",
  VAN: "BC Place Vancouver",
  NJ: "New York/New Jersey Stadium",
  PHI: "Philadelphia Stadium",
  HOU: "Houston Stadium",
  DAL: "Dallas Stadium",
  MON: "Monterrey Stadium",
  MIA: "Miami Stadium",
  ATL: "Atlanta Stadium",
  SEA: "Seattle Stadium",
  KC: "Kansas City Stadium",
  SF: "San Francisco Bay Area Stadium",
} as const;

const LOCATIONS = {
  MCS: ["Mexico City", "Mexico"],
  GDL: ["Guadalajara", "Mexico"],
  TOR: ["Toronto", "Canada"],
  LA: ["Inglewood", "USA"],
  BOS: ["Boston", "USA"],
  VAN: ["Vancouver", "Canada"],
  NJ: ["East Rutherford", "USA"],
  PHI: ["Philadelphia", "USA"],
  HOU: ["Houston", "USA"],
  DAL: ["Arlington", "USA"],
  MON: ["Monterrey", "Mexico"],
  MIA: ["Miami Gardens", "USA"],
  ATL: ["Atlanta", "USA"],
  SEA: ["Seattle", "USA"],
  KC: ["Kansas City", "USA"],
  SF: ["Santa Clara", "USA"],
} as const;

const makeGroupMatch = (
  match: string,
  group: GroupKey,
  date: string,
  stadiumKey: keyof typeof STADIUMS,
  teamA: string,
  teamB: string
): MatchRow => ({
  match,
  stage: `Group Stage (Group ${group})`,
  date,
  stadium: STADIUMS[stadiumKey],
  city: LOCATIONS[stadiumKey][0],
  country: LOCATIONS[stadiumKey][1],
  teamA,
  teamB,
});

const GROUP_STAGE_MATCHES: MatchRow[] = [
  makeGroupMatch("M1", "A", "Jun 11, 2026", "MCS", "Mexico", "South Africa"),
  makeGroupMatch("M2", "A", "Jun 11, 2026", "GDL", "Korea Republic", "Czechia"),
  makeGroupMatch(
    "M3",
    "B",
    "Jun 12, 2026",
    "TOR",
    "Canada",
    "Bosnia and Herzegovina"
  ),
  makeGroupMatch("M4", "D", "Jun 12, 2026", "LA", "USA", "Paraguay"),
  makeGroupMatch("M5", "C", "Jun 13, 2026", "BOS", "Haiti", "Scotland"),
  makeGroupMatch("M6", "D", "Jun 13, 2026", "VAN", "Australia", "Türkiye"),
  makeGroupMatch("M7", "C", "Jun 13, 2026", "NJ", "Brazil", "Morocco"),
  makeGroupMatch("M8", "B", "Jun 13, 2026", "SF", "Qatar", "Switzerland"),
  makeGroupMatch("M9", "E", "Jun 14, 2026", "PHI", "Côte d’Ivoire", "Ecuador"),
  makeGroupMatch("M10", "E", "Jun 14, 2026", "HOU", "Germany", "Curacao"),
  makeGroupMatch("M11", "F", "Jun 14, 2026", "DAL", "Netherlands", "Japan"),
  makeGroupMatch("M12", "F", "Jun 14, 2026", "MON", "Sweden", "Tunisia"),
  makeGroupMatch("M13", "H", "Jun 15, 2026", "MIA", "Saudi Arabia", "Uruguay"),
  makeGroupMatch("M14", "H", "Jun 15, 2026", "ATL", "Spain", "Cape Verde"),
  makeGroupMatch("M15", "G", "Jun 15, 2026", "LA", "IR Iran", "New Zealand"),
  makeGroupMatch("M16", "G", "Jun 15, 2026", "SEA", "Belgium", "Egypt"),
  makeGroupMatch("M17", "I", "Jun 16, 2026", "NJ", "France", "Senegal"),
  makeGroupMatch("M18", "I", "Jun 16, 2026", "BOS", "Iraq", "Norway"),
  makeGroupMatch("M19", "J", "Jun 16, 2026", "KC", "Argentina", "Algeria"),
  makeGroupMatch("M20", "J", "Jun 16, 2026", "SF", "Austria", "Jordan"),
  makeGroupMatch("M21", "L", "Jun 17, 2026", "TOR", "Ghana", "Panama"),
  makeGroupMatch("M22", "L", "Jun 17, 2026", "DAL", "England", "Croatia"),
  makeGroupMatch("M23", "K", "Jun 17, 2026", "HOU", "DR Congo", "Portugal"),
  makeGroupMatch("M24", "K", "Jun 17, 2026", "MCS", "Uzbekistan", "Colombia"),
  makeGroupMatch("M25", "A", "Jun 18, 2026", "ATL", "Czechia", "South Africa"),
  makeGroupMatch(
    "M26",
    "B",
    "Jun 18, 2026",
    "LA",
    "Bosnia and Herzegovina",
    "Switzerland"
  ),
  makeGroupMatch("M27", "B", "Jun 18, 2026", "VAN", "Canada", "Qatar"),
  makeGroupMatch("M28", "A", "Jun 18, 2026", "GDL", "Mexico", "Korea Republic"),
  makeGroupMatch("M29", "C", "Jun 19, 2026", "PHI", "Brazil", "Haiti"),
  makeGroupMatch("M30", "C", "Jun 19, 2026", "BOS", "Scotland", "Morocco"),
  makeGroupMatch("M31", "D", "Jun 19, 2026", "SF", "Türkiye", "Paraguay"),
  makeGroupMatch("M32", "D", "Jun 19, 2026", "SEA", "USA", "Australia"),
  makeGroupMatch("M33", "E", "Jun 20, 2026", "TOR", "Germany", "Côte d’Ivoire"),
  makeGroupMatch("M34", "E", "Jun 20, 2026", "KC", "Ecuador", "Curacao"),
  makeGroupMatch("M35", "F", "Jun 20, 2026", "HOU", "Sweden", "Netherlands"),
  makeGroupMatch("M36", "F", "Jun 20, 2026", "MON", "Tunisia", "Japan"),
  makeGroupMatch("M37", "H", "Jun 21, 2026", "MIA", "Uruguay", "Cape Verde"),
  makeGroupMatch("M38", "H", "Jun 21, 2026", "ATL", "Spain", "Saudi Arabia"),
  makeGroupMatch("M39", "G", "Jun 21, 2026", "LA", "Belgium", "IR Iran"),
  makeGroupMatch("M40", "G", "Jun 21, 2026", "VAN", "New Zealand", "Egypt"),
  makeGroupMatch("M41", "I", "Jun 22, 2026", "NJ", "Norway", "Senegal"),
  makeGroupMatch("M42", "I", "Jun 22, 2026", "PHI", "Iraq", "France"),
  makeGroupMatch("M43", "J", "Jun 22, 2026", "DAL", "Argentina", "Austria"),
  makeGroupMatch("M44", "J", "Jun 22, 2026", "SF", "Jordan", "Algeria"),
  makeGroupMatch("M45", "L", "Jun 23, 2026", "BOS", "England", "Ghana"),
  makeGroupMatch("M46", "L", "Jun 23, 2026", "TOR", "Panama", "Croatia"),
  makeGroupMatch("M47", "K", "Jun 23, 2026", "HOU", "Portugal", "Uzbekistan"),
  makeGroupMatch("M48", "K", "Jun 23, 2026", "GDL", "DR Congo", "Colombia"),
  makeGroupMatch("M49", "C", "Jun 24, 2026", "MIA", "Scotland", "Brazil"),
  makeGroupMatch("M50", "C", "Jun 24, 2026", "ATL", "Morocco", "Haiti"),
  makeGroupMatch("M51", "B", "Jun 24, 2026", "VAN", "Switzerland", "Canada"),
  makeGroupMatch(
    "M52",
    "B",
    "Jun 24, 2026",
    "SEA",
    "Bosnia and Herzegovina",
    "Qatar"
  ),
  makeGroupMatch("M53", "A", "Jun 24, 2026", "MCS", "Czechia", "Mexico"),
  makeGroupMatch(
    "M54",
    "A",
    "Jun 24, 2026",
    "MON",
    "South Africa",
    "Korea Republic"
  ),
  makeGroupMatch("M55", "E", "Jun 25, 2026", "PHI", "Curacao", "Côte d’Ivoire"),
  makeGroupMatch("M56", "E", "Jun 25, 2026", "NJ", "Ecuador", "Germany"),
  makeGroupMatch("M57", "F", "Jun 25, 2026", "DAL", "Japan", "Sweden"),
  makeGroupMatch("M58", "F", "Jun 25, 2026", "KC", "Tunisia", "Netherlands"),
  makeGroupMatch("M59", "D", "Jun 25, 2026", "LA", "Türkiye", "USA"),
  makeGroupMatch("M60", "D", "Jun 25, 2026", "SF", "Paraguay", "Australia"),
  makeGroupMatch("M61", "I", "Jun 26, 2026", "TOR", "France", "Norway"),
  makeGroupMatch("M62", "I", "Jun 26, 2026", "TOR", "Iraq", "Senegal"),
  makeGroupMatch("M63", "G", "Jun 26, 2026", "SEA", "Egypt", "IR Iran"),
  makeGroupMatch("M64", "G", "Jun 26, 2026", "VAN", "New Zealand", "Belgium"),
  makeGroupMatch(
    "M65",
    "H",
    "Jun 26, 2026",
    "HOU",
    "Cape Verde",
    "Saudi Arabia"
  ),
  makeGroupMatch("M66", "H", "Jun 26, 2026", "GDL", "Uruguay", "Spain"),
  makeGroupMatch("M67", "L", "Jun 27, 2026", "NJ", "Panama", "England"),
  makeGroupMatch("M68", "L", "Jun 27, 2026", "PHI", "Croatia", "Ghana"),
  makeGroupMatch("M69", "J", "Jun 27, 2026", "KC", "Algeria", "Austria"),
  makeGroupMatch("M70", "J", "Jun 27, 2026", "DAL", "Jordan", "Argentina"),
  makeGroupMatch("M71", "K", "Jun 27, 2026", "MIA", "Colombia", "Portugal"),
  makeGroupMatch("M72", "K", "Jun 27, 2026", "ATL", "DR Congo", "Uzbekistan"),
];

const KNOCKOUT_MATCHES: Record<RoundKey, MatchRow[]> = {
  r32: [
    {
      match: "M73",
      stage: "Round of 32",
      date: "Jun 28, 2026",
      stadium: STADIUMS.LA,
      city: "Los Angeles",
      country: "USA",
      officialSlot: "2A vs 2B",
      slotA: "2A",
      slotB: "2B",
    },
    {
      match: "M74",
      stage: "Round of 32",
      date: "Jun 29, 2026",
      stadium: STADIUMS.BOS,
      city: "Boston",
      country: "USA",
      officialSlot: "1E vs 3ABCDF",
      slotA: "1E",
      slotB: "3ABCDF",
      thirdSlotId: "M74",
    },
    {
      match: "M75",
      stage: "Round of 32",
      date: "Jun 29, 2026",
      stadium: STADIUMS.MON,
      city: "Monterrey",
      country: "Mexico",
      officialSlot: "1F vs 2C",
      slotA: "1F",
      slotB: "2C",
    },
    {
      match: "M76",
      stage: "Round of 32",
      date: "Jun 29, 2026",
      stadium: STADIUMS.HOU,
      city: "Houston",
      country: "USA",
      officialSlot: "1C vs 2F",
      slotA: "1C",
      slotB: "2F",
    },
    {
      match: "M77",
      stage: "Round of 32",
      date: "Jun 30, 2026",
      stadium: STADIUMS.NJ,
      city: "East Rutherford",
      country: "USA",
      officialSlot: "1I vs 3CDFGH",
      slotA: "1I",
      slotB: "3CDFGH",
      thirdSlotId: "M77",
    },
    {
      match: "M78",
      stage: "Round of 32",
      date: "Jun 30, 2026",
      stadium: STADIUMS.DAL,
      city: "Arlington",
      country: "USA",
      officialSlot: "2E vs 2I",
      slotA: "2E",
      slotB: "2I",
    },
    {
      match: "M79",
      stage: "Round of 32",
      date: "Jun 30, 2026",
      stadium: STADIUMS.MCS,
      city: "Mexico City",
      country: "Mexico",
      officialSlot: "1A vs 3CEFHI",
      slotA: "1A",
      slotB: "3CEFHI",
      thirdSlotId: "M79",
    },
    {
      match: "M80",
      stage: "Round of 32",
      date: "Jul 1, 2026",
      stadium: STADIUMS.ATL,
      city: "Atlanta",
      country: "USA",
      officialSlot: "1L vs 3EHIJK",
      slotA: "1L",
      slotB: "3EHIJK",
      thirdSlotId: "M80",
    },
    {
      match: "M81",
      stage: "Round of 32",
      date: "Jul 1, 2026",
      stadium: STADIUMS.SF,
      city: "Santa Clara",
      country: "USA",
      officialSlot: "1D vs 3BEFIJ",
      slotA: "1D",
      slotB: "3BEFIJ",
      thirdSlotId: "M81",
    },
    {
      match: "M82",
      stage: "Round of 32",
      date: "Jul 1, 2026",
      stadium: STADIUMS.SEA,
      city: "Seattle",
      country: "USA",
      officialSlot: "1G vs 3AEHIJ",
      slotA: "1G",
      slotB: "3AEHIJ",
      thirdSlotId: "M82",
    },
    {
      match: "M83",
      stage: "Round of 32",
      date: "Jul 2, 2026",
      stadium: STADIUMS.TOR,
      city: "Toronto",
      country: "Canada",
      officialSlot: "2K vs 2L",
      slotA: "2K",
      slotB: "2L",
    },
    {
      match: "M84",
      stage: "Round of 32",
      date: "Jul 2, 2026",
      stadium: STADIUMS.LA,
      city: "Los Angeles",
      country: "USA",
      officialSlot: "1H vs 2J",
      slotA: "1H",
      slotB: "2J",
    },
    {
      match: "M85",
      stage: "Round of 32",
      date: "Jul 2, 2026",
      stadium: STADIUMS.VAN,
      city: "Vancouver",
      country: "Canada",
      officialSlot: "1B vs 3EFGIJ",
      slotA: "1B",
      slotB: "3EFGIJ",
      thirdSlotId: "M85",
    },
    {
      match: "M86",
      stage: "Round of 32",
      date: "Jul 3, 2026",
      stadium: STADIUMS.MIA,
      city: "Miami Gardens",
      country: "USA",
      officialSlot: "1J vs 2H",
      slotA: "1J",
      slotB: "2H",
    },
    {
      match: "M87",
      stage: "Round of 32",
      date: "Jul 3, 2026",
      stadium: STADIUMS.KC,
      city: "Kansas City",
      country: "USA",
      officialSlot: "1K vs 3DEIJL",
      slotA: "1K",
      slotB: "3DEIJL",
      thirdSlotId: "M87",
    },
    {
      match: "M88",
      stage: "Round of 32",
      date: "Jul 3, 2026",
      stadium: STADIUMS.DAL,
      city: "Arlington",
      country: "USA",
      officialSlot: "2D vs 2G",
      slotA: "2D",
      slotB: "2G",
    },
  ],
  r16: [
    {
      match: "M89",
      stage: "Round of 16",
      date: "Jul 4, 2026",
      stadium: STADIUMS.PHI,
      city: "Philadelphia",
      country: "USA",
      officialSlot: "W74 vs W77",
      slotA: "W74",
      slotB: "W77",
    },
    {
      match: "M90",
      stage: "Round of 16",
      date: "Jul 4, 2026",
      stadium: STADIUMS.HOU,
      city: "Houston",
      country: "USA",
      officialSlot: "W73 vs W75",
      slotA: "W73",
      slotB: "W75",
    },
    {
      match: "M91",
      stage: "Round of 16",
      date: "Jul 5, 2026",
      stadium: STADIUMS.NJ,
      city: "East Rutherford",
      country: "USA",
      officialSlot: "W76 vs W78",
      slotA: "W76",
      slotB: "W78",
    },
    {
      match: "M92",
      stage: "Round of 16",
      date: "Jul 5, 2026",
      stadium: STADIUMS.MCS,
      city: "Mexico City",
      country: "Mexico",
      officialSlot: "W79 vs W80",
      slotA: "W79",
      slotB: "W80",
    },
    {
      match: "M93",
      stage: "Round of 16",
      date: "Jul 6, 2026",
      stadium: STADIUMS.DAL,
      city: "Arlington",
      country: "USA",
      officialSlot: "W83 vs W84",
      slotA: "W83",
      slotB: "W84",
    },
    {
      match: "M94",
      stage: "Round of 16",
      date: "Jul 6, 2026",
      stadium: STADIUMS.SEA,
      city: "Seattle",
      country: "USA",
      officialSlot: "W81 vs W82",
      slotA: "W81",
      slotB: "W82",
    },
    {
      match: "M95",
      stage: "Round of 16",
      date: "Jul 7, 2026",
      stadium: STADIUMS.ATL,
      city: "Atlanta",
      country: "USA",
      officialSlot: "W86 vs W88",
      slotA: "W86",
      slotB: "W88",
    },
    {
      match: "M96",
      stage: "Round of 16",
      date: "Jul 7, 2026",
      stadium: STADIUMS.VAN,
      city: "Vancouver",
      country: "Canada",
      officialSlot: "W85 vs W87",
      slotA: "W85",
      slotB: "W87",
    },
  ],
  qf: [
    {
      match: "M97",
      stage: "Quarterfinal",
      date: "Jul 9, 2026",
      stadium: STADIUMS.BOS,
      city: "Boston",
      country: "USA",
      officialSlot: "W89 vs W90",
      slotA: "W89",
      slotB: "W90",
    },
    {
      match: "M98",
      stage: "Quarterfinal",
      date: "Jul 10, 2026",
      stadium: STADIUMS.LA,
      city: "Los Angeles",
      country: "USA",
      officialSlot: "W93 vs W94",
      slotA: "W93",
      slotB: "W94",
    },
    {
      match: "M99",
      stage: "Quarterfinal",
      date: "Jul 11, 2026",
      stadium: STADIUMS.MIA,
      city: "Miami Gardens",
      country: "USA",
      officialSlot: "W91 vs W92",
      slotA: "W91",
      slotB: "W92",
    },
    {
      match: "M100",
      stage: "Quarterfinal",
      date: "Jul 11, 2026",
      stadium: STADIUMS.KC,
      city: "Kansas City",
      country: "USA",
      officialSlot: "W95 vs W96",
      slotA: "W95",
      slotB: "W96",
    },
  ],
  sf: [
    {
      match: "M101",
      stage: "Semifinal",
      date: "Jul 14, 2026",
      stadium: STADIUMS.DAL,
      city: "Arlington",
      country: "USA",
      officialSlot: "W97 vs W98",
      slotA: "W97",
      slotB: "W98",
    },
    {
      match: "M102",
      stage: "Semifinal",
      date: "Jul 15, 2026",
      stadium: STADIUMS.ATL,
      city: "Atlanta",
      country: "USA",
      officialSlot: "W99 vs W100",
      slotA: "W99",
      slotB: "W100",
    },
  ],
  final: [
    {
      match: "M104",
      stage: "Final",
      date: "Jul 19, 2026",
      stadium: STADIUMS.NJ,
      city: "East Rutherford",
      country: "USA",
      officialSlot: "W101 vs W102",
      slotA: "W101",
      slotB: "W102",
    },
  ],
};

const DEFAULT_GROUP_PICKS: GroupPicks = {
  A: { first: "Mexico", second: "Korea Republic", third: "Czechia" },
  B: {
    first: "Switzerland",
    second: "Canada",
    third: "Bosnia and Herzegovina",
  },
  C: { first: "Brazil", second: "Morocco", third: "Scotland" },
  D: { first: "USA", second: "Türkiye", third: "Paraguay" },
  E: { first: "Germany", second: "Ecuador", third: "Côte d’Ivoire" },
  F: { first: "Netherlands", second: "Japan", third: "Sweden" },
  G: { first: "Belgium", second: "Egypt", third: "IR Iran" },
  H: { first: "Spain", second: "Uruguay", third: "Saudi Arabia" },
  I: { first: "France", second: "Senegal", third: "Norway" },
  J: { first: "Argentina", second: "Austria", third: "Algeria" },
  K: { first: "Portugal", second: "Colombia", third: "DR Congo" },
  L: { first: "England", second: "Croatia", third: "Ghana" },
};

const DEFAULT_THIRD_ASSIGNMENTS: ThirdAssignments = {
  M74: "D3",
  M77: "F3",
  M79: "C3",
  M80: "I3",
  M81: "J3",
  M82: "A3",
  M85: "G3",
  M87: "E3",
};

const DEFAULT_WINNERS: WinnerSelections = {
  M73: "Canada",
  M74: "Germany",
  M75: "Netherlands",
  M76: "Brazil",
  M77: "France",
  M78: "Ecuador",
  M79: "Mexico",
  M80: "England",
  M81: "USA",
  M82: "Belgium",
  M83: "Colombia",
  M84: "Spain",
  M85: "Switzerland",
  M86: "Argentina",
  M87: "Portugal",
  M88: "Egypt",
  M89: "France",
  M90: "Netherlands",
  M91: "Brazil",
  M92: "England",
  M93: "Spain",
  M94: "Belgium",
  M95: "Argentina",
  M96: "Portugal",
  M97: "France",
  M98: "Netherlands",
  M99: "England",
  M100: "Argentina",
  M101: "France",
  M102: "Argentina",
  M104: "France",
};

const THIRD_PLACE_ALLOWED_GROUPS: Record<string, GroupKey[]> = {
  M74: ["A", "B", "C", "D", "F"],
  M77: ["C", "D", "F", "G", "H"],
  M79: ["C", "E", "F", "H", "I"],
  M80: ["E", "H", "I", "J", "K"],
  M81: ["B", "E", "F", "I", "J"],
  M82: ["A", "E", "H", "I", "J"],
  M85: ["E", "F", "G", "I", "J"],
  M87: ["D", "E", "I", "J", "L"],
};

type SavedPlannerState = {
  groupPicks: GroupPicks;
  thirdAssignments: ThirdAssignments;
  winnerSelections: WinnerSelections;
};

const LOCAL_STORAGE_KEY = "wc2026-route-planner-v3";
const THIRD_SLOT_ORDER = [
  "M74",
  "M77",
  "M79",
  "M80",
  "M81",
  "M82",
  "M85",
  "M87",
];
const WINNER_ORDER = [
  "M73",
  "M74",
  "M75",
  "M76",
  "M77",
  "M78",
  "M79",
  "M80",
  "M81",
  "M82",
  "M83",
  "M84",
  "M85",
  "M86",
  "M87",
  "M88",
  "M89",
  "M90",
  "M91",
  "M92",
  "M93",
  "M94",
  "M95",
  "M96",
  "M97",
  "M98",
  "M99",
  "M100",
  "M101",
  "M102",
  "M104",
];

const ANNEXE_C_LOOKUP: Record<string, ThirdAssignments> = {
  EFGHIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "I3",
    M74: "F3",
    M82: "H3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  DFGHIJKL: {
    M79: "H3",
    M85: "G3",
    M81: "I3",
    M74: "D3",
    M82: "J3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  DEGHIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "I3",
    M74: "D3",
    M82: "H3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  DEFHIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "I3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  DEFGIJKL: {
    M79: "E3",
    M85: "G3",
    M81: "I3",
    M74: "D3",
    M82: "J3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  DEFGHJKL: {
    M79: "E3",
    M85: "G3",
    M81: "J3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  DEFGHIKL: {
    M79: "E3",
    M85: "G3",
    M81: "I3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  DEFGHIJL: {
    M79: "E3",
    M85: "G3",
    M81: "J3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  DEFGHIJK: {
    M79: "E3",
    M85: "G3",
    M81: "J3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  CFGHIJKL: {
    M79: "H3",
    M85: "G3",
    M81: "I3",
    M74: "C3",
    M82: "J3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  CEGHIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "I3",
    M74: "C3",
    M82: "H3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  CEFHIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "I3",
    M74: "C3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  CEFGIJKL: {
    M79: "E3",
    M85: "G3",
    M81: "I3",
    M74: "C3",
    M82: "J3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  CEFGHJKL: {
    M79: "E3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  CEFGHIKL: {
    M79: "E3",
    M85: "G3",
    M81: "I3",
    M74: "C3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  CEFGHIJL: {
    M79: "E3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  CEFGHIJK: {
    M79: "E3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "H3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  CDGHIJKL: {
    M79: "H3",
    M85: "G3",
    M81: "I3",
    M74: "C3",
    M82: "J3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  CDFHIJKL: {
    M79: "C3",
    M85: "J3",
    M81: "I3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  CDFGIJKL: {
    M79: "C3",
    M85: "G3",
    M81: "I3",
    M74: "D3",
    M82: "J3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  CDFGHJKL: {
    M79: "C3",
    M85: "G3",
    M81: "J3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  CDFGHIKL: {
    M79: "C3",
    M85: "G3",
    M81: "I3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  CDFGHIJL: {
    M79: "C3",
    M85: "G3",
    M81: "J3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  CDFGHIJK: {
    M79: "C3",
    M85: "G3",
    M81: "J3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  CDEHIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "I3",
    M74: "C3",
    M82: "H3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  CDEGIJKL: {
    M79: "E3",
    M85: "G3",
    M81: "I3",
    M74: "C3",
    M82: "J3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  CDEGHJKL: {
    M79: "E3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "H3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  CDEGHIKL: {
    M79: "E3",
    M85: "G3",
    M81: "I3",
    M74: "C3",
    M82: "H3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  CDEGHIJL: {
    M79: "E3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "H3",
    M77: "D3",
    M87: "L3",
    M80: "I3",
  },
  CDEGHIJK: {
    M79: "E3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "H3",
    M77: "D3",
    M87: "I3",
    M80: "K3",
  },
  CDEFIJKL: {
    M79: "C3",
    M85: "J3",
    M81: "E3",
    M74: "D3",
    M82: "I3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  CDEFHJKL: {
    M79: "C3",
    M85: "J3",
    M81: "E3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  CDEFHIKL: {
    M79: "C3",
    M85: "E3",
    M81: "I3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  CDEFHIJL: {
    M79: "C3",
    M85: "J3",
    M81: "E3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  CDEFHIJK: {
    M79: "C3",
    M85: "J3",
    M81: "E3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  CDEFGJKL: {
    M79: "C3",
    M85: "G3",
    M81: "E3",
    M74: "D3",
    M82: "J3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  CDEFGIKL: {
    M79: "C3",
    M85: "G3",
    M81: "E3",
    M74: "D3",
    M82: "I3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  CDEFGIJL: {
    M79: "C3",
    M85: "G3",
    M81: "E3",
    M74: "D3",
    M82: "J3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  CDEFGIJK: {
    M79: "C3",
    M85: "G3",
    M81: "E3",
    M74: "D3",
    M82: "J3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  CDEFGHKL: {
    M79: "C3",
    M85: "G3",
    M81: "E3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  CDEFGHJL: {
    M79: "C3",
    M85: "G3",
    M81: "J3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "E3",
  },
  CDEFGHJK: {
    M79: "C3",
    M85: "G3",
    M81: "J3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "E3",
    M80: "K3",
  },
  CDEFGHIL: {
    M79: "C3",
    M85: "G3",
    M81: "E3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  CDEFGHIK: {
    M79: "C3",
    M85: "G3",
    M81: "E3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  CDEFGHIJ: {
    M79: "C3",
    M85: "G3",
    M81: "J3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "E3",
    M80: "I3",
  },
  BFGHIJKL: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "F3",
    M82: "I3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  BEGHIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "I3",
    M74: "B3",
    M82: "H3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  BEFHIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "F3",
    M82: "I3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  BEFGIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "F3",
    M82: "I3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  BEFGHJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "F3",
    M82: "H3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  BEFGHIKL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "F3",
    M82: "I3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  BEFGHIJL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "F3",
    M82: "H3",
    M77: "G3",
    M87: "L3",
    M80: "I3",
  },
  BEFGHIJK: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "F3",
    M82: "H3",
    M77: "G3",
    M87: "I3",
    M80: "K3",
  },
  BDGHIJKL: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "I3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  BDFHIJKL: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "I3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BDFGIJKL: {
    M79: "I3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "J3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BDFGHJKL: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "J3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BDFGHIKL: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "I3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BDFGHIJL: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "J3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  BDFGHIJK: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "J3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  BDEHIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "I3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  BDEGIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "I3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  BDEGHJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "H3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  BDEGHIKL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "I3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  BDEGHIJL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "H3",
    M77: "G3",
    M87: "L3",
    M80: "I3",
  },
  BDEGHIJK: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "H3",
    M77: "G3",
    M87: "I3",
    M80: "K3",
  },
  BDEFIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "I3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BDEFHJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BDEFHIKL: {
    M79: "E3",
    M85: "I3",
    M81: "B3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BDEFHIJL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  BDEFHIJK: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  BDEFGJKL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "J3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BDEFGIKL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "I3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BDEFGIJL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "J3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  BDEFGIJK: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "J3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  BDEFGHKL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BDEFGHJL: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "J3",
    M77: "F3",
    M87: "L3",
    M80: "E3",
  },
  BDEFGHJK: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "J3",
    M77: "F3",
    M87: "E3",
    M80: "K3",
  },
  BDEFGHIL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  BDEFGHIK: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  BDEFGHIJ: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "J3",
    M77: "F3",
    M87: "E3",
    M80: "I3",
  },
  BCGHIJKL: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "I3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  BCFHIJKL: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "I3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BCFGIJKL: {
    M79: "I3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "J3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BCFGHJKL: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "J3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BCFGHIKL: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "I3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BCFGHIJL: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "J3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  BCFGHIJK: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "J3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  BCEHIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "I3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  BCEGIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "I3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  BCEGHJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "H3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  BCEGHIKL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "I3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  BCEGHIJL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "H3",
    M77: "G3",
    M87: "L3",
    M80: "I3",
  },
  BCEGHIJK: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "H3",
    M77: "G3",
    M87: "I3",
    M80: "K3",
  },
  BCEFIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "I3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BCEFHJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BCEFHIKL: {
    M79: "E3",
    M85: "I3",
    M81: "B3",
    M74: "C3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BCEFHIJL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  BCEFHIJK: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "H3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  BCEFGJKL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "J3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BCEFGIKL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "I3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BCEFGIJL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "J3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  BCEFGIJK: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "J3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  BCEFGHKL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BCEFGHJL: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "J3",
    M77: "F3",
    M87: "L3",
    M80: "E3",
  },
  BCEFGHJK: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "J3",
    M77: "F3",
    M87: "E3",
    M80: "K3",
  },
  BCEFGHIL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  BCEFGHIK: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "H3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  BCEFGHIJ: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "J3",
    M77: "F3",
    M87: "E3",
    M80: "I3",
  },
  BCDHIJKL: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "I3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  BCDGIJKL: {
    M79: "I3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "J3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  BCDGHJKL: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "J3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  BCDGHIKL: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "I3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  BCDGHIJL: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "J3",
    M77: "D3",
    M87: "L3",
    M80: "I3",
  },
  BCDGHIJK: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "J3",
    M77: "D3",
    M87: "I3",
    M80: "K3",
  },
  BCDFIJKL: {
    M79: "C3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "I3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BCDFHJKL: {
    M79: "C3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BCDFHIKL: {
    M79: "C3",
    M85: "I3",
    M81: "B3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BCDFHIJL: {
    M79: "C3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  BCDFHIJK: {
    M79: "C3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  BCDFGJKL: {
    M79: "C3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "J3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BCDFGIKL: {
    M79: "C3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "I3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BCDFGIJL: {
    M79: "C3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "J3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  BCDFGIJK: {
    M79: "C3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "J3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  BCDFGHKL: {
    M79: "C3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BCDFGHJL: {
    M79: "C3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "J3",
  },
  BCDFGHJK: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "J3",
    M77: "F3",
    M87: "D3",
    M80: "K3",
  },
  BCDFGHIL: {
    M79: "C3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  BCDFGHIK: {
    M79: "C3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  BCDFGHIJ: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "J3",
    M77: "F3",
    M87: "D3",
    M80: "I3",
  },
  BCDEIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "I3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  BCDEHJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "H3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  BCDEHIKL: {
    M79: "E3",
    M85: "I3",
    M81: "B3",
    M74: "C3",
    M82: "H3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  BCDEHIJL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "H3",
    M77: "D3",
    M87: "L3",
    M80: "I3",
  },
  BCDEHIJK: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "H3",
    M77: "D3",
    M87: "I3",
    M80: "K3",
  },
  BCDEGJKL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "J3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  BCDEGIKL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "I3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  BCDEGIJL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "J3",
    M77: "D3",
    M87: "L3",
    M80: "I3",
  },
  BCDEGIJK: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "J3",
    M77: "D3",
    M87: "I3",
    M80: "K3",
  },
  BCDEGHKL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "H3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  BCDEGHJL: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "J3",
    M77: "D3",
    M87: "L3",
    M80: "E3",
  },
  BCDEGHJK: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "J3",
    M77: "D3",
    M87: "E3",
    M80: "K3",
  },
  BCDEGHIL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "H3",
    M77: "D3",
    M87: "L3",
    M80: "I3",
  },
  BCDEGHIK: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "H3",
    M77: "D3",
    M87: "I3",
    M80: "K3",
  },
  BCDEGHIJ: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "J3",
    M77: "D3",
    M87: "E3",
    M80: "I3",
  },
  BCDEFJKL: {
    M79: "C3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "E3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BCDEFIKL: {
    M79: "C3",
    M85: "E3",
    M81: "B3",
    M74: "D3",
    M82: "I3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BCDEFIJL: {
    M79: "C3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "E3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  BCDEFIJK: {
    M79: "C3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "E3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  BCDEFHKL: {
    M79: "C3",
    M85: "E3",
    M81: "B3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BCDEFHJL: {
    M79: "C3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "E3",
  },
  BCDEFHJK: {
    M79: "C3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "E3",
    M80: "K3",
  },
  BCDEFHIL: {
    M79: "C3",
    M85: "E3",
    M81: "B3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  BCDEFHIK: {
    M79: "C3",
    M85: "E3",
    M81: "B3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  BCDEFHIJ: {
    M79: "C3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "E3",
    M80: "I3",
  },
  BCDEFGKL: {
    M79: "C3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "E3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  BCDEFGJL: {
    M79: "C3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "J3",
    M77: "F3",
    M87: "L3",
    M80: "E3",
  },
  BCDEFGJK: {
    M79: "C3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "J3",
    M77: "F3",
    M87: "E3",
    M80: "K3",
  },
  BCDEFGIL: {
    M79: "C3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "E3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  BCDEFGIK: {
    M79: "C3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "E3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  BCDEFGIJ: {
    M79: "C3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "J3",
    M77: "F3",
    M87: "E3",
    M80: "I3",
  },
  BCDEFGHL: {
    M79: "C3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "L3",
    M80: "E3",
  },
  BCDEFGHK: {
    M79: "C3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "E3",
    M80: "K3",
  },
  BCDEFGHJ: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "J3",
    M77: "F3",
    M87: "D3",
    M80: "E3",
  },
  BCDEFGHI: {
    M79: "C3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "H3",
    M77: "F3",
    M87: "E3",
    M80: "I3",
  },
  AFGHIJKL: {
    M79: "H3",
    M85: "J3",
    M81: "I3",
    M74: "F3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  AEGHIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "I3",
    M74: "A3",
    M82: "H3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  AEFHIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "I3",
    M74: "F3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  AEFGIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "I3",
    M74: "F3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  AEFGHJKL: {
    M79: "E3",
    M85: "G3",
    M81: "J3",
    M74: "F3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  AEFGHIKL: {
    M79: "E3",
    M85: "G3",
    M81: "I3",
    M74: "F3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  AEFGHIJL: {
    M79: "E3",
    M85: "G3",
    M81: "J3",
    M74: "F3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "I3",
  },
  AEFGHIJK: {
    M79: "E3",
    M85: "G3",
    M81: "J3",
    M74: "F3",
    M82: "A3",
    M77: "H3",
    M87: "I3",
    M80: "K3",
  },
  ADGHIJKL: {
    M79: "H3",
    M85: "J3",
    M81: "I3",
    M74: "D3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  ADFHIJKL: {
    M79: "H3",
    M85: "J3",
    M81: "I3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ADFGIJKL: {
    M79: "I3",
    M85: "G3",
    M81: "J3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ADFGHJKL: {
    M79: "H3",
    M85: "G3",
    M81: "J3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ADFGHIKL: {
    M79: "H3",
    M85: "G3",
    M81: "I3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ADFGHIJL: {
    M79: "H3",
    M85: "G3",
    M81: "J3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  ADFGHIJK: {
    M79: "H3",
    M85: "G3",
    M81: "J3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  ADEHIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "I3",
    M74: "D3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  ADEGIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "I3",
    M74: "D3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  ADEGHJKL: {
    M79: "E3",
    M85: "G3",
    M81: "J3",
    M74: "D3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  ADEGHIKL: {
    M79: "E3",
    M85: "G3",
    M81: "I3",
    M74: "D3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  ADEGHIJL: {
    M79: "E3",
    M85: "G3",
    M81: "J3",
    M74: "D3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "I3",
  },
  ADEGHIJK: {
    M79: "E3",
    M85: "G3",
    M81: "J3",
    M74: "D3",
    M82: "A3",
    M77: "H3",
    M87: "I3",
    M80: "K3",
  },
  ADEFIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "I3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ADEFHJKL: {
    M79: "H3",
    M85: "J3",
    M81: "E3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ADEFHIKL: {
    M79: "H3",
    M85: "E3",
    M81: "I3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ADEFHIJL: {
    M79: "H3",
    M85: "J3",
    M81: "E3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  ADEFHIJK: {
    M79: "H3",
    M85: "J3",
    M81: "E3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  ADEFGJKL: {
    M79: "E3",
    M85: "G3",
    M81: "J3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ADEFGIKL: {
    M79: "E3",
    M85: "G3",
    M81: "I3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ADEFGIJL: {
    M79: "E3",
    M85: "G3",
    M81: "J3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  ADEFGIJK: {
    M79: "E3",
    M85: "G3",
    M81: "J3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  ADEFGHKL: {
    M79: "H3",
    M85: "G3",
    M81: "E3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ADEFGHJL: {
    M79: "H3",
    M85: "G3",
    M81: "J3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "E3",
  },
  ADEFGHJK: {
    M79: "H3",
    M85: "G3",
    M81: "J3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "E3",
    M80: "K3",
  },
  ADEFGHIL: {
    M79: "H3",
    M85: "G3",
    M81: "E3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  ADEFGHIK: {
    M79: "H3",
    M85: "G3",
    M81: "E3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  ADEFGHIJ: {
    M79: "H3",
    M85: "G3",
    M81: "J3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "E3",
    M80: "I3",
  },
  ACGHIJKL: {
    M79: "H3",
    M85: "J3",
    M81: "I3",
    M74: "C3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  ACFHIJKL: {
    M79: "H3",
    M85: "J3",
    M81: "I3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ACFGIJKL: {
    M79: "I3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ACFGHJKL: {
    M79: "H3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ACFGHIKL: {
    M79: "H3",
    M85: "G3",
    M81: "I3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ACFGHIJL: {
    M79: "H3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  ACFGHIJK: {
    M79: "H3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  ACEHIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "I3",
    M74: "C3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  ACEGIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "I3",
    M74: "C3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  ACEGHJKL: {
    M79: "E3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  ACEGHIKL: {
    M79: "E3",
    M85: "G3",
    M81: "I3",
    M74: "C3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  ACEGHIJL: {
    M79: "E3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "I3",
  },
  ACEGHIJK: {
    M79: "E3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "A3",
    M77: "H3",
    M87: "I3",
    M80: "K3",
  },
  ACEFIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "I3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ACEFHJKL: {
    M79: "H3",
    M85: "J3",
    M81: "E3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ACEFHIKL: {
    M79: "H3",
    M85: "E3",
    M81: "I3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ACEFHIJL: {
    M79: "H3",
    M85: "J3",
    M81: "E3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  ACEFHIJK: {
    M79: "H3",
    M85: "J3",
    M81: "E3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  ACEFGJKL: {
    M79: "E3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ACEFGIKL: {
    M79: "E3",
    M85: "G3",
    M81: "I3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ACEFGIJL: {
    M79: "E3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  ACEFGIJK: {
    M79: "E3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  ACEFGHKL: {
    M79: "H3",
    M85: "G3",
    M81: "E3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ACEFGHJL: {
    M79: "H3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "E3",
  },
  ACEFGHJK: {
    M79: "H3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "E3",
    M80: "K3",
  },
  ACEFGHIL: {
    M79: "H3",
    M85: "G3",
    M81: "E3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  ACEFGHIK: {
    M79: "H3",
    M85: "G3",
    M81: "E3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  ACEFGHIJ: {
    M79: "H3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "E3",
    M80: "I3",
  },
  ACDHIJKL: {
    M79: "H3",
    M85: "J3",
    M81: "I3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  ACDGIJKL: {
    M79: "I3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  ACDGHJKL: {
    M79: "H3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  ACDGHIKL: {
    M79: "H3",
    M85: "G3",
    M81: "I3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  ACDGHIJL: {
    M79: "H3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "I3",
  },
  ACDGHIJK: {
    M79: "H3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "I3",
    M80: "K3",
  },
  ACDFIJKL: {
    M79: "C3",
    M85: "J3",
    M81: "I3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ACDFHJKL: {
    M79: "H3",
    M85: "J3",
    M81: "F3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  ACDFHIKL: {
    M79: "H3",
    M85: "F3",
    M81: "I3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  ACDFHIJL: {
    M79: "H3",
    M85: "J3",
    M81: "F3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "I3",
  },
  ACDFHIJK: {
    M79: "H3",
    M85: "J3",
    M81: "F3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "I3",
    M80: "K3",
  },
  ACDFGJKL: {
    M79: "C3",
    M85: "G3",
    M81: "J3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ACDFGIKL: {
    M79: "C3",
    M85: "G3",
    M81: "I3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ACDFGIJL: {
    M79: "C3",
    M85: "G3",
    M81: "J3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  ACDFGIJK: {
    M79: "C3",
    M85: "G3",
    M81: "J3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  ACDFGHKL: {
    M79: "H3",
    M85: "G3",
    M81: "F3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  ACDFGHJL: {
    M79: "C3",
    M85: "G3",
    M81: "J3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "H3",
  },
  ACDFGHJK: {
    M79: "H3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "D3",
    M80: "K3",
  },
  ACDFGHIL: {
    M79: "H3",
    M85: "G3",
    M81: "F3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "I3",
  },
  ACDFGHIK: {
    M79: "H3",
    M85: "G3",
    M81: "F3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "I3",
    M80: "K3",
  },
  ACDFGHIJ: {
    M79: "H3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "D3",
    M80: "I3",
  },
  ACDEIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "I3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  ACDEHJKL: {
    M79: "H3",
    M85: "J3",
    M81: "E3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  ACDEHIKL: {
    M79: "H3",
    M85: "E3",
    M81: "I3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  ACDEHIJL: {
    M79: "H3",
    M85: "J3",
    M81: "E3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "I3",
  },
  ACDEHIJK: {
    M79: "H3",
    M85: "J3",
    M81: "E3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "I3",
    M80: "K3",
  },
  ACDEGJKL: {
    M79: "E3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  ACDEGIKL: {
    M79: "E3",
    M85: "G3",
    M81: "I3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  ACDEGIJL: {
    M79: "E3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "I3",
  },
  ACDEGIJK: {
    M79: "E3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "I3",
    M80: "K3",
  },
  ACDEGHKL: {
    M79: "H3",
    M85: "G3",
    M81: "E3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  ACDEGHJL: {
    M79: "H3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "E3",
  },
  ACDEGHJK: {
    M79: "H3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "E3",
    M80: "K3",
  },
  ACDEGHIL: {
    M79: "H3",
    M85: "G3",
    M81: "E3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "I3",
  },
  ACDEGHIK: {
    M79: "H3",
    M85: "G3",
    M81: "E3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "I3",
    M80: "K3",
  },
  ACDEGHIJ: {
    M79: "H3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "E3",
    M80: "I3",
  },
  ACDEFJKL: {
    M79: "C3",
    M85: "J3",
    M81: "E3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ACDEFIKL: {
    M79: "C3",
    M85: "E3",
    M81: "I3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ACDEFIJL: {
    M79: "C3",
    M85: "J3",
    M81: "E3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  ACDEFIJK: {
    M79: "C3",
    M85: "J3",
    M81: "E3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  ACDEFHKL: {
    M79: "H3",
    M85: "E3",
    M81: "F3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  ACDEFHJL: {
    M79: "H3",
    M85: "J3",
    M81: "F3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "E3",
  },
  ACDEFHJK: {
    M79: "H3",
    M85: "J3",
    M81: "E3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "D3",
    M80: "K3",
  },
  ACDEFHIL: {
    M79: "H3",
    M85: "E3",
    M81: "F3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "I3",
  },
  ACDEFHIK: {
    M79: "H3",
    M85: "E3",
    M81: "F3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "I3",
    M80: "K3",
  },
  ACDEFHIJ: {
    M79: "H3",
    M85: "J3",
    M81: "E3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "D3",
    M80: "I3",
  },
  ACDEFGKL: {
    M79: "C3",
    M85: "G3",
    M81: "E3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ACDEFGJL: {
    M79: "C3",
    M85: "G3",
    M81: "J3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "E3",
  },
  ACDEFGJK: {
    M79: "C3",
    M85: "G3",
    M81: "J3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "E3",
    M80: "K3",
  },
  ACDEFGIL: {
    M79: "C3",
    M85: "G3",
    M81: "E3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  ACDEFGIK: {
    M79: "C3",
    M85: "G3",
    M81: "E3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  ACDEFGIJ: {
    M79: "C3",
    M85: "G3",
    M81: "J3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "E3",
    M80: "I3",
  },
  ACDEFGHL: {
    M79: "H3",
    M85: "G3",
    M81: "F3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "E3",
  },
  ACDEFGHK: {
    M79: "H3",
    M85: "G3",
    M81: "E3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "D3",
    M80: "K3",
  },
  ACDEFGHJ: {
    M79: "H3",
    M85: "G3",
    M81: "J3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "D3",
    M80: "E3",
  },
  ACDEFGHI: {
    M79: "H3",
    M85: "G3",
    M81: "E3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "D3",
    M80: "I3",
  },
  ABGHIJKL: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "A3",
    M82: "I3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  ABFHIJKL: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "A3",
    M82: "I3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ABFGIJKL: {
    M79: "I3",
    M85: "J3",
    M81: "B3",
    M74: "F3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  ABFGHJKL: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "F3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  ABFGHIKL: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "A3",
    M82: "I3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ABFGHIJL: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "F3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "I3",
  },
  ABFGHIJK: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "F3",
    M82: "A3",
    M77: "G3",
    M87: "I3",
    M80: "K3",
  },
  ABEHIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "A3",
    M82: "I3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  ABEGIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "A3",
    M82: "I3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  ABEGHJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "A3",
    M82: "H3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  ABEGHIKL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "A3",
    M82: "I3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  ABEGHIJL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "A3",
    M82: "H3",
    M77: "G3",
    M87: "L3",
    M80: "I3",
  },
  ABEGHIJK: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "A3",
    M82: "H3",
    M77: "G3",
    M87: "I3",
    M80: "K3",
  },
  ABEFIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "A3",
    M82: "I3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ABEFHJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "F3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  ABEFHIKL: {
    M79: "E3",
    M85: "I3",
    M81: "B3",
    M74: "F3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  ABEFHIJL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "F3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "I3",
  },
  ABEFHIJK: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "F3",
    M82: "A3",
    M77: "H3",
    M87: "I3",
    M80: "K3",
  },
  ABEFGJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "F3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  ABEFGIKL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "A3",
    M82: "I3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ABEFGIJL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "F3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "I3",
  },
  ABEFGIJK: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "F3",
    M82: "A3",
    M77: "G3",
    M87: "I3",
    M80: "K3",
  },
  ABEFGHKL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "F3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  ABEFGHJL: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "F3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "E3",
  },
  ABEFGHJK: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "F3",
    M82: "A3",
    M77: "G3",
    M87: "E3",
    M80: "K3",
  },
  ABEFGHIL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "F3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "I3",
  },
  ABEFGHIK: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "F3",
    M82: "A3",
    M77: "H3",
    M87: "I3",
    M80: "K3",
  },
  ABEFGHIJ: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "F3",
    M82: "A3",
    M77: "G3",
    M87: "E3",
    M80: "I3",
  },
  ABDHIJKL: {
    M79: "I3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  ABDGIJKL: {
    M79: "I3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  ABDGHJKL: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  ABDGHIKL: {
    M79: "I3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  ABDGHIJL: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "I3",
  },
  ABDGHIJK: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "G3",
    M87: "I3",
    M80: "K3",
  },
  ABDFIJKL: {
    M79: "I3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ABDFHJKL: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ABDFHIKL: {
    M79: "H3",
    M85: "I3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ABDFHIJL: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  ABDFHIJK: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  ABDFGJKL: {
    M79: "F3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  ABDFGIKL: {
    M79: "I3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ABDFGIJL: {
    M79: "F3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "I3",
  },
  ABDFGIJK: {
    M79: "F3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "G3",
    M87: "I3",
    M80: "K3",
  },
  ABDFGHKL: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ABDFGHJL: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "J3",
  },
  ABDFGHJK: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "J3",
    M80: "K3",
  },
  ABDFGHIL: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  ABDFGHIK: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  ABDFGHIJ: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "I3",
    M80: "J3",
  },
  ABDEIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "A3",
    M82: "I3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  ABDEHJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  ABDEHIKL: {
    M79: "E3",
    M85: "I3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  ABDEHIJL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "I3",
  },
  ABDEHIJK: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "H3",
    M87: "I3",
    M80: "K3",
  },
  ABDEGJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  ABDEGIKL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "A3",
    M82: "I3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  ABDEGIJL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "I3",
  },
  ABDEGIJK: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "G3",
    M87: "I3",
    M80: "K3",
  },
  ABDEGHKL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  ABDEGHJL: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "E3",
  },
  ABDEGHJK: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "G3",
    M87: "E3",
    M80: "K3",
  },
  ABDEGHIL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "I3",
  },
  ABDEGHIK: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "H3",
    M87: "I3",
    M80: "K3",
  },
  ABDEGHIJ: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "G3",
    M87: "E3",
    M80: "I3",
  },
  ABDEFJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ABDEFIKL: {
    M79: "E3",
    M85: "I3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ABDEFIJL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  ABDEFIJK: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  ABDEFHKL: {
    M79: "H3",
    M85: "E3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ABDEFHJL: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "E3",
  },
  ABDEFHJK: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "E3",
    M80: "K3",
  },
  ABDEFHIL: {
    M79: "H3",
    M85: "E3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  ABDEFHIK: {
    M79: "H3",
    M85: "E3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  ABDEFHIJ: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "E3",
    M80: "I3",
  },
  ABDEFGKL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ABDEFGJL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "J3",
  },
  ABDEFGJK: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "J3",
    M80: "K3",
  },
  ABDEFGIL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  ABDEFGIK: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  ABDEFGIJ: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "I3",
    M80: "J3",
  },
  ABDEFGHL: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "E3",
  },
  ABDEFGHK: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "E3",
    M80: "K3",
  },
  ABDEFGHJ: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "E3",
    M80: "J3",
  },
  ABDEFGHI: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "E3",
    M80: "I3",
  },
  ABCHIJKL: {
    M79: "I3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  ABCGIJKL: {
    M79: "I3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  ABCGHJKL: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  ABCGHIKL: {
    M79: "I3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  ABCGHIJL: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "I3",
  },
  ABCGHIJK: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "G3",
    M87: "I3",
    M80: "K3",
  },
  ABCFIJKL: {
    M79: "I3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ABCFHJKL: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ABCFHIKL: {
    M79: "H3",
    M85: "I3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ABCFHIJL: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  ABCFHIJK: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  ABCFGJKL: {
    M79: "C3",
    M85: "J3",
    M81: "B3",
    M74: "F3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  ABCFGIKL: {
    M79: "I3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ABCFGIJL: {
    M79: "C3",
    M85: "J3",
    M81: "B3",
    M74: "F3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "I3",
  },
  ABCFGIJK: {
    M79: "C3",
    M85: "J3",
    M81: "B3",
    M74: "F3",
    M82: "A3",
    M77: "G3",
    M87: "I3",
    M80: "K3",
  },
  ABCFGHKL: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ABCFGHJL: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "J3",
  },
  ABCFGHJK: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "J3",
    M80: "K3",
  },
  ABCFGHIL: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  ABCFGHIK: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  ABCFGHIJ: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "I3",
    M80: "J3",
  },
  ABCEIJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "A3",
    M82: "I3",
    M77: "C3",
    M87: "L3",
    M80: "K3",
  },
  ABCEHJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  ABCEHIKL: {
    M79: "E3",
    M85: "I3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  ABCEHIJL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "I3",
  },
  ABCEHIJK: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "H3",
    M87: "I3",
    M80: "K3",
  },
  ABCEGJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  ABCEGIKL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "A3",
    M82: "I3",
    M77: "C3",
    M87: "L3",
    M80: "K3",
  },
  ABCEGIJL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "I3",
  },
  ABCEGIJK: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "G3",
    M87: "I3",
    M80: "K3",
  },
  ABCEGHKL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "K3",
  },
  ABCEGHJL: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "E3",
  },
  ABCEGHJK: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "G3",
    M87: "E3",
    M80: "K3",
  },
  ABCEGHIL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "H3",
    M87: "L3",
    M80: "I3",
  },
  ABCEGHIK: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "H3",
    M87: "I3",
    M80: "K3",
  },
  ABCEGHIJ: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "G3",
    M87: "E3",
    M80: "I3",
  },
  ABCEFJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ABCEFIKL: {
    M79: "E3",
    M85: "I3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ABCEFIJL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  ABCEFIJK: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  ABCEFHKL: {
    M79: "H3",
    M85: "E3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ABCEFHJL: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "E3",
  },
  ABCEFHJK: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "E3",
    M80: "K3",
  },
  ABCEFHIL: {
    M79: "H3",
    M85: "E3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  ABCEFHIK: {
    M79: "H3",
    M85: "E3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  ABCEFHIJ: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "E3",
    M80: "I3",
  },
  ABCEFGKL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ABCEFGJL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "J3",
  },
  ABCEFGJK: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "J3",
    M80: "K3",
  },
  ABCEFGIL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  ABCEFGIK: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  ABCEFGIJ: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "I3",
    M80: "J3",
  },
  ABCEFGHL: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "E3",
  },
  ABCEFGHK: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "E3",
    M80: "K3",
  },
  ABCEFGHJ: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "E3",
    M80: "J3",
  },
  ABCEFGHI: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "E3",
    M80: "I3",
  },
  ABCDIJKL: {
    M79: "I3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  ABCDHJKL: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  ABCDHIKL: {
    M79: "H3",
    M85: "I3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  ABCDHIJL: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "I3",
  },
  ABCDHIJK: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "I3",
    M80: "K3",
  },
  ABCDGJKL: {
    M79: "C3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "K3",
  },
  ABCDGIKL: {
    M79: "I3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  ABCDGIJL: {
    M79: "C3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "G3",
    M87: "L3",
    M80: "I3",
  },
  ABCDGIJK: {
    M79: "C3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "G3",
    M87: "I3",
    M80: "K3",
  },
  ABCDGHKL: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  ABCDGHJL: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "J3",
  },
  ABCDGHJK: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "J3",
    M80: "K3",
  },
  ABCDGHIL: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "I3",
  },
  ABCDGHIK: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "I3",
    M80: "K3",
  },
  ABCDGHIJ: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "I3",
    M80: "J3",
  },
  ABCDFJKL: {
    M79: "C3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ABCDFIKL: {
    M79: "C3",
    M85: "I3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ABCDFIJL: {
    M79: "C3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  ABCDFIJK: {
    M79: "C3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  ABCDFHKL: {
    M79: "H3",
    M85: "F3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  ABCDFHJL: {
    M79: "C3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "H3",
  },
  ABCDFHJK: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "D3",
    M80: "K3",
  },
  ABCDFHIL: {
    M79: "H3",
    M85: "F3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "I3",
  },
  ABCDFHIK: {
    M79: "H3",
    M85: "F3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "I3",
    M80: "K3",
  },
  ABCDFHIJ: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "D3",
    M80: "I3",
  },
  ABCDFGKL: {
    M79: "C3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ABCDFGJL: {
    M79: "C3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "J3",
  },
  ABCDFGJK: {
    M79: "C3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "J3",
    M80: "K3",
  },
  ABCDFGIL: {
    M79: "C3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  ABCDFGIK: {
    M79: "C3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  ABCDFGIJ: {
    M79: "C3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "I3",
    M80: "J3",
  },
  ABCDFGHL: {
    M79: "C3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "H3",
  },
  ABCDFGHK: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "D3",
    M80: "K3",
  },
  ABCDFGHJ: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "D3",
    M80: "J3",
  },
  ABCDFGHI: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "D3",
    M80: "I3",
  },
  ABCDEJKL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  ABCDEIKL: {
    M79: "E3",
    M85: "I3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  ABCDEIJL: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "I3",
  },
  ABCDEIJK: {
    M79: "E3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "I3",
    M80: "K3",
  },
  ABCDEHKL: {
    M79: "H3",
    M85: "E3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  ABCDEHJL: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "E3",
  },
  ABCDEHJK: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "E3",
    M80: "K3",
  },
  ABCDEHIL: {
    M79: "H3",
    M85: "E3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "I3",
  },
  ABCDEHIK: {
    M79: "H3",
    M85: "E3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "I3",
    M80: "K3",
  },
  ABCDEHIJ: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "E3",
    M80: "I3",
  },
  ABCDEGKL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "K3",
  },
  ABCDEGJL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "J3",
  },
  ABCDEGJK: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "J3",
    M80: "K3",
  },
  ABCDEGIL: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "I3",
  },
  ABCDEGIK: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "I3",
    M80: "K3",
  },
  ABCDEGIJ: {
    M79: "E3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "I3",
    M80: "J3",
  },
  ABCDEGHL: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "E3",
  },
  ABCDEGHK: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "E3",
    M80: "K3",
  },
  ABCDEGHJ: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "E3",
    M80: "J3",
  },
  ABCDEGHI: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "E3",
    M80: "I3",
  },
  ABCDEFKL: {
    M79: "C3",
    M85: "E3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "K3",
  },
  ABCDEFJL: {
    M79: "C3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "E3",
  },
  ABCDEFJK: {
    M79: "C3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "E3",
    M80: "K3",
  },
  ABCDEFIL: {
    M79: "C3",
    M85: "E3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "I3",
  },
  ABCDEFIK: {
    M79: "C3",
    M85: "E3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "I3",
    M80: "K3",
  },
  ABCDEFIJ: {
    M79: "C3",
    M85: "J3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "E3",
    M80: "I3",
  },
  ABCDEFHL: {
    M79: "H3",
    M85: "F3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "D3",
    M87: "L3",
    M80: "E3",
  },
  ABCDEFHK: {
    M79: "H3",
    M85: "E3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "D3",
    M80: "K3",
  },
  ABCDEFHJ: {
    M79: "H3",
    M85: "J3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "D3",
    M80: "E3",
  },
  ABCDEFHI: {
    M79: "H3",
    M85: "E3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "D3",
    M80: "I3",
  },
  ABCDEFGL: {
    M79: "C3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "L3",
    M80: "E3",
  },
  ABCDEFGK: {
    M79: "C3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "E3",
    M80: "K3",
  },
  ABCDEFGJ: {
    M79: "C3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "E3",
    M80: "J3",
  },
  ABCDEFGI: {
    M79: "C3",
    M85: "G3",
    M81: "B3",
    M74: "D3",
    M82: "A3",
    M77: "F3",
    M87: "E3",
    M80: "I3",
  },
  ABCDEFGH: {
    M79: "H3",
    M85: "G3",
    M81: "B3",
    M74: "C3",
    M82: "A3",
    M77: "F3",
    M87: "D3",
    M80: "E3",
  },
};

function getThirdGroupFromCode(code: string | undefined): GroupKey | "" {
  if (!code) return "";
  if (code.charAt(0) === "3") return code.charAt(1) as GroupKey;
  return code.charAt(0) as GroupKey;
}

function getSelectedThirdGroupsFromAssignments(
  thirds: ThirdAssignments
): GroupKey[] {
  const seen: Record<string, boolean> = {};
  const out: GroupKey[] = [];
  for (let i = 0; i < THIRD_SLOT_ORDER.length; i++) {
    const slot = THIRD_SLOT_ORDER[i];
    const group = getThirdGroupFromCode(thirds[slot]);
    if (group && !seen[group]) {
      seen[group] = true;
      out.push(group);
    }
  }
  out.sort();
  return out;
}

function buildAnnexeCKey(groups: GroupKey[]): string {
  const copy = groups.slice();
  copy.sort();
  return copy.join("");
}

function buildThirdAssignmentsFromAdvancers(
  groups: GroupKey[]
): ThirdAssignments {
  if (groups.length !== 8) return {};
  const route = ANNEXE_C_LOOKUP[buildAnnexeCKey(groups)];
  if (!route) return {};
  return route;
}

function buildSavedState(
  groupPicks: GroupPicks,
  thirdAssignments: ThirdAssignments,
  winnerSelections: WinnerSelections
): SavedPlannerState {
  return {
    groupPicks: groupPicks,
    thirdAssignments: thirdAssignments,
    winnerSelections: winnerSelections,
  };
}

function normalizeSavedState(input: any): SavedPlannerState | null {
  if (!input) return null;
  if (!input.groupPicks) return null;
  if (!input.thirdAssignments) return null;
  if (!input.winnerSelections) return null;
  return {
    groupPicks: input.groupPicks as GroupPicks,
    thirdAssignments: input.thirdAssignments as ThirdAssignments,
    winnerSelections: input.winnerSelections as WinnerSelections,
  };
}

function findBracketMatch(
  bracket: Record<RoundKey, MatchRow[]>,
  id: string
): MatchRow | null {
  for (let i = 0; i < ROUND_KEYS.length; i++) {
    const round = ROUND_KEYS[i];
    const matches = bracket[round];
    for (let j = 0; j < matches.length; j++) {
      if (matches[j].match === id) return matches[j];
    }
  }
  return null;
}

function encodeCompactState(state: SavedPlannerState): string {
  const groupPart = GROUP_ORDER.map((group) => {
    const teams = GROUPS[group] as readonly string[];
    const first = teams.indexOf(state.groupPicks[group].first);
    const second = teams.indexOf(state.groupPicks[group].second);
    const third = teams.indexOf(state.groupPicks[group].third);
    return `${first < 0 ? 0 : first}${second < 0 ? 1 : second}${
      third < 0 ? 2 : third
    }`;
  }).join("");

  const thirdPart = THIRD_SLOT_ORDER.map((slot) => {
    const allowed = THIRD_PLACE_ALLOWED_GROUPS[slot];
    const code = state.thirdAssignments[slot] || `${allowed[0]}3`;
    const selectedGroup = code.charAt(0) as GroupKey;
    const idx = allowed.indexOf(selectedGroup);
    return (idx < 0 ? 0 : idx).toString(36);
  }).join("");

  const bracket = buildBracket(
    state.groupPicks,
    state.thirdAssignments,
    state.winnerSelections
  );
  const winnerPart = WINNER_ORDER.map((id) => {
    const match = findBracketMatch(bracket, id);
    if (!match) return "0";
    const picked = state.winnerSelections[id] || "";
    if (picked && picked === match.teamA) return "1";
    if (picked && picked === match.teamB) return "2";
    return "0";
  }).join("");

  return `${groupPart}~${thirdPart}~${winnerPart}`;
}

function decodeCompactState(token: string): SavedPlannerState | null {
  try {
    const parts = token.split("~");
    if (parts.length !== 3) return null;
    const groupPart = parts[0];
    const thirdPart = parts[1];
    const winnerPart = parts[2];

    if (groupPart.length !== GROUP_ORDER.length * 3) return null;
    if (thirdPart.length !== THIRD_SLOT_ORDER.length) return null;
    if (winnerPart.length !== WINNER_ORDER.length) return null;

    const groupPicks = {} as GroupPicks;
    for (let i = 0; i < GROUP_ORDER.length; i++) {
      const group = GROUP_ORDER[i];
      const teams = GROUPS[group] as readonly string[];
      const start = i * 3;
      const firstIdx = parseInt(groupPart.charAt(start), 10);
      const secondIdx = parseInt(groupPart.charAt(start + 1), 10);
      const thirdIdx = parseInt(groupPart.charAt(start + 2), 10);
      groupPicks[group] = {
        first: teams[firstIdx] || teams[0],
        second: teams[secondIdx] || teams[1] || teams[0],
        third: teams[thirdIdx] || teams[2] || teams[0],
      };
    }

    const thirdAssignments = {} as ThirdAssignments;
    for (let i = 0; i < THIRD_SLOT_ORDER.length; i++) {
      const slot = THIRD_SLOT_ORDER[i];
      const allowed = THIRD_PLACE_ALLOWED_GROUPS[slot];
      const idx = parseInt(thirdPart.charAt(i), 36);
      const group = allowed[idx] || allowed[0];
      thirdAssignments[slot] = `${group}3`;
    }

    const winnerSelections = {} as WinnerSelections;
    for (let i = 0; i < WINNER_ORDER.length; i++) {
      const id = WINNER_ORDER[i];
      const currentBracket = buildBracket(
        groupPicks,
        thirdAssignments,
        winnerSelections
      );
      const match = findBracketMatch(currentBracket, id);
      const code = winnerPart.charAt(i);
      if (!match) continue;
      if (code === "1" && match.teamA) winnerSelections[id] = match.teamA;
      if (code === "2" && match.teamB) winnerSelections[id] = match.teamB;
    }

    return {
      groupPicks: groupPicks,
      thirdAssignments: thirdAssignments,
      winnerSelections: winnerSelections,
    };
  } catch (err) {
    return null;
  }
}

function getUrlParam(name: string): string {
  if (typeof window === "undefined") return "";
  const href = window.location.href;
  const queryIndex = href.indexOf("?");
  if (queryIndex === -1) return "";
  const query = href.substring(queryIndex + 1).split("#")[0];
  const pairs = query.split("&");
  for (let i = 0; i < pairs.length; i++) {
    const item = pairs[i].split("=");
    if (item[0] === name) return item.slice(1).join("=");
  }
  return "";
}

function loadSharedStateFromUrl(): SavedPlannerState | null {
  const compact = getUrlParam("s");
  if (compact) {
    const decoded = decodeCompactState(compact);
    if (decoded) return decoded;
  }

  const legacy = getUrlParam("share");
  if (legacy) {
    try {
      const parsed = JSON.parse(decodeURIComponent(legacy));
      return normalizeSavedState(parsed);
    } catch (err) {
      return null;
    }
  }

  return null;
}

function saveStateToLocal(state: SavedPlannerState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch (err) {}
}

function loadStateFromLocal(): SavedPlannerState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return null;
    return normalizeSavedState(JSON.parse(raw));
  } catch (err) {
    return null;
  }
}

function buildShareLink(state: SavedPlannerState): string {
  if (typeof window === "undefined") return "";
  const base = window.location.href.split("?")[0].split("#")[0];
  return `${base}?s=${encodeCompactState(state)}`;
}

function uniqueValues(values: string[]): string[] {
  const seen: Record<string, boolean> = {};
  const out: string[] = [];
  for (let i = 0; i < values.length; i++) {
    const value = values[i];
    if (!seen[value]) {
      seen[value] = true;
      out.push(value);
    }
  }
  return out;
}

function copyTextWithFallback(
  value: string,
  onSuccess: () => void,
  onFallback: () => void
) {
  if (
    typeof navigator !== "undefined" &&
    navigator.clipboard &&
    navigator.clipboard.writeText
  ) {
    navigator.clipboard.writeText(value).then(onSuccess).catch(onFallback);
    return;
  }
  onFallback();
}

function resolveTeamFromSlot(
  slot: string | undefined,
  groupPicks: GroupPicks,
  winners: WinnerSelections
) {
  if (!slot) return "";
  if (slot.indexOf("W") === 0) return winners[`M${slot.slice(1)}`] || "";
  if (/^[12][A-L]$/.test(slot)) {
    const group = slot[1] as GroupKey;
    return slot[0] === "1" ? groupPicks[group].first : groupPicks[group].second;
  }
  return "";
}

function resolveThirdPlaceTeam(
  match: MatchRow,
  groupPicks: GroupPicks,
  thirds: ThirdAssignments
) {
  if (!match.thirdSlotId) return "";
  const code = thirds[match.thirdSlotId];
  const group = getThirdGroupFromCode(code);
  if (!group) return "";
  return groupPicks[group].third;
}

function buildBracket(
  groupPicks: GroupPicks,
  thirds: ThirdAssignments,
  winners: WinnerSelections
): Record<RoundKey, MatchRow[]> {
  const out = {} as Record<RoundKey, MatchRow[]>;
  for (const round of ROUND_KEYS) {
    out[round] = KNOCKOUT_MATCHES[round].map((m) => ({
      ...m,
      teamA:
        m.slotA && m.slotA.indexOf("3") === 0
          ? resolveThirdPlaceTeam(m, groupPicks, thirds)
          : resolveTeamFromSlot(m.slotA, groupPicks, winners),
      teamB:
        m.slotB && m.slotB.indexOf("3") === 0
          ? resolveThirdPlaceTeam(m, groupPicks, thirds)
          : resolveTeamFromSlot(m.slotB, groupPicks, winners),
    }));
  }
  return out;
}

function confidence(teamA?: string, teamB?: string) {
  const a = TEAM_STRENGTH[teamA || ""] || 50;
  const b = TEAM_STRENGTH[teamB || ""] || 50;
  const diff = Math.abs(a - b);
  if (diff >= 10) return "Heavy favorite";
  if (diff >= 5) return "Favorite";
  return "Tight matchup";
}

function runSanityChecks() {
  const bracket = buildBracket(
    DEFAULT_GROUP_PICKS,
    DEFAULT_THIRD_ASSIGNMENTS,
    DEFAULT_WINNERS
  );

  const getMatch = (round: RoundKey, id: string) => {
    const matches = bracket[round];
    for (let i = 0; i < matches.length; i++) {
      if (matches[i].match === id) return matches[i];
    }
    return null;
  };

  const m89 = getMatch("r16", "M89");
  const m90 = getMatch("r16", "M90");
  const m97 = getMatch("qf", "M97");

  if (
    !m89 ||
    m89.teamA !== DEFAULT_WINNERS.M74 ||
    m89.teamB !== DEFAULT_WINNERS.M77
  ) {
    throw new Error("M89 bad");
  }

  if (
    !m90 ||
    m90.teamA !== DEFAULT_WINNERS.M73 ||
    m90.teamB !== DEFAULT_WINNERS.M75
  ) {
    throw new Error("M90 bad");
  }

  if (
    !m97 ||
    m97.teamA !== DEFAULT_WINNERS.M89 ||
    m97.teamB !== DEFAULT_WINNERS.M90
  ) {
    throw new Error("M97 bad");
  }

  if (GROUP_STAGE_MATCHES.length !== 72) {
    throw new Error("Need 72 group matches");
  }
}
runSanityChecks();

const styles = {
  page: {
    minHeight: "100vh",
    background:
      "linear-gradient(180deg, #f8fafc 0%, #eff6ff 35%, #f8fafc 100%)",
    padding: 16,
    fontFamily: "Arial, sans-serif",
    color: "#0f172a",
  } as React.CSSProperties,
  container: {
    maxWidth: 1400,
    margin: "0 auto",
    display: "grid",
    gap: 24,
  } as React.CSSProperties,
  banner: {
    borderRadius: 30,
    padding: 26,
    color: "white",
    background:
      "linear-gradient(135deg, #0f172a 0%, #1d4ed8 38%, #2563eb 68%, #0ea5e9 100%)",
    border: "1px solid rgba(191, 219, 254, 0.35)",
    boxShadow: "0 18px 42px rgba(30,58,138,0.22)",
  } as React.CSSProperties,
  row: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: 16,
    flexWrap: "wrap",
  } as React.CSSProperties,
  cardGrid3: {
    display: "grid",
    gap: 16,
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
  } as React.CSSProperties,
  cardGrid2: {
    display: "grid",
    gap: 16,
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
  } as React.CSSProperties,
  cardGridGroups: {
    display: "grid",
    gap: 16,
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  } as React.CSSProperties,
  card: {
    background: "linear-gradient(180deg, #ffffff 0%, #f9fbff 100%)",
    borderRadius: 24,
    border: "1px solid #dbe4f0",
    boxShadow: "0 10px 28px rgba(15,23,42,0.07)",
  } as React.CSSProperties,
  softBlue: {
    background:
      "linear-gradient(135deg, #ffffff 0%, #eef4ff 58%, #f8fbff 100%)",
    border: "1px solid #cfe0ff",
    boxShadow: "0 14px 36px rgba(37,99,235,0.08)",
  } as React.CSSProperties,
  p20: { padding: 20 } as React.CSSProperties,
  p24: { padding: 24 } as React.CSSProperties,
  tabBar: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
    padding: 8,
    borderRadius: 22,
    background:
      "linear-gradient(90deg, #0f172a 0%, #1d4ed8 45%, #2563eb 72%, #0ea5e9 100%)",
    boxShadow: "0 12px 24px rgba(30,58,138,0.14)",
  } as React.CSSProperties,
  tabButton: (active: boolean): React.CSSProperties => ({
    border: active
      ? "1px solid rgba(255,255,255,0.92)"
      : "1px solid transparent",
    cursor: "pointer",
    padding: "10px 16px",
    borderRadius: 14,
    fontWeight: 700,
    background: active ? "rgba(255,255,255,0.98)" : "rgba(255,255,255,0.08)",
    color: active ? "#1e3a8a" : "white",
    boxShadow: active ? "0 8px 18px rgba(15,23,42,0.12)" : "none",
  }),
  input: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: 14,
    border: "1px solid #cbd5e1",
    background: "white",
    boxShadow: "inset 0 1px 2px rgba(15,23,42,0.04)",
  } as React.CSSProperties,
  select: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: 14,
    border: "1px solid #cbd5e1",
    background: "white",
    boxShadow: "inset 0 1px 2px rgba(15,23,42,0.04)",
  } as React.CSSProperties,
  buttonSecondary: {
    border: "1px solid rgba(255,255,255,0.3)",
    background: "rgba(255,255,255,0.15)",
    color: "white",
    padding: "10px 16px",
    borderRadius: 16,
    cursor: "pointer",
    fontWeight: 700,
  } as React.CSSProperties,
  buttonOutline: {
    border: "1px solid #c7d2e6",
    background: "linear-gradient(180deg, #ffffff 0%, #f8fbff 100%)",
    color: "#0f172a",
    padding: "10px 14px",
    borderRadius: 14,
    cursor: "pointer",
    fontWeight: 600,
    boxShadow: "0 6px 14px rgba(15,23,42,0.05)",
  } as React.CSSProperties,
  chip: (selected: boolean): React.CSSProperties => ({
    borderRadius: 16,
    border: selected ? "1px solid #0f172a" : "1px solid #e2e8f0",
    background: selected ? "#f8fafc" : "white",
    padding: 12,
    fontWeight: 600,
    boxShadow: selected ? "0 1px 2px rgba(15,23,42,0.08)" : "none",
  }),
  badge: {
    display: "inline-block",
    padding: "4px 10px",
    borderRadius: 999,
    border: "1px solid #fde68a",
    background: "#fffbeb",
    color: "#b45309",
    fontSize: 12,
    fontWeight: 700,
  } as React.CSSProperties,
  routeRow: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
    gap: 8,
    padding: 16,
    border: "1px solid #dbe4f0",
    borderRadius: 18,
    background: "linear-gradient(180deg, #ffffff 0%, #f8fbff 100%)",
    boxShadow: "0 8px 18px rgba(15,23,42,0.05)",
  } as React.CSSProperties,
  help: {
    padding: 16,
    borderRadius: 20,
    border: "1px solid #dbe4f0",
    background: "linear-gradient(180deg, #ffffff 0%, #f8fbff 100%)",
    color: "#475569",
    boxShadow: "0 8px 18px rgba(15,23,42,0.05)",
  } as React.CSSProperties,
  groupCard: {
    background: "linear-gradient(180deg, #ffffff 0%, #f7fbff 100%)",
    borderRadius: 24,
    border: "1px solid #d7e3f4",
    boxShadow: "0 14px 30px rgba(37,99,235,0.08)",
  } as React.CSSProperties,
  groupPill: {
    display: "inline-flex",
    alignItems: "center",
    padding: "6px 12px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 800,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    color: "#1e3a8a",
    background: "linear-gradient(90deg, #dbeafe 0%, #e0e7ff 100%)",
    border: "1px solid #bfdbfe",
  } as React.CSSProperties,
  groupPanel: {
    marginTop: 14,
    padding: 12,
    borderRadius: 18,
    background: "rgba(239, 246, 255, 0.65)",
    border: "1px solid #e2e8f0",
  } as React.CSSProperties,
  subtle: { color: "#64748b", fontSize: 14 } as React.CSSProperties,
  titleBlue: { color: "#1e3a8a" } as React.CSSProperties,
};

function TeamChip({ team, selected }: { team?: string; selected?: boolean }) {
  return <div style={styles.chip(!!selected)}>{team || "TBD"}</div>;
}

function MatchCard({
  match,
  winner,
  onPick,
}: {
  match: MatchRow;
  winner: string;
  onPick: (id: string, team: string) => void;
}) {
  const a = TEAM_STRENGTH[match.teamA || ""] || 50;
  const b = TEAM_STRENGTH[match.teamB || ""] || 50;
  const pct = Math.round((a / (a + b)) * 100);
  const options = [match.teamA, match.teamB].filter(Boolean) as string[];
  return (
    <div style={styles.card}>
      <div style={styles.p20}>
        <div style={{ ...styles.row, alignItems: "flex-start" }}>
          <div>
            <div
              style={{
                display: "flex",
                gap: 8,
                alignItems: "center",
                flexWrap: "wrap",
              }}
            >
              <strong>{match.match}</strong>
              <span
                style={{
                  ...styles.subtle,
                  border: "1px solid #e2e8f0",
                  borderRadius: 999,
                  padding: "2px 8px",
                }}
              >
                {match.stage}
              </span>
            </div>
            <div style={{ ...styles.subtle, marginTop: 8 }}>
              {match.date} • {match.city}, {match.country}
            </div>
            <div style={{ ...styles.subtle, marginTop: 4 }}>
              {match.stadium}
            </div>
          </div>
          <span
            style={{
              ...styles.subtle,
              border: "1px solid #e2e8f0",
              borderRadius: 12,
              padding: "4px 8px",
              background: "#f8fafc",
            }}
          >
            {match.officialSlot}
          </span>
        </div>
        <div style={{ display: "grid", gap: 8, marginTop: 16 }}>
          <TeamChip team={match.teamA} selected={winner === match.teamA} />
          <TeamChip team={match.teamB} selected={winner === match.teamB} />
        </div>
        {match.teamA && match.teamB ? (
          <div
            style={{
              marginTop: 14,
              padding: 12,
              borderRadius: 16,
              background: "#f8fafc",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 8,
                fontSize: 12,
                color: "#64748b",
              }}
            >
              <span>
                {match.teamA} {pct}%
              </span>
              <span>{confidence(match.teamA, match.teamB)}</span>
              <span>
                {100 - pct}% {match.teamB}
              </span>
            </div>
            <div
              style={{
                marginTop: 8,
                height: 8,
                background: "#e2e8f0",
                borderRadius: 999,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${pct}%`,
                  height: "100%",
                  background: "#1e293b",
                }}
              />
            </div>
          </div>
        ) : null}
        <select
          value={winner || ""}
          onChange={(e) => onPick(match.match, e.target.value)}
          style={{ ...styles.select, marginTop: 14 }}
        >
          <option value="">Choose winner</option>
          {options.map((team) => (
            <option key={team} value={team}>
              {team}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

function GroupCard({
  group,
  picks,
  onChange,
}: {
  group: GroupKey;
  picks: GroupPick;
  onChange: (g: GroupKey, k: keyof GroupPick, v: string) => void;
}) {
  return (
    <div style={styles.groupCard}>
      <div style={styles.p20}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <div style={styles.groupPill}>Group {group}</div>
          <div style={{ ...styles.subtle, fontWeight: 700 }}>
            3 picks required
          </div>
        </div>
        <div style={{ ...styles.subtle, marginTop: 10 }}>
          Choose the likely finish order for this group.
        </div>
        {(
          [
            ["first", "1st Place"],
            ["second", "2nd Place"],
            ["third", "3rd Place"],
          ] as const
        ).map(([key, label]) => (
          <div key={key} style={styles.groupPanel}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>
              {label}
            </div>
            <select
              value={picks[key]}
              onChange={(e) => onChange(group, key, e.target.value)}
              style={styles.select}
            >
              {(GROUPS[group] as readonly string[])
                .filter(
                  (team) =>
                    team === picks[key] ||
                    !(Object.keys(picks) as Array<keyof GroupPick>).some(
                      (k) => k !== key && picks[k] === team
                    )
                )
                .map((team) => (
                  <option key={team} value={team}>
                    {team}
                  </option>
                ))}
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}

function RouteRow({ match }: { match: MatchRow }) {
  return (
    <div style={styles.routeRow}>
      <div>
        <strong>{match.match}</strong>
      </div>
      <div style={styles.subtle}>{match.stage}</div>
      <div>{match.date}</div>
      <div>
        {match.city}, {match.country}
      </div>
      <div>
        <strong>
          {match.teamA} vs {match.teamB}
        </strong>
      </div>
    </div>
  );
}

export default function WorldCup2026Standalone() {
  const [groupPicks, setGroupPicks] = useState<GroupPicks>(DEFAULT_GROUP_PICKS);
  const [selectedThirdGroups, setSelectedThirdGroups] = useState<GroupKey[]>(
    getSelectedThirdGroupsFromAssignments(DEFAULT_THIRD_ASSIGNMENTS)
  );
  const [winnerSelections, setWinnerSelections] =
    useState<WinnerSelections>(DEFAULT_WINNERS);
  const [country, setCountry] = useState("all");
  const [city, setCity] = useState("all");
  const [stage, setStage] = useState("all");
  const [search, setSearch] = useState("");
  const [help, setHelp] = useState(false);
  const [tab, setTab] = useState<TabKey>("inputs");
  const [statusMessage, setStatusMessage] = useState("");
  const [showShareTools, setShowShareTools] = useState(false);
  const [nativeShareAvailable, setNativeShareAvailable] = useState(false);
  const [tripDeparture, setTripDeparture] = useState("");
  const [showTripPlanner, setShowTripPlanner] = useState(false);

  const thirdAssignments = useMemo(
    () => buildThirdAssignmentsFromAdvancers(selectedThirdGroups),
    [selectedThirdGroups]
  );
  const thirdRoutingReady = useMemo(() => {
    return (
      selectedThirdGroups.length === 8 &&
      THIRD_SLOT_ORDER.every((slot) => !!thirdAssignments[slot])
    );
  }, [selectedThirdGroups, thirdAssignments]);

  const bracket = useMemo(
    () => buildBracket(groupPicks, thirdAssignments, winnerSelections),
    [groupPicks, thirdAssignments, winnerSelections]
  );
  const allKnockout = useMemo(
    () => ROUND_KEYS.reduce<MatchRow[]>((acc, r) => acc.concat(bracket[r]), []),
    [bracket]
  );

  useEffect(() => {
    if (typeof window !== "undefined") {
      const canNativeShare =
        typeof navigator !== "undefined" &&
        !!(navigator as any).share &&
        window.location.protocol === "https:";
      setNativeShareAvailable(canNativeShare);
    }

    const shared = loadSharedStateFromUrl();
    if (shared) {
      setGroupPicks(shared.groupPicks);
      setSelectedThirdGroups(
        getSelectedThirdGroupsFromAssignments(shared.thirdAssignments)
      );
      setWinnerSelections(shared.winnerSelections);
      setStatusMessage("Loaded a shared route from the link.");
      return;
    }

    const saved = loadStateFromLocal();
    if (saved) {
      setGroupPicks(saved.groupPicks);
      setSelectedThirdGroups(
        getSelectedThirdGroupsFromAssignments(saved.thirdAssignments)
      );
      setWinnerSelections(saved.winnerSelections);
      setStatusMessage("Loaded your saved route from this device.");
    }
  }, []);
  const clearInvalidWinners = (
    draft: WinnerSelections,
    nextGroups: GroupPicks = groupPicks,
    nextThirds: ThirdAssignments = thirdAssignments
  ) => {
    let working = { ...draft };
    let changed = true;
    while (changed) {
      changed = false;
      const current = buildBracket(nextGroups, nextThirds, working);
      for (const round of ROUND_KEYS) {
        for (const match of current[round]) {
          const picked = working[match.match];
          const valid = [match.teamA, match.teamB].filter(Boolean);
          if (picked && valid.indexOf(picked) === -1) {
            delete working[match.match];
            changed = true;
          }
        }
      }
    }
    return working;
  };

  const countries = useMemo(() => {
    return ["all"].concat(uniqueValues(allKnockout.map((m) => m.country)));
  }, [allKnockout]);
  const cities = useMemo(() => {
    const source =
      country === "all"
        ? allKnockout
        : allKnockout.filter((m) => m.country === country);
    return ["all"].concat(uniqueValues(source.map((m) => m.city)));
  }, [allKnockout, country]);

  const filtered = useMemo(() => {
    const out = {} as Record<RoundKey, MatchRow[]>;
    for (const round of ROUND_KEYS) {
      out[round] = bracket[round].filter(
        (m) =>
          (country === "all" || m.country === country) &&
          (city === "all" || m.city === city) &&
          (stage === "all" || m.stage === stage)
      );
    }
    return out;
  }, [bracket, country, city, stage]);

  const route = useMemo(() => {
    if (!search.trim()) return [] as MatchRow[];

    const q = search.trim().toLowerCase();

    const matches = [...GROUP_STAGE_MATCHES, ...allKnockout].filter(
      (m) =>
        (m.teamA || "").toLowerCase() === q ||
        (m.teamB || "").toLowerCase() === q
    );

    const seen: Record<string, boolean> = {};
    return matches
      .filter((m) => {
        const key = `${m.match}-${m.stage}`;
        if (seen[key]) return false;
        seen[key] = true;
        return true;
      })
      .sort((a, b) =>
        a.match.localeCompare(b.match, undefined, { numeric: true })
      );
  }, [search, allKnockout]);

  const routeSummary = useMemo(() => {
    if (!route.length) return null;

    let groupMatches = 0;
    let knockoutMatches = 0;
    const cityMap: Record<string, boolean> = {};
    const countryMap: Record<string, boolean> = {};
    const cityList: string[] = [];

    for (let i = 0; i < route.length; i++) {
      const match = route[i];

      if (match.stage.indexOf("Group Stage") === 0) {
        groupMatches += 1;
      } else {
        knockoutMatches += 1;
      }

      const cityKey = match.city + ", " + match.country;
      if (!cityMap[cityKey]) {
        cityMap[cityKey] = true;
        cityList.push(cityKey);
      }

      if (!countryMap[match.country]) {
        countryMap[match.country] = true;
      }
    }

    return {
      totalMatches: route.length,
      groupMatches: groupMatches,
      knockoutMatches: knockoutMatches,
      cityCount: cityList.length,
      countryCount: Object.keys(countryMap).length,
      cityList: cityList,
    };
  }, [route]);

  const tripBrief = useMemo(() => {
    if (!route.length || !search.trim()) return "";
    const lines: string[] = [];
    lines.push(`Projected route for ${search.trim()}:`);
    for (let i = 0; i < route.length; i++) {
      const match = route[i];
      lines.push(
        `${match.match} | ${match.stage} | ${match.date} | ${match.city}, ${match.country} | ${match.stadium} | ${match.teamA} vs ${match.teamB}`
      );
    }
    if (tripDeparture.trim()) {
      lines.push(`Departure airport or city: ${tripDeparture.trim()}`);
    }
    return lines.join("\n");
  }, [route, search, tripDeparture]);

  const tripPrompt = useMemo(() => {
    if (!route.length || !search.trim()) return "";
    const lines: string[] = [];
    lines.push(
      "Act as an expert sports travel planner for a FIFA World Cup trip."
    );
    lines.push("");
    lines.push(
      "I want to follow this projected team route based on my current World Cup 2026 bracket selections."
    );
    lines.push(
      "This route is not guaranteed, so include practical fallback advice in case the team is eliminated earlier than projected."
    );
    lines.push("");
    lines.push(`Team: ${search.trim()}`);
    if (tripDeparture.trim()) {
      lines.push(`Departure airport or city: ${tripDeparture.trim()}`);
    } else {
      lines.push(
        "Departure airport or city: not provided yet, so tell me the best airport options to start from."
      );
    }
    lines.push("");
    lines.push("Projected match route:");
    for (let i = 0; i < route.length; i++) {
      const match = route[i];
      lines.push(
        `${i + 1}. ${match.match} | ${match.stage} | ${match.date} | ${
          match.city
        }, ${match.country} | ${match.stadium} | ${match.teamA} vs ${
          match.teamB
        }`
      );
    }
    lines.push("");
    lines.push(
      "Please help me plan this trip and structure your answer in the following sections:"
    );
    lines.push("1. Best overall trip strategy for following this route.");
    lines.push(
      "2. Recommended flights or train/ground transfers between each stop."
    );
    lines.push(
      "3. Hotel and Airbnb strategy for each city, including whether it makes sense to stay near the stadium, airport, or main transit areas."
    );
    lines.push(
      "4. Whether a rental car is recommended in each city or if rideshare/public transport is better."
    );
    lines.push(
      "5. A practical day-by-day itinerary with suggested arrival and departure timing for each match."
    );
    lines.push(
      "6. A budget option, a mid-range option, and a more comfortable option."
    );
    lines.push(
      "7. Risks, tight turnarounds, and backup travel ideas if results change."
    );
    lines.push(
      "8. A final summary table with date, city, stadium, suggested lodging area, suggested transport method, and key booking advice."
    );
    lines.push("");
    lines.push("Important:");
    lines.push("- Use the exact route information above.");
    lines.push(
      "- Assume this is for a general traveler trying to attend the matches in person."
    );
    lines.push(
      "- If I did not provide a departure airport, start by recommending the best airport assumptions and tell me what to confirm next."
    );
    return lines.join("\n");
  }, [route, search, tripDeparture]);

  const currentState = useMemo(
    () => buildSavedState(groupPicks, thirdAssignments, winnerSelections),
    [groupPicks, thirdAssignments, winnerSelections]
  );

  const shareLink = useMemo(() => buildShareLink(currentState), [currentState]);

  const finalMatch = bracket.final[0];
  const finalLabel =
    finalMatch && finalMatch.teamA && finalMatch.teamB
      ? `${finalMatch.teamA} vs ${finalMatch.teamB}`
      : "TBD";

  const shareCaption = useMemo(() => {
    const lines: string[] = [];
    lines.push("My World Cup 2026 Route Planner");
    lines.push(`Champion: ${winnerSelections.M104 || "TBD"}`);
    lines.push(`Final: ${finalLabel}`);

    if (search.trim() && routeSummary) {
      lines.push(`Team route: ${search.trim()}`);
      lines.push(`Cities: ${routeSummary.cityList.slice(0, 6).join(" • ")}`);
    }

    lines.push("Build your own route and bracket.");
    return lines.join("\n");
  }, [winnerSelections, finalLabel, search, routeSummary]);

  const saveLocally = () => {
    saveStateToLocal(currentState);
    setStatusMessage("Saved on this device.");
  };

  const loadSaved = () => {
    const saved = loadStateFromLocal();
    if (!saved) {
      setStatusMessage("No saved route found on this device.");
      return;
    }
    setGroupPicks(saved.groupPicks);
    setSelectedThirdGroups(
      getSelectedThirdGroupsFromAssignments(saved.thirdAssignments)
    );
    setWinnerSelections(saved.winnerSelections);
    setStatusMessage("Loaded your saved route.");
  };

  const copyShareLink = () => {
    copyTextWithFallback(
      shareLink,
      () => setStatusMessage("Share link copied."),
      () => {
        if (typeof window !== "undefined")
          window.prompt("Copy this link:", shareLink);
        setStatusMessage("Share link ready.");
      }
    );
  };

  const copyCaption = () => {
    copyTextWithFallback(
      shareCaption,
      () => setStatusMessage("Social caption copied."),
      () => {
        if (typeof window !== "undefined")
          window.prompt("Copy this caption:", shareCaption);
        setStatusMessage("Caption ready.");
      }
    );
  };

  const copyTripBrief = () => {
    if (!tripBrief) {
      setStatusMessage("Search a team first to build a trip brief.");
      return;
    }
    copyTextWithFallback(
      tripBrief,
      () => setStatusMessage("Trip brief copied."),
      () => {
        if (typeof window !== "undefined") {
          window.prompt("Copy this trip brief:", tripBrief);
        }
        setStatusMessage("Trip brief ready.");
      }
    );
  };

  const copyTripPrompt = () => {
    if (!tripPrompt) {
      setStatusMessage("Search a team first to build an AI trip prompt.");
      return;
    }
    copyTextWithFallback(
      tripPrompt,
      () => setStatusMessage("AI trip prompt copied."),
      () => {
        if (typeof window !== "undefined") {
          window.prompt("Copy this AI trip prompt:", tripPrompt);
        }
        setStatusMessage("AI trip prompt ready.");
      }
    );
  };

  const shareNow = () => {
    if (
      !nativeShareAvailable ||
      typeof navigator === "undefined" ||
      !(navigator as any).share
    ) {
      setStatusMessage(
        "Native share is not available here. Use Copy link or Download card."
      );
      return;
    }

    (navigator as any)
      .share({
        title: "World Cup 2026 Route Planner",
        text: shareCaption,
        url: shareLink,
      })
      .then(() => setStatusMessage("Shared successfully."))
      .catch(() => setStatusMessage("Share cancelled."));
  };

  const downloadShareCard = () => {
    if (typeof window === "undefined" || typeof document === "undefined")
      return;

    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const grad = ctx.createLinearGradient(0, 0, canvas.width, 260);
    grad.addColorStop(0, "#1e3a8a");
    grad.addColorStop(0.5, "#3730a3");
    grad.addColorStop(1, "#0369a1");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, 260);

    ctx.fillStyle = "#bae6fd";
    ctx.font = "700 28px Arial";
    ctx.fillText("World Cup 2026 Route Planner", 60, 80);

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 56px Arial";
    ctx.fillText(`Champion: ${winnerSelections.M104 || "TBD"}`, 60, 155);

    ctx.font = "400 30px Arial";
    ctx.fillText(`Final: ${finalLabel}`, 60, 205);

    ctx.fillStyle = "#0f172a";
    ctx.fillRect(50, 320, 980, 930);

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 38px Arial";
    ctx.fillText(
      search.trim() ? `Route focus: ${search.trim()}` : "Bracket snapshot",
      90,
      390
    );

    ctx.font = "400 28px Arial";
    ctx.fillText(
      `Projected champion: ${winnerSelections.M104 || "TBD"}`,
      90,
      450
    );

    let y = 520;
    const lines: string[] = [];
    if (routeSummary && search.trim()) {
      lines.push(`Matches on route: ${routeSummary.totalMatches}`);
      lines.push(
        `Group / Knockout: ${routeSummary.groupMatches} / ${routeSummary.knockoutMatches}`
      );
      lines.push(
        `Cities / Countries: ${routeSummary.cityCount} / ${routeSummary.countryCount}`
      );
      lines.push("Cities:");
      for (let i = 0; i < routeSummary.cityList.length && i < 6; i++) {
        lines.push(`• ${routeSummary.cityList[i]}`);
      }
    } else {
      lines.push("Use the Team Route tab to create a team-based travel view.");
      lines.push(`Final matchup: ${finalLabel}`);
    }

    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], 90, y);
      y += 52;
    }

    ctx.fillStyle = "#64748b";
    ctx.font = "400 22px Arial";
    ctx.fillText(
      "Instagram works best with this image + the copied caption.",
      90,
      1180
    );
    ctx.fillText(
      "Link sharing works better in WhatsApp, iMessage, Slack, and similar apps.",
      90,
      1218
    );

    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = "world-cup-2026-route-card.png";
    link.click();
    setStatusMessage("Share card downloaded.");
  };

  const setGroup = (group: GroupKey, key: keyof GroupPick, value: string) => {
    setGroupPicks((prev) => {
      const next = { ...prev, [group]: { ...prev[group], [key]: value } };
      setWinnerSelections((w) =>
        clearInvalidWinners(w, next, thirdAssignments)
      );
      return next;
    });
  };

  const toggleThirdAdvancer = (group: GroupKey) => {
    setSelectedThirdGroups((prev) => {
      const exists = prev.indexOf(group) !== -1;
      let nextGroups = exists
        ? prev.filter((g) => g !== group)
        : prev.concat(group);
      nextGroups = nextGroups.slice();
      nextGroups.sort();

      if (!exists && prev.length >= 8) {
        return prev;
      }

      const nextThirds = buildThirdAssignmentsFromAdvancers(nextGroups);
      setWinnerSelections((w) =>
        clearInvalidWinners(w, groupPicks, nextThirds)
      );
      return nextGroups;
    });
  };

  const setWinner = (id: string, team: string) => {
    setWinnerSelections((prev) => clearInvalidWinners({ ...prev, [id]: team }));
  };

  const reset = () => {
    setGroupPicks(DEFAULT_GROUP_PICKS);
    setSelectedThirdGroups(
      getSelectedThirdGroupsFromAssignments(DEFAULT_THIRD_ASSIGNMENTS)
    );
    setWinnerSelections(DEFAULT_WINNERS);
    setCountry("all");
    setCity("all");
    setStage("all");
    setSearch("");
    setStatusMessage("");
    setShowShareTools(false);
    setTripDeparture("");
    setShowTripPlanner(false);
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.banner}>
          <div style={styles.row}>
            <div>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.2em",
                  color: "#bae6fd",
                }}
              >
                Interactive Planner
              </div>
              <h1 style={{ margin: "8px 0 0", fontSize: 38, lineHeight: 1.1 }}>
                World Cup 2026 Route Planner
              </h1>
              <p
                style={{ margin: "12px 0 0", maxWidth: 900, color: "#dbeafe" }}
              >
                Predict the tournament, share your route, and explore where your
                team could play.
              </p>
              {statusMessage ? (
                <div style={{ marginTop: 12, color: "#dbeafe", fontSize: 14 }}>
                  {statusMessage}
                </div>
              ) : null}
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button style={styles.buttonSecondary} onClick={saveLocally}>
                Save on this device
              </button>
              <button style={styles.buttonSecondary} onClick={loadSaved}>
                Load saved
              </button>
              <button
                style={styles.buttonSecondary}
                onClick={() => setShowShareTools((v) => !v)}
              >
                Share My Route
              </button>
              <button style={styles.buttonSecondary} onClick={reset}>
                Reset
              </button>
            </div>
          </div>
        </div>

        {showShareTools ? (
          <div style={styles.card}>
            <div style={styles.p20}>
              <div style={{ fontSize: 22, fontWeight: 700, color: "#1e3a8a" }}>
                Share My Route
              </div>
              <div style={{ ...styles.subtle, marginTop: 8 }}>
                Best for Instagram: download the share card and copy the
                caption. Link sharing works better in chat and messaging apps.
              </div>
              <div
                style={{
                  display: "flex",
                  gap: 10,
                  flexWrap: "wrap",
                  marginTop: 16,
                }}
              >
                <button style={styles.buttonOutline} onClick={copyCaption}>
                  Copy caption
                </button>
                <button
                  style={styles.buttonOutline}
                  onClick={downloadShareCard}
                >
                  Download share card
                </button>
                <button style={styles.buttonOutline} onClick={copyShareLink}>
                  Copy link
                </button>
                {nativeShareAvailable ? (
                  <button style={styles.buttonOutline} onClick={shareNow}>
                    Share now
                  </button>
                ) : null}
              </div>
              <div style={{ ...styles.subtle, marginTop: 14 }}>
                Champion: {winnerSelections.M104 || "TBD"} • Final: {finalLabel}
              </div>
            </div>
          </div>
        ) : null}

        <div style={styles.cardGrid2}>
          <div style={styles.card}>
            <div style={styles.p20}>
              <div style={styles.subtle}>Projected champion</div>
              <div style={{ marginTop: 6, fontSize: 28, fontWeight: 700 }}>
                {winnerSelections.M104 || "TBD"}
              </div>
            </div>
          </div>
          <div style={styles.card}>
            <div style={styles.p20}>
              <div style={{ ...styles.row, alignItems: "center" }}>
                <div>
                  <div style={styles.subtle}>Current filters</div>
                  <div style={{ marginTop: 12 }}>
                    {country} / {city} / {stage}
                  </div>
                </div>
                <button
                  style={styles.buttonOutline}
                  onClick={() => setHelp((v) => !v)}
                >
                  How to use
                </button>
              </div>
            </div>
          </div>
        </div>

        {help ? (
          <div style={styles.help}>
            <div>
              <strong style={{ color: "#0f172a" }}>Recommended flow</strong>
            </div>
            <div style={{ marginTop: 8 }}>
              <strong style={{ color: "#0f172a" }}>
                Step 1 — Group Stage Picks:
              </strong>{" "}
              choose 1st, 2nd, and 3rd in every group, then select the 8
              third-place teams that advance.
            </div>
            <div style={{ marginTop: 8 }}>
              <strong style={{ color: "#0f172a" }}>
                Step 2 — Knockout Picks:
              </strong>{" "}
              go to Rounds Of.. and choose the winner of each knockout match.
            </div>
            <div style={{ marginTop: 8 }}>
              <strong style={{ color: "#0f172a" }}>Step 3 — Team Route:</strong>{" "}
              search a team to see all group matches plus its projected knockout
              path.
            </div>
            <div style={{ marginTop: 8 }}>
              <strong style={{ color: "#0f172a" }}>
                Step 4 — Filters (optional):
              </strong>{" "}
              narrow the knockout view by country, city, or stage only when you
              want a more focused view.
            </div>
            <div style={{ marginTop: 8 }}>
              <strong style={{ color: "#0f172a" }}>Tip:</strong> the app works
              best in this order — Group Stage, then Knockout Picks, then Team
              Route, then Plan this trip.
            </div>
          </div>
        ) : null}

        <div style={styles.tabBar}>
          <button
            style={styles.tabButton(tab === "inputs")}
            onClick={() => setTab("inputs")}
          >
            1. Group Stage Picks
          </button>
          <button
            style={styles.tabButton(tab === "bracket")}
            onClick={() => setTab("bracket")}
          >
            2. Knockout Picks
          </button>
          <button
            style={styles.tabButton(tab === "teamroute")}
            onClick={() => setTab("teamroute")}
          >
            3. Team Route
          </button>
          <button
            style={styles.tabButton(tab === "filters")}
            onClick={() => setTab("filters")}
          >
            4. Filters (Optional)
          </button>
        </div>

        {tab === "bracket" ? (
          <div style={{ display: "grid", gap: 32 }}>
            {(
              [
                ["Round of 32", filtered.r32],
                ["Round of 16", filtered.r16],
                ["Quarterfinals", filtered.qf],
                ["Semifinals", filtered.sf],
                ["Final", filtered.final],
              ] as const
            ).map(([title, matches]) => (
              <section key={title} style={{ display: "grid", gap: 16 }}>
                <div style={styles.row}>
                  <h2 style={{ margin: 0 }}>{title}</h2>
                  <span style={styles.badge}>{matches.length} matches</span>
                </div>
                <div style={styles.cardGrid2}>
                  {matches.map((m) => (
                    <MatchCard
                      key={m.match}
                      match={m}
                      winner={winnerSelections[m.match] || ""}
                      onPick={setWinner}
                    />
                  ))}
                </div>
              </section>
            ))}
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                style={styles.buttonOutline}
                onClick={() => setTab("teamroute")}
              >
                Next: View Team Route
              </button>
            </div>
          </div>
        ) : null}

        {tab === "inputs" ? (
          <div style={{ display: "grid", gap: 24 }}>
            <div style={{ ...styles.card, ...styles.softBlue }}>
              <div style={styles.p24}>
                <div
                  style={{ ...styles.titleBlue, fontSize: 24, fontWeight: 700 }}
                >
                  Group picks
                </div>
                <div style={{ ...styles.subtle, marginTop: 6 }}>
                  Choose 1st, 2nd, and 3rd in each group to set up the
                  tournament path.
                </div>
                <div style={{ ...styles.cardGridGroups, marginTop: 18 }}>
                  {GROUP_ORDER.map((g) => (
                    <GroupCard
                      key={g}
                      group={g}
                      picks={groupPicks[g]}
                      onChange={setGroup}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div style={{ ...styles.card, ...styles.softBlue }}>
              <div style={styles.p24}>
                <div
                  style={{ ...styles.titleBlue, fontSize: 24, fontWeight: 700 }}
                >
                  Third-place routing
                </div>
                <div style={{ ...styles.subtle, marginTop: 6 }}>
                  8 of the 12 third-place teams advance. Select exactly 8 teams
                  below and the official Annexe C routing will be applied
                  automatically.
                </div>
                <div style={{ marginTop: 12, fontWeight: 700 }}>
                  {selectedThirdGroups.length}/8 selected
                </div>
                <div style={{ ...styles.cardGridGroups, marginTop: 18 }}>
                  {GROUP_ORDER.map((g) => {
                    const isSelected = selectedThirdGroups.indexOf(g) !== -1;
                    const isDisabled =
                      !isSelected && selectedThirdGroups.length >= 8;
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => toggleThirdAdvancer(g)}
                        disabled={isDisabled}
                        style={{
                          ...styles.card,
                          ...styles.p20,
                          textAlign: "left",
                          cursor: isDisabled ? "not-allowed" : "pointer",
                          opacity: isDisabled ? 0.55 : 1,
                          border: isSelected
                            ? "2px solid #1e3a8a"
                            : "1px solid #e2e8f0",
                          background: isSelected ? "#eff6ff" : "white",
                        }}
                      >
                        <div style={{ fontSize: 14, fontWeight: 700 }}>
                          Group {g}
                        </div>
                        <div style={{ marginTop: 8 }}>
                          {groupPicks[g].third}
                        </div>
                        <div style={{ ...styles.subtle, marginTop: 6 }}>
                          {isSelected ? "Advancing" : "Not selected"}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {thirdRoutingReady ? (
                  <div style={{ ...styles.cardGrid2, marginTop: 18 }}>
                    {THIRD_SLOT_ORDER.map((slot) => {
                      const group = getThirdGroupFromCode(
                        thirdAssignments[slot]
                      );
                      return (
                        <div
                          key={slot}
                          style={{ ...styles.card, background: "white" }}
                        >
                          <div style={styles.p20}>
                            <div
                              style={{
                                fontSize: 14,
                                fontWeight: 700,
                                marginBottom: 10,
                              }}
                            >
                              {slot} official route
                            </div>
                            <div style={{ fontWeight: 600 }}>
                              {group ? groupPicks[group].third : "TBD"}
                            </div>
                            <div style={{ ...styles.subtle, marginTop: 6 }}>
                              {group
                                ? `Group ${group}`
                                : "Awaiting valid selection"}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div style={{ ...styles.subtle, marginTop: 18 }}>
                    Select exactly 8 teams to auto-route the Round of 32
                    third-place slots using the official Annexe C mapping.
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : null}

        {tab === "filters" ? (
          <div style={{ ...styles.card, ...styles.softBlue }}>
            <div style={styles.p24}>
              <div
                style={{ ...styles.titleBlue, fontSize: 24, fontWeight: 700 }}
              >
                Filters
              </div>
              <div style={{ ...styles.subtle, marginTop: 6 }}>
                Optional step: narrow the knockout view by country, city, or
                stage.
              </div>
              <div style={{ ...styles.cardGrid3, marginTop: 16 }}>
                <div>
                  <div
                    style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}
                  >
                    Country
                  </div>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    style={styles.select}
                  >
                    {countries.map((c) => (
                      <option key={c} value={c}>
                        {c === "all" ? "All countries" : c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <div
                    style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}
                  >
                    City
                  </div>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    style={styles.select}
                  >
                    {cities.map((c) => (
                      <option key={c} value={c}>
                        {c === "all" ? "All cities" : c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <div
                    style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}
                  >
                    Stage
                  </div>
                  <select
                    value={stage}
                    onChange={(e) => setStage(e.target.value)}
                    style={styles.select}
                  >
                    {[
                      "all",
                      "Round of 32",
                      "Round of 16",
                      "Quarterfinal",
                      "Semifinal",
                      "Final",
                    ].map((s) => (
                      <option key={s} value={s}>
                        {s === "all" ? "All stages" : s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {tab === "teamroute" ? (
          <div style={{ ...styles.card, ...styles.softBlue }}>
            <div style={styles.p24}>
              <div
                style={{ ...styles.titleBlue, fontSize: 24, fontWeight: 700 }}
              >
                Team Route
              </div>
              <div style={{ ...styles.subtle, marginTop: 6 }}>
                Search a team to see its group-stage matches, knockout path, and
                trip-planning tools.
              </div>
              <div style={{ marginTop: 16, maxWidth: 420 }}>
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Type a team name exactly, e.g. Argentina"
                  style={styles.input}
                />
              </div>
              {routeSummary ? (
                <div style={{ marginTop: 16 }}>
                  <div style={styles.cardGrid3}>
                    <div style={styles.card}>
                      <div style={styles.p20}>
                        <div style={styles.subtle}>Matches on route</div>
                        <div
                          style={{
                            marginTop: 6,
                            fontSize: 28,
                            fontWeight: 700,
                          }}
                        >
                          {routeSummary.totalMatches}
                        </div>
                      </div>
                    </div>
                    <div style={styles.card}>
                      <div style={styles.p20}>
                        <div style={styles.subtle}>Group / Knockout</div>
                        <div
                          style={{
                            marginTop: 6,
                            fontSize: 20,
                            fontWeight: 700,
                          }}
                        >
                          {routeSummary.groupMatches} /{" "}
                          {routeSummary.knockoutMatches}
                        </div>
                      </div>
                    </div>
                    <div style={styles.card}>
                      <div style={styles.p20}>
                        <div style={styles.subtle}>Cities / Countries</div>
                        <div
                          style={{
                            marginTop: 6,
                            fontSize: 20,
                            fontWeight: 700,
                          }}
                        >
                          {routeSummary.cityCount} / {routeSummary.countryCount}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div style={{ ...styles.card, marginTop: 16 }}>
                    <div style={styles.p20}>
                      <div style={{ fontWeight: 700, marginBottom: 10 }}>
                        Potential travel cities
                      </div>
                      <div
                        style={{ display: "flex", gap: 8, flexWrap: "wrap" }}
                      >
                        {routeSummary.cityList.map((cityName) => (
                          <span
                            key={cityName}
                            style={{
                              border: "1px solid #cbd5e1",
                              borderRadius: 999,
                              padding: "6px 10px",
                              fontSize: 13,
                              background: "#f8fafc",
                            }}
                          >
                            {cityName}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
              {route.length > 0 ? (
                <div style={{ ...styles.card, marginTop: 16 }}>
                  <div style={styles.p20}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 12,
                        flexWrap: "wrap",
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontSize: 18,
                            fontWeight: 700,
                            color: "#1e3a8a",
                          }}
                        >
                          AI Trip Planner
                        </div>
                        <div style={{ ...styles.subtle, marginTop: 4 }}>
                          Uses the current Team Route automatically. Departure
                          airport is optional.
                        </div>
                      </div>
                      <button
                        style={styles.buttonOutline}
                        onClick={() => setShowTripPlanner((v) => !v)}
                      >
                        {showTripPlanner
                          ? "Hide trip planner"
                          : "Plan this trip"}
                      </button>
                    </div>

                    {showTripPlanner ? (
                      <div style={{ marginTop: 16, display: "grid", gap: 16 }}>
                        <div style={{ maxWidth: 420 }}>
                          <div
                            style={{
                              fontSize: 14,
                              fontWeight: 700,
                              marginBottom: 8,
                            }}
                          >
                            Departure airport or city (optional)
                          </div>
                          <input
                            value={tripDeparture}
                            onChange={(e) => setTripDeparture(e.target.value)}
                            placeholder="Example: EWR, JFK, MIA, San José Costa Rica"
                            style={styles.input}
                          />
                        </div>

                        <div
                          style={{
                            display: "flex",
                            gap: 10,
                            flexWrap: "wrap",
                          }}
                        >
                          <button
                            style={styles.buttonOutline}
                            onClick={copyTripPrompt}
                          >
                            Copy AI prompt
                          </button>
                          <button
                            style={styles.buttonOutline}
                            onClick={copyTripBrief}
                          >
                            Copy trip brief
                          </button>
                        </div>

                        <div
                          style={{
                            border: "1px solid #e2e8f0",
                            borderRadius: 16,
                            background: "#f8fafc",
                            padding: 16,
                          }}
                        >
                          <div
                            style={{
                              fontSize: 14,
                              fontWeight: 700,
                              marginBottom: 10,
                            }}
                          >
                            Prompt preview
                          </div>
                          <pre
                            style={{
                              margin: 0,
                              whiteSpace: "pre-wrap",
                              wordBreak: "break-word",
                              fontFamily: "Arial, sans-serif",
                              fontSize: 13,
                              lineHeight: 1.5,
                              color: "#334155",
                            }}
                          >
                            {tripPrompt}
                          </pre>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : null}
              <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
                {route.length === 0 ? (
                  <div style={styles.subtle}>No team route to show yet.</div>
                ) : (
                  route.map((m) => (
                    <RouteRow key={`${m.match}-${m.stage}`} match={m} />
                  ))
                )}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
