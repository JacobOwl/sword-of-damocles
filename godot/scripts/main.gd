extends Control
## The Godot trial's one window: a masthead, then four pages (the island, the season, a person, the mosaic).
## It loads the sample states written by godot/tools/export-states.ts and draws them. It plays nothing: no rules run
## here. See docs/godot-trial.md.
##
## Command line (after "--"):
##   --state seed-2-season-10.json   which sample to open (default: that one, the one with both armies in the field)
##   --page island|season|person|mosaic
##   --person thearides              whose card to show
##   --shots <folder>                save a screenshot of every page into the folder, then quit

const PAGES := ["island", "season", "person", "mosaic"]
const PAGE_TITLES := {"island": "The island", "season": "The season", "person": "A person", "mosaic": "The mosaic"}
const OP_WORDS := {-3: "Hates you", -2: "Bitter", -1: "Cool", 0: "Indifferent", 1: "Warm", 2: "Friendly", 3: "Devoted"}
const STAGES := ["Whispers", "Rumors", "Named", "Strike"]

var files: Array = []
var game: Dictionary = {}
var page := "island"
var person_id := ""
var args := {}

var _theme: Theme
var _season_word: Label
var _file_pick: OptionButton
var _page_btns := {}
var _body: Control
var _map: Control
var _city_sheet: VBoxContainer
var _mosaic_page: Control

func _ready() -> void:
	args = _parse_args()
	_theme = _make_theme()
	theme = _theme
	var idx: Dictionary = Repo.json("res://sample-states/index.json")
	files = idx["files"]
	page = args.get("page", "island")
	person_id = args.get("person", "")
	_build_frame()
	_load_state(args.get("state", "seed-2-season-10.json"))
	if args.has("shots"):
		_take_shots(args["shots"])

func _parse_args() -> Dictionary:
	var out := {}
	var a := OS.get_cmdline_user_args()
	var i := 0
	while i < a.size():
		if a[i].begins_with("--") and i + 1 < a.size():
			out[a[i].substr(2)] = a[i + 1]
			i += 2
		else:
			i += 1
	return out

# ---------- the look: a Godot Theme standing in for style.css ----------

func _make_theme() -> Theme:
	var t := Theme.new()
	t.default_font = Repo.font("body")
	t.default_font_size = 17
	t.set_color("font_color", "Label", Repo.INK)
	t.set_color("default_color", "RichTextLabel", Repo.INK)
	for kind in ["Button", "OptionButton"]:
		t.set_font("font", kind, Repo.font("display"))
		t.set_font_size("font_size", kind, 16)
		for st in ["font_color", "font_hover_color", "font_pressed_color", "font_focus_color"]:
			t.set_color(st, kind, Repo.INK)
		var flat := StyleBoxFlat.new()
		flat.bg_color = Color(0, 0, 0, 0)
		flat.border_color = Repo.ACCENT
		flat.set_border_width_all(1)
		flat.set_content_margin_all(6)
		flat.content_margin_left = 12
		flat.content_margin_right = 12
		var hover := flat.duplicate()
		hover.bg_color = Color(Repo.ACCENT, 0.1)
		var pressed := flat.duplicate()
		pressed.bg_color = Color(Repo.ACCENT, 0.22)
		t.set_stylebox("normal", kind, flat)
		t.set_stylebox("hover", kind, hover)
		t.set_stylebox("pressed", kind, pressed)
		t.set_stylebox("focus", kind, StyleBoxEmpty.new())
	var pop := StyleBoxFlat.new()
	pop.bg_color = Repo.PAGE
	pop.border_color = Repo.ACCENT
	pop.set_border_width_all(1)
	t.set_stylebox("panel", "PopupMenu", pop)
	t.set_color("font_color", "PopupMenu", Repo.INK)
	t.set_color("font_hover_color", "PopupMenu", Repo.INK)
	var hov := StyleBoxFlat.new()
	hov.bg_color = Color(Repo.ACCENT, 0.18)
	t.set_stylebox("hover", "PopupMenu", hov)
	return t

func lbl(text: String, kind := "body", px := 17, col := Repo.INK, wrap := true) -> Label:
	var l := Label.new()
	l.text = text
	l.add_theme_font_override("font", Repo.font(kind))
	l.add_theme_font_size_override("font_size", px)
	l.add_theme_color_override("font_color", col)
	if wrap:
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	return l

func heading(text: String) -> Control:
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 2)
	v.add_child(lbl(text, "display", 22))
	v.add_child(meander(4))
	return v

## The meander band under headings (a Greek key in the rule colour).
func meander(h := 6) -> Control:
	var c := Control.new()
	c.custom_minimum_size = Vector2(0, h)
	c.draw.connect(func():
		var y := h / 2.0
		c.draw_line(Vector2(0, y), Vector2(c.size.x, y), Repo.RULE, 1.0))
	return c

func panel(child: Control, bg := Color(0, 0, 0, 0), border := Repo.RULE) -> PanelContainer:
	var p := PanelContainer.new()
	var sb := StyleBoxFlat.new()
	sb.bg_color = bg
	sb.border_color = border
	sb.set_border_width_all(1)
	sb.set_content_margin_all(12)
	p.add_theme_stylebox_override("panel", sb)
	p.add_child(child)
	return p

# ---------- the frame ----------

func _build_frame() -> void:
	var bg := ColorRect.new()
	bg.color = Repo.PAGE
	bg.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(bg)
	var root := VBoxContainer.new()
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.offset_left = 28
	root.offset_right = -28
	root.offset_top = 14
	root.offset_bottom = -14
	root.add_theme_constant_override("separation", 10)
	add_child(root)

	var mast := HBoxContainer.new()
	mast.add_theme_constant_override("separation", 12)
	var sword := TextureRect.new()
	sword.texture = Repo.icon("sword", 64)
	sword.modulate = Repo.INK
	sword.custom_minimum_size = Vector2(32, 32)
	sword.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	sword.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	mast.add_child(sword)
	var title := lbl("THE SWORD OF DAMOCLES", "display", 26, Repo.INK, false)
	title.add_theme_constant_override("outline_size", 0)
	mast.add_child(title)
	_season_word = lbl("", "display", 22, Repo.ACCENT, false)
	mast.add_child(_season_word)
	var spacer := Control.new()
	spacer.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	mast.add_child(spacer)
	_file_pick = OptionButton.new()
	for f in files:
		_file_pick.add_item("Seed %d, %d %s%s" % [f["seed"], f["seasonsPlayed"], "season" if f["seasonsPlayed"] == 1 else "seasons", ", over" if f["over"] else ""])
	_file_pick.item_selected.connect(func(i): _load_state(files[i]["file"]))
	mast.add_child(_file_pick)
	for p in PAGES:
		var b := Button.new()
		b.text = PAGE_TITLES[p]
		b.toggle_mode = true
		b.pressed.connect(func(): _show_page(p))
		_page_btns[p] = b
		mast.add_child(b)
	root.add_child(mast)
	root.add_child(meander(6))

	_body = Control.new()
	_body.size_flags_vertical = Control.SIZE_EXPAND_FILL
	root.add_child(_body)

	var foot := lbl("Godot trial. A saved game state drawn by Godot 4; no rules run here. All drawn art is invention.", "italic", 13, Repo.MUTED)
	root.add_child(foot)

func _load_state(file: String) -> void:
	game = Repo.json("res://sample-states/" + file)
	for i in files.size():
		if files[i]["file"] == file:
			_file_pick.select(i)
	_season_word.text = game["view"]["season"] + (" · " + _over_word() if game["view"]["over"] else "")
	_show_page(page)

func _over_word() -> String:
	var r: String = game["view"]["over"]["reason"]
	return {"survived": "survived", "killed": "killed", "exileEnd": "in exile"}.get(r, "over")

func _show_page(p: String) -> void:
	page = p
	for k in _page_btns:
		_page_btns[k].button_pressed = k == p
	for c in _body.get_children():
		c.queue_free()
	var content: Control
	match p:
		"island": content = _island_page()
		"season": content = _season_page()
		"person": content = _person_page()
		"mosaic": content = _mosaic()
	content.set_anchors_preset(Control.PRESET_FULL_RECT)
	_body.add_child(content)

# ---------- page 1: the island ----------

func _island_page() -> Control:
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 22)
	var left := VBoxContainer.new()
	left.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	left.size_flags_stretch_ratio = 3.0
	# The map keeps its own shape (802 by 494), so nothing is drawn past its frame.
	var keep := AspectRatioContainer.new()
	keep.ratio = 802.0 / 494.0
	keep.size_flags_vertical = Control.SIZE_EXPAND_FILL
	keep.alignment_vertical = AspectRatioContainer.ALIGNMENT_BEGIN
	_map = preload("res://scripts/island_map.gd").new()
	_map.custom_minimum_size = Vector2(600, 370)
	keep.add_child(_map)
	left.add_child(keep)
	_map.show_game(game)
	_map.city_picked.connect(_fill_city_sheet)
	h.add_child(left)

	var right := VBoxContainer.new()
	right.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	right.add_theme_constant_override("separation", 10)
	_city_sheet = VBoxContainer.new()
	right.add_child(_city_sheet)
	_fill_city_sheet(args.get("city", "syracuse"))
	right.add_child(_armies_block())
	right.add_child(_legend())
	h.add_child(right)
	return h

func _legend() -> Control:
	var row := HFlowContainer.new()
	row.add_theme_constant_override("h_separation", 14)
	for side in ["syracuse", "ally", "free", "tributary", "carthage", "exiles"]:
		var sw := ColorRect.new()
		sw.color = Repo.SIDE_COLOR[side]
		sw.custom_minimum_size = Vector2(12, 12)
		var cell := HBoxContainer.new()
		cell.add_child(sw)
		cell.add_child(lbl({"syracuse": "Yours", "ally": "Your ally", "free": "Free", "tributary": "Pays Carthage", "carthage": "Carthaginian", "exiles": "The exiles"}[side], "display", 14, Repo.MUTED, false))
		row.add_child(cell)
	return row

func _fill_city_sheet(id: String) -> void:
	for c in _city_sheet.get_children():
		c.queue_free()
	if id == "":
		_city_sheet.add_child(heading("The towns"))
		_city_sheet.add_child(lbl("Click a town on the map to open its sheet.", "italic", 15, Repo.MUTED))
		return
	var n: Dictionary = {}
	for x in _map.nodes:
		if x["id"] == id:
			n = x
	var vp: Dictionary = _map._view_place(id)
	var c: Dictionary = game["state"]["island"]["cities"][id]
	_city_sheet.add_child(heading(n["name"]))
	var detail: String = n.get("detail", "")
	_city_sheet.add_child(lbl(detail if c["side"] == n.get("side", c["side"]) else "Before: %s Now %s." % [detail, vp.get("sideName", "")], "italic", 15, Repo.MUTED))
	var grid := GridContainer.new()
	grid.columns = 2
	grid.add_theme_constant_override("h_separation", 14)
	var rows := [
		["Side", Repo.cap(vp.get("sideName", ""))],
		["Walls", str(int(vp.get("walls", 0))) if vp.get("walls", 0) else "none: an open town"],
		["Grain", "%d months%s" % [vp.get("grain", 0), ", and falling under siege" if vp.get("besieged", false) else ""]],
		["Men", Repo.cap(vp.get("men", ""))],
	]
	if id != "syracuse":
		var l: int = c.get("lean", 0)
		rows.append(["Toward you", "warm to you" if l >= 2 else "leans your way" if l == 1 else "undecided" if l == 0 else "cool to you" if l == -1 else "hostile to you"])
		rows.append(["Fear of you", ("%d of 3" % c["fear"]) if c.get("fear", 0) else "none"])
	for r in rows:
		grid.add_child(lbl(r[0], "display", 15, Repo.MUTED, false))
		var v := lbl(r[1], "body", 16)
		v.custom_minimum_size = Vector2(220, 0)
		grid.add_child(v)
	_city_sheet.add_child(grid)
	var here: Array = []
	for a in game["view"]["armies"]:
		if a["at"] == id:
			here.append(Repo.cap(a["name"]))
	if here.size():
		_city_sheet.add_child(lbl("Here: %s." % ", ".join(here), "body", 16))

func _armies_block() -> Control:
	var v := VBoxContainer.new()
	v.add_child(heading("Armies and fleets"))
	var armies: Array = game["view"]["armies"]
	if armies.is_empty():
		v.add_child(lbl("No army is in the field.", "italic", 15, Repo.MUTED))
	for a in armies:
		var where: String = ("besieging " + _node_name(a["siege"])) if a["siege"] else ("at " + _node_name(a["at"]))
		v.add_child(lbl("%s: %s, %s." % [Repo.cap(a["name"]), a["menWords"], where], "body", 16))
	var home = game["view"]["carthageAtHome"]
	if home:
		v.add_child(lbl("Carthage has about %d,000 men at home%s." % [home["thousands"], ", ready to sail: it lands next season" if home["landingDue"] else ""], "body", 16, Repo.PUNIC))
	var fl = game["view"]["fleets"]
	if fl:
		v.add_child(lbl("%s: %d squadrons%s." % [Repo.cap(fl["yours"]["name"]), fl["yours"]["squadrons"], (", %d damaged" % fl["yours"]["damaged"]) if fl["yours"]["damaged"] else ""], "body", 16))
		v.add_child(lbl("%s: %d squadrons." % [Repo.cap(fl["theirs"]["name"]), fl["theirs"]["squadrons"]], "body", 16, Repo.PUNIC))
	return v

func _node_name(id: String) -> String:
	for n in _map.nodes:
		if n["id"] == id:
			return n["name"]
	return Repo.cap(id)

# ---------- page 2: the season (ledger, seats, dangers) ----------

func _season_page() -> Control:
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 14)
	v.add_child(_ledger())
	var cols := HBoxContainer.new()
	cols.size_flags_vertical = Control.SIZE_EXPAND_FILL
	cols.add_theme_constant_override("separation", 30)
	var a := VBoxContainer.new()
	a.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	a.add_theme_constant_override("separation", 8)
	a.add_child(_seats())
	a.add_child(_rising())
	var b := VBoxContainer.new()
	b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	b.add_theme_constant_override("separation", 8)
	b.add_child(_dangers())
	if game["view"]["over"]:
		b.add_child(heading("How it ended"))
		b.add_child(lbl(game["view"]["over"]["text"], "body", 17))
	cols.add_child(a)
	cols.add_child(b)
	v.add_child(cols)
	return v

func _ledger_cell(icon_name: String, label: String, value: Control, sub := "") -> Control:
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 0)
	var top := HBoxContainer.new()
	var ic := TextureRect.new()
	ic.texture = Repo.icon(icon_name, 36)
	ic.modulate = Repo.GLAZE if icon_name != "palm" else Repo.PUNIC
	ic.custom_minimum_size = Vector2(18, 18)
	ic.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	ic.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	top.add_child(ic)
	top.add_child(lbl(label, "display", 15, Repo.MUTED, false))
	v.add_child(top)
	v.add_child(value)
	if sub != "":
		v.add_child(lbl(sub, "italic", 13, Repo.MUTED))
	return v

func _big(t: String, col := Repo.INK) -> Label:
	return lbl(t, "body", 30, col, false)

func _ledger() -> Control:
	var L: Dictionary = game["view"]["ledger"]
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 30)
	row.add_child(_ledger_cell("silver", "Silver", _big("%d talents" % L["silver"])))
	row.add_child(_ledger_cell("grain", "Grain", _big("%d months" % L["grain"], Repo.BLOOD if L["grain"] < 3 else Repo.INK)))
	# Carthage's anger: ten pips, the war marks from data/carthage.json.
	var war_at: Array = Repo.json("data/carthage.json")["numbers"]["warAnger"].values()
	var pips := HBoxContainer.new()
	pips.add_theme_constant_override("separation", 3)
	for i in 10:
		var p := Panel.new()
		var sb := StyleBoxFlat.new()
		sb.bg_color = Repo.PUNIC if i < L["anger"] else Color(0, 0, 0, 0)
		sb.border_color = Repo.BLOOD if war_at.has(float(i + 1)) else Repo.PUNIC
		sb.set_border_width_all(1)
		sb.set_corner_radius_all(2)
		p.add_theme_stylebox_override("panel", sb)
		p.custom_minimum_size = Vector2(11, 22)
		pips.add_child(p)
	var anger := VBoxContainer.new()
	anger.add_child(pips)
	row.add_child(_ledger_cell("palm", "Carthage's anger", anger, "%d of 10%s" % [L["anger"], "" if L["war"] else "; war talk from %d" % int(war_at.min())]))
	row.add_child(_ledger_cell("land", "Land to give", _big(str(int(L["land"])))))
	row.add_child(_ledger_cell("helmet", "The guard", _big("%d strong" % L["guard"])))
	var parts: Array = []
	for p in L["defenseParts"]:
		parts.append("%d %s" % [p["value"], p["label"]])
	row.add_child(_ledger_cell("defense", "Your defense", _big(str(int(L["defense"]))), " + ".join(parts)))
	row.add_child(_ledger_cell("influence", "Your influence", _big(str(int(L["influence"]))), "%d offices, %s" % [L["offices"], ("backed by " + L["backedBy"]) if L["backedBy"] else "no faction backs you"]))
	row.add_child(_ledger_cell("city", "Government", lbl(L["government"], "display", 20, Repo.INK, false)))
	var v := VBoxContainer.new()
	v.add_child(row)
	v.add_child(meander(6))
	return v

const SEAT_ICON := {"assembly": "assembly", "generalship": "generalship", "fleet": "fleet", "treasury": "treasury", "mint": "mint", "captain": "helmet", "citadel": "citadel"}

func _seats() -> Control:
	var v := VBoxContainer.new()
	v.add_child(heading("The seats of power"))
	var grid := GridContainer.new()
	grid.columns = 3
	grid.add_theme_constant_override("h_separation", 14)
	grid.add_theme_constant_override("v_separation", 6)
	for s in game["view"]["seats"]:
		var ic := TextureRect.new()
		ic.texture = Repo.icon(SEAT_ICON.get(s["id"], "city"), 40)
		ic.modulate = Repo.GLAZE
		ic.custom_minimum_size = Vector2(20, 20)
		ic.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		ic.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		grid.add_child(ic)
		grid.add_child(lbl(s["title"], "display", 17, Repo.INK, false))
		var who: String
		var col := Repo.INK
		if s["unbuilt"]:
			who = "not yet built"
			col = Repo.MUTED
		elif s["holder"] == null:
			who = "empty"
			col = Repo.MUTED
		elif s["holder"] == "dionysius":
			who = "You · %s" % s["dug"].to_lower()
		else:
			who = "%s · %s" % [Repo.cap(s["holderName"]), s["dug"].to_lower()]
			if s["attitude"] == "hostile":
				col = Repo.BLOOD
			elif s["attitude"] == "friendly":
				col = Repo.OLIVE
		var l := lbl(who, "body", 17, col)
		l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		grid.add_child(l)
	v.add_child(grid)
	return v

func _rising() -> Control:
	var v := VBoxContainer.new()
	v.add_child(heading("The rising few"))
	var r: Array = game["view"]["rising"]
	if r.is_empty():
		v.add_child(lbl("No one has risen high enough to stand against you yet.", "italic", 15, Repo.MUTED))
	for p in r:
		v.add_child(lbl("%s: %s." % [Repo.cap(p["name"]), p["standing"].to_lower()], "body", 17))
	return v

func _dangers() -> Control:
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 8)
	v.add_child(heading("Dangers: plots against you"))
	var plots: Array = game["view"]["plots"]
	if plots.is_empty():
		v.add_child(lbl("No warnings. That you know of.", "italic", 16, Repo.MUTED))
	var unknown := 0
	for p in plots:
		var card := VBoxContainer.new()
		var title: String
		if p["faction"]:
			title = "A plot among %s" % p["faction"]
		else:
			title = "A plot, source unknown" if unknown == 0 else "A %s plot, source unknown" % ["second", "third", "fourth"][min(unknown - 1, 2)]
			unknown += 1
		var head := HBoxContainer.new()
		var t := lbl(title, "display", 18, Repo.INK, false)
		t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		head.add_child(t)
		head.add_child(lbl(p["stageName"], "display", 15, Repo.BLOOD if p["stage"] >= 3 else Repo.ACCENT, false))
		card.add_child(head)
		card.add_child(_plot_track(int(p["stage"])))
		var what: String = ["", "Something is off. You don't know who.", "You know the faction, not the leader.", "You have a name."][min(int(p["stage"]), 3)]
		card.add_child(lbl("%s First warned %s." % [what, p["started"]], "body", 15))
		if p["known"].size():
			card.add_child(lbl("Names you have: %s." % ", ".join(p["known"]), "body", 15))
		card.add_child(lbl(("Strength %d." % p["strength"]) if p["strength"] != null else "Its strength is unknown. Turn an informer inside it to learn it.", "italic", 14, Repo.MUTED))
		var border := Repo.BLOOD if p["stage"] >= 3 else Repo.RULE
		v.add_child(panel(card, Color(Repo.PANEL, 0.45), border))
	return v

func _plot_track(stage: int) -> Control:
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 0)
	for i in STAGES.size():
		var sb := StyleBoxFlat.new()
		sb.bg_color = Color(Repo.BLOOD, 0.85) if i < stage else Color(0, 0, 0, 0)
		sb.border_color = Repo.BLOOD if i == stage else Repo.RULE
		sb.set_border_width_all(1)
		sb.set_content_margin_all(3)
		sb.content_margin_left = 8
		sb.content_margin_right = 8
		var p := PanelContainer.new()
		p.add_theme_stylebox_override("panel", sb)
		p.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		var l := lbl(STAGES[i], "display", 13, Repo.PAGE if i < stage else Repo.MUTED, false)
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		p.add_child(l)
		h.add_child(p)
	return h

# ---------- page 3: a person ----------

func _people_with_portraits() -> Array:
	var out: Array = []
	var people: Dictionary = game["state"]["people"]
	for id in people:
		var p: Dictionary = people[id]
		if p["status"] in ["dead", "absent"]:
			continue
		if Repo.exists("ui/art/portraits/%s.webp" % id):
			out.append(id)
	return out

func _person_page() -> Control:
	var ids := _people_with_portraits()
	if person_id == "" or not ids.has(person_id):
		# Default: the first seat holder who has a portrait and is not you, else you.
		person_id = "dionysius"
		for s in game["view"]["seats"]:
			if s["holder"] and s["holder"] != "dionysius" and ids.has(s["holder"]):
				person_id = s["holder"]
				break
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 30)
	var list := VBoxContainer.new()
	list.custom_minimum_size = Vector2(230, 0)
	list.add_child(heading("The cast"))
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	var names := VBoxContainer.new()
	for id in ids:
		var b := Button.new()
		b.text = Repo.cap(game["state"]["people"][id]["name"])
		b.flat = id != person_id
		b.alignment = HORIZONTAL_ALIGNMENT_LEFT
		b.pressed.connect(func():
			person_id = id
			_show_page("person"))
		names.add_child(b)
	scroll.add_child(names)
	list.add_child(scroll)
	h.add_child(list)
	h.add_child(_person_card(person_id))
	return h

func _person_card(id: String) -> Control:
	var p: Dictionary = game["state"]["people"][id]
	var card := HBoxContainer.new()
	card.add_theme_constant_override("separation", 26)
	card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	# The portrait: the same mosaic coin the browser shows (ui/art/portraits), cut round by a small shader.
	var face := TextureRect.new()
	face.texture = Repo.picture("ui/art/portraits/%s.webp" % id)
	face.custom_minimum_size = Vector2(300, 300)
	face.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	face.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	face.size_flags_vertical = Control.SIZE_SHRINK_BEGIN
	var mat := ShaderMaterial.new()
	mat.shader = load("res://shaders/coin.gdshader")
	mat.set_shader_parameter("rim", Repo.ACCENT)
	face.material = mat
	card.add_child(face)

	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.add_theme_constant_override("separation", 6)
	v.add_child(heading("You" if id == "dionysius" else Repo.cap(p["name"])))
	v.add_child(lbl(p.get("role", ""), "italic", 18, Repo.MUTED))
	var fac: String = p["faction"]
	var fac_name: String = "the ruler" if fac == "ruler" else "the ruler's family" if fac == "family" else game["state"]["factions"].get(fac, {}).get("name", fac)
	var row := HBoxContainer.new()
	var sw := ColorRect.new()
	sw.color = Repo.FACTION_COLOR.get(fac, Repo.MUTED)
	sw.custom_minimum_size = Vector2(12, 12)
	sw.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	row.add_child(sw)
	row.add_child(lbl(Repo.cap(fac_name), "display", 17, Repo.INK, false))
	v.add_child(row)
	var grid := GridContainer.new()
	grid.columns = 2
	grid.add_theme_constant_override("h_separation", 16)
	grid.add_theme_constant_override("v_separation", 4)
	var traits: Array = []
	var tdefs: Array = Repo.json("data/traits.json")["traits"]
	for t in p["traits"]:
		for d in tdefs:
			if d["id"] == t:
				traits.append(d["name"])
	var seats: Array = []
	for s in game["view"]["seats"]:
		if s["holder"] == id and not s["unbuilt"]:
			seats.append("%s (%s)" % [s["title"], s["dug"].to_lower()])
	var op: int = clamp(int(p["opinion"]), -3, 3)
	var rows := []
	if id != "dionysius":
		rows.append(["Opinion of you", "%s%d, %s" % ["+" if op > 0 else "", op, OP_WORDS[op].to_lower()]])
	rows.append(["Traits", ", ".join(traits) if traits.size() else "none known"])
	rows.append(["Seats", ", ".join(seats) if seats.size() else "none"])
	rows.append(["Where", {"free": "in the city", "held": "held under guard", "outside": "outside the walls", "exiled": "in exile"}.get(p["status"], p["status"])])
	if p.get("grudges", []).size():
		rows.append(["Grudges", str(p["grudges"].size())])
	for r in rows:
		grid.add_child(lbl(r[0], "display", 16, Repo.MUTED, false))
		var val := lbl(r[1], "body", 17)
		val.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		grid.add_child(val)
	v.add_child(grid)
	v.add_child(lbl("The portrait is the same mosaic coin the browser game shows (ui/art/portraits). Drawn art, invention.", "italic", 13, Repo.MUTED))
	card.add_child(v)
	return card

# ---------- page 4: the mosaic shader ----------

func _mosaic() -> Control:
	return preload("res://scripts/mosaic_page.gd").new()

# ---------- screenshots (for the trial report) ----------

func _take_shots(dir: String) -> void:
	DirAccess.make_dir_recursive_absolute(dir)
	var state_name: String = args.get("state", "seed-2-season-10.json").get_basename()
	for p in PAGES:
		_show_page(p)
		for i in 8:
			await get_tree().process_frame
		if p == "mosaic":
			await get_tree().create_timer(1.5).timeout
		var img := get_viewport().get_texture().get_image()
		var out := dir.path_join("%s-%s.jpg" % [state_name, p])
		img.save_jpg(out, 0.88)
		print("saved ", out)
	get_tree().quit()
