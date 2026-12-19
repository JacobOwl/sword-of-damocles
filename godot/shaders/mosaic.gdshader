// The mosaic shader: any picture laid as irregular stones with grout, a little colour variation and a bevel that
// catches a lamp. Ported from the WebGL mockup in PR #135 (docs/look/2026-12-18-mockups/mosaic.html), line for line
// where it could be. Changes from the mockup, all optional:
//   - "aspect" keeps the stones round on a picture that is not square (the mockup stretched them);
//   - "drift" moves the lamp slowly in a circle, as the new look's step 2 (mosaic-gl.ts) does;
//   - "round" cuts the picture to a circle (the tondo), as the mockup's "circ" did.
// Display only: it never touches the game's dice (it runs on the graphics card, every frame).
shader_type canvas_item;

uniform float stones = 85.0;          // stones across the picture's height ("n" in the mockup)
uniform float aspect = 1.0;           // the picture's width / height
uniform vec2 lamp = vec2(-1.0, -1.0); // where the light comes from ("L"): up and to the left
uniform bool drift = true;
uniform bool round = false;
uniform vec4 grout_color : source_color = vec4(0.42, 0.38, 0.33, 1.0);

vec2 h2(vec2 p) {
	p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
	return fract(sin(p) * 43758.5453);
}

void fragment() {
	vec2 n2 = vec2(stones * aspect, stones);
	vec2 g = UV * n2;
	vec2 i = floor(g), f = fract(g);
	float d1 = 9.0, d2 = 9.0;
	vec2 c1 = vec2(0.0);
	// The nearest two stone centres (a Voronoi pattern): the stone this pixel is on, and how close the grout is.
	for (int y = -1; y <= 1; y++) {
		for (int x = -1; x <= 1; x++) {
			vec2 o = vec2(float(x), float(y));
			vec2 pt = o + 0.15 + 0.7 * h2(i + o);
			float d = length(pt - f);
			if (d < d1) { d2 = d1; d1 = d; c1 = i + pt; }
			else if (d < d2) { d2 = d; }
		}
	}
	// Each stone takes the picture's colour at its centre, then varies a little, as cut stone does.
	vec2 cuv = c1 / n2;
	vec3 col = texture(TEXTURE, cuv).rgb;
	float j = h2(c1 * 1.7).x;
	col *= 0.88 + 0.2 * j;
	col += (h2(c1 * 3.1).y - 0.5) * 0.06;
	float e = d2 - d1;
	float grout = smoothstep(0.03, 0.08, e);
	vec2 L = drift ? vec2(cos(TIME * 0.25), sin(TIME * 0.25)) - vec2(0.6, 0.6) : lamp;
	vec2 dir = normalize(f - (c1 - i) + 1e-4);
	float bevel = 1.0 - smoothstep(0.0, 0.28, e);
	float lit = dot(dir, normalize(L)) * bevel * 0.35;
	col = col * (1.0 + lit) + vec3(0.05) * lit;
	vec3 gr = grout_color.rgb * (0.85 + 0.15 * h2(floor(UV * 400.0)).x);
	vec3 o = mix(gr, col, grout);
	float a = 1.0;
	if (round && length(UV - 0.5) > 0.5) { a = 0.0; }
	COLOR = vec4(o, a);
}
