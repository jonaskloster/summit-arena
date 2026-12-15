// Strekkartet over Trondheim som kommer fram når kameraet trekker seg ut. Dataene ligger i kartdata.js.
// Tegnes i samme koordinater som bygget (meter, origo midt i bygget), så bygget står riktig vei på riktig sted.
import { NORTH, water, coast, roads, places, bus, walk, points } from './kartdata.js';
export { NORTH };

const PAPER = [.957, .933, .867], AMBER = [1, .84, .55], PINK = [1, .494, .659], ACID = [.847, .949, .29], WINDOW = [1, .85, .56], CITY = [-450, -1900]; // CITY: midten av utsnittet
const cos = Math.cos(NORTH), sin = Math.sin(NORTH);

// Stedene som små modeller, omtrent 100 enheter brede, og forstørret så de synes. e er østover, n nordover, h oppover.
// Kameraet ser mot nord, så sørsiden er forsiden. label: side for navnet (-1 venstre, 1 høyre), avstand ut og høyde opp i de samme enhetene, og siden på mobil
const MODELS = {
  'Studentersamfundet': { label: [-1, 38, 34], make({ box, drum, cone, win }) { // det runde, røde huset
    const red = [.66, .2, .27], roof = [.42, .16, .3];
    box(-15, 15, -50, -24, 0, 17, red, roof); win(-9, 9, -50.5, 0, 11, 3);
    drum(0, 0, 36, 36, 0, 30, red); drum(0, 0, 38, 38, 30, 33, roof); cone(0, 0, 38, 14, 33, 44, roof); drum(0, 0, 14, 14, 44, 52, red); cone(0, 0, 15, 0, 52, 60, roof);
    for (const a of [-1.15, -.75, .75, 1.15, -.35, .35]) win(-3.6, 3.6, 0, 12, 23, 1, [Math.sin(a) * 36.6, -Math.cos(a) * 36.6, a]);
  } },
  'NTNU Gløshaugen': { label: [1, 66, 30], make({ box, hip, win }) { // Hovedbygningen med tårnet
    const stone = [.4, .43, .66], roof = [.2, .42, .5];
    box(-54, 54, -9, 11, 0, 26, stone); hip(-54, 54, -10, 12, 26, 39, 9, roof); for (const e of [-56, 56]) { box(e - 9, e + 9, -15, 13, 0, 29, stone); hip(e - 9.5, e + 9.5, -15.5, 13.5, 29, 43, 9, roof); }
    box(-12, 12, -15, 10, 0, 58, stone); hip(-13, 13, -16, 11, 58, 82, 12.5, roof);
    win(-44, -15, -9.6, 7, 12, 5); win(15, 44, -9.6, 7, 12, 5); win(-44, -15, -9.6, 16, 21, 5); win(15, 44, -9.6, 16, 21, 5); win(-5, 5, -15.6, 0, 13, 1); win(-7, 7, -15.6, 38, 49, 3);
  } },
  'Trondheim Spektrum': { label: [-1, 60, 22, 1], make({ box, vault, win }) { // de store hallene med buede tak
    const wall = [.2, .3, .7], roof = [.3, .46, .9];
    box(-60, 60, -32, 32, 0, 17, wall); for (let i = 0; i < 4; i++) vault(-60 + i * 30, -30 + i * 30, -32, 32, 17, 12, roof); win(-54, 54, -32.6, 2, 11, 9);
  } },
  'Teknostallen': { label: [-1, 52, 26], make({ box, win, line, face }) { // gammel trikkehall i rødt, med et moderne kontorbygg oppå
    const red = [.74, .2, .21], roof = [.52, .15, .19], metal = [.52, .5, .56], top = [.27, .28, .37], lit = [.94, .86, .68], bronze = [.38, .3, .3];
    box(-50, 50, -14, 14, 0, 13, red, roof); win(-46, -21, -14.4, 3, 9, 3); win(21, 46, -14.4, 3, 9, 3);                         // trikkehallen
    for (const e of [-50, -41.7, -33.3, -25, 25, 33.3, 41.7, 50]) line([e, -14.5, 0], [e, -14.5, 13], .5, .9);                     // pilastre
    box(-44, 44, -5, 13, 13, 36, metal, top); face(lit, [-44, -5.2, 13.5], [44, -5.2, 13.5], [44, -5.2, 35.5], [-44, -5.2, 35.5]); // kontorbygget, trukket litt inn, med lys bak gitteret
    for (let a = -70; a <= 70; a += 7) for (const s of [1, -1]) { // gitteret, forenklet til ruter: skrå linjer klippet til fasaden
      const e = t => a + 22 * s * t, lo = Math.max(0, (s > 0 ? -44 - a : a - 44) / 22), hi = Math.min(1, (s > 0 ? 44 - a : a + 44) / 22);
      if (hi > lo) line([e(lo), -5.6, 13.5 + 22 * lo], [e(hi), -5.6, 13.5 + 22 * hi], .6, .75, bronze);
    }
    for (let n = -4; n <= 12; n += 2.25) line([44.3, n, 13.5], [44.3, n, 35.5], .55, .8);                                           // lameller på siden
    box(-18, 18, -24, -10, 0, 27, red, roof); box(-19.5, 19.5, -25, -9, 27, 29.5, roof);                                            // portalbygget
    win(-12.5, -2.5, -24.4, 0, 11, 1); win(2.5, 12.5, -24.4, 0, 11, 1);                                                             // dørene
    for (const h of [13, 15]) line([-18, -24.4, h], [18, -24.4, h], .6, .9);                                                        // navnebåndet
    for (const e of [-15.5, 15.5]) box(e - 1, e + 1, -25.2, -24.2, 15.5, 20, [1, .86, .55]);                                        // lyktene
    face([.9, .88, .92], [-2.8, -24.6, 17], [2.8, -24.6, 17], [2.8, -24.6, 21], [0, -24.6, 23], [-2.8, -24.6, 21]);                 // byvåpenet
  } },
  'Teknologihallen': { label: [1, 58, 26], make({ box, saw, win, drum, cone, fin }) { // verkstedhall med sagtak, og en liten rakett for romfartsgjengen
    const wall = [.15, .36, .42], roof = [.2, .52, .48], white = [.86, .85, .9], red = [.86, .28, .34];
    box(-50, 26, -20, 20, 0, 17, wall); for (let i = 0; i < 4; i++) saw(-50 + i * 19, -31 + i * 19, -20, 20, 17, 31, roof); win(-44, -6, -20.6, 0, 11, 4); win(4, 20, -20.6, 3, 10, 2);
    drum(45, -4, 6, 6, 7, 42, white); cone(45, -4, 6, 0, 42, 60, red); for (const a of [0, 1.571, 3.142, 4.712]) fin(45, -4, 6, 13, 2, 20, a, red);
  } },
};
export const spots = Object.entries(MODELS).map(([name, { label }]) => ({ name, at: [places[name][0], 0, places[name][1]], label }));

export function create({ gl, prog, buf, vao, quad, big }) {
  const L = [], icons = [], F = [];
  const add = (to, a, b, c, al, w, run = -1) => to.push(...a, ...b, ...c, al, w, run);
  const flat = (list, c, al, w) => { for (const d of list) { const p = points(d); for (let i = 0; i + 1 < p.length; i++) add(L, [p[i][0], 0, p[i][1]], [p[i + 1][0], 0, p[i + 1][1]], c, al, w); } };
  flat(roads[2], PAPER, .17, .9); flat(roads[3], PINK, .5, 1); flat(roads[1], PAPER, .4, 1.1); flat(roads[0], AMBER, .62, 1.5); flat(coast, PAPER, .8, 1.2);
  // bussruten, med et lys som kjører fra Samfundet til Sluppen, og prikket linje der man går
  const route = points(bus), foot = points(walk); let length = 0;
  for (let i = 0; i + 1 < route.length; i++) { const [a, b] = [route[i], route[i + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]); add(L, [a[0], 0, a[1]], [b[0], 0, b[1]], ACID, .95, 3, length); length += d; }
  let left = 0; for (let i = 0; i + 1 < foot.length; i++) { const [a, b] = [foot[i], foot[i + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), at = s => [a[0] + (b[0] - a[0]) * s / d, 0, a[1] + (b[1] - a[1]) * s / d]; for (; left < d; left += 50) add(L, at(left), at(Math.min(d, left + 24)), ACID, 1, 3); left -= d; }
  const stop = route.at(-1);

  // ---- små bygninger: flater i F, streker i icons ----
  for (const { name, at } of spots) {
    const P = ([e, n, h]) => [at[0] + (e * cos - n * sin) * big, h * big, at[2] - (e * sin + n * cos) * big];
    const line = (a, b, al = .95, w = 1.15, c = PAPER) => add(icons, P(a), P(b), c, al, w);
    const face = (c, ...q) => { const p = q.map(P), u = [0, 1, 2].map(i => p[1][i] - p[0][i]), v = [0, 1, 2].map(i => p.at(-1)[i] - p[0][i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], k = Math.hypot(...n) || 1; for (let i = 1; i + 1 < p.length; i++) for (const r of [p[0], p[i], p[i + 1]]) F.push(...r, n[0] / k, n[1] / k, n[2] / k, ...c); };
    const ring = (e0, e1, n0, n1, h) => [[e0, n0, h], [e1, n0, h], [e1, n1, h], [e0, n1, h]], edges = r => r.forEach((p, i) => line(p, r[(i + 1) % r.length]));
    const box = (e0, e1, n0, n1, h0, h1, c, top) => { const a = ring(e0, e1, n0, n1, h0), b = ring(e0, e1, n0, n1, h1); edges(a); edges(b); a.forEach((p, i) => { const j = (i + 1) % 4; line(p, b[i]); face(c, p, a[j], b[j], b[i]); }); face(top ?? c, ...b); };
    const round = (e, n, r, h, k = 22) => Array.from({ length: k }, (_, i) => [e + r * Math.cos(i / k * 2 * Math.PI), n + r * Math.sin(i / k * 2 * Math.PI), h]);
    const drum = (e, n, r0, r1, h0, h1, c) => { const a = round(e, n, r0, h0), b = round(e, n, r1, h1); edges(a); edges(b); a.forEach((p, i) => face(c, p, a[(i + 1) % a.length], b[(i + 1) % b.length], b[i])); face(c, ...b); };
    const cone = (e, n, r0, r1, h0, h1, c) => { const a = round(e, n, r0, h0), b = round(e, n, Math.max(r1, .01), h1); if (r1) edges(b); a.forEach((p, i) => { if (i % 2 == 0) line(p, b[i], .4, .9); face(c, p, a[(i + 1) % a.length], b[(i + 1) % b.length], b[i]); }); };
    const hip = (e0, e1, n0, n1, h0, h1, inset, c) => { const a = ring(e0, e1, n0, n1, h0), m = (n0 + n1) / 2, x = [e0 + inset, m, h1], y = [e1 - inset, m, h1]; edges(a); line(a[0], x); line(a[3], x); line(a[1], y); line(a[2], y); line(x, y); face(c, a[0], a[1], y, x); face(c, a[2], a[3], x, y); face(c, a[3], a[0], x); face(c, a[1], a[2], y); };
    const gable = (e0, e1, n0, n1, h0, h1, c, end, turned) => { // turned: mønet går mot kameraet
      const a = ring(e0, e1, n0, n1, h0), x = turned ? [(e0 + e1) / 2, n0, h1] : [e0, (n0 + n1) / 2, h1], y = turned ? [(e0 + e1) / 2, n1, h1] : [e1, (n0 + n1) / 2, h1]; edges(a); line(x, y);
      if (turned) { for (const p of [a[0], a[1]]) line(p, x); for (const p of [a[2], a[3]]) line(p, y); face(c, a[1], a[2], y, x); face(c, a[3], a[0], x, y); face(end, a[0], a[1], x); } else { for (const p of [a[0], a[3]]) line(p, x); for (const p of [a[1], a[2]]) line(p, y); face(c, a[0], a[1], y, x); face(c, a[2], a[3], x, y); face(end, a[3], a[0], x); face(end, a[1], a[2], y); } };
    const vault = (e0, e1, n0, n1, h, rise, c) => { const k = 7, p = (i, n) => [e0 + (e1 - e0) * i / k, n, h + rise * Math.sin(i / k * Math.PI)]; for (let i = 0; i < k; i++) { face(c, p(i, n0), p(i + 1, n0), p(i + 1, n1), p(i, n1)); for (const n of [n0, n1]) { line(p(i, n), p(i + 1, n)); face(c, p(i, n), p(i + 1, n), [p(i + 1, n)[0], n, h], [p(i, n)[0], n, h]); } } line(p(0, n0), p(0, n1)); line(p(k, n0), p(k, n1)); };
    const saw = (e0, e1, n0, n1, h0, h1, c) => { const a = [e0, n0, h1], b = [e0, n1, h1], x = [e1, n0, h0], y = [e1, n1, h0], u = [e0, n0, h0], v = [e0, n1, h0]; face(c, a, x, y, b); face(WINDOW, u, a, b, v); face(c, u, x, a); face(c, v, y, b); line(a, b); line(a, x); line(b, y); line(u, a); line(v, b); line(u, v); };
    const fin = (e, n, r0, r1, h0, h1, t, c) => { const p = (r, h) => [e + r * Math.cos(t), n + r * Math.sin(t), h], q = [p(r0, h0 + 5), p(r1, h0), p(r1, h0 + 6), p(r0, h1)]; face(c, ...q); edges(q); };
    const win = (e0, e1, n, h0, h1, parts, turn) => { // lysende vinduer på sørsiden. turn: [e, n, vinkel] for vinduer på en rund vegg
      const p = (e, h) => turn ? [turn[0] + e * Math.cos(turn[2]), turn[1] + e * Math.sin(turn[2]), h] : [e, n, h]; const w = (e1 - e0) / parts; for (let i = 0; i < parts; i++) { const g = parts > 1 ? w * .16 : 0; face(WINDOW, p(e0 + i * w + g, h0), p(e0 + (i + 1) * w - g, h0), p(e0 + (i + 1) * w - g, h1), p(e0 + i * w + g, h1)); } };
    MODELS[name].make({ box, drum, cone, hip, gable, vault, saw, fin, win, line, face });
  }

  // vann: flater av vilkårlig form fylles ved hjelp av sjablongbufferet, så de trenger ikke deles i trekanter
  const tri = [], groups = water.map(g => { const from = tri.length / 2; for (const d of g) { const p = points(d); for (let i = 1; i + 1 < p.length; i++) tri.push(...p[0], ...p[i], ...p[i + 1]); } return [from, tri.length / 2 - from]; });
  const cover = tri.length / 2, B = 16000; tri.push(-B, -B, B, -B, -B, B, -B, B, B, -B, B, B);

  // front: hvor langt ut kartet er tegnet, i meter fra Sluppen. fade: på mobil tones kartet ut bak teksten øverst
  const SHOW = `uniform float front,vis; uniform vec3 fade; const vec2 city=vec2(${CITY.map(v => v.toFixed(1))}); float shown(vec2 p){ return vis*smoothstep(0.,front*.1+1.,front-length(p))*(1.-smoothstep(3600.,6200.,distance(p,city)))*(1.-fade.z*smoothstep(fade.x,fade.y,gl_FragCoord.y)); } float edge(vec2 p){ return exp(-max(front-length(p),0.)/(front*.09+1.)); }`;
  const lines = prog(`
    layout(location=0) in vec2 q; layout(location=1) in vec3 a; layout(location=2) in vec3 b; layout(location=3) in vec4 c; layout(location=4) in vec2 w;
    uniform mat4 M; uniform vec2 res; uniform float dpr,near,bias; out vec4 vc; out vec2 vp; out float vd,vh,vr;
    void main(){ vec4 A=M*vec4(a,1),B=M*vec4(b,1); vec3 p3=q.x<.5?a:b;
      if(A.w<near&&B.w<near){ gl_Position=vec4(2,2,2,1); return; } if(A.w<near) A=mix(A,B,(near-A.w)/(B.w-A.w)); if(B.w<near) B=mix(B,A,(near-B.w)/(A.w-B.w)); // det som ligger bak kameraet
      vec2 d=(B.xy/B.w-A.xy/A.w)*res; float l=length(d); d=l>1e-4?d/l:vec2(1,0); vec4 p=q.x<.5?A:B; float px=w.x*dpr; vh=max(px,1.)*.5; vd=q.y*(vh+1.); p.xy+=vec2(-d.y,d.x)*vd*2./res*p.w;
      vr=w.y<0.?-1e6:w.y+distance(a,b)*q.x; vp=p3.xz; vc=vec4(c.rgb,c.a*min(px,1.)); gl_Position=p; gl_Position.z-=bias*p.w; }`,
    `in vec4 vc; in vec2 vp; in float vd,vh,vr; uniform float run; out vec4 o; ${SHOW} void main(){ float a=vc.a*clamp(vh+.5-abs(vd),0.,1.)*shown(vp), lys=vr<0.?0.:exp(-pow((vr-run)/(vr<run?190.:40.),2.));
      o=vec4(vc.rgb*a+vec3(1.,.84,.56)*a*edge(vp)*.8+vec3(1)*a*lys,a); }`);
  const fill = prog(`layout(location=0) in vec2 a; uniform mat4 M; out vec2 vp; void main(){ vp=a; gl_Position=M*vec4(a.x,0,a.y,1); }`,
    `in vec2 vp; out vec4 o; ${SHOW} void main(){ float a=.42*shown(vp); o=vec4(vec3(.33,.52,.98)*a,a); }`);
  const solid = prog(`layout(location=0) in vec3 a; layout(location=1) in vec3 n; layout(location=2) in vec3 c; uniform mat4 M; uniform vec3 eye; out vec3 vc; out vec2 vp;
    void main(){ vec3 N=dot(n,eye-a)<0.?-n:n; vc=c.r>.95&&c.b<.6?c:c*(.62+.5*max(0.,dot(N,normalize(vec3(-.45,.78,.5))))); vp=a.xz; gl_Position=M*vec4(a,1); }`,
    `in vec3 vc; in vec2 vp; out vec4 o; ${SHOW} void main(){ float a=shown(vp); o=vec4((vc+vec3(1.,.84,.56)*edge(vp)*.4)*a,a); }`);
  const spec = d => [buf(d), 12, 1, [[1, 3], [2, 3], [3, 4], [4, 2]]], vL = vao([[quad, 2, 0, [[0, 2]]], spec(L)]), vI = vao([[quad, 2, 0, [[0, 2]]], spec(icons)]), vF = vao([[buf(tri), 2, 0, [[0, 2]]]]), vS = vao([[buf(F), 9, 0, [[0, 3], [1, 3], [2, 3]]]]);

  return {
    stop: [stop[0], 0, stop[1]], big,
    draw({ M, eye, W, H, dpr, near, front, vis, time, fade }) {
      if (vis <= 0) return; gl.disable(gl.DEPTH_TEST);
      const use = p => { gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.M, false, M); gl.uniform1f(p.u.front, front); gl.uniform1f(p.u.vis, vis); gl.uniform3fv(p.u.fade, fade); };
      use(fill); gl.bindVertexArray(vF); gl.enable(gl.STENCIL_TEST);
      for (const [from, n] of groups) {
        gl.colorMask(false, false, false, false); gl.stencilFunc(gl.ALWAYS, 0, 1); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INVERT); gl.drawArrays(gl.TRIANGLES, from, n);
        gl.colorMask(true, true, true, true); gl.stencilFunc(gl.NOTEQUAL, 0, 1); gl.stencilOp(gl.ZERO, gl.ZERO, gl.ZERO); gl.drawArrays(gl.TRIANGLES, cover, 6);
      }
      gl.disable(gl.STENCIL_TEST);
      const strokes = (v, n, bias) => { use(lines); gl.uniform2f(lines.u.res, W, H); gl.uniform1f(lines.u.dpr, dpr); gl.uniform1f(lines.u.near, near); gl.uniform1f(lines.u.bias, bias); gl.uniform1f(lines.u.run, (time * 520) % (length + 900) - 200); gl.bindVertexArray(v); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); };
      strokes(vL, L.length / 12, 0);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 1); // de små bygningene er tette, så de skjuler sine egne baksider
      use(solid); gl.uniform3fv(solid.u.eye, eye); gl.bindVertexArray(vS); gl.drawArrays(gl.TRIANGLES, 0, F.length / 9);
      gl.depthMask(false); strokes(vI, icons.length / 12, 1e-4); gl.depthMask(true); gl.disable(gl.POLYGON_OFFSET_FILL); gl.disable(gl.DEPTH_TEST);
    },
  };
}
