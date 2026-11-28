"""Limpieza final de lugares.json y copia a quartz/static"""
import json, sys, re
sys.stdout.reconfigure(encoding='utf8')
L = json.load(open('lugares.json', encoding='utf8'))
PAIS = {'República de China': ['Taiwán', 'Taiwan', 'Taïwan']}
out = []
for o in L:
    if o['p'][0] in PAIS: o['p'] = PAIS[o['p'][0]]
    z = o['z']
    if re.search(r'various|county|counties|district|region$|prefecture|subprefecture', z, re.I) or len(z) > 40: z = ''
    o['z'] = z
    o['n'] = [n[:1].upper() + n[1:] if n else n for n in o['n']]   # "cráter Ramón" -> "Cráter Ramón"
    if 'f' in o:
        u, a, l, pg = o['f']
        if not l: del o['f']   # sin licencia clara, sin foto
        else:
            if re.match(r'No machine-readable|Unknown', a, re.I): a = ''
            a = re.sub(r'\s*\((talk|Uploads)[^)]*\)', '', a).strip()
            o['f'] = [u, a, l, pg]
    o['la'] = round(o['la'], 4); o['lo'] = round(o['lo'], 4)
    out.append(o)
json.dump(out, open(r"../../../quartz/static/lugares.json", 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print(len(out), sum(1 for o in out if 'f' in o), 'con foto')
