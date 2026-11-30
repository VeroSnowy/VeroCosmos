/*
 * Dibujos de las constelaciones para el juego «¿En qué constelación está?» (mismo estilo que los de la Bitácora del Cielo:
 * líneas finas y estrellas reales, caja 120x90), a partir de tools/data/cielo.json.
 * Uso: node tools/juegos-constelaciones.mjs   -> quartz/static/juegos/constelaciones.json  { "Orión": { d, s }, ... }
 */
import fs from 'fs'
const cielo = JSON.parse(fs.readFileSync(new URL('./data/cielo.json', import.meta.url), 'utf8'))
/* nombres del juego -> abreviatura de cielo.json */
const NOM = {
  'Orión': 'Ori', 'Tauro': 'Tau', 'Casiopea': 'Cas', 'Andrómeda': 'And', 'Acuario': 'Aqr', 'Escultor': 'Scl', 'Osa Mayor': 'UMa', 'Cisne': 'Cyg',
  'Escorpio': 'Sco', 'Leo': 'Leo', 'Géminis': 'Gem', 'Perseo': 'Per', 'Pegaso': 'Peg', 'Sagitario': 'Sgr', 'Lira': 'Lyr'
}
const W = 120, H = 90, PAD = 8
const out = {}
for (const [nom, c] of Object.entries(NOM)) {
  const k = cielo[c]; if (!k) { console.log('falta', nom, c); continue }
  const pts = []
  k.segs.forEach(s => s.forEach(p => pts.push(p)))
  k.stars.forEach(s => pts.push([s[1], s[2]]))
  /* centro en ascensión recta teniendo en cuenta las que cruzan 0h (Andrómeda, Pegaso, Casiopea...) */
  const ang = pts.map(p => p[0] * Math.PI / 180)
  const rc = ((Math.atan2(ang.reduce((a, x) => a + Math.sin(x), 0), ang.reduce((a, x) => a + Math.cos(x), 0)) * 180 / Math.PI) + 360) % 360
  const des = pts.map(p => p[1]), dc = (Math.max(...des) + Math.min(...des)) / 2, cosd = Math.cos(dc * Math.PI / 180)
  /* proyección sencilla alrededor del centro: este a la izquierda, norte arriba (como en la Bitácora) */
  const pr = ([ra, de]) => { let d = ra - rc; if (d > 180) d -= 360; if (d < -180) d += 360; return [-d * cosd, -(de - dc)] }
  const P = pts.map(pr), xs = P.map(p => p[0]), ys = P.map(p => p[1])
  const minx = Math.min(...xs), maxx = Math.max(...xs), miny = Math.min(...ys), maxy = Math.max(...ys)
  const sc = Math.min((W - 2 * PAD) / (maxx - minx || 1), (H - 2 * PAD) / (maxy - miny || 1))
  const ox = (W - (maxx - minx) * sc) / 2, oy = (H - (maxy - miny) * sc) / 2
  const T = p => { const q = pr(p); return [+((q[0] - minx) * sc + ox).toFixed(1), +((q[1] - miny) * sc + oy).toFixed(1)] }
  const d = k.segs.map(s => 'M' + s.map(p => T(p).join(' ')).join('L')).join('')
  const s = k.stars.map(st => { const [x, y] = T([st[1], st[2]]); return [x, y, +Math.max(0.8, 2.6 - st[3] * 0.45).toFixed(1)] })
  out[nom] = { d, s }
}
const f = new URL('../quartz/static/juegos/constelaciones.json', import.meta.url)
fs.writeFileSync(f, JSON.stringify(out))
console.log(Object.keys(out).length, 'constelaciones ·', JSON.stringify(out).length, 'bytes')
