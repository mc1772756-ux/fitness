#!/usr/bin/env python3
"""Junta as gravações dos nomes (um WAV por nome, OmniVoice) em public/vozes/voz-nomes.
Mesmo tratamento das outras falas: apara o silêncio, acelera 1,5x e iguala o volume.
Uso: python3 tools/juntar_nomes.py pasta_dos_wavs
"""
import json
import pathlib
import subprocess
import sys

import numpy as np

TAXA = 24000
FILTRO = 'highpass=f=70,rubberband=tempo=1.5:formant=preserved:pitchq=quality'
SAIDA = pathlib.Path(__file__).parent.parent / 'public' / 'vozes'


def ffmpeg(args, entrada=None):
    base = ['ffmpeg', '-v', 'error', '-y']
    return subprocess.run(base + args, input=entrada, capture_output=True, check=True).stdout


def ler(arquivo, filtro):
    bruto = ffmpeg(['-i', str(arquivo), '-af', filtro, '-ac', '1', '-ar', str(TAXA),
                    '-f', 'f32le', '-'])
    return np.frombuffer(bruto, np.float32).copy()


def aparar(som):
    alto = np.flatnonzero(np.abs(som) > 0.02 * np.abs(som).max())
    folga = TAXA // 25
    return som[max(0, alto[0] - folga):alto[-1] + folga]


def forca(som):
    return np.sqrt(np.mean(som[np.abs(som) > 0.01] ** 2))


def main(pasta):
    ref = ler(SAIDA / 'voz-treino.mp3', 'anull')
    alvo = forca(ref)
    tabela, partes, pos = {}, [], 0
    vazio = np.zeros(TAXA // 5, np.float32)
    for arquivo in sorted(pathlib.Path(pasta).glob('*.wav')):
        som = aparar(ler(arquivo, FILTRO))
        n = TAXA // 100
        som[:n] *= np.linspace(0, 1, n)
        som[-n:] *= np.linspace(1, 0, n)
        som = np.clip(som * alvo / forca(som), -0.88, 0.88).astype(np.float32)
        tabela[arquivo.stem] = [round(pos / TAXA, 3), round(len(som) / TAXA, 3)]
        partes += [som, vazio]
        pos += len(som) + len(vazio)
    tudo = np.concatenate(partes).astype(np.float32)
    ffmpeg(['-f', 'f32le', '-ar', str(TAXA), '-ac', '1', '-i', '-', '-b:a', '40k',
            str(SAIDA / 'voz-nomes.mp3')], tudo.tobytes())
    (SAIDA / 'voz-nomes.json').write_text(json.dumps(tabela, separators=(',', ':')) + '\n')
    print(len(tabela), 'nomes,', round(pos / TAXA), 's')


main(sys.argv[1])
