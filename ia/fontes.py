"""Segunda rodada: junta fotos públicas de três fontes em /tmp/fotos2/<grupo>/<classe>/."""
import io, json, random
from pathlib import Path
import numpy as np, torch
from PIL import Image
import comuns, dados

DEST = Path('/tmp/fotos2'); NOMES = sorted(dados.CLASSES)
AQUI = Path(__file__).parent

def salvar(im, grupo, classe, nome):
    p = DEST / grupo / str(NOMES.index(classe)); p.mkdir(parents=True, exist_ok=True)
    im = im.convert('RGB'); im.thumbnail((320, 320)); im.save(p / f'{nome}.jpg', quality=92)

# 1) Mendeley, com a mesma separação da primeira rodada (recorte + máscara lado a lado em PNG).
partes = dados.separar(dados.pares(dados.baixar()))
for grupo, itens in partes.items():
    for k, (c, f, m) in enumerate(itens):
        p = DEST / f'mendeley_{grupo}' / str(NOMES.index(c)); p.mkdir(parents=True, exist_ok=True)
        f.save(p / f'{k}.jpg', quality=95); m.save(p / f'{k}.png')
print('mendeley', {k: len(v) for k, v in partes.items()}, flush=True)

# 2) Teste conferido (fixo) e tudo que foi candidato fica fora do treino.
candidatas = json.loads((AQUI / 'candidatos' / 'lista.json').read_text())
aceitas = {int(n): c for n, c in json.loads((AQUI / 'teste_real.json').read_text()).items()}
proibidas, assinaturas = {c['pagina'] for c in candidatas}, []
for info in candidatas:
    im = comuns.foto(info)
    if im is None: continue
    assinaturas.append(dados.assinatura(im))
    if info['n'] in aceitas: salvar(im, 'teste_real', aceitas[info['n']], info['n'])
def repetida(im):
    h = dados.assinatura(im)
    return any((h != x).sum() <= 40 for x in assinaturas)
print('teste_real', len(list((DEST / 'teste_real').rglob('*.jpg'))), 'de', len(aceitas), flush=True)

# 3) FoodSeg103 (Apache-2.0): recorta, pela máscara, os alimentos que também temos.
from datasets import load_dataset
from huggingface_hub import hf_hub_download
rotulos = json.load(open(hf_hub_download('EduardoPacheco/FoodSeg103', 'id2label.json', repo_type='dataset')))
MAPA = {'steak': 'beef', 'chicken duck': 'chicken', 'carrot': 'carrot', 'corn': 'corn', 'egg': 'egg',
        'french fries': 'fries', 'noodles': 'noodles', 'pumpkin': 'pumpkin', 'rice': 'rice', 'lettuce': 'salad', 'tomato': 'tomato'}
ids = {int(i): MAPA[n.strip().lower()] for i, n in rotulos.items() if n.strip().lower() in MAPA}
print('FoodSeg103: classes achadas', sorted(ids.values()), flush=True)
conta, rnd = {}, random.Random(5)
for divisao, ds in load_dataset('EduardoPacheco/FoodSeg103').items():
    for k, ex in enumerate(ds):
        presentes = [i for i in ex['classes_on_image'] if i in ids]
        if not presentes: continue
        rot = np.asarray(ex['label']); im = ex['image'].convert('RGB')
        for i in presentes:
            ys, xs = np.nonzero(rot == i)
            if len(ys) < .04 * rot.size: continue
            x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
            if (rot[y0:y1, x0:x1] == i).mean() < .4: continue   # recorte dominado por outra coisa
            c = ids[i]
            if conta.get((divisao, c), 0) >= (450 if divisao == 'train' else 100): continue
            conta[(divisao, c)] = conta.get((divisao, c), 0) + 1
            corte = im.crop((int(x0), int(y0), int(x1), int(y1)))
            if not repetida(corte):
                grupo = 'teste_foodseg' if divisao == 'validation' else ('real_val' if rnd.random() < .1 else 'real_treino')
                salvar(corte, grupo, c, f'fs{divisao}{k}_{i}')
print('foodseg', conta, flush=True)

# 4) Wikimedia Commons, filtrado pelo CLIP (MIT): só fica a foto que parece mesmo o alimento buscado.
from transformers import CLIPModel, CLIPProcessor
clip = CLIPModel.from_pretrained('openai/clip-vit-base-patch32').eval()
proc = CLIPProcessor.from_pretrained('openai/clip-vit-base-patch32')
FRASES = {'beans': 'cooked beans', 'beef': 'cooked beef steak', 'beet': 'beetroot', 'cabbage': 'red cabbage',
          'carrot': 'carrots', 'cassava': 'cooked cassava root', 'chicken': 'cooked chicken meat', 'corn': 'sweet corn kernels',
          'egg': 'fried or boiled eggs', 'farofa': 'farofa, toasted cassava flour', 'fries': 'french fries',
          'mashed': 'mashed potatoes', 'mayo(potato salad)': 'potato salad with mayonnaise', 'milanesesteak': 'breaded fried cutlet',
          'noodles': 'plain spaghetti noodles', 'pastaredsauce': 'pasta with red tomato sauce', 'pumpkin': 'cooked pumpkin pieces',
          'rice': 'cooked white rice', 'salad': 'green leaf salad', 'tomato': 'tomatoes'}
OUTRAS = ['a person', 'a building or landscape', 'a plant growing in a field', 'a dessert or cake', 'a packaged product', 'a drawing or text']
textos = [f'a photo of {FRASES[c]}' for c in NOMES] + [f'a photo of {o}' for o in OUTRAS]

fontes = []
import time
inicio = time.time(); vistas = set(proibidas)
filas = {c: (i for t in comuns.BUSCAS[c] for i in comuns.paginas(t, 300)) for c in NOMES}
aceitos = dict.fromkeys(NOMES, 0); vistos = dict.fromkeys(NOMES, 0)
while filas and time.time() - inicio < 100 * 60:   # um de cada classe por vez
    for c in list(filas):
        info = next(filas[c], None)
        if info is None or aceitos[c] >= 150 or vistos[c] >= 350: del filas[c]; continue
        if info['pagina'] in vistas: continue
        vistas.add(info['pagina']); vistos[c] += 1
        im = comuns.foto(info)
        if im is None or repetida(im): continue
        with torch.no_grad():
            p = clip(**proc(text=textos, images=im, return_tensors='pt', padding=True)).logits_per_image.softmax(1)[0]
        if p.argmax().item() == NOMES.index(c) and p.max().item() >= .5:
            aceitos[c] += 1
            salvar(im, 'real_val' if aceitos[c] % 10 == 0 else 'real_treino', c, f'wc{vistos[c]}')
            fontes.append({k: info[k] for k in ('pagina', 'autor', 'licenca')})
        if sum(vistos.values()) % 200 == 0: print('commons', sum(aceitos.values()), 'de', sum(vistos.values()), flush=True)
print('commons', aceitos, flush=True)
(DEST / 'fontes_commons.json').write_text(json.dumps(fontes, ensure_ascii=False, indent=0))

# Referência: acerto do CLIP sozinho nos testes (grande demais para o app).
ref = {}
for grupo in ('teste_real', 'teste_foodseg'):
    certos = total = 0
    for p in (DEST / grupo).rglob('*.jpg'):
        with torch.no_grad():
            s = clip(**proc(text=textos[:len(NOMES)], images=Image.open(p), return_tensors='pt', padding=True)).logits_per_image[0]
        certos += int(s.argmax().item() == int(p.parent.name)); total += 1
    ref[grupo] = {'fotos': total, 'acerto': round(certos / max(total, 1), 3)}
(DEST / 'referencia_clip.json').write_text(json.dumps(ref))
