import random, unittest
from PIL import Image, ImageDraw
import dados
from treino_util import medir

def item(c, n):
    r = random.Random(n)
    im = Image.frombytes('RGB', (32, 32), r.randbytes(32 * 32 * 3))
    return (c, im, Image.new('L', (32, 32), 255))

class T(unittest.TestCase):
    def test_separacao_nao_vaza(self):
        base = [item('rice', n) for n in range(40)]
        itens = base + [('rice', base[0][1].copy(), base[0][2])] * 3
        p = dados.separar(itens)
        self.assertEqual(sum(map(len, p.values())), len(itens))
        alvo = base[0][1].tobytes()
        self.assertEqual(sum(any(i[1].tobytes() == alvo for i in v) for v in p.values()), 1)
        self.assertTrue(p['teste'] and p['val'])

    def test_compor(self):
        f = Image.new('RGB', (40, 20), (255, 0, 0)); m = Image.new('L', (40, 20), 255)
        for n in range(20):
            self.assertEqual(dados.compor(f, m, random.Random(n)).size, (224, 224))
        self.assertEqual(dados.compor(f, m, random.Random(1), preto=True).getpixel((0, 0))[1], 0)

    def test_mascara(self):
        m = Image.new('L', (50, 50)); ImageDraw.Draw(m).ellipse([5, 5, 40, 40], fill=255)
        self.assertTrue(dados.eh_mascara(m))
        self.assertFalse(dados.eh_mascara(Image.new('L', (10, 10), 128)))

class Metricas(unittest.TestCase):
    def test_medir(self):
        r = medir([[.9, .1, 0, 0], [.6, .3, .1, 0]], [0, 1])
        self.assertEqual((r['acerto'], r['entre_3']), (.5, 1.0))
        self.assertEqual(r['f1_medio'], .333)

if __name__ == '__main__':
    unittest.main()
