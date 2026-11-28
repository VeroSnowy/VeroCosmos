"""Filas de la tabla de lugares DarkSky de en.wikipedia (Dark-sky preserve): pais, titulo enlazado, tipo."""
import re, json, sys
sys.stdout.reconfigure(encoding='utf8')
t = open('dsp.txt', encoding='utf8').read()
t = t[t.index('==Dark sky preserves, reserves, and parks=='):t.index('==Protected zones==')]
rows = t.split('\n|-')
out = []
for r in rows:
    cells = [c.strip() for c in re.split(r'\n\s*\|(?!\})', '\n' + r.strip())[1:]]
    if len(cells) < 6: continue
    m = re.search(r'\{\{\s*[Ff]lag(?:icon)?\s*\|\s*([^}|]+)', cells[0])
    if not m: continue
    country = m.group(1).strip()
    lk = re.search(r'\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]+))?\]\]', cells[1])
    name = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]+)\]\]', r'\1', cells[1]); name = re.sub(r'<ref.*', '', name).strip()
    status = re.sub(r'<ref.*', '', cells[5]).strip()
    out.append({'country': country, 'name': name, 'title': lk.group(1).strip() if lk else None, 'status': status, 'loc': re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]+)\]\]', r'\1', cells[2])})
json.dump(out, open('tabla.json', 'w', encoding='utf8'), ensure_ascii=False, indent=0)
from collections import Counter
print(len(out), Counter(o['status'] for o in out).most_common(12))
print(Counter(o['country'] for o in out).most_common(30))
print(sum(1 for o in out if o['title']), 'con enlace')
