// id in this reign: id of the picture in ui/look/art/men. The page and its build script both read it.
import C from "./data/cast.json" with { type: "json" };
export const heads: Record<string, string> = { ...Object.fromEntries(C.men.map((m) => [m.id, m.face])), ...Object.fromEntries(Object.entries(C.guests).map(([id, g]) => [id, g.face])), you: C.you.face };
