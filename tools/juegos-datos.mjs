/*
 * Juegos: saca de fichas.json y de la web compilada (public/) lo que necesitan los juegos
 * (nombre, categoría, constelación, curiosidades, distancia, foto reducida y página del objeto)
 *   -> quartz/static/juegos/datos.json  y  quartz/static/juegos/mini/<id>.webp (1000 px, sin metadatos)
 * Uso: node tools/juegos-datos.mjs   (después de compilar la web)
 */
import fs from 'fs'
import path from 'path'
import sharp from 'sharp'
import { fileURLToPath } from 'url'
const ROOT = fileURLToPath(new URL('..', import.meta.url)), PUB = path.join(ROOT, 'public')
const OUT = path.join(ROOT, 'quartz/static/juegos'), MINI = path.join(OUT, 'mini')
const F = JSON.parse(fs.readFileSync(path.join(ROOT, 'quartz/static/fichas.json'), 'utf8'))
const norm = s => s.normalize('NFC').toLowerCase()
const html = {}
;(function rec(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) rec(p); else if (f.name.endsWith('.html')) html[norm(path.relative(PUB, p).replace(/\\/g, '/').replace(/\.html$/, ''))] = p } })(PUB)
const seo = fs.readdirSync(path.join(PUB, 'atlas-astrofotografico')).filter(f => f.endsWith('.html'))
const CAT = { galaxy: 'galaxia', nebula: 'nebulosa', globular: 'cumulo', open: 'cumulo', moon: 'satelite', saturn: 'planeta', sun: 'estrella' }
/* distancia a la Tierra en km (para ordenar) y como se cuenta; las que la ficha no trae se ponen a mano.
   Los que se mueven respecto a nosotros llevan su rango [mínimo, máximo]: el juego no junta objetos cuyos rangos se puedan cruzar */
const AL = 9.4607e12
const DIST = {
  'Luna': [384400, 'entre 356.500 y 406.700 km', 356500, 406700],
  'Sol': [149.6e6, 'entre 147 y 152 millones de km', 147.1e6, 152.1e6],
  'Saturno': [1.4e9, 'entre 1.200 y 1.660 millones de km', 1.2e9, 1.66e9],
  'M45': [444 * AL, '444 años luz'],
  'M42': [1270 * AL, '1.270 años luz'],
  'NGC 2024': [1350 * AL, 'unos 1.350 años luz'],
  'NGC 281': [9200 * AL, '9.200 años luz'],
  'M2': [37500 * AL, '37.500 años luz'],
  'M31': [2.5e6 * AL, '2,5 millones de años luz'],
  'NGC 253': [12.9e6 * AL, '12,9 millones de años luz'],
}
fs.mkdirSync(MINI, { recursive: true })
const out = []
for (const [k, f] of Object.entries(F)) {
  const p = html[norm(k)]; if (!p) { console.log('sin página', k); continue }
  const h = fs.readFileSync(p, 'utf8'), src = (h.match(/<article[\s\S]*?<img[^>]*src="([^"]+)"/) || [])[1]
  if (!src) { console.log('sin foto', k); continue }
  const foto = path.join(path.dirname(p), decodeURIComponent(src))
  const id = f.name.split(' · ')[0].toLowerCase().replace(/\s+/g, '').normalize('NFD').replace(/[̀-ͯ]/g, '')
  await sharp(foto).rotate().resize(1000, 1000, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 90, smartSubsample: true }).toFile(path.join(MINI, id + '.webp'))
  const fact = n => (f.facts.find(x => x[0] === n) || [])[1] || ''
  const con = fact('Constelación'), corto = f.name.split(' · ')[0], d = DIST[corto]
  if (!d) console.log('sin distancia', corto)
  const pag = seo.find(x => fs.readFileSync(path.join(PUB, 'atlas-astrofotografico', x), 'utf8').includes('<h1>' + f.name.replace(/&/g, '&amp;') + '</h1>'))
  out.push({ id, k, n: f.name, corto, apodo: f.name.split(' · ')[1] || '', cat: CAT[f.model] || 'nebulosa', tipo: fact('Tipo'),
    con: con.startsWith('@') ? '' : con, trivia: f.trivia || [], km: d ? d[0] : null, kmMin: d ? (d[2] || d[0]) : null, kmMax: d ? (d[3] || d[0]) : null, dist: d ? d[1] : '',
    sky: f.sky || null, foto: 'mini/' + id + '.webp', pag: pag ? '/atlas-astrofotografico/' + pag.replace(/\.html$/, '') : null })
}
fs.writeFileSync(path.join(OUT, 'datos.json'), JSON.stringify(out, null, 1))
console.log(out.length, 'objetos'); out.forEach(o => console.log(o.id.padEnd(8), o.cat.padEnd(9), o.con.padEnd(11), o.dist, '|', o.pag))
