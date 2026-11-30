/* Globo terráqueo de Vero Cosmos (el mismo dibujo que la vista «Tierra y Luna» de la Guía): continentes, hielo y nubes en proyección
   ortográfica, con el eje inclinado. VJTierra(g, cx, cy, r) lo dibuja dentro de un <g> de SVG y devuelve gira(longitud en radianes). */
(function () {
const RD = Math.PI / 180, LAT0 = 20 * RD, SL0 = Math.sin(LAT0), CL0 = Math.cos(LAT0)
function dens(pl){const o=[];for(let i=0;i<pl.length;i++){const a=pl[i],b=pl[(i+1)%pl.length],n=Math.max(1,Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))/10));for(let k=0;k<n;k++)o.push([(a[0]+(b[0]-a[0])*k/n)*RD,(a[1]+(b[1]-a[1])*k/n)*RD])}return o}
const LAND=[
[[-168,66],[-162,70],[-150,71],[-140,69],[-128,70],[-115,68],[-100,70],[-90,68],[-82,66],[-78,62],[-65,60],[-60,55],[-56,52],[-60,47],[-66,45],[-70,42],[-74,38],[-76,35],[-80,32],[-81,26],[-82,29],[-85,30],[-90,29],[-94,29],[-97,26],[-97,21],[-92,18],[-88,21],[-87,16],[-83,15],[-83,10],[-79,9],[-77,8],[-83,8],[-86,12],[-92,14],[-100,17],[-105,20],[-109,25],[-112,29],[-115,31],[-117,33],[-121,35],[-124,40],[-124,46],[-125,49],[-130,54],[-135,58],[-142,60],[-150,60],[-156,57],[-164,55],[-165,60]],
[[-77,8],[-72,12],[-64,10],[-58,7],[-52,5],[-50,0],[-44,-2],[-35,-6],[-35,-9],[-39,-14],[-41,-22],[-48,-26],[-49,-29],[-53,-34],[-58,-35],[-57,-38],[-62,-39],[-65,-41],[-67,-46],[-69,-51],[-72,-54],[-75,-50],[-74,-42],[-73,-37],[-71,-30],[-70,-20],[-76,-14],[-80,-7],[-81,-3],[-80,1],[-78,4]],
[[-17,21],[-16,28],[-10,30],[-6,35],[0,36],[10,37],[11,33],[20,32],[25,32],[32,31],[34,28],[38,20],[43,12],[51,12],[48,5],[41,-2],[40,-10],[40,-15],[35,-23],[32,-28],[27,-34],[20,-35],[18,-32],[14,-23],[12,-14],[13,-6],[9,-1],[10,4],[5,5],[-4,5],[-8,4],[-13,8],[-17,14]],
[[-9,37],[-9,43],[-2,44],[-4,48],[2,51],[8,54],[10,57],[8,58],[5,60],[6,63],[14,68],[22,70],[30,71],[40,67],[44,68],[55,68],[68,72],[80,73],[100,77],[113,74],[130,72],[142,72],[160,70],[172,67],[180,66],[176,62],[165,60],[160,54],[156,51],[155,59],[143,59],[137,54],[141,49],[135,43],[130,42],[129,35],[126,35],[125,39],[121,40],[122,37],[119,35],[121,31],[122,28],[119,24],[113,22],[108,21],[107,17],[109,12],[105,9],[103,12],[100,13],[99,8],[103,1.5],[100,3],[98,8],[98,16],[94,17],[92,22],[90,22],[87,21],[84,18],[80,15],[80,10],[77,8],[75,12],[73,17],[72,21],[69,22],[67,25],[61,25],[57,26],[56,27],[52,28],[50,30],[48,30],[50,26],[53,24],[56,25],[59,22],[57,18],[52,16],[45,13],[43,15],[39,21],[35,28],[34,31],[36,36],[32,36],[28,37],[26,40],[24,40],[22,37],[21,40],[19,42],[14,45],[13,44],[16,41],[18,40],[16,38],[12,42],[9,44],[3,43],[0,39],[-5,36]],
[[114,-22],[122,-18],[130,-12],[136,-12],[142,-11],[146,-19],[153,-26],[151,-34],[146,-39],[140,-38],[135,-34],[130,-32],[124,-33],[115,-34],[114,-27]],
[[-6,50],[1,51],[-2,57],[-5,58],[-6,55],[-3,54]],
[[131,31],[135,34],[140,35],[142,40],[141,45],[139,41],[136,37],[132,34]],
[[95,5],[98,4],[104,-2],[106,-6],[101,-3],[96,2]],
[[109,1],[114,5],[118,6],[117,1],[116,-4],[111,-3]],
[[131,-1],[141,-3],[150,-10],[142,-9],[135,-4]],
[[44,-25],[48,-25],[50,-15],[49,-12],[44,-16]]
].map(dens);
const ICE=[
[[-72,78],[-60,82],[-30,83],[-18,76],[-22,70],[-40,65],[-44,60],[-50,63],[-54,68],[-58,75]],
[[-180,-70],[-120,-73],[-60,-65],[-58,-72],[0,-70],[60,-67],[120,-66],[180,-70],[180,-90],[-180,-90]]
].map(dens);
const CLD=[[-60,35,18,5],[20,50,22,6],[100,35,20,5],[150,-10,18,6],[-120,-20,22,6],[-10,-35,20,5],[60,0,16,5],[-150,45,20,5]].map((c,i)=>{const p=[];for(let k=0;k<10;k++){const a=k/10*2*Math.PI;p.push([(c[0]+c[2]*Math.cos(a)*(1+.3*Math.sin(3*a+i)))*RD,(c[1]+c[3]*Math.sin(a)*(1+.3*Math.cos(2*a+i)))*RD])}return p});

function orth(lo, la, l0) { const dl = lo - l0, cl = Math.cos(la), sl = Math.sin(la); return [cl * Math.sin(dl), CL0 * sl - SL0 * cl * Math.cos(dl), SL0 * sl + CL0 * cl * Math.cos(dl)] }
/* contorno proyectado sobre la esfera: lo que queda detrás se une siguiendo el borde del disco */
function ppath(poly, l0, OX, OY, ER) {
  const n = poly.length, Q = poly.map(p => orth(p[0], p[1], l0))
  let s0 = -1; for (let i = 0; i < n; i++) if (Q[i][2] > 0) { s0 = i; break }
  if (s0 < 0) return ''
  const pts = []; let hid = null, ex = 0
  for (let k = 0; k <= n; k++) {
    const q = Q[(s0 + k) % n]
    if (q[2] > 0) {
      if (hid !== null) { const da = Math.atan2(Math.sin(hid - ex), Math.cos(hid - ex)), m = Math.max(1, Math.ceil(Math.abs(da) / .3)); for (let j = 0; j <= m; j++) { const a = ex + da * j / m; pts.push([Math.cos(a), Math.sin(a)]) } hid = null }
      if (k < n) pts.push([q[0], q[1]])
    } else {
      const a = Math.atan2(q[1], q[0])
      if (hid === null) { ex = a; pts.push([Math.cos(a), Math.sin(a)]) }
      hid = a
    }
  }
  let s = ''
  for (let i = 0; i < pts.length; i++) s += (i ? 'L' : 'M') + (OX + ER * pts[i][0]).toFixed(1) + ' ' + (OY - ER * pts[i][1]).toFixed(1)
  return s + 'Z'
}
let n = 0
window.VJTierra = function (g, OX, OY, ER) {
  const id = 'vjt' + (++n), NS = 'http://www.w3.org/2000/svg'
  g.innerHTML = '<defs><clipPath id="' + id + 'c"><circle cx="' + OX + '" cy="' + OY + '" r="' + ER + '"/></clipPath>' +
    '<radialGradient id="' + id + 'a"><stop offset=".74" stop-color="#4d94ff" stop-opacity="0"/><stop offset=".88" stop-color="#4d94ff" stop-opacity=".55"/><stop offset="1" stop-color="#4d94ff" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="' + id + 'o" cx="38%" cy="34%" r="75%"><stop offset="0" stop-color="#3a86e8"/><stop offset=".6" stop-color="#2463c0"/><stop offset="1" stop-color="#123a86"/></radialGradient>' +
    '<linearGradient id="' + id + 's" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="#fff" stop-opacity=".08"/><stop offset=".5" stop-color="#05081a" stop-opacity=".1"/><stop offset=".8" stop-color="#05081a" stop-opacity=".55"/><stop offset="1" stop-color="#02040f" stop-opacity=".85"/></linearGradient>' +
    '<radialGradient id="' + id + 'l"><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient></defs>' +
    '<circle cx="' + OX + '" cy="' + OY + '" r="' + (ER * 1.38) + '" fill="url(#' + id + 'a)"/><circle cx="' + OX + '" cy="' + OY + '" r="' + ER + '" fill="url(#' + id + 'o)"/>' +
    '<g clip-path="url(#' + id + 'c)"><path class="t-land" fill="#4a9a52" stroke="#2f6f3a" stroke-width=".5" stroke-linejoin="round"/><path class="t-ice" fill="#eef5fb" opacity=".95"/><path class="t-cloud" fill="#fff" opacity=".4"/></g>' +
    '<circle cx="' + OX + '" cy="' + OY + '" r="' + ER + '" fill="url(#' + id + 's)"/><circle cx="' + OX + '" cy="' + OY + '" r="' + ER + '" fill="url(#' + id + 'l)"/>'
  const L = g.querySelector('.t-land'), I = g.querySelector('.t-ice'), C = g.querySelector('.t-cloud')
  return function gira(l0) {
    let d = ''; for (const p of LAND) d += ppath(p, l0, OX, OY, ER); L.setAttribute('d', d)
    d = ''; for (const p of ICE) d += ppath(p, l0, OX, OY, ER); I.setAttribute('d', d)
    d = ''; for (const p of CLD) d += ppath(p, l0 * 1.12, OX, OY, ER); C.setAttribute('d', d)
  }
}

/* Luna (el mismo dibujo que en la Guía: mares, rayos de Tycho y cráteres) y Sol (el de la Guía) */
const MARIA=[[-9,-9,10,7,-20],[6,-10,6,6,0],[12,-1,8,6,10],[18,9,5,4,0],[-18,3,8,13,-10],[-3,15,6,5,0],[-6,0,5,4,0]];
const CRAT=[[-4,25,4],[-13,-2,3.4],[-21,-4,2.4],[-17,-12,2.4],[10,20,3],[22,-14,3],[0,-24,2.6],[26,4,2.6],[-24,12,3.4],[14,12,2.2],[-8,8,2],[4,-4,2],[19,19,2.2],[-27,-6,2]];
window.VJLuna = function (g, cx, cy, r) {
  const id = 'vjl' + (++n), k = r / 36
  let mm = ''
  for (const m of MARIA) mm += '<ellipse cx="' + m[0] + '" cy="' + m[1] + '" rx="' + m[2] + '" ry="' + m[3] + '" transform="rotate(' + m[4] + ' ' + m[0] + ' ' + m[1] + ')" fill="#6d6a66" opacity=".55"/>'
  mm += '<path d="M-4 25L-2 52M-4 25L-26 46M-4 25L16 46M-4 25L-32 30M-4 25L24 36" stroke="#ffffff" stroke-opacity=".22" stroke-width="1" fill="none"/>'
  for (const c of CRAT) mm += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="rgba(15,17,28,.22)" stroke="rgba(255,255,255,.3)" stroke-width=".8"/>'
  g.innerHTML = '<defs><radialGradient id="' + id + 'm" cx=".42" cy=".4" r=".75"><stop offset="0" stop-color="#cfcabf"/><stop offset="1" stop-color="#a9a49a"/></radialGradient>' +
    '<clipPath id="' + id + 'c"><circle r="36"/></clipPath>' +
    '<linearGradient id="' + id + 's" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="#fff" stop-opacity=".06"/><stop offset=".5" stop-color="#05081a" stop-opacity=".12"/><stop offset=".8" stop-color="#05081a" stop-opacity=".55"/><stop offset="1" stop-color="#02040f" stop-opacity=".85"/></linearGradient>' +
    '<radialGradient id="' + id + 'l"><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient></defs>' +
    '<g transform="translate(' + cx + ' ' + cy + ') scale(' + k.toFixed(3) + ')"><g clip-path="url(#' + id + 'c)"><circle r="36" fill="url(#' + id + 'm)"/>' + mm +
    '<circle r="36" fill="url(#' + id + 's)"/><circle r="36" fill="url(#' + id + 'l)"/></g></g>'
}
window.VJSol = function (g, cx, cy, r) {
  const id = 'vjs' + (++n), k = r / 11
  g.innerHTML = '<defs><radialGradient id="' + id + 'h"><stop offset="0" stop-color="#fff6d8"/><stop offset=".35" stop-color="#ffd479"/><stop offset="1" stop-color="#ffd479" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="' + id + 'c"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#ffe9b8"/></radialGradient></defs>' +
    '<g transform="translate(' + cx + ' ' + cy + ') scale(' + k.toFixed(3) + ')"><circle r="44" fill="url(#' + id + 'h)"/><circle r="11" fill="url(#' + id + 'c)"/></g>'
}
})()
