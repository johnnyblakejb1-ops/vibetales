// ============================================================
// VibeTales market watch data — EDIT THIS FILE to refresh prices.
// World commodity prices (cocoa, coffee, palm oil) move daily;
// these are the reference levels at the time below. Update them
// whenever you like — the page shows the date so readers know
// how fresh the numbers are.
// ============================================================

export type MarketTrend = "up" | "down" | "steady";

type Commodity = {
  name: string;
  flag: string;
  unit: string;
  worldUsd: number;
  trend: MarketTrend;
  note: string;
};

export const MARKET_DATA = {
  updatedAt: "23 October 2026",
  usdToFcfa: 585,
  sources: "Trading Economics, Barchart, Wise/XE mid-market rates",

  commodities: [
    {
      name: "Cocoa",
      flag: "The king of Cameroon exports",
      unit: "per tonne",
      worldUsd: 5660,
      trend: "up",
      note: "Above $5,600 again — weather worries in West Africa keep prices strong, near their one-month high.",
    },
    {
      name: "Coffee (Arabica)",
      flag: "World benchmark; Cameroon grows mostly Robusta",
      unit: "per tonne (≈ $3.05 per lb)",
      worldUsd: 6724,
      trend: "up",
      note: "Climbed above $3 per pound — tight supplies from Brazil and Colombia. Robusta usually trades well below Arabica.",
    },
    {
      name: "Palm oil (crude)",
      flag: "Every kitchen buys it",
      unit: "per tonne",
      worldUsd: 1042,
      trend: "steady",
      note: "Holding around $1,040/tonne (Indonesia's October reference price). Big harvests in Asia keep it calm.",
    },
  ] as Commodity[],

  // Local Cameroon market — indicative ranges readers recognise.
  localWatch: [
    { item: "Palm oil (retail)", detail: "about 1,000 – 1,500 FCFA per litre at the market" },
    { item: "Cocoa (farmer price)", detail: "set by the government each season — listen to ONCC announcements" },
    { item: "Coffee (farmgate)", detail: "varies by buyer and season — ask at your local coop" },
  ],

  alsoWorthWatching: [
    "Cotton (Sodecoton announces the season price in the North)",
    "Rubber and bananas (plantation exports through Douala)",
    "Maize and groundnuts (prices swing with the rains)",
  ],
};
