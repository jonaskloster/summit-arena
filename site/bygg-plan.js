// Bygget, i meter. Origo er krysset mellom akse 1 og akse A. x går mot akse 15, y går mot akse H og videre.
// Akser i x:  3 = 12,0   8 = 40,5   10 = 50,5   15 = 65,9.   Akser i y:  B = 6,0   C = 11,5   E = 22,5   F = 28,0   G = 33,5   H = 39,0
//
// Anslag: høyden på inngangsfløyen og mesaninen, taktykkelsen, stoler, stands, storskjerm og rigg.
const CLEAR = 9, MEZ = 3.5; export const H = CLEAR + .5, LOW = 5.2; // fri høyde under taket i arenaen, hovedbygget utvendig, inngangsfløyen og mesaninen

export const WING = [[50.7, 22.5], [66.1, 22.5], [66.1, 39.7], [50.9, 47.6]];            // inngang og garderobe, med den skrå ytterveggen
export const BACK = [[28.7, 44.6], [50.7, 44.6], [50.9, 47.6], [40.7, 51.7], [28.7, 54.1]]; // varemottak og bakrom
export const CANOPY = [[50.9, 20.2], [65.7, 20.2], [65.7, 9.5], [69.3, 9.5], [69.3, 27.1], [66.1, 27.1], [66.1, 22.5], [50.9, 22.5]];

export const info = {
  center: [30.5, 26.5], H, start: 2.36, zoom: 1, // center: midt mellom bygget og lyskasterne, så alt holder seg i bildet når det snurrer
  flat: [[-4, 73, -2, 48], [24, 71, 40, 58], [-13, 0, 27, 49]], // flatt rundt bygget og plattformen til lyskasterne
  lights: [[-7.5, 33.25], [-7.5, 42.75]], decks: [[-10.1, -4.9, 30.6, 45.4]], stand: .5, // på bakken 7,5 m utenfor gavlveggen, til høyre for scenen sett fra salen, 9,5 m fra hverandre
  outline: [[0, 0], [12, 0], [50.7, 6], [69.3, 2.2], [69.3, 27.1], [66.1, 39.7], [50.9, 47.6], [40.7, 51.7], [28.7, 54.1], [0, 44.6]],
  screen: { at: [32.25, 42.5, 1.7], u: [-12, 0, 0], h: 5, n: [0, 0, -1] },
  sign: { at: [50.8, 20.6, 6.9], u: [0, 0, -12.6], h: 1.85, n: [1, 0, 0] },
  spots: { xs: [19.5, 22.2, 24.9, 27.6, 30.3, 33], y: 34.7, h: 7.7, mid: 26.25 },
};

// små hjelpere for former som ikke er rette bokser. Brukes også av bygg-ute.js
export function tools({ P, line, loop, quad, PAPER, SKY }) {
  const at = (pts, h) => pts.map(([x, y]) => P(x, y, h));
  const poly = (pts, h, c, a) => { const p = at(pts, h); for (let i = 1; i + 1 < p.length; i++) quad(p[0], p[i], p[i + 1], p[i + 1], c, a); }; // konveks flate
  const path = (pts, h, ...o) => { const p = at(pts, h); for (let i = 0; i + 1 < p.length; i++) line(p[i], p[i + 1], ...o); };
  function prism(pts, h0, h1, { a = 1, w = 1.2, f = 0, fc = SKY } = {}) {
    const lo = at(pts, h0), hi = at(pts, h1); loop(lo, PAPER, a, w); loop(hi, PAPER, a, w); lo.forEach((p, i) => line(p, hi[i], PAPER, a, w));
    if (f) lo.forEach((p, i) => { const j = (i + 1) % lo.length; quad(p, lo[j], hi[j], hi[i], fc, f); });
  }
  return { at, poly, path, prism };
}

// spiler, rampe og trapper ute. Likt i begge versjonene
export function outdoors({ P, line, loop, rect, PAPER }, { path }) {
  for (let i = 0; i <= 24; i++) { const y = 9.5 + i * 17.6 / 24; line(P(69.3, y, 0), P(69.3, y, 3.5), PAPER, .7, .9); }
  for (const [x, y] of [[51.9, 20.3], [55.3, 20.3], [58.95, 20.3], [62.6, 20.3], [65.8, 20.3], [65.8, 16.5], [65.8, 13], [65.8, 9.6]]) line(P(x, y, 0), P(x, y, 3.5), PAPER, .75, 1.1);
  loop(rect(66.1, 69.2, 2.2, 20.2, .02), PAPER, .55, 1); for (let y = 4; y < 20; y += 1.8) line(P(66.1, y, .02), P(69.2, y, .02), PAPER, .2, .8);
  for (let i = 0; i < 4; i++) path([[54.65, 18.5 + i * .55], [64.1 + i * .55, 18.5 + i * .55], [64.1 + i * .55, 9.7]], .02, PAPER, .42, .9);
  for (let i = 0; i <= 5; i++) line(P(51.6, 17.6 + i * .5, .02), P(54.65, 17.6 + i * .5, .02), PAPER, .42, .9);
  for (const [a, b, y] of [[17.7, 23.7, 3.7], [29, 40.4, 3.3]]) { loop(rect(a, b, y, 6, .02), PAPER, .4, .9); for (let s = y + .45; s < 5.9; s += .45) line(P(a, s, .02), P(b, s, .02), PAPER, .2, .8); }
}

export function build(kit) {
  const { P, line, quad, loop, rect, box, ribbon, truss, rnd, PAPER, ACID, PINK, GREEN, SKY } = kit, shapes = tools(kit), { at, poly, path, prism } = shapes;
  const DARK = [.1, .12, .38], WARM = [1, .86, .58];
  const wall = (x0, y0, x1, y1, h, a, f) => { const q = [P(x0, y0, 0), P(x1, y1, 0), P(x1, y1, h), P(x0, y0, h)]; loop(q, PAPER, a, .9); if (f) quad(...q, SKY, f); };
  const door = (axis, s, from, to, h) => ribbon(axis, s, from, to, .03, h, 2);


  // ---- ytterform ---- selve bygget
  box(0, 50.7, 6, 44.6, 0, H, { w: 1.7, f: .07, fc: SKY }); loop(rect(.55, 50.15, 6.55, 44.05, H), PAPER, .5, .9);
  prism(WING, 0, LOW, { w: 1.7, f: .08 }); poly(WING, LOW, SKY, .07);
  loop(at([[51.3, 23.05], [65.55, 23.05], [65.55, 39.35], [51.3, 46.75]], LOW), PAPER, .45, .9);
  prism(BACK, 0, LOW, { a: .5, w: 1, f: .04 }); box(0, 12, 0, 6, 0, 4.2, { a: .5, w: 1, f: .04, fc: SKY });
  for (const y of [11.5, 17, 22.5, 28, 33.5, 39]) line(P(.6, y, CLEAR), P(50.1, y, CLEAR), PAPER, .18, .8);         // takbjelker på aksene
  for (const x of [54.65, 58.4, 62.15]) line(P(x, 22.6, LOW), P(x, 47.6 - (x - 50.9) * .52, LOW), PAPER, .2, .8);

  // ---- rommene ----
  quad(...rect(12, 40.5, 6, 44.4, .02), DARK, .42); quad(...rect(0, 12, 6, 44.4, .02), DARK, .16);
  quad(...rect(40.5, 50.7, 6, 32.2, .02), SKY, .15); poly(WING, .02, SKY, .15);                        // lounge, inngang og garderobe
  loop(rect(12, 40.5, 6, 44.4, .03), PAPER, .9, 1.3); for (const [x, y] of [[12, 6], [12, 44.4], [40.5, 6], [40.5, 44.4]]) line(P(x, y, 0), P(x, y, H), PAPER, .7, 1.1);
  wall(12, 6, 12, 44.4, H, .4, .05); wall(40.5, 6, 40.5, 44.4, H, .4, .05);
  wall(40.5, 32.2, 50.7, 32.2, LOW, .45, .06); wall(0, 28, 12, 28, H, .18, 0);

  // ---- dører og vinduer ----
  for (const [a, b] of [[13.85, 15.95], [18.25, 20.4], [29, 31.1]]) door('y', 40.5, a, b, 2.1);            // arena til lounge
  for (const [a, b] of [[23.85, 26.85], [28, 30.7]]) door('y', 50.75, a, b, 3);                            // lounge til inngang
  ribbon('x', 6, 18.1, 23.4, .05, 2.1, 3); box(26.35, 28.95, 5.95, 6.05, 0, 3, { a: .8, w: 1 }); ribbon('x', 6, 29.1, 40, .05, 2.1, 6); // rømningsdører og port
  ribbon('x', 6, 41.7, 45.4, .05, 2.9, 3); ribbon('x', 6, 47.8, 50.5, 1.5, 2.7, 2); ribbon('y', 50.7, 6.2, 8.7, 1.5, 2.7, 2);
  ribbon('y', 50.7, 15.6, 18.5, .05, 2.9, 2); ribbon('y', 50.7, 19.7, 22.1, .05, 2.9, 2);
  for (const [a, b] of [[51.9, 54.85], [55.55, 58.5], [59.15, 62.1], [63.05, 65.7]]) ribbon('x', 22.5, a, b, .05, 2.94, 2); // inngangsfasaden
  ribbon('y', 66.1, 23.65, 26.6, .05, 2.94, 2);

  // ---- ute: takoverbygg, spiler, rampe og trapper ----
  prism(CANOPY, 3.5, 3.85, { w: 1.3 }); quad(...rect(50.9, 65.7, 20.2, 22.5, 3.85), PAPER, .12); quad(...rect(65.7, 69.3, 9.5, 27.1, 3.85), PAPER, .12);
  outdoors(kit, shapes);

  // ---- arenaen: søyler, mesanin, barer, trapper ----
  for (const [x, y] of [[19.12, 11.5], [26.24, 11.5], [33.38, 11.5], [13.9, 17], [38.4, 17], [13.9, 22.5], [38.4, 22.5], [19.12, 28], [33.38, 28], [19.12, 33.5], [33.38, 33.5]]) box(x - .15, x + .15, y - .15, y + .15, 0, CLEAR, { a: .3, w: .8 });
  for (const x of [54.65, 58.4, 62.15]) box(x - .12, x + .12, 30.53, 30.77, 0, LOW, { a: .35, w: .8 }); // søylerekken mellom inngang og garderobe
  const U = [[12, 6], [40.5, 6], [40.5, 33.8], [37.9, 33.8], [37.9, 11.8], [14.4, 11.8], [14.4, 28], [12, 28]], EDGE = [[12, 28], [14.4, 28], [14.4, 11.8], [37.9, 11.8], [37.9, 33.8], [40.5, 33.8]];
  prism(U, MEZ, MEZ + .25, { a: .65, w: 1 }); for (const r of [[12, 40.5, 6, 11.8], [12, 14.4, 11.8, 28], [37.9, 40.5, 11.8, 33.8]]) quad(...rect(...r, MEZ + .25), SKY, .09);
  path(EDGE, MEZ + 1.3, PAPER, .6, 1);
  for (let i = 0; i + 1 < EDGE.length; i++) { const [a, b] = [EDGE[i], EDGE[i + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(d / 1.5); for (let j = 0; j <= n; j++) { const x = a[0] + (b[0] - a[0]) * j / n, y = a[1] + (b[1] - a[1]) * j / n; line(P(x, y, MEZ + .25), P(x, y, MEZ + 1.3), PAPER, .3, .8); } }
  for (let i = 0; i < 9; i++) { line(P(17.3 - i * .42, 6.4, i * .2), P(17.3 - i * .42, 7.8, i * .2), PAPER, .45, .8); line(P(13.9 + i * .42, 7.9, 1.8 + i * .2), P(13.9 + i * .42, 9.3, 1.8 + i * .2), PAPER, .45, .8); } // hovedtrapp
  for (let i = 0; i < 18; i++) line(P(39.4, 33.8 + i * .45, MEZ - i * .2), P(40.4, 33.8 + i * .45, MEZ - i * .2), PAPER, .4, .8);                                                                            // rømningstrapp
  function bar(x0, x1, y0, y1, edge) { box(x0, x1, y0, y1, 0, 1.1, { a: .85, w: 1, f: .22, fc: PINK }); line(P(...edge[0], 1.1), P(...edge[1], 1.1), PINK, 1, 2); }
  loop(rect(12, 14.24, 22.7, 27.85, .03), PAPER, .5, .9); bar(14.05, 14.5, 23.3, 27.3, [[14.5, 23.3], [14.5, 27.3]]);       // bar vest
  loop(rect(38.1, 40.5, 20.7, 27.9, .03), PAPER, .5, .9); bar(37.84, 38.3, 21.3, 27.3, [[37.84, 21.3], [37.84, 27.3]]);      // bar øst
  loop(rect(45.5, 50.5, 6.1, 11, .03), PAPER, .5, .9); bar(46.24, 50.32, 10.65, 11.1, [[46.24, 11.1], [50.32, 11.1]]);       // bar lounge

  // ---- scenen: 15 x 8 m, slik den er stiplet inn ----
  box(18.75, 33.75, 34, 42, 0, 1.2, { w: 1.5, f: .14, fc: PINK }); line(P(18.75, 34, 1.2), P(33.75, 34, 1.2), PINK, 1, 2.4); loop(rect(23.76, 28.75, 38, 41, 1.21), PAPER, .35, .8);
  box(20.6, 21.5, 35.4, 36, 1.2, 2.4, { a: .9, w: 1, f: .25 }); for (const x of [27.6, 29.4, 31.2]) box(x, x + .9, 36.4, 37.3, 1.2, 2.1, { a: .9, w: 1, f: .2 });
  truss(34.4, 18, 34.5, 7.8); truss(39, 18.5, 34, 8.1);

  // ---- stoler: midtgang, og ganger der søylene står ---- bakover fra scenen
  const SK = [.72, .79, 1]; let seats = 0;
  const chair = (x, y, h) => { const a = P(x, y, h + .42), b = P(x + .44, y, h + .42), c = P(x + .44, y - .08, h + .95), d = P(x, y - .08, h + .95); line(d, c, SK, .62, .9); line(a, d, SK, .34, .8); line(b, c, SK, .34, .8); seats++; };
  for (let r = 0; r < 20; r++) for (const [x, n] of [[15.75, 5], [19.85, 10], [27.05, 10], [34.05, 5]]) for (let i = 0; i < n; i++) chair(x + i * .56, 13 + r * .95, 0);
  for (let r = 0; r < 4; r++) for (const [x, n] of [[18.9, 12], [27, 18]]) for (let i = 0; i < n; i++) chair(x + i * .56, 7.4 + r * 1.1, MEZ + .25);

  // ---- mingling og expo ---- stand for stand
  const COL = [PINK, ACID, GREEN, PAPER, SKY, PINK, GREEN, ACID]; let stands = 0;
  function stand(x, y, side) { // x, y er hjørnet med lavest verdi. side er retningen standen åpner seg mot
    const k = stands++, c = COL[k % COL.length], D = 2.4, W = 3, v = { e: 0, w: 0, n: 1, s: 1 }[side], neg = side == 'w' || side == 'n';
    const q = (d, s, h) => { const a = neg ? D - d : d; return v ? P(x + s, y + a, h) : P(x + a, y + s, h); }; // d: dybde fra bakveggen, s: langs bakveggen
    const face = (p, al, ln) => { quad(...p, c, al); if (ln) loop(p, c, ln, 1); };
    const cube = (d0, d1, s0, s1, h0, h1, cc, f) => { const lo = [q(d0, s0, h0), q(d1, s0, h0), q(d1, s1, h0), q(d0, s1, h0)], hi = [q(d0, s0, h1), q(d1, s0, h1), q(d1, s1, h1), q(d0, s1, h1)]; loop(lo, cc, .8, .9); loop(hi, cc, .8, .9); lo.forEach((p, i) => { line(p, hi[i], cc, .8, .9); if (f) quad(p, lo[(i + 1) % 4], hi[(i + 1) % 4], hi[i], cc, f); }); };
    face([q(0, 0, .05), q(D, 0, .05), q(D, W, .05), q(0, W, .05)], .3, .85); face([q(0, 0, 0), q(0, W, 0), q(0, W, 2.5), q(0, 0, 2.5)], .22, .9);
    quad(q(.1, .7, 1), q(.1, 2.3, 1), q(.1, 2.3, 2), q(.1, .7, 2), PAPER, .5);
    if (k % 3 == 0) { cube(0, D - .2, .1, W - .1, 2.5, 2.85, c, 0); for (const s of [.1, W - .1]) line(q(D - .2, s, 0), q(D - .2, s, 2.5), c, .8, 1); }
    if (k % 3 == 1) face([q(0, W, 0), q(1.5, W, 0), q(1.5, W, 2.5), q(0, W, 2.5)], .16, .7);
    const s = .3 + rnd() * .9; cube(D - .8, D - .3, s, s + 1.3, 0, 1.1, PAPER, .2);
  }
  for (const y of [12.3, 15.5, 18.7]) stand(48.2, y, 'w'); for (const y of [20.9, 24.1]) stand(40.7, y, 'e');              // loungen, klar av dørene til arenaen
  for (const x of [55.6, 59]) stand(x, 22.8, 's');                                                                        // inngangen, ved vinduene
  for (const y of [31.6, 34.8, 38]) { stand(51.2, y, 'e'); stand(56.1, y, 'w'); stand(58.6, y, 'e'); }                    // garderoben
  for (const y of [30.9, 34.1]) stand(63.5, y, 'w');
  const table = (x, y) => { const n = 14, p = []; for (let i = 0; i < n; i++) p.push([x + .4 * Math.cos(i / n * 6.2832), y + .4 * Math.sin(i / n * 6.2832)]); loop(at(p, 1.1), PAPER, .85, 1); poly(p, 1.1, PAPER, .3); line(P(x, y, 0), P(x, y, 1.1), PAPER, .6, .9); };
  for (const [x, y] of [[45.6, 14.4], [45.6, 18.2], [45.6, 22], [45.6, 25.8], [45.6, 29.4], [54.2, 28.6], [57.6, 28], [61, 28.6]]) table(x, y);
  for (const k of [0, .9]) { const p = [[52.2 + k * .4, 45.7 - k], [58.6 + k * .4, 42.4 - k]]; path(p, 1.7, PAPER, .75, 1.1); for (let i = 0; i <= 22; i++) { const x = p[0][0] + (p[1][0] - p[0][0]) * i / 22, y = p[0][1] + (p[1][1] - p[0][1]) * i / 22; line(P(x, y, 1.7), P(x, y, i % 11 ? .7 : 0), i % 11 ? SK : PAPER, i % 11 ? .4 : .8, .8); } } // knagger langs den skrå veggen
  return { seats, stands };
}
