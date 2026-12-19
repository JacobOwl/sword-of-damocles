class_name Repo
## Reading files: this project's own (res://) and the game's shared ones in the repo around it (data/, ui/art/,
## assets/library/). The trial reads the shared files where they are rather than copying them, so there is one
## copy of every picture and every number. An exported build would need a copy step (docs/godot-trial.md).

## The parchment palette (docs/art-direction.md, ui/styles/style.css).
const PAGE := Color("#efe4c8")
const PANEL := Color("#e6d7b0")
const INK := Color("#2b1d12")
const MUTED := Color("#5a4733")
const RULE := Color("#c9b78a")
const ACCENT := Color("#7a5424")
const GOLD := Color("#b8913a")
const OLIVE := Color("#28603f")
const BLOOD := Color("#8e2a1c")
const PUNIC := Color("#5b2a63")
const SEA := Color("#dfe5d8")
const LAND := Color("#e2d1a4")
const COAST := Color("#8a7550")
const GLAZE := Color("#1d1410")
const CLAY := Color("#c8743a")

## Sides on the map: the same colours as ui/components/island-art.ts.
const SIDE_COLOR := {
	"syracuse": Color("#8e2a1c"), "ally": Color("#b0563f"), "free": Color("#5a4733"),
	"tributary": Color("#8a6aa0"), "carthage": Color("#5b2a63"), "exiles": Color("#2a4a5a"),
}
## Factions: the coin-field colours (docs/art-direction.md).
const FACTION_COLOR := {
	"ruler": Color("#7a2e24"), "family": Color("#7a2e24"), "rich": Color("#2a4a5a"),
	"citizens": Color("#5a5a28"), "guard": Color("#2f5e57"),
}

## The repo's root: one folder above this project.
static func root() -> String:
	return ProjectSettings.globalize_path("res://").path_join("..").simplify_path()

static func path(rel: String) -> String:
	return root().path_join(rel)

static func exists(rel: String) -> bool:
	return FileAccess.file_exists(path(rel))

static func json(file: String) -> Variant:
	var f := file if file.begins_with("res://") or file.begins_with("/") else path(file)
	var text := FileAccess.get_file_as_string(f)
	if text == "":
		push_warning("could not read %s" % f)
		return null
	return JSON.parse_string(text)

static var _svg_cache := {}

## An SVG drawn at a given scale (Godot's ThorVG reads the CSS <style> blocks the game's art uses).
static func svg(file: String, scale := 1.0) -> Texture2D:
	var key := "%s@%s" % [file, scale]
	if _svg_cache.has(key):
		return _svg_cache[key]
	var f := file if file.begins_with("res://") or file.begins_with("/") else path(file)
	var img := Image.new()
	if img.load_svg_from_buffer(FileAccess.get_file_as_bytes(f), scale) != OK:
		push_warning("could not draw %s" % f)
		return null
	var tex := ImageTexture.create_from_image(img)
	_svg_cache[key] = tex
	return tex

static func icon(name: String, px := 24) -> Texture2D:
	return svg("res://assets/icons/%s.svg" % name, px / 24.0)

## A picture file from the repo (webp, png or jpg).
static func picture(rel: String) -> Texture2D:
	var img := Image.new()
	if img.load(path(rel)) != OK:
		return null
	return ImageTexture.create_from_image(img)

## The relief map from the new look (PR #135: ui/art/relief.json, a JPEG inside JSON). Null until that branch merges.
static func relief() -> Texture2D:
	if not exists("ui/art/relief.json"):
		return null
	var r: Dictionary = json("ui/art/relief.json")
	var href: String = r.get("href", "")
	var comma := href.find(",")
	if comma < 0:
		return null
	var img := Image.new()
	if img.load_jpg_from_buffer(Marshalls.base64_to_raw(href.substr(comma + 1))) != OK:
		return null
	return ImageTexture.create_from_image(img)

static var _fonts := {}

static func font(kind: String) -> Font:
	if _fonts.has(kind):
		return _fonts[kind]
	var file: String = {"display": "IMFeENsc28P.ttf", "body": "IMFePIrm28P.ttf", "italic": "IMFePIit28P.ttf"}.get(kind, "IMFePIrm28P.ttf")
	var f: Font = load("res://assets/fonts/" + file)
	_fonts[kind] = f
	return f

## First letter up, as the browser's capital() does.
static func cap(t: String) -> String:
	return t if t == "" else t[0].to_upper() + t.substr(1)
