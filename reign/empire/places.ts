// The towns on the wide map. In a file of its own so that every other file can use it while it's still loading.
import placesJ from "./data/places.json" with { type: "json" };
import type { PlaceDef } from "./types.ts";
export const HOME = placesJ.home;
export const PLACES = Object.fromEntries((placesJ.places as any[]).map((p) => [p.id, p])) as Record<string, PlaceDef>;
