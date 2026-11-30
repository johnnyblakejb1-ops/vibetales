// ============================================================
// Jokes — the comedy wire content. The full joke book lives in
// src/data/jokes.json (60 tagged jokes: Family, Data, Transport,
// Weddings, In-laws, Church, Market, Football, NEPA, MoMo…).
// This module just types it and hands it to the app.
// ============================================================
import rawJokes from "@/data/jokes.json";
import type { Joke } from "./types";

export const jokes: Joke[] = rawJokes as Joke[];
