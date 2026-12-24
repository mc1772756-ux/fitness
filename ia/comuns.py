"""Busca fotos de licença livre no Wikimedia Commons."""
import io, json, re, time, urllib.parse
from PIL import Image, ImageOps
from dados import abrir

BUSCAS = {
    'beans': ['feijão cozido', 'cooked beans dish', 'feijoada', 'bean stew bowl'],
    'beef': ['grilled beef steak plate', 'bife grelhado', 'picanha churrasco', 'sliced roast beef'],
    'beet': ['beetroot salad', 'boiled beetroot sliced', 'beterraba'],
    'cabbage': ['red cabbage salad', 'braised red cabbage', 'shredded red cabbage'],
    'carrot': ['cooked carrots', 'sliced carrots dish', 'grated carrot salad'],
    'cassava': ['boiled cassava', 'mandioca cozida', 'fried cassava', 'macaxeira'],
    'chicken': ['grilled chicken breast plate', 'roast chicken pieces', 'frango grelhado'],
    'corn': ['corn kernels bowl', 'sweet corn dish', 'boiled corn'],
    'egg': ['fried egg plate', 'boiled egg halves', 'ovo frito', 'scrambled eggs'],
    'farofa': ['farofa', 'farofa brasileira', 'farofa de mandioca'],
    'fries': ['french fries plate', 'batata frita'],
    'mashed': ['mashed potatoes', 'purê de batata'],
    'mayo(potato salad)': ['potato salad', 'salada de maionese', 'Kartoffelsalat mayonnaise'],
    'milanesesteak': ['milanesa', 'bife à milanesa', 'breaded veal cutlet plate', 'schnitzel plate'],
    'noodles': ['cooked spaghetti plain', 'boiled noodles plate', 'macarrão alho e óleo', 'spaghetti aglio e olio'],
    'pastaredsauce': ['spaghetti tomato sauce', 'penne arrabbiata', 'macarrão molho de tomate'],
    'pumpkin': ['cooked pumpkin pieces', 'roasted pumpkin', 'abóbora cozida'],
    'rice': ['cooked white rice', 'arroz branco', 'steamed rice bowl'],
    'salad': ['green salad plate', 'lettuce salad bowl', 'mixed salad'],
    'tomato': ['sliced tomatoes', 'tomato salad', 'fresh tomatoes plate']}

def paginas(termo, maximo=200):
    """Metadados das fotos com licença livre encontradas para um termo."""
    pos = 0
    while pos < maximo:
        q = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'generator': 'search', 'gsrnamespace': 6,
            'gsrsearch': f'filetype:bitmap {termo}', 'gsrlimit': 50, 'gsroffset': pos, 'prop': 'imageinfo',
            'iiprop': 'url|extmetadata|mime', 'iiurlwidth': 500})
        time.sleep(1)
        try:
            r = json.loads(abrir('https://commons.wikimedia.org/w/api.php?' + q, 6))
        except Exception as e:
            print('busca falhou', termo, e, flush=True); return
        for p in sorted(r.get('query', {}).get('pages', {}).values(), key=lambda p: p['index']):
            i = (p.get('imageinfo') or [{}])[0]; meta = i.get('extmetadata', {})
            lic = meta.get('LicenseShortName', {}).get('value', '')
            if i.get('mime') == 'image/jpeg' and re.match(r'(CC|Public domain)', lic):
                yield {'pagina': i['descriptionurl'], 'url': i['thumburl'], 'licenca': lic,
                       'autor': re.sub(r'<[^>]+>', '', meta.get('Artist', {}).get('value', '')).strip()[:120]}
        if 'continue' not in r: return
        pos += 50

def foto(info):
    try:
        time.sleep(.7)
        return ImageOps.exif_transpose(Image.open(io.BytesIO(abrir(info['url'], 5)))).convert('RGB')
    except Exception as e:
        print('foto falhou', info['pagina'], e, flush=True)
