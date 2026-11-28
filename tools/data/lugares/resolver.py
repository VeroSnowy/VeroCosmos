"""Resuelve titulos de Wikipedia a Wikidata: coordenadas, foto (P18), nombres es/en/fr y pais."""
import json, sys, urllib.request, urllib.parse, time
UA = {'User-Agent': 'VeroCosmos-dev/1.0 (sitio personal de astronomia)'}
import os, hashlib
CACHE = 'cache_wd'; os.makedirs(CACHE, exist_ok=True)
def get(u):
    f = os.path.join(CACHE, hashlib.sha1(u.encode()).hexdigest() + '.json')
    if os.path.exists(f): return json.load(open(f, encoding='utf8'))
    for k in range(6):
        time.sleep(2)
        try:
            d = json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60))
            json.dump(d, open(f, 'w', encoding='utf8')); return d
        except Exception as e: time.sleep(20 + k * 20)
    raise RuntimeError(u)
def api(params):
    return get('https://www.wikidata.org/w/api.php?' + urllib.parse.urlencode(dict(params, format='json')))
def por_titulo(site, titles):
    """{titulo: entidad} (sigue redirecciones de Wikipedia)"""
    out = {}
    for i in range(0, len(titles), 20):
        part = titles[i:i + 20]
        d = api({'action': 'wbgetentities', 'sites': site, 'titles': '|'.join(part), 'props': 'claims|labels|sitelinks', 'languages': 'es|en|fr', 'sitefilter': 'eswiki|enwiki|frwiki|ptwiki'})
        for q, e in d.get('entities', {}).items():
            if 'missing' in e: continue
            t = e['sitelinks'].get(site, {}).get('title')
            out[t] = e
        falta = [t for t in part if t not in out]
        if falta:   # redirecciones
            u = 'https://' + site[:2] + '.wikipedia.org/w/api.php?' + urllib.parse.urlencode({'action': 'query', 'titles': '|'.join(falta), 'redirects': 1, 'format': 'json', 'formatversion': 2})
            r = get(u)
            red = {x['from']: x['to'] for x in r['query'].get('redirects', [])}
            dst = [red[t] for t in falta if t in red]
            if dst:
                d2 = api({'action': 'wbgetentities', 'sites': site, 'titles': '|'.join(dst), 'props': 'claims|labels|sitelinks', 'languages': 'es|en|fr', 'sitefilter': 'eswiki|enwiki|frwiki|ptwiki'})
                byt = {e['sitelinks'].get(site, {}).get('title'): e for q, e in d2.get('entities', {}).items() if 'missing' not in e}
                for t in falta:
                    if t in red and red[t] in byt: out[t] = byt[red[t]]
    return out
def resumen(e):
    c = e.get('claims', {})
    v = lambda p: c[p][0]['mainsnak'].get('datavalue', {}).get('value') if p in c else None
    co = v('P625'); img = v('P18'); pais = v('P17')
    L = {k: x['value'] for k, x in e.get('labels', {}).items()}
    return {'q': e['id'], 'lat': round(co['latitude'], 5) if co else None, 'lon': round(co['longitude'], 5) if co else None, 'img': img, 'pais': pais['id'] if pais else None, 'n': L,
            'wiki': {s: e['sitelinks'][s]['title'] for s in ('eswiki', 'enwiki', 'frwiki') if s in e.get('sitelinks', {})}}
def etiquetas(qs):
    out = {}
    qs = sorted(set(q for q in qs if q))
    for i in range(0, len(qs), 45):
        d = api({'action': 'wbgetentities', 'ids': '|'.join(qs[i:i + 45]), 'props': 'labels', 'languages': 'es|en|fr'})
        for q, e in d['entities'].items(): out[q] = {k: x['value'] for k, x in e.get('labels', {}).items()}
    return out
