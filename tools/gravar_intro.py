"""Grava public/vozes/voz-intro.mp3/json com a OmniVoice (grátis, roda em CPU).
Uso: python tools/gravar_intro.py PASTA_NOVOS PASTA_TRABALHO
PASTA_NOVOS: contexto-do-app/vozes-revisadas/novos (FLACs crus usados como referência da voz).
Precisa de omnivoice, faster-whisper, librosa, soundfile, ffmpeg e acesso a huggingface.co.
Rodar de novo reaproveita as gravações da PASTA_TRABALHO; apague um .wav para regravar a fala.
"""
import difflib
import json
import pathlib
import re
import subprocess
import sys
import unicodedata

import librosa
import numpy as np
import soundfile as sf
import torch
from faster_whisper import WhisperModel
from omnivoice import OmniVoice

from frases_intro import FRASES

SR = 24000
VOLUME = -16.6  # dB das falas irônicas já gravadas em voz-fim
QUEDA = 2.5  # as calmas são um pouco mais baixas
PAUSA = 0.3
TENTATIVAS = [401, 439, 487, 541]
# tom: (FLAC de referência, o que ele diz, velocidade)
REFS = {
    'I': ('fim-volta-depois-de-dias-parado-3.0.flac',
          'Seu tênis já estava pensando em procurar outra pessoa.', 0.9),
    'C': ('fim-sentiu-dor-2.0.flac',
          'Registrado. Hoje vale descansar e observar como o corpo responde.', None),
}

novos, trabalho = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
trabalho.mkdir(parents=True, exist_ok=True)
saida = pathlib.Path(__file__).parents[1] / 'public' / 'vozes'


def limpo(texto):
    sem = unicodedata.normalize('NFD', texto.lower())
    sem = ''.join(c for c in sem if not unicodedata.combining(c))
    return re.sub(r'[^a-z0-9 ]', '', sem.replace('12', 'doze')).split()


def ffmpeg(audio, filtro):
    cmd = ['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
           '-af', filtro, '-f', 'f32le', '-']
    r = subprocess.run(cmd, input=audio.tobytes(), capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).copy()


def acabar(cru, tom, inicio, fim):
    """Corta o silêncio, acelera 1,5x e acerta o volume."""
    a = cru[max(0, int((inicio - 0.08) * SR)):int((fim + 0.2) * SR)].copy()
    a[:240] *= np.linspace(0, 1, 240)
    a[-240:] *= np.linspace(1, 0, 240)
    a = ffmpeg(a, 'highpass=f=70,atempo=1.5')
    forte = a[np.abs(a) > 0.01]
    alvo = VOLUME - (QUEDA if tom == 'C' else 0)
    a *= 10 ** (alvo / 20) / np.sqrt(np.mean(forte ** 2))
    return ffmpeg(a, 'alimiter=limit=0.89:level=false:latency=true')


def librosa_16k(audio):
    return librosa.resample(audio, orig_sr=SR, target_sr=16000)


def ouvir(audio, texto):
    """Nota de 0 a 1 (palavras entendidas), onde a fala começa e termina, e o que ouviu."""
    trechos, _ = ouvido.transcribe(audio, language='pt', word_timestamps=True, beam_size=5)
    palavras = [p for t in trechos for p in t.words]
    if not palavras:
        return 0.0, 0.0, 0.0, ''
    dito = ' '.join(p.word.strip() for p in palavras)
    nota = difflib.SequenceMatcher(None, limpo(texto), limpo(dito)).ratio()
    return nota, palavras[0].start, palavras[-1].end, dito


ouvido = WhisperModel('medium', device='cpu', compute_type='int8')
modelo = OmniVoice.from_pretrained('k2-fsa/OmniVoice', device_map='cpu', dtype=torch.bfloat16)
vozes = {t: modelo.create_voice_clone_prompt(ref_audio=str(novos / f), ref_text=d)
         for t, (f, d, _) in REFS.items()}

partes, tabela, posicao = [], {}, 0.0
for chave, (tom, texto) in FRASES.items():
    arquivo = trabalho / f'{chave}.wav'
    melhor = None
    for semente in TENTATIVAS:
        if arquivo.exists():
            cru = sf.read(arquivo, dtype='float32')[0]
        else:
            torch.manual_seed(semente)
            cru = modelo.generate(text=texto, language='Portuguese',
                                  voice_clone_prompt=vozes[tom], speed=REFS[tom][2])[0]
            cru = np.asarray(cru, np.float32)
        nota, inicio, fim, _ = ouvir(librosa_16k(cru), texto)
        if fim > inicio:
            pronto = acabar(cru, tom, inicio, fim)
            nota_pronto, *_, dito = ouvir(librosa_16k(pronto), texto)
            if not melhor or (nota_pronto, nota) > melhor[0]:
                melhor = ((nota_pronto, nota), cru, pronto, dito)
            print(chave, semente, round(nota, 2), round(nota_pronto, 2), dito, flush=True)
        if arquivo.exists() or (melhor and melhor[0][0] >= 0.97):
            break
    _, cru, pronto, dito = melhor
    sf.write(arquivo, cru, SR)
    tabela[chave] = [round(posicao, 3), round(len(pronto) / SR, 3)]
    partes += [pronto, np.zeros(int(PAUSA * SR), np.float32)]
    posicao += (len(pronto) + int(PAUSA * SR)) / SR

tudo = np.concatenate(partes)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
                '-b:a', '64k', str(saida / 'voz-intro.mp3')], input=tudo.tobytes(), check=True)
(saida / 'voz-intro.json').write_text(json.dumps(tabela, separators=(',', ':')))
print('FIM', flush=True)
