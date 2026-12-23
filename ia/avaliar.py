"""Mede o modelo já treinado e o modelo aberto nas mesmas fotos comuns (nunca usadas no treino)."""
import json
from pathlib import Path
import numpy as np, onnxruntime as ort, torch
from PIL import Image
import comuns, dados
from treino_util import medir

SAIDA = Path(__file__).parent / 'resultados'
NOMES = sorted(dados.CLASSES)
fotos = comuns.baixar()
y = torch.tensor([NOMES.index(f['classe']) for f in fotos])
s = ort.InferenceSession('/tmp/comida.onnx')
media = np.array([.485, .456, .406], np.float32); desvio = np.array([.229, .224, .225], np.float32)
def nosso(im):
    a = (np.asarray(im.resize((224, 224), Image.BILINEAR), np.float32) / 255 - media) / desvio
    return torch.from_numpy(s.run(None, {'foto': a.transpose(2, 0, 1)[None]})[0]).softmax(1)
p = torch.cat([nosso(f['foto']) for f in fotos])
res = {'classes_testadas': len({f['classe'] for f in fotos}), 'nosso': medir(p, y)}
from transformers import AutoModelForImageClassification, AutoImageProcessor
nome = 'aitalo/convnext-tiny-comida-brasileira'
m = AutoModelForImageClassification.from_pretrained(nome).eval(); pr = AutoImageProcessor.from_pretrained(nome)
with torch.no_grad():
    p2 = torch.cat([m(**pr(images=f['foto'].resize((224, 224)), return_tensors='pt')).logits.softmax(1) for f in fotos])
rot = [m.config.id2label[i].lower() for i in range(p2.shape[1])]
p2 = p2[:, [next(i for i, r in enumerate(rot) if r in (dados.CLASSES[c], c)) for c in NOMES]]
res['modelo_aberto'] = medir(p2, y)
(SAIDA / 'fotos_comuns.json').write_text(json.dumps({'resumo': res, 'fotos': [
    {'classe': f['classe'], 'previsto': NOMES[p[k].argmax()], 'pagina': f['pagina'], 'autor': f['autor'], 'licenca': f['licenca']}
    for k, f in enumerate(fotos)]}, ensure_ascii=False, indent=1))
print(res)
