(() => {
  const sec = document.querySelector('.fx');
  if (!sec) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'fx-sky';
  canvas.setAttribute('aria-hidden', 'true');
  sec.prepend(canvas);
  const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' });
  const fail = () => { canvas.remove(); sec.dataset.sky = 'fallback'; };
  if (!gl) return fail();
  const VERT = 'attribute vec2 aPos;void main(){gl_Position=vec4(aPos,0.0,1.0);}';
  const FRAG = `precision highp float;
uniform vec2 uRes; uniform float uTime; uniform float uLift;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y); }
float fbm(vec2 p){ float v = 0.0; float a = 0.5; for (int i = 0; i < 5; i++){ v += a * noise(p); p = p * 2.02 + 11.3; a *= 0.5; } return v; }
void main(){
  vec2 frag = gl_FragCoord.xy;
  vec2 p = frag / uRes.y;
  float t = uTime;
  vec2 q = vec2(fbm(p * 0.7 + vec2(0.0, t * 0.018)), fbm(p * 0.7 + vec2(5.2, -t * 0.015)));
  vec2 r = p + 0.55 * (q - 0.5);
  float axis = dot(r, normalize(vec2(1.0, 0.42)));
  float sweep = 0.55 + 0.55 * sin(t * 0.045);
  float box = exp(-pow((axis - sweep) * 2.8, 2.0));
  float streak = sin((r.x * 1.1 - r.y * 0.75) * 4.2 + fbm(r * 1.3 + t * 0.02) * 3.0 + t * 0.06);
  streak = pow(max(streak, 0.0), 5.0);
  float depth = fbm(r * 0.9 - t * 0.01);
  vec3 ink = vec3(0.043, 0.047, 0.055);
  vec3 graphite = vec3(0.115, 0.12, 0.13);
  vec3 silver = vec3(0.62, 0.64, 0.67);
  vec3 col = mix(ink, graphite, smoothstep(0.35, 0.8, depth) * 0.75);
  float k = (0.2 + 0.07 * uLift);
  col += silver * box * k * (0.55 + 0.45 * depth);
  col += silver * streak * k * 0.45;
  vec2 uv = frag / uRes;
  float vig = smoothstep(1.25, 0.15, length((uv - vec2(0.62, 0.48)) * vec2(1.0, 1.25)));
  col = ink + (col - ink) * (0.3 + 0.7 * vig);
  col += (hash(frag + fract(t)) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}`;
  const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; } return s; };
  const vs = compile(gl.VERTEX_SHADER, VERT), fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return fail();
  const prog = gl.createProgram();
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return fail();
  gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'aPos'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = { res: gl.getUniformLocation(prog, 'uRes'), time: gl.getUniformLocation(prog, 'uTime'), lift: gl.getUniformLocation(prog, 'uLift') };
  sec.dataset.sky = 'webgl';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let w = 1, h = 1, visible = false, raf = 0, lift = 0, liftTarget = 0;
  const t0 = performance.now();
  const draw = (now) => {
    gl.uniform2f(U.res, w, h);
    gl.uniform1f(U.time, reduce.matches ? 24.0 : (now - t0) / 1000);
    gl.uniform1f(U.lift, lift);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const size = () => {
    const r = sec.getBoundingClientRect();
    const scale = Math.min(devicePixelRatio || 1, 1.5) * 0.6;
    w = Math.max(1, Math.round(r.width * scale)); h = Math.max(1, Math.round(r.height * scale));
    canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h);
    draw(performance.now());
  };
  const measureLift = () => {
    const r = sec.getBoundingClientRect();
    const d = Math.abs((r.top + r.height / 2) - innerHeight / 2) / (innerHeight / 2 + r.height / 2);
    liftTarget = Math.max(0, Math.min(1, 1 - d * 1.6));
  };
  const frame = (now) => {
    raf = 0;
    if (!visible || document.hidden) return;
    lift += (liftTarget - lift) * 0.05;
    draw(now);
    if (!reduce.matches) raf = requestAnimationFrame(frame);
  };
  const start = () => { if (!raf) raf = requestAnimationFrame(frame); };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { measureLift(); start(); } }, { rootMargin: '120px 0px' }).observe(sec);
  addEventListener('scroll', () => { measureLift(); if (reduce.matches && visible) { lift = liftTarget; draw(performance.now()); } }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && visible) start(); });
  reduce.addEventListener('change', start);
  new ResizeObserver(size).observe(sec);
  size();
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); cancelAnimationFrame(raf); fail(); });
})();
