#!/usr/bin/env python3
"""
Arma src/11h-voces-datos.js: las VOCES HABLADAS de todo el juego (no sintetizadas por formantes).
· Las frases de las cinemáticas y de los niveles (tools/voces-lineas.json: quién, frase del subtítulo
  en español y la misma frase en griego) se dicen en GRIEGO —«lengua mitológica»— con la voz neuronal
  libre de Piper (el-gr-rapunzelina) y cada personaje se transforma a su medida con WORLD (pyworld),
  que separa el tono, el timbre y el aire de la voz: dioses graves y enormes, la serpiente de ocho
  cabezas con ocho voces, el Borrón con un eco al revés, la mujer de las nieves casi un susurro...
· Los GRITOS de los magos (al fundir, el Gran Sortilegio, al recibir un golpe, al caer, al ganar y al
  esquivar) con dos voces de Piper que no se enredan con frases cortas (en-us-ryan-high y
  en-us-lessac-medium), en cuatro registros (grave, hombre, mujer, aguda).
Uso (necesita internet a github.com, ffmpeg y: pip install piper-tts pyworld scipy):
  python3 juegos/sortilegio/tools/voces.py
Ojo: Piper inventa sonidos con oraciones de UNA palabra; por eso las frases griegas no son de una sola
palabra ni usan «…» (no hace pausa). Si una frase sale rara (sílabas por segundo fuera de rango), para.
"""
import os, re, sys, json, base64, subprocess, tarfile, urllib.request, numpy as np, pyworld as pw
from scipy.io import wavfile
from scipy.signal import resample_poly, butter, sosfilt
AQUI = os.path.dirname(os.path.abspath(__file__)); CACHE = os.path.join(os.path.expanduser('~'), '.cache', 'voces'); os.makedirs(CACHE, exist_ok=True)
REL = 'https://github.com/rhasspy/piper/releases/download/v0.0.2/'
def modelo(nombre, sub=''):
  d = os.path.join(CACHE, sub); os.makedirs(d, exist_ok=True); f = os.path.join(d, nombre + '.onnx')
  if not os.path.exists(f):
    t = os.path.join(d, 'tmp.tgz'); urllib.request.urlretrieve(REL + 'voice-' + nombre + '.tar.gz', t)
    with tarfile.open(t) as z: z.extractall(d)
    os.remove(t)
  return f
SR = 22050
from piper_tts import PiperVoice, SynthesisConfig
VOCES = {}
def voz(f):
  if f not in VOCES: VOCES[f] = PiperVoice.load(f)
  return VOCES[f]
def tts1(f, txt, ls, pausa):
  v = voz(f); cfg = SynthesisConfig(length_scale=ls, noise_scale=0.6, noise_w_scale=0.7); partes, peor = [], 99
  fon = v.phonemize(txt)
  for i, ch in enumerate(v.synthesize(txt, syn_config=cfg)):
    a = ch.audio_float_array.astype(np.float64); sr = ch.sample_rate; voc = sum(1 for p in (fon[i] if i < len(fon) else []) if p in 'aeiouəɪʊɛɔæʌɑ')
    peor = min(peor, voc / (len(a) / sr)) if voc >= 3 else peor; partes += [a, np.zeros(int(sr * pausa))]
  return resample_poly(np.concatenate(partes[:-1]), SR, sr), peor
def tts(f, txt, ls, pausa=0.22):
  # Piper a veces se va por las ramas con oraciones cortas: se mide cada oración y, si alguna sale rara, se junta todo en una sola
  a, vel = tts1(f, txt, ls, pausa)
  if vel < 3.4:
    t2 = re.sub(r'[!.;]\s+(?=\S)', ', ', txt).replace('!', '.'); a, vel = tts1(f, t2, ls, pausa)
  return a, vel
def eq(a, lo=None, hi=None, o=2):
  if lo: a = sosfilt(butter(o, lo, 'highpass', fs=SR, output='sos'), a)
  if hi: a = sosfilt(butter(o, hi, 'lowpass', fs=SR, output='sos'), a)
  return a
def warp(sp, k):  # k > 1: formantes más abajo (garganta más grande)
  n = sp.shape[1]; src = np.clip(np.arange(n) * k, 0, n - 1); i0 = np.floor(src).astype(int); i1 = np.minimum(i0 + 1, n - 1); f = src - i0
  return np.ascontiguousarray(sp[:, i0] * (1 - f) + sp[:, i1] * f)
def world(a):
  a = np.ascontiguousarray(a, dtype=np.float64); f0, t = pw.harvest(a, SR, f0_floor=70, f0_ceil=600, frame_period=5); return f0, pw.cheaptrick(a, f0, t, SR), pw.d4c(a, f0, t, SR)
def syn(f0, sp, ap, k=1.0, w=1.0):
  f = np.ascontiguousarray(f0 * k); return pw.synthesize(f, warp(sp, w) if w != 1 else sp, ap, SR, 5)
def mezcla(*capas):
  n = min(len(c) for c, _ in capas); return sum(c[:n] * g for c, g in capas)
# cómo suena cada uno: capas (tono ×, garganta ×, volumen) + aire (susurro) + sombra una octava abajo + aspereza + al revés
PERFIL = {
  'ariadna': dict(ls=1.05),
  'sumi':    dict(ls=0.97, capas=[(1.14, 0.93, 1)], aire=0.12),
  'kitsune': dict(ls=1.05, capas=[(1.06, 0.96, 1), (1.075, 0.95, 0.45)], aire=0.18),
  'yukionna':dict(ls=1.2, capas=[(1.02, 0.96, 0.5)], aire=0.95),
  'raijin':  dict(ls=1.1, capas=[(0.5, 1.32, 1), (0.505, 1.3, 0.4)], sub=0.35, aire=0.25, asp=2.0),
  'fujin':   dict(ls=1.1, capas=[(0.58, 1.24, 1)], sub=0.12, aire=0.85, asp=1.3),
  'orochi':  dict(ls=1.2, capas=[(0.48, 1.34, 1), (0.62, 1.22, 0.6), (0.8, 1.1, 0.4)], aire=0.5, asp=2.2),
  'borron':  dict(ls=1.12, capas=[(0.55, 1.28, 1)], aire=0.4, reves=0.38, asp=1.4),
  'cronos':  dict(ls=1.3, capas=[(0.46, 1.38, 1), (0.465, 1.36, 0.4)], sub=0.4, aire=0.3, asp=1.8),
  'medusa':  dict(ls=1.25, capas=[(0.82, 1.12, 1), (0.827, 1.1, 0.5)], sub=0.3, aire=0.55, asp=1.6),
  'medusaH': dict(ls=1.15, capas=[(0.98, 1.0, 1)], aire=0.22),
}
def proc(who, a):
  P = PERFIL[who]
  if 'capas' not in P: return eq(a, lo=90)
  f0, sp, ap = world(a); C = [(syn(f0, sp, ap, k, w), g) for k, w, g in P['capas']]
  d = int(0.021 * SR); C = [(c if i == 0 else np.pad(c, (d * i, 0)), g) for i, (c, g) in enumerate(C)]
  k0, w0 = P['capas'][0][:2]
  if P.get('sub'): C.append((eq(pw.synthesize(np.ascontiguousarray(f0 * k0 * 0.5), warp(sp, w0 * 1.1), np.minimum(1, ap + 0.15), SR, 5), hi=900), P['sub']))
  if P.get('aire'): C.append((eq(pw.synthesize(np.zeros_like(f0), warp(sp, max(0.9, w0 * 0.95)), ap, SR, 5), lo=2200), P['aire']))
  y = mezcla(*C)
  if P.get('reves'): y = y + y[::-1] * P['reves']
  if P.get('asp'): y = np.tanh(y * P['asp']) / P['asp']
  return eq(y, lo=60)
def mp3(a, br):
  return subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', br, '-f', 'mp3', '-'], input=a.astype(np.float64).tobytes(), capture_output=True, check=True).stdout
def recorta(a, cola=0.12):
  e = np.abs(a) > 0.01 * np.abs(a).max(); i0 = max(0, np.argmax(e) - int(0.03 * SR)); i1 = len(a) - max(0, np.argmax(e[::-1]) - int(cola * SR))
  a = a[i0:i1]; a = a / np.abs(a).max() * 0.89; a[:120] *= np.linspace(0, 1, 120); a[-600:] *= np.linspace(1, 0, 600); return a
EL = modelo('el-gr-rapunzelina-low')
datos, tam = {}, 0; os.makedirs(os.path.join(CACHE, 'wav'), exist_ok=True)
LINEAS = json.load(open(os.path.join(AQUI, 'voces-lineas.json')))
for i, (who, es, el) in enumerate(LINEAS):
  raw, vel = tts(EL, el, PERFIL[who]['ls'])
  if not 3.4 <= vel < 9.5: sys.exit(f'¡OJO! «{el}» salió raro: {vel:.1f} sílabas por segundo')
  a = recorta(proc(who, raw)); wavfile.write(os.path.join(CACHE, 'wav', f'{i:03d}-{who}.wav'), SR, (a * 32767).astype(np.int16))
  b = mp3(a, '24k' if 'capas' not in PERFIL[who] or who in ('sumi', 'medusaH', 'kitsune') else '32k'); tam += len(b); datos[who + '|' + es] = [round(len(a) / SR, 2), base64.b64encode(b).decode()]
  print(f'{i:3d} {who:8s} {len(a)/SR:4.1f} s {vel:4.1f} síl/s {len(b)/1024:5.1f} KB  {es[:60]}', file=sys.stderr)
print(f'FRASES: {len(LINEAS)} · {tam/1024:.0f} KB', file=sys.stderr)
# ---------- gritos de los magos: cuatro registros ----------
HOMBRE, MUJER = modelo('en-us-ryan-high', 'en'), modelo('en-us-lessac-medium', 'en')
GR = {'fusion': [('Hah!', 0.9), ('Hyah!', 0.9), ('Yah!', 0.9), ('Aera!', 0.95)], 'gran': [('Hyaaaah!', 1.5), ('Aeraaa!', 1.45), ('Haaa, hyah!', 1.2)],
      'hurt': [('Ugh!', 0.9), ('Agh!', 0.9), ('Uhh!', 0.95)], 'fall': [('Nooo!', 1.35), ('Aaah!', 1.3)], 'win': [('Ha ha!', 1.0), ('Aera!', 1.0), ('Neeki!', 1.0)], 'dash': [('Hup!', 0.85)]}
REG = {'MG': (HOMBRE, 0.8, 1.1), 'MM': (HOMBRE, 1.05, 1.0), 'FM': (MUJER, 1.08, 1.0), 'FA': (MUJER, 1.22, 0.94)}  # voz, tono ×, garganta ×
gritos, tg = {}, 0
for rg, (f, k, w) in REG.items():
  gritos[rg] = {}
  for kind, L in GR.items():
    gritos[rg][kind] = []
    for txt, ls in L:
      raw, _ = tts(f, txt, ls); f0, sp, ap = world(raw)
      # más esfuerzo: tono un poco más alto y que sube al principio, y un poco de aire
      n = len(f0); cont = 1 + 0.12 * np.exp(-np.arange(n) / max(1, n * 0.4)); y = mezcla((syn(f0 * cont, sp, ap, k, w), 1), (eq(pw.synthesize(np.zeros_like(f0), warp(sp, w), ap, SR, 5), lo=1800), 0.25))
      a = recorta(np.tanh(eq(y, lo=80) * 1.8) / 1.8, cola=0.06); b = mp3(a, '32k'); tg += len(b); gritos[rg][kind].append([round(len(a) / SR, 2), base64.b64encode(b).decode()])
print(f'GRITOS: {tg/1024:.0f} KB · TOTAL {(tam + tg)/1024:.0f} KB · {(tam + tg)*4/3/1024:.0f} KB en base64', file=sys.stderr)
dst = os.path.join(AQUI, '..', 'src', '11h-voces-datos.js')
with open(dst, 'w') as fo:
  fo.write('/* VOCES HABLADAS — archivo generado por tools/voces.py (no editar a mano).\n   Frases: Piper (voz neuronal griega) + WORLD para el timbre de cada personaje. Gritos: Piper (dos voces inglesas) en cuatro registros.\n   VOZ_DATOS: «quién|frase del subtítulo» → [segundos, MP3 en base64] · VOZ_GRITOS: registro → tipo → [[segundos, MP3], …]. */\n')
  fo.write('const VOZ_DATOS = ' + json.dumps(datos, ensure_ascii=False, separators=(',', ':')) + ';\n')
  fo.write('const VOZ_GRITOS = ' + json.dumps(gritos, separators=(',', ':')) + ';\n')
print('escrito', os.path.relpath(dst), file=sys.stderr)
