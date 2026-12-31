"""Cinco corpos reais (MakeHuman, CC0) na mesma malha do app: só a posição dos pontos muda.
uso: python3 corpos.py <pasta gerar> <pasta mpfb2> <boneco3d/dados> <saida.json>"""
import base64
import json
import pathlib
import sys

import numpy as np

sys.path.insert(0, sys.argv[1])
import assar  # noqa: E402
import gerar as G  # noqa: E402
import malha  # noqa: E402

# acima de 1 passa um pouco do molde mais pesado, na mesma direção dele
# musculo, peso e idade vão de 0 a 1 (0.5 é a média); ideal: quanto puxa para o corpo atlético
CORPOS = {
    'iniciante': dict(musculo=.32, peso=.22, idade=0, ideal=.35, relevo=.1, peca='camiseta'),
    'saude': dict(musculo=.46, peso=.55, idade=.55, ideal=.3, relevo=.1, peca='camiseta',
                  mais={'stomach/stomach-tone-decr': .4}),
    'musculo': dict(musculo=.98, peso=.52, idade=0, ideal=.75, relevo=.8, peca='sem'),
    'peso': dict(musculo=.44, peso=1.0, idade=0, ideal=.4, relevo=.06, peca='camiseta',
                 mais={'stomach/stomach-tone-decr': .4}),
    'corredor': dict(musculo=.66, peso=.34, idade=0, ideal=.7, relevo=.45, peca='regata'),
    'forca': dict(musculo=.96, peso=.74, idade=0, ideal=.6, relevo=.55, peca='sem'),
}
TRONCO = ('pelvis', 'spine', 'clavicle', 'breast', 'Root', 'neck')
BRACO = ('upperarm', 'lowerarm', 'hand', 'thumb', 'index', 'middle', 'ring', 'pinky')


def partes(x, nomes):
    baixo, alto = max(0, 1 - 2 * x), max(0, 2 * x - 1)
    return [(n, k) for n, k in zip(nomes, (baixo, 1 - baixo - alto, alto)) if abs(k) > 1e-9]


def moldar(base, v, sexo, c):
    pasta = base / 'targets/macrodetails'
    v = v.copy()
    for idade, ki in (('young', 1 - c['idade']), ('old', c['idade'])):
        if not ki:
            continue
        for e in malha.ETNIAS:
            malha.somar(v, pasta / f'{e}-{sexo}-{idade}.target.gz', ki / 3)
        for m, km in partes(c['musculo'], ('minmuscle', 'averagemuscle', 'maxmuscle')):
            for p, kp in partes(c['peso'], ('minweight', 'averageweight', 'maxweight')):
                nome = f'{sexo}-{idade}-{m}-{p}'
                k = ki * km * kp
                malha.somar(v, pasta / f'universal-{nome}.target.gz', k)
                arq = pasta / 'proportions' / f'{nome}-idealproportions.target.gz'
                malha.somar(v, arq, k * c['ideal'])
    for nome, k in c.get('mais', {}).items():
        malha.somar(v, base / 'targets' / f'{nome}.target.gz', k)
    return v


def suave(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def pano(v, ossos, nomes, ids, w, peca):
    """Positivo onde a camiseta ou a regata cobre."""
    if peca == 'sem':
        return np.full(len(v), -1.)
    wb = G.soma_ossos(nomes, ids, w, lambda n: n.startswith(BRACO))
    wp = G.soma_ossos(nomes, ids, w, lambda n: n == 'head')
    om, co = ossos['upperarm_l']['a'], ossos['lowerarm_l']['a']
    q = np.c_[np.abs(v[:, 0]), v[:, 1:]]
    t = (q - om) @ (co - om) / ((co - om) @ (co - om))
    yq, gola = ossos['thigh_l']['a'][1], ossos['neck_01']['a'][1] + .12
    decote = gola - .5 * suave(.1, 1.2, q[:, 2]) + .12 * q[:, 0]
    tronco = np.minimum(q[:, 1] - yq + .25, decote - q[:, 1])
    if peca == 'regata':
        cava = om[0] - .5 - q[:, 0]
        alto = q[:, 1] > om[1] - 1.9
        tronco = np.where(alto, np.minimum(tronco, cava), tronco)
        manga = np.full(len(v), -1.)
    else:
        manga = np.clip((.6 - t) * 3, -1, 1)
    r = tronco * (1 - wb) + manga * wb
    coxa = G.soma_ossos(nomes, ids, w, lambda n: n.startswith(('calf', 'foot')))
    return np.where((wp > .5) | (coxa > .3), -1, r)


def arredondar(v, quais, raio):
    """Troca a ponta (bico, umbigo) por uma curva lisa que segue o que há em volta."""
    if len(quais) < 12:
        return v
    centro = v[quais[np.argmax(v[quais, 2])]]
    d = np.linalg.norm((v[quais] - centro)[:, :2], axis=1)
    m, d = quais[d < raio], d[d < raio]
    x, y = (v[m] - centro)[:, 0], (v[m] - centro)[:, 1]
    a = np.c_[np.ones(len(m)), x, y, x * x, x * y, y * y]
    # o centro pesa pouco: é ele que tem a ponta
    k = (.05 + d / raio)
    c = np.linalg.lstsq(a * k[:, None], v[m, 2] * k, rcond=None)[0]
    t = 1 - suave(.55, 1, d / raio)
    v = v.copy()
    v[m, 2] += (a @ c - v[m, 2]) * t
    return v


def pontos(v, grupos, ossos, reg, sexo, c, masc, veste):
    """Repete os passos do gerar.py, na mesma ordem, para esta forma."""
    corpo = grupos['body']
    pes = masc['pes']
    v = G.alisar(v, corpo, pes, 14)
    if sexo == 'female':
        v = G.alisar(v, corpo, masc['peito'], 6)
    nor = G.normais(v, corpo)
    forca = c['relevo'] * (1 if sexo == 'male' else .62)
    tv = assar.pintar(ossos, v, nor, reg, forca)
    p = masc['pano']
    v = v + nor * (tv.altura * np.where(p == 0, .6, .3) * ((p != 7) & (p != 9)))[:, None]
    v = v + nor * np.where(((p > 0) & (p < 7)) | (p == 9), .03, 0)[:, None]
    # tecido: apaga o relevo do corpo por baixo e fica um pouco solto
    coberto = np.nonzero(veste > 0)[0]
    if len(coberto):
        v = G.alisar(v, corpo, np.nonzero(veste > .3)[0], 5)
        # tecido passa reto entre os seios, sem marcar
        busto = coberto[(reg['tronco'][coberto] > .5) & (v[coberto, 2] > .6)
                        & (v[coberto, 1] > ossos['spine_02']['a'][1])]
        v = G.alisar(v, corpo, busto, 14)
        for lado in (1, -1):
            v = arredondar(v, busto[v[busto, 0] * lado > .3], .8)
        meio = coberto[(np.abs(v[coberto, 0]) < 1.2) & (v[coberto, 2] > .4)
                       & (v[coberto, 1] < ossos['spine_02']['a'][1] + .3)]
        if c['peso'] > 1:
            v = arredondar(v, meio, 1.05)
        solto = suave(-.05, .12, veste[coberto])[:, None]
        v[coberto] += G.normais(v, corpo)[coberto] * .09 * solto
    return v, nor


def montar(sexo, v, vt, grupos, ossos, reg, nomes, ids, w, masc, veste):
    corpo, saida, mapa, idx, vs = grupos['body'], [], {}, [], []

    def vert(chave, pos, uv, osso, peso, peca):
        if chave not in mapa:
            mapa[chave] = len(saida)
            saida.append(pos)
            vs.append(veste[chave[1]] if chave[0] == 0 else -1)
        return mapa[chave]

    def face(q):
        idx.extend([q[0], q[1], q[2]])
        if len(q) == 4:
            idx.extend([q[0], q[2], q[3]])

    chao = v[masc['pes'], 1].min()
    for peca, nome in ((0, 'body'), (1, 'helper-l-eye'), (1, 'helper-r-eye')):
        for f in grupos[nome]:
            if peca == 0 and all(masc['escondido'][i] for i, _ in f):
                continue
            face([vert((peca, i, t), v[i], vt[t], ids[i], w[i], peca) for i, t in f])
    G.tenis.fazer(nomes, ossos, v[masc['pes']], chao, vert, face)
    olhos = [v[sorted({i for f in grupos[n] for i, _ in f})].mean(0)
             for n in ('helper-l-eye', 'helper-r-eye')]
    antigo = G.couro
    G.couro = lambda *a: masc['couro']
    G.cabelo(sexo, v, G.normais(v, corpo), corpo, reg, olhos, vert, face, ids, w,
             nomes.index('head'))
    G.couro = antigo
    return np.array(saida), idx, np.array(vs), olhos, chao


def mascaras(base, v0, vt, grupos, pes_ossos, sexo):
    """O que é pé, cabelo e roupa sai do corpo que o app já tem: assim a malha não muda."""
    nomes, ids, w = pes_ossos
    v = malha.moldar(base, v0, sexo)
    ossos = malha.esqueleto(base, v, grupos)
    reg = G.regioes(nomes, ids, w, v)
    pes = np.nonzero(reg['pe'] > .55)[0]
    corpo = grupos['body']
    v = G.alisar(v, corpo, pes, 14)
    peito = np.array([], int)
    if sexo == 'female':
        a = G.roupa(sexo, ossos, v, reg)
        peito = np.nonzero(((a == 2) | (a == 6)) & (v[:, 2] > .5))[0]
        v = G.alisar(v, corpo, peito, 6)
    nor = G.normais(v, corpo)
    olho = v[sorted({i for f in grupos['helper-l-eye'] for i, _ in f})].mean(0)[1]
    tv = assar.pintar(ossos, v, nor, reg, 1 if sexo == 'male' else .62)
    p = G.roupa(sexo, ossos, v, reg)
    v = v + nor * (tv.altura * np.where(p == 0, .6, .3) * ((p != 7) & (p != 9)))[:, None]
    v = v + nor * np.where(((p > 0) & (p < 7)) | (p == 9), .025, 0)[:, None]
    chao = v[pes, 1].min()
    return dict(pes=pes, peito=peito, pano=p, couro=G.couro(sexo, v - [0, .14, 0], olho, reg),
                escondido=(reg['pe'] > .5) & (v[:, 1] < chao + .62))


def main():
    base, dados = pathlib.Path(sys.argv[2]), pathlib.Path(sys.argv[3])
    v0, vt, grupos = malha.ler_obj(base)
    po = malha.pesos(base, len(v0))
    nomes, ids, w = po
    saida = {}
    for s, sexo in (('m', 'male'), ('f', 'female')):
        info = json.loads((dados / f'{s}.json').read_text())
        bruto = (dados / f'{s}.bin').read_bytes()
        ini, tam = info['mapa']['idx']
        idx0 = np.frombuffer(bruto[ini:ini + tam], '<u2')
        masc = mascaras(base, v0, vt, grupos, po, sexo)
        for nome, c in CORPOS.items():
            v = moldar(base, v0, sexo, c)
            ossos = malha.esqueleto(base, v, grupos)
            reg = G.regioes(nomes, ids, w, v)
            veste = pano(v, ossos, nomes, ids, w, c['peca'])
            v, _ = pontos(v, grupos, ossos, reg, sexo, c, masc, veste)
            pos, idx, vs, olhos, chao = montar(sexo, v, vt, grupos, ossos, reg, nomes, ids, w,
                                               masc, veste)
            igual = len(idx) == len(idx0) and (np.array(idx) == idx0).all()
            assert igual, (s, nome, len(idx), len(idx0))
            pos[:, 1] -= chao
            t = lambda a: (a - [0, chao, 0]).round(4).tolist()  # noqa: E731
            alt = pos[:, 1].max()
            print(s, nome, len(pos), 'altura', alt.round(2), 'cabeças',
                  round(alt / (alt - (ossos['head']['a'][1] - chao - .55)), 2))
            b = lambda a: base64.b64encode(a.tobytes()).decode()  # noqa: E731
            saida[f'{s}-{nome}'] = {
                'pos': b(np.round(pos * 1500).astype('<i2')),
                'veste': b(np.round(np.clip(vs, -1, 1) * 127).astype('i1')),
                'ossos': [{'n': n, 'pai': o['pai'] or '', 'a': t(o['a']), 'b': t(o['b'])}
                          for n, o in ossos.items()],
                'olhos': [t(o) for o in olhos]}
    pathlib.Path(sys.argv[4]).write_text(json.dumps(saida, separators=(',', ':')))


if __name__ == '__main__':
    main()
