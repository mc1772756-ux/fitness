"""Pinta os músculos na forma do corpo: textura e relevo."""
import numpy as np

import anatomia


def distancia(pontos, x, y):
    """Distância até a borda do polígono; positiva por dentro."""
    n = len(pontos)
    d = np.full(x.shape, 1e9)
    dentro = np.zeros(x.shape, bool)
    for i in range(n):
        ax, ay = pontos[i]
        bx, by = pontos[(i + 1) % n]
        ex, ey = bx - ax, by - ay
        t = np.clip(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey + 1e-12), 0, 1)
        d = np.minimum(d, np.hypot(x - ax - t * ex, y - ay - t * ey))
        corta = (ay > y) != (by > y)
        dentro ^= corta & (x < ax + (y - ay) / (ey if ey else 1e-12) * ex)
    return np.where(dentro, d, -d)


def arredondar(pontos, passos=5):
    """Suaviza o contorno (Catmull-Rom)."""
    p = np.array(pontos, float)
    n, saida = len(p), []
    for i in range(n):
        a, b, c, d = p[i - 1], p[i], p[(i + 1) % n], p[(i + 2) % n]
        for t in np.arange(passos) / passos:
            saida.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t
                               + (3 * b - a - 3 * c + d) * t ** 3))
    return saida


class Pintura:
    """Junta os músculos sobre um conjunto de pontos do corpo."""

    def __init__(self, n):
        self.grupo = np.zeros(n, np.uint8)
        self.altura = np.zeros(n)
        self.sulco = np.zeros(n)
        self.fibra = np.zeros(n)
        self.melhor = np.full(n, -1e9)

    def aplicar(self, musculo, onde, x, y, forca):
        """x, y em decímetros no plano do músculo, só nos pontos `onde`."""
        pts = arredondar(musculo['pm'])
        d = distancia(pts, x, y)
        h = musculo['h'] * forca * (1 - np.exp(-np.clip(d, 0, None) / .11))
        ganha = (d > -.01) & (d > self.melhor[onde])
        i = onde[ganha]
        self.melhor[i] = d[ganha]
        self.grupo[i] = musculo['g']
        self.altura[i] = h[ganha]
        # direção das fibras: o eixo mais comprido do contorno
        p = np.array(musculo['pm'])
        p = p - p.mean(0)
        _, _, eixos = np.linalg.svd(p)
        atravessa = x[ganha] * eixos[1, 0] + y[ganha] * eixos[1, 1]
        alonga = x[ganha] * eixos[0, 0] + y[ganha] * eixos[0, 1]
        self.fibra[i] = atravessa + .03 * np.sin(alonga * 5)
        borda = np.exp(-np.abs(d) / .035)
        self.sulco[onde] = np.maximum(self.sulco[onde], borda * (musculo['h'] > .02))


def marcos(ossos):
    y0 = ossos['pelvis']['a'][1]
    return {'y0': y0, 'alt': ossos['neck_01']['a'][1] - y0,
            'ombro': ossos['upperarm_l']['a'][0]}


def pintar_tronco(tela, ossos, pos, nor, regiao, forca):
    k = marcos(ossos)
    onde = np.nonzero(regiao > .3)[0]
    x = np.abs(pos[onde, 0])
    y = pos[onde, 1] - k['y0']
    z = nor[onde, 2]
    for lista, lado in ((anatomia.FRENTE, z > -.3), (anatomia.COSTAS, z < .3)):
        for mus in lista:
            mus = dict(mus, pm=[(u * k['ombro'], v * k['alt']) for u, v in mus['p']])
            f = forca * (.3 if mus['g'] == 4 and forca < 1 else 1)
            tela.aplicar(mus, onde[lado], x[lado], y[lado], f)


def pintar_membro(tela, lista, a, b, lado, pos, regiao, forca):
    """a, b: início e fim do osso; lado: +1 esquerdo, -1 direito."""
    onde = np.nonzero(regiao > .25)[0]
    eixo = b - a
    comp = np.linalg.norm(eixo)
    eixo = eixo / comp
    frente = np.array([0., 0, 1]) - eixo * eixo[2]
    frente /= np.linalg.norm(frente)
    fora = np.cross(eixo, frente)
    if fora[0] * lado < 0:
        fora = -fora
    r = pos[onde] - a
    s = r @ eixo / comp
    ang = np.arctan2(r @ fora, r @ frente)
    raio = np.hypot(r @ fora, r @ frente)
    meio = float(np.median(raio[(s > .2) & (s < .8)])) if len(s) else .5
    for mus in lista:
        centro = np.radians(np.array([p[1] for p in mus['p']]))
        c = np.arctan2(np.sin(centro).mean(), np.cos(centro).mean())
        rel = [(np.angle(np.exp(1j * (t - c)))) for t in centro]
        mus = dict(mus, pm=[(p[0] * comp, t * meio) for p, t in zip(mus['p'], rel)])
        dif = np.angle(np.exp(1j * (ang - c)))
        perto = (s > -.4) & (s < 1.3) & (np.abs(dif) < 2.6)
        tela.aplicar(mus, onde[perto], (s * comp)[perto], (dif * meio)[perto], forca)


def pintar(ossos, pos, nor, regioes, forca):
    tela = Pintura(len(pos))
    pintar_tronco(tela, ossos, pos, nor, regioes['tronco'], forca)
    for lado, s in ((1, 'l'), (-1, 'r')):
        for nome, lista, o1, o2 in (
                ('braco', anatomia.BRACO, 'upperarm', 'lowerarm'),
                ('antebraco', anatomia.ANTEBRACO, 'lowerarm', 'hand'),
                ('coxa', anatomia.COXA, 'thigh', 'calf'),
                ('canela', anatomia.CANELA, 'calf', 'foot')):
            a, b = ossos[f'{o1}_{s}']['a'], ossos[f'{o2}_{s}']['a']
            pintar_membro(tela, lista, a, b, lado, pos, regioes[f'{nome}_{s}'], forca)
    return tela
