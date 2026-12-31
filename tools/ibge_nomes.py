"""Nomes do IBGE (sem acento, em maiúsculas) para o que aparece no app; e o que fica de fora."""
import re

# fora: genéricos sem prato definido, repetidos "orgânico", e caça sem venda legal comum
FORA = [r'NAO ESPECIFICAD', r'NÃO ESPECIFICAD', r'ORGANIC', r'^PRATO DE COMIDA', r'^CAFE DA MANHA$',
        r'EXCETO INFANTIL', r'OUTROS ANIMAIS', r'TRACAJA', r'JABUTI', r'^MUTUM', r'^NAMBU',
        r'^OUTROS LEGUMES',
        # pó ou erva seca com o valor já preparado (ou o contrário): o nome enganaria
        r'^AMIDO', r'^CREME DE (ARROZ|MILHO)', r'^ARROZINA', r'^MUCILON', r'^CREMOGEMA', r'^VITA(MILHO|FLOCOS)',
        r'^SAGU', r'^FIBRA DE SOJA', r'^FUBA DE MILHO', r'^COENTRO', r'^HORTELA']

ACENTOS = """abacaxi abará abóbora açafrão açaí acajá acarajé acém açu açúcar adoçante agrião água
álcool alcoólica algodão almeirão almôndega amêndoa ananás araçá avelã baião baú braço brócolis
búfala búfalo butiá cabeça caçarola cachaça café cajá cajuína camarão capuccino cará caraquento
carcaça carré chá chicória chimarrão chouriço colônia coração cupuaçu cuxá dendê dietético empadão
energética espécie feijão fígado filé fubá geléia goiá grão graviola guaraná hambúrguer hortelã
índia ingá instantâneo ioiô jabá jacaré jamburão jamelão juçara láctea limão língua
linguiça linhaça líquido maçã macarrão mamão maminha manhã maniçoba mão maracujá marica mocotó
moça moída moído mucajá músculo nêspera óleo orégano ovomaltine paçoca paçoquinha páscoa
patauá patê pavê pé pedaço pêssego pêssegada petit picolé pimentão pinhão pirão pó porção pururuca
quéchimia quiçare radite ração requeijão rúcula salmão salsão sertão solúvel suã suína suíno
tabereba tacacá tapereba tônica torrão tracajá tucumã uísque uxi vatapá víscera vísceras xerém
maçã avela pêra sapoti cajarana ácido árvore puba jenipapo jerimum jiló quibebe quirera
sanduíche suflê grelhado sul nordeste agulhinha pão maionese mostarda cacau frito francês
melão proteína salpicão miúdo pedaços contrafilé pastéis purê chinês pacová umbu imbu biribá mari romã abiu maxixe gueiroba guariroba taioba jambu""".split()
# palavras que o acento automático não resolve
TROCA = {
    'ABOBORA': 'abóbora', 'ACUCAR': 'açúcar', 'ALGODAO-DOCE': 'algodão-doce', 'ANANAS': 'ananás',
    'ARACA': 'araçá', 'AVELA': 'avelã', 'MACA': 'maçã', 'MARI': 'mari', 'PERA': 'pera',
    'CHA': 'chá', 'PE': 'pé', 'PO': 'pó', 'PA': 'pá', 'SUA': 'suã', 'CACAU': 'cacau',
    'CARA': 'cará', 'GOIA': 'goiá', 'SERTAO': 'sertão', 'MACARRAO': 'macarrão',
    'LAZANHA': 'lasanha', 'SPRIT': 'Sprite', 'CALABREZA': 'calabresa', 'CHEESBURGUER': 'cheeseburger',
    'EGGSBURGUER': 'egg burger', 'CHEESE': 'cheese', 'MUZZARELA': 'mussarela',
    'MUZARELLA': 'muçarela', 'SHOYO': 'shoyu', 'COCA': 'Coca', 'COLA': 'cola',
    'FANTA': 'Fanta', 'SUKITA': 'Sukita', 'TODDYNHO': 'Toddynho', 'YAKULT': 'Yakult',
    'DANETTE': 'Danette', 'NESCAFE': 'Nescafé', 'NESTON': 'Neston', 'MUCILON': 'Mucilon',
    'SUSTAGEM': 'Sustagem', 'OVOMALTINE': 'Ovomaltine', 'MIOJO': 'miojo', 'GATORADE': 'Gatorade',
    'DREHER': 'Dreher', 'CREMOGEMA': 'Cremogema', 'BACONZITOS': 'Baconzitos', 'MINUANO': 'Minuano',
    'BIDU': 'Bidu', 'MUMU': 'mumu', 'ADES': 'Ades', 'KINDER': 'Kinder', 'CHOCOMILK': 'Chocomilk',
    'D´ÁGUA': "d'água", 'LIMAO': 'limão', 'MAMAO': 'mamão', 'AIPIM': 'aipim', 'AIPO': 'aipo',
    'N': 'Norte', 'NE': 'Nordeste', 'Q': 'Q', 'TERERE': 'tereré', 'TEREREE': 'tereré',
}
SEM = {'PARA', 'COM', 'DA', 'DE', 'DO', 'E', 'EM', 'NO', 'AO', 'OU'}
MAPA = {}
for p in ACENTOS:
    chave = p.upper().translate(str.maketrans('ÁÂÃÀÉÊÍÓÔÕÚÇ', 'AAAAEEIOOOUC'))
    MAPA[chave] = p

# nomes inteiros que ficam estranhos palavra por palavra
INTEIROS = {
    'COCA COLA TRADICIONAL': 'Coca-Cola tradicional', 'COCA COLA': 'Coca-Cola',
    'CARURU (QUIABO, AMENDOIM, CASTANHA DE CAJU, CAMARAO SECO, ETC)': 'Caruru (prato baiano)',
    'CASTANHA DO PARA': 'Castanha-do-pará', 'Q-SUCO': 'Q-Suco', 'Q-REFRESKO': 'Q-Refresko',
    'BATIDA (RAPADURA)': 'Batida (rapadura)', 'COCO DA BAHIA (SECO OU VERDE)': 'Coco-da-baía',
    'CARNE DA PACA': 'Carne de paca',
}


def fora(n):
    return any(re.search(r, n) for r in FORA)


def palavra(m):
    p = m.group(0)
    if p in TROCA:
        return TROCA[p]
    return p.lower() if p in SEM else MAPA.get(p, p.lower())


def nome(original):
    n = ' '.join(original.split()).replace('SOPA DESIDRATADA', 'SOPA PRONTA')
    for sufixo in ('', ' LIGHT', ' DIET'):
        base = n[:-len(sufixo)] if sufixo and n.endswith(sufixo) else n
        if base in INTEIROS:
            return INTEIROS[base] + (sufixo.lower() if base != n else '')
    n = re.sub(r'\s*\([^()]*\bETC\.?\)', '', n)
    n = n.replace('(PRETO, CAMOMILA, ERVA CIDREIRA, CAPIM LIMAO)', '')
    n = re.sub(r"[A-ZÀ-Ú´]+(?:-DOCE)?", palavra, n)
    return n[0].upper() + n[1:]


FEMININOS = {'carne', 'couve', 'vagem', 'parte', 'ave', 'noz', 'maçã', 'pá', 'mão', 'couve-flor'}


def feminino(n):
    p = n.split()[0].lower().strip(',()')
    return p in FEMININOS or (p.endswith('a') and p not in {'cará', 'jambu'})
