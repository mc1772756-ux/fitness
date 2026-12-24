"""Candidatas ao teste com fotos comuns. Uma pessoa (ou o Claude) confere cada uma antes de valer."""
import json, time
from pathlib import Path
from PIL import Image, ImageDraw
import comuns

SAIDA = Path(__file__).parent / 'candidatos'; SAIDA.mkdir(exist_ok=True)
# Segunda busca: só os alimentos que ficaram com poucas fotos na primeira; numeração continua.
lista = json.loads((SAIDA / 'lista.json').read_text())
vistas = {i['pagina'] for i in lista}
classes = ['beef', 'chicken', 'corn', 'fries', 'milanesesteak', 'noodles', 'pastaredsauce', 'pumpkin', 'cassava', 'egg', 'carrot', 'beet']
for parte in range(3):
    tela = Image.new('RGB', (8 * 160, 4 * 174), 'white'); d = ImageDraw.Draw(tela)
    for linha, c in enumerate(classes[parte * 4:parte * 4 + 4]):
        n = 0
        for termo in comuns.BUSCAS[c]:
            k = 0
            for info in comuns.paginas(termo, 50):
                if n == 8 or k == -(-8 // len(comuns.BUSCAS[c])): break
                if info['pagina'] in vistas: continue
                im = comuns.foto(info)
                if im is None: continue
                vistas.add(info['pagina']); lista.append({'n': len(lista), 'classe': c, **info})
                im.thumbnail((160, 160)); tela.paste(im, (n * 160, linha * 174))
                d.text((n * 160 + 2, linha * 174 + 161), f"{lista[-1]['n']} {c[:14]}", fill='black')
                n += 1; k += 1
        print(c, n, flush=True)
        time.sleep(30)
    tela.save(SAIDA / f'extra{parte}.jpg', quality=82)
    (SAIDA / 'lista.json').write_text(json.dumps(lista, ensure_ascii=False, indent=0))
