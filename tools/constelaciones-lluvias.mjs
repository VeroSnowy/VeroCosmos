/*
 * Genera los dibujos (SVG) de las constelaciones de los radiantes de las lluvias de estrellas, a partir de
 * tools/data/cielo.json (lineas y estrellas reales), con el radiante marcado en su posicion real (lista IMO).
 * Uso: node tools/constelaciones-lluvias.mjs   -> escribe el bloque CONST dentro de quartz/static/lluvias.js
 */
import fs from 'fs'
const cielo = JSON.parse(fs.readFileSync(new URL('./data/cielo.json', import.meta.url), 'utf8'))
/* lluvia -> constelacion y radiante (alfa, delta en grados; IMO, tabla 5) */
const RAD = {
  cuadrantidas: ['Boo', 230, 49], liridas: ['Lyr', 271, 34], 'eta-acuaridas': ['Aqr', 338, -1], perseidas: ['Per', 48, 58],
  orionidas: ['Ori', 95, 16], leonidas: ['Leo', 152, 22], geminidas: ['Gem', 112, 33]
}
const W = 120, H = 90, PAD = 8
const out = {}
for (const [id, [c, ra0, de0]] of Object.entries(RAD)) {
  const k = cielo[c]
  const pts = []
  k.segs.forEach(s => s.forEach(p => pts.push(p)))
  k.stars.forEach(s => pts.push([s[1], s[2]]))
  pts.push([ra0, de0])
  /* proyeccion sencilla alrededor del centro: este a la izquierda, norte arriba */
  const ras = pts.map(p => p[0]), des = pts.map(p => p[1])
  let rc = (Math.max(...ras) + Math.min(...ras)) / 2
  if (Math.max(...ras) - Math.min(...ras) > 180) rc = 0 /* por si cruza 0h (no pasa con estas) */
  const dc = (Math.max(...des) + Math.min(...des)) / 2, cosd = Math.cos(dc * Math.PI / 180)
  const pr = ([ra, de]) => { let d = ra - rc; if (d > 180) d -= 360; if (d < -180) d += 360; return [-d * cosd, -(de - dc)] }
  const P = pts.map(pr), xs = P.map(p => p[0]), ys = P.map(p => p[1])
  const minx = Math.min(...xs), maxx = Math.max(...xs), miny = Math.min(...ys), maxy = Math.max(...ys)
  const sc = Math.min((W - 2 * PAD) / (maxx - minx || 1), (H - 2 * PAD) / (maxy - miny || 1))
  const ox = (W - (maxx - minx) * sc) / 2, oy = (H - (maxy - miny) * sc) / 2
  const T = p => { const q = pr(p); return [+((q[0] - minx) * sc + ox).toFixed(1), +((q[1] - miny) * sc + oy).toFixed(1)] }
  const d = k.segs.map(s => 'M' + s.map(p => T(p).join(' ')).join('L')).join('')
  const stars = k.stars.map(s => { const [x, y] = T([s[1], s[2]]); return [x, y, +Math.max(0.8, 2.6 - s[3] * 0.45).toFixed(1)] })
  const [rx, ry] = T([ra0, de0])
  out[id] = { c, d, s: stars, r: [rx, ry] }
  /* nombres propios de las mas brillantes (hasta cuatro), cada uno en el lado donde menos estorba */
  const pun = k.stars.map(s => T([s[1], s[2]])).concat([T([ra0, de0])]); k.segs.forEach(s => s.slice(1).forEach((p, i) => { const a = T(s[i]), b = T(p); for (let t = 0; t <= 1; t += .1) pun.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) }))
  const cajas = []; out[id].n = []
  for (const s of k.stars.filter(s => /^[A-Z][a-z]+$/.test(s[0]) && s[3] < 3.6).slice(0, 4)) {
    const [x, y] = T([s[1], s[2]]), w = s[0].length * 2.9, op = [[x + 3.6, y + 1.4, 'start'], [x - 3.6, y + 1.4, 'end'], [x, y + 7.6, 'middle'], [x, y - 4, 'middle']].map(([a, b, c]) => { const x0 = c === 'start' ? a : c === 'end' ? a - w : a - w / 2, r = [x0 - 1, b - 4.8, x0 + w + 1, b + 1.6]; return { a, b, c, r, mal: pun.filter(p => p[0] > r[0] && p[0] < r[2] && p[1] > r[1] && p[1] < r[3]).length * 3 + cajas.filter(q => q[0] < r[2] && q[2] > r[0] && q[1] < r[3] && q[3] > r[1]).length * 40 + (r[0] < -6 || r[2] > 126 ? 60 : 0) } }).sort((a, b) => a.mal - b.mal)[0]
    cajas.push(op.r); out[id].n.push([+op.a.toFixed(1), +op.b.toFixed(1), op.c, s[0]])
  }
}
const js = '  /* dibujos de las constelaciones de los radiantes (generados con tools/constelaciones-lluvias.mjs desde tools/data/cielo.json; caja 120x90) */\n  var CONST = ' + JSON.stringify(out) + '\n'
const f = new URL('../quartz/static/lluvias.js', import.meta.url)
let s = fs.readFileSync(f, 'utf8')
s = s.replace(/  \/\* dibujos de las constelaciones[^\n]*\n  var CONST = [^\n]*\n/, '')
s = s.replace('  var D2R = Math.PI / 180', js + '  var D2R = Math.PI / 180')
fs.writeFileSync(f, s)
console.log('CONST escrito:', Object.keys(out).join(', '), '·', js.length, 'bytes')
