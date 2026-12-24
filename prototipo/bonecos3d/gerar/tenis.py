"""Tênis próprio, no lugar dos dedos do pé."""
import numpy as np

# (z a partir do tornozelo, meia largura, altura, desvio para fora)
FATIAS = [(-.62, .05, .34, 0), (-.56, .30, .66, 0), (-.38, .42, .82, 0),
          (0, .45, .92, 0), (.36, .46, .80, .01), (.75, .50, .64, .02),
          (1.15, .56, .52, .02), (1.55, .57, .44, .01), (1.90, .50, .38, -.02),
          (2.15, .34, .30, -.05), (2.27, .05, .18, -.08)]
LADOS = 20


def fazer(nomes, ossos, pes, chao, vert, face):
    """pes: vértices do corpo que o tênis substitui."""
    for s, sinal in (('l', 1), ('r', -1)):
        tornozelo = ossos[f'foot_{s}']['a']
        ponta = ossos[f'ball_{s}']['a']
        meu = pes[pes[:, 0] * sinal > 0]
        # o tênis segue o meio e o tamanho do pé de verdade
        z0, z1 = meu[:, 2].min(), meu[:, 2].max()
        meio = (meu[:, 0].min() + meu[:, 0].max()) / 2
        largo = (meu[:, 0].max() - meu[:, 0].min()) / 2 / .50
        comp = (z1 - z0 + .12) / 2.89
        aneis = []
        for k, (z, w, h, desvio) in enumerate(FATIAS):
            zz = z0 - .06 + (z + .62) * comp
            f = np.clip((zz - ponta[2]) / .5 + .5, 0, 1)
            anel = []
            for j in range(LADOS):
                t = 2 * np.pi * j / LADOS
                c, sn = np.cos(t), np.sin(t)
                # seção achatada embaixo, redonda em cima
                x = np.sign(c) * abs(c) ** .8 * w * largo
                y = h / 2 + np.sign(sn) * abs(sn) ** (.55 if sn < 0 else .9) * h / 2
                sobe = .10 * np.clip((z - 1.5) / .8, 0, 1)
                p = np.array([meio + (x + desvio) * sinal, chao + y * 1.12 + sobe, zz])
                ids = np.array([nomes.index(f'foot_{s}'), nomes.index(f'ball_{s}'), 0, 0])
                peso = np.array([1 - f, f, 0, 0])
                anel.append(vert((5, s, k, j), p, (0, y), ids, peso, 5))
            aneis.append(anel)
        # tampa o calcanhar e o bico
        for k, anel, vira in ((-1, aneis[0], True), (len(FATIAS), aneis[-1], False)):
            z = FATIAS[0 if vira else -1][0]
            zz = z0 - .06 + (z + .62) * comp
            f = 0 if vira else 1
            ids = np.array([nomes.index(f'foot_{s}'), nomes.index(f'ball_{s}'), 0, 0])
            p = np.array([meio, chao + (.2 if vira else .3), zz])
            c = vert((5, s, k, 0), p, (0, .2), ids, np.array([1 - f, f, 0, 0]), 5)
            for j in range(LADOS):
                t = [c, anel[(j + 1) % LADOS], anel[j]]
                face(t if vira == (sinal > 0) else t[::-1])
        for a, b in zip(aneis, aneis[1:]):
            for j in range(LADOS):
                q = [a[j], a[(j + 1) % LADOS], b[(j + 1) % LADOS], b[j]]
                face(q if sinal > 0 else q[::-1])
