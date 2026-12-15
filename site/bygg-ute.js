// Bare utsiden: samme bygg som i bygg-plan.js, men med tette vegger, kledning og lysende vinduer, og uten lyskastere.
// Fra plantegningen: yttervegger, dører og vinduer i plan, takoverbygg, spiler, rampe og trapper.
// Anslag: høyder, kledning, skilt og boksene på taket (løst etter 3D-modellen på sluppen-arena.no).
import { info as plan, tools, outdoors, WING, BACK, CANOPY, H, LOW } from './bygg-plan.js';

// source: lysbølgen i åpningen går ut fra skiltet på veggen
export const info = { ...plan, solid: true, lights: [], decks: [], flat: [[-4, 73, -2, 48], [24, 71, 40, 58]], screen: null, spots: null, source: [[51, 14.3, 7.6]], zoom: 1.05, center: [34, 26],
  sign: { at: [50.86, 21.9, 6.45], u: [0, 0, -15.2], h: 2.25, n: [1, 0, 0] } };

export function build(kit) {
  const { P, line, quad, loop, rect, box, PAPER, SKY } = kit, shapes = tools(kit), { at, poly, prism } = shapes;
  const WALL = [.15, .18, .47], ROOF = [.17, .21, .54], LIP = [.2, .25, .6], DOOR = [.11, .13, .36], GLASS = [1, .84, .55];

  // vegger og tak. Flatene er tette, så strekene bak blir skjult
  const block = (x0, x1, y0, y1, h1, w) => { box(x0, x1, y0, y1, 0, h1, { w, f: 1, fc: WALL, top: false }); quad(...rect(x0, x1, y0, y1, h1), ROOF, 1); };
  block(0, 50.7, 6, 44.6, H, 1.7); loop(rect(.6, 50.1, 6.6, 44, H + .02), PAPER, .5, .9);
  prism(WING, 0, LOW, { w: 1.7, f: 1, fc: WALL }); poly(WING, LOW, ROOF, 1); loop(at([[51.3, 23.1], [65.5, 23.1], [65.5, 39.35], [51.3, 46.7]], LOW + .02), PAPER, .45, .9);
  prism(BACK, 0, LOW, { w: 1.4, f: 1, fc: WALL }); poly(BACK, LOW, ROOF, 1); block(0, 12, 0, 6, 4.2, 1.4);
  for (let y = 10; y < 43; y += 3.6) line(P(.6, y, H + .02), P(50.1, y, H + .02), SKY, .2, .8);                          // skjøter i taket
  for (let x = 54.4; x < 65; x += 3.4) line(P(x, 23.1, LOW + .02), P(x, 47.2 - (x - 50.9) * .52, LOW + .02), SKY, .2, .8);
  for (const [x, y, sx, sy, h0, h] of [[24, 18, 6, 2.6, H, 1.6], [36.5, 20, 2.4, 2.4, H, 1.2], [14, 33, 3, 2, H, 1.2], [56.5, 30, 2.6, 2, LOW, 1]]) { box(x, x + sx, y, y + sy, h0, h0 + h, { a: .75, w: 1, f: 1, fc: LIP }); }

  // en fasade: stående kledning som hopper over åpningene, og så dørene og vinduene. at: veggen, out: hvilken vei den vender
  function facade(axis, wallAt, from, to, h0, h1, out, openings = []) {
    const q = (s, h, d = .03) => axis == 'x' ? P(s, wallAt + out * d, h) : P(wallAt + out * d, s, h), step = 1.15, n = Math.round((to - from) / step);
    for (let i = 1; i < n; i++) {
      const s = from + (to - from) * i / n, hole = openings.find(o => s > o[0] - .1 && s < o[1] + .1);
      for (const [a, b] of hole ? [[h0, hole[2]], [hole[3], h1]] : [[h0, h1]]) if (b - a > .2) line(q(s, a), q(s, b), SKY, .22, .8);
    }
    for (const [a, b, lo, hi, parts, kind] of openings) {
      const d = .12, r = [q(a, lo, d), q(b, lo, d), q(b, hi, d), q(a, hi, d)]; quad(...r, kind == 'door' ? DOOR : GLASS, kind == 'door' ? 1 : .92); loop(r, PAPER, .95, 1.3);
      for (let i = 1; i < parts; i++) line(q(a + (b - a) * i / parts, lo, d + .02), q(a + (b - a) * i / parts, hi, d + .02), kind == 'door' ? PAPER : WALL, kind == 'door' ? .6 : .9, kind == 'door' ? .9 : 1.4);
    }
  }
  facade('x', 6, 12, 50.7, .05, H, -1, [[18.1, 23.4, .05, 2.1, 3, 'door'], [26.35, 28.95, .05, 3, 1, 'door'], [29.1, 40, .05, 2.1, 6, 'door'], [41.7, 45.4, .05, 2.9, 3], [47.8, 50.5, 1.5, 2.7, 2]]);
  facade('y', 50.7, 6, 22.5, .05, H, 1, [[6.2, 8.7, 1.5, 2.7, 2], [15.6, 18.5, .05, 2.9, 2], [19.7, 22.1, .05, 2.9, 2]]); facade('y', 50.7, 22.5, 44.6, LOW, H, 1);
  facade('x', 6, 0, 12, 4.2, H, -1); facade('y', 0, 6, 44.6, .05, H, -1); facade('x', 44.6, 0, 28.7, .05, H, 1); facade('x', 44.6, 28.7, 50.7, LOW, H, 1);
  facade('x', 0, 0, 12, .05, 4.2, -1); facade('y', 0, 0, 6, .05, 4.2, -1); facade('y', 12, 0, 6, .05, 4.2, 1); facade('y', 28.7, 44.6, 54.1, .05, LOW, -1);
  facade('x', 22.5, 50.7, 66.1, .05, LOW, -1, [[51.9, 54.85, .05, 2.94, 2], [55.55, 58.5, .05, 2.94, 2], [59.15, 62.1, .05, 2.94, 2], [63.05, 65.7, .05, 2.94, 2]]);
  facade('y', 66.1, 22.5, 39.7, .05, LOW, 1, [[23.65, 26.6, .05, 2.94, 2], [27.5, 28.6, .05, 2.1, 1, 'door']]);
  for (const [a, b] of [[WING[2], WING[3]], [BACK[2], BACK[3]], [BACK[3], BACK[4]]]) { // de skrå veggene
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(len / 1.15), o = [(a[1] - b[1]) / len * -.03, (b[0] - a[0]) / len * -.03];
    for (let i = 1; i < n; i++) { const x = a[0] + (b[0] - a[0]) * i / n + o[0], y = a[1] + (b[1] - a[1]) * i / n + o[1]; line(P(x, y, .05), P(x, y, LOW), SKY, .22, .8); }
  }

  // takoverbygget, og det som ligger på bakken
  prism(CANOPY, 3.5, 3.85, { w: 1.4, f: 1, fc: LIP });
  for (const h of [3.5, 3.85]) { quad(...rect(50.9, 65.7, 20.2, 22.5, h), ROOF, 1); quad(...rect(65.7, 69.3, 9.5, 27.1, h), ROOF, 1); }
  outdoors(kit, shapes);
  return { seats: 0, stands: 0 };
}
