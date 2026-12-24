"""Treina um modelo (nome no argumento) por um tempo fixo e mede nos três testes."""
import json, math, random, sys, time, copy
from pathlib import Path
import numpy as np, torch, torchvision
from torch import nn
from PIL import Image, ImageEnhance
from torchvision.transforms import v2
import dados
from treino_util import medir

NOME = sys.argv[1]; MINUTOS = float(sys.argv[2]); DEST = Path('/tmp/fotos2'); SAIDA = Path('/tmp/saida'); SAIDA.mkdir(exist_ok=True)
NOMES = sorted(dados.CLASSES); torch.manual_seed(7); torch.set_num_threads(4)
NORMA = v2.Compose([v2.ToImage(), v2.ToDtype(torch.float32, scale=True), v2.Normalize([.485, .456, .406], [.229, .224, .225])])
AUMENTO = v2.Compose([v2.RandomResizedCrop(224, scale=(.45, 1.0), antialias=True), v2.RandomHorizontalFlip(),
                      v2.RandomRotation(20), v2.ColorJitter(.35, .35, .35, .03), v2.RandomGrayscale(.02)])

def listar(grupo):
    return [(p, int(p.parent.name)) for p in sorted((DEST / grupo).rglob('*.jpg'))]

class Fotos(torch.utils.data.Dataset):
    def __init__(self, itens, treino, preto=False):
        self.itens, self.treino, self.preto = itens, treino, preto
    def __len__(self): return len(self.itens)
    def __getitem__(self, k):
        p, y = self.itens[k]; im = Image.open(p).convert('RGB')
        if p.with_suffix('.png').exists():   # recorte com máscara: inventa o fundo
            r = random.Random() if self.treino else random.Random(1000 + k)
            im = dados.compor(im, Image.open(p.with_suffix('.png')), r, tam=256 if self.treino else 224, preto=self.preto)
        if self.treino: return NORMA(AUMENTO(im)), y
        return NORMA(im.resize((224, 224), Image.BILINEAR)), y

def carregar(itens, treino=False, preto=False, **kw):
    return torch.utils.data.DataLoader(Fotos(itens, treino, preto), batch_size=48, num_workers=4, multiprocessing_context='fork', **kw)

@torch.no_grad()
def avaliar(modelo, itens, preto=False):
    modelo.eval(); p, y = [], []
    for x, t in carregar(itens, preto=preto): p.append(modelo(x).softmax(1)); y.append(t)
    return medir(torch.cat(p).numpy(), torch.cat(y).numpy())

treino = listar('real_treino') + listar('mendeley_treino')
val_real, val_m = listar('real_val'), listar('mendeley_val')
conta = np.bincount([y for _, y in treino], minlength=len(NOMES))
print('treino', len(treino), dict(zip(NOMES, conta.tolist())), flush=True)
# classes raras aparecem mais vezes
amostrador = torch.utils.data.WeightedRandomSampler([float(conta[y]) ** -.6 for _, y in treino], len(treino))
dl = carregar(treino, True, sampler=amostrador, drop_last=True)

modelo = getattr(torchvision.models, NOME)(weights='DEFAULT')
modelo.classifier[-1] = nn.Linear(modelo.classifier[-1].in_features, len(NOMES))
base_lr, cab_lr = 3e-4, 1.5e-3
opt = torch.optim.AdamW([{'params': modelo.features.parameters(), 'lr': 0, 'base': base_lr},
                         {'params': modelo.classifier.parameters(), 'lr': 0, 'base': cab_lr}], weight_decay=.05)
perda = nn.CrossEntropyLoss(label_smoothing=.1)
T0 = time.time(); melhor, estado, ep = -1, None, 0
while True:
    feito = (time.time() - T0) / (MINUTOS * 60)
    if feito >= 1 or ep >= 45: break
    modelo.train()
    for x, y in dl:
        t = min((time.time() - T0) / (MINUTOS * 60), 1); t = max(t, 0)
        fator = min(t / .08 + .1, 1) * (.5 * (1 + math.cos(math.pi * max(t, ep / 45))))
        for g in opt.param_groups: g['lr'] = g['base'] * max(fator, .01)
        opt.zero_grad(); perda(modelo(x), y).backward(); opt.step()
    ep += 1
    a, b = avaliar(modelo, val_real), avaliar(modelo, val_m)
    nota = .7 * a['f1_medio'] + .3 * b['f1_medio']
    if nota > melhor: melhor, estado = nota, copy.deepcopy(modelo.state_dict())
    print(f"época {ep} val real {a['acerto']} val recortes {b['acerto']} ({(time.time() - T0) / 60:.0f} min)", flush=True)
    torch.save(estado, SAIDA / f'{NOME}.pt')
modelo.load_state_dict(estado); modelo.eval()

res = {'modelo': NOME, 'epocas': ep, 'nota_validacao': round(float(melhor), 3), 'fotos_treino': len(treino),
       'val_real': avaliar(modelo, val_real), 'teste_real': avaliar(modelo, listar('teste_real')), 'teste_foodseg': avaliar(modelo, listar('teste_foodseg')),
       'teste_recortes': avaliar(modelo, listar('mendeley_teste'), preto=True)}
import onnx
from onnxconverter_common import float16
arq = SAIDA / f'{NOME}.onnx'
torch.onnx.export(modelo, torch.zeros(1, 3, 224, 224), str(arq), input_names=['foto'], output_names=['notas'], dynamo=False, opset_version=17)
res['mb'] = round(arq.stat().st_size / 1e6, 1)
if res['mb'] > 24:   # limite de arquivo da Cloudflare: 25 MB
    onnx.save(float16.convert_float_to_float16(onnx.load(str(arq)), keep_io_types=True), str(arq))
    res['mb'] = round(arq.stat().st_size / 1e6, 1)
import onnxruntime as ort
s = ort.InferenceSession(str(arq))
p, y = [], []
for x, t in carregar(listar('teste_real')):
    for i in range(len(x)): p.append(s.run(None, {'foto': x[i:i + 1].numpy()})[0][0])
    y += t.tolist()
res['teste_real_onnx'] = medir(np.array(p), np.array(y))
(SAIDA / f'{NOME}.json').write_text(json.dumps(res, ensure_ascii=False, indent=1))
print(res, flush=True)
