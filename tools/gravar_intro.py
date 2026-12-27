"""Grava public/vozes/voz-intro.mp3/json com a OmniVoice (grátis, roda em CPU).
Uso: python tools/gravar_intro.py PASTA_NOVOS PASTA_TRABALHO
PASTA_NOVOS: contexto-do-app/vozes-revisadas/novos (FLACs crus usados como referência da voz).
Precisa de omnivoice, faster-whisper, librosa, soundfile, ffmpeg e acesso a huggingface.co.
Cada frase é gravada à parte (tom em frases_intro_tons.py) e fica a tomada mais entoada.
Rodar de novo reaproveita os .wav da PASTA_TRABALHO; apague para regravar.
"""
import difflib
import hashlib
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
from frases_intro_tons import REFS, TONS

SR = 24000
VOLUME = -16.6  # dB das falas irônicas já gravadas em voz-fim
QUEDA = 2.5  # as calmas são um pouco mais baixas
PAUSA = 0.3  # entre falas, no mp3
TENTATIVAS = [401, 439]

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
    a = cru[max(0, int((inicio - 0.08) * SR)):int((fim + 0.35) * SR)].copy()
    a[:240] *= np.linspace(0, 1, 240)
    a[-480:] *= np.linspace(1, 0, 480)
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


def entonacao(audio):
    """Quanto o tom da voz sobe e desce (desvio em semitons)."""
    b = librosa_16k(audio)
    f0 = librosa.yin(b, fmin=70, fmax=450, sr=16000)
    forca = librosa.feature.rms(y=b)[0][:len(f0)]
    v = f0[:len(forca)][forca > 0.02]
    return float(np.std(12 * np.log2(v / np.median(v)))) if len(v) > 5 else 0.0


def tomada(ref, texto, velocidade, semente):
    nome = hashlib.sha1(f'{ref}|{texto}|{velocidade}|{semente}'.encode()).hexdigest()[:16]
    arquivo = trabalho / f'{nome}.wav'
    if arquivo.exists():
        return sf.read(arquivo, dtype='float32')[0]
    torch.manual_seed(semente)
    cru = modelo.generate(text=texto, language='Portuguese',
                          voice_clone_prompt=vozes[ref], speed=velocidade)[0]
    cru = np.asarray(cru, np.float32)
    sf.write(arquivo, cru, SR)
    return cru


def frase(ref, texto, velocidade):
    """A tomada que se entende e tem mais entonação."""
    candidatas = []
    for semente in TENTATIVAS:
        cru = tomada(ref, texto, velocidade, semente)
        nota, inicio, fim, dito = ouvir(librosa_16k(cru), texto)
        tom = entonacao(cru)
        print(semente, round(nota, 2), round(tom, 1), dito, flush=True)
        entendida = nota >= 0.85
        candidatas.append(((entendida, tom if entendida else nota), cru, inicio, fim))
    melhor = max(candidatas, key=lambda c: c[0])
    if not melhor[0][0]:
        print('CONFERIR', texto, flush=True)
    return melhor[1:]


ouvido = WhisperModel('medium', device='cpu', compute_type='int8')
modelo = OmniVoice.from_pretrained('k2-fsa/OmniVoice', device_map='cpu', dtype=torch.bfloat16)
vozes = {r: modelo.create_voice_clone_prompt(ref_audio=str(novos / f'{f}.flac'), ref_text=d)
         for r, (f, d) in REFS.items()}

partes, tabela, posicao = [], {}, 0.0
for chave, (tom, texto) in FRASES.items():
    pedacos = []
    for ref, trecho, velocidade, pausa in TONS[chave]:
        cru, inicio, fim = frase(ref, trecho, velocidade)
        pedacos += [acabar(cru, tom, inicio, fim), np.zeros(int(pausa * SR), np.float32)]
    pronto = np.concatenate(pedacos)
    nota, *_, dito = ouvir(librosa_16k(pronto), texto)
    print('FALA', chave, round(nota, 2), dito, flush=True)
    tabela[chave] = [round(posicao, 3), round(len(pronto) / SR, 3)]
    partes += [pronto, np.zeros(int(PAUSA * SR), np.float32)]
    posicao += (len(pronto) + int(PAUSA * SR)) / SR

tudo = np.concatenate(partes)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
                '-b:a', '64k', str(saida / 'voz-intro.mp3')], input=tudo.tobytes(), check=True)
(saida / 'voz-intro.json').write_text(json.dumps(tabela, separators=(',', ':')))
print('FIM', flush=True)
