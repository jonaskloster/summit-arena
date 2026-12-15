// Sluppen Arena som strektegning. Ren WebGL2, ingen avhengigheter.
// Lerretet er gjennomsiktig og kan legges rett oppå en eksisterende bakgrunn.
// To versjoner: med innsiden og lyskastere (bygg-plan.js), eller bare utsiden med tette vegger (bygg-ute.js). Mål i meter: x og y som på plantegningen, h oppover.
import * as inside from './bygg-plan.js';
import * as outside from './bygg-ute.js';
import * as opening from './apning.js';
import * as city from './kart.js';
const PAPER = [.957, .933, .867], ACID = [.847, .949, .29], PINK = [1, .494, .659], GREEN = [.21, .85, .6], SKY = [.6, .72, 1];
const { info: B, build } = document.documentElement.dataset.versjon == 'utsiden' ? outside : inside; // valget gjøres i index.html
const H = B.H, [CX, CY] = B.center;
const P = (x, y, h) => [x - CX, h, y - CY];

/* ---------- geometri ---------- */
let L = [], F = [];
let tag = -1; // -1: del av bygget. -2: lyskasterhodene, som er synlige hele tiden. 0–1: høydekurver
const line = (a, b, c = PAPER, al = 1, w = 1.2, ph = tag) => L.push(...a, ...b, ...c, al, w, ph);
function quad(a, b, c, d, col, al) {
  const u = [0, 1, 2].map(i => b[i] - a[i]), v = [0, 1, 2].map(i => d[i] - a[i]);
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], k = Math.hypot(...n) || 1;
  for (const p of [a, b, c, a, c, d]) F.push(...p, n[0] / k, n[1] / k, n[2] / k, ...col, al);
}
function loop(pts, ...o) { pts.forEach((p, i) => line(p, pts[(i + 1) % pts.length], ...o)); }
const rect = (x0, x1, y0, y1, h) => [P(x0, y0, h), P(x1, y0, h), P(x1, y1, h), P(x0, y1, h)];
function box(x0, x1, y0, y1, h0, h1, { c = PAPER, a = 1, w = 1.2, f = 0, fc = c, top = true } = {}) {
  const lo = rect(x0, x1, y0, y1, h0), hi = rect(x0, x1, y0, y1, h1);
  loop(lo, c, a, w); loop(hi, c, a, w);
  lo.forEach((p, i) => line(p, hi[i], c, a, w));
  if (f) { for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(lo[i], lo[j], hi[j], hi[i], fc, f); } if (top) quad(...hi, fc, f); }
}
// vindusbånd på en vegg langs x- eller y-aksen
function ribbon(axis, at, from, to, h0, h1, n) {
  const q = (s, h) => axis == 'x' ? P(s, at, h) : P(at, s, h), d = (to - from) / n;
  loop([q(from, h0), q(to, h0), q(to, h1), q(from, h1)], PAPER, .95, 1.2);
  for (let i = 1; i < n; i++) line(q(from + d * i, h0), q(from + d * i, h1), PAPER, .55, .8);
  quad(q(from, h0), q(to, h0), q(to, h1), q(from, h1), [1, .86, .58], .2);
}
let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

function truss(y, x0, x1, h) {
  for (const [dy, dh] of [[0, 0], [.5, 0], [0, .5], [.5, .5]]) line(P(x0, y + dy, h + dh), P(x1, y + dy, h + dh), PAPER, .75, .9);
  const n = Math.round((x1 - x0) / .9), d = (x1 - x0) / n;
  for (let i = 0; i < n; i++) line(P(x0 + d * i, y, h + (i % 2) * .5), P(x0 + d * (i + 1), y, h + ((i + 1) % 2) * .5), PAPER, .5, .8);
}
const { seats, stands } = build({ P, line, quad, loop, rect, box, ribbon, truss, rnd, PAPER, ACID, PINK, GREEN, SKY });

// bakken: høydekurver. Flatt rundt bygget, og terrenget stiger utover
{
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }, sm = t => t * t * (3 - 2 * t);
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = sm(x - i), v = sm(y - j); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
  const away = (x, y) => Math.min(...B.flat.map(b => Math.hypot(Math.max(b[0] - x, 0, x - b[1]), Math.max(b[2] - y, 0, y - b[3])))); // avstand til bygget
  const hgt = (x, y) => { const f = Math.min(1, Math.max(0, (away(x, y) + 26 * noise(x * .03 + 5, y * .03 + 2) - 20) / 95)); return sm(f) * (4 + 19 * (noise(x * .017 + 3.1, y * .017 + 7.7) * .68 + noise(x * .041 + 9.2, y * .041 + 1.3) * .24 + noise(x * .09, y * .09) * .08)) + f * 2.5; };
  const st = 2.3, n = 132, o = -st * n / 2, G = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) G.push(hgt(CX + o + i * st, CY + o + j * st));
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const c = [G[j * (n + 1) + i], G[j * (n + 1) + i + 1], G[(j + 1) * (n + 1) + i + 1], G[(j + 1) * (n + 1) + i]], lo = Math.min(...c), hi = Math.max(...c), X = CX + o + i * st, Y = CY + o + j * st, R = Math.hypot(X - CX, Y - CY);
    if (R > 150) continue; const Q = [[0, 0], [st, 0], [st, st], [0, st]], fade = 1 - sm(Math.min(1, Math.max(0, (R - 70) / 80)));
    for (let m = Math.ceil((lo - .5) / 1.15); .5 + m * 1.15 < hi; m++) {
      const z = .5 + m * 1.15, pt = []; for (let e = 0; e < 4; e++) { const a = c[e], b = c[(e + 1) % 4]; if ((a < z) != (b < z)) { const k = (z - a) / (b - a), A = Q[e], B = Q[(e + 1) % 4]; pt.push(P(X + A[0] + (B[0] - A[0]) * k, Y + A[1] + (B[1] - A[1]) * k, z)); } }
      const big = m % 5 == 0; for (let e = 0; e + 1 < pt.length; e += 2) line(pt[e], pt[e + 1], PAPER, (big ? .55 : .27) * fade, big ? 1.2 : .9, Math.min(.99, R / 160));
    }
  }
}

// to lyskastere på en plattform. B.stand er høyden de står i
const RAD = 1.5, WARM = [1, .88, .62];
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
function ring(c, u, v, r, n, ...o) { const p = []; for (let i = 0; i < n; i++) { const g = i / n * 2 * Math.PI; p.push(add(add(c, u, Math.cos(g) * r), v, Math.sin(g) * r)); } if (o.length) loop(p, ...o); return p; }
const UP = [0, 1, 0], EX = [1, 0, 0], EZ = [0, 0, 1];
for (const s of B.decks) {
  const z = B.stand, deck = rect(...s, z), foot = rect(...s, 0); loop(deck, PAPER, .85, 1.2); loop(foot, PAPER, .5, .9); deck.forEach((p, i) => { line(p, foot[i], PAPER, .7, .9); quad(p, deck[(i + 1) % 4], foot[(i + 1) % 4], foot[i], SKY, .2); }); quad(...deck, SKY, .22);
  for (let j = s[2] + 1.8; j < s[3] - .5; j += 1.8) line(P(s[0], j, z), P(s[1], j, z), PAPER, .22, .8);
}
for (const [x, y] of B.lights) { // fast sokkel
  const c = P(x, y, B.stand), a = ring(c, EX, EZ, 2, 24, PAPER, .9, 1.1), b = ring(add(c, UP, .45), EX, EZ, 2, 24, PAPER, .9, 1.1);
  for (let i = 0; i < 24; i += 3) line(a[i], b[i], PAPER, .7, .9); quad(b[0], b[6], b[12], b[18], SKY, .25);
}
// hvor lyskasteren peker. De feier som skybeams: hver stråle tegner en kjegle på himmelen, med litt ulik fart.
// Kjeglene heller mot hverandre, så strålene krysser det meste av tiden.
const SWEEP = { lean: .17, along: .36, side: .36, period: [13, 16.5] }; // vinkler i radianer, tid i sekunder per runde
function aim(i, time) {
  const [x, y] = B.lights[i], [tx, ty] = B.lights[1 - i], to = Math.atan2(ty - y, tx - x);
  const g = time * 2 * Math.PI / SWEEP.period[i], a = Math.tan(SWEEP.lean + SWEEP.along * Math.cos(g)), b = Math.tan(SWEEP.side) * Math.sin(g) * (i ? -1 : 1); // a: mot den andre, b: til siden
  return { yaw: Math.atan2(Math.sin(to) * a + Math.cos(to) * b, Math.cos(to) * a - Math.sin(to) * b), tilt: Math.atan(Math.hypot(a, b)) };
}
// hvor sterkt hver lyskaster lyser. Er 1, bortsett fra i åpningen, der de blinker seg på
let glow = [1, 1], body = [1, 1], lens0 = 1; // body: hvor synlig selve lyskasteren er. I mørket er den en svak silhuett som bygget, og så lyses den opp av sitt eget lys
const tint = k => [1, .6 + .28 * Math.min(1, k), .25 + .37 * Math.min(1, k)]; // svakt lys er varmt og oransje
// hodet: gaffel, trommel og linse. Regnes ut på nytt hvert bilde, siden det beveger seg
function head(i, time) {
  tag = -2; const base = P(...B.lights[i], B.stand), { yaw, tilt } = aim(i, time);
  const u = [Math.cos(yaw), 0, Math.sin(yaw)], w = [-Math.sin(yaw), 0, Math.cos(yaw)], d = [u[0] * Math.sin(tilt), Math.cos(tilt), u[2] * Math.sin(tilt)], v = [u[0] * Math.cos(tilt), -Math.sin(tilt), u[2] * Math.cos(tilt)];
  const c = add(base, UP, 2.9), o = [PAPER, 1, 1.2], arm = RAD + .3;
  for (const s of [-1, 1]) { // gaffel
    const f = add(base, w, s * arm);
    for (const k of [-.3, .3]) line(add(add(f, UP, .6), u, k), add(add(f, UP, 3.1), u, k), ...o);
    line(add(add(f, UP, 3.1), u, -.3), add(add(f, UP, 3.1), u, .3), ...o); ring(add(c, w, s * arm), u, UP, .34, 10, ...o);
  }
  for (const k of [-.3, .3]) line(add(add(add(base, UP, .6), u, k), w, -arm), add(add(add(base, UP, .6), u, k), w, arm), ...o);
  const n = 20, at = (z, r, ...q) => ring(add(c, d, z), v, w, r, n, ...q);
  const back = at(-2, RAD * .55, ...o), a = at(-1.45, RAD * .92, ...o), b = at(1.5, RAD, ...o), lip = at(1.75, RAD * 1.08, PAPER, 1, 1.7);
  for (const z of [-1.05, -.65, -.25]) at(z, RAD * .95, PAPER, .5, .8); // kjøleribber
  for (let j = 0; j < n; j++) { const m = (j + 1) % n; quad(a[j], a[m], b[m], b[j], [.13, .16, .46], .8); if (j % 2 == 0) { line(a[j], b[j], PAPER, .45, .8); line(back[j], a[j], PAPER, .55, .8); } quad(back[j], back[m], a[m], a[j], [.13, .16, .46], .8); }
  const lens = add(c, d, 1.76); for (let j = 0; j < n; j++) quad(lens, lip[j], lip[(j + 1) % n], lens, tint(glow[i]), (.1 * lens0 + glow[i]) / Math.max(.05, body[i]));
  tag = -1; return { lens, d };
}

// åpningen: idet hver lyskaster (eller skiltet) går på (apning.js), sender den ut en lysbølge som avdekker bygget og så landskapet.
// wave er hvor langt de to bølgene har kommet, i meter, T sekunder etter at siden våknet. SHOW er når scenelyset og storskjermen tennes
const points = (B.source ?? B.lights.map(l => [...l, B.stand + 2.9])).map(p => P(...p)), SRC = [points[0], points[1] ?? points[0]], wave = T => opening.ON.map(on => T < on ? -9 : 76 * (T - on) ** 1.35), SHOW = opening.ON[0] + 1.1;

/* ---------- WebGL ---------- */
const cv = document.getElementById('arena'), gl = cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, stencil: true });
// scroll: 0 er ved bygget, 1 er helt ute ved bykartet. Teksten på siden følger med gjennom CSS-variabelen --out
const track = document.querySelector('.track'), hero = document.querySelector('.hero');
const wanted = () => { const room = track.offsetHeight - hero.offsetHeight; return room > 0 ? Math.min(1, Math.max(0, scrollY / room)) : 0; };
const tell = out => { hero.style.setProperty('--out', out.toFixed(4)); hero.classList.toggle('map', out > .5); };
history.scrollRestoration = 'manual'; if (!location.hash) scrollTo(0, 0);
if (gl) start(); else { document.getElementById('pause').hidden = true; opening.reveal(); addEventListener('scroll', () => tell(wanted()), { passive: true }); }

function start() {
  const HEAD = '#version 300 es\nprecision highp float;';
  const prog = (v, f) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, HEAD + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    return { p, u };
  };
  const buf = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); return b; };
  const vao = (groups) => { const a = gl.createVertexArray(); gl.bindVertexArray(a); for (const [b, stride, div, attrs] of groups) { gl.bindBuffer(gl.ARRAY_BUFFER, b); let o = 0; for (const [loc, n] of attrs) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, stride * 4, o * 4); gl.vertexAttribDivisor(loc, div); o += n; } } return a; };

  const lines = prog(`
    layout(location=0) in vec2 q; layout(location=1) in vec3 a; layout(location=2) in vec3 b; layout(location=3) in vec4 c; layout(location=4) in vec2 w;
    uniform mat4 M; uniform vec2 res; uniform float dpr,T,time,R,halo,body,bias,S,ground; out vec4 vc; out vec3 vp; out vec2 vs; out float vd,vh;
    void main(){ bool part=w.y>-1.5&&w.y<0.;
      vec4 A=M*vec4(a,1),B=M*vec4(b,1); vec2 d=(B.xy/B.w-A.xy/A.w)*res; float l=length(d); d=l>1e-4?d/l:vec2(1,0);
      vec4 p=q.x<.5?A:B; float px=w.x*dpr; vh=max(px,1.)*.5; vd=q.y*(vh+1.+(w.y>-1.5?halo*3.*dpr:0.)); p.xy+=vec2(-d.y,d.x)*vd*2./res*p.w;
      float dyp=p.w/S, far=smoothstep(R-50.,R+52.,dyp), al=c.a*min(px,1.)*mix(1.,.36,far)*(w.y<-1.5?body:1.);
      if(w.y>=0.){ float k=(fract(w.y-time*.045)-.5)*8.; al*=(1.+1.5*exp(-k*k))*smoothstep(R-130.,R-62.,dyp)*ground; }
      // vp: stedet i rommet. vs: styrken på silhuetten før bølgen kommer (under 0: alltid synlig), og litt ulik ankomst fra strek til strek
      vp=q.x<.5?a:b; vs=vec2(w.y<-1.5?-1.:part?.12*smoothstep(.1,.9,T):0.,part?fract(sin(dot(a.xz+b.xz,vec2(12.98,78.23)))*43758.5)*4.-2.:0.);
      vc=vec4(c.rgb,al); gl_Position=p; gl_Position.z-=bias*p.w; }`,
    `in vec4 vc; in vec3 vp; in vec2 vs; in float vd,vh; uniform vec3 srcA,srcB; uniform vec2 front; uniform float halo,dpr; out vec4 o;
    void main(){ float k=clamp(vh+.5-abs(vd),0.,1.), a=vc.a*k; vec3 varm=vec3(0);
      if(vs.x>=0.){ float f=max(front.x-distance(vp,srcA),front.y-distance(vp,srcB))+vs.y, on=smoothstep(0.,2.,f), glo=on*exp(-max(f,0.)*.085);
        varm=vec3(1.,.84,.56)*glo*vc.a*(k*1.1+halo*.6*exp(-vd*vd/(2.6*dpr*dpr))); a*=mix(vs.x,1.,on); }
      o=vec4(vc.rgb*a+varm,a); }`);
  const faces = prog(`
    layout(location=0) in vec3 a; layout(location=1) in vec3 n; layout(location=2) in vec4 c;
    uniform mat4 M; uniform vec3 eye; uniform float own,body,solid; out vec4 vc; out vec3 vp;
    void main(){ vec3 v=normalize(eye-a); float f=1.-abs(dot(n,v)); vp=a; vc=vec4(c.rgb,c.a*(.55+1.3*f*f)*(own<.5?1.:body)); gl_Position=M*vec4(a,1);
      if(solid>.5) vc=vec4(c.rgb*(c.r>.9?1.:.74+.4*max(0.,dot(faceforward(n,-v,n),vec3(.55,.74,-.39)))),c.a); }`,
    `in vec4 vc; in vec3 vp; uniform vec3 srcA,srcB; uniform vec2 front; uniform float own,solid; out vec4 o; void main(){ float a=vc.a;
      if(solid>.5){ float f=max(front.x-distance(vp,srcA),front.y-distance(vp,srcB)); a*=smoothstep(0.,4.,f); o=vec4((vc.rgb+vec3(1.,.84,.56)*.3*exp(-max(f,0.)*.09))*a,a); return; }
      if(own<.5){ float f=max(front.x-distance(vp,srcA),front.y-distance(vp,srcB)); a*=smoothstep(0.,4.,f)*(1.+1.8*exp(-max(f,0.)*.09)); } o=vec4(vc.rgb*a,a); }`);
  const beams = prog(`
    layout(location=0) in vec2 q; uniform mat4 M; uniform vec3 eye,p,d; uniform vec3 s; out vec2 v;
    void main(){ vec3 c=p+d*s.z*q.x; vec3 side=normalize(cross(d,eye-c)); v=q; gl_Position=M*vec4(c+side*q.y*mix(s.x,s.y,q.x),1); }`,
    `in vec2 v; uniform vec4 c; uniform float pw; out vec4 o; void main(){ float e=1.-v.y*v.y; float a=c.a*e*sqrt(e)*pow(1.-v.x,pw)*(1.+.25*exp(-v.y*v.y*9.)); o=vec4(c.rgb*a,a*.4); }`);
  const tex = prog(`
    layout(location=0) in vec2 q; uniform mat4 M; uniform vec3 o0,ux,uy; out vec2 v; void main(){ v=q; gl_Position=M*vec4(o0+ux*q.x+uy*q.y,1); }`,
    `in vec2 v; uniform sampler2D t; uniform float a,flat_; uniform vec4 uv; out vec4 o; void main(){ vec4 c=texture(t,uv.xy+vec2(v.x,1.-v.y)*uv.zw); c=mix(c,vec4(.1,.13,.42,1)*.7,flat_); o=c*a; }`);

  const qb = buf([0, -1, 1, -1, 0, 1, 1, 1]), ub = buf([0, 0, 1, 0, 0, 1, 1, 1]), bs = []; for (let i = 0; i <= 28; i++) bs.push(i / 28, -1, i / 28, 1);
  const vL = vao([[qb, 2, 0, [[0, 2]]], [buf(L), 12, 1, [[1, 3], [2, 3], [3, 4], [4, 2]]]]), vF = vao([[buf(F), 10, 0, [[0, 3], [1, 3], [2, 4]]]]);
  const vB = vao([[buf(bs), 2, 0, [[0, 2]]]]), vT = vao([[ub, 2, 0, [[0, 2]]]]);

  // hvert hode har sine egne små buffere, som fylles på nytt hvert bilde
  const nL = L.length / 12, nF = F.length / 10;
  const HD = B.lights.map(() => { const l = gl.createBuffer(), f = gl.createBuffer(); return { l, f, vl: vao([[qb, 2, 0, [[0, 2]]], [l, 12, 1, [[1, 3], [2, 3], [3, 4], [4, 2]]]]), vf: vao([[f, 10, 0, [[0, 3], [1, 3], [2, 4]]]]) }; });
  function heads(time) {
    const keep = [L, F];
    const out = HD.map((o, i) => { L = []; F = []; const g = head(i, time); for (const [b, d] of [[o.l, L], [o.f, F]]) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.DYNAMIC_DRAW); } return { ...g, ...o, i, nl: L.length / 12, nf: F.length / 10 }; });
    [L, F] = keep; return out;
  }

  // storskjerm og skilt tegnes på et 2D-lerret
  const tx = gl.createTexture(), C2 = document.createElement('canvas'); C2.width = 1024; C2.height = 640;
  function paint() {
    const x = C2.getContext('2d'); x.clearRect(0, 0, 1024, 640);
    const g = x.createLinearGradient(0, 0, 0, 480); g.addColorStop(0, '#2b37a0'); g.addColorStop(.62, '#6f86e6'); g.addColorStop(1, '#ffd9b0'); x.fillStyle = g; x.fillRect(0, 0, 1024, 480);
    x.strokeStyle = '#f4eedd88'; x.lineWidth = 3; for (let r = 340; r < 760; r += 70) { x.beginPath(); x.arc(512, 620, r, Math.PI, 0); x.stroke(); }
    x.fillStyle = '#f4eedd'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '400 146px Jost,Futura,sans-serif'; x.fillText('SUMMIT 2027', 512, 236, 930);
    x.font = '500 104px Jost,Futura,sans-serif'; x.letterSpacing = '8px'; x.fillText('SLUPPEN ARENA', 516, 566, 1000); x.letterSpacing = '0px';
    gl.bindTexture(gl.TEXTURE_2D, tx); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, C2); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  paint(); document.fonts?.load('400 40px Jost').then(() => { paint(); dirty = true; });

  /* ---------- kamera og utsnitt ---------- */
  const bus = document.querySelector('.find .bus'), credit = document.querySelector('.find small'), DIST = 185, EL = .37; let textEnd = 0, W = 1, Hh = 1, dpr = 1, sx = 0, sy = 0, ppm = 10, dirty = true;
  function size() {
    const r = cv.getBoundingClientRect(); W = r.width || 1; Hh = r.height || 1; dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr);
    textEnd = Math.max(bus.offsetTop + bus.offsetHeight, credit.offsetTop + credit.offsetHeight); const wide = W > 700; ppm = (wide ? Math.min(W * .0061, Hh * .0116) : Math.min(W / 104, Hh * .0085)) * B.zoom;
    sx = wide ? .39 : 0; sy = wide ? -.41 : -.56; lookFrom(out);
  }
  // kameraet trekker seg ut langs en kurve: fra bygget (out = 0) til hele byen (1), høyere og med nord opp
  let out = 0, S = 1, el = EL, cx = 0, cy = 0, turn = 0;
  const soft = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
  function lookFrom(o) {
    out = o; const wide = W > 700, e = soft(o), scale = wide ? Math.min(W * .000125, Hh * .00021) : Math.min(W * .00036, (Hh * .85 - textEnd - 42) / 2147); // scale: piksler per meter når hele byen vises. På mobil: det som får plass under teksten
    S = (ppm / scale) ** e; el = mix(EL, .98, soft(o * 1.15)); cx = mix(sx, wide ? .46 : -.04, e); cy = mix(sy, wide ? -.68 : -.7, e); turn = soft(o * 1.3); dirty = true; tell(o);
  }
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) o[c * 4 + r] += a[i * 4 + r] * b[c * 4 + i]; return o; };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function camera(spun) {
    const az = spun + Math.atan2(Math.sin(city.NORTH - spun), Math.cos(city.NORTH - spun)) * turn, D = DIST * S;
    const ce = Math.cos(el), se = Math.sin(el), z = [Math.sin(az) * ce, se, Math.cos(az) * ce], x = [Math.cos(az), 0, -Math.sin(az)], y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]], eye = z.map(v => v * D);
    const V = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1];
    const f = ppm * DIST, n = 20 * S, fa = 600 * S, Pm = [2 * f / W, 0, 0, 0, 0, 2 * f / Hh, 0, 0, -cx, -cy, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0];
    return { M: mul(Pm, V), eye, away: [-Math.sin(az), 0, -Math.cos(az)], right: x };
  }
  const plan = city.create({ gl, prog, buf, vao, quad: qb, big: innerWidth > 700 ? 3.3 : 4.1 });
  // navnene på kartet er vanlig tekst som flyttes med kameraet
  const small = innerWidth <= 700, icon = small ? 62 : 78, gap = small ? 5 : 9; // icon: minste bredde på bygget i piksler
  const pins = [{ name: 'Sluppen Arena', at: [0, 0, 0], label: [1, 42, -14], kind: 'here' }, { name: 'Bus stop Sluppen', at: plan.stop, label: [-1, 0, 0], kind: 'stop' }, ...city.spots]
    .map(p => { const e = document.createElement('div'); e.className = `pin ${p.kind ?? ''}`; e.textContent = p.name; hero.append(e); return { ...p, e }; });
  function label(m) {
    if (out < .3) { if (pins.shown) { pins.shown = false; pins.forEach(p => p.e.style.opacity = 0); } return; } pins.shown = true;
    for (const { e, at, label: [side, half, up, phone], kind } of pins) {
      const [x, y, w] = [0, 1, 3].map(i => m[i] * at[0] + m[i + 8] * at[2] + m[i + 12]), px = (x / w + 1) / 2 * W, py = (1 - y / w) / 2 * Hh;
      const u = kind == 'here' ? Math.max(icon, 70 * ppm / S) / 70 : plan.big * ppm * DIST / w, to = small && phone || side; // u: piksler per enhet i symbolet, så navnet står inntil det uansett zoom
      e.style.transform = `translate(${(px + to * (half * u + (kind == 'stop' ? 12 : gap))).toFixed(1)}px,${(py - up * u).toFixed(1)}px) translate(${to < 0 ? -100 : 0}%,-50%)`; if (kind == 'here') { const r = small ? 35 : 44; e.style.setProperty('--x', `${(-half * u - gap - r).toFixed(1)}px`); e.style.setProperty('--y', `calc(50% + ${(up * u - r).toFixed(1)}px)`); } // ringen rundt bygget
      e.style.opacity = w > 0 ? soft((out - .3 - Math.hypot(at[0], at[2]) / 16000) / .2).toFixed(3) : 0;
    }
  }
  const corners = [...B.outline, ...B.decks.flatMap(([a, b, c, d]) => [[a, c], [a, d], [b, c], [b, d]])].map(([x, y]) => P(x, y, 0)); // ytterpunktene, for å teste at alt er i bildet

  function draw(az, T, time) {
    const cam = camera(az); glow = intro ? [intro.level(0), intro.level(1)] : [1, 1]; const dark = .12 * Math.min(1, Math.max(0, (T - .1) / .8)); lens0 = intro ? dark / .12 : 1; body = glow.map(g => intro ? Math.max(dark, Math.min(1, g)) : 1); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); if (B.solid) { gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 1); } gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const away = soft((DIST * S - 900) / 3000), big = Math.max(1, icon * S / (70 * ppm)), grow = S ** .74 / big; // away: 1 når vi er ute ved kartet. big: bygget blir aldri mindre enn et ikon. grow: strålene vokser, så de blir kartnål
    plan.draw({ M: cam.M, eye: cam.eye, W: cv.width, H: cv.height, dpr, time, fade: W > 700 ? [0, 1, 0] : [(Hh - textEnd - 34) * dpr, (Hh - textEnd + 6) * dpr, soft((out - .55) / .3)], near: 20 * S, front: 150 + 9600 * soft((out - .3) / .68), vis: soft((out - .2) / .3) }); if (B.solid) { gl.enable(gl.DEPTH_TEST); gl.enable(gl.POLYGON_OFFSET_FILL); }
    const city3 = cam.M; cam.M = cam.M.map((v, i) => i < 12 ? v * big : v); cam.eye = cam.eye.map(v => v / big);
    const use = p => { gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.M, false, cam.M); if (p.u.eye) gl.uniform3fv(p.u.eye, cam.eye); if (p.u.T) gl.uniform1f(p.u.T, T); };
    const beam = (p, d, s, c, pw) => { const k = Math.hypot(...d); gl.uniform3fv(beams.u.p, p); gl.uniform3fv(beams.u.d, d.map(v => v / k)); gl.uniform3fv(beams.u.s, s); gl.uniform4fv(beams.u.c, c); gl.uniform1f(beams.u.pw, pw); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 58); };
    const smooth = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
    const on = Math.min(1, Math.max(0, (T - 1) / .7)), hd = heads(time), front = wave(T), since = T - SHOW;
    const burst = opening.ON.map(on => T > on ? Math.exp((on - T) * 2.5) : 0), reached = p => smooth(Math.max(...SRC.map((s, k) => front[k] - Math.hypot(...p.map((v, i) => v - s[i])))) / 8); // burst: lyskasterne er sterkest idet bølgen går
    const setLines = () => { use(lines); gl.uniform1f(lines.u.bias, B.solid ? 5e-5 : 0); gl.uniform2f(lines.u.res, cv.width, cv.height); gl.uniform1f(lines.u.dpr, dpr); gl.uniform1f(lines.u.time, time); gl.uniform1f(lines.u.R, DIST); gl.uniform1f(lines.u.S, S); gl.uniform1f(lines.u.ground, 1 - soft((DIST * S - 320) / 900)); gl.uniform2fv(lines.u.front, front); gl.uniform3fv(lines.u.srcA, SRC[0]); gl.uniform3fv(lines.u.srcB, SRC[1]); gl.uniform1f(lines.u.halo, T < SHOW + 2 ? Math.min(1, ppm / 8) : 0); };
    const far = o => Math.hypot(...o.lens.map((v, j) => v - cam.eye[j]));
    const lamp = o => {
      use(faces); gl.uniform1f(faces.u.own, 1); gl.uniform1f(faces.u.body, body[o.i]); gl.bindVertexArray(o.vf); gl.drawArrays(gl.TRIANGLES, 0, o.nf);
      setLines(); gl.uniform1f(lines.u.body, body[o.i]); gl.bindVertexArray(o.vl); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, o.nl);
      use(beams); gl.bindVertexArray(vB); beam(o.lens, o.d, [RAD * .98 * grow, 11 * grow, 175 * grow * (intro ? .25 + .75 * Math.min(1, glow[o.i]) : .15 + .85 * on)], [...tint(glow[o.i]).map((v, j) => v - [0, .01, .04][j]), .46 * (intro ? glow[o.i] : on) * (1 + .5 * burst[o.i]) * (1 + .9 * away)], 1.35 - .4 * away);
    };
    use(faces); gl.uniform1f(faces.u.own, 0); gl.uniform2fv(faces.u.front, front); gl.uniform3fv(faces.u.srcA, SRC[0]); gl.uniform3fv(faces.u.srcB, SRC[1]); gl.uniform1f(faces.u.solid, B.solid ? 1 : 0); gl.bindVertexArray(vF); gl.drawArrays(gl.TRIANGLES, 0, nF); if (B.solid) gl.depthMask(false);
    use(tex); gl.bindVertexArray(vT); gl.bindTexture(gl.TEXTURE_2D, tx);
    const panel = (o, u, v, n, uv, flat, on) => { const vis = dot(n, [cam.eye[0] - o[0], cam.eye[1] - o[1], cam.eye[2] - o[2]]) > 0; if (!vis && !flat) return; gl.uniform3fv(tex.u.o0, o); gl.uniform3fv(tex.u.ux, u); gl.uniform3fv(tex.u.uy, v); gl.uniform4fv(tex.u.uv, uv); gl.uniform1f(tex.u.flat_, vis ? 0 : 1); gl.uniform1f(tex.u.a, (vis ? .95 : .6) * Math.min(1, on)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    if (B.screen) panel(P(...B.screen.at), B.screen.u, [0, B.screen.h, 0], B.screen.n, [0, 0, 1, .75], true, smooth(since / .25));
    panel(P(...B.sign.at), B.sign.u, [0, B.sign.h, 0], B.sign.n, [0, .76, 1, .23], false, B.solid ? body[0] : reached(P(...B.sign.at)));
    setLines(); gl.bindVertexArray(vL); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nL);
    use(beams); gl.bindVertexArray(vB);
    if (B.spots) [PINK, PAPER, SKY, SKY, PAPER, ACID].forEach((c, i) => beam(P(B.spots.xs[i], B.spots.y, B.spots.h), [Math.sin(time * .5 + i * 1.3) * .35 + (B.spots.mid - B.spots.xs[i]) * .03, -1, (i % 2 ? -.5 : .75) * -1], [.12, 1.7, 6.4], [...c, .5 * smooth((since - [.3, .18, 0, .06, .24, .12][i]) / .2)], .9));
    hd.sort((a, b) => far(b) - far(a)).forEach(lamp); // den bakerste først
    label(city3);
  }

  /* ---------- bevegelse ---------- */
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, btn = document.getElementById('pause'), SPEED = 2 * Math.PI / 60;
  let az = B.start, vel = 0, spin = !still, held = false, lastX = 0, T = still ? 99 : 0, time = 0, last = 0, seen = true, raf = 0, ease = spin ? 1 : 0;
  const ui = () => { btn.setAttribute('aria-label', spin ? 'Pause rotation' : 'Start rotation'); btn.innerHTML = `<svg viewBox="0 0 24 24"><path d="M20.5 12a8.5 8.5 0 1 1-2.6-6.1" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M19.6 2.6v4.9h-4.9z"/><path d="${spin ? 'M9 8.8h2v6.4H9zM13 8.8h2v6.4h-2z' : 'M10 8.6l5.4 3.4-5.4 3.4z'}"/></svg>`; };
  let intro = null;
  let hold = opening.wanted(); if (hold) opening.ready().then(() => { hold = false; if (opening.wanted()) intro = opening.create(); wake(); });
  const wake = () => { if (!raf && !hold && seen && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
  function frame(now) {
    raf = 0; const dt = last ? Math.min((now - last) / 1000, .05) : 0; last = now;
    T = Math.min(99, T + dt); if (intro) { intro.step(dt); if (intro.done) intro = null; } if (!still || spin) time += dt;
    ease += ((spin && !held ? 1 : 0) - ease) * Math.min(1, dt * 2.2);
    const goal = wanted(); if (out != goal) lookFrom(still || Math.abs(goal - out) < .0005 ? goal : out + (goal - out) * (1 - Math.exp(-dt * 5)));
    if (!held) { az += (vel + SPEED * ease * (1 - turn)) * dt; vel *= Math.exp(-dt * 2.6); }
    const moving = spin || held || Math.abs(vel) > .004 || ease > .004 || T < SHOW + 2 || out != goal;
    if (moving || dirty) { dirty = false; draw(az, T, time); }
    if (moving) raf = requestAnimationFrame(frame);
  }
  btn.onclick = () => { spin = !spin; ui(); wake(); };
  cv.onpointerdown = e => { if (out > .3) return; held = true; lastX = e.clientX; vel = 0; cv.setPointerCapture(e.pointerId); wake(); };
  let lt = 0; cv.onpointermove = e => { if (!held) return; const d = -(e.clientX - lastX) * .0055, n = performance.now(), dt = Math.max(8, n - lt) / 1000; lt = n; lastX = e.clientX; az += d; vel = vel * .6 + Math.max(-3, Math.min(3, d / dt)) * .4; dirty = true; wake(); };
  cv.onpointerup = cv.onpointercancel = () => { if (performance.now() - lt > 90) vel = 0; held = false; wake(); };
  new ResizeObserver(() => { size(); wake(); }).observe(cv);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); if (!seen && raf) { cancelAnimationFrame(raf); raf = 0; } }).observe(cv);
  document.addEventListener('visibilitychange', wake); addEventListener('scroll', wake, { passive: true });
  size(); ui(); if (hold) draw(az, 0, 0); wake(); // tegner ett usynlig bilde først, så grafikken er klar når åpningen starter
  // brukes bare til testing
  window.__arena = { zoom(o, t = 3) { opening.reveal(); intro = null; hold = true; if (raf) { cancelAnimationFrame(raf); raf = 0; } size(); lookFrom(o); draw(az, 99, t); }, get out() { return out; }, introAt(t) { opening.reveal(); hold = true; if (raf) { cancelAnimationFrame(raf); raf = 0; } document.documentElement.classList.add('intro'); size(); intro = opening.create(); for (let k = 0; k < t - 1e-6; k += 1 / 60) intro.step(1 / 60); draw(az, t, t); }, get T() { return T; }, aim: i => aim(i, time), seats, segs: L.length / 12, stands, get az() { return az; }, get spin() { return spin; }, edges() { const o = []; for (let i = 0; i < 72; i++) { const m = camera(i / 72 * 2 * Math.PI).M; for (const c of corners) for (const h of [0, H]) { const w = m[3] * c[0] + m[7] * h + m[11] * c[2] + m[15]; o.push((m[0] * c[0] + m[4] * h + m[8] * c[2] + m[12]) / w); } } return [Math.min(...o), Math.max(...o)].map(v => +((v + 1) * 50).toFixed(1)); }, view(a, t = time) { hold = false; intro = null; opening.reveal(); spin = false; time = t; ease = vel = 0; az = a; T = 99; ui(); size(); draw(az, T, time); }, bench(n) { const t = performance.now(); for (let i = 0; i < n; i++) draw(az + i * .01, 99, time); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); return (performance.now() - t) / n; } };
}
