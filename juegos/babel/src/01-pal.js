/* =========================================================================
   PALETAS — una rampa por material (sombra fría y saturada → luz cálida).
   El pixel art se ve profesional cuando cada material tiene pocos tonos bien
   escogidos; el horneador lleva cada pixel al tono más cercano de su paleta.
   ========================================================================= */
const Pal = (() => {
  const R = {
    skin: Col.ramp('#b9764e', 6, { lo: 0.14, hi: 0.82 }),
    crimson: Col.ramp('#962538', 6, { lo: 0.08, hi: 0.7 }),
    skin2: Col.ramp('#a86a48', 6, { lo: 0.14, hi: 0.8 }),
    gold: Col.ramp('#dca23a', 7, { lo: 0.12, hi: 0.93, shift: 18 }),
    bronze: Col.ramp('#86562e', 6, { lo: 0.06, hi: 0.74 }),
    red: Col.ramp('#c3352c', 6, { lo: 0.1, hi: 0.78 }),
    lapis: Col.ramp('#2c55b0', 6, { lo: 0.08, hi: 0.8 }),
    leather: Col.ramp('#7b4b2c', 6, { lo: 0.08, hi: 0.66 }),
    capeJ1: Col.ramp('#f0b030', 7, { lo: 0.1, hi: 0.9 }),
    capeJ2: Col.ramp('#2f98ea', 7, { lo: 0.07, hi: 0.86 }),
    linen: Col.ramp('#d9ccad', 5, { lo: 0.25, hi: 0.94 }),
    steel: Col.ramp('#93a0b4', 6, { lo: 0.12, hi: 0.95, shift: 10 }),
    wood: Col.ramp('#8c5a2e', 5, { lo: 0.1, hi: 0.66 }),
    hair: Col.ramp('#3b2418', 4, { lo: 0.06, hi: 0.4 }),
    clay: Col.ramp('#c06a3c', 6, { lo: 0.1, hi: 0.78 }),
    teal: Col.ramp('#2e6f64', 6, { lo: 0.07, hi: 0.72 }),
    bone: Col.ramp('#e4d6b0', 5, { lo: 0.3, hi: 0.96 }),
    glow: [[255, 247, 214], [180, 232, 255], [120, 196, 255]],
    eye: [[20, 14, 22], [255, 255, 255]]
  };
  const set = (...names) => names.flatMap(n => R[n]);
  const c = (name, i) => Col.str(R[name][clamp(i, 0, R[name].length - 1)]);
  return { R, set, c };
})();
