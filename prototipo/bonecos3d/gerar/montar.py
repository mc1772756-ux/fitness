"""Junta página, código e dados num só HTML.  uso: python3 montar.py dados.js saida.html"""
import pathlib
import sys

visor = pathlib.Path(__file__).parent.parent / 'visor'
partes = [pathlib.Path(sys.argv[1]).read_text()]
partes += [(visor / f'{n}.js').read_text() for n in ('poses', 'sombras', 'visor', 'tela')]
html = '<!doctype html><meta charset="utf-8">'
html += '<meta name="viewport" content="width=device-width,initial-scale=1">\n'
html += (visor / 'pagina.html').read_text()
html += ''.join(f'<script>\n{p}</script>\n' for p in partes)
pathlib.Path(sys.argv[2]).write_text(html)
