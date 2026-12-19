// The mosaic look (thread 56, docs/look/2026-12-18-look-better.md, Mockup B; Jacob: "Build it").
// Big pictures (a scene's tondo, the title panel) are laid as set stones: irregular tesserae, dark grout, a slight
// difference between stones, and a bevel that catches a lamp. The lamp drifts slowly and the picture pushes in a
// little, so a big moment is a living tableau (Darkest Dungeon, Banner Saga). Display only: it reads the page.
//
// How: each picture is drawn from its SVG to a bitmap, then one shared WebGL canvas lays the stones and copies the
// result into a plain canvas over the SVG (the SVG stays for screen readers and as the fallback). One WebGL
// context for the whole page, so many pictures never run out of contexts. No WebGL, or reduced motion: the SVG, or
// one still frame. The shader is plain GLSL and ports to a Godot canvas_item shader almost line by line.

const TARGETS = ".scpic svg.tondo, svg.title-scene";
const VS = `attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;uv.y=1.-uv.y;gl_Position=vec4(p,0.,1.);}`;
const FS = `precision highp float;varying vec2 uv;uniform sampler2D t;uniform vec2 n;uniform vec2 L;
vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
void main(){
  vec2 g=uv*n;vec2 i=floor(g),f=fract(g);float d1=9.,d2=9.;vec2 c1=vec2(0.);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y));vec2 pt=o+.15+.7*h2(i+o);float d=length(pt-f);
    if(d<d1){d2=d1;d1=d;c1=i+pt;}else if(d<d2){d2=d;}}
  vec4 here=texture2D(t,uv);if(here.a<.5)discard;
  vec4 s=texture2D(t,c1/n);vec3 col=s.a>.5?s.rgb:here.rgb;
  // A thin line (a hair, a meander) is kept by letting a stone split where the picture changes under it.
  col=mix(col,here.rgb,smoothstep(.12,.35,distance(col,here.rgb))*.85);
  float j=h2(c1*1.7).x;col*=.9+.18*j;col+=(h2(c1*3.1).y-.5)*.05;
  float e=d2-d1;float set=smoothstep(.03,.085,e);
  vec2 dir=normalize(f-(c1-i)+1e-4);float bevel=1.-smoothstep(0.,.3,e);float lit=dot(dir,normalize(L))*bevel*.32;
  col=col*(1.+lit)+vec3(.04)*lit;
  vec3 grout=mix(vec3(.36,.32,.27),col*.45,.35)*(.85+.15*h2(floor(uv*500.)).x);
  gl_FragColor=vec4(mix(grout,col,set),1.);
}`;

type Laid = { svg: SVGSVGElement; out: HTMLCanvasElement; tex: WebGLTexture; w: number; h: number; n: [number, number] };
let gl: WebGLRenderingContext | null = null, glc: HTMLCanvasElement | null = null, prog: WebGLProgram | null = null, failed = false;
const laid: Laid[] = [];
let ticking = false;

const still = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

function setup(): boolean {
  if (gl || failed) return !!gl;
  try {
    glc = document.createElement("canvas");
    gl = glc.getContext("webgl", { premultipliedAlpha: false, preserveDrawingBuffer: true });
    if (!gl) throw new Error("no webgl");
    const sh = (type: number, src: string) => { const o = gl!.createShader(type)!; gl!.shaderSource(o, src); gl!.compileShader(o); if (!gl!.getShaderParameter(o, gl!.COMPILE_STATUS)) throw new Error(gl!.getShaderInfoLog(o) ?? "shader"); return o; };
    prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("link");
    gl.useProgram(prog);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    return true;
  } catch { failed = true; gl = null; return false; }
}

// The SVG's colours come from the page's stylesheet, which a bitmap copy can't see: copy each part's paint inline.
const PAINT = ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "stroke-dasharray", "opacity", "fill-opacity", "stroke-opacity", "display", "font-family", "font-size", "letter-spacing"];
function standalone(svg: SVGSVGElement, w: number, h: number) {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  const a = [svg, ...svg.querySelectorAll("*")], b = [copy, ...copy.querySelectorAll("*")];
  a.forEach((el, i) => {
    const cs = getComputedStyle(el as Element);
    (b[i] as SVGElement).setAttribute("style", PAINT.map((k) => `${k}:${cs.getPropertyValue(k)}`).join(";"));
  });
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  copy.setAttribute("width", String(w)); copy.setAttribute("height", String(h));
  return new XMLSerializer().serializeToString(copy);
}

function lay(svg: SVGSVGElement) {
  if (svg.dataset.laid || !setup()) return;
  svg.dataset.laid = "1";
  const box = svg.getBoundingClientRect();
  if (!box.width || !box.height) { delete svg.dataset.laid; return; }
  const scale = Math.min(2, window.devicePixelRatio || 1) * 1.25;
  // Keep the picture's own shape (its viewBox), whatever box the layout gave the SVG.
  const vb = svg.viewBox?.baseVal;
  const aspect = vb && vb.width && vb.height ? vb.height / vb.width : box.height / box.width;
  const w = Math.round(box.width * scale), h = Math.round(box.width * aspect * scale);
  const img = new Image();
  img.onload = () => {
    if (!svg.isConnected || !gl) return;
    const src = document.createElement("canvas"); src.width = w; src.height = h;
    src.getContext("2d")!.drawImage(img, 0, 0, w, h);
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const out = document.createElement("canvas"); out.width = w; out.height = h;
    out.className = `mosaic-pic ${svg.getAttribute("class") ?? ""}`;
    out.setAttribute("aria-hidden", "true");
    out.style.aspectRatio = `${w} / ${h}`;
    svg.classList.add("mosaic-src");
    svg.after(out);
    // About one stone for every 6 px of the picture as shown: fine enough to read the figures, coarse enough to see.
    const across = Math.max(40, Math.round(box.width / 6));
    const item: Laid = { svg, out, tex, w, h, n: [across, Math.round(across * (h / w))] };
    laid.push(item);
    draw(item, performance.now());
    if (!still()) tick();
  };
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(standalone(svg, w, h));
}

function draw(it: Laid, t: number) {
  if (!gl || !glc || !prog) return;
  if (glc.width !== it.w || glc.height !== it.h) { glc.width = it.w; glc.height = it.h; }
  gl.viewport(0, 0, it.w, it.h);
  gl.bindTexture(gl.TEXTURE_2D, it.tex);
  gl.uniform2f(gl.getUniformLocation(prog, "n"), it.n[0], it.n[1]);
  const a = 3.6 + Math.sin(t / 7000) * .9; // the lamp drifts across the upper left
  gl.uniform2f(gl.getUniformLocation(prog, "L"), Math.cos(a), Math.sin(a));
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  const ctx = it.out.getContext("2d")!;
  ctx.clearRect(0, 0, it.w, it.h); ctx.drawImage(glc, 0, 0);
}

// The lamp's drift: about twelve frames a second is plenty for light this slow.
function tick() {
  if (ticking) return;
  ticking = true;
  let last = 0;
  const step = (t: number) => {
    for (let i = laid.length - 1; i >= 0; i--) if (!laid[i].out.isConnected) { gl?.deleteTexture(laid[i].tex); laid.splice(i, 1); }
    if (!laid.length) { ticking = false; return; }
    if (t - last > 80) { last = t; for (const it of laid) draw(it, t); }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** Watch the page and lay every big picture that appears. Call once. */
export function watchMosaics() {
  if (typeof document === "undefined" || typeof MutationObserver === "undefined") return;
  let queued = false;
  const run = () => { queued = false; document.querySelectorAll<SVGSVGElement>(TARGETS).forEach(lay); };
  new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(run); } }).observe(document.body, { childList: true, subtree: true });
  run();
}
