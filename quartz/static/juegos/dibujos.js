/* Juegos de Vero Cosmos: dibujos compartidos (SVG). VJD.planeta(id), VJD.luna(fase), VJD.icono(nombre) y VJD.SAT (satélites, también los usa Órbitas).
   Todo se dibuja en viewBox -50 -50 100 100 (los satélites, en unas 34 unidades de ancho centradas en 0,0). */
;(function () {
  let n = 0
  const uid = p => p + (++n)
  /* luz que viene de arriba a la izquierda y borde oscuro: el mismo sombreado para todos los planetas */
  const sombra = id => `<radialGradient id="${id}s" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient>`
  const bola = (id, r, cuerpo, extra) => `<defs>${sombra(id)}<clipPath id="${id}c"><circle r="${r}"/></clipPath>${extra || ''}</defs><g clip-path="url(#${id}c)">${cuerpo}<circle r="${r}" fill="url(#${id}s)"/></g>`
  const bandas = (r, cols) => cols.map((c, i) => `<rect x="${-r}" y="${-r + i * 2 * r / cols.length}" width="${2 * r}" height="${2 * r / cols.length + .6}" fill="${c}"/>`).join('')
  const PLANETAS = {
    mercurio: id => bola(id, 34, `<circle r="34" fill="#9b958e"/>` + [[-12, -10, 6], [10, 4, 8], [-4, 16, 5], [16, -14, 4], [-18, 8, 3.5], [4, -20, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#7f7973" stroke="#b9b3ac" stroke-width=".8"/>`).join('')),
    venus: id => bola(id, 36, `<circle r="36" fill="#e9c98f"/>` + bandas(36, ['#f2dcaa', '#e7c58a', '#f0d6a0', '#dcb57a', '#eccf98', '#e3bf86']).replace(/<rect/g, '<rect opacity=".75"') + `<path d="M-36 -6C-14 -14 10 2 36 -8M-36 12C-10 4 14 18 36 8" stroke="#fff3d6" stroke-width="3" fill="none" opacity=".35"/>`),
    tierra: id => bola(id, 36, `<circle r="36" fill="#2f74d0"/><path d="M-22 -24c8-6 18-4 20 4s-6 10-4 18-10 10-16 4-8-14-4-20zM8 -6c8-4 20 0 22 8s-4 18-12 16-6-8-10-12-6-8 0-12zM-8 18c6-2 12 2 10 8s-10 6-12 0z" fill="#4fa35a"/><path d="M-30 -10c10-4 18 2 28-2M-6 6c10-4 22 2 34-2M-26 24c8-4 16 0 24-4" stroke="#fff" stroke-width="3.5" fill="none" opacity=".55" stroke-linecap="round"/><path d="M-36 -36h72v10c-20 4-52 4-72 0z" fill="#f2f7fb" opacity=".85"/>`),
    marte: id => bola(id, 32, `<circle r="32" fill="#c9582d"/><path d="M-30 -2c10-6 20 2 30-4s18-2 30 2v8c-12 2-20-4-30 0s-20 6-30 0z" fill="#8f3a1f" opacity=".7"/><ellipse cx="10" cy="14" rx="10" ry="5" fill="#a8452a" opacity=".7"/><path d="M-14 -32h28c-4 6-24 6-28 0z" fill="#f4e7dc" opacity=".9"/>`),
    jupiter: id => bola(id, 44, bandas(44, ['#d9b48a', '#f1dfc0', '#c48a5a', '#ead2ac', '#b77a4c', '#f3e3c6', '#c99668', '#e8d0a8', '#d4a77c', '#efdcbc']) + `<ellipse cx="14" cy="14" rx="10" ry="6" fill="#c4553b"/><ellipse cx="14" cy="14" rx="6" ry="3.4" fill="#d9775a"/>`),
    saturno: id => `<defs><linearGradient id="${id}a" x1="0" x2="1"><stop offset="0" stop-color="#cdb98c" stop-opacity=".2"/><stop offset=".3" stop-color="#e8d7a9"/><stop offset=".7" stop-color="#d9c493"/><stop offset="1" stop-color="#cdb98c" stop-opacity=".2"/></linearGradient></defs>` +
      `<g transform="rotate(-18)"><path d="M-47 0a47 13 0 0 1 94 0" fill="none" stroke="url(#${id}a)" stroke-width="6" opacity=".85"/></g>` +
      `<g>${bola(id, 28, bandas(28, ['#e6cf9c', '#f0deb2', '#d9bd85', '#ecd6a6', '#d4b47c', '#efdaab']))}</g>` +
      `<g transform="rotate(-18)"><path d="M47 0a47 13 0 0 1 -94 0" fill="none" stroke="url(#${id}a)" stroke-width="6"/><path d="M40 0a40 10 0 0 1 -80 0" fill="none" stroke="#bfa774" stroke-width="2" opacity=".7"/></g>`,
    urano: id => `<g transform="rotate(80)"><ellipse rx="44" ry="9" fill="none" stroke="#bfe9ef" stroke-width="1.2" opacity=".45"/></g>` + bola(id, 30, `<circle r="30" fill="#8fd6df"/>` + bandas(30, ['#9ddde6', '#86cfd9', '#9ad9e2', '#82ccd6']).replace(/<rect/g, '<rect opacity=".5"')),
    neptuno: id => bola(id, 30, `<circle r="30" fill="#3d62d6"/>` + bandas(30, ['#4a70e0', '#3557c8', '#4d74e2', '#3152c0']).replace(/<rect/g, '<rect opacity=".55"') + `<ellipse cx="-8" cy="6" rx="8" ry="4.5" fill="#1f348c"/><path d="M-4 -12c8-2 14 0 20-2" stroke="#e8f0ff" stroke-width="2" opacity=".6" stroke-linecap="round"/>`),
    pluton: id => bola(id, 18, `<circle r="18" fill="#cdb7a0"/><path d="M-4 0c4-8 14-8 16 0s-6 12-12 10-6-4-4-10z" fill="#f2e6d8"/><circle cx="-10" cy="-6" r="5" fill="#9c8670" opacity=".7"/>`)
  }
  /* los planetas, el Sol y las fases de la Luna son los modelos 3D de la web (esferas.js) guardados como imagen en img/modelos/;
     Mercurio, Venus, la Tierra, Marte, Urano y Neptuno se hicieron con el mismo motor y estilo; Júpiter es el de la publicación «Júpiter, el guardián» */
  const MODELOS = ['mercurio', 'venus', 'tierra', 'marte', 'jupiter', 'saturno', 'urano', 'neptuno', 'sol']
  const img = (src, tam) => `<img src="${src}" alt="" decoding="async" draggable="false"${tam ? ` width="${tam}" height="${tam}"` : ''}>`
  const planeta = (k, tam) => { if (MODELOS.includes(k)) return img('img/modelos/' + k + '.webp', tam); const f = PLANETAS[k]; if (!f) return ''; const id = uid('vjp'); return `<svg viewBox="-50 -50 100 100" aria-hidden="true"${tam ? ` width="${tam}" height="${tam}"` : ''}>${f(id)}</svg>` }

  /* la Luna en cualquier fase. f va de 0 a 1: 0 nueva, 0,25 cuarto creciente, 0,5 llena, 0,75 cuarto menguante.
     Como se ve desde el hemisferio norte: al crecer se ilumina por la derecha. La parte oscura conserva un poco de luz cenicienta */
  const MARES = [[-9, -9, 10, 7, -20], [6, -10, 6, 6, 0], [12, -1, 8, 6, 10], [18, 9, 5, 4, 0], [-18, 3, 8, 13, -10], [-3, 15, 6, 5, 0], [-6, 0, 5, 4, 0]]
  const CRAT = [[-4, 25, 4], [-13, -2, 3.4], [-21, -4, 2.4], [-17, -12, 2.4], [10, 20, 3], [22, -14, 3], [0, -24, 2.6], [26, 4, 2.6], [-24, 12, 3.4], [14, 12, 2.2]]
  const oscuro = (f, r) => {
    f = ((f % 1) + 1) % 1
    const k = Math.cos(f * 2 * Math.PI), rx = Math.abs(k * r).toFixed(2)
    if (f < .5) return `M0 ${-r}A${r} ${r} 0 0 0 0 ${r}A${rx} ${r} 0 0 ${k > 0 ? 0 : 1} 0 ${-r}Z`
    return `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${rx} ${r} 0 0 ${k > 0 ? 1 : 0} 0 ${-r}Z`
  }
  const lunaG = (f, r) => {
    const id = uid('vjf'), k = r / 36
    let mm = ''
    for (const m of MARES) mm += `<ellipse cx="${m[0]}" cy="${m[1]}" rx="${m[2]}" ry="${m[3]}" transform="rotate(${m[4]} ${m[0]} ${m[1]})" fill="#77736d" opacity=".55"/>`
    for (const c of CRAT) mm += `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="rgba(15,17,28,.2)" stroke="rgba(255,255,255,.32)" stroke-width=".8"/>`
    return `<defs><radialGradient id="${id}m" cx=".42" cy=".4" r=".75"><stop offset="0" stop-color="#e4e0d6"/><stop offset="1" stop-color="#b3aea4"/></radialGradient></defs>` +
      `<g transform="scale(${k.toFixed(3)})"><circle r="36" fill="url(#${id}m)"/>${mm}<path d="${oscuro(f, 36.4)}" fill="#0a0d1c" opacity=".9"/></g>`
  }
  /* fase de la Luna: el modelo de la web con la luz del Sol en el ángulo de esa fase (8 imágenes) */
  const luna = (f, tam) => img('img/modelos/fase-' + (Math.round((((f % 1) + 1) % 1) * 8) % 8) + '.webp', tam)

  /* satélites y naves, parecidos a los reales */
  const PANEL = (x, y, w, h, nx, ny, f, l) => { let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx=".4" fill="${f || '#26428a'}" stroke="${l || '#7d9cf0'}" stroke-width=".4"/>`
    for (let i = 1; i < (nx || 1); i++) o += `<path d="M${(x + w * i / nx).toFixed(2)} ${y}v${h}" stroke="${l || '#7d9cf0'}" stroke-width=".3" opacity=".8"/>`
    for (let j = 1; j < (ny || 1); j++) o += `<path d="M${x} ${(y + h * j / ny).toFixed(2)}h${w}" stroke="${l || '#7d9cf0'}" stroke-width=".3" opacity=".8"/>`
    return o }
  const BLA = '#e6ecff', ORO = '#d8a63c', GRI = '#9aa3bd', OSC = '#4b5270', COBRE = ['#a8743a', '#e2b66c']
  const brazo = (x1, x2, y) => `<path d="M${x1} ${y || 0}H${x2}" stroke="${GRI}" stroke-width=".9"/>`
  const hexa = (cx, cy, r) => `<polygon points="${[0, 1, 2, 3, 4, 5].map(k => { const a = Math.PI / 2 + k * Math.PI / 3; return (cx + r * Math.cos(a)).toFixed(2) + ',' + (cy + r * Math.sin(a)).toFixed(2) }).join(' ')}" fill="#e9b54a" stroke="#8a6420" stroke-width=".3"/>`
  const SAT = {
    'EEI (ISS)': () => `<rect x="-17" y="-.7" width="34" height="1.4" fill="${GRI}"/>` +
      [-15, -11, 8, 12].map(x => PANEL(x, -9, 3, 8, 1, 4, ...COBRE) + PANEL(x, 1, 3, 8, 1, 4, ...COBRE)).join('') +
      `<rect x="-2" y="-6" width="4" height="13" rx="1.6" fill="${BLA}"/><rect x="-6" y="3" width="12" height="2.6" rx="1.2" fill="${BLA}"/><rect x="-5.5" y="-4.5" width="2.5" height="3" fill="#f6f8ff" opacity=".85"/>`,
    'Hubble': () => `<path d="M0 -6.1V-3.2M0 3.2V6.1" stroke="${GRI}" stroke-width=".9"/>` + PANEL(-6, -9.6, 12, 3.4, 4, 1) + PANEL(-6, 6.2, 12, 3.4, 4, 1) +
      `<rect x="-11" y="-3.4" width="21" height="6.8" rx="1.4" fill="#d5dbe8"/><rect x="3" y="-3.4" width="7" height="6.8" rx="1" fill="#aab3c7"/><path d="M-4 -3.4v6.8" stroke="#aab3c7" stroke-width=".5"/>` +
      `<rect x="-13.6" y="-3.9" width="2.2" height="7.8" rx=".6" fill="#c3cad9" transform="rotate(-18 -12.5 -3.9)"/><ellipse cx="-11" cy="0" rx=".9" ry="3" fill="#2a3150"/>`,
    'Starlink': () => `<rect x="-15" y="-3" width="10" height="6" rx=".6" fill="#8a91a8"/><rect x="-14" y="-2" width="8" height="4" rx=".4" fill="#6c738c"/>` + brazo(-5, -3) + PANEL(-3, -2.6, 19, 5.2, 6, 1),
    'Sentinel-2': () => brazo(2, 4.5) + PANEL(4.5, -3.5, 13, 7, 3, 1) +
      `<rect x="-8" y="-4.5" width="10" height="9" rx=".8" fill="#e8ecf6"/><rect x="-6.8" y="-2.2" width="4.4" height="4.4" rx=".5" fill="${OSC}"/><circle cx="-4.6" cy="0" r="1.1" fill="#1b2140"/><rect x="-8" y="3" width="10" height="1.5" fill="${ORO}"/>`,
    'Tiangong': () => PANEL(-9.5, -10.5, 10, 3, 4, 1) + PANEL(5.8, -10.5, 10, 3, 4, 1) + PANEL(-9.5, 7.5, 10, 3, 4, 1) + PANEL(5.8, 7.5, 10, 3, 4, 1) +
      `<path d="M.5 -9H5.8M.5 9H5.8" stroke="${GRI}" stroke-width=".8"/><rect x="-14" y="-2.3" width="15" height="4.6" rx="2" fill="${BLA}"/><circle cx="3" cy="0" r="2.7" fill="${BLA}"/>` +
      `<rect x="1.2" y="-11.4" width="3.6" height="9" rx="1.6" fill="${BLA}"/><rect x="1.2" y="2.4" width="3.6" height="9" rx="1.6" fill="${BLA}"/>`,
    'GPS': () => brazo(-6, -3.5) + brazo(3.5, 6) + PANEL(-17, -3.5, 11, 7, 2, 1) + PANEL(6, -3.5, 11, 7, 2, 1) +
      `<rect x="-3.5" y="-4" width="7" height="8" rx=".5" fill="${ORO}"/><rect x="-2.4" y="-2.6" width="4.8" height="5.2" rx=".4" fill="#f1f3fa"/>` +
      [[-1.2, -1.4], [1.2, -1.4], [-1.2, 1.4], [1.2, 1.4], [0, 0]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".6" fill="${GRI}"/>`).join(''),
    'Galileo': () => brazo(-11.5, -4) + brazo(4, 11.5) + PANEL(-18.5, -2.3, 6.5, 4.6, 2, 1) + PANEL(-11.5, -2.3, 6.5, 4.6, 2, 1) + PANEL(5, -2.3, 6.5, 4.6, 2, 1) + PANEL(12, -2.3, 6.5, 4.6, 2, 1) +
      `<rect x="-4" y="-3.4" width="8" height="6.8" rx=".5" fill="#e3e6ef"/><rect x="-4" y="-3.4" width="8" height="1.5" fill="${ORO}"/><rect x="-2.4" y="-1" width="4.8" height="3.4" rx=".4" fill="#c7ccda" stroke="#8e95ad" stroke-width=".3"/>`,
    'Meteosat': () => `<ellipse cx="0" cy="5" rx="7.5" ry="2" fill="#1c3270"/>` + PANEL(-7.5, -6, 15, 11, 6, 2) +
      `<rect x="-7.5" y="-1.2" width="15" height="2.4" fill="${ORO}" opacity=".9"/><ellipse cx="0" cy="-6" rx="7.5" ry="2" fill="#c9cfdd"/>` +
      `<rect x="-.9" y="-11" width="1.8" height="5" fill="#b7bdcf"/><ellipse cx="0" cy="-11" rx="2.8" ry=".9" fill="${BLA}"/>`,
    'Hispasat': () => brazo(-6.5, -4.5) + brazo(4.5, 6.5) + PANEL(-18, -3, 11.5, 6, 3, 1) + PANEL(6.5, -3, 11.5, 6, 3, 1) +
      `<rect x="-4.5" y="-4.5" width="9" height="9" rx=".6" fill="${ORO}"/><ellipse cx="-5.4" cy="-.5" rx="1.6" ry="4.4" fill="${BLA}" stroke="#b8bfd2" stroke-width=".4"/><ellipse cx="5.4" cy="-.5" rx="1.6" ry="4.4" fill="${BLA}" stroke="#b8bfd2" stroke-width=".4"/>` +
      `<rect x="-1" y="-7" width="2" height="2.5" fill="${BLA}"/><circle cx="0" cy="-7.4" r="1.1" fill="#e9edf8"/>`,
    'James Webb': () => `<polygon points="-17,3 0,-2.5 17,3 0,8.5" fill="#cdb3e6" stroke="#efe3ff" stroke-width=".4"/><polygon points="-13.5,3.2 0,-1 13.5,3.2 0,7.3" fill="#b394d6" opacity=".8"/>` +
      `<rect x="-.6" y="-4" width="1.2" height="4" fill="${GRI}"/>` + [[0, 0], [2.77, 0], [1.385, 2.4], [-1.385, 2.4], [-2.77, 0], [-1.385, -2.4], [1.385, -2.4]].map(([x, y]) => hexa(x, y - 7.5, 1.6)).join('') +
      `<path d="M-2.4 -6L0 -12M2.4 -6L0 -12" stroke="${GRI}" stroke-width=".4"/><circle cx="0" cy="-12" r=".7" fill="${BLA}"/>`
  }

  /* iconos de la línea del tiempo (en unas 34 unidades, centrados) */
  const casco = (c1, c2) => `<circle r="13" fill="#e8ecf6"/><circle r="13" fill="none" stroke="${c1}" stroke-width="2"/><ellipse cx="0" cy="1" rx="9" ry="7" fill="#1b2346"/><path d="M-6 -2c3-3 9-3 11 1" stroke="#9fc2ff" stroke-width="1.6" fill="none" opacity=".8" stroke-linecap="round"/><rect x="-8" y="11" width="16" height="5" rx="2" fill="${c2}"/>`
  const rover = (grande) => `<rect x="-12" y="-4" width="24" height="7" rx="1.5" fill="${grande ? '#e7e2d6' : '#d8dde8'}"/>${PANEL(-11, -8, 22, 3.6, 6, 1)}` +
    (grande ? `<rect x="6" y="-16" width="1.6" height="12" fill="${GRI}"/><rect x="3.5" y="-19" width="7" height="3.6" rx="1" fill="#e7e2d6"/><circle cx="5" cy="-17.2" r=".9" fill="#1b2346"/>` : '') +
    [-10, 0, 10].map(x => `<circle cx="${x}" cy="6" r="3.4" fill="#2a2f45" stroke="#9aa3bd" stroke-width=".8"/>`).join('') + `<path d="M-16 9.5h32" stroke="#c9582d" stroke-width="1.4" opacity=".6"/>`
  const ICONOS = {
    sputnik: () => `<path d="M2 2L18 16M-2 2L-16 18M2 -1L20 4M-2 -1L-19 6" stroke="${GRI}" stroke-width="1"/><circle r="8" fill="#dfe4ee"/><circle r="8" fill="none" stroke="#9aa3bd" stroke-width=".8"/><path d="M-6 -3a7 7 0 0 1 10-3" stroke="#fff" stroke-width="1.4" fill="none" opacity=".8"/>`,
    gagarin: () => casco('#c94b4b', '#c94b4b'),
    tereshkova: () => casco('#e07ab0', '#c94b4b'),
    leonov: () => `<path d="M-18 -14c8 2 10 8 8 14" stroke="${GRI}" stroke-width="1" fill="none" stroke-dasharray="2 1.5"/>` + `<g transform="translate(4 2) scale(.78)">${casco('#9aa3bd', '#9aa3bd')}<rect x="-14" y="16" width="6" height="10" rx="2" fill="#e8ecf6"/><rect x="8" y="16" width="6" height="10" rx="2" fill="#e8ecf6"/></g>`,
    apolo: () => `<path d="M-10 6L-15 15M10 6L15 15M-6 6L-8 15M6 6L8 15" stroke="${GRI}" stroke-width="1.2"/><path d="M-11 -2h22l-3 9h-16z" fill="${ORO}"/><path d="M-7 -12h14l3 10h-20z" fill="#d5dbe8"/><rect x="-2.5" y="-9" width="5" height="3.4" rx=".6" fill="#1b2346"/><path d="M-18 16h36" stroke="#9a978f" stroke-width="2"/>`,
    voyager: () => `<path d="M0 0L18 -14M0 0L-16 10" stroke="${GRI}" stroke-width=".9"/><ellipse cx="0" cy="-4" rx="12" ry="5" fill="#eef1f8" stroke="#aab3c7" stroke-width=".6"/><circle cx="0" cy="-4" r="1.4" fill="#aab3c7"/><rect x="-4" y="1" width="8" height="5" rx=".8" fill="${ORO}"/>`,
    transbordador: () => `<path d="M0 -17c4 4 5 12 5 18l9 9v4H-14v-4l9-9c0-6 1-14 5-18z" fill="#f1f3f8"/><path d="M-5 10h10v4H-5z" fill="#2a2f45"/><path d="M-3 -8c1-2 5-2 6 0" stroke="#1b2346" stroke-width="2" fill="none"/><path d="M-14 12h7M7 12h7" stroke="#2a2f45" stroke-width="1.4"/>`,
    pathfinder: () => rover(false),
    curiosity: () => rover(true),
    perseverance: () => rover(true) + `<g transform="translate(-14 -16)"><path d="M-6 -2h12M-5 0h10" stroke="#9aa3bd" stroke-width=".8"/><rect x="-1.6" y="0" width="3.2" height="3" rx=".8" fill="#d8dde8"/></g>`,
    duque: () => casco('#f8d874', '#c94b4b'),
    turistas: () => `<path d="M-9 10L-5 -10h10l4 20z" fill="#eef1f8"/><path d="M-5 -10c2-6 8-6 10 0" fill="#2a2f45"/><rect x="-7" y="-2" width="14" height="4" fill="#2a2f45"/><circle cx="-2" cy="3" r="1.4" fill="#8ab4ff"/><circle cx="3" cy="3" r="1.4" fill="#8ab4ff"/>`,
    hubble: () => SAT['Hubble'](), eei: () => SAT['EEI (ISS)'](), webb: () => SAT['James Webb']()
  }
  const icono = (k, tam) => ICONOS[k] ? `<svg viewBox="-24 -24 48 48" aria-hidden="true"${tam ? ` width="${tam}" height="${tam}"` : ''}>${ICONOS[k]()}</svg>` : ''

  window.VJD = { planeta, luna, lunaG, oscuro, icono, SAT, PANEL }
})()
