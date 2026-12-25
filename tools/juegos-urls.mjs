/*
 * Direcciones de los juegos, de la pagina para profes y de la del eclipse de 2027. Se ejecuta EL ULTIMO en el despliegue (despues de cerrar-notas) y solo escribe en public/.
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
/* paginas que no son juegos: su titulo y su descripcion en cada idioma */
const OTRAS = [
  { id: 'profes', f: 'profes.html', t: { es: 'Juegos de astronomía para clase', en: 'Astronomy games for the classroom', fr: 'Jeux d’astronomie pour la classe' },
    d: l => ({ es: 'Guía para docentes: qué se aprende con cada juego, para qué curso, cuánto dura, cómo funciona el modo clase y una ficha para imprimir.', en: 'A guide for teachers: what each game teaches, for what age, how long it takes, how class mode works and a worksheet to print.', fr: 'Guide pour les enseignants : ce que chaque jeu apprend, pour quel âge, sa durée, le fonctionnement du mode classe et une fiche à imprimer.' })[l] },
  { id: 'eclipse', f: '../eclipse-2027.html', t: { es: 'Eclipse solar del 2 de agosto de 2027', en: 'Solar eclipse of 2 August 2027', fr: 'Éclipse solaire du 2 août 2027' }, dir: l => R.path('eclipse', l),
    d: l => ({ es: 'Cuenta atrás para el eclipse total de Sol de 2027, a qué hora se verá desde tu municipio, mapa de la franja y cómo mirarlo sin peligro.', en: 'Countdown to the 2027 total solar eclipse, times for your town in Spain, a map of the path and how to watch it safely.', fr: 'Compte à rebours de l’éclipse totale de Soleil de 2027, horaires pour votre commune en Espagne, carte de la bande et conseils pour l’observer sans danger.' })[l] }
].filter(p => fs.existsSync(path.join(SRC, p.f)))
for (const [id, n, d] of LISTA) {
  if (!R.JUEGOS[id]) throw new Error('Falta la direccion del juego "' + id + '" en quartz/static/rutas.js (JUEGOS)')
  paginas.push({ id, f: id + '.html', n, d: l => T(d, l) })
}

paginas.push(...OTRAS)
/* visitas sin cookies, como en el resto de la web */
const UMAMI = '<script defer src="https://cloud.umami.is/script.js" data-website-id="b535d0a8-042e-45e0-9038-bce94b809332" data-auto-track="true"></script>'

/* descripciones muy cortas: se completan para que digan algo en los buscadores */
const COLA = { es: ' Un juego gratuito de astronomía de Vero Cosmos, para jugar en el navegador.', en: ' A free astronomy game by Vero Cosmos, to play in your browser.', fr: ' Un jeu d’astronomie gratuit de Vero Cosmos, à jouer dans le navigateur.' }
/* texto de cada pagina para los buscadores que no ejecutan JavaScript (y para quien lo tenga apagado): titulo, que es
   y enlaces a los demas juegos y a las secciones. Con JavaScript se quita al momento, antes de que llegue a verse */
const SECC = ['principal', 'atlas', 'guide', 'log', 'eclipse', 'about']
const NSECC = { principal: { es: 'Portada', en: 'Home', fr: 'Accueil' }, atlas: { es: 'Atlas Astrofotográfico', en: 'Astrophotography Atlas', fr: 'Atlas astrophotographique' }, guide: { es: 'Guía Astronómica', en: 'Astronomy Guide', fr: 'Guide astronomique' }, log: { es: 'Bitácora del Cielo', en: 'Sky Log', fr: 'Journal du ciel' }, eclipse: { es: 'Eclipse solar de 2027', en: 'Solar eclipse 2027', fr: 'Éclipse solaire de 2027' }, about: { es: '¿Quiénes somos?', en: 'About us', fr: 'Qui sommes-nous\u00a0?' } }
const textoFijo = (p, l, h1, desc) => '<div data-vj-seo style="padding:24px;max-width:900px;margin:auto">' + `<h1>${esc(h1)}</h1><p>${esc(desc)}</p>` +
  (p.id ? `<p>${esc(PORTADA.d[l])}</p>` : '') +
  '<ul>' + paginas.filter(q => q !== p && q.id !== 'eclipse').map(q => `<li><a href="${R.juego(q.id, l)}">${esc(q.t ? q.t[l] : T(q.n, l))}</a>: ${esc(q.d(l))}</li>`).join('') + '</ul>' +
  '<p>' + SECC.filter(k => k !== p.id).map(k => `<a href="${R.path(k, l)}">${esc(NSECC[k][l])}</a>`).join(' · ') + '</p><script>document.currentScript.parentNode.remove()</script></div>'

/* textos fijos del eclipse (FIJOS en eclipse-2027.js): la pagina en ingles y en frances sale ya traducida */
const fijosEclipse = (() => {
  const f = path.join(SRC, '../eclipse-2027.js'); if (!fs.existsSync(f)) return {}
  const m = fs.readFileSync(f, 'utf8').match(/const FIJOS = (\{[\s\S]*?\n  \})/)
  if (!m) throw new Error('No encuentro FIJOS en eclipse-2027.js')
  return vm.runInNewContext('(' + m[1] + ')')
})()
const traduceFijos = (h, D) => !D ? h : h.replace(/(<(\w+)[^>]* data-t="([^"]+)"[^>]*>)([\s\S]*?)(<\/\2>)/g, (m, a, tag, k, t, z) => D[k] ? a + D[k] + z : m)

let hechas = 0
const urls = []
for (const p of paginas) {
  const html = fs.readFileSync(path.join(SRC, p.f), 'utf8')
  const dir = {}; for (const l of LANGS) dir[l] = p.dir ? p.dir(l) : R.juego(p.id, l)
  const alt = LANGS.map(l => `<link rel="alternate" hreflang="${l}" href="${SITE + dir[l]}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${SITE + dir.es}">`
  for (const l of LANGS) {
    const url = SITE + dir[l], titulo = p.t ? p.t[l] + ' · Vero Cosmos' : T(p.n, l) + ' · ' + (p.id ? T(PORTADA.n, l) + ' · ' : '') + 'Vero Cosmos', desc = p.d(l) + (!p.t && p.id && p.d(l).length < 70 ? COLA[l] : '')
    const cab = `<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">${alt}
<meta property="og:site_name" content="Vero Cosmos"><meta property="og:type" content="website"><meta property="og:locale" content="${LOCALE[l]}"><meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(titulo)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${SITE}/static/og-image.png"><meta name="twitter:card" content="summary_large_image">
${UMAMI}`
    let h = html.replace(/<meta name="description"[^>]*>\r?\n?/, '').replace(/<html lang="[^"]*"/, `<html lang="${l}"`).replace(/<title>[^<]*<\/title>/, () => cab)
    if (!h.includes(cab)) throw new Error('No he podido poner la cabecera en ' + p.f)
    if (p.id === 'eclipse') h = traduceFijos(h, fijosEclipse[l])
    if (!/<h1[\s>]/.test(h.slice(h.indexOf('<body')).replace(/<script[\s\S]*?<\/script>/g, ''))) h = h.replace(/<body[^>]*>/, b => b + '\n' + textoFijo(p, l, p.t ? p.t[l] : T(p.n, l), desc))
    const f = path.join(OUT, ...(dir[l].slice(1) + '.html').split('/'))
    fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, h); hechas++
    urls.push({ url, dir })
  }
  /* direccion antigua */
  const nom = p.t ? p.t.es : p.n
  fs.writeFileSync(path.join(OUT, 'static', 'juegos', p.f), `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>${esc(nom)} · Vero Cosmos</title><link rel="canonical" href="${SITE + dir.es}">
<style>html{background:#05060f;color:#cfd6ff}a{color:#8ab4ff}</style>
<script>(function(){var d=${JSON.stringify(dir)},l="es";try{var s=localStorage.getItem("vc-lang");if(d[s])l=s}catch(e){}location.replace(d[l])})()</script>
<noscript><meta http-equiv="refresh" content="0;url=${dir.es}"></noscript></head>
<body><p><a href="${dir.es}">${esc(nom)}</a></p></body></html>
`)
}

/* paginas sueltas con direccion corta: /privacidad */
const priv = path.join(OUT, 'static', 'privacidad.html')
if (fs.existsSync(priv)) fs.copyFileSync(priv, path.join(OUT, 'privacidad.html'))

/* sitemap */
const sm = path.join(OUT, 'sitemap.xml')
if (fs.existsSync(sm)) {
  const x = fs.readFileSync(sm, 'utf8')
  const nuevas = urls.filter(u => !x.includes(`<loc>${u.url}</loc>`)).map(({ url, dir }) => `<url><loc>${url}</loc>` + LANGS.map(l => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE + dir[l]}"/>`).join('') + `<xhtml:link rel="alternate" hreflang="x-default" href="${SITE + dir.es}"/></url>\n`).join('')
  fs.writeFileSync(sm, x.replace('</urlset>', () => nuevas + '</urlset>'))
}
console.log(`Juegos: ${hechas} paginas con su direccion (${paginas.length} en tres idiomas) y ${paginas.length} direcciones antiguas que llevan a la nueva`)
if (sinTraducir.size) console.log('Sin traducir:\n  - ' + [...sinTraducir].join('\n  - '))
