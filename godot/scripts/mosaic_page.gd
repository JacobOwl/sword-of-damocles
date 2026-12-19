extends VBoxContainer
## The mosaic shader (shaders/mosaic.gdshader) on the game's own pictures: an event tondo from the art library, and
## the relief map (or, until PR #135 is merged, the person portrait). As in the PR #135 mockup, the flat picture
## sits beside the laid one.

const SCENE := "assets/library/made/events/game/warship.svg"

var _laid: Array[TextureRect] = []

func _ready() -> void:
	add_theme_constant_override("separation", 14)
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 36)
	row.size_flags_vertical = Control.SIZE_EXPAND_FILL
	var scene := Repo.svg(SCENE, 4.0)
	row.add_child(_figure(scene, false, false, 1.0, "Today: a flat drawing"))
	row.add_child(_figure(scene, true, true, 1.0, "The same drawing, laid as a floor"))
	# The island map's base, drawn off screen into a picture (a SubViewport), then laid as a floor like any picture.
	var vp := SubViewport.new()
	vp.size = Vector2i(1604, 988)
	vp.render_target_update_mode = SubViewport.UPDATE_ONCE
	vp.transparent_bg = false
	var base := preload("res://scripts/island_map.gd").new()
	base.size = Vector2(1604, 988)
	vp.add_child(base)
	add_child(vp)
	var what := "The relief map, laid as a floor" if Repo.relief() else "The island map, laid as a floor (the relief map is still on its branch)"
	row.add_child(_figure(vp.get_texture(), true, false, 802.0 / 494.0, what))
	add_child(row)

	var controls := HBoxContainer.new()
	controls.add_theme_constant_override("separation", 14)
	var stones_label := _label("Stones", "display", 16, Repo.MUTED)
	stones_label.autowrap_mode = TextServer.AUTOWRAP_OFF
	controls.add_child(stones_label)
	var slider := HSlider.new()
	slider.min_value = 30
	slider.max_value = 180
	slider.value = 48
	slider.custom_minimum_size = Vector2(260, 24)
	slider.value_changed.connect(func(v):
		for t in _laid:
			t.material.set_shader_parameter("stones", v if t.get_meta("round") == false else v * 1.33))
	controls.add_child(slider)
	var drift := CheckBox.new()
	drift.add_theme_stylebox_override("normal", StyleBoxEmpty.new())
	drift.add_theme_stylebox_override("hover", StyleBoxEmpty.new())
	drift.add_theme_stylebox_override("pressed", StyleBoxEmpty.new())
	drift.add_theme_stylebox_override("hover_pressed", StyleBoxEmpty.new())
	drift.text = "The lamp drifts"
	drift.button_pressed = true
	drift.add_theme_color_override("font_color", Repo.INK)
	drift.add_theme_color_override("font_pressed_color", Repo.INK)
	drift.add_theme_color_override("font_hover_color", Repo.INK)
	drift.toggled.connect(func(on):
		for t in _laid:
			t.material.set_shader_parameter("drift", on))
	controls.add_child(drift)
	add_child(controls)
	add_child(_label("The shader is about 40 lines of Godot's shading language, ported from the WebGL mockup. It runs on the graphics card and never touches the game's dice.", "italic", 14, Repo.MUTED))

func _figure(tex: Texture2D, laid: bool, round: bool, aspect: float, caption: String) -> Control:
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.add_theme_constant_override("separation", 8)
	var r := TextureRect.new()
	r.texture = tex
	r.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	r.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	r.custom_minimum_size = Vector2(340 * (aspect if aspect > 1 else 1.0), 340)
	r.size_flags_vertical = Control.SIZE_EXPAND_FILL
	if laid:
		var m := ShaderMaterial.new()
		m.shader = load("res://shaders/mosaic.gdshader")
		m.set_shader_parameter("stones", 48.0 if not round else 64.0)
		m.set_shader_parameter("aspect", aspect)
		m.set_shader_parameter("round", round)
		r.material = m
		r.set_meta("round", round)
		_laid.append(r)
	v.add_child(r)
	var cap := _label(caption, "display", 16, Repo.INK)
	cap.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(cap)
	return v

func _label(t: String, kind: String, px: int, col: Color) -> Label:
	var l := Label.new()
	l.text = t
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.add_theme_font_override("font", Repo.font(kind))
	l.add_theme_font_size_override("font_size", px)
	l.add_theme_color_override("font_color", col)
	return l
