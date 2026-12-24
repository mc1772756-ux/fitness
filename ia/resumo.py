"""Junta os resultados, mede o modelo aberto no mesmo teste e escolhe pelo acerto na validação."""
import json
from pathlib import Path
import numpy as np, torch
from PIL import Image
import dados
from treino_util import medir

SAIDA = Path(__file__).parent / 'resultados'; NOMES = sorted(dados.CLASSES)
modelos = [json.loads(p.read_text()) for p in sorted(Path('/tmp/saidas').rglob('*.json'))]
res = {'escolhido_pela_validacao': max(modelos, key=lambda m: m['nota_validacao'])['modelo'], 'modelos': modelos,
       'clip_sozinho_referencia': json.loads(Path('/tmp/fotos2/referencia_clip.json').read_text())}
from transformers import AutoModelForImageClassification, AutoImageProcessor
nome = 'aitalo/convnext-tiny-comida-brasileira'
m = AutoModelForImageClassification.from_pretrained(nome).eval(); pr = AutoImageProcessor.from_pretrained(nome)
rot = [m.config.id2label[i].lower() for i in range(len(m.config.id2label))]
col = [next(i for i, r in enumerate(rot) if r in (dados.CLASSES[c], c)) for c in NOMES]
for grupo in ('teste_real', 'teste_foodseg'):
    p, y = [], []
    for f in sorted(Path('/tmp/fotos2', grupo).rglob('*.jpg')):
        with torch.no_grad():
            p.append(m(**pr(images=Image.open(f).convert('RGB').resize((224, 224)), return_tensors='pt')).logits.softmax(1)[0, col].numpy())
        y.append(int(f.parent.name))
    res[f'modelo_aberto_{grupo}'] = medir(np.array(p), np.array(y))
SAIDA.mkdir(exist_ok=True)
(SAIDA / 'rodada2.json').write_text(json.dumps(res, ensure_ascii=False, indent=1))
(SAIDA / 'fontes_commons.json').write_text(Path('/tmp/fotos2/fontes_commons.json').read_text())
print(json.dumps(res, ensure_ascii=False, indent=1))
