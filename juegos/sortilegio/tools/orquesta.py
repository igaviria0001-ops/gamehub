#!/usr/bin/env python3
"""
Arma src/11f-orq-datos.js: las muestras de la ORQUESTA de Sortilegio (instrumentos de verdad).
Fuente: el banco MusyngKite (General MIDI, libre) del repositorio gleitz/midi-js-soundfonts en GitHub.
Cada nota se baja, se recorta, se pasa a mono, se iguala el volumen dentro de cada instrumento,
se le pone una salida suave y se guarda en MP3 (32 kHz, 40 kbps) en base64, para que el juego
siga siendo UN SOLO archivo HTML que anda sin conexión.
Uso:  python3 juegos/sortilegio/tools/orquesta.py   (necesita internet a raw.githubusercontent.com y ffmpeg)
"""
import os, sys, json, base64, subprocess, urllib.request, numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); CACHE = os.path.join(os.path.expanduser('~'), '.cache', 'orq'); os.makedirs(CACHE, exist_ok=True)
URL = 'https://raw.githubusercontent.com/gleitz/midi-js-soundfonts/gh-pages/MusyngKite/{}-mp3/{}.mp3'
NOM = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
def nombre(m): return NOM[m % 12] + str(m // 12 - 1)
SR = 32000
# instrumento del juego: (nombre GM, notas MIDI de las muestras, segundos que se guardan, desvanecer al final)
INST = {
  'coro':    ('choir_aahs',        [45, 50, 55, 60, 65, 70, 75], 2.4, 0.5),
  'oohs':    ('voice_oohs',        [69, 74, 79],                 2.4, 0.6),
  'cuerdas': ('string_ensemble_1', [38, 43, 48, 53, 58, 63, 68, 73], 2.2, 0.5),
  'trem':    ('tremolo_strings',   [50, 55, 60, 65, 70],         2.2, 0.5),
  'bajo':    ('contrabass',        [33, 38, 43, 48],             0.9, 0.3),
  'viola':   ('viola',             [50, 55, 60, 65],             0.7, 0.25),
  'trompa':  ('french_horn',       [50, 55, 60, 65, 70],         2.0, 0.45),
  'metal':   ('brass_section',     [45, 50, 55, 60],             1.4, 0.4),
  'trombon': ('trombone',          [38, 43, 48, 53],             1.8, 0.45),
  'timbal':  ('timpani',           [38, 45],                     1.6, 0.6),
  'taiko':   ('taiko_drum',        [36],                         1.4, 0.5),
  'arpa':    ('orchestral_harp',   [50, 55, 60, 65, 70, 75],     1.5, 0.6),
  'oboe':    ('oboe',              [62, 67, 72, 77],             1.6, 0.4),
  'golpe':   ('orchestra_hit',     [62],                         1.0, 0.3),
  'platillo':('reverse_cymbal',    [60],                         3.1, 0.15),
  'campana': ('tubular_bells',     [62],                         2.4, 0.9),
  # los de cada mundo
  'koto':    ('koto',              [50, 55, 60, 65, 70, 75],     1.6, 0.6),
  'shamisen':('shamisen',          [50, 55, 60, 65, 70],         0.9, 0.35),
  'shaku':   ('shakuhachi',        [62, 67, 72, 77],             1.6, 0.4),
  'flauta':  ('flute',             [72, 77, 82],                 1.4, 0.35),
  'quena':   ('pan_flute',         [64, 69, 74, 79],             1.4, 0.35),
  'marimba': ('marimba',           [60, 67, 74, 81],             1.0, 0.5),
  'guitarra':('acoustic_guitar_steel', [48, 55, 62, 69, 76],     1.0, 0.45),
  'bajo2':   ('acoustic_bass',     [33, 40, 47],                 1.0, 0.4),
}
def baja(gm, m):
  f = os.path.join(CACHE, f'{gm}_{nombre(m)}.mp3')
  if not os.path.exists(f): urllib.request.urlretrieve(URL.format(gm, nombre(m)), f)
  a = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
  return np.frombuffer(a, dtype=np.float32).copy()
def mp3(a):
  r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '40k', '-f', 'mp3', '-'], input=a.astype(np.float32).tobytes(), capture_output=True, check=True)
  return r.stdout
datos, tam = {}, 0
for k, (gm, notas, dur, fade) in INST.items():
  sams = [baja(gm, m) for m in notas]
  # el arranque real (algunas muestras traen silencio al principio)
  for i, a in enumerate(sams):
    on = int(np.argmax(np.abs(a) > np.abs(a).max() * 0.02)); sams[i] = a[max(0, on - 32):]
  # mismo volumen dentro del instrumento (por la energía del primer medio segundo)
  rms = [np.sqrt(np.mean(a[:SR // 2] ** 2)) + 1e-9 for a in sams]; ref = float(np.median(rms))
  out = {}
  for m, a, r in zip(notas, sams, rms):
    a = a * (ref / r); n = int(dur * SR); a = a[:n] if len(a) >= n else np.pad(a, (0, n - len(a)))
    nf = int(fade * SR); a[-nf:] *= np.cos(np.linspace(0, np.pi / 2, nf)) ** 2
    a[:16] *= np.linspace(0, 1, 16)
    out[m] = a
  pk = max(np.abs(a).max() for a in out.values())
  datos[k] = {}
  for m, a in out.items():
    b = mp3(a / pk * 0.89); tam += len(b); datos[k][m] = base64.b64encode(b).decode()
  print(f'{k:9s} {gm:18s} {len(notas)} notas  {sum(len(base64.b64decode(v)) for v in datos[k].values())/1024:6.1f} KB', file=sys.stderr)
print(f'TOTAL {tam/1024:.0f} KB de MP3 · {tam*4/3/1024:.0f} KB en base64', file=sys.stderr)
dst = os.path.join(AQUI, '..', 'src', '11f-orq-datos.js')
with open(dst, 'w') as f:
  f.write('/* MUESTRAS DE LA ORQUESTA — archivo generado por tools/orquesta.py (no editar a mano).\n   Banco MusyngKite (General MIDI) de gleitz/midi-js-soundfonts · MP3 mono 32 kHz en base64. */\n')
  f.write('const ORQ_DATOS = ' + json.dumps(datos, separators=(',', ':')) + ';\n')
print('escrito', os.path.relpath(dst), file=sys.stderr)
