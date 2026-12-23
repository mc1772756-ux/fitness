"""Fotos comuns do Wikimedia Commons (licença livre), usadas só para teste."""
import io, json, re, time, urllib.parse
from PIL import Image, ImageOps
from dados import abrir

BUSCAS = {'beans': 'feijão cozido', 'beef': 'bife grelhado prato', 'beet': 'beetroot salad sliced',
          'carrot': 'sliced carrots dish', 'cassava': 'mandioca cozida', 'chicken': 'frango grelhado',
          'corn': 'corn kernels cooked', 'egg': 'ovo frito', 'farofa': 'farofa', 'fries': 'batata frita',
          'mashed': 'purê de batata', 'mayo(potato salad)': 'potato salad', 'milanesesteak': 'bife à milanesa',
          'noodles': 'cooked spaghetti plain', 'pastaredsauce': 'spaghetti tomato sauce', 'pumpkin': 'cooked pumpkin dish',
          'rice': 'arroz branco cozido', 'salad': 'green salad plate', 'tomato': 'sliced tomatoes', 'cabbage': 'red cabbage salad'}

def baixar(por_classe=5, limite=330):
    fotos = []; inicio = time.time()
    for classe, termo in BUSCAS.items():
        if time.time() - inicio > limite: break
        time.sleep(3)
        q = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'generator': 'search', 'gsrnamespace': 6,
            'gsrsearch': f'filetype:bitmap {termo}', 'gsrlimit': 25, 'prop': 'imageinfo',
            'iiprop': 'url|extmetadata|mime', 'iiurlwidth': 500})
        try:
            paginas = json.loads(abrir('https://commons.wikimedia.org/w/api.php?' + q)).get('query', {}).get('pages', {})
        except Exception as e:
            print('busca falhou', classe, e); continue
        n = 0
        for p in sorted(paginas.values(), key=lambda p: p['index']):
            i = (p.get('imageinfo') or [{}])[0]; meta = i.get('extmetadata', {}); lic = meta.get('LicenseShortName', {}).get('value', '')
            if i.get('mime') != 'image/jpeg' or not re.match(r'(CC|Public domain)', lic): continue
            try:
                im = ImageOps.exif_transpose(Image.open(io.BytesIO(abrir(i['thumburl'], 3)))).convert('RGB')
            except Exception as e:
                print('foto falhou', classe, e); continue
            fotos.append({'classe': classe, 'foto': im, 'pagina': i['descriptionurl'], 'licenca': lic,
                          'autor': re.sub(r'<[^>]+>', '', meta.get('Artist', {}).get('value', '')).strip()[:120]})
            n += 1; time.sleep(1.5)
            if n == por_classe: break
        print(classe, n, flush=True)
    return fotos
