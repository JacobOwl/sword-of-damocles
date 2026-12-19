# Godot trial

A Godot 4 project that loads saved game states and draws them: the island map, a season screen, a person card and the mosaic shader. It runs no rules. What it found and what a full port would cost: `docs/godot-trial.md`.

## Open it

1. Install Godot 4.8 (the standard build, not .NET): https://godotengine.org/download
2. In Godot's project list, choose Import and pick `godot/project.godot` from this repo.
3. Press Play (F5). Use the menu at the top right to switch between the nine saved games, and the four buttons for the pages. Click a town on the map for its sheet.

The project reads `data/`, `ui/art/` and `assets/library/` from the repo around it, so keep it inside the repo. The relief map appears once PR #135 is merged (it adds `ui/art/relief.json`); until then the map shows the plain coast.

## Remake the saved games and icons

From the repo root, with Node 22:

```
node godot/tools/export-states.ts
node godot/tools/export-icons.ts
```

Both are safe to rerun.

## Screenshots

`godot/screenshots/` holds pictures Godot took of itself. To take them again (here `<folder>` is where they go):

```
godot --path godot -- --state seed-2-season-10.json --shots <folder>
```
