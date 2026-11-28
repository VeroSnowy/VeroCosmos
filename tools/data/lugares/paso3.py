"""Une DarkSky (tabla de Wikipedia + Wikidata) y Starlight, quita duplicados, pone paises y creditos de las fotos -> lugares.json"""
import json, sys, math, re, urllib.parse
sys.stdout.reconfigure(encoding='utf8')
from resolver import api, get, resumen, etiquetas
SL = json.load(open('starlight.json', encoding='utf8'))
DS = json.load(open('darksky.json', encoding='utf8'))
T = {o['title']: o for o in json.load(open('tabla.json', encoding='utf8'))}
ID = json.load(open('idsp.json', encoding='utf8'))
km = lambda a, b: math.hypot((a['lon'] - b['lon']) * math.cos(math.radians((a['lat'] + b['lat']) / 2)) * 111.2, (a['lat'] - b['lat']) * 111.2)
todo, vistos = [], set()
def mete(x):
    if x['q'] in vistos: return
    if any(km(x, y) < 3 for y in todo): return
    vistos.add(x['q']); todo.append(x)
for x in SL: mete(x)
for x in DS:
    t = T.get(x.get('nombre_tabla')) or next((o for o in T.values() if o['name'] == x.get('nombre_tabla')), None)
    x['zona'] = re.sub(r'<.*', '', (t or {}).get('loc', '')).strip()
    mete(x)
# lugares DarkSky de Wikidata que no estaban en la tabla
resto = [o for o in ID if o['q'] not in vistos and o['coord']]
for i in range(0, len(resto), 20):
    d = api({'action': 'wbgetentities', 'ids': '|'.join(o['q'] for o in resto[i:i + 20]), 'props': 'claims|labels|sitelinks', 'languages': 'es|en|fr', 'sitefilter': 'eswiki|enwiki|frwiki'})
    for o in resto[i:i + 20]:
        x = resumen(d['entities'][o['q']]); x['t'] = o['t']; x['zona'] = ''
        if x['lat'] is not None: mete(x)
P = etiquetas([x['pais'] for x in todo])
# fotos: miniatura, autor y licencia (Wikimedia Commons)
fotos = sorted(set(x['img'] for x in todo if x['img']))
info = {}
for i in range(0, len(fotos), 20):
    u = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode({'action': 'query', 'titles': '|'.join('File:' + f for f in fotos[i:i + 20]), 'prop': 'imageinfo', 'iiprop': 'url|extmetadata', 'iiurlwidth': 400, 'iiextmetadatafilter': 'Artist|LicenseShortName|AttributionRequired', 'format': 'json', 'formatversion': 2})
    d = get(u)
    nm = {n['to']: n['from'] for n in d['query'].get('normalized', [])}
    for p in d['query']['pages']:
        if 'imageinfo' not in p: continue
        ii = p['imageinfo'][0]; m = ii.get('extmetadata', {})
        autor = re.sub(r'<[^>]+>', '', m.get('Artist', {}).get('value', '')).strip()
        autor = re.sub(r'\s+', ' ', autor)[:60]
        info[nm.get(p['title'], p['title'])[5:]] = {'u': ii.get('thumburl'), 'p': ii.get('descriptionurl'), 'a': autor, 'l': m.get('LicenseShortName', {}).get('value', '')}
out = []
for x in todo:
    n = x['n']; nes = n.get('es') or n.get('en') or n.get('fr'); nen = n.get('en') or nes; nfr = n.get('fr') or nen
    pa = P.get(x['pais'], {}) if x['pais'] else {}
    f = info.get(x['img']) if x['img'] else None
    o = {'n': [nes, nen, nfr], 'z': x.get('zona') or '', 'p': [pa.get('es', ''), pa.get('en', ''), pa.get('fr', '')], 't': x['t'], 'la': x['lat'], 'lo': x['lon']}
    if f and f['u']: o['f'] = [f['u'], f['a'], f['l'], f['p']]
    out.append(o)
json.dump(out, open('lugares.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
from collections import Counter
print(len(out), 'lugares;', sum(1 for o in out if 'f' in o), 'con foto')
print(Counter(o['p'][0] for o in out).most_common(40))
print(Counter(o['t'] for o in out))
import os; print(os.path.getsize('lugares.json'), 'bytes')
