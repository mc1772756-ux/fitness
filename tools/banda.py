"""Gera public/banda.mp3 com GRAVAÇÕES de instrumentos de verdade:
 - guitarra e baixo elétricos: pacotes npm tonejs-instrument-{guitar,bass}-electric-mp3 (amostras CC BY 3.0, tonejs-instruments)
 - bateria acústica: The Black Pearl 1.0, de Glen MacArthur (GPL), do pacote hydrogen-drumkits
A distorção é feita aqui, como num amplificador: soma as cordas, satura e passa por um "alto-falante".
Uso: apt install hydrogen-drumkits ffmpeg; pip install numpy; python3 tools/banda.py PASTA_COM_OS_DOIS_PACOTES_NPM
  (npm pack os dois pacotes e extraia cada um em PASTA/<nome>-<versão>/package)"""
import sys, os, glob, json, subprocess, numpy as np
SR = 44100
NPM = sys.argv[1]
KIT = '/usr/share/hydrogen/data/drumkits/The Black Pearl 1.0'
NOTAS = {'C': 0, 'Cs': 1, 'D': 2, 'Ds': 3, 'E': 4, 'F': 5, 'Fs': 6, 'G': 7, 'Gs': 8, 'A': 9, 'As': 10, 'B': 11}

def ler(f, filtro=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR)] + (['-af', filtro] if filtro else []) + ['-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, dtype='<f4').astype(float)

def filtrar(x, filtro):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', filtro, '-f', 'f32le', '-'], input=x.astype('<f4').tobytes(), capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype='<f4').astype(float)

def ataque(x):  # tira o silêncio antes da nota
    i = np.argmax(np.abs(x) > .02 * np.abs(x).max()); return x[max(0, i - 40):]

def instrumento(pacote):
    arquivos = {}
    for f in glob.glob(f'{NPM}/{pacote}-*/package/*.mp3'):
        n = os.path.basename(f)[:-4]; arquivos[12 * (int(n[-1]) + 1) + NOTAS[n[:-1]]] = f
    def nota(m):  # a gravação mais próxima, com o tom acertado
        b = min(arquivos, key=lambda k: abs(k - m)); x = ataque(ler(arquivos[b])); r = 2 ** ((m - b) / 12)
        x = x / np.abs(x).max()
        return x if r == 1 else np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
    return nota

guitarra = instrumento('tonejs-instrument-guitar-electric-mp3')
baixo = instrumento('tonejs-instrument-bass-electric-mp3')

def caixa(x, dur):
    n = int(dur * SR); x = x[:n]; return np.pad(x, (0, n - len(x)))

def fim(x, cauda=.12):  # queda suave no fim, sem corte
    n = int(cauda * SR); x = x.copy(); x[-n:] *= np.linspace(1, 0, n) ** 2; return x

def nivel(x, pico): return x / np.abs(x).max() * pico

def acorde(raiz, dur, abafado):
    x = np.zeros(int(dur * SR))
    for k, (semi, v) in enumerate(((0, 1), (7, .8), (12, .55))):
        nota = caixa(guitarra(raiz + semi), dur); atraso = int(.006 * k * SR)  # palhetada: uma corda de cada vez
        x[atraso:] += v * nota[:len(x) - atraso]
    t = np.arange(len(x)) / SR
    if abafado: x = filtrar(x, 'lowpass=f=900') * np.exp(-t / .09)  # palma da mão nas cordas
    x = filtrar(x, 'highpass=f=80,equalizer=f=700:t=q:w=1:g=4')     # antes do amplificador
    x = np.tanh(nivel(x, 1) * (9 if abafado else 7) + .08)         # válvula: satura um lado mais que o outro
    x = filtrar(x, 'highpass=f=75,equalizer=f=110:t=q:w=1:g=4,equalizer=f=450:t=q:w=1:g=-3,equalizer=f=2500:t=q:w=1.2:g=3,lowpass=f=4800,lowpass=f=5500')  # alto-falante
    env = np.exp(-t / (.16 if abafado else 2.2)); env[:int(.002 * SR)] *= np.linspace(0, 1, int(.002 * SR))
    return fim(nivel(x * env, .5))

def solo(m, dur):
    x = caixa(guitarra(m), dur); x = np.tanh(filtrar(x, 'highpass=f=200,equalizer=f=900:t=q:w=1:g=5') * 5)
    return fim(nivel(filtrar(x, 'highpass=f=150,equalizer=f=1800:t=q:w=1:g=3,lowpass=f=4500') * np.exp(-np.arange(len(x)) / SR / 1.8), .5))

def limpa(m, dur): return fim(nivel(filtrar(caixa(guitarra(m), dur), 'highpass=f=100,lowpass=f=6000'), .5), .3)

def grave(m, dur):
    x = caixa(baixo(m), dur); x = .7 * x + .3 * np.tanh(x * 4)
    return fim(nivel(filtrar(x, 'highpass=f=35,equalizer=f=90:t=q:w=1:g=3,equalizer=f=800:t=q:w=1:g=3,lowpass=f=3500'), .6))

def peca(nome, forca, dur):
    return fim(nivel(caixa(ataque(ler(f'{KIT}/{nome}-{forca}.wav')), dur), .7 if forca == 'Hard' else .5), min(.2, dur / 3))

amostras = {}
for nota, nome, dur in ((36, 'PearlKick', .6), (38, 'PearlSnare', .6), (42, 'SabianHatClosed', .35), (46, 'SabianHatOpen', 1.2), (49, 'SabianCrash', 2.2), (51, 'PaisteRide', 1.4), (50, 'PearlTom1', .7), (47, 'PearlTom2', .7), (43, 'PearlTomFloor', .8)):
    amostras[f'd{nota}'] = peca(nome, 'Hard', dur)
    if nota in (36, 38, 42, 51): amostras[f'e{nota}'] = peca(nome, 'Med', dur)  # batida mais leve
for n in (40, 43, 46, 49): amostras[f'g{n}'] = acorde(n, 1.8, False); amostras[f'm{n}'] = acorde(n, .5, True)
for n in (28, 33, 38, 43): amostras[f'b{n}'] = grave(n, 1.3)
for n in (64, 69, 74, 79): amostras[f's{n}'] = solo(n, 1.6)
for n in (52, 57, 64, 69): amostras[f'c{n}'] = limpa(n, 2.4)

mapa, partes, pos = {}, [np.zeros(SR // 2)], .5
for nome, x in amostras.items():
    mapa[nome] = [round(pos, 3), round(len(x) / SR, 3)]; partes += [x, np.zeros(SR // 5)]; pos += len(x) / SR + .2
tudo = np.concatenate(partes)
saida = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'banda.mp3')
# a 1ª amostra (bumbo, em 0,5 s) serve para o app descobrir o atraso do mp3
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '112k', saida], input=tudo.astype('<f4').tobytes(), check=True)
print(json.dumps(mapa, separators=(',', ':')))
