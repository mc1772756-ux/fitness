#!/usr/bin/env python3
"""Grava as falas "A seguir: <exercício>." em public/avisos.mp3 e imprime as linhas de TRECHOS para aviso.js.

Voz: Kokoro-82M, pm_alex (Apache 2.0). Sem custo.
Precisa de: pip install numpy onnxruntime espeakng-loader soundfile; ffmpeg.
Arquivos do modelo, todos do registro npm (npm pack):
  kokoro-q8-shards@1.0.0  -> juntar kokoro-q8.part0..5.bin em um .onnx
  kokoro-js@1.2.1         -> voices/pm_alex.bin
  vocabulário: config.json do pacote Python kokoro-onnx 0.6.1
Uso: python3 tools/gerar-avisos.py modelo.onnx pm_alex.bin config.json
"""
import ctypes, json, pathlib, re, subprocess, sys, tempfile
import espeakng_loader, numpy as np, onnxruntime as ort, soundfile as sf

RAIZ = pathlib.Path(__file__).resolve().parent.parent
SR, PAUSA = 24000, 0.3
modelo, voz, config = sys.argv[1:4]

html = (RAIZ / 'public/index.html').read_text()
tabela = html[html.index('const EX={'):]
tabela = tabela[:tabela.index('const NV=')]
nomes = dict(re.findall(r"^ ?([a-z0-9_]+):\{n:'([^']+)'", tabela, re.M))

lib = ctypes.cdll.LoadLibrary(str(espeakng_loader.get_library_path()))
lib.espeak_Initialize(2, 0, str(espeakng_loader.get_data_path()).encode(), 0)
lib.espeak_SetVoiceByName(b'pt-br')
lib.espeak_TextToPhonemes.restype = ctypes.c_char_p

def fonemas(texto):
    p = ctypes.c_char_p(texto.encode())
    saida = []
    while p.value is not None:
        saida.append(lib.espeak_TextToPhonemes(ctypes.pointer(p), 1, 2).decode())
    return ' '.join(saida)

vocab = json.loads(pathlib.Path(config).read_text())['vocab']
estilos = np.fromfile(voz, np.float32).reshape(-1, 1, 256)
sessao = ort.InferenceSession(modelo)
partes, mapa, t = [], {}, 0.0
for ex, nome in nomes.items():
    # o espeak separa as frases nos dois-pontos; a vírgula dá a pausa curta
    ids = [vocab[c] for c in fonemas(f'A seguir, {nome}.') if c in vocab]
    a = sessao.run(None, {'input_ids': np.array([[0, *ids, 0]], np.int64),
                          'style': estilos[len(ids)], 'speed': np.array([1.0], np.float32)})[0].squeeze()
    voz_ativa = np.flatnonzero(np.abs(a) > 0.01)
    a = a[max(0, voz_ativa[0] - 480): voz_ativa[-1] + 1200]
    a = a * (0.9 / np.abs(a).max())
    mapa[ex] = [round(t, 3), round(len(a) / SR, 3)]
    partes += [a, np.zeros(int(PAUSA * SR), np.float32)]
    t += len(a) / SR + PAUSA
with tempfile.NamedTemporaryFile(suffix='.wav') as wav:
    sf.write(wav.name, np.concatenate(partes), SR)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav.name, '-b:a', '64k', str(RAIZ / 'public/avisos.mp3')], check=True)
for ex, trecho in mapa.items():
    print(f'    {ex}: {json.dumps(trecho)},')
