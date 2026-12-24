"""Grava os arquivos que o app baixa.  uso: python3 exportar.py dados.js public/boneco3d/dados"""
import base64
import io
import json
import pathlib
import sys

from PIL import Image

PARTES = ('pos', 'uv', 'peca', 'osso', 'peso', 'idx')


def main(entrada, saida):
    texto = pathlib.Path(entrada).read_text()
    dados = json.loads(texto[texto.index('{'):texto.rindex(';')])
    pasta = pathlib.Path(saida)
    pasta.mkdir(parents=True, exist_ok=True)
    for sexo, d in dados.items():
        blocos, inicio, mapa = [], 0, {}
        for nome in PARTES:
            b = base64.b64decode(d[nome])
            mapa[nome] = [inicio, len(b)]
            b += b'\0' * (-len(b) % 4)
            inicio += len(b)
            blocos.append(b)
        (pasta / f'{sexo}.bin').write_bytes(b''.join(blocos))
        info = {'mapa': mapa, 'ossos': d['ossos'], 'olhos': d['olhos']}
        (pasta / f'{sexo}.json').write_text(json.dumps(info, separators=(',', ':')))
        (pasta / f'{sexo}-cores.png').write_bytes(base64.b64decode(d['texA']))
        # o app não usa as fibras (canal verde): sem elas o arquivo fica bem menor
        img = Image.open(io.BytesIO(base64.b64decode(d['texB']))).convert('RGB')
        r, g, b = img.split()
        zero = g.point(lambda _: 0)
        Image.merge('RGB', (r, zero, b)).save(pasta / f'{sexo}-relevo.png', optimize=True)


if __name__ == '__main__':
    main(*sys.argv[1:])
