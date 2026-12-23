/*
 * Entradas completas de las lluvias de estrellas en la Bitacora del Cielo (es/en/fr), sin trabajo a mano.
 *
 * La web ya calcula sola un aviso corto de cada lluvia (quartz/static/lluvias.js). Esta herramienta escribe la entrada
 * larga, con la estructura de "Leonidas 2026", y la saca 3 dias antes de la noche del maximo. Los textos de cada lluvia
 * estan en tools/data/lluvias-textos.json; lo que cambia cada ano (dia, hora, Luna) se calcula aqui, y lo que hay que mirar
 * en el calendario de la IMO (ZHR prevista, estallidos) va en tools/data/lluvias-anios.json.
 *
 * Solo escribe en la carpeta de salida (public/), nunca en quartz/static/bitacora.json ni en el vault. Si hay una nota
 * escrita a mano de la misma lluvia y ano, manda la nota. Si una entrada tiene algo mal, no sale: se queda el aviso corto.
 *
 * Uso:
 *   node tools/lluvias-completas.mjs --publicar [carpeta]   en el despliegue, entre "quartz build" e idiomas.mjs
 *   node tools/lluvias-completas.mjs --comprobar            ¿falta en la web alguna que ya toca? (deja publicar=true|false)
 *   node tools/lluvias-completas.mjs --revisar [dias]       revision semanal: enseña las de los proximos 14 dias
 *   node tools/lluvias-completas.mjs --ver leonidas-2027 [es|en|fr]
 *   --fecha 2026-12-31T08:00   hacer como si fuera ese momento (pruebas)
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { vcLluvias as L } from './lib-i18n.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const DATA = path.join(ROOT, 'tools', 'data')
const WEB = process.env.VC_WEB || 'https://verocosmos.com'
const DIA = 864e5, HORA = 36e5, LANGS = ['es', 'en', 'fr']
const DIAS_ANTES = 3
const PRIMER_ANIO = 2027 /* las anteriores se quedan como estan */
const leer = f => JSON.parse(fs.readFileSync(f, 'utf8'))
const args = process.argv.slice(2)
const valor = k => { const i = args.indexOf(k), v = i >= 0 ? args[i + 1] : null; return v && !v.startsWith('--') ? v : null }
const AHORA = valor('--fecha') ? Date.parse(valor('--fecha')) : Date.now()
if (Number.isNaN(AHORA)) throw new Error('--fecha no se entiende: usa 2026-12-31T08:00')

/* ---------------- fechas ---------------- */
const TZ = 'Europe/Madrid', LOC = { es: 'es-ES', en: 'en-GB', fr: 'fr-FR' }
const fmt = (ms, l, o) => new Intl.DateTimeFormat(LOC[l], { timeZone: TZ, ...o }).format(new Date(ms))
const partes = ms => Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(ms)).map(x => [x.type, x.value]))
const dia = ms => { const p = partes(ms); return `${p.year}-${p.month}-${p.day}` }
const restaDias = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') - n * DIA).toISOString().slice(0, 10)
/* "domingo 3 de enero" / "Sunday 3 January" / "dimanche 3 janvier" */
const fecha = (ms, l) => fmt(ms, l, { weekday: 'long', day: 'numeric', month: 'long' }).replace(/,/g, '')
/* hora redondeada a la media: "las 4:30" / "4:30" / "4 h 30" */
function hora(ms, l) {
  const p = partes(Math.round(ms / (HORA / 2)) * (HORA / 2)), h = +p.hour, m = p.minute
  if (h === 0 && m === '00') return { es: 'la medianoche', en: 'midnight', fr: 'minuit' }[l]
  if (l === 'fr') return h + ' h' + (m === '00' ? '' : ' ' + m)
  if (l === 'en') return h + ':' + m
  return (h === 1 ? 'la ' : 'las ') + h + ':' + m
}
/* la noche: "domingo 3 de enero al lunes 4 de enero" */
function noche(a, b, l) {
  if (l === 'es') return fecha(a, l) + ' al ' + fecha(b, l)
  const mismo = partes(a).month === partes(b).month
  const x = mismo ? fmt(a, l, { weekday: 'long' }) + ' ' + +partes(a).day : fecha(a, l)
  return x + (l === 'en' ? ' to ' : ' au ') + fecha(b, l)
}

/* ---------------- Sol y Luna vistos desde Madrid (Astronomical Almanac, baja precision: error de unos minutos) ---------------- */
const R = Math.PI / 180, LAT = 40.42, LON = -3.7
const sen = x => Math.sin(x * R), cos = x => Math.cos(x * R)
function altura(ms, lam, bet) {
  const d = ms / DIA + 2440587.5 - 2451545, eps = 23.439 - 4e-7 * d
  const ra = Math.atan2(sen(lam) * cos(eps) - Math.tan(bet * R) * sen(eps), cos(lam)) / R
  const de = Math.asin(sen(bet) * cos(eps) + cos(bet) * sen(eps) * sen(lam)) / R
  const H = 280.46062 + 360.98564737 * d + LON - ra
  return Math.asin(sen(LAT) * sen(de) + cos(LAT) * cos(de) * cos(H)) / R
}
const altSol = ms => altura(ms, L.solarLon(ms) + (ms / DIA + 2440587.5 - 2451545) / 36525 * 1.397, 0)
function altLuna(ms) {
  const T = (ms / DIA + 2440587.5 - 2451545) / 36525
  const lam = 218.32 + 481267.881 * T + 6.29 * sen(135 + 477198.87 * T) - 1.27 * sen(259.3 - 413335.36 * T) + 0.66 * sen(235.7 + 890534.22 * T) + 0.21 * sen(269.9 + 954397.74 * T) - 0.19 * sen(357.5 + 35999.05 * T) - 0.11 * sen(186.5 + 966404.03 * T)
  const bet = 5.13 * sen(93.3 + 483202.02 * T) + 0.28 * sen(228.2 + 960400.89 * T) - 0.28 * sen(318.3 + 6003.15 * T) - 0.17 * sen(217.6 - 407332.21 * T)
  return altura(ms, lam, bet)
}
/* la Luna durante las mejores horas [a, b]: luz, cuanto tiempo esta en el cielo y a que hora sale o se pone */
function luna(a, b) {
  const arriba = t => altLuna(t) > 0.125, PASO = 2 * 6e4
  let n = 0, si = 0, sale = null, pone = null
  for (let t = a; t <= b; t += PASO) { n++; if (arriba(t)) si++ }
  for (let t = a - 9 * HORA; t < b + 2 * HORA; t += PASO) { const x = arriba(t), y = arriba(t + PASO); if (!x && y) sale = t; if (x && !y) pone = t }
  return { luz: L.moonIllum((a + b) / 2), parte: si / n, sale, pone }
}
function textoLuna(m, a, b, com) {
  const pct = Math.round(m.luz * 20) * 5
  let k, h = null
  if (m.luz < 0.1) k = 'nueva'
  else if (m.parte < 0.1) { if (m.pone && m.pone <= a + HORA) { k = 'sePone'; h = m.pone } else if (m.sale && m.sale >= b - HORA) { k = 'saleTarde'; h = m.sale } else k = 'noEsta' }
  else if (m.luz < 0.25) { if (m.sale && m.sale > a && m.sale < b) { k = 'finaSale'; h = m.sale } else k = 'fina' }
  else if (m.parte < 0.75 && m.sale && m.sale > a && m.sale < b) { k = 'mediaSale'; h = m.sale }
  else if (m.parte < 0.75 && m.pone && m.pone > a && m.pone < b) { k = 'mediaPone'; h = m.pone }
  else k = m.luz < 0.6 ? 'media' : m.luz < 0.96 ? 'llena' : 'casiLlena'
  return { k, t: l => com.luna[k][l].replaceAll('{pct}', pct).replaceAll('{h}', h ? hora(h, l) : '') }
}

/* ---------------- entradas ---------------- */
const fino = (s, l) => l === 'fr' ? s.replace(/ ([?!:;»%])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) h\b/g, '$1\u00a0h') : l === 'es' ? s.replace(/(\d) %/g, '$1\u00a0%') : s
/* lluvias entre dos anos con su dia de publicacion y, si le toca, la entrada escrita */
function lluvias(now) {
  const T = leer(path.join(DATA, 'lluvias-textos.json')), A = leer(path.join(DATA, 'lluvias-anios.json'))
  const y = new Date(now).getUTCFullYear(), out = []
  for (const yy of [y - 1, y, y + 1]) for (const r of L.ofYear(yy)) {
    if (yy < PRIMER_ANIO) continue
    const an = A.anios[yy] || null, extra = (an && an.lluvias && an.lluvias[r.base.id]) || {}
    const x = { id: r.id, r, extra, revisado: !!an, publica: restaDias(dia(r.inicio), DIAS_ANTES), pausada: (A.pausadas || []).includes(r.id), errores: [], entrada: null }
    try { x.entrada = escribir(x, T, an) } catch (e) { x.errores.push(e.message) }
    if (x.entrada) x.errores.push(...validar(x.entrada))
    if (extra.maximo && Math.abs(Date.parse(extra.maximo) - r.peak) > 12 * HORA) x.errores.push('el maximo calculado se aparta mas de 12 horas del de la IMO')
    out.push(x)
  }
  return out.sort((a, b) => a.r.inicio - b.r.inicio)
}
function escribir(x, T, an) {
  const { r, extra } = x, s = T.lluvias[r.base.id], com = T.comun
  if (!s) throw new Error('no hay textos de esta lluvia en lluvias-textos.json')
  const zhr = extra.zhr || r.base.zhr, pico = extra.maximo ? Date.parse(extra.maximo) : r.peak
  /* mejores horas (hora local): la primera puede ser de la noche anterior (22 -> 22:00) */
  const t0 = r.inicio, hh = h => t0 + ((h >= 12 ? h : h + 24) - 22) * HORA
  const a = hh(s.horas[0]), b = hh(s.horas[1]), lu = textoLuna(luna(a, b), a, b, com)
  const claves = l => ({ zhr, anio: r.year, noche: noche(r.inicio, r.fin, l), hmax: hora(pico, l), dmax: fmt(pico, l, { day: 'numeric', month: 'long' }), luna: lu.t(l), diurno: altSol(pico) > -6 ? com.diurno[l] : '', nota: (extra.nota && extra.nota[l]) || '' })
  const K = Object.fromEntries(LANGS.map(l => [l, claves(l)]))
  const pon = o => Object.fromEntries(LANGS.map(l => [l, fino(o[l].replace(/\{(\w+)\}/g, (m, k) => K[l][k] ?? m).replace(/ {2,}/g, ' ').trim(), l)]))
  return {
    id: r.id, tipo: 'evento', completa: 1, lluvia: r.base.id, fecha: x.publica,
    t: Object.fromEntries(LANGS.map(l => [l, r.base.nom[l] + ' ' + r.year])),
    d: pon(s.d), p: s.p.map(q => q.h ? { ...pon(q), h: 1 } : pon(q)),
    fuente: [an ? an.fuente : 'https://www.imo.net/resources/calendar/', ...s.fuente],
    img: 'bitacora/lluvias/' + r.base.id + '.webp'
  }
}
function validar(e) {
  const er = [], mal = /[{}]|undefined|null|NaN|Invalid/
  const mira = (o, n) => { for (const l of LANGS) { const v = o && o[l]; if (!v || !v.trim()) er.push(`falta ${n} en ${l}`); else if (mal.test(v)) er.push(`${n} en ${l} tiene un hueco sin rellenar: ${v.slice(0, 80)}`) } }
  mira(e.t, 'el titulo'); mira(e.d, 'la entradilla'); e.p.forEach((q, i) => mira(q, 'el parrafo ' + (i + 1)))
  for (const l of LANGS) if (e.d[l] && e.d[l].length > 158) er.push(`la entradilla en ${l} pasa de 158 letras (${e.d[l].length})`)
  if (e.p.filter(q => q.h).length !== 5) er.push('no tiene los 5 apartados')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(e.fecha)) er.push('fecha de publicacion rara: ' + e.fecha)
  if (!e.fuente.every(u => /^https:\/\//.test(u))) er.push('fuente sin enlace')
  if (!fs.existsSync(path.join(ROOT, 'quartz', 'static', e.img))) er.push('no esta la imagen ' + e.img)
  return er
}
/* las que ya tienen que estar en la web (se quedan 330 dias, como los avisos cortos de lluvias.js) */
const tocan = (todas, now) => todas.filter(x => x.publica <= dia(now) && x.r.fin > now - 330 * DIA && !x.pausada)
const aviso = (nivel, s) => console.log((process.env.GITHUB_ACTIONS ? `::${nivel}::` : nivel === 'error' ? 'ERROR: ' : 'Aviso: ') + s)
const texto = (e, l) => [`# ${e.t[l]}`, `**${e.d[l]}**`, ...e.p.map(q => (q.h ? '## ' : '') + q[l]), e.fuente.join(' · ')].join('\n\n')

/* ---------------- ordenes ---------------- */
function publicar() {
  const f = path.join(path.resolve(ROOT, valor('--publicar') || 'public'), 'static', 'bitacora.json')
  const J = leer(f), notas = (J.items || []).filter(i => !i.completa), ids = new Set(notas.map(i => i.id)), nuevas = []
  for (const x of tocan(lluvias(AHORA), AHORA)) {
    if (ids.has(x.id)) { console.log(`${x.id}: hay una nota escrita a mano; manda la nota`); continue }
    if (x.errores.length) { aviso('warning', `${x.id} no se publica (se queda el aviso corto): ${x.errores.join('; ')}`); continue }
    nuevas.push(x.entrada)
  }
  /* se escribe aparte y se cambia de una vez: o entra entera o no entra */
  const s = JSON.stringify({ ...J, items: [...notas, ...nuevas] }, null, 1) + '\n'
  JSON.parse(s); fs.writeFileSync(f + '.tmp', s); fs.renameSync(f + '.tmp', f)
  console.log(nuevas.length ? 'Lluvias con entrada completa: ' + nuevas.map(e => e.id).join(', ') : 'Ninguna lluvia con entrada completa por ahora.')
}
async function comprobar() {
  const deben = tocan(lluvias(AHORA), AHORA).filter(x => !x.errores.length)
  let faltan = [], motivo = ''
  if (deben.length) {
    try {
      const r = await fetch(`${WEB}/static/bitacora.json?t=${Date.now()}`, { signal: AbortSignal.timeout(20000) })
      if (!r.ok) throw new Error('respuesta ' + r.status)
      const hay = new Set(((await r.json()).items || []).map(i => i.id))
      faltan = deben.filter(x => !hay.has(x.id))
    } catch (e) { motivo = 'no se ha podido leer la web (' + e.message + '); no se toca nada y se repite en la siguiente comprobacion' }
  }
  if (motivo) aviso('warning', motivo)
  console.log(faltan.length ? 'Toca publicar: ' + faltan.map(x => x.id).join(', ') : 'Nada que publicar.')
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `publicar=${faltan.length > 0}\n`)
  /* mas de un dia de retraso: ademas de volver a intentarlo, que GitHub avise por correo */
  const tarde = faltan.filter(x => restaDias(dia(AHORA), 1) > x.publica && x.r.fin > AHORA)
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `tarde=${tarde.map(x => x.id).join(' ')}\n`)
}
function revisar() {
  const n = +valor('--revisar') || 14, todas = lluvias(AHORA)
  const prox = todas.filter(x => x.r.fin > AHORA && x.r.inicio < AHORA + n * DIA)
  const md = [`# Lluvias de estrellas de los proximos ${n} dias`]
  let mal = 0
  if (!prox.length) { const s = todas.find(x => x.r.fin > AHORA); md.push('Ninguna.' + (s ? ` La siguiente es ${s.id}: noche del ${noche(s.r.inicio, s.r.fin, 'es')}.` : '')) }
  for (const x of prox) {
    md.push(`## ${x.id}`, `Se publica sola el **${x.publica}**. Maximo calculado: ${new Date(x.r.peak).toISOString().slice(0, 16)} UT.`)
    if (x.pausada) md.push('**Pausada** en lluvias-anios.json: no se publicara.')
    if (!x.revisado) { mal++; const m = `${x.id}: el calendario de la IMO de ${x.r.year} no esta repasado. Mira https://www.imo.net/resources/calendar/ y anade el ano a tools/data/lluvias-anios.json (se publicara igualmente con las fechas calculadas)`; aviso('error', m); md.push('**Falta repasar:** ' + m) }
    if (x.errores.length) { mal++; aviso('error', `${x.id} no se publicara: ${x.errores.join('; ')}`); md.push('**Errores:** ' + x.errores.join('; ')) }
    if (x.entrada) for (const l of LANGS) md.push(`<details${l === 'es' ? ' open' : ''}><summary>Texto (${l})</summary>\n\n${texto(x.entrada, l).replace(/^#/gm, '###')}\n\n</details>`)
  }
  const s = md.join('\n\n') + '\n'
  console.log(s)
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, s)
  if (mal) process.exitCode = 1
}
function ver() {
  const id = valor('--ver'), y = +(/-(\d{4})$/.exec(id || '') || [])[1]
  if (!y) throw new Error('Uso: --ver leonidas-2027 [es|en|fr]')
  const x = lluvias(Date.UTC(y, 5, 1)).find(q => q.id === id)
  if (!x) throw new Error('No conozco ' + id)
  const l = args.find(q => LANGS.includes(q))
  console.log(`(se publica el ${x.publica}${x.errores.length ? '; ERRORES: ' + x.errores.join('; ') : ''})\n`)
  for (const q of l ? [l] : LANGS) console.log(texto(x.entrada, q) + '\n')
}
if (args.includes('--publicar')) {
  /* un fallo aqui no para el despliegue: bitacora.json se queda como estaba y la web sigue con los avisos cortos */
  try { publicar() } catch (e) { aviso('error', 'entradas completas de las lluvias: ' + e.message + ' (la web sale con los avisos cortos)') }
}
else if (args.includes('--comprobar')) await comprobar()
else if (args.includes('--revisar')) revisar()
else if (args.includes('--ver')) ver()
else console.log('Uso: --publicar [carpeta] | --comprobar | --revisar [dias] | --ver <id> [idioma]   (ver la cabecera del archivo)')
