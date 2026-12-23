import io, json, random, time, copy
from pathlib import Path
import numpy as np, torch, torchvision
from torch import nn
from PIL import Image, ImageDraw, ImageEnhance
import dados, comuns

torch.manual_seed(7); random.seed(7); torch.set_num_threads(4)
SAIDA = Path(__file__).parent / 'resultados'; SAIDA.mkdir(exist_ok=True)
NOMES = sorted(dados.CLASSES)
MEDIA = torch.tensor([.485, .456, .406]).view(3, 1, 1); DESVIO = torch.tensor([.229, .224, .225]).view(3, 1, 1)
EPOCAS = 30; T0 = time.time()

def tensor(im):
    return (torch.from_numpy(np.array(im)).permute(2, 0, 1).float() / 255 - MEDIA) / DESVIO

def aumentar(foto, masc, rnd):
    if rnd.random() < .5: foto, masc = foto.transpose(0), masc.transpose(0)
    g = rnd.uniform(-25, 25)
    foto, masc = foto.rotate(g, expand=True), masc.rotate(g, expand=True)
    im = dados.compor(foto, masc, rnd, preto=rnd.random() < .2)
    for f in (ImageEnhance.Brightness, ImageEnhance.Contrast, ImageEnhance.Color):
        im = f(im).enhance(rnd.uniform(.7, 1.3))
    return im

def fixo(itens, preto, semente):
    r = random.Random(semente)
    return torch.stack([tensor(dados.compor(f, m, r, preto=preto)) for _, f, m in itens]), \
           torch.tensor([NOMES.index(c) for c, _, _ in itens])

@torch.no_grad()
def prever(modelo, x):
    modelo.eval()
    return torch.cat([modelo(x[i:i + 64]).softmax(1) for i in range(0, len(x), 64)])

def medir(p, y):
    top = p.topk(3, 1).indices
    f1 = []
    for c in range(len(NOMES)):
        vp = ((top[:, 0] == c) & (y == c)).sum().item(); tot = (top[:, 0] == c).sum().item() + (y == c).sum().item()
        if (y == c).any(): f1.append(2 * vp / tot if tot else 0)
    return {'fotos': len(y), 'acerto': round((top[:, 0] == y).float().mean().item(), 3),
            'entre_3': round((top == y[:, None]).any(1).float().mean().item(), 3), 'f1_medio': round(float(np.mean(f1)), 3)}

def quadro(imagens, textos, arquivo, colunas=8, t=150):
    tela = Image.new('RGB', (colunas * t, ((len(imagens) - 1) // colunas + 1) * (t + 14)), 'white')
    d = ImageDraw.Draw(tela)
    for k, (im, tx) in enumerate(zip(imagens, textos)):
        x, y = k % colunas * t, k // colunas * (t + 14)
        c = im.copy(); c.thumbnail((t, t)); tela.paste(c, (x, y)); d.text((x + 2, y + t), tx, fill='black')
    tela.save(SAIDA / arquivo, quality=80)

pasta = dados.baixar()
itens = dados.pares(pasta)
partes = dados.separar(itens)
print({k: len(v) for k, v in partes.items()}, flush=True)
am = random.Random(1).sample(partes['treino'], 16)
quadro([f for _, f, _ in am] + [aumentar(f, m, random.Random(i)) for i, (_, f, m) in enumerate(am)],
       [c for c, _, _ in am] * 2, 'amostras_treino.jpg')

contagem = np.bincount([NOMES.index(c) for c, _, _ in partes['treino']], minlength=len(NOMES))
pesos = torch.tensor((contagem.mean() / np.maximum(contagem, 1)) ** .5, dtype=torch.float32)
val_x, val_y = fixo(partes['val'], False, 11)
val_px, val_py = fixo(partes['val'], True, 11)

modelo = torchvision.models.mobilenet_v3_large(weights='IMAGENET1K_V2')
modelo.classifier[3] = nn.Linear(modelo.classifier[3].in_features, len(NOMES))
opt = torch.optim.AdamW([{'params': modelo.features.parameters(), 'lr': 2e-4},
                         {'params': modelo.classifier.parameters(), 'lr': 1e-3}], weight_decay=.05)
lote = 32; passos = EPOCAS * (len(partes['treino']) // lote)
agenda = torch.optim.lr_scheduler.OneCycleLR(opt, [4e-4, 2e-3], total_steps=passos, pct_start=.15)
perda = nn.CrossEntropyLoss(weight=pesos, label_smoothing=.1)
melhor = (-1, None)
rnd = random.Random(3)
for ep in range(EPOCAS):
    modelo.train(); ordem = partes['treino'][:]; rnd.shuffle(ordem)
    for i in range(len(ordem) // lote):
        b = ordem[i * lote:(i + 1) * lote]
        x = torch.stack([tensor(aumentar(f, m, rnd)) for _, f, m in b])
        y = torch.tensor([NOMES.index(c) for c, _, _ in b])
        opt.zero_grad(); perda(modelo(x), y).backward(); opt.step(); agenda.step()
    a, b = medir(prever(modelo, val_x), val_y), medir(prever(modelo, val_px), val_py)
    nota = (a['f1_medio'] + b['f1_medio']) / 2
    if nota > melhor[0]: melhor = (nota, copy.deepcopy(modelo.state_dict()))
    print(f"época {ep + 1} val fundo novo {a['acerto']} fundo preto {b['acerto']} ({time.time() - T0:.0f}s)", flush=True)
    if time.time() - T0 > 780: break
modelo.load_state_dict(melhor[1]); modelo.eval()

res = {'separacao': {k: len(v) for k, v in partes.items()}, 'classes': [dados.CLASSES[c] for c in NOMES]}
for nome, preto in (('teste_fundo_preto', True), ('teste_fundo_inventado', False)):
    x, y = fixo(partes['teste'], preto, 23)
    res[nome] = medir(prever(modelo, x), y)

onnx = Path('/tmp/comida.onnx')
torch.onnx.export(modelo, torch.zeros(1, 3, 224, 224), str(onnx), input_names=['foto'], output_names=['notas'],
                  dynamo=False, opset_version=17)
import onnxruntime as ort
s = ort.InferenceSession(str(onnx))
x, y = fixo(partes['teste'][:10], True, 23)
with torch.no_grad(): ref = modelo(x).numpy()
res['onnx_mb'] = round(onnx.stat().st_size / 1e6, 1)
res['onnx_diferenca_maxima'] = float(max(np.abs(s.run(None, {'foto': x[i:i + 1].numpy()})[0][0] - ref[i]).max() for i in range(len(x))))
(SAIDA / 'resultado.json').write_text(json.dumps(res, ensure_ascii=False, indent=1))
print(res, flush=True)

# Fotos comuns: nunca entram no treino nem na escolha do modelo.
fotos = comuns.baixar()
if fotos:
    def quadrada(im): return tensor(im.resize((224, 224), Image.BILINEAR))
    x = torch.stack([quadrada(f['foto']) for f in fotos]); y = torch.tensor([NOMES.index(f['classe']) for f in fotos])
    p = prever(modelo, x); res['fotos_comuns_nosso'] = medir(p, y)
    quadro([f['foto'] for f in fotos], [f"{k} {f['classe'][:9]}>{NOMES[p[k].argmax()][:9]}" for k, f in enumerate(fotos)], 'fotos_comuns.jpg')
    (SAIDA / 'fotos_comuns.json').write_text(json.dumps(
        [{'n': k, 'classe': f['classe'], 'pagina': f['pagina'], 'licenca': f['licenca'], 'previsto': NOMES[p[k].argmax()],
          'confianca': round(p[k].max().item(), 3)} for k, f in enumerate(fotos)], ensure_ascii=False, indent=1))
    try:  # compara com o modelo aberto já publicado
        from transformers import AutoModelForImageClassification, AutoImageProcessor
        nome = 'aitalo/convnext-tiny-comida-brasileira'
        m2 = AutoModelForImageClassification.from_pretrained(nome).eval(); pr = AutoImageProcessor.from_pretrained(nome)
        with torch.no_grad():
            p2 = torch.cat([m2(**pr(images=f['foto'].resize((224, 224)), return_tensors='pt')).logits.softmax(1) for f in fotos])
        rot = [m2.config.id2label[i].lower() for i in range(p2.shape[1])]
        ordem = [next(i for i, r in enumerate(rot) if r in (dados.CLASSES[c], c)) for c in NOMES]
        res['fotos_comuns_modelo_aberto'] = medir(p2[:, ordem], y)
    except Exception as e:
        res['modelo_aberto_erro'] = repr(e)[:400]
    (SAIDA / 'resultado.json').write_text(json.dumps(res, ensure_ascii=False, indent=1))
    print(res, flush=True)
