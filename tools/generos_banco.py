"""Gera public/banda-eletronica.mp3 e banda-pop.mp3, com os timbres de cada gênero.
Os sons vêm do FluidR3_GM (licença MIT). As posições são as mesmas do banda.mp3 (MAPA em banda.js),
então o app troca de gênero só trocando o arquivo.
Uso: apt install fluidsynth fluid-soundfont-gm ffmpeg; pip install numpy mido; python3 tools/generos_banco.py
"""
import os
import re
import subprocess
import tempfile

import mido
import numpy as np

SR = 44100
TPB = 480
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')
SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'

# prefixo da amostra -> (programa General MIDI, notas tocadas juntas, pico)
# g = acorde, m = acorde curto, b = baixo, s = solo, c = arpejo e guitarra limpa
GENEROS = {
    'eletronica': {
        'kit': 25,
        'g': (63, (0, 7, 12), 0.45),
        'm': (81, (0,), 0.4),
        'b': (38, (0,), 0.6),
        's': (80, (0,), 0.4),
        'c': (90, (0,), 0.5),
        'camadas': {38: 39},
    },
    'pop': {
        'kit': 0,
        'g': (0, (0, 7, 12), 0.5),
        'm': (28, (0,), 0.45),
        'b': (33, (0,), 0.6),
        's': (11, (0,), 0.5),
        'c': (0, (0,), 0.5),
        'camadas': {38: 39, 42: 70},
    },
}


def mapa():
    js = open(os.path.join(RAIZ, 'banda', 'banda.ts'), encoding='utf-8').read()
    bloco = js[js.index('const MAPA') : js.index('};', js.index('const MAPA'))]
    achados = re.findall(r'(\w\d+): \[([\d.]+), ([\d.]+)\]', bloco)
    return {nome: (float(ini), float(dur)) for nome, ini, dur in achados}


def midi(genero, posicoes, arquivo):
    cfg = GENEROS[genero]
    canais = {'g': 0, 'm': 1, 'b': 2, 's': 3, 'c': 4}
    eventos = []
    for nome, (ini, dur) in posicoes.items():
        tipo, numero = nome[0], int(nome[1:])
        if tipo in 'de':
            forca = 120 if tipo == 'd' else 80
            notas = [numero]
            if numero in cfg['camadas']:
                notas.append(cfg['camadas'][numero])
            canal = 9
        else:
            canal = canais[tipo]
            forca = 105
            # as notas curtas são gravadas duas oitavas acima do nome, onde o arpejo toca
            sobe = 24 if tipo == 'm' else 0
            notas = [numero + sobe + semi for semi in cfg[tipo][1]]
        solta = ini + (0.22 if tipo == 'm' else max(0.2, dur - 0.2))
        for n in notas:
            eventos.append((ini, 1, mido.Message('note_on', channel=canal, note=n, velocity=forca)))
            eventos.append((solta, 0, mido.Message('note_off', channel=canal, note=n)))
    trilha = mido.MidiTrack()
    trilha.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(60)))
    trilha.append(mido.Message('program_change', channel=9, program=cfg['kit']))
    for tipo, canal in canais.items():
        trilha.append(mido.Message('program_change', channel=canal, program=cfg[tipo][0]))
    antes = 0
    for t, _, msg in sorted(eventos, key=lambda e: (e[0], e[1])):
        agora = round(t * TPB)
        trilha.append(msg.copy(time=agora - antes))
        antes = agora
    trilha.append(mido.MetaMessage('end_of_track', time=TPB * 3))
    m = mido.MidiFile(ticks_per_beat=TPB)
    m.tracks.append(trilha)
    m.save(arquivo)


def gravar(genero):
    posicoes = mapa()
    with tempfile.TemporaryDirectory() as pasta:
        mid = os.path.join(pasta, 'notas.mid')
        wav = os.path.join(pasta, 'notas.wav')
        midi(genero, posicoes, mid)
        subprocess.run(
            ['fluidsynth', '-ni', '-R', '0', '-C', '0', '-g', '0.5', '-r', str(SR),
             '-F', wav, SF2, mid],
            check=True, capture_output=True,
        )
        cru = subprocess.run(
            ['ffmpeg', '-v', 'error', '-i', wav, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
            check=True, capture_output=True,
        ).stdout
    som = np.frombuffer(cru, dtype='<f4')
    fim = max(ini + dur for ini, dur in posicoes.values())
    tudo = np.zeros(int((fim + 0.3) * SR))
    for nome, (ini, dur) in posicoes.items():
        a, n = int(ini * SR), int(dur * SR)
        x = som[a : a + n].astype(float)
        x = np.pad(x, (0, n - len(x)))
        tipo = nome[0]
        pico = {'d': 0.7, 'e': 0.5}.get(tipo) or GENEROS[genero][tipo][2]
        x *= pico / max(np.abs(x).max(), 1e-4)
        rampa = int(min(0.12, dur / 3) * SR)
        x[-rampa:] *= np.linspace(1, 0, rampa) ** 2
        x[: int(0.001 * SR)] *= np.linspace(0, 1, int(0.001 * SR))
        tudo[a : a + n] = x
    subprocess.run(
        ['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
         '-b:a', '112k', os.path.join(RAIZ, f'banda-{genero}.mp3')],
        input=tudo.astype('<f4').tobytes(), check=True,
    )


for g in GENEROS:
    gravar(g)
    print(g, os.path.getsize(os.path.join(RAIZ, f'banda-{g}.mp3')))
