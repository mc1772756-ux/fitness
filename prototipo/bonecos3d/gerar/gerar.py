"""Gera os dados dos bonecos 3D.  uso: python3 gerar.py <pasta mpfb2> <saída.js>"""
import base64
import io
import json
import sys

import numpy as np
from PIL import Image

import assar
import malha
import tenis

TAM = 1024


def normais(v, faces):
    n = np.zeros_like(v)
    for f in faces:
        ids = [i for i, _ in f]
        p = v[ids]
        nf = np.cross(p[2] - p[0], p[(3 % len(ids))] - p[1]) if len(ids) == 4 else \
            np.cross(p[1] - p[0], p[2] - p[0])
        n[ids] += nf
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)


def soma_ossos(nomes, ids, w, quais):
    marca = np.array([quais(n) for n in nomes], float)
    return (marca[ids] * w).sum(1)


def regioes(nomes, ids, w, v):
    def e(*lista):
        return soma_ossos(nomes, ids, w, lambda n: n in lista)
    tronco = soma_ossos(nomes, ids, w, lambda n: n.startswith(
        ('spine', 'pelvis', 'neck', 'clavicle', 'breast', 'Root')))
    r = {'tronco': tronco}
    for s, lado in (('l', v[:, 0] > 0), ('r', v[:, 0] < 0)):
        r[f'braco_{s}'] = e(f'upperarm_{s}') + .6 * e(f'clavicle_{s}')
        r[f'antebraco_{s}'] = e(f'lowerarm_{s}')
        r[f'coxa_{s}'] = e(f'thigh_{s}') + .5 * e('pelvis') * lado
        r[f'canela_{s}'] = e(f'calf_{s}')
    r['pe'] = soma_ossos(nomes, ids, w, lambda n: n.startswith(('foot', 'ball')))
    r['cabeca'] = e('head')
    r['mao'] = soma_ossos(nomes, ids, w, lambda n: n.startswith(
        ('hand', 'thumb', 'index', 'middle', 'ring', 'pinky')))
    return r


def alisar(v, faces, quais, voltas):
    """Tira os dedos dos pés: cada ponto vai para a média dos vizinhos."""
    viz = {}
    for f in faces:
        ids = [i for i, _ in f]
        for a, b in zip(ids, ids[1:] + ids[:1]):
            viz.setdefault(a, set()).add(b)
            viz.setdefault(b, set()).add(a)
    for _ in range(voltas):
        novo = v.copy()
        for i in quais:
            if i in viz:
                novo[i] = v[list(viz[i])].mean(0)
        v = novo
    return v


def roupa(sexo, ossos, pos, reg):
    """0 pele, 1 bermuda, 2 top, 3 tênis, 6 elástico."""
    k = assar.marcos(ossos)
    y = (pos[:, 1] - k['y0']) / k['alt']
    x = np.abs(pos[:, 0]) / k['ombro']
    r = np.zeros(len(pos), np.uint8)
    joelho = ossos['calf_l']['a'][1]
    quadril = ossos['thigh_l']['a'][1]
    fim = quadril + (joelho - quadril) * (.55 if sexo == 'male' else .34)
    topo = .13 if sexo == 'male' else .16
    coxas = reg['coxa_l'] + reg['coxa_r'] + reg['tronco']
    bermuda = (y < topo) & (pos[:, 1] > fim) & (coxas > .5)
    r[bermuda] = 1
    r[bermuda & (y > topo - .035)] = 6
    if sexo == 'female':
        decote = .755 - .045 * np.clip(1 - (x / .36) ** 2, 0, 1)
        cava = .84 - .2 * np.clip((y - .62) / .16, 0, 1) ** 1.5
        alca = (np.abs(x - (.47 - .25 * (y - .8))) < .085) & (y < 1.0) & (y > .7)
        top = (y > .495) & (((y < decote) & (x < cava)) | alca)
        top &= (reg['tronco'] + .5 * (y < .8) > .45) & (reg['cabeca'] < .2)
        r[top] = 2
        r[top & (y < .53)] = 6
    meia = (reg['pe'] + reg['canela_l'] + reg['canela_r'] > .5)
    r[meia & (pos[:, 1] < ossos['foot_l']['a'][1] + .42)] = 9
    r[(reg['cabeca'] > .5) | (reg['mao'] > .5)] = 7
    return r


def couro(sexo, pos, olho, reg):
    """Onde nasce o cabelo, com a borda suave."""
    zs = [-1.2, -.2, .35, .75, 1.2, 2.2]
    baixo = -.62 if sexo == 'male' else -.75
    linha = np.array([baixo, -.55, -.24, .16, .46, .52]) + olho
    x = np.abs(pos[:, 0])
    testa = np.clip((pos[:, 2] - .7) / .4, 0, 1)
    forma = .07 * np.exp(-((x - .42) / .14) ** 2) - .3 * np.clip((x - .5) / .2, 0, 1)
    forma += .018 * np.sin(x * 34) - .04 * np.exp(-(x / .2) ** 2)
    limite = np.interp(pos[:, 2], zs, linha) + forma * testa
    topo = (pos[:, 1] > limite) & (reg['cabeca'] > .45)
    orelha = (np.abs(pos[:, 0]) > .7) & (pos[:, 1] < olho + .2)
    return topo & ~(orelha & (pos[:, 2] > -.3) & (pos[:, 2] < .5))


def rosto(pos, nor, olhos, boca, reg, r):
    """Pinta sobrancelhas (5) e lábios (4)."""
    frente = (nor[:, 2] > .35) & (reg['cabeca'] > .6)
    for c in olhos:
        dx = (pos[:, 0] - c[0]) / .2
        dy = (pos[:, 1] - (c[1] + .19 + .02 * dx * np.sign(c[0]) - .06 * dx * dx)) / .034
        r[frente & (dx * dx < 1.1) & (np.abs(dy) < 1 - .3 * np.abs(dx))] = 5
    dx = (pos[:, 0] - boca[0]) / .23
    dy = (pos[:, 1] - boca[1]) / .07
    r[frente & (dx * dx + dy * dy < 1)] = 4
    return r


def rasterizar(faces, v, vt, valores, TAM):
    """Para cada ponto da textura, interpola os valores dos vértices."""
    n = valores.shape[1]
    out = np.zeros((TAM, TAM, n))
    cheio = np.zeros((TAM, TAM), bool)
    for f in faces:
        for tri in ((0, 1, 2), (0, 2, 3))[:len(f) - 2]:
            ids = [f[k][0] for k in tri]
            uv = vt[[f[k][1] for k in tri]] * TAM
            uv[:, 1] = TAM - uv[:, 1]
            lo = np.clip(np.floor(uv.min(0) - 1), 0, TAM - 1).astype(int)
            hi = np.clip(np.ceil(uv.max(0) + 1), 0, TAM - 1).astype(int)
            xs, ys = np.meshgrid(np.arange(lo[0], hi[0] + 1) + .5,
                                 np.arange(lo[1], hi[1] + 1) + .5)
            a, b, c = uv
            det = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
            if abs(det) < 1e-9:
                continue
            l1 = ((b[1] - c[1]) * (xs - c[0]) + (c[0] - b[0]) * (ys - c[1])) / det
            l2 = ((c[1] - a[1]) * (xs - c[0]) + (a[0] - c[0]) * (ys - c[1])) / det
            l3 = 1 - l1 - l2
            folga = -.6 / max(np.sqrt(abs(det)), 1)
            m = (l1 >= folga) & (l2 >= folga) & (l3 >= folga)
            iy, ix = ys[m].astype(int), xs[m].astype(int)
            out[iy, ix] = np.stack([l1[m], l2[m], l3[m]], 1) @ valores[ids]
            cheio[iy, ix] = True
    return out, cheio


def sangrar(img, cheio, voltas=4):
    """Espalha a cor para fora das costuras da textura."""
    for _ in range(voltas):
        for eixo, d in ((0, 1), (0, -1), (1, 1), (1, -1)):
            novo = np.roll(cheio, d, eixo) & ~cheio
            img[novo] = np.roll(img, d, eixo)[novo]
            cheio |= novo
    return img


def png(img):
    b = io.BytesIO()
    Image.fromarray(img).save(b, 'PNG')
    return base64.b64encode(b.getvalue()).decode()


def b64(a):
    return base64.b64encode(a.tobytes()).decode()


def gerar(pasta, sexo):
    v, vt, grupos, ossos, (nomes, ids, w) = malha.carregar(pasta, sexo)
    corpo = grupos['body']
    reg = regioes(nomes, ids, w, v)
    pes = np.nonzero(reg['pe'] > .55)[0]
    v = alisar(v, corpo, pes, 14)
    if sexo == 'female':
        # o top esconde os mamilos: alisa o peito por baixo dele
        antes = roupa(sexo, ossos, v, reg)
        peito = np.nonzero(((antes == 2) | (antes == 6)) & (v[:, 2] > .5))[0]
        v = alisar(v, corpo, peito, 6)
    nor = normais(v, corpo)
    forca = 1.0 if sexo == 'male' else .62

    # textura: músculos (1024), roupa, rosto e cabelo (2048, para a borda ficar lisa)
    campos = [v, nor] + [reg[k][:, None] for k in sorted(reg)]
    tudo = np.concatenate(campos, 1)

    def centro(nome):
        ids_ = sorted({i for f in grupos[nome] for i, _ in f})
        return v[ids_].mean(0)
    olhos = [centro('helper-l-eye'), centro('helper-r-eye')]
    boca = (centro('helper-upper-teeth') + centro('helper-lower-teeth')) / 2

    def campos_de(tam):
        tex, cheio = rasterizar(corpo, v, vt, tudo, tam)
        rt = {k: tex[..., 6 + i][cheio] for i, k in enumerate(sorted(reg))}
        return tex[..., :3][cheio], tex[..., 3:6][cheio], rt, cheio

    p, n, rt, cheio = campos_de(TAM)
    tela = assar.pintar(ossos, p, n, rt, forca)
    pm = roupa(sexo, ossos, p, rt)
    g = np.zeros((TAM, TAM), np.uint8)
    g[cheio] = tela.grupo * 20
    b = np.zeros((TAM, TAM, 3), np.uint8)
    nu = np.where((pm == 7) | (pm == 9), 0, np.where(pm > 0, .25, 1))
    b[cheio, 0] = np.clip(tela.altura / .16 * 255, 0, 255) * nu
    b[cheio, 1] = (np.sin(tela.fibra * 75) * .5 + .5) * 255
    b[cheio, 2] = tela.sulco * 255 * nu
    b = sangrar(b, cheio.copy())
    g = sangrar(np.dstack([g, g, g]), cheio.copy())[..., 0]

    p, n, rt, cheio = campos_de(2 * TAM)
    panos = rosto(p, n, olhos, boca, rt, roupa(sexo, ossos, p, rt))
    panos[couro(sexo, p, olhos[0][1], rt)] = 8
    a = np.zeros((2 * TAM, 2 * TAM, 3), np.uint8)
    a[cheio, 1] = panos * 25
    a[..., 0] = np.repeat(np.repeat(g, 2, 0), 2, 1)
    a = sangrar(a, cheio.copy(), 6)

    # relevo na própria malha e volume da roupa
    tv = assar.pintar(ossos, v, nor, reg, forca)
    pano = roupa(sexo, ossos, v, reg)
    v = v + nor * (tv.altura * np.where(pano == 0, .6, .3) * ((pano != 7) & (pano != 9)))[:, None]
    fora = np.where(((pano > 0) & (pano < 7)) | (pano == 9), .025, 0)
    v = v + nor * fora[:, None]

    # peças: corpo, olhos e cabelo
    osso_cabeca = nomes.index('head')
    saida = {'pos': [], 'uv': [], 'peca': [], 'osso': [], 'peso': [], 'idx': []}
    mapa = {}

    def vert(chave, pos, uv, osso, peso, peca):
        if chave not in mapa:
            mapa[chave] = len(saida['pos'])
            saida['pos'].append(pos)
            saida['uv'].append(uv)
            saida['osso'].append(osso)
            saida['peso'].append(peso)
            saida['peca'].append(peca)
        return mapa[chave]

    def face(q):
        saida['idx'] += [q[0], q[1], q[2]]
        if len(q) == 4:
            saida['idx'] += [q[0], q[2], q[3]]

    chao_pe = v[pes, 1].min()
    escondido = (reg['pe'] > .5) & (v[:, 1] < chao_pe + .62)
    for peca, nome in ((0, 'body'), (1, 'helper-l-eye'), (1, 'helper-r-eye')):
        for f in grupos[nome]:
            if peca == 0 and all(escondido[i] for i, _ in f):
                continue
            face([vert((peca, i, t), v[i], vt[t], ids[i], w[i], peca) for i, t in f])
    tenis.fazer(nomes, ossos, v[pes], chao_pe, vert, face)
    cabelo(sexo, v, normais(v, corpo), corpo, reg, olhos, vert, face, ids, w,
           osso_cabeca)

    pos = np.array(saida['pos'])
    chao = chao_pe
    pos[:, 1] -= chao
    ordem = list(ossos)
    return {
        'n': len(pos),
        'pos': b64(pos.astype('<f4')),
        'uv': b64(np.array(saida['uv'], '<f4')),
        'peca': b64(np.array(saida['peca'], 'u1')),
        'osso': b64(np.array([[ordem.index(nomes[i]) for i in q]
                              for q in saida['osso']], 'u1')),
        'peso': b64(np.round(np.array(saida['peso']) * 255).astype('u1')),
        'idx': b64(np.array(saida['idx'], '<u2')),
        'ossos': [{'n': n, 'pai': o['pai'] or '',
                   'a': (o['a'] - [0, chao, 0]).round(4).tolist(),
                   'b': (o['b'] - [0, chao, 0]).round(4).tolist()}
                  for n, o in ossos.items()],
        'olhos': [(c - [0, chao, 0]).round(4).tolist() for c in olhos],
        'texA': png(a),
        'texB': png(b),
    }


def cabelo(sexo, v, nor, corpo, reg, olhos, vert, face, ids, w, osso_cabeca):
    """Touca de cabelo sobre o couro; rabo de cavalo na mulher."""
    olho = olhos[0][1]
    topo = couro(sexo, v - [0, .14, 0], olho, reg)
    alto = .055 if sexo == 'male' else .11
    for f in corpo:
        if all(topo[i] for i, _ in f):
            q = []
            for i, _ in f:
                franja = 1 + (v[i, 1] > olho + .75) * (.8 if sexo == 'male' else .3)
                q.append(vert((2, i), v[i] + nor[i] * alto * franja, (0, 0),
                              ids[i], w[i], 2))
            face(q)
    if sexo == 'male':
        return
    cab = v[topo]
    z0 = cab[:, 2].min()
    base = np.array([0, olho + .35, z0 + .12])
    pontos = [(0, 0, .05, .2), (0, .12, -.28, .26), (0, -.12, -.62, .34),
              (0, -.62, -.78, .34), (0, -1.15, -.74, .27), (0, -1.62, -.62, .15),
              (0, -1.95, -.55, .03)]
    lados, aneis = 12, []
    for k, (x, y, z, r) in enumerate(pontos):
        anel = []
        for j in range(lados):
            t = 2 * np.pi * j / lados
            p = base + [x + r * np.cos(t), y + r * .5 * np.sin(t), z + r * .8 * np.sin(t)]
            um = np.array([osso_cabeca, 0, 0, 0])
            anel.append(vert((3, k, j), p, (0, 0), um, np.array([1., 0, 0, 0]), 2))
        aneis.append(anel)
    for a, b in zip(aneis, aneis[1:]):
        for j in range(lados):
            face([a[j], a[(j + 1) % lados], b[(j + 1) % lados], b[j]])


if __name__ == '__main__':
    dados = {s: gerar(sys.argv[1], nome) for s, nome in (('m', 'male'), ('f', 'female'))}
    open(sys.argv[2], 'w').write('const DADOS=' + json.dumps(dados) + ';\n')
    for s, d in dados.items():
        print(s, d['n'], {k: len(d[k]) // 1024 for k in ('pos', 'idx', 'texA', 'texB')})
