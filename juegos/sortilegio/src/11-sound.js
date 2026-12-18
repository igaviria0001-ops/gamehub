/* =========================================================================
   SONIDO — todo sintetizado. Un sonido por elemento (rugido del fuego,
   chapoteo, silbido del viento, golpe sordo de piedra, crujido de raíces,
   estallido del rayo), más fusiones, golpes, esquives, fuentes y rondas.
   ========================================================================= */
const Sound = (() => {
  let ac = null, master = null, sfx = null, noiseBuf = null, on = Store.get('sound', true), lastT = {}; const EPIC = {};
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = on ? 1 : 0;
      // todo más fuerte: compresor suave, ganancia de compensación (+8 dB) y un limitador al final para que nunca se rompa
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -22; comp.knee.value = 10; comp.ratio.value = 3.5; comp.attack.value = 0.006; comp.release.value = 0.22;
      const make = ac.createGain(); make.gain.value = 2.5;
      const lim = ac.createDynamicsCompressor(); lim.threshold.value = -2.5; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.12;
      master.connect(comp); comp.connect(make); make.connect(lim); lim.connect(ac.destination);
      sfx = ac.createGain(); sfx.gain.value = 1.15; sfx.connect(master);
      const len = ac.sampleRate * 2; noiseBuf = ac.createBuffer(1, len, ac.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { ac = null; }
    if (ac && typeof Music !== 'undefined') Music.start(ac, master);
  }
  function setOn(v) { on = !!v; Store.set('sound', on); if (master) master.gain.value = on ? 1 : 0; }
  function noise(freq, q, dur, vol, type = 'bandpass', sweep = 1, delay = 0, attack = 0.01) {
    if (!ac || !on) return;
    const t = ac.currentTime + delay, src = ac.createBufferSource(); src.buffer = noiseBuf;
    const f = ac.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, freq * sweep), t + dur);
    const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(sfx); src.start(t, Math.random()); src.stop(t + dur + 0.05);
  }
  function tone(freq, dur, vol, type = 'sine', to = null, delay = 0, attack = 0.008) {
    if (!ac || !on) return;
    const t = ac.currentTime + delay, o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(sfx); o.start(t); o.stop(t + dur + 0.05);
  }
  const chime = (notes, gap = 0.06, vol = 0.06, type = 'triangle') => notes.forEach((f, i) => tone(f, 0.25, vol, type, null, i * gap));
  // hechizo por elemento (q = qué tan grande)
  function cast(el, q = 1) {
    switch (el) {
      case 'fire': noise(900, 0.7, 0.35 * q, 0.22, 'lowpass', 2.5, 0, 0.03); noise(2500, 1, 0.15, 0.06, 'bandpass', 0.5); break;
      case 'water': noise(1200, 2, 0.22 * q, 0.16, 'bandpass', 0.4); tone(600, 0.12, 0.05, 'sine', 300); break;
      case 'wind': noise(800, 1.5, 0.35 * q, 0.2, 'bandpass', 3, 0, 0.05); break;
      case 'earth': tone(120, 0.25 * q, 0.28, 'sine', 60); noise(400, 1, 0.18, 0.18, 'lowpass', 0.5); break;
      case 'plant': noise(2600, 4, 0.12, 0.08, 'bandpass', 0.7); tone(330, 0.15, 0.05, 'triangle', 500); noise(1400, 6, 0.2, 0.05, 'bandpass', 1.3, 0.05); break;
      case 'bolt': noise(5000, 0.5, 0.08, 0.2, 'highpass'); tone(1800, 0.06, 0.06, 'square', 200); break;
      case 'light': tone(1400, 0.16 * q, 0.07, 'sine', 2300); tone(2093, 0.22 * q, 0.04, 'triangle', 2637, 0.03); noise(6000, 2, 0.1, 0.05, 'highpass'); break;
      case 'shadow': tone(150, 0.3 * q, 0.16, 'sawtooth', 70); noise(500, 1.2, 0.3 * q, 0.12, 'lowpass', 0.4); tone(311, 0.25, 0.04, 'sine', 233, 0.05); break;
    }
  }
  // sonidos del Mundo 3 (pergamino, estaciones, criaturas japonesas)
  const SFX3 = {
    season(e) { noise(700, 0.8, 0.9, 0.16, 'bandpass', 3, 0, 0.2); const N = { spring: [784, 988, 1175], summer: [523, 659, 784], autumn: [440, 523, 659], winter: [1047, 1319, 1568] }[e.s] || [659]; chime(N, 0.09, 0.05, 'sine'); },
    toriiClean() { chime([1047, 1319, 1568, 2093], 0.07, 0.06, 'sine'); noise(7000, 1, 0.5, 0.05, 'highpass', 0.6); },
    toriiSolo(e) { SFX3.season(e); tone(196, 0.5, 0.08, 'sine'); },
    inkSplash() { noise(400, 0.8, 0.5, 0.3, 'lowpass', 0.3); tone(110, 0.6, 0.2, 'sawtooth', 40); noise(1500, 1.5, 0.3, 0.1, 'bandpass', 0.4, 0.1); },
    w3seal() { chime([523, 784, 1047, 1568, 2093], 0.08, 0.07, 'triangle'); tone(262, 0.8, 0.08, 'sine'); },
    farolOut() { noise(2400, 1.2, 0.5, 0.12, 'highpass', 0.4); tone(330, 0.4, 0.05, 'sine', 160); },
    brazierLit() { noise(900, 0.7, 0.4, 0.2, 'lowpass', 2.5, 0, 0.03); chime([392, 494, 587], 0.06, 0.04, 'sine'); },
    yoroiWake() { tone(70, 0.5, 0.3, 'sawtooth', 50); noise(600, 2, 0.4, 0.15, 'bandpass', 0.5); for (let k = 0; k < 3; k++) noise(3000, 6, 0.05, 0.08, 'bandpass', 1, 0.1 + k * 0.08); },
    yukiBlink() { noise(5000, 1, 0.6, 0.08, 'highpass', 0.3); tone(1568, 0.5, 0.03, 'sine', 784); },
    tenguCut() { noise(2500, 3, 0.15, 0.15, 'bandpass', 0.4); tone(880, 0.15, 0.06, 'square', 220); },
    gust3() { noise(500, 0.9, 2.4, 0.2, 'bandpass', 2.4, 0, 0.5); noise(1600, 1.4, 2, 0.07, 'bandpass', 0.6, 0.3, 0.4); },
    bigGust() { noise(300, 0.7, 4, 0.35, 'bandpass', 3, 0, 0.6); tone(55, 3, 0.2, 'sine', 40); },
    stallBurn() { noise(1200, 0.6, 0.9, 0.22, 'lowpass', 2.5, 0, 0.05); noise(4000, 2, 0.4, 0.06, 'bandpass', 0.6, 0.1); },
    ropeCut() { noise(2000, 3, 0.1, 0.14, 'bandpass', 0.5); tone(90, 0.8, 0.3, 'sine', 40, 0.3); noise(400, 0.6, 0.8, 0.25, 'lowpass', 0.4, 0.35); },
    grow() { noise(2600, 4, 0.3, 0.08, 'bandpass', 0.7); chime([392, 523, 659, 784], 0.07, 0.04, 'triangle'); },
    firework(e) { const d = 0.1 + Math.random() * 0.2; noise(5000, 0.6, 0.06, 0.04, 'highpass', 1, 0); tone(70, 0.6, 0.12, 'sine', 35, d); noise(900, 0.5, 0.9, 0.12, 'lowpass', 0.3, d); for (let k = 0; k < 5; k++) noise(6000, 4, 0.04, 0.03, 'bandpass', 1, d + 0.2 + Math.random() * 0.5); },
  };
  function play(name, e = {}) {
    if (!ac || !on) return;
    const now = ac.currentTime; if (lastT[name] && now - lastT[name] < 0.03) return; lastT[name] = now;
    if (EPIC[name]) { try { if (EPIC[name](e, ac, master) === 'solo') return; } catch (er) { /* sigue con el de siempre */ } } // capa de orquesta (11j-epico.js)
    switch (name) {
      case 'hurt': tone(220, 0.12, 0.12, 'triangle', 110); noise(1800, 1, 0.08, 0.1, 'bandpass'); break;
      case 'boom': tone(80, 0.6, 0.45, 'sine', 30); noise(800, 0.5, 0.7, 0.4, 'lowpass', 0.2); break;
      case 'thunder': noise(3000, 0.3, 0.12, 0.3, 'highpass'); tone(60, e.big ? 0.9 : 0.4, e.big ? 0.4 : 0.15, 'sine', 30); noise(300, 0.6, e.big ? 1.1 : 0.4, e.big ? 0.3 : 0.12, 'lowpass', 0.3, 0.05); break;
      case 'down': tone(180, 1.2, 0.3, 'triangle', 40); noise(500, 0.5, 1.2, 0.3, 'lowpass', 0.2); chime([659, 523, 392, 330], 0.12, 0.05, 'sine'); break;
      case 'dash': noise(1500, 1, 0.16, 0.12, 'bandpass', 2.2, 0, 0.02); break;
      case 'graze': tone(1320, 0.12, 0.05, 'triangle', 1760); break;
      case 'absorb': chime([392, 523, 659, 784], 0.05, 0.05, 'sine'); noise(1200, 3, 0.4, 0.06, 'bandpass', 2); break;
      case 'deny': tone(180, 0.08, 0.06, 'square'); break;
      case 'fusion': tone(220, 0.5, 0.1, 'sawtooth', 440); tone(330, 0.5, 0.06, 'triangle', 660); noise(2000, 0.8, 0.4, 0.1, 'bandpass', 0.4); break;
      case 'granStart': tone(110, 1.0, 0.16, 'sawtooth', 440, 0, 0.6); tone(220, 1.0, 0.1, 'triangle', 880, 0.05, 0.6); noise(1800, 0.7, 1.0, 0.12, 'bandpass', 3, 0, 0.7); chime([392, 494, 587, 784], 0.16, 0.05, 'sine'); break;
      case 'gran': chime([523, 659, 784, 1047, 1319, 1568], 0.05, 0.1, 'triangle'); tone(70, 1.6, 0.5, 'sine', 30); tone(110, 1.4, 0.3, 'sawtooth', 55); noise(600, 0.5, 1.4, 0.32, 'lowpass', 0.3); noise(4000, 1, 0.5, 0.15, 'highpass', 0.5); break;
      case 'embReady': chime([784, 988, 1175], 0.07, 0.06, 'sine'); break;
      case 'combo': chime(e.n ? [659, 880] : [659, 880, 1109], 0.06, 0.06, 'triangle'); break;
      case 'freeze': noise(6000, 2, 0.4, 0.1, 'bandpass', 0.5); tone(1800, 0.3, 0.04, 'sine', 2600); break;
      case 'shatter': noise(5000, 1, 0.3, 0.16, 'highpass'); chime([2093, 1760, 2349], 0.03, 0.04, 'sine'); break;
      case 'wall': tone(90, 0.4, 0.3, 'sine', 50); noise(300, 0.7, 0.4, 0.25, 'lowpass', 0.4); break;
      case 'wallBreak': noise(500, 0.6, 0.4, 0.25, 'lowpass', 0.3); tone(100, 0.2, 0.2, 'sine', 50); break;
      case 'electrify': noise(4000, 0.8, 0.5, 0.12, 'bandpass', 0.6); break;
      case 'reflect': tone(900, 0.12, 0.08, 'triangle', 1800); noise(2000, 1.5, 0.12, 0.08, 'bandpass', 2); break;
      case 'clash': noise(2500, 1, 0.12, 0.12, 'bandpass', 0.5); tone(400, 0.08, 0.06, 'square', 200); break;
      case 'steam': noise(4000, 0.5, 0.5, 0.08, 'highpass', 0.6, 0, 0.05); break;
      case 'beam': tone(160, 0.5, 0.3, 'sawtooth', 80); noise(1500, 0.4, 0.5, 0.25, 'bandpass', 0.5); break;
      case 'tzap': noise(5000, 1, 0.05, 0.06, 'highpass'); break;
      case 'bounce': tone(1400, 0.05, 0.05, 'square', 900); break;
      case 'round': chime([392, 494, 587], 0.1, 0.06, 'triangle'); break;
      case 'go': chime([523, 784], 0.08, 0.1, 'triangle'); noise(800, 0.6, 0.4, 0.1, 'bandpass', 3); break;
      case 'count': tone(660, 0.1, 0.06, 'triangle'); break;
      case 'roundWin': chime([523, 659, 784], 0.1, 0.08, 'triangle'); break;
      case 'matchWin': chime([523, 659, 784, 1047, 784, 1047], 0.12, 0.09, 'triangle'); break;
      case 'mist': tone(110, 1.6, 0.18, 'sawtooth', 98); noise(400, 2, 1.6, 0.08, 'bandpass', 0.6, 0, 0.4); break;
      case 'select': tone(660, 0.08, 0.05, 'triangle', 880); break;
      case 'ray': if (e && e.small) { tone(1760, 0.1, 0.035, 'sine', 2637); break; } tone(880, 0.35, 0.1, 'sawtooth', 1760); tone(1320, 0.4, 0.07, 'sine', 2637); noise(5000, 0.6, 0.3, 0.1, 'highpass'); break;
      case 'blink': noise(900, 0.8, 0.22, 0.2, 'bandpass', 0.25); tone(420, 0.2, 0.1, 'sine', 90); tone(90, 0.3, 0.14, 'sine', 180, 0.12); break;
      case 'mirage': chime([1568, 2093, 1568, 2637], 0.05, 0.05, 'sine'); noise(3000, 2, 0.4, 0.05, 'bandpass', 2); break;
      case 'decoyPop': chime([2637, 2093], 0.04, 0.06, 'triangle'); noise(6000, 1, 0.12, 0.08, 'highpass'); break;
      case 'wispGo': tone(520, 0.25, 0.07, 'sine', 1040); noise(2000, 2, 0.2, 0.05, 'bandpass', 2); break;
      case 'bossWarn': tone(196, 0.35, 0.12, 'sawtooth', 247); tone(98, 0.4, 0.14, 'sine', 123); break;
      case 'bossExposed': chime([523, 784, 1047, 1568], 0.07, 0.09, 'triangle'); noise(2500, 0.8, 0.5, 0.12, 'bandpass', 2); break;
      case 'retarget': tone(1180, 0.05, 0.035, 'triangle', 1560); tone(1560, 0.05, 0.025, 'sine', 1760, 0.04); break;
      case 'back': tone(520, 0.08, 0.05, 'triangle', 390); break;
      case 'blizzard': noise(5000, 0.8, 0.6, 0.12, 'highpass'); noise(1400, 1.2, 0.5, 0.08, 'bandpass', 0.6); chime([2093, 2637, 3136], 0.05, 0.04, 'sine', 0.12); break;
      case 'podHop': tone(300, 0.18, 0.06, 'triangle', 700); noise(1500, 1, 0.15, 0.05, 'bandpass', 1); break;
      case 'sunForm': tone(220, 0.6, 0.07, 'sawtooth', 660); tone(440, 0.6, 0.05, 'sine', 1320, 0.05); noise(1800, 0.8, 0.6, 0.05, 'bandpass', 1.8); break;
      case 'sunBlast': chime([1568, 2093, 2637], 0.08, 0.03, 'sine'); tone(70, 0.9, 0.3, 'sine', 35); noise(1400, 0.6, 0.8, 0.12, 'lowpass', 0.25); break;
      case 'bossRage': tone(70, 1.3, 0.34, 'sawtooth', 38); tone(140, 1.0, 0.14, 'square', 70, 0.05); noise(300, 0.5, 1.3, 0.3, 'lowpass', 0.4); break;
      case 'thornLine': noise(500, 0.9, 0.55, 0.16, 'bandpass', 2.2); tone(120, 0.4, 0.12, 'sawtooth', 60); for (let k = 0; k < 4; k++) noise(2500, 3, 0.05, 0.06, 'highpass', 1, 0.08 + k * 0.07); break;
      case 'moonThrow': noise(1600, 1.4, 0.5, 0.07, 'bandpass', 1.8); chime([1319, 1760], 0.06, 0.05, 'sine'); break;
      case 'moonFlip': tone(880, 0.3, 0.06, 'sine', 330); tone(110, 0.35, 0.1, 'triangle', 82); noise(500, 1, 0.3, 0.05, 'bandpass', 0.5); break;
      case 'moonCatch': chime([2093, 1568], 0.04, 0.05, 'sine'); break;
      case 'cometGo': noise(900, 1.2, 0.45, 0.12, 'bandpass', 3); tone(520, 0.35, 0.07, 'sine', 1760); break;
      case 'cometBurst': chime([1568, 2349, 3136], 0.06, 0.03, 'sine'); tone(90, 0.5, 0.18, 'sine', 45); noise(2200, 0.8, 0.4, 0.08, 'lowpass', 0.3); break;
      case 'mawSpit': tone(70, 0.5, 0.3, 'sine', 140); noise(400, 0.8, 0.45, 0.25, 'lowpass', 1.6); tone(260, 0.2, 0.08, 'sawtooth', 520, 0.05); break;
      case 'mawMiss': noise(300, 0.7, 0.4, 0.12, 'lowpass', 0.4); tone(90, 0.3, 0.1, 'sine', 50); break;
      case 'crows': for (let k = 0; k < 3; k++) { tone(900 - k * 120, 0.12, 0.05, 'sawtooth', 600 - k * 80, k * 0.09); } noise(2500, 1.2, 0.35, 0.08, 'bandpass', 1.5); break;
      case 'lotusOpen': chime([523, 659, 784, 1047], 0.09, 0.06, 'sine'); noise(1200, 0.8, 0.5, 0.05, 'bandpass', 0.6); break;
      case 'lotusPulse': tone(392, 0.35, 0.06, 'sine', 523); noise(900, 1, 0.3, 0.05, 'bandpass', 0.8); break;
      case 'lotusEnd': chime([1047, 784, 659, 523], 0.07, 0.07, 'triangle'); tone(130, 0.4, 0.12, 'sine', 98); break;
      case 'fall': tone(500, 0.6, 0.12, 'sine', 80); break;
      case 'counter': chime([1319, 1760, 2093], 0.04, 0.09, 'triangle'); noise(3000, 1, 0.25, 0.15, 'bandpass', 2); tone(220, 0.4, 0.12, 'sawtooth', 880); break;
      case 'ram': tone(140, 0.2, 0.3, 'sine', 60); noise(900, 0.8, 0.15, 0.2, 'bandpass', 0.5); break;
      case 'rune': chime([784, 988, 1175, 1568], 0.06, 0.08, 'triangle'); break;
      case 'runeSpawn': chime([523, 659], 0.12, 0.05, 'sine'); break;
      case 'shieldHit': tone(1600, 0.12, 0.06, 'sine', 2400); break;
      case 'bushGone': noise(600, 0.5, 0.5, 0.1, 'lowpass', 0.4); break;
      // tierra 3.0
      case 'teslaOn': tone(110, 0.5, 0.12, 'sawtooth', 220); noise(5200, 0.7, 0.5, 0.14, 'highpass'); tone(60, 0.4, 0.16, 'square', 60, 0.02); break;
      case 'cageShut': chime([1568, 2093, 2637, 3136], 0.025, 0.07, 'sine'); tone(140, 0.3, 0.2, 'sine', 70); noise(4000, 1.5, 0.2, 0.1, 'highpass'); break;
      case 'cageBurst': noise(6000, 0.8, 0.45, 0.22, 'highpass'); chime([2637, 2093, 1760, 1319], 0.03, 0.06, 'triangle'); tone(90, 0.5, 0.3, 'sine', 40); break;
      case 'mawOpen': tone(55, 0.9, 0.45, 'sine', 28); noise(260, 0.6, 0.8, 0.35, 'lowpass', 0.3); tone(180, 0.25, 0.12, 'sawtooth', 60, 0.05); break;
      case 'sandstorm': noise(700, 0.8, 1.1, 0.3, 'bandpass', 2.5, 0, 0.15); tone(90, 0.6, 0.18, 'sine', 50); break;
      case 'beat': tone(62, 0.12, 0.22, 'sine', 45); tone(58, 0.12, 0.16, 'sine', 42, 0.17); break;
      case 'vs': noise(900, 0.6, 0.5, 0.18, 'bandpass', 3, 0, 0.05); tone(70, 1.1, 0.42, 'sine', 32, 0.42); noise(500, 0.5, 1, 0.28, 'lowpass', 0.3, 0.42); chime([392, 523, 784, 1047], 0.08, 0.07, 'triangle'); break;
    }
  }
  // la voz de un mago (en línea también: cada aparato la arma con los eventos que llegan)
  function onEvent(G, e) {
    if (typeof Voice !== 'undefined' && Voice.on && e.who >= 0 && G && !G.attract) { const m = G.mages && G.mages[e.who], c = m && m.cid; if (c) { if (e.type === 'cast' && e.fusion && !e.gran && Math.random() < 0.45) Voice.shout(c, 'fusion'); else if (e.type === 'granStart') Voice.shout(c, 'gran'); else if (e.type === 'down') Voice.shout(c, 'fall'); else if (e.type === 'matchWin') Voice.shout(c, 'win'); } }
    if (e.type === 'say' && typeof Voice !== 'undefined' && G && !G.attract) Voice.say(e.who, e.text);
    if (typeof ArtW3 !== 'undefined' && G && !G.attract) ArtW3.onEvent(G, e);
    if (!ac || !on) return;
    if (SFX3[e.type]) return SFX3[e.type](e);
    switch (e.type) {
      case 'cast': if (e.fusion === 'wind+earth') play('sandstorm'); if (e.fusion) play('fusion'); else cast(e.el, e.level === 2 ? 1.6 : 1); if (e.fusion) cast(e.fusion.split('+')[1], 1.3); break;
      case 'hurt': if (!e.dot) play('hurt'); break;
      case 'boom': play('boom'); break; case 'thunder': play('thunder', e); break; case 'down': play('down'); break; case 'dash': play('dash'); break;
      case 'absorb': play('absorb'); break; case 'gran': play('gran'); break; case 'granStart': play('granStart'); break; case 'embReady': play('embReady'); break;
      case 'combo': play(e.key === 'porunpelo' ? 'graze' : 'combo', e); break; case 'freeze': play('freeze'); break; case 'shatter': play('shatter'); break;
      case 'wall': play('wall'); break; case 'wallBreak': play('wallBreak'); break; case 'electrify': play('electrify'); break; case 'reflect': play('reflect'); break;
      case 'clash': play(e.kind === 'vapor' ? 'steam' : 'clash'); break; case 'beam': play('beam'); break; case 'tzap': play('tzap'); break; case 'bounce': play('bounce'); break;
      case 'round': play('round'); break; case 'go': play('go'); break; case 'roundWin': play('roundWin'); break; case 'matchWin': play('matchWin'); break; case 'mist': play('mist'); break;
      case 'teslaOn': case 'cageShut': case 'cageBurst': case 'mawOpen': case 'lotusOpen': case 'lotusPulse': case 'lotusEnd': case 'crows': case 'blizzard': case 'podHop': case 'sunForm': case 'sunBlast': case 'bossRage': case 'thornLine': case 'moonThrow': case 'moonFlip': case 'moonCatch': case 'cometGo': case 'cometBurst': case 'mawSpit': case 'mawMiss': play(e.type); break;
      case 'fall': play('fall'); break; case 'counter': play('counter'); break; case 'ram': play('ram'); break; case 'rune': play('rune'); break; case 'runeSpawn': play('runeSpawn'); break; case 'shieldHit': play('shieldHit'); break; case 'arenaEvent': play('mist'); break; case 'statueShot': cast('earth', 1.4); break; case 'bushGone': play('bushGone'); break; case 'quake': play('boom'); break; case 'intro': play('vs'); break; case 'retarget': if (!G.attract) play('retarget'); break; case 'ray': play('ray', e); break; case 'blink': play('blink'); break; case 'mirage': play('mirage'); break; case 'decoyPop': play('decoyPop'); break; case 'wispGo': play('wispGo'); break; case 'bossWarn': play('bossWarn'); break; case 'bossExposed': play('bossExposed'); break;
    }
  }
  return { init, play, onEvent, setOn, EPIC, get on() { return on; }, get ac() { return ac; }, get master() { return master; } };
})();
