// el sonido nuevo: node test/sonido.js → volumen de la música sintetizada vs. la orquesta grabada (por estilo y capa),
// que todas las voces y gritos se decodifiquen, y una partida corta sin errores. Deja WAV en test/shots/son-*.wav
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')));
  await p.goto('file://' + path.resolve(__dirname, 'index.html')); await p.waitForTimeout(600);
  const R = await p.evaluate(async (ESTILOS) => {
    const out = {}, SR = 44100, sleep = ms => new Promise(r => setTimeout(r, ms));
    const wav = (L, Rr) => { const n = L.length, buf = new ArrayBuffer(44 + n * 4), v = new DataView(buf), w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); }; w(0, 'RIFF'); v.setUint32(4, 36 + n * 4, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, SR, true); v.setUint32(28, SR * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 4, true); for (let i = 0; i < n; i++) { v.setInt16(44 + i * 4, Math.max(-1, Math.min(1, L[i])) * 32767, true); v.setInt16(46 + i * 4, Math.max(-1, Math.min(1, Rr[i])) * 32767, true); } let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
    async function render(name, L, secs, grab) {
      const oc = new OfflineAudioContext(2, SR * secs, SR), o = oc.createGain(); o.gain.value = 0.66; o.connect(oc.destination); const nb = oc.createBuffer(1, SR, SR); const d = nb.getChannelData(0); for (let i = 0; i < SR; i++) d[i] = Math.random() * 2 - 1;
      if (grab) { Orq.load(oc); Orq.want(Object.keys(ORQ_DATOS)); for (let k = 0; k < 200 && !Object.keys(ORQ_DATOS).every(Orq.has); k++) await sleep(25); }
      const S = Music.EXT[name]; let t = 0.05, st = 0; while (t < secs - 1) { const A = { ac: oc, out: o, noise: nb, mtof: m => 440 * Math.pow(2, (m - 69) / 12), step: st, level: L, E8: S.e8 }; const k = S.step(A, t, st, L) || 1; st++; t += S.e8 * k; }
      const buf = await oc.startRendering(), a = buf.getChannelData(0), c = buf.getChannelData(1); let s = 0, pk = 0; for (let i = 0; i < a.length; i++) { s += a[i] * a[i]; pk = Math.max(pk, Math.abs(a[i])); }
      return { rms: +(10 * Math.log10(s / a.length + 1e-12)).toFixed(1), pk: +(20 * Math.log10(pk + 1e-9)).toFixed(1), wav: grab ? wav(a, c) : null };
    }
    out.estilos = {}; for (const [n, L] of ESTILOS) { const a = await render(n, L, 12, false), g = await render(n, L, 12, true); out.estilos[n + ' L' + L] = { sint: [a.rms, a.pk], orq: [g.rms, g.pk] }; out['wav_' + n + L] = g.wav; }
    // voces y gritos: que todos se decodifiquen
    const oc = new OfflineAudioContext(1, SR, SR), dec = s => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return oc.decodeAudioData(u.buffer); };
    let okV = 0, malV = []; for (const k in VOZ_DATOS) { try { const bb = await dec(VOZ_DATOS[k][1]); if (Math.abs(bb.duration - VOZ_DATOS[k][0]) < 0.25) okV++; else malV.push(k + ' ' + bb.duration); } catch (e) { malV.push(k); } }
    let okG = 0, malG = 0; for (const r in VOZ_GRITOS) for (const kk in VOZ_GRITOS[r]) for (const c of VOZ_GRITOS[r][kk]) { try { await dec(c[1]); okG++; } catch (e) { malG++; } }
    out.voces = { ok: okV, mal: malV.slice(0, 5), gritosOk: okG, gritosMal: malG };
    return out; }, [['medusa', 0], ['medusa', 2], ['medusa', 3], ['cnosos', 2], ['talos', 3], ['bamboo', 2], ['himeji', 3], ['cielo', 2]]).catch(e => ({ error: e.message }));
  fs.mkdirSync(path.join(__dirname, 'shots'), { recursive: true });
  for (const k in R) if (k.startsWith('wav_') && R[k]) { fs.writeFileSync(path.join(__dirname, 'shots', 'son-' + k.slice(4) + '.wav'), Buffer.from(R[k], 'base64')); delete R[k]; }
  console.log(JSON.stringify(R, null, 1));
  // partida corta con sonido de verdad (Medusa y un duelo): sin errores, y la orquesta suena
  const vivo = await p.evaluate(async () => { Sound.init(); const sleep = ms => new Promise(r => setTimeout(r, ms)), lv = Camp.LEVELS.findIndex(l => l.id === 'c32'); Game.start('camp', 2, { level: lv, chars: ['candela', 'tenaro'] }); UI.show(null, false); await sleep(5000); const a = Orq.vivas; Game.start('duel', 2, { chars: ['candela', 'yuma'] }); UI.show(null, false); await sleep(4000); Voice.shout('candela', 'fusion'); Voice.shout('tenaro', 'gran'); Sound.play('gran'); Sound.play('matchWin'); await sleep(1500); return { medusa: a, duelo: Orq.vivas, estilo: Music.style }; });
  console.log('VIVO', JSON.stringify(vivo)); console.log('ERR', errs.slice(0, 5).join(' | ') || 'ninguno'); await b.close(); })();
