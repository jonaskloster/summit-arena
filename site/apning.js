// Åpningen. Siden starter i mørke, med bygget som en svak silhuett (hvordan det lyses opp, står i arena.js). Så slås lyskasterne på som gamle buelamper:
// et par svake blink, en varm glød, litt flimmer, og så fullt lys. Teksten tennes sammen med dem.
// Klassen "intro" på <html> settes i index.html, og tas ikke i bruk ved redusert bevegelse.
export const ON = [.95, 1.08];
const LIT = ON[0], DONE = 1.7;                         // sekunder: når hver lyskaster går på (LIT er den første), og når alt er på plass
// [tid, styrke] for hver lyskaster. Høyst tre blink i sekundet, av hensyn til folk som ikke tåler blinking
const LAMP = [
  [[.5, 0], [.515, .5], [.56, .3], [.58, 0], [.71, 0], [.725, .75], [.79, .45], [.81, .06], [.94, .06], [.955, 1.25], [1.02, .62], [1.09, 1.08], [1.15, .86], [1.55, 1]],
  [[.6, 0], [.615, .35], [.65, 0], [.85, 0], [.865, .6], [.91, .08], [1.07, .08], [1.085, 1.2], [1.15, .55], [1.23, 1.05], [1.29, .84], [1.65, 1]],
];
const root = document.documentElement, text = document.querySelector('.in'), night = document.querySelector('.night'), title = text.querySelector('h1'), digits = [...text.querySelectorAll('.t b')];
const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
function level(keys, t) { if (t <= keys[0][0]) return 0; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const [a, x] = keys[i - 1], [b, y] = keys[i]; return x + (y - x) * (t - a) / (b - a); } return 1; }

let plain = null;                                   // tittelen slik den var før den ble delt i bokstaver
export const wanted = () => root.classList.contains('intro');
export function reveal() {
  if (plain) { title.innerHTML = plain; title.removeAttribute('aria-label'); plain = null; }
  text.querySelectorAll('[style]').forEach(e => e.removeAttribute('style')); text.style.visibility = night.style.opacity = ''; root.classList.remove('intro');
  digits.forEach(b => { if (b.dataset.v) b.textContent = b.dataset.v; });
}
// venter på skriftene, men aldri lenger enn 0,7 sekunder
export const ready = () => Promise.race([document.fonts?.ready, new Promise(r => setTimeout(r, 700))]);

export function create() {
  window.introStarted = true; text.style.visibility = 'visible'; let t = 0, roll = 0;
  if (!plain) { // hver bokstav får sitt eget element, så de kan tennes litt i utakt
    plain = title.innerHTML; title.setAttribute('aria-label', title.textContent);
    const split = n => { for (const c of [...n.childNodes]) if (c.nodeType == 3) c.replaceWith(...[...c.textContent].map(s => { if (s == ' ') return s; const e = document.createElement('i'); e.style.fontStyle = 'normal'; e.textContent = s; return e; })); else split(c); }; split(title);
  }
  const letters = [...title.querySelectorAll('i')], late = [.02, .13, .06, .2, 0, .16, .1, .24, .04, .18];           // forsinkelse per bokstav
  const parts = [[text.querySelector('.where'), .02], ...[...text.querySelectorAll('.t>*')].map((e, i) => [e, .05 + i * .025]), ...letters.map((e, i) => [e, late[i % late.length]]), ...[...text.querySelectorAll('.btn')].map((e, i) => [e, .2 + i * .07])].map(([e, d]) => [e, d, +getComputedStyle(e).opacity]); // element, forsinkelse, vanlig styrke
  return {
    level: i => level(LAMP[i], t), get done() { return t >= DONE; },
    step(dt) {
      t += dt; if (!wanted()) return; if (t >= DONE - .15) return reveal();
      const l = level(LAMP[0], t); night.style.opacity = .95 - (t < LIT ? .07 * l : 0) - .95 * smooth(LIT, DONE - .2, t);
      for (const [e, d, full] of parts) {                 // under de første blinkene skimtes teksten så vidt, så tennes den med et lite flimmer
        const u = t - LIT - d, o = u < 0 ? (t < LIT ? .2 * l : .06) : u < .045 ? .85 : u < .09 ? .3 : .3 + .7 * smooth(.09, .24, u);
        e.style.opacity = (o * full).toFixed(3);
      }
      const glow = .75 * smooth(LIT, LIT + .12, t) * (1 - smooth(LIT + .2, DONE - .18, t)); title.style.textShadow = glow > .01 ? `0 0 .22em rgb(255 214 140/${glow.toFixed(2)})` : '';
      if ((roll += dt) > .045) { roll = 0; digits.forEach((e, i) => e.textContent = t < LIT + .22 + i * .06 ? String(Math.floor(Math.random() * 90) + 10) : e.dataset.v); } // tallene ruller til lyset er på
    },
  };
}
