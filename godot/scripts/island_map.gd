extends Control
## The island map: Sicily with its towns, roads, armies and sides, drawn over the relief map from the new look.
## Same frame as the browser's map kit (ui/components/island-art.ts): 802 by 494 units, 260 units per degree of
## latitude, longitude shrunk by cos(37.5°), 70 units of sea on the left for the lane to Carthage.
## It only reads: positions and kinds from data/island.json, sides from the saved state, and the few computed words
## (an army's name, a town's men) from the file's "view" part.

signal city_picked(id: String)

const W := 802.0
const H := 494.0
const K := 260.0
const LEFT := 70.0
var COS := cos(deg_to_rad(37.5))
var box := {"w": 12.2, "e": 15.75, "s": 36.55, "n": 38.45}

## Where each town's name sits, as in ui/views/island.ts.
const LABEL := {
	"rhegium": [-14, 20, "end"], "aetna": [-14, 4, "end"], "catana": [16, 6, "start"], "messana": [-12, -14, "end"],
	"panormus": [0, -16, "middle"], "motya": [12, 18, "start"], "leontini": [-14, 8, "end"], "syracuse": [0, 30, "middle"],
}

var game: Dictionary = {}     # the whole sample file: {view, state}
var nodes: Array = []          # data/island.json nodes, plus Rhegium when it is in the game
var routes: Array = []
var coast: Array = []          # rings of PackedVector2Array: the coast line
var land: Array = []           # the same rings, cleaned so Godot can fill them
var relief: Texture2D
var picked := ""
var _scale := 1.0
var _origin := Vector2.ZERO

func _ready() -> void:
	mouse_filter = Control.MOUSE_FILTER_STOP
	clip_contents = true
	var isl: Dictionary = Repo.json("data/island.json")
	routes = isl["routes"]
	_load_nodes()
	var sic: Dictionary = Repo.json("ui/art/sicily.json")
	box = sic["box"]
	var art: Dictionary = Repo.json("ui/art/map-art.json")
	for ring in art["rings"]:
		# Drop repeated points (the coast data repeats a point where it meets the frame), or Godot can't fill it.
		var pts := PackedVector2Array()
		for p in ring:
			var v := Vector2(X(p[0]), Y(p[1]))
			if pts.is_empty() or pts[pts.size() - 1].distance_to(v) > 0.01:
				pts.append(v)
		if pts.size() > 1 and pts[0].distance_to(pts[pts.size() - 1]) < 0.01:
			pts.remove_at(pts.size() - 1)
		coast.append(pts)
		# The long Sicily ring trips Godot's simple triangulator; a tiny offset (Clipper) cleans it first.
		for piece in Geometry2D.offset_polygon(pts, 0.05):
			if Geometry2D.triangulate_polygon(piece).size() > 0:
				land.append(piece)
	relief = Repo.relief()
	resized.connect(queue_redraw)

func show_game(g: Dictionary) -> void:
	game = g
	_load_nodes()
	queue_redraw()

## The places: data/island.json, plus Rhegium across the Strait when this game has it (switch "friendsAbroad").
func _load_nodes() -> void:
	nodes = Repo.json("data/island.json")["nodes"].duplicate()
	if not game.is_empty() and game["state"]["island"]["cities"].has("rhegium"):
		var rh: Dictionary = Repo.json("data/abroad.json")["rhegium"]
		rh["type"] = "city"
		nodes.append(rh)

func X(lon: float) -> float:
	return LEFT + (lon - box["w"]) * COS * K

func Y(lat: float) -> float:
	return (box["n"] - lat) * K

func node_pos(id: String) -> Vector2:
	for n in nodes:
		if n["id"] == id:
			return Vector2(min(X(n["lon"]), W - 12), Y(n["lat"]))
	return Vector2(-1, -1)

func _view_place(id: String) -> Dictionary:
	for p in game.get("view", {}).get("places", []):
		if p["id"] == id:
			return p
	return {}

# ---------- drawing ----------

func _draw() -> void:
	_scale = min(size.x / W, size.y / H)
	_origin = (size - Vector2(W, H) * _scale) / 2.0
	draw_set_transform(_origin, 0.0, Vector2(_scale, _scale))
	_draw_base()
	if game.is_empty():
		return
	var cities: Dictionary = game["state"]["island"]["cities"]
	_draw_routes()
	_draw_lane_to_carthage()
	for n in nodes:
		var c: Dictionary = cities.get(n["id"], {})
		if c.is_empty():
			continue
		_draw_city(n, c)
	_draw_armies()
	_draw_frame_text()
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

func _draw_base() -> void:
	draw_rect(Rect2(0, 0, W, H), Repo.SEA)
	# Land: the coast from ui/art/map-art.json, filled with the relief map where there is one (as the new look does,
	# clipping the relief to the land), or with plain land colour until that branch merges.
	for piece in land:
		if relief:
			var uvs := PackedVector2Array()
			for v in piece:
				uvs.append(Vector2(v.x / W, v.y / H))
			draw_colored_polygon(piece, Color.WHITE, uvs, relief)
		else:
			draw_colored_polygon(piece, Repo.LAND)
	# The coast line, leaving out the stretches where a ring runs off the frame (the data closes Italy past the edge).
	var inside := Rect2(3, 3, W - 6, H - 6)
	for ring in coast:
		for i in ring.size():
			var a: Vector2 = ring[i]
			var b: Vector2 = ring[(i + 1) % ring.size()]
			if inside.has_point(a) and inside.has_point(b):
				draw_line(a, b, Repo.COAST, 1.2, true)
	draw_rect(Rect2(0, 0, W, H), Repo.COAST, false, 1.5)

func _draw_routes() -> void:
	for r in routes:
		var a := node_pos(r["from"])
		var b := node_pos(r["to"])
		if a.x < 0 or b.x < 0:
			continue
		if r.get("sea", false):
			_dashed_curve(a, b, Repo.ACCENT)
			continue
		draw_line(a, b, Color(Repo.PAGE, 0.75), 4.0, true)
		draw_dashed_line(a, b, Repo.ACCENT, 1.6, 4.0, true, true)
		var m := (a + b) / 2.0
		draw_circle(m, 7.0, Repo.PAGE)
		draw_circle(m, 7.0, Repo.ACCENT, false, 1.0, true)
		_text(m + Vector2(0, 3.6), str(int(r["days"])), "body", 10, Repo.INK, HORIZONTAL_ALIGNMENT_CENTER)
	# Rhegium's sea lane to Messana (switch "friendsAbroad").
	if game["state"]["island"]["cities"].has("rhegium"):
		_dashed_curve(node_pos("messana"), node_pos("rhegium"), Repo.ACCENT)

func _dashed_curve(a: Vector2, b: Vector2, col: Color) -> void:
	if a.x < 0 or b.x < 0:
		return
	var m := (a + b) / 2.0
	var ctrl := m + Vector2(-(b.y - a.y), b.x - a.x) * 0.18
	var prev := a
	for i in range(1, 25):
		var t := i / 24.0
		var p := a.lerp(ctrl, t).lerp(ctrl.lerp(b, t), t)
		if i % 2 == 1:
			draw_line(prev, p, col, 1.4, true)
		prev = p

func _draw_lane_to_carthage() -> void:
	var y0 := Y(37.2)
	var x0 := X(12.45)
	var a := Vector2(x0, y0)
	var b := Vector2(10, y0 + 46)
	var ctrl := Vector2(LEFT - 10, y0 + 10)
	var prev := a
	for i in range(1, 21):
		var t := i / 20.0
		var p := a.lerp(ctrl, t).lerp(ctrl.lerp(b, t), t)
		if i % 2 == 1:
			draw_line(prev, p, Repo.PUNIC, 1.4, true)
		prev = p
	draw_colored_polygon(PackedVector2Array([b, b + Vector2(9, -1), b + Vector2(5, -8)]), Repo.PUNIC)
	var ship := Repo.icon("fleet", 22)
	if ship:
		draw_texture(ship, Vector2(LEFT - 44, y0 - 6), Repo.INK)
	var in_libya := _army_in_libya()
	_text(Vector2(6, y0 + 64), "To Libya" if in_libya else "To Carthage", "display", 13, Repo.INK, HORIZONTAL_ALIGNMENT_LEFT, true)
	_text(Vector2(6, y0 + 79), "your army is there" if in_libya else "two days' sail", "italic", 11, Repo.MUTED, HORIZONTAL_ALIGNMENT_LEFT, true)

func _army_in_libya() -> bool:
	for a in game["view"]["armies"]:
		if a["side"] == "syracuse" and node_pos(a["at"]).x < 0:
			return true
	return false

func _draw_city(n: Dictionary, c: Dictionary) -> void:
	var p := node_pos(n["id"])
	var side: String = c["side"]
	var col: Color = Repo.SIDE_COLOR.get(side, Repo.SIDE_COLOR["free"])
	var vp := _view_place(n["id"])
	var capital: bool = n["id"] == "syracuse"
	var walled: bool = vp.get("walls", 0) > 0
	if vp.get("besieged", false):
		draw_circle(p + Vector2(0, -2), 19.5, Repo.BLOOD, false, 1.2, true)
		for i in 14:
			var ang := i / 14.0 * TAU
			draw_line(p + Vector2(0, -2) + Vector2(cos(ang), sin(ang)) * 17, p + Vector2(0, -2) + Vector2(cos(ang), sin(ang)) * 22, Repo.BLOOD, 1.2, true)
	if capital:
		draw_circle(p + Vector2(0, -2), 17, col, false, 1.4, true)
	if picked == n["id"]:
		draw_circle(p + Vector2(0, -2), 24, Repo.GOLD, false, 2.0, true)
	if n["type"] == "fort":
		var hill := PackedVector2Array()
		for i in 13:
			var t := i / 12.0
			hill.append(Vector2(p.x - 10 + 20 * t, p.y + 6 - sin(t * PI) * 12))
		draw_colored_polygon(hill, Color(Repo.COAST, 0.6))
		for dx in [-6, -2, 2, 6]:
			draw_line(Vector2(p.x + dx, p.y - 1 - (1.5 if abs(dx) == 2 else 0)), Vector2(p.x + dx, p.y - 8 - (2 if abs(dx) == 2 else 0)), col, 1.8)
	elif walled:
		var s := 1.25 if capital else 1.0
		var tex := Repo.icon("citadel", int(round(20 * s * 2)))
		if tex:
			draw_texture_rect(tex, Rect2(p.x - 10 * s, p.y - 12 * s, 20 * s, 20 * s), false, col)
	else:
		for o in [Vector2(-5.6, 0), Vector2(5.6, 0), Vector2(0, -7)]:
			var q: Vector2 = p + o
			draw_colored_polygon(PackedVector2Array([q + Vector2(-4.6, 0), q + Vector2(0, -4.6), q + Vector2(4.6, 0), q + Vector2(4.6, 5), q + Vector2(-4.6, 5)]), col)
	var lab: Array = LABEL.get(n["id"], [0, 22, "middle"])
	var align := HORIZONTAL_ALIGNMENT_CENTER
	if lab[2] == "start":
		align = HORIZONTAL_ALIGNMENT_LEFT
	elif lab[2] == "end":
		align = HORIZONTAL_ALIGNMENT_RIGHT
	_text(p + Vector2(lab[0], lab[1]), n["name"] + ("?" if n.get("approx", false) else ""), "display", 14, Repo.INK, align, true)

func _draw_armies() -> void:
	var i := 0
	for a in game["view"]["armies"]:
		var p := node_pos(a["at"])
		var side: String = a["side"]
		if p.x < 0:   # in Libya: on the lane, off the map
			_army_mark(Vector2(40, Y(37.2) + 100), side, "%dk" % a["thousands"], 1)
			continue
		var edge: bool = a["at"] == "rhegium"
		var dir := 1 if side == "syracuse" and not edge else -1
		_army_mark(Vector2(p.x + dir * 22, p.y + 26 if edge else p.y - 20 - i * 4), side, "%dk" % a["thousands"], dir)
		i += 1
	var home = game["view"].get("carthageAtHome")
	if home and game["view"]["ledger"]["war"]:
		_army_mark(Vector2(34, Y(37.2) + 26), "carthage", "%dk" % home["thousands"], 1)

func _army_mark(p: Vector2, side: String, men: String, dir: int) -> void:
	var col: Color = Repo.SIDE_COLOR["carthage"] if side == "carthage" else Repo.SIDE_COLOR["syracuse"]
	draw_circle(p + Vector2(1, 1.5), 10.5, Color(0, 0, 0, 0.25))
	draw_circle(p, 10.5, col)
	draw_circle(p, 8.4, Repo.PAGE, false, 0.9, true)
	var tex := Repo.icon("palm" if side == "carthage" else "helmet", 28)
	if tex:
		draw_texture_rect(tex, Rect2(p.x - 7, p.y - 7, 14, 14), false, Repo.PAGE)
	_text(p + Vector2(dir * 14, 4), men, "display", 13, Repo.INK, HORIZONTAL_ALIGNMENT_LEFT if dir > 0 else HORIZONTAL_ALIGNMENT_RIGHT, true)

func _draw_frame_text() -> void:
	# The cartouche, as on the browser map.
	var r := Rect2(LEFT + 6, 8, 150, 50)
	draw_rect(r, Repo.PAGE)
	draw_rect(r, Repo.ACCENT, false, 1.2)
	draw_rect(r.grow(-4), Repo.ACCENT, false, 0.6)
	_text(Vector2(r.position.x + 75, r.position.y + 23), "Sicily", "display", 17, Repo.INK, HORIZONTAL_ALIGNMENT_CENTER)
	_text(Vector2(r.position.x + 75, r.position.y + 38), "405 to 395 BC", "italic", 11, Repo.MUTED, HORIZONTAL_ALIGNMENT_CENTER)
	_text(Vector2(X(14.35), Y(38.33)), "Tyrrhenian Sea", "italic", 13, Color(Repo.COAST, 0.9), HORIZONTAL_ALIGNMENT_LEFT)
	_text(Vector2(X(13.3), Y(36.75)), "The sea toward Libya", "italic", 13, Color(Repo.COAST, 0.9), HORIZONTAL_ALIGNMENT_LEFT)
	if relief:
		_text(Vector2(W - 6, H - 6), "Elevation: AWS Terrain Tiles (SRTM, public domain; Mapzen)", "italic", 9, Repo.MUTED, HORIZONTAL_ALIGNMENT_RIGHT, true)

## Text at a baseline point, aligned left, centre or right of it, with a parchment halo when asked (as the SVG labels have).
func _text(at: Vector2, t: String, kind: String, px: int, col: Color, align := HORIZONTAL_ALIGNMENT_LEFT, halo := false) -> void:
	var f := Repo.font(kind)
	var w := f.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, px).x
	var x := at.x
	if align == HORIZONTAL_ALIGNMENT_CENTER:
		x -= w / 2.0
	elif align == HORIZONTAL_ALIGNMENT_RIGHT:
		x -= w
	if halo:
		draw_string_outline(f, Vector2(x, at.y), t, HORIZONTAL_ALIGNMENT_LEFT, -1, px, 4, Color(Repo.PAGE, 0.9))
	draw_string(f, Vector2(x, at.y), t, HORIZONTAL_ALIGNMENT_LEFT, -1, px, col)

# ---------- clicks: a town opens its sheet ----------

func _gui_input(event: InputEvent) -> void:
	if event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_LEFT:
		var local: Vector2 = (event.position - _origin) / _scale
		var best := ""
		var best_d := 22.0
		for n in nodes:
			var d := local.distance_to(node_pos(n["id"]))
			if d < best_d:
				best_d = d
				best = n["id"]
		picked = best
		queue_redraw()
		city_picked.emit(best)
