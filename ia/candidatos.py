"""Candidatas ao teste com fotos comuns. Uma pessoa (ou o Claude) confere cada uma antes de valer."""
import json
from pathlib import Path
from PIL import Image, ImageDraw
import comuns

SAIDA = Path(__file__).parent / 'candidatos'; SAIDA.mkdir(exist_ok=True)
vistas, lista = set(), []
classes = sorted(comuns.BUSCAS)
for parte in range(4):
    tela = Image.new('RGB', (12 * 160, 5 * 174), 'white'); d = ImageDraw.Draw(tela)
    for linha, c in enumerate(classes[parte * 5:parte * 5 + 5]):
        n = 0; por_termo = -(-12 // len(comuns.BUSCAS[c]))
        for termo in comuns.BUSCAS[c]:
            k = 0
            for info in comuns.paginas(termo, 50):
                if n == 12 or k == por_termo: break
                if info['pagina'] in vistas: continue
                im = comuns.foto(info)
                if im is None: continue
                vistas.add(info['pagina']); lista.append({'n': len(lista), 'classe': c, **info})
                im.thumbnail((160, 160)); tela.paste(im, (n * 160, linha * 174))
                d.text((n * 160 + 2, linha * 174 + 161), f"{lista[-1]['n']} {c[:14]}", fill='black')
                n += 1; k += 1
        print(c, n, flush=True)
    tela.save(SAIDA / f'quadro{parte}.jpg', quality=82)
    (SAIDA / 'lista.json').write_text(json.dumps(lista, ensure_ascii=False, indent=0))
