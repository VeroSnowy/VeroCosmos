# Lugares destacados (Lugar para observar)

Genera `quartz/static/lugares.json`: cielos certificados por la Fundación Starlight (`starlight.tsv`, a mano desde su PDF oficial de certificaciones) y por DarkSky International (tabla de en.wikipedia «Dark-sky preserve» + Wikidata), con coordenadas de Wikidata y fotos de Wikimedia Commons (autor y licencia).

Orden (desde esta carpeta, con `dsp.txt` descargado de la Wikipedia): `python idsp.py`, `python tabla.py`, `python paso1.py`, `python paso2.py`, `python paso3.py`, `python paso4.py`. Wikidata limita las peticiones: `resolver.py` espera y guarda las respuestas en `cache_wd/` (no subir). Después, subir el `?v=` de `lugares.json` en `milugar.js`.
