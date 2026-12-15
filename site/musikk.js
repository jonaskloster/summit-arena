// Musikkspiller nede til venstre. Lyden hentes først når noen trykker på play.
// Bølgen er summen av seks sinusbølger. Hver av dem får utslaget sitt fra ett frekvensområde i musikken:
// bassen styrer de lange bølgene, diskanten de korte krusningene.
const box = document.getElementById('music'), btn = document.getElementById('play'), cv = document.getElementById('wave'), g = cv.getContext('2d');
const label = btn.querySelector('span'), icon = btn.querySelector('i'), list = document.getElementById('list');
const ICON = { play: '<svg viewBox="0 0 14 14"><path d="M3 1l10 6-10 6z"/></svg>', pause: '<svg viewBox="0 0 14 14"><path d="M2 1h3.4v12H2zM8.6 1H12v12H8.6z"/></svg>' };
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

//            fra Hz, til Hz, bølger over bredden, fart, vekt
const BANDS = [[30, 90, 1.1, 1.1, 1], [90, 220, 1.9, -1.5, .9], [220, 500, 3.1, 2.1, .75], [500, 1200, 4.9, -2.8, .55], [1200, 3000, 7.7, 3.9, .4], [3000, 9000, 12.3, -5.2, .28]]
  .map(([lo, hi, n, speed, w]) => ({ lo, hi, n, speed, w, amp: 0, top: 0, avg: 0 }));
//            faseforskyvning, høyde, tykkelse, farge. Den siste tegnes øverst
const LINES = [[1.2, .7, .9, '#99b8ff99'], [.8, .82, .9, '#ff7ea899'], [.4, .92, .9, '#f4eedd73'], [0, 1, 1.3, '#f4eedd']];

let audio, ctx, gain, an, data, pcm, on = false, raf = 0, last = 0, t = 0, level = 0, loud = 0, peak = 0, stopT = 0;
// Summit-spillelisten dukker opp i spilleren først når noen har lyttet en stund
const MORE = 2.5; let heard = 0, since = 0, moreT = 0, closeT = 0; // MORE: sekunder med musikk før lenken kommer

function setup() {
  audio = new Audio(btn.dataset.src); audio.loop = true;
  audio.onerror = () => { on = false; ui(); label.textContent = 'Could not load the music'; box.classList.remove('open'); };
  try { // uten Web Audio spiller sangen likevel, bare uten bølge
    ctx = new (window.AudioContext || window.webkitAudioContext)(); an = ctx.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = .2;
    gain = ctx.createGain(); gain.gain.value = 0; ctx.createMediaElementSource(audio).connect(an); an.connect(gain).connect(ctx.destination); data = new Float32Array(an.frequencyBinCount); pcm = new Float32Array(1024);
  } catch { ctx = null; }
  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({ title: 'In Time', artist: 'Stellardrone', album: 'Light Years' });
    navigator.mediaSession.setActionHandler('play', () => toggle(true)); navigator.mediaSession.setActionHandler('pause', () => toggle(false));
  }
}
function fade(to, s) { if (!ctx) return; const n = ctx.currentTime; gain.gain.cancelScheduledValues(n); gain.gain.setValueAtTime(gain.gain.value, n); gain.gain.linearRampToValueAtTime(to, n + s); }
async function toggle(want = !on) {
  if (want == on) return; if (!audio) setup(); on = want; clearTimeout(stopT); clearTimeout(moreT); ui();
  if (on) { since = performance.now(); moreT = setTimeout(() => box.classList.add('more'), Math.max(0, MORE - heard) * 1000); } else heard += (performance.now() - since) / 1000;
  if (on) { clearTimeout(closeT); box.classList.remove('closing'); box.classList.add('open'); try { ctx?.resume(); await audio.play(); fade(.8, .4); } catch (e) { if (e.name != 'AbortError') { on = false; ui(); box.classList.remove('open'); } } wake(); }
  else { fade(0, .35); stopT = setTimeout(() => audio.pause(), ctx ? 380 : 0); card(false); box.classList.add('closing'); closeT = setTimeout(() => box.classList.remove('open', 'closing'), 480); wake(); } // stoppet: bølgen og navnet lukkes først, så kommer «Play music» tilbake
}
function ui() { btn.setAttribute('aria-label', on ? 'Pause music' : 'Play music'); icon.innerHTML = on ? ICON.pause : ICON.play; label.textContent = 'Play music'; box.classList.toggle('on', on); }

function listen(dt) {
  let rms = 0; if (an && on) { an.getFloatFrequencyData(data); an.getFloatTimeDomainData(pcm); for (const s of pcm) rms += s * s; rms = Math.sqrt(rms / pcm.length); }
  peak = Math.max(peak * Math.exp(-dt / 5), rms, 8e-4); const l = on ? (an ? (rms / peak) ** 2.4 : .5) : 0; loud += (l - loud) * Math.min(1, dt * (l > loud ? 40 : 9)); // samlet lydstyrke nå, mot det sterkeste nylig
  const hz = ctx ? ctx.sampleRate / an.fftSize : 1; let sum = 0;
  for (const b of BANDS) {
    let v = 0; if (on && an) { const i0 = Math.max(1, Math.floor(b.lo / hz)), i1 = Math.ceil(b.hi / hz); for (let i = i0; i <= i1; i++) v += 10 ** (data[i] / 10); v = Math.sqrt(v) || 0; }
    b.top = Math.max(b.top * Math.exp(-dt / 9), v, 4e-4); b.avg += (v - b.avg) * Math.min(1, dt * 2.5);      // sterkeste nivå og snittet den siste tiden, så også stille partier gir utslag
    const to = (v / b.top) ** 1.7 * .95 + Math.max(0, v - b.avg) / b.top * .9;                                  // styrken nå, pluss et ekstra løft på anslagene
    b.amp += (to - b.amp) * Math.min(1, dt * (to > b.amp ? 34 : 7)); sum += b.amp * b.w;
  }
  level = sum * (.16 + loud) * .8;
}
function draw() {
  const W = cv.width, H = cv.height, d = W / (cv.clientWidth || 1); if (!W) return; g.clearRect(0, 0, W, H); g.lineJoin = 'round';
  for (const [ph, k, w, c] of LINES) {
    g.beginPath(); g.strokeStyle = c; g.lineWidth = w * d;
    for (let x = 0; x <= W; x += 1.5 * d) {
      const u = x / W, env = Math.sin(Math.PI * u) ** 1.4; let y = 0;
      for (const b of BANDS) y += b.amp * b.w * Math.sin(u * b.n * 2 * Math.PI + t * b.speed + ph * (1 + b.n * .16));
      y = Math.tanh(y * (.16 + loud)) * env * k * (H / 2 - 1.5 * d); x ? g.lineTo(x, H / 2 - y) : g.moveTo(x, H / 2 - y);
    }
    g.stroke();
  }
}
function frame(now) {
  raf = 0; const dt = last ? Math.min((now - last) / 1000, .05) : .016; last = now;
  t += dt; listen(dt); draw(); if (box.classList.contains('more')) [0, 2, 4].forEach((k, i) => list.style.setProperty('--' + 'abc'[i], (.2 + .8 * Math.min(1, BANDS[k].amp * (.4 + loud))).toFixed(2))); if (on || level > .004) raf = requestAnimationFrame(frame); else last = 0;
}
function wake() { if (still) { loud = .5; BANDS.forEach((b, i) => b.amp = on && i < 3 ? .5 : 0); draw(); } else if (!raf) { last = 0; raf = requestAnimationFrame(frame); } } // ved redusert bevegelse: en stillestående bølge

btn.onclick = () => toggle();
const who = document.getElementById('who'), credit = document.getElementById('credit'); let hideT = 0;
function card(show) { clearTimeout(hideT); credit.hidden = !show; who.setAttribute('aria-expanded', show); }
const later = () => { clearTimeout(hideT); hideT = setTimeout(() => card(false), 260); };
if (matchMedia('(hover: hover)').matches) for (const el of [who, credit]) { el.addEventListener('mouseenter', () => card(true)); el.addEventListener('mouseleave', later); }
who.onclick = () => card(credit.hidden);
box.addEventListener('focusout', e => { if (!box.contains(e.relatedTarget)) card(false); });
addEventListener('keydown', e => { if (e.key == 'Escape' && !credit.hidden) { card(false); who.focus(); } });
addEventListener('pointerdown', e => { if (!credit.hidden && !credit.contains(e.target) && !who.contains(e.target)) card(false); });
list.onclick = () => toggle(false); // Spotify åpner i en ny fane, og musikken her toner ut
new ResizeObserver(() => { const d = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(cv.clientWidth * d); cv.height = Math.round(cv.clientHeight * d); draw(); }).observe(cv);
ui();
// brukes bare til testing
window.__music = { get audio() { return audio; }, get level() { return level; }, get on() { return on; }, get state() { return ctx?.state; }, get amps() { return BANDS.map(b => +b.amp.toFixed(2)); }, get heard() { return heard; } };
