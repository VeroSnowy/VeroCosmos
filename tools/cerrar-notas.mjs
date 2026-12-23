/*
 * Cierra las notas internas de la web. Se ejecuta en el despliegue despues de seo-fichas e idiomas (y antes de juegos-urls).
 * Los catalogos, los telescopios y las carpetas son nodos del atlas, no paginas para visitar:
 *   - listados, catalogos y telescopios: se borra su pagina -> sale el 404 de Vero ("Esta pagina es privada o no existe")
 *   - notas de los objetos (.../descripciones/...): el atlas y ficha.html leen de ellas el texto y las fotos, asi que se
 *     quedan, pero quien las abre va a su ficha (o al atlas, si aun no tiene)
 *   - /guia-astronomica/ (el listado automatico de la carpeta) va a la Guia
 *   - las paginas internas de static (atlas, fichas, guias, quienes somos), que van dentro de otras, llevan noindex
 *   - se quitan del sitemap, del RSS y de los enlaces de las fichas
 * No toca las notas de Obsidian, ni contentIndex.json (el dibujo del atlas), ni las fotos.
 *
 * Uso:  node tools/cerrar-notas.mjs [carpeta]   (por defecto public)
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const OUT = path.resolve(ROOT, process.argv[2] || 'public')
const FICHAS = JSON.parse(fs.readFileSync(path.join(ROOT, 'quartz', 'static', 'fichas.json'), 'utf8'))
const norm = s => s.normalize('NFC').toLowerCase()
const INTERNA = /^(catálogos|telescopios)(\/|$)/
const OBJETO = /\/descripciones\/(?!(.*\/)?index$)/
const ATLAS = '/atlas-astrofotografico'

/* la ruta de una pagina, sin .html ("catálogos/ngc/index") */
const paginas = []
;(function rec(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name)
    if (e.isDirectory()) rec(p)
    else if (e.name.endsWith('.html')) paginas.push({ p, r: norm(path.relative(OUT, p).split(path.sep).join('/').slice(0, -5)) })
  }
})(OUT)

/* direccion publica de cada ficha: la canonica que puso idiomas.mjs */
const claves = new Set(Object.keys(FICHAS).map(norm)), destino = {}
for (const { p, r } of paginas) if (claves.has(r)) {
  const m = fs.readFileSync(p, 'utf8').match(/<link[^>]+rel="canonical"[^>]+href="https?:\/\/[^/"]+(\/[^"]*)"/i)
  if (m && !INTERNA.test(norm(decodeURIComponent(m[1]).slice(1)))) destino[r] = m[1]
}

/* solo si se abre como pagina: el atlas las lee con fetch y ahi no se ejecuta nada */
const redirigir = (p, a) => {
  const h = fs.readFileSync(p, 'utf8')
  if (h.includes('data-vc-cerrada')) return
  fs.writeFileSync(p, h.replace(/<head>/i, `<head><script data-vc-cerrada>if(top===self&&location.pathname!==${JSON.stringify(a)})location.replace(${JSON.stringify(a)})</script>`))
}
let borradas = 0, redirigidas = 0
const sinFicha = []
for (const { p, r } of paginas) {
  if (r === 'guia-astronomica/index') { redirigir(p, '/guia-astronomica'); continue }
  if (!INTERNA.test(r)) continue
  if (OBJETO.test(r)) { redirigir(p, destino[r] || ATLAS); redirigidas++; if (!destino[r]) sinFicha.push(r) }
  else { fs.unlinkSync(p); borradas++ }
}

/* paginas de static que solo se ven dentro de otras (el atlas, las fichas, las guias): fuera de los buscadores.
   "Quienes somos", ademas, si se abre suelta lleva a su direccion de verdad */
const ST = path.join(OUT, 'static')
for (const f of fs.existsSync(ST) ? fs.readdirSync(ST) : []) {
  if (!/^(VeroCosmos_.*|ficha|guia|quienes-somos)\.html$/.test(f)) continue
  const p = path.join(ST, f), h = fs.readFileSync(p, 'utf8')
  if (h.includes('data-vc-interna')) continue
  const suelta = f === 'quienes-somos.html' ? '<script>if(top===self)location.replace("/quienes-somos")</script>' : ''
  fs.writeFileSync(p, h.replace(/<head>/i, '<head><meta name="robots" content="noindex" data-vc-interna>' + suelta))
}

const cerrada = url => {
  try { const u = norm(decodeURIComponent(new URL(url, 'https://verocosmos.com').pathname).slice(1)); return INTERNA.test(u) || u === 'guia-astronomica/' } catch { return false }
}
/* sitemap y RSS */
for (const [f, re] of [['sitemap.xml', /<url>\s*<loc>([^<]+)<\/loc>[\s\S]*?<\/url>\s*/g], ['index.xml', /<item>[\s\S]*?<link>([^<]+)<\/link>[\s\S]*?<\/item>\s*/g]]) {
  const p = path.join(OUT, f)
  if (fs.existsSync(p)) fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(re, (t, u) => (cerrada(u) ? '' : t)))
}
/* enlaces de las paginas publicas (las fotos se quedan) */
let enlaces = 0
for (const { p, r } of paginas) {
  if (INTERNA.test(r) || r.startsWith('static/')) continue
  const h = fs.readFileSync(p, 'utf8')
  const base = 'https://verocosmos.com/' + r.split('/').map(encodeURIComponent).join('/')
  const n = h.replace(/<a\b[^>]*\bhref="([^"]+)"[^>]*>(?:(?!<\/a>)[\s\S])*<\/a>/gi, (t, u) => {
    let abs; try { abs = new URL(u.replace(/&amp;/g, '&'), base).href } catch { return t }
    if (!abs.startsWith('https://verocosmos.com/') || /\.(jpe?g|png|webp|avif|gif)$/i.test(new URL(abs).pathname) || !cerrada(abs)) return t
    enlaces++; return ''
  }).replace(/<p>(\s|<br\s*\/?>)*<\/p>/gi, '')
  if (n !== h) fs.writeFileSync(p, n)
}
console.log(`Notas internas: ${borradas} paginas cerradas (404), ${redirigidas} de objetos que llevan a su ficha, ${enlaces} enlaces quitados`)
if (sinFicha.length) console.log('Sin ficha todavia (llevan al atlas):\n  - ' + sinFicha.join('\n  - '))
