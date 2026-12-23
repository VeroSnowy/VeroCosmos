/*
 * Direcciones de los juegos. Se ejecuta EL ULTIMO en el despliegue (despues de cerrar-notas) y solo escribe en public/.
 * Los juegos viven en quartz/static/juegos/*.html; aqui se copian a direcciones como las del resto de la web:
 *     /juegos-interestelares            /en/interstellar-games            /fr/jeux-interstellaires
 *     /juegos-interestelares/puzle      /en/interstellar-games/puzzle     /fr/jeux-interstellaires/puzzle
 *   - cada una con su idioma, titulo, descripcion, direccion canonica y enlaces a sus otras versiones
 *   - las direcciones antiguas (/static/juegos/puzle.html) llevan a la nueva, en el idioma que se estuviera usando
 *   - se anaden al sitemap
 * Las direcciones estan en quartz/static/rutas.js (JUEGOS) y los textos salen de comun.js, i18n.js y vc-i18n.js.
 * Uso:  node tools/juegos-urls.mjs [carpeta]   (por defecto public)
 */
import fs from 'fs'
import path from 'path'
import vm from 'vm'
import { fileURLToPath } from 'url'
import { traducir, vcRutas as R } from './lib-i18n.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const OUT = path.resolve(ROOT, process.argv[2] || 'public')
const SRC = path.join(ROOT, 'quartz', 'static', 'juegos')
const SITE = 'https://verocosmos.com', LANGS = ['es', 'en', 'fr'], LOCALE = { es: 'es_ES', en: 'en_GB', fr: 'fr_FR' }
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/* textos de los juegos: la lista de comun.js y sus traducciones */
const comun = fs.readFileSync(path.join(SRC, 'comun.js'), 'utf8')
const m = comun.match(/const JUEGOS = (\[[\s\S]*?\n  \])/)
if (!m) throw new Error('No encuentro la lista JUEGOS en comun.js')
const LISTA = vm.runInNewContext('(' + m[1] + ')')
const ctx = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(SRC, 'i18n.js'), 'utf8'), ctx)
const sinTraducir = new Set()
const T = (s, l) => {
  if (l === 'es') return s
  const d = (ctx.window.VJ_TR || {})[l] || {}, r = d[s] ?? traducir(s, l)
  if (r === s && !(s in d)) sinTraducir.add(l + ': ' + s)
  return l === 'fr' ? r.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : r
}

const PORTADA = { n: 'Juegos interestelares', d: { es: 'Juegos para aprender astronomía con las fotos del Atlas de Vero Cosmos, en casa o en clase.', en: 'Games for learning astronomy with the photos from the Vero Cosmos Atlas, at home or in class.', fr: 'Des jeux pour apprendre l’astronomie avec les photos de l’Atlas de Vero Cosmos, à la maison ou en classe.' } }
const paginas = [{ id: '', f: 'index.html', n: PORTADA.n, d: l => PORTADA.d[l] }]
for (const [id, n, d] of LISTA) {
  if (!R.JUEGOS[id]) throw new Error('Falta la direccion del juego "' + id + '" en quartz/static/rutas.js (JUEGOS)')
  paginas.push({ id, f: id + '.html', n, d: l => T(d, l) })
}

let hechas = 0
const urls = []
for (const p of paginas) {
  const html = fs.readFileSync(path.join(SRC, p.f), 'utf8')
  const dir = {}; for (const l of LANGS) dir[l] = R.juego(p.id, l)
  const alt = LANGS.map(l => `<link rel="alternate" hreflang="${l}" href="${SITE + dir[l]}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${SITE + dir.es}">`
  for (const l of LANGS) {
    const url = SITE + dir[l], titulo = T(p.n, l) + ' · ' + (p.id ? T(PORTADA.n, l) + ' · ' : '') + 'Vero Cosmos', desc = p.d(l)
    const cab = `<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">${alt}
<meta property="og:site_name" content="Vero Cosmos"><meta property="og:type" content="website"><meta property="og:locale" content="${LOCALE[l]}"><meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(titulo)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${SITE}/static/og-image.png"><meta name="twitter:card" content="summary_large_image">`
    let h = html.replace(/<meta name="description"[^>]*>\r?\n?/, '').replace(/<html lang="[^"]*"/, `<html lang="${l}"`).replace(/<title>[^<]*<\/title>/, () => cab)
    if (!h.includes(cab)) throw new Error('No he podido poner la cabecera en ' + p.f)
    const f = path.join(OUT, ...(dir[l].slice(1) + '.html').split('/'))
    fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, h); hechas++
    urls.push({ url, dir })
  }
  /* direccion antigua */
  fs.writeFileSync(path.join(OUT, 'static', 'juegos', p.f), `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>${esc(p.n)} · Vero Cosmos</title><link rel="canonical" href="${SITE + dir.es}">
<style>html{background:#05060f;color:#cfd6ff}a{color:#8ab4ff}</style>
<script>(function(){var d=${JSON.stringify(dir)},l="es";try{var s=localStorage.getItem("vc-lang");if(d[s])l=s}catch(e){}location.replace(d[l])})()</script>
<noscript><meta http-equiv="refresh" content="0;url=${dir.es}"></noscript></head>
<body><p><a href="${dir.es}">${esc(p.n)}</a></p></body></html>
`)
}

/* sitemap */
const sm = path.join(OUT, 'sitemap.xml')
if (fs.existsSync(sm)) {
  const x = fs.readFileSync(sm, 'utf8')
  const nuevas = urls.filter(u => !x.includes(`<loc>${u.url}</loc>`)).map(({ url, dir }) => `<url><loc>${url}</loc>` + LANGS.map(l => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE + dir[l]}"/>`).join('') + `<xhtml:link rel="alternate" hreflang="x-default" href="${SITE + dir.es}"/></url>\n`).join('')
  fs.writeFileSync(sm, x.replace('</urlset>', () => nuevas + '</urlset>'))
}
console.log(`Juegos: ${hechas} paginas con su direccion (${paginas.length} en tres idiomas) y ${paginas.length} direcciones antiguas que llevan a la nueva`)
if (sinTraducir.size) console.log('Sin traducir:\n  - ' + [...sinTraducir].join('\n  - '))
