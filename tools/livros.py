#!/usr/bin/env python3
"""Gera o acervo de audiolivros da caminhada (LibriVox, domínio público).
Escreve public/livros/acervo.js e src/livros-ids.ts (o que o servidor aceita buscar).
Uso: python3 tools/livros.py
"""
import html
import json
import pathlib
import re
import time
import urllib.parse
import urllib.request

RAIZ = pathlib.Path(__file__).parent.parent
SUFIXO = '_64kb.mp3'
# fora: textos religiosos, discursos, política e revista
FORA = ('biblia', 'livro_de_ruth', 'orpheu', 'sermones', 'antologia_de_discursos',
        'abolicionismo')
# só o que a própria página do LibriVox diz sobre o sotaque
BRASILEIRO = {'poesias_infantis_ar_librivox'}
CATEGORIAS = [
    ('Poesia', 'poe|sonet|lusiad|primaveras|broqueis|horto|escravos|eu_outras|gregorio|paulicea'
               '|cordel|barros'),
    ('Infantil', 'fabula|perolas|narizinho|infantis'),
    ('Suspense e mistério', 'taverna|demonios|phantast|mysterio|freira|crimedopadre'),
    ('Teatro', 'barca|teatro|casaca|anexins|quer_casa|mateus|desencantos'),
    ('Humor e sátira', 'alienista|policarpo|contos_artur|contos1_|contos_2|artur|club_ma|mandarim'
                       '|reliquia_|areliquia|flirt'),
    ('Contos', 'contos|historias|papeis|paginas|reliquias_de|urupes|negrinha|vertiginosa|era_uma'
               '|autoras|defunto|infelizes|antologia'),
    ('Brasil e ideias', 'sertoes|margem|romancista|cartas|semana_arte|roca'),
    ('Aventura e romance social', 'guarany|1001|cortio|canaa|mulato|ursula'),
    ('Romance', ''),
]
ORDEM = ['Contos', 'Humor e sátira', 'Suspense e mistério', 'Romance',
         'Aventura e romance social', 'Infantil', 'Brasil e ideias', 'Teatro', 'Poesia']


def pedir(url):
    pedido = urllib.request.Request(url, headers={'User-Agent': 'generic-client/1.0'})
    for tentativa in range(4):
        try:
            with urllib.request.urlopen(pedido, timeout=60) as resposta:
                return json.load(resposta)
        except OSError:
            if tentativa == 3:
                raise
            time.sleep(10)


def texto(valor, padrao=''):
    if isinstance(valor, list):
        valor = ', '.join(valor)
    return html.unescape(str(valor or padrao)).strip()


def autor(valor):
    nome = texto(valor, 'Vários')
    if nome.startswith('http'):
        return 'Artur de Azevedo'
    for longo, curto in (('Joaquim Maria Machado', 'Machado'), ('José Bento Renato ', ''),
                         ('José Maria de Eça', 'Eça'), ('Various', 'Vários')):
        nome = nome.replace(longo, curto)
    return nome


def segundos(valor):
    total = 0
    for parte in str(valor or 0).split(':'):
        total = total * 60 + float(parte)
    return round(total)


def categoria(chave):
    return next(nome for nome, padrao in CATEGORIAS if re.search(padrao, chave))


def main():
    busca = urllib.parse.urlencode({
        'q': 'collection:librivoxaudio AND language:por',
        'fl[]': ['identifier', 'title', 'creator'], 'rows': 500, 'output': 'json'}, doseq=True)
    obras = pedir('https://archive.org/advancedsearch.php?' + busca)['response']['docs']
    livros = []
    for obra in obras:
        ident = obra['identifier']
        if ident.startswith(FORA):
            continue
        titulo, nome = texto(obra['title']), autor(obra.get('creator'))
        arquivos = pedir(f'https://archive.org/metadata/{ident}')['files']
        capitulos = [
            [f['name'][:-len(SUFIXO)], texto(f.get('title'), f['name'])[:100], segundos(f.get('length')),
             round(int(f.get('size') or 0) / 1024)]
            for f in sorted(arquivos, key=lambda f: f['name']) if f['name'].endswith(SUFIXO)]
        if not capitulos:
            continue
        cat = categoria(f'{ident} {titulo} {nome}'.lower())
        livros.append([ident, titulo, nome, ORDEM.index(cat), int(ident in BRASILEIRO), capitulos])
        time.sleep(0.3)
    livros.sort(key=lambda o: (o[3], -o[4], sum(c[2] for c in o[5])))
    dados = json.dumps({'categorias': ORDEM, 'livros': livros}, ensure_ascii=False,
                       indent=0, separators=(',', ':'))
    (RAIZ / 'public/livros/acervo.js').write_text(
        '// Gerado por tools/livros.py: não editar à mão. Gravações livres do LibriVox.\n'
        f'window.ACERVO = {dados};\n', encoding='utf-8')
    ids = ''.join(f"  '{i}',\n" for i in sorted(o[0] for o in livros))
    (RAIZ / 'src/livros-ids.ts').write_text(
        '// Gerado por tools/livros.py: os únicos itens que o servidor busca no archive.org.\n'
        f'export const LIVROS = new Set([\n{ids}]);\n', encoding='utf-8')
    print(len(livros), 'livros,', sum(len(o[5]) for o in livros), 'capítulos')


main()
