#!/usr/bin/env python3
"""Grava as falas "A seguir: <exercício>." em public/avisos.mp3 e atualiza TRECHOS em public/aviso.js.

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

# os nomes vêm das próprias tabelas do app, carregadas no Node
CARREGAR = '''
const fs = require('fs');
const vm = require('vm');
const app = process.argv[1] + '/public/app/';
const arquivos = ['figuras.js', 'novos/registro.js', 'novos/pernas.js',
                  'novos/bracos.js', 'novos/tronco.js',
                  'mais/base.js', 'mais/pernas.js', 'mais/tronco.js', 'mais/chao.js',
                  'mais/cardio.js', 'mais/agachar.js', 'mais/passadas.js', 'mais/quadril.js',
                  'mais/panturrilha.js', 'mais/peito.js', 'mais/ombros.js', 'mais/bracos.js',
                  'mais/costas.js', 'mais/abdomen.js', 'mais/ritmo.js', 'mais/mobilidade.js'];
const codigo = arquivos.map((a) => fs.readFileSync(app + a, 'utf8')).join(';');
const fim = ';JSON.stringify(Object.fromEntries(Object.entries(EX).map(([k, v]) => [k, v.n])))';
// figuras.js também liga eventos da tela: aqui eles viram um objeto que aceita tudo
const nada = new Proxy(function () {}, {
  get: (alvo, chave) => (chave === Symbol.toPrimitive ? () => 0 : nada),
  apply: () => nada,
  construct: () => nada,
});
const tela = ['addEventListener', 'document', 'window', 'matchMedia', 'requestAnimationFrame',
              'localStorage', 'navigator', 'setInterval', 'setTimeout'];
const contexto = Object.fromEntries(tela.map((nome) => [nome, nada]));
process.stdout.write(vm.runInNewContext(codigo + fim, contexto));
'''
saida = subprocess.run(['node', '-e', CARREGAR, str(RAIZ)],
                       check=True, capture_output=True, text=True)
nomes = json.loads(saida.stdout)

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
linhas = ''.join(f'    {ex}: {json.dumps(trecho)},\n' for ex, trecho in mapa.items())
js = RAIZ / 'public/aviso.js'
novo = re.sub(r'(const TRECHOS = \{\n).*?(  \};\n)', lambda m: m[1] + linhas + m[2],
              js.read_text(), count=1, flags=re.S)
js.write_text(novo)
print(len(mapa), 'gravações')
