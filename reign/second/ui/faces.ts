// Which ancient head stands in for whom, before the page draws anybody. No likeness of any of these men is known.
import tiles from "../../../ui/look/art/men/tiles.json" with { type: "json" };
import { heads } from "../heads.ts";
const T = tiles as Record<string, unknown>, was = { ...T };
for (const [id, from] of Object.entries(heads)) if (was[from]) T[id] = was[from];
