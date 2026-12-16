/* =========================================================================
   BABEL — núcleo: datos del juego, guardado, matemáticas y colores.
   ========================================================================= */
'use strict';
const GAME_META = { id: 'babel', name: 'BABEL', version: '1.1.0', storagePrefix: 'bab_' };

const Store = {
  get(k, d) { try { const v = localStorage.getItem(GAME_META.storagePrefix + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(GAME_META.storagePrefix + k, JSON.stringify(v)); } catch (e) {} }
};

const PI = Math.PI, TAU = PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const ease = { out: t => 1 - (1 - t) * (1 - t), in: t => t * t, io: t => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t)), back: t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2) };
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function mulberry(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
let rnd = mulberry(1234);
const rr = (a, b) => a + (b - a) * rnd();
const ri = (a, b) => Math.floor(rr(a, b + 1));
const pick = arr => arr[Math.floor(rnd() * arr.length)];

/* ---------- colores ---------- */
const Col = {
  hex(h) { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; },
  str(c, a) { return a == null ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`; },
  toHsl([r, g, b]) {
    r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2;
    if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; }
    return [h * 360, s, l];
  },
  fromHsl([h, s, l]) {
    h = ((h % 360) + 360) % 360 / 360; s = clamp(s, 0, 1); l = clamp(l, 0, 1);
    if (s === 0) return [l * 255, l * 255, l * 255];
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
    return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
  },
  mix(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; },
  /* Rampa de pixel art: las sombras giran hacia el azul-violeta y se saturan; las luces giran hacia el amarillo y se desaturan. */
  ramp(hex, n = 6, opt = {}) {
    const [h, s, l] = Col.toHsl(Col.hex(hex)), out = [];
    const lo = opt.lo != null ? opt.lo : 0.1, hi = opt.hi != null ? opt.hi : 0.86, shift = opt.shift != null ? opt.shift : 22;
    const base = (n - 1) * (opt.base != null ? opt.base : 0.5);
    for (let i = 0; i < n; i++) {
      const k = (i - base) / Math.max(1, n - 1);
      const L = i <= base ? lerp(lo, l, i / Math.max(1e-6, base)) : lerp(l, hi, (i - base) / Math.max(1e-6, n - 1 - base));
      const H = k < 0 ? shiftToward(h, 250, -k * shift * 2) : shiftToward(h, 55, k * shift * 2);
      const S = clamp(s * (k < 0 ? 1 - k * 0.5 : 1 - k * 0.6), 0, 1);
      out.push(Col.fromHsl([H, S, L]).map(Math.round));
    }
    return out;
  }
};
function shiftToward(h, target, amt) { let d = ((target - h + 540) % 360) - 180; return h + clamp(d, -Math.abs(amt), Math.abs(amt)); }
