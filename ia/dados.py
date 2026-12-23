"""Baixa as fotos, separa treino/validação/teste sem repetir fotos parecidas e cria fundos novos."""
import io, json, random, time, urllib.request, concurrent.futures as cf
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

BASE = 'https://data.mendeley.com/public-api/datasets/7n36jtcpv3'
AGENTE = {'User-Agent': 'passo-e-prato-research/1.0'}
CLASSES = {'beans': 'feijão', 'beef': 'carne bovina', 'beet': 'beterraba', 'cabbage': 'repolho roxo',
           'carrot': 'cenoura', 'cassava': 'mandioca', 'chicken': 'frango', 'corn': 'milho', 'egg': 'ovo',
           'farofa': 'farofa', 'fries': 'batata frita', 'mashed': 'purê', 'mayo(potato salad)': 'maionese de batata',
           'milanesesteak': 'bife à milanesa', 'noodles': 'macarrão', 'pastaredsauce': 'macarrão ao molho vermelho',
           'pumpkin': 'abóbora', 'rice': 'arroz', 'salad': 'salada', 'tomato': 'tomate'}

def abrir(url, tentativas=4):
    for n in range(tentativas):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=AGENTE), timeout=90).read()
        except Exception as e:
            if n == tentativas - 1: raise
            espera = getattr(e, 'headers', None) and e.headers.get('Retry-After')
            time.sleep(min(int(espera), 60) if espera and espera.isdigit() else 5 * (n + 1))

def baixar(destino=Path('/tmp/fotos')):
    pastas = {f['id']: f for f in json.loads(abrir(BASE + '/folders/2'))}
    treino = next(i for i, f in pastas.items() if f['name'] == 'training_set')
    tarefas = []
    for i, f in pastas.items():
        if f.get('parent_id') != treino or f['name'] not in CLASSES: continue
        for a in json.loads(abrir(f'{BASE}/files?folder_id={i}&version=2')):
            tarefas.append((destino / f['name'] / a['filename'], a['content_details']['download_url']))
    def um(t):
        t[0].parent.mkdir(parents=True, exist_ok=True)
        if not t[0].exists(): t[0].write_bytes(abrir(t[1]))
    with cf.ThreadPoolExecutor(8) as ex: list(ex.map(um, tarefas))
    return destino

def eh_mascara(im):
    a = np.asarray(im.convert('L'))
    return ((a < 30) | (a > 225)).mean() > 0.97

def pares(pasta):
    """Devolve (classe, foto, máscara). A máscara é a imagem quase só preta e branca do par."""
    saida = []
    for c in sorted(CLASSES):
        for p in sorted((pasta / c).glob('*.jpg')):
            if p.stem.endswith('_'): continue
            q = p.with_name(p.stem + '_.jpg')
            if not q.exists(): continue
            a, b = Image.open(p).convert('RGB'), Image.open(q).convert('RGB')
            foto, masc = (b, a) if eh_mascara(a) and not eh_mascara(b) else (a, b)
            if masc.size != foto.size: masc = masc.resize(foto.size)
            m = masc.convert('L').point(lambda v: 255 if v > 127 else 0)
            caixa = m.getbbox() if eh_mascara(masc) else None
            if caixa is None:  # sem máscara utilizável: tudo que não é preto
                m = foto.convert('L').point(lambda v: 255 if v > 12 else 0); caixa = m.getbbox()
            if caixa: saida.append((c, foto.crop(caixa), m.crop(caixa)))
    return saida

def assinatura(im):
    a = np.asarray(im.convert('L').resize((17, 16)), dtype=np.int16)
    return (a[:, 1:] > a[:, :-1]).flatten()

def separar(itens, semente=7, limite=40):
    """70/15/15 por classe; fotos quase iguais ficam sempre no mesmo grupo."""
    rnd, partes = random.Random(semente), {'treino': [], 'val': [], 'teste': []}
    for c in sorted({i[0] for i in itens}):
        grupos = []
        for it in (i for i in itens if i[0] == c):
            h = assinatura(it[1])
            perto = [g for g in grupos if any((h != x).sum() <= limite for x, _ in g)]
            novo = [(h, it)] + [e for g in perto for e in g]
            grupos = [g for g in grupos if not any(g is p for p in perto)] + [novo]
        rnd.shuffle(grupos)
        total = sum(map(len, grupos)); n = {'teste': 0, 'val': 0}
        for g in grupos:
            alvo = next((k for k in ('teste', 'val') if n[k] < round(total * .15)), 'treino')
            if alvo in n: n[alvo] += len(g)
            partes[alvo] += [it for _, it in g]
    return partes

def fundo(tam, rnd):
    """Fundo inventado (mesa, toalha e prato), para o modelo não depender do fundo preto."""
    cor = tuple(rnd.randrange(30, 256) for _ in range(3))
    g = np.random.default_rng(rnd.randrange(1 << 30))
    ruido = g.integers(-35, 36, (tam // 8, tam // 8, 1))
    base = np.clip(np.array(cor) + ruido, 0, 255).astype(np.uint8)
    im = Image.fromarray(base).resize((tam, tam), Image.BILINEAR)
    if rnd.random() < .7:
        v = rnd.randrange(190, 256); r = rnd.uniform(.02, .12) * tam
        ImageDraw.Draw(im).ellipse([r, r, tam - r, tam - r], fill=(v, v, v - rnd.randrange(0, 20)))
    return im

def compor(foto, mascara, rnd, tam=224, preto=False):
    lado = rnd.uniform(.6, 1.0) * tam
    e = lado / max(foto.size)
    s = (max(1, round(foto.width * e)), max(1, round(foto.height * e)))
    tela = Image.new('RGB', (tam, tam)) if preto else fundo(tam, rnd)
    pos = (rnd.randint(0, tam - s[0]), rnd.randint(0, tam - s[1]))
    m = mascara.resize(s).filter(ImageFilter.GaussianBlur(1))
    tela.paste(foto.resize(s, Image.BILINEAR), pos, m)
    return tela
