"""Gera public/tabela/ibge.js a partir das duas planilhas do IBGE (POF 2008-2009).
Baixe de ftp.ibge.gov.br/Orcamentos_Familiares/Pesquisa_de_Orcamentos_Familiares_2008_2009/
  Tabelas_de_Composicao_Nutricional_.../tabelacompleta.zip
  Tabela_de_Medidas_Referidas_.../tabelamedidas_bd.zip
Uso: pip install xlrd; python3 tools/ibge.py tabelacompleta.xls tabelamedidas_bd.xls"""
import json, re, sys, unicodedata
import xlrd
import ibge_alergia
import ibge_nomes

# código do preparo -> (masculino, feminino); 99 = não se aplica
PREPAROS = {1: 'cru crua', 2: 'cozido cozida', 3: 'grelhado grelhada', 4: 'assado assada',
            5: 'frito frita', 6: 'empanado empanada', 7: 'refogado refogada',
            8: 'ao_molho_vermelho', 9: 'ao_molho_branco', 10: 'ao_alho_e_óleo',
            11: 'com_manteiga_ou_óleo', 12: 'ao_vinagrete', 13: 'ensopado ensopada',
            14: 'em_mingau', 15: 'em_sopa'}
ORDEM = [2, 3, 4, 1, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
# medida do IBGE -> (nome no app, palavra que a referência precisa citar)
MEDIDAS = [
    ('COLHER DE SOPA', 'colher de sopa', 'colher de sopa'),
    ('COLHER DE ARROZ/SERVIR', 'colher de servir', 'colher de (arroz|servir)'),
    ('CONCHA', 'concha', 'concha'), ('ESCUMADEIRA', 'escumadeira', 'escumadeira'),
    ('PEGADOR', 'pegador', 'pegador'), ('UNIDADE', 'unidade', 'unidade'),
    ('UNIDADE PEQUENA', 'unidade pequena', 'pequen'), ('FATIA', 'fatia', 'fatia'),
    ('PEDACO', 'pedaço', 'pedaco|fatia|unidade'), ('BIFE', 'bife', 'bife'),
    ('FILE', 'filé', 'file'), ('POSTA', 'posta', 'posta'), ('COXA', 'coxa', 'coxa'),
    ('SOBRECOXA', 'sobrecoxa', 'sobrecoxa'), ('ASA', 'asa', r'\basa'),
    ('PEITO', 'peito', 'peito'), ('COPO MEDIO', 'copo médio', 'copo medio|copo de 2[0-9]{2}'),
    ('COPO AMERICANO', 'copo americano', 'copo americano'),
    ('COPO DE REQUEIJAO', 'copo de requeijão', 'requeijao'),
    ('XICARA DE CHA', 'xícara de chá', 'xicara'), ('XICARA DE CAFE', 'xícara de café', 'xicara'),
    ('TACA', 'taça', 'taca'), ('DOSE', 'dose', 'dose'), ('BARRA', 'barra', 'barra'),
    ('PACOTE', 'pacote', 'pacote'), ('POTE', 'pote', 'pote'), ('BOLA', 'bola', 'bola'),
    ('RODELA', 'rodela', 'rodela'), ('METADE', 'metade', 'metade|1/2|meia|fatia'),
    ('PRATO RASO', 'prato raso', 'prato'), ('PRATO FUNDO', 'prato fundo', 'prato'),
    ('PORCAO', 'porção', 'porcao'),
]
LATAS = {'LATA (350 ML)': ('lata de 350 ml', 'lata'), 'LATA (250 ML)': ('lata de 250 ml', 'lata')}


def limpo(t):
    return ''.join(c for c in unicodedata.normalize('NFD', t.lower())
                   if unicodedata.category(c) != 'Mn')


def chave(nome):
    return re.sub(r'[^a-z0-9]+', ' ', limpo(nome)).strip()


def num(v):
    return v if isinstance(v, float) else 0.0


def ler(planilha):
    s = xlrd.open_workbook(planilha).sheet_by_index(0)
    for r in range(s.nrows):
        v = s.row_values(r)
        if isinstance(v[0], float):
            yield v


def medidas_de(linhas):
    """medidas citadas de fato na referência (as outras o IBGE preencheu por aproximação)"""
    achadas = {}
    for v in linhas:
        tipo, gramas, ref = v[5].strip(), v[8], limpo(str(v[10]))
        for ibge, nome, prova in MEDIDAS:
            if tipo == ibge and re.search(prova, ref) and isinstance(gramas, float):
                if 0 < gramas <= 1000:
                    achadas[nome] = round(gramas, 1)
        if tipo in LATAS and isinstance(gramas, float) and LATAS[tipo][1] in ref:
            achadas[LATAS[tipo][0]] = round(gramas, 1)
    ordem = [m[1] for m in MEDIDAS] + [m[0] for m in LATAS.values()]
    return [[n, achadas[n]] for n in ordem if n in achadas][:6]


def rotulo(codigos, feminino):
    nomes = []
    for c in sorted(codigos, key=ORDEM.index)[:3]:
        partes = PREPAROS[c].split()
        nomes.append(partes[-1 if feminino else 0].replace('_', ' '))
    return ' ou '.join([', '.join(nomes[:-1]), nomes[-1]]) if len(nomes) > 1 else nomes[0]


def gerar(composicao, medidas):
    comp, med = {}, {}
    for v in ler(composicao):
        comp.setdefault((int(v[0]), v[1].strip()), []).append(v)
    for v in ler(medidas):
        med.setdefault(int(v[0]), []).append(v)
    saida, vistos = [], set()
    for (codigo, original), linhas in comp.items():
        if ibge_nomes.fora(original):
            continue
        nome = ibge_nomes.nome(original)
        feminino = ibge_nomes.feminino(nome)
        grupos = {}
        for v in linhas:
            if not isinstance(v[6], float):
                continue
            grupos.setdefault((round(v[6]), round(num(v[7]), 1)), []).append(v)
        for (kcal, prot), grupo in grupos.items():
            codigos = [int(v[2]) for v in grupo]
            n = nome
            if len(grupos) > 1 and 99 not in codigos:
                n = f'{nome} ({rotulo(codigos, feminino)})'
            if chave(n) in vistos:
                continue
            dono = med.get(codigo, [])
            ms = []
            for preferidos in (set(codigos), {99}, None):
                ms = medidas_de([v for v in dono
                                 if preferidos is None or int(v[2]) in preferidos])
                if ms:
                    break
            if not ms:
                continue
            vistos.add(chave(n))
            textos = ' . '.join(str(v[5]) for v in grupo)
            tags = ibge_alergia.marcas(original, textos, codigos)
            saida.append([n, kcal, prot, ms, ' '.join(tags)])
    return sorted(saida, key=lambda x: limpo(x[0]))


CABECA = """/* Mais alimentos para registrar sem foto. Gerado por tools/ibge.py; não editar à mão.
   Fonte: IBGE, Pesquisa de Orçamentos Familiares 2008-2009: Tabelas de Composição Nutricional
   dos Alimentos Consumidos no Brasil e Tabela de Medidas Referidas (valores por 100 g).
   Cada alimento: [nome, kcal, proteína em g, [[medida, gramas], ...], 'alergias possíveis'].
   As alergias são marcadas pelo app, na dúvida para mais (tools/ibge_alergia.py). */
(() => {
  const LINHAS = ["""
PE = """  ];
  window.ALERGIA_TABELA = window.ALERGIA_TABELA || {};
  const ja = new Set(window.TABELA.map(a => a[0].toLowerCase()));
  for (const [nome, kcal, p, medidas, alergias] of LINHAS) {
    if (ja.has(nome.toLowerCase())) continue;
    window.TABELA.push([nome, kcal, p, medidas]);
    if (alergias) window.ALERGIA_TABELA[nome] = alergias;
  }
})();
"""


def js(v):
    if isinstance(v, str):
        return "'" + v.replace('\\', '\\\\').replace("'", "\\'") + "'"
    if isinstance(v, list):
        return '[' + ', '.join(js(x) for x in v) + ']'
    return str(int(v)) if v == int(v) else str(v)


def escrever(linhas, destino):
    out = [CABECA]
    for x in linhas:
        um = f'    {js(x)},'
        if len(um) <= 100:
            out.append(um)
            continue
        out.append('    [')
        for campo in x:
            curto = f'      {js(campo)},'
            if len(curto) <= 100:
                out.append(curto)
            else:
                out += ['      ['] + [f'        {js(i)},' for i in campo] + ['      ],']
        out.append('    ],')
    out.append(PE)
    open(destino, 'w', encoding='utf8').write('\n'.join(out))


if __name__ == '__main__':
    linhas = gerar(sys.argv[1], sys.argv[2])
    escrever(linhas, 'public/tabela/ibge.js')
    print(len(linhas), 'alimentos;', sum(1 for x in linhas if x[4]), 'com marca de alergia')
