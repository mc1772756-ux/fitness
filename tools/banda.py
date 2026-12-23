"""Gera public/banda.mp3: notas soltas de guitarra, baixo e bateria gravadas no FluidR3_GM (licença livre).
Uso: apt install fluidsynth fluid-soundfont-gm ffmpeg; pip install mido; python3 tools/banda.py"""
import json, subprocess, tempfile, os, mido
SF = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
TPB = 480  # 120 bpm: 960 tiques = 1 s
amostras = [(f'b{n}', 'bumbo', 0, n, .5) for n in ()]
def add(nome, canal, notas, dur): amostras.append((nome, canal, notas, dur))
amostras = []
for n in (36, 38, 42, 46, 49, 51, 50, 47, 43): add(f'd{n}', 9, [n], 1.8 if n == 49 else 1.2 if n in (46, 51) else .6)
for n in (40, 43, 46, 49): add(f'g{n}', 0, [n, n + 7, n + 12], 1.6)
for n in (28, 33, 38, 43): add(f'b{n}', 1, [n], 1.2)
for n in (64, 69, 74, 79): add(f's{n}', 2, [n], 1.6)
for n in (52, 57, 64, 69): add(f'c{n}', 3, [n], 2.4)
m = mido.MidiFile(ticks_per_beat=TPB); t = mido.MidiTrack(); m.tracks.append(t)
for canal, prog in ((0, 30), (1, 34), (2, 29), (3, 27), (9, 16)):
    t.append(mido.Message('program_change', channel=canal, program=prog))
mapa, pos, espera = {}, .5, int(.5 * 960)
for nome, canal, notas, dur in amostras:
    for i, n in enumerate(notas): t.append(mido.Message('note_on', channel=canal, note=n, velocity=108, time=espera if i == 0 else 0))
    ticks = int(dur * 960)
    for i, n in enumerate(notas): t.append(mido.Message('note_off', channel=canal, note=n, time=ticks if i == 0 else 0))
    # silencia a cauda antes da próxima amostra
    t.append(mido.Message('control_change', channel=canal, control=120, value=0, time=int(.1 * 960)))
    espera = int(.1 * 960)
    mapa[nome] = [round(pos, 3), dur]; pos += dur + .2
with tempfile.TemporaryDirectory() as d:
    m.save(f'{d}/a.mid')
    subprocess.run(['fluidsynth', '-ni', '-R', '0', '-C', '0', '-g', '0.5', '-r', '44100', '-F', f'{d}/a.wav', SF, f'{d}/a.mid'], check=True, stdout=subprocess.DEVNULL)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{d}/a.wav', '-ac', '1', '-b:a', '96k', os.path.join(os.path.dirname(__file__), '..', 'public', 'banda.mp3')], check=True)
    subprocess.run(['ffmpeg', '-hide_banner', '-i', f'{d}/a.wav', '-af', 'volumedetect', '-f', 'null', '-'])
print(json.dumps(mapa, separators=(',', ':')))
