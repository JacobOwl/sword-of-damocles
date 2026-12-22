// The bronze emblems for seats and skills.
/// <reference types="vite/client" />
const F = import.meta.glob("./art/emblems/*.webp", { eager: true, import: "default" }) as Record<string, string>;
/** An emblem picture by id: door, spies, treasury, bread, army, ships, walls, war, silver, tongue, secrets. Empty when there is none. */
export const emblem = (id: string, cls = "") => (F[`./art/emblems/${id}.webp`] ? `<img class="emblem ${cls}" src="${F[`./art/emblems/${id}.webp`]}" alt="" draggable="false">` : "");
