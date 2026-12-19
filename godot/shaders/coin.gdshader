// A round cut and a thin bronze rim, for portraits (the browser does this with CSS border-radius).
shader_type canvas_item;
uniform vec4 rim : source_color = vec4(0.478, 0.329, 0.141, 1.0);
uniform float rim_width = 0.012;

void fragment() {
	float r = length(UV - 0.5);
	vec4 c = texture(TEXTURE, UV);
	float edge = 1.0 - smoothstep(0.497, 0.5, r);
	float ring = smoothstep(0.5 - rim_width - 0.003, 0.5 - rim_width, r);
	COLOR = vec4(mix(c.rgb, rim.rgb, ring), c.a * edge);
}
