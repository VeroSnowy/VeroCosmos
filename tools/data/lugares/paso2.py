import json, sys, csv
sys.stdout.reconfigure(encoding='utf8')
from resolver import por_titulo, resumen
rows = list(csv.DictReader(open('starlight.tsv', encoding='utf8'), delimiter='\t'))
out, sin = [], []
for site in ('eswiki', 'ptwiki', 'enwiki', 'frwiki'):
    part = [r for r in rows if r['site'] == site]
    E = por_titulo(site, [r['titulo'] for r in part])
    for r in part:
        e = E.get(r['titulo'])
        x = resumen(e) if e else None
        if not x or x['lat'] is None: sin.append((site, r['titulo'])); continue
        x.update({'t': r['tipo'], 'zona': r['zona'], 'titulo': r['titulo'], 'orden': rows.index(r)})
        out.append(x)
out.sort(key=lambda x: x['orden'])
json.dump(out, open('starlight.json', 'w', encoding='utf8'), ensure_ascii=False, indent=0)
print(len(rows), 'filas;', len(out), 'con coordenadas;', sum(1 for x in out if x['img']), 'con foto')
for s in sin: print('SIN', s)
