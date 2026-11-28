"""Lugares DarkSky (parques, reservas, santuarios) en Wikidata: por P1435 (designacion) o P31 (instancia de)."""
import json, sys, urllib.request, urllib.parse, time
sys.stdout.reconfigure(encoding='utf8')
T = {'Q52216504': 'p', 'Q72114283': 'k', 'Q72114299': 's'}
q = '''SELECT ?i ?iLabel ?iDesc ?t ?c ?coord ?img ?es ?en WHERE {
  VALUES ?t { wd:Q52216504 wd:Q72114283 wd:Q72114299 }
  { ?i wdt:P1435 ?t } UNION { ?i wdt:P31 ?t }
  OPTIONAL { ?i wdt:P625 ?coord } OPTIONAL { ?i wdt:P18 ?img } OPTIONAL { ?i wdt:P17 ?c }
  OPTIONAL { ?es schema:about ?i; schema:isPartOf <https://es.wikipedia.org/> }
  OPTIONAL { ?en schema:about ?i; schema:isPartOf <https://en.wikipedia.org/> }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "es,en". ?i rdfs:label ?iLabel . }
}'''
u = 'https://query.wikidata.org/sparql?' + urllib.parse.urlencode({'query': q, 'format': 'json'})
for k in range(3):
    try:
        d = json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'VeroCosmos-dev/1.0 (sitio personal de astronomia)', 'Accept': 'application/sparql-results+json'}), timeout=120)); break
    except Exception as e:
        print('reintento', e, file=sys.stderr); time.sleep(5)
out = {}
for b in d['results']['bindings']:
    i = b['i']['value'].split('/')[-1]
    o = out.setdefault(i, {'q': i, 'name': b['iLabel']['value'], 't': T[b['t']['value'].split('/')[-1]], 'c': set(), 'coord': None, 'img': None, 'wiki': None})
    if 'c' in b: o['c'].add(b['c']['value'].split('/')[-1])
    if 'coord' in b and not o['coord']: o['coord'] = b['coord']['value']
    if 'img' in b and not o['img']: o['img'] = b['img']['value']
    if 'es' in b: o['wiki'] = b['es']['value']
    elif 'en' in b and not o['wiki']: o['wiki'] = b['en']['value']
L = list(out.values())
for o in L: o['c'] = sorted(o['c'])
json.dump(L, open('idsp.json', 'w', encoding='utf8'), ensure_ascii=False, indent=0)
print(len(L), 'lugares;', sum(1 for o in L if o['coord']), 'con coordenadas;', sum(1 for o in L if o['img']), 'con foto')
from collections import Counter
print(Counter(c for o in L for c in o['c']).most_common(25))
