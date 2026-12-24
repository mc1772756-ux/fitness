"""Monta o corpo (MakeHuman, CC0) para um sexo: forma, peças e esqueleto."""
import gzip
import json
import pathlib
import sys

import numpy as np

ETNIAS = ('african', 'asian', 'caucasian')


def ler_obj(base):
    """Vértices, uv e faces por grupo do arquivo base.obj."""
    v, vt, grupos, atual = [], [], {}, None
    for linha in (base / '3dobjs/base.obj').read_text().splitlines():
        p = linha.split()
        if not p:
            continue
        if p[0] == 'v':
            v.append([float(x) for x in p[1:4]])
        elif p[0] == 'vt':
            vt.append([float(x) for x in p[1:3]])
        elif p[0] == 'g':
            atual = p[1]
        elif p[0] == 'f':
            face = [tuple(int(i) - 1 for i in q.split('/')[:2]) for q in p[1:]]
            grupos.setdefault(atual, []).append(face)
    return np.array(v), np.array(vt), grupos


def somar(v, arquivo, peso):
    """Aplica um molde (.target) sobre os vértices."""
    with gzip.open(arquivo, 'rt') as f:
        for linha in f:
            p = linha.split()
            if len(p) == 4 and not p[0].startswith('#'):
                v[int(p[0])] += peso * np.array([float(x) for x in p[1:]])


def moldar(base, v, sexo, musculo=1.0):
    """Adulto jovem, peso médio, músculo alto, proporções ideais."""
    pasta = base / 'targets/macrodetails'
    v = v.copy()
    for etnia in ETNIAS:
        somar(v, pasta / f'{etnia}-{sexo}-young.target.gz', 1 / 3)
    alto = f'universal-{sexo}-young-maxmuscle-averageweight.target.gz'
    medio = f'universal-{sexo}-young-averagemuscle-averageweight.target.gz'
    somar(v, pasta / alto, musculo)
    somar(v, pasta / medio, 1 - musculo)
    ideal = f'{sexo}-young-{"max" if musculo > .5 else "average"}muscle'
    arq = pasta / 'proportions' / f'{ideal}-averageweight-idealproportions.target.gz'
    somar(v, arq, .8)
    return v


def esqueleto(base, v, grupos):
    """Ossos do esqueleto de jogo: pai, início e fim, na forma atual."""
    ossos = json.loads((base / 'rigs/standard/rig.game_engine.json').read_text())
    ossos = ossos.get('bones', ossos)

    def ponto(d):
        nome = d.get('cube_name')
        if nome in grupos:
            ids = sorted({i for f in grupos[nome] for i, _ in f})
            return v[ids].mean(0)
        if d.get('vertex_indices'):
            return v[d['vertex_indices']].mean(0)
        return np.array(d['default_position'])[[0, 2, 1]] * [10, 10, -10]

    return {
        n: {'pai': o['parent'], 'a': ponto(o['head']), 'b': ponto(o['tail'])}
        for n, o in ossos.items()
    }


def pesos(base, n):
    """Para cada vértice, os 4 ossos que mais o movem."""
    dados = json.loads((base / 'rigs/standard/weights.game_engine.json').read_text())
    nomes = sorted(dados['weights'])
    m = np.zeros((n, len(nomes)))
    for k, nome in enumerate(nomes):
        for i, w in dados['weights'][nome]:
            m[i, k] = w
    ids = np.argsort(-m, 1)[:, :4]
    w = np.take_along_axis(m, ids, 1)
    w /= np.maximum(w.sum(1, keepdims=True), 1e-9)
    return nomes, ids, w


def carregar(pasta, sexo, musculo=1.0):
    base = pathlib.Path(pasta)
    v0, vt, grupos = ler_obj(base)
    v = moldar(base, v0, sexo, musculo)
    ossos = esqueleto(base, v, grupos)
    return v, vt, grupos, ossos, pesos(base, len(v))


if __name__ == '__main__':
    v, vt, g, ossos, _ = carregar(sys.argv[1], 'male')
    corpo = sorted({i for f in g['body'] for i, _ in f})
    print(len(corpo), v[corpo].min(0), v[corpo].max(0), len(g['body']))
    for n in ('pelvis', 'spine_03', 'neck_01', 'head', 'clavicle_l', 'upperarm_l',
              'lowerarm_l', 'hand_l', 'thigh_l', 'calf_l', 'foot_l', 'ball_l'):
        print(n, ossos[n]['a'].round(2), ossos[n]['b'].round(2))
