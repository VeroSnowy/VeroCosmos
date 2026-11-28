import json, sys
sys.stdout.reconfigure(encoding='utf8')
from resolver import por_titulo, resumen
T = json.load(open('tabla.json', encoding='utf8'))
TIPO = {'Dark Sky Park': 'p', 'Dark Sky Reserve': 'k', 'Dark Sky Sanctuary': 's', 'Dark Sky Preserve': 'k', 'Dark Sky Sanctuary / Dark Sky Community': 's', 'Dark Sky Reserve (Provisional)': 'k'}
T = [o for o in T if (TIPO.get(o['status']) or 'Preserve' in o['status']) and o['title']]
E = por_titulo('enwiki', [o['title'] for o in T])
out, sin = [], []
for o in T:
    e = E.get(o['title'])
    r = resumen(e) if e else None
    if not r or r['lat'] is None: sin.append((o['country'], o['name'], o['title'])); continue
    r.update({'t': TIPO.get(o['status'], 'k'), 'nombre_tabla': o['name'], 'country': o['country']})
    out.append(r)
json.dump(out, open('darksky.json', 'w', encoding='utf8'), ensure_ascii=False, indent=0)
print(len(T), 'filas;', len(out), 'con coordenadas;', sum(1 for x in out if x['img']), 'con foto')
for s in sin: print('SIN', s)
