/* Página del eclipse total de Sol del 2 de agosto de 2027 (eclipse-2027.html). Todo se calcula aquí, sin pedir nada a otros sitios.
   El núcleo de cálculo también se puede probar desde Node: await import('./eclipse-2027.js'); VCEclipse.circunstancias(lat, lon) */
;(function () {
  'use strict'
  /* ===== 1. CÁLCULO: circunstancias locales con los elementos besselianos oficiales =====
     Fuente: «Besselian Elements for the Total Solar Eclipse of 2027 Aug 02», Fred Espenak, NASA/GSFC
     https://eclipse.gsfc.nasa.gov/SEbeselm/SEbeselm2001/SE2027Aug02Tbeselm.html
     Método estándar (Explanatory Supplement; Meeus, «Elements of Solar Eclipses»). Tiempos en TT (horas desde t0). */
  const B = {
    x: [-0.019645, 0.5447105, -0.0000444, -0.0000091], y: [0.160063, -0.2111569, -0.0001217, 0.0000037],
    d: [17.76247, -0.010181, -0.000004], l1: [0.530596, 0.0000138, -0.0000128], l2: [-0.015464, 0.0000137, -0.0000128],
    mu: [328.42249, 15.002093], f1: 0.0046064, f2: 0.0045834
  }
  /* ΔT = TT − UT. La página de la NASA (hecha hace años) suponía 71,7 s; la Tierra ha girado algo más deprisa de lo previsto
     y hoy es de unos 69,2 s, casi igual que TT − UTC (69,184 s, sin segundos intercalares nuevos). Se usa ese valor en las dos cosas. */
  /* Radio de la umbra: se usa un Sol de 959,95″ (medidas modernas) en vez de 959,63″; la sombra queda 0,00009 radios terrestres
     más estrecha (unos 0,6 km). Así las duraciones y el borde de la franja coinciden con las tablas del IGN. */
  const AJ = 0.00009
  let DT = 69.2
  const T0 = Date.UTC(2027, 7, 2, 10, 0, 0), RAD = Math.PI / 180
  const pol = (c, t) => { let s = 0; for (let i = c.length - 1; i >= 0; i--) s = s * t + c[i]; return s }
  const aFecha = t => T0 + t * 3600000 - DT * 1000            /* horas TT desde t0 → milisegundos UTC */
  const aTiempo = ms => (ms - T0 + DT * 1000) / 3600000

  /* posición de la persona respecto al eje de la sombra en el instante t */
  function estado(lat, lon, t, alt) {
    const f = lat * RAD, u = Math.atan(0.99664719 * Math.tan(f)), h = (alt || 0) / 6378137
    const rs = 0.99664719 * Math.sin(u) + h * Math.sin(f), rc = Math.cos(u) + h * Math.cos(f)
    const d = pol(B.d, t) * RAD, H = (pol(B.mu, t) + lon - 0.00417807 * DT) * RAD
    const xi = rc * Math.sin(H), eta = rs * Math.cos(d) - rc * Math.cos(H) * Math.sin(d), ze = rs * Math.sin(d) + rc * Math.cos(H) * Math.cos(d)
    const U = pol(B.x, t) - xi, V = pol(B.y, t) - eta, m = Math.hypot(U, V)
    const L1 = pol(B.l1, t) - ze * B.f1, L2 = pol(B.l2, t) + AJ - ze * B.f2
    const sa = Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(H)
    const az = Math.atan2(-Math.cos(d) * Math.sin(H), Math.sin(d) * Math.cos(f) - Math.cos(d) * Math.cos(H) * Math.sin(f))
    const q = Math.atan2(Math.sin(H), Math.tan(f) * Math.cos(d) - Math.sin(d) * Math.cos(H))
    return { m, L1, L2, alt: Math.asin(sa) / RAD, az: (az / RAD + 360) % 360, pa: Math.atan2(U, V), q }
  }
  /* parte del disco solar tapada (área) con el Sol de radio 1, la Luna de radio k y los centros a distancia s */
  function area(k, s) {
    if (s >= 1 + k) return 0
    if (s <= Math.abs(k - 1)) return k >= 1 ? 1 : k * k
    const a = Math.acos((s * s + 1 - k * k) / (2 * s)), b = Math.acos((s * s + k * k - 1) / (2 * s * k))
    return (a - Math.sin(a) * Math.cos(a) + k * k * (b - Math.sin(b) * Math.cos(b))) / Math.PI
  }
  /* aspecto en el instante t: radio y posición de la Luna (radio del Sol = 1), con el cenit arriba */
  function aspecto(lat, lon, t) {
    const e = estado(lat, lon, t), rs = (e.L1 + e.L2) / 2, k = (e.L1 - e.L2) / (e.L1 + e.L2), s = e.m / rs, v = e.pa - e.q
    return { k, s, x: -Math.sin(v) * s, y: -Math.cos(v) * s, osc: area(k, s), alt: e.alt, az: e.az }
  }
  function cero(f, a, b) {                                     /* bisección: f(a) y f(b) con distinto signo */
    let fa = f(a); for (let i = 0; i < 48; i++) { const c = (a + b) / 2, fc = f(c); if ((fa < 0) === (fc < 0)) { a = c; fa = fc } else b = c } return (a + b) / 2
  }
  /* todo lo que pasa en un lugar: contactos (ms UTC), tipo, magnitud, área tapada, altura y dirección del Sol */
  function circunstancias(lat, lon) {
    const m = t => estado(lat, lon, t).m
    let a = -3, b = 3, best = 1e9, tm = 0
    for (let t = a; t <= b; t += 0.05) { const v = m(t); if (v < best) { best = v; tm = t } }
    a = tm - 0.06; b = tm + 0.06
    for (let i = 0; i < 60; i++) { const c = a + (b - a) / 3, d = b - (b - a) / 3; if (m(c) < m(d)) b = d; else a = c }
    tm = (a + b) / 2
    const e = estado(lat, lon, tm), pen = t => { const s = estado(lat, lon, t); return s.m - s.L1 }, umb = t => { const s = estado(lat, lon, t); return s.m + s.L2 }
    if (e.m >= e.L1) return { tipo: 'no', tm }
    const r = { tm, max: aFecha(tm), t1: cero(pen, tm - 2.2, tm), t4: cero(pen, tm, tm + 2.2), mag: (e.L1 - e.m) / (e.L1 + e.L2) }
    const as = aspecto(lat, lon, tm); r.osc = as.osc; r.alt = as.alt; r.az = as.az; r.as = as
    r.c1 = aFecha(r.t1); r.c4 = aFecha(r.t4)
    r.margen = -e.L2 - e.m                                     /* >0: dentro de la franja; en radios de la Tierra */
    r.total = r.margen > 0
    if (r.total) { r.c2 = aFecha(cero(umb, tm - 0.1, tm)); r.c3 = aFecha(cero(umb, tm, tm + 0.1)); r.dur = (r.c3 - r.c2) / 1000 }
    r.alt1 = estado(lat, lon, r.t1).alt; r.alt4 = estado(lat, lon, r.t4).alt
    r.tipo = r.total ? 'total' : 'parcial'
    if (r.alt1 < -0.3 && r.alt < -0.3 && r.alt4 < -0.3) r.tipo = 'noche'
    return r
  }

  const nucleo = { circunstancias, estado, aspecto, aTiempo }
  if (typeof document === 'undefined') { globalThis.VCEclipse = nucleo; return }

  /* ===== 2. TEXTOS (los fijos en español están en el HTML) ===== */
  const LANG = VJ.LANG, $ = VJ.$, $$ = VJ.$$, esc = VJ.esc
  const TX = {
    es: {
      titulo: 'Eclipse total del 2 de agosto de 2027: a qué hora se verá en tu municipio · Vero Cosmos', cab: 'Eclipse de 2027', sub: 'Total en el sur de España, el 2 de agosto',
      d: ['día', 'días'], h: ['hora', 'horas'], m: 'min', s: 's', ph: 'Escribe tu municipio', nada: 'No hay coincidencias. Prueba con el municipio más cercano.', cargando: 'Cargando la lista de municipios…', falloLista: 'No se ha podido cargar la lista de municipios. Prueba con los botones de abajo.', hay: '{0} resultados',
      falta: 'Faltan', ahora: 'Está pasando ahora', fin: 'El eclipse ya ha pasado', totAhora: '¡Totalidad!',
      para1: 'para que empiece en <strong>{0}</strong>: el 2 de agosto de 2027 a las <strong>{1}</strong> ({2}).',
      paraMax: 'para el máximo del eclipse, en Egipto: el 2 de agosto de 2027 a las <strong>{0}</strong> (hora peninsular). Desde <strong>{1}</strong> no se verá.',
      para2: 'para la totalidad en <strong>{0}</strong>. Gafas de eclipse puestas.', para3: 'para que reaparezca el Sol en <strong>{0}</strong>, según el cálculo. Fíate de lo que ves: si asoma un punto de luz, filtro puesto.',
      para4: 'para el máximo en <strong>{0}</strong>. Gafas de eclipse puestas.', para5: 'para que termine en <strong>{0}</strong>. Gafas de eclipse puestas.',
      finTxt: 'Fue el 2 de agosto de 2027. Después vienen un eclipse anular, el 26 de enero de 2028, y el siguiente total en España, el 12 de septiembre de 2053.',
      nota: 'Hemos elegido Ceuta porque es la ciudad española donde más durará la totalidad. Busca tu municipio y contaremos para él.',
      pen: 'hora peninsular', can: 'hora canaria', loc: 'hora local', utc: 'hora universal',
      total: 'Eclipse total', parcial: 'Eclipse parcial', nove: 'No se verá',
      gT: 'En {0}, la Luna tapará el Sol entero durante <b>{1}</b>.', gP: 'En {0}, la Luna tapará como máximo el <b>{1}</b> del Sol.', gC: 'En {0}, la Luna tapará casi todo el Sol: más del <b>{1}</b>.', gN: 'Desde {0} no se verá este eclipse: la sombra de la Luna no pasa por allí.', gO: 'Desde {0} no se verá este eclipse: será de noche.',
      introF: 'La mañana del 2 de agosto de 2027, la Luna tapó el Sol por completo en el extremo sur de España, en Ceuta y en Melilla. En el resto del país tapó más del 70 %.', bhF: '¿Cómo fue desde tu municipio?', gTF: 'En {0}, la Luna tapó el Sol entero durante <b>{1}</b>.', gPF: 'En {0}, la Luna tapó como máximo el <b>{1}</b> del Sol.', gCF: 'En {0}, la Luna tapó casi todo el Sol: más del <b>{1}</b>.',
      oscP: 'Es la parte del disco del Sol que queda tapada, medida por superficie.', c1: 'Empieza el eclipse', c2: 'Empieza la totalidad', mx: 'Máximo', c3: 'Acaba la totalidad', c4: 'Termina el eclipse', horas: 'Horas del 2 de agosto de 2027 en {0} ({1})',
      mira: 'En el máximo, mira <b>hacia {0}</b>: el Sol estará a {1}° de altura{2}. Elige un sitio sin edificios ni montañas en esa dirección.', punos: ' (unos {0} puños apilados sobre el horizonte, con el brazo estirado)', cenit: ', casi encima de ti', soloAlt: 'En el máximo, el Sol estará a {0}° de altura{1}.',
      bajo1: 'Cuando empiece, el Sol todavía no habrá salido.', bajoM: 'En el máximo, el Sol estará por debajo del horizonte: solo verás una parte del eclipse.', bajo4: 'El Sol se pondrá antes de que termine.',
      segT: '<b>Mira sin filtro solo mientras el Sol esté tapado del todo.</b> Antes y después, gafas de eclipse siempre.', segP: '<b>Aquí no habrá totalidad: no te quites las gafas de eclipse en ningún momento.</b>',
      segB: '<b>Aquí no esperamos totalidad: no te quites las gafas de eclipse en ningún momento.</b>',
      borT: '<b>Está muy cerca del borde de la franja ({0}).</b> La duración puede cambiar varios segundos de un barrio a otro, y en algún punto del municipio puede quedarse en casi total. Influyen el sitio exacto y las montañas del borde de la Luna. Si quieres asegurarte, muévete unos kilómetros {1}.',
      borP: '<b>Está muy cerca del borde de la franja ({0}).</b> Será casi total: en alguna parte del municipio podría llegar a ser total unos segundos. Si quieres asegurarte, muévete unos kilómetros {1}.',
      cerca: 'La franja de totalidad queda a unos <b>{0} km</b>, {1}. Si puedes acercarte, verás el eclipse total.', kms: ['a menos de 2 km', 'a unos {0} km'], dirs: ['hacia el norte', 'hacia el nordeste', 'hacia el este', 'hacia el sudeste', 'hacia el sur', 'hacia el sudoeste', 'hacia el oeste', 'hacia el noroeste'], rumbo: ['el norte', 'el nordeste', 'el este', 'el sudeste', 'el sur', 'el sudoeste', 'el oeste', 'el noroeste'],
      figT: 'El máximo: la Luna tapa el Sol y se ve la corona.', figP: 'El máximo, visto con gafas de eclipse. Arriba en el dibujo es arriba en el cielo.', altS: 'Dibujo del Sol y la Luna en el máximo del eclipse: {0}',
      copiar: 'Copiar el enlace a este lugar', copiado: 'Enlace copiado', noCopia: 'Copia este enlace: ', cercaT: 'Cerca de ti', tuUbiT: 'Tu ubicación', tuUbi: 'tu ubicación', cercaDe: 'Calculado para tu ubicación, cerca de {0}.', buscando: 'Buscando tu ubicación…', noUbi: 'No se ha podido obtener tu ubicación. Busca tu municipio.', noGeo: 'Tu navegador no permite obtener la ubicación. Busca tu municipio.', noLugar: 'No hemos encontrado el lugar del enlace. Busca tu municipio.',
      altM: 'Mapa del estrecho de Gibraltar y el mar de Alborán. La franja de totalidad cubre casi toda la provincia de Cádiz, buena parte de la de Málaga, la costa de Granada y el sudoeste de Almería, Ceuta, Melilla y el norte de Marruecos y Argelia. Sevilla, Granada, Almería y Huelva quedan fuera.', mar: ['ESPAÑA', 'PORTUGAL', 'MARRUECOS', 'ARGELIA', 'Mar Mediterráneo', 'Océano Atlántico'], min: 'min', y: ' y '
    },
    en: {
      titulo: 'Total solar eclipse of 2 August 2027: times for every town in Spain · Vero Cosmos', desc: 'Total solar eclipse of 2 August 2027: countdown, start time and how much of the Sun is covered from every town in Spain, map of the path of totality and how to watch it safely.', cab: '2027 eclipse', sub: 'Total in southern Spain on 2 August',
      d: ['day', 'days'], h: ['hour', 'hours'], m: 'min', s: 's', ph: 'Type your town', nada: 'No matches. Try the nearest town.', cargando: 'Loading the list of towns…', falloLista: 'The list of towns could not be loaded. Try the buttons below.', hay: '{0} results',
      falta: 'Time left', ahora: 'Happening now', fin: 'The eclipse is over', totAhora: 'Totality!',
      para1: 'until it starts in <strong>{0}</strong>: 2 August 2027 at <strong>{1}</strong> ({2}).',
      paraMax: 'until the maximum of the eclipse, in Egypt: 2 August 2027 at <strong>{0}</strong> (mainland Spain time). It will not be visible from <strong>{1}</strong>.',
      para2: 'until totality in <strong>{0}</strong>. Keep your eclipse glasses on.', para3: 'until the Sun comes back in <strong>{0}</strong>, according to our calculation. Trust your eyes: if a point of light appears, filter back on.',
      para4: 'until the maximum in <strong>{0}</strong>. Keep your eclipse glasses on.', para5: 'until it ends in <strong>{0}</strong>. Keep your eclipse glasses on.',
      finTxt: 'It took place on 2 August 2027. Next come an annular eclipse on 26 January 2028 and the following total one in Spain, on 12 September 2053.',
      nota: 'We picked Ceuta because it is the Spanish city where totality will last longest. Search for your town and the countdown will switch to it.',
      pen: 'mainland Spain time', can: 'Canary Islands time', loc: 'local time', utc: 'universal time',
      total: 'Total eclipse', parcial: 'Partial eclipse', nove: 'Not visible',
      gT: 'In {0}, the Moon will cover the whole Sun for <b>{1}</b>.', gP: 'In {0}, the Moon will cover at most <b>{1}</b> of the Sun.', gC: 'In {0}, the Moon will cover almost the whole Sun: more than <b>{1}</b>.', gN: 'This eclipse will not be visible from {0}: the Moon’s shadow does not pass over it.', gO: 'This eclipse will not be visible from {0}: it will be night-time.',
      introF: 'On the morning of 2 August 2027, the Moon completely covered the Sun in the far south of Spain, in Ceuta and in Melilla. In the rest of the country it covered more than 70%.', bhF: 'What was it like from your town?', gTF: 'In {0}, the Moon covered the whole Sun for <b>{1}</b>.', gPF: 'In {0}, the Moon covered at most <b>{1}</b> of the Sun.', gCF: 'In {0}, the Moon covered almost the whole Sun: more than <b>{1}</b>.',
      oscP: 'This is the share of the Sun’s disc that is hidden, measured by area.', c1: 'Eclipse begins', c2: 'Totality begins', mx: 'Maximum', c3: 'Totality ends', c4: 'Eclipse ends', horas: 'Times on 2 August 2027 in {0} ({1})',
      mira: 'At maximum, look <b>towards {0}</b>: the Sun will be {1}° high{2}. Choose a spot with no buildings or mountains in that direction.', punos: ' (about {0} stacked fists above the horizon, with your arm outstretched)', cenit: ', almost overhead', soloAlt: 'At maximum, the Sun will be {0}° high{1}.',
      bajo1: 'When it begins, the Sun will not have risen yet.', bajoM: 'At maximum the Sun will be below the horizon: you will only see part of the eclipse.', bajo4: 'The Sun will set before it ends.',
      segT: '<b>Look without a filter only while the Sun is completely covered.</b> Before and after that, always wear eclipse glasses.', segP: '<b>There will be no totality here: never take off your eclipse glasses.</b>',
      segB: '<b>We do not expect totality here: never take off your eclipse glasses.</b>',
      borT: '<b>It is very close to the edge of the path ({0}).</b> The duration can change by several seconds from one neighbourhood to the next, and some parts of the municipality may see an almost total eclipse. The exact spot and the mountains on the Moon’s edge both matter. To be sure, move a few kilometres {1}.',
      borP: '<b>It is very close to the edge of the path ({0}).</b> It will be almost total: some parts of the municipality might get a few seconds of totality. To be sure, move a few kilometres {1}.',
      cerca: 'The path of totality is about <b>{0} km</b> away, {1}. If you can get there, you will see the total eclipse.', kms: ['less than 2 km away', 'about {0} km away'], dirs: ['to the north', 'to the north-east', 'to the east', 'to the south-east', 'to the south', 'to the south-west', 'to the west', 'to the north-west'], rumbo: ['the north', 'the north-east', 'the east', 'the south-east', 'the south', 'the south-west', 'the west', 'the north-west'],
      figT: 'The maximum: the Moon covers the Sun and the corona appears.', figP: 'The maximum, seen through eclipse glasses. Up in the drawing is up in the sky.', altS: 'Drawing of the Sun and the Moon at the maximum of the eclipse: {0}',
      copiar: 'Copy the link to this place', copiado: 'Link copied', noCopia: 'Copy this link: ', cercaT: 'Near you', tuUbiT: 'Your location', tuUbi: 'your location', cercaDe: 'Calculated for your location, near {0}.', buscando: 'Finding your location…', noUbi: 'Your location could not be obtained. Search for your town.', noGeo: 'Your browser does not allow location access. Search for your town.', noLugar: 'We could not find the place in the link. Search for your town.',
      altM: 'Map of the Strait of Gibraltar and the Alboran Sea. The path of totality covers almost all of the province of Cádiz, much of Málaga, the coast of Granada and south-western Almería, Ceuta, Melilla and the north of Morocco and Algeria. Seville, Granada, Almería and Huelva are outside it.', mar: ['SPAIN', 'PORTUGAL', 'MOROCCO', 'ALGERIA', 'Mediterranean Sea', 'Atlantic Ocean'], min: 'min', y: ' and '
    },
    fr: {
      titulo: 'Éclipse totale du 2 août 2027 : l’heure dans chaque commune d’Espagne · Vero Cosmos', desc: 'Éclipse totale de Soleil du 2 août 2027 : compte à rebours, heure de début et part du Soleil cachée depuis chaque commune d’Espagne, carte de la bande de totalité et conseils pour l’observer sans danger.', cab: 'Éclipse de 2027', sub: 'Totale dans le sud de l’Espagne, le 2 août',
      d: ['jour', 'jours'], h: ['heure', 'heures'], m: 'min', s: 's', ph: 'Tapez votre commune', nada: 'Aucun résultat. Essayez la commune la plus proche.', cargando: 'Chargement de la liste des communes…', falloLista: 'La liste des communes n’a pas pu être chargée. Essayez les boutons ci-dessous.', hay: '{0} résultats',
      falta: 'Il reste', ahora: 'En ce moment', fin: 'L’éclipse est terminée', totAhora: 'Totalité !',
      para1: 'avant le début, vu depuis <strong>{0}</strong> : le 2 août 2027 à <strong>{1}</strong> ({2}).',
      paraMax: 'avant le maximum de l’éclipse, en Égypte : le 2 août 2027 à <strong>{0}</strong> (heure de l’Espagne péninsulaire). Elle ne sera pas visible depuis <strong>{1}</strong>.',
      para2: 'avant la totalité, vue depuis <strong>{0}</strong>. Gardez vos lunettes d’éclipse.', para3: 'avant le retour du Soleil, vu depuis <strong>{0}</strong>, d’après le calcul. Fiez-vous à ce que vous voyez : si un point de lumière apparaît, remettez le filtre.',
      para4: 'avant le maximum, vu depuis <strong>{0}</strong>. Gardez vos lunettes d’éclipse.', para5: 'avant la fin, vue depuis <strong>{0}</strong>. Gardez vos lunettes d’éclipse.',
      finTxt: 'Elle a eu lieu le 2 août 2027. Viennent ensuite une éclipse annulaire, le 26 janvier 2028, puis la prochaine totale en Espagne, le 12 septembre 2053.',
      nota: 'Nous avons choisi Ceuta, car c’est la ville espagnole où la totalité durera le plus longtemps. Cherchez votre commune et le compte à rebours s’adaptera.',
      pen: 'heure de l’Espagne péninsulaire', can: 'heure des Canaries', loc: 'heure locale', utc: 'temps universel',
      total: 'Éclipse totale', parcial: 'Éclipse partielle', nove: 'Non visible',
      gT: 'Depuis {0}, vous verrez la Lune cacher entièrement le Soleil pendant <b>{1}</b>.', gP: 'Depuis {0}, vous verrez la Lune cacher au maximum <b>{1}</b> du Soleil.', gC: 'Depuis {0}, vous verrez la Lune cacher presque tout le Soleil : plus de <b>{1}</b>.', gN: 'Cette éclipse ne sera pas visible depuis {0} : l’ombre de la Lune n’y passe pas.', gO: 'Cette éclipse ne sera pas visible depuis {0} : il fera nuit.',
      introF: 'Le matin du 2 août 2027, la Lune a entièrement caché le Soleil dans l’extrême sud de l’Espagne, à Ceuta et à Melilla. Dans le reste du pays, elle en a caché plus de 70 %.', bhF: 'Qu’a-t-on vu depuis votre commune ?', gTF: 'Depuis {0}, on a vu la Lune cacher entièrement le Soleil pendant <b>{1}</b>.', gPF: 'Depuis {0}, on a vu la Lune cacher au maximum <b>{1}</b> du Soleil.', gCF: 'Depuis {0}, on a vu la Lune cacher presque tout le Soleil : plus de <b>{1}</b>.',
      oscP: 'C’est la part du disque du Soleil qui est cachée, mesurée en surface.', c1: 'Début de l’éclipse', c2: 'Début de la totalité', mx: 'Maximum', c3: 'Fin de la totalité', c4: 'Fin de l’éclipse', horas: 'Horaires du 2 août 2027 pour {0} ({1})',
      mira: 'Au maximum, regardez <b>vers {0}</b> : le Soleil sera à {1}° de hauteur{2}. Choisissez un endroit sans immeubles ni montagnes dans cette direction.', punos: ' (environ {0} poings empilés au-dessus de l’horizon, bras tendu)', cenit: ', presque au-dessus de vous', soloAlt: 'Au maximum, le Soleil sera à {0}° de hauteur{1}.',
      bajo1: 'Au début, le Soleil ne sera pas encore levé.', bajoM: 'Au maximum, le Soleil sera sous l’horizon : vous ne verrez qu’une partie de l’éclipse.', bajo4: 'Le Soleil se couchera avant la fin.',
      segT: '<b>Regardez sans filtre uniquement quand le Soleil est entièrement caché.</b> Avant et après, gardez toujours vos lunettes d’éclipse.', segP: '<b>Il n’y aura pas de totalité ici : n’enlevez jamais vos lunettes d’éclipse.</b>',
      segB: '<b>La totalité n’est pas prévue ici : n’enlevez jamais vos lunettes d’éclipse.</b>',
      borT: '<b>C’est tout près du bord de la bande ({0}).</b> La durée peut varier de plusieurs secondes d’un quartier à l’autre, et l’éclipse peut rester presque totale dans une partie de la commune. L’endroit exact et les montagnes au bord de la Lune comptent. Pour en être sûr, déplacez-vous de quelques kilomètres {1}.',
      borP: '<b>C’est tout près du bord de la bande ({0}).</b> L’éclipse sera presque totale : elle pourrait être totale quelques secondes dans une partie de la commune. Pour en être sûr, déplacez-vous de quelques kilomètres {1}.',
      cerca: 'La bande de totalité passe à environ <b>{0} km</b>, {1}. Si vous pouvez vous en approcher, vous verrez l’éclipse totale.', kms: ['à moins de 2 km', 'à environ {0} km'], dirs: ['vers le nord', 'vers le nord-est', 'vers l’est', 'vers le sud-est', 'vers le sud', 'vers le sud-ouest', 'vers l’ouest', 'vers le nord-ouest'], rumbo: ['le nord', 'le nord-est', 'l’est', 'le sud-est', 'le sud', 'le sud-ouest', 'l’ouest', 'le nord-ouest'],
      figT: 'Le maximum : la Lune cache le Soleil et la couronne apparaît.', figP: 'Le maximum, vu avec des lunettes d’éclipse. Le haut du dessin correspond au haut du ciel.', altS: 'Dessin du Soleil et de la Lune au maximum de l’éclipse : {0}',
      copiar: 'Copier le lien vers ce lieu', copiado: 'Lien copié', noCopia: 'Copiez ce lien : ', cercaT: 'Près de chez vous', tuUbiT: 'Votre position', tuUbi: 'votre position', cercaDe: 'Calculé pour votre position, près de {0}.', buscando: 'Recherche de votre position…', noUbi: 'Impossible d’obtenir votre position. Cherchez votre commune.', noGeo: 'Votre navigateur ne permet pas d’obtenir la position. Cherchez votre commune.', noLugar: 'Le lieu du lien est introuvable. Cherchez votre commune.',
      altM: 'Carte du détroit de Gibraltar et de la mer d’Alboran. La bande de totalité couvre presque toute la province de Cadix, une bonne partie de celle de Malaga, la côte de Grenade et le sud-ouest d’Almería, Ceuta, Melilla et le nord du Maroc et de l’Algérie. Séville, Grenade, Almería et Huelva sont en dehors.', mar: ['ESPAGNE', 'PORTUGAL', 'MAROC', 'ALGÉRIE', 'Mer Méditerranée', 'Océan Atlantique'], min: 'min', y: ' et '
    }
  }
  const FIJOS = {
    en: {
      h: 'The total solar eclipse of 2 August 2027', intro: 'In the morning, the Moon will completely cover the Sun in the far south of Spain, in Ceuta and in Melilla. In the rest of the country it will cover more than 70%.',
      bj: 'Find your town', bs: 'How to watch it safely', bh: 'What will it look like from your town?', ubi: 'Use my location', priv: 'Your location is only used in your browser: it is never sent or stored.',
      sh: 'How to watch it safely', sr: '<b>Never look at the Sun without a certified solar filter, not even for a second.</b> It can damage your sight for good and you will feel no pain. Even when only a sliver of the Sun is left, it is still dangerous.',
      s1: 'Yes', s1a: 'Eclipse glasses that meet the <b>ISO 12312-2</b> standard, bought from a trusted seller.', s1b: 'Check them first: if they are scratched, pierced or creased, throw them away.', s1c: 'Put them on before you look up, and look for only a few seconds at a time.', s1d: 'Children should always have an adult beside them.',
      s2: 'No', s2a: 'Sunglasses, X-ray films, smoked glass, CDs or anything home-made.', s2b: 'A camera, phone zoom, binoculars or telescope without a solar filter firmly fixed <b>over the front lens</b>.', s2c: 'Eclipse glasses to look through binoculars or a telescope: the concentrated light goes through them.',
      s3: 'When can you take the filter off?', s3a: '<b>Only inside the path and only during totality</b>, when the Sun is completely covered and not a single bright point is left.', s3b: 'Put it back on <b>before the Sun reappears</b>.', s3c: '<b>Outside the path, never:</b> not even with 99% covered.',
      ph: 'No glasses: project it through a pinhole', pp: 'Make a small hole in a piece of card. Stand <b>with your back to the Sun</b> and let the light pass through it onto another, white card: you will see a tiny Sun with a bite taken out of it. Always look at the card, never at the Sun through the hole.', sf: 'More information from trusted sources:',
      mh: 'Where it will be total', mp: 'It will only be total inside the yellow path. The closer you are to the central line, the longer totality lasts.', l1: 'Path of totality', l2: 'Central line, with the time the shadow passes (mainland Spain time)', l3: 'The place you have chosen',
      qh: 'What you will see, step by step', qp: 'This is what happens where the eclipse is total. Everywhere else you will only see the first step: the Sun with a bite that grows and then shrinks.',
      q1: 'The first bite', q1p: 'The Moon starts to cover the Sun from one side. For a little over an hour, the bite slowly grows. Look at the shade under the trees: it fills with little crescents.', q2: 'Baily’s beads', q2p: 'Just before the Sun is fully covered, the last rays slip between the Moon’s mountains and look like a necklace of lights.', q3: 'The diamond ring', q3p: 'A single flash is left next to a ring of soft light. It lasts an instant. As soon as it goes out, totality begins.', q4: 'Totality', q4p: 'It suddenly gets dark, like late dusk, and cooler. Around the black Moon you can see the corona, the Sun’s atmosphere. The brightest stars come out.', q5: 'And all in reverse', q5p: 'A flash shines again on the other side: the sign that totality is over. Then the Moon uncovers the Sun for more than an hour.',
      con: 'With eclipse glasses', sin: 'The only moment without a filter', con2: 'Glasses on before the flash',
      eh: 'Why it is special', e1: '<b>It is very long.</b> In Egypt, totality will last up to 6 minutes and 23 seconds. This century, only the eclipse of July 2009 beats it.', e2: '<b>It is close to Europe.</b> In Europe, the path only touches southern Spain and Gibraltar. The Spanish city with the longest totality will be Ceuta: almost 5 minutes.', e3: '<b>It will be a while until the next one.</b> There will be an annular eclipse on 26 January 2028, but the next total one in Spain will not come until 12 September 2053.',
      jh: 'Make your own eclipse', jp: 'In the game “Eclipses and tides” you move the Moon with your finger and see why there is not an eclipse every month.', jb: 'Play “Eclipses and tides”',
      fh: 'How it is calculated, and sources', f5: 'Images: the texture of the Moon is one of Vero Cosmos’s own photos; the Sun, the corona and the horizon are drawings, not photos.', f1: 'The times are calculated in your browser from the Besselian elements of the eclipse published by NASA: <a href="https://eclipse.gsfc.nasa.gov/SEbeselm/SEbeselm2001/SE2027Aug02Tbeselm.html" target="_blank" rel="noopener">Eclipse Predictions by Fred Espenak, NASA’s GSFC</a>. We use ΔT = 69.2 s and a solar radius of 959.95″.', f2: 'We have compared them with the <a href="https://eclipses.ign.es/eclipse-total-sol-de-2-de-agosto-2027.html" target="_blank" rel="noopener">tables of Spain’s National Geographic Institute (IGN)</a> for more than 8,000 municipalities: the times usually agree to within 2 seconds, and the municipalities with totality are the same.', f3: 'Each municipality is calculated for a single point, at sea level, ignoring any mountains around it and the relief of the Moon’s edge.', f4: 'Coastlines and borders on the map: <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a> (public domain). Maximum duration and comparison with other eclipses: <a href="https://eclipse.gsfc.nasa.gov/SEcat5/SE2001-2100.html" target="_blank" rel="noopener">NASA catalogue</a>. Next eclipses in Spain: <a href="https://eclipses.ign.es/curiosidades-y-eclipses-futuros.html" target="_blank" rel="noopener">IGN</a>.',
      pa: 'pinhole', pb: 'image'
    },
    fr: {
      h: 'L’éclipse totale de Soleil du 2 août 2027', intro: 'Le matin, la Lune cachera entièrement le Soleil dans l’extrême sud de l’Espagne, à Ceuta et à Melilla. Dans le reste du pays, elle en cachera plus de 70 %.',
      bj: 'Cherchez votre commune', bs: 'Comment l’observer sans danger', bh: 'Que verrez-vous depuis votre commune ?', ubi: 'Utiliser ma position', priv: 'Votre position est utilisée uniquement dans votre navigateur : elle n’est ni envoyée ni enregistrée.',
      sh: 'Comment l’observer sans danger', sr: '<b>Ne regardez jamais le Soleil sans filtre solaire certifié, pas même une seconde.</b> Il peut abîmer votre vue pour toujours, sans aucune douleur. Même s’il ne reste qu’un petit morceau de Soleil, c’est toujours dangereux.',
      s1: 'Oui', s1a: 'Des lunettes d’éclipse conformes à la norme <b>ISO 12312-2</b>, achetées chez un vendeur de confiance.', s1b: 'Vérifiez-les avant : si elles sont rayées, percées ou pliées, jetez-les.', s1c: 'Mettez-les avant de lever les yeux et regardez quelques secondes à la fois.', s1d: 'Les enfants, toujours avec un adulte à côté d’eux.',
      s2: 'Non', s2a: 'Lunettes de soleil, radiographies, verres fumés, CD et autres bricolages.', s2b: 'Appareil photo, zoom du téléphone, jumelles ou télescope sans filtre solaire bien fixé <b>devant l’objectif</b>.', s2c: 'Des lunettes d’éclipse pour regarder dans des jumelles ou un télescope : la lumière concentrée les traverse.',
      s3: 'Quand peut-on enlever le filtre ?', s3a: '<b>Seulement dans la bande et seulement pendant la totalité</b>, quand le Soleil est entièrement caché et qu’il ne reste aucun point de lumière vive.', s3b: 'Remettez-le <b>avant que le Soleil réapparaisse</b>.', s3c: '<b>En dehors de la bande, jamais :</b> même avec 99 % de Soleil caché.',
      ph: 'Sans lunettes : projetez-la par un petit trou', pp: 'Percez un petit trou dans un carton. Placez-vous <b>dos au Soleil</b> et laissez passer la lumière jusqu’à un autre carton, blanc : vous verrez un tout petit Soleil entamé. Regardez toujours le carton, jamais le Soleil à travers le trou.', sf: 'Plus d’informations auprès de sources fiables :',
      mh: 'Où elle sera totale', mp: 'Elle ne sera totale que dans la bande jaune. Plus vous êtes près de la ligne centrale, plus la totalité dure.', l1: 'Bande de totalité', l2: 'Ligne centrale, avec l’heure de passage de l’ombre (Espagne péninsulaire)', l3: 'Le lieu que vous avez choisi',
      qh: 'Ce que vous verrez à chaque étape', qp: 'Voici ce qui se passe là où l’éclipse est totale. Ailleurs, vous ne verrez que la première étape : le Soleil entamé, de plus en plus, puis de moins en moins.',
      q1: 'La première bouchée', q1p: 'La Lune commence à cacher le Soleil par un côté. Pendant un peu plus d’une heure, la partie cachée grandit lentement. Regardez l’ombre des arbres : elle se remplit de petits croissants.', q2: 'Les perles de Baily', q2p: 'Juste avant que le Soleil soit entièrement caché, les derniers rayons passent entre les montagnes de la Lune et ressemblent à un collier de lumières.', q3: 'L’anneau de diamant', q3p: 'Il ne reste qu’un éclat à côté d’un anneau de lumière douce. Il dure un instant. Dès qu’il s’éteint, la totalité commence.', q4: 'La totalité', q4p: 'Il fait soudain sombre, comme à la fin du crépuscule, et plus frais. Autour de la Lune noire apparaît la couronne, l’atmosphère du Soleil. On voit les étoiles les plus brillantes.', q5: 'Et tout à l’envers', q5p: 'Un éclat brille de nouveau, de l’autre côté : c’est le signe que la totalité est finie. Ensuite, la Lune découvre le Soleil pendant plus d’une heure.',
      con: 'Avec des lunettes d’éclipse', sin: 'Le seul moment sans filtre', con2: 'Lunettes remises avant l’éclat',
      eh: 'Pourquoi elle est exceptionnelle', e1: '<b>Elle est très longue.</b> En Égypte, la totalité durera jusqu’à 6 minutes et 23 secondes. Ce siècle-ci, seule l’éclipse de juillet 2009 la dépasse.', e2: '<b>Elle passe tout près.</b> En Europe, la bande ne touche que le sud de l’Espagne et Gibraltar. La ville espagnole où la totalité durera le plus longtemps sera Ceuta : presque 5 minutes.', e3: '<b>Il faudra attendre la suivante.</b> Il y aura une éclipse annulaire le 26 janvier 2028, mais la prochaine éclipse totale en Espagne n’arrivera que le 12 septembre 2053.',
      jh: 'Provoquez votre propre éclipse', jp: 'Dans le jeu « Éclipses et marées », vous déplacez la Lune du doigt et vous comprenez pourquoi il n’y a pas d’éclipse tous les mois.', jb: 'Jouer à « Éclipses et marées »',
      fh: 'Méthode de calcul et sources', f5: 'Images : la texture de la Lune est une photo prise par Vero Cosmos ; le Soleil, la couronne et l’horizon sont des dessins, pas des photos.', f1: 'Les heures sont calculées dans votre navigateur à partir des éléments besséliens de l’éclipse publiés par la NASA : <a href="https://eclipse.gsfc.nasa.gov/SEbeselm/SEbeselm2001/SE2027Aug02Tbeselm.html" target="_blank" rel="noopener">Eclipse Predictions by Fred Espenak, NASA’s GSFC</a>. Nous utilisons ΔT = 69,2 s et un rayon du Soleil de 959,95″.', f2: 'Nous les avons comparées aux <a href="https://eclipses.ign.es/eclipse-total-sol-de-2-de-agosto-2027.html" target="_blank" rel="noopener">tables de l’Institut géographique national d’Espagne (IGN)</a> pour plus de 8 000 communes : l’écart est le plus souvent inférieur à 2 secondes, et les communes où l’éclipse est totale sont les mêmes.', f3: 'Chaque commune est calculée en un seul point, au niveau de la mer, sans tenir compte des montagnes alentour ni du relief du bord de la Lune.', f4: 'Côtes et frontières de la carte : <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a> (domaine public). Durée maximale et comparaison avec d’autres éclipses : <a href="https://eclipse.gsfc.nasa.gov/SEcat5/SE2001-2100.html" target="_blank" rel="noopener">catalogue de la NASA</a>. Prochaines éclipses en Espagne : <a href="https://eclipses.ign.es/curiosidades-y-eclipses-futuros.html" target="_blank" rel="noopener">IGN</a>.',
      pa: 'petit trou', pb: 'image'
    }
  }
  const tipo = s => LANG === 'fr' ? s.replace(/ ([?!:;»%])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : LANG === 'es' ? s.replace(/ %/g, '\u00a0%') : s
  const T = (k, ...a) => { const v = (TX[LANG] || TX.es)[k]; if (typeof v !== 'string') return v; const s = tipo(v.replace(/\{(\d)\}/g, (m, i) => a[i])); return LANG === 'en' ? s.replace(/\b([Ii])n ((?:<\w+>)*your location)/g, (m, i, q) => (i === 'I' ? 'At ' : 'at ') + q) : s }

  /* ===== 3. LUGARES ===== */
  /* ciudades del mapa: [es, en, fr, lat, lon, lado del rótulo, sale también en el móvil] */
  const CIU = [['Cádiz', '', 'Cadix', 36.535, -6.298, 'i', 1], ['Málaga', '', 'Malaga', 36.717, -4.417, 'n', 1], ['Ceuta', '', '', 35.887, -5.3, 'd', 1], ['Melilla', '', '', 35.282, -2.947, 'd', 1], ['Tánger', 'Tangier', 'Tanger', 35.777, -5.804, 'i', 1], ['Sevilla', 'Seville', 'Séville', 37.389, -5.995, 'n', 1], ['Granada', '', 'Grenade', 37.177, -3.599, 'n', 1], ['Almería', '', '', 36.84, -2.464, 'd', 1], ['Huelva', '', '', 37.261, -6.945, 'n', 1], ['Orán', 'Oran', 'Oran', 35.697, -0.633, 's', 0], ['Córdoba', '', 'Cordoue', 37.888, -4.779, 'n', 0], ['Tarifa', '', '', 36.015, -5.606, 'n', 0], ['Marbella', '', '', 36.511, -4.883, 's', 0], ['Tetuán', 'Tetouan', 'Tétouan', 35.578, -5.368, 's', 0], ['Alhucemas', 'Al Hoceima', 'Al Hoceïma', 35.245, -3.93, 's', 0], ['Faro', '', '', 37.019, -7.93, 'n', 0], ['Murcia', '', 'Murcie', 37.992, -1.13, 's', 0]]
  /* accesos rápidos, con las coordenadas que usa el IGN en sus fichas (también sustituyen a las de municipios-espana.json) */
  const RAP = [['Ceuta', 'Ceuta', 35.8881, -5.3068], ['Cádiz', 'Cádiz', 36.5217, -6.2841], ['Málaga', 'Málaga', 36.7203, -4.42], ['Melilla', 'Melilla', 35.2922, -2.9371], ['Sevilla', 'Sevilla', 37.3862, -5.9925], ['Madrid', 'Madrid', 40.4084, -3.6876]]
  /* ciudades de fuera de España que no están en esa lista: las de la franja y las de más población cerca. [es, en, fr, país, lat, lon, zona] */
  const PAIS = { ma: ['Marruecos', 'Morocco', 'Maroc'], dz: ['Argelia', 'Algeria', 'Algérie'], tn: ['Túnez', 'Tunisia', 'Tunisie'], ly: ['Libia', 'Libya', 'Libye'], eg: ['Egipto', 'Egypt', 'Égypte'], sa: ['Arabia Saudí', 'Saudi Arabia', 'Arabie saoudite'], gi: ['Gibraltar', 'Gibraltar', 'Gibraltar'], pt: ['Portugal', 'Portugal', 'Portugal'], fr: ['Francia', 'France', 'France'], uk: ['Reino Unido', 'United Kingdom', 'Royaume-Uni'], de: ['Alemania', 'Germany', 'Allemagne'], it: ['Italia', 'Italy', 'Italie'] }
  const OTRAS = [
    ['Gibraltar', '', '', 'gi', 36.141, -5.354, 'Europe/Gibraltar'], ['Tánger', 'Tangier', 'Tanger', 'ma', 35.777, -5.804, 'Africa/Casablanca'], ['Tetuán', 'Tetouan', 'Tétouan', 'ma', 35.578, -5.368, 'Africa/Casablanca'], ['Alhucemas', 'Al Hoceima', 'Al Hoceïma', 'ma', 35.245, -3.93, 'Africa/Casablanca'], ['Nador', '', '', 'ma', 35.168, -2.933, 'Africa/Casablanca'], ['Rabat', '', '', 'ma', 34.021, -6.841, 'Africa/Casablanca'], ['Casablanca', '', '', 'ma', 33.573, -7.59, 'Africa/Casablanca'], ['Fez', 'Fez', 'Fès', 'ma', 34.033, -5, 'Africa/Casablanca'],
    ['Orán', 'Oran', 'Oran', 'dz', 35.697, -0.633, 'Africa/Algiers'], ['Argel', 'Algiers', 'Alger', 'dz', 36.754, 3.059, 'Africa/Algiers'], ['Sfax', '', '', 'tn', 34.74, 10.76, 'Africa/Tunis'], ['Túnez', 'Tunis', 'Tunis', 'tn', 36.807, 10.182, 'Africa/Tunis'], ['Bengasi', 'Benghazi', 'Benghazi', 'ly', 32.117, 20.067, 'Africa/Tripoli'],
    ['Luxor', 'Luxor', 'Louxor', 'eg', 25.687, 32.64, 'Africa/Cairo'], ['Asuán', 'Aswan', 'Assouan', 'eg', 24.089, 32.9, 'Africa/Cairo'], ['El Cairo', 'Cairo', 'Le Caire', 'eg', 30.044, 31.236, 'Africa/Cairo'], ['Yeda', 'Jeddah', 'Djeddah', 'sa', 21.543, 39.173, 'Asia/Riyadh'], ['La Meca', 'Mecca', 'La Mecque', 'sa', 21.423, 39.826, 'Asia/Riyadh'],
    ['Lisboa', 'Lisbon', 'Lisbonne', 'pt', 38.72, -9.14, 'Europe/Lisbon'], ['Oporto', 'Porto', 'Porto', 'pt', 41.15, -8.61, 'Europe/Lisbon'], ['Faro', '', '', 'pt', 37.019, -7.93, 'Europe/Lisbon'], ['París', 'Paris', 'Paris', 'fr', 48.86, 2.35, 'Europe/Paris'], ['Marsella', 'Marseille', 'Marseille', 'fr', 43.3, 5.37, 'Europe/Paris'], ['Toulouse', '', '', 'fr', 43.605, 1.444, 'Europe/Paris'],
    ['Londres', 'London', 'Londres', 'uk', 51.51, -0.13, 'Europe/London'], ['Berlín', 'Berlin', 'Berlin', 'de', 52.52, 13.4, 'Europe/Berlin'], ['Roma', 'Rome', 'Rome', 'it', 41.9, 12.5, 'Europe/Rome']]
  const IL = { es: 0, en: 1, fr: 2 }[LANG] || 0
  const nrm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[-_.,'’()]/g, ' ').replace(/\s+/g, ' ').trim()
  const slug = s => window.vcRutas ? vcRutas.slug(s) : nrm(s).replace(/[^a-z0-9]+/g, '-')
  const CAN = ['Las Palmas', 'Santa Cruz de Tenerife']
  /* nombres de capitales en inglés y francés (Sevilla, Seville, Séville…), los mismos del mapa */
  const NOM = n => { const q = CIU.find(x => x[0] === n); return q ? [q[0], q[1] || q[0], q[2] || q[0]] : null }
  const lugarES = (n, pr, lat, lon, al) => { const N = n === pr && NOM(n); if (N) al = N.concat(al || []).join('|'); return ({ n: N ? N[IL] : n, sub: pr, lat, lon, tz: CAN.includes(pr) ? 'Atlantic/Canary' : 'Europe/Madrid', es: 1, id: slug(n === pr ? n : n + ' ' + pr), corto: slug(n), k: nrm(n), al: (al || '').split('|').filter(Boolean).map(nrm), hay: nrm(n + ' ' + pr + ' ' + (al || '').replace(/\|/g, ' ')) }) }
  const rapidos = RAP.map(r => lugarES(...r))
  let LISTA = null
  async function carga() {
    if (LISTA) return LISTA
    const d = await (await fetch('/static/municipios-espana.json?v=5')).json(), D = window.vcI18n && vcI18n.DICT || {}
    const als = n => [D.en && D.en[n], D.fr && D.fr[n]].filter(Boolean), tr = n => (LANG !== 'es' && D[LANG] && D[LANG][n]) || n
    const esp = d.m.map(m => { const l = lugarES(m[0], d.p[m[1]] || '', m[2], m[3], m[4]), r = rapidos.find(x => x.id === l.id); if (r) { l.lat = r.lat; l.lon = r.lon } return l })
    const mun = (d.c || []).map(c => ({ n: tr(c[0]), sub: tr(c[1]), lat: c[2], lon: c[3], tz: c[4], id: slug(c[0] + ' ' + c[1]), corto: slug(c[0]), k: nrm(tr(c[0])), al: [c[0], ...als(c[0])].map(nrm), hay: nrm([c[0], c[1], ...als(c[0]), ...als(c[1])].join(' ')) }))
    const otr = OTRAS.map(o => { const N = [o[0], o[1] || o[0], o[2] || o[0]], P = PAIS[o[3]]; return { n: N[IL], sub: P[IL], lat: o[4], lon: o[5], tz: o[6], id: slug(o[0] === P[0] ? o[0] : o[0] + ' ' + P[0]), corto: slug(o[0]), k: nrm(N[IL]), al: N.map(nrm), hay: nrm(N.join(' ') + ' ' + P.join(' ')) } })
    const ya = new Set(otr.map(x => x.id))
    return LISTA = esp.concat(otr, mun.filter(x => !ya.has(x.id)))
  }

  /* ===== 4. HORAS Y NÚMEROS ===== */
  const num = (v, d) => { const s = v.toFixed(d || 0); return LANG === 'en' ? s : s.replace('.', ',') }
  const hora = (ms, tz, seg) => { const o = { timeZone: tz, hourCycle: 'h23', hour: '2-digit', minute: '2-digit' }; if (seg !== false) o.second = '2-digit'; return new Intl.DateTimeFormat('en-GB', o).format(new Date(seg === false ? ms : Math.round(ms / 1000) * 1000)) }
  function zona(l, ms) {
    if (l.tz === 'Europe/Madrid') return T('pen') + ', CEST'
    if (l.tz === 'Atlantic/Canary') return T('can') + ', WEST'
    if (l.tz === 'UTC') return T('utc') + ', UTC'
    const p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: l.tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(new Date(ms)).forEach(x => { p[x.type] = +x.value })
    const m = Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - ms) / 60000), a = Math.abs(m)
    return T('loc') + ', UTC' + (m < 0 ? '−' : '+') + Math.floor(a / 60) + (a % 60 ? ':' + String(a % 60).padStart(2, '0') : '')
  }
  const dura = s => { s = Math.round(s); const m = Math.floor(s / 60); return (m ? m + ' min' + (s % 60 ? ' ' : '') : '') + (s % 60 || !m ? s % 60 + ' s' : '') }
  /* % tapado: nunca se redondea a 100 si no es total */
  const pct = o => { const v = o * 100, t = v >= 99.9 ? num(99.9, 1) : v >= 97 ? num(Math.floor(v * 10) / 10, 1) : num(v); return t + (LANG === 'en' ? '%' : '\u00a0%') }

  /* distancia (km) y dirección a la franja: cuánto hay que moverse para que cambie el resultado */
  function borde(l) {
    const mar = (la, lo) => { const c = circunstancias(la, lo); return c.margen === undefined ? null : c.margen }
    const g = (la, lo) => { const e = 0.02, a = mar(la + e, lo), b = mar(la - e, lo), c = mar(la, lo + e), d = mar(la, lo - e); return [(a - b) / (2 * e * 111.2), (c - d) / (2 * e * 111.2 * Math.cos(la * RAD))] }
    let m0 = mar(l.lat, l.lon); if (m0 === null) return null
    let la = l.lat, lo = l.lon
    /* unos pasos de Newton siguiendo la mayor pendiente hasta el borde (m = 0) */
    for (let i = 0; i < 4; i++) { const m = mar(la, lo); if (m === null) return null; const [gn, ge] = g(la, lo), q = gn * gn + ge * ge; la -= m * gn / q / 111.2; lo -= m * ge / q / (111.2 * Math.cos(la * RAD)); if (!isFinite(la + lo) || Math.abs(la) > 75) return null }
    const [gn, ge] = g(l.lat, l.lon), dy = (la - l.lat) * 111.2, dx = (lo - l.lon) * 111.2 * Math.cos((la + l.lat) / 2 * RAD)
    return { km: Math.hypot(dx, dy), dentro: m0 > 0, dir: Math.round(((Math.atan2(ge, gn) / RAD) + 360) % 360 / 45) % 8 }
  }

  /* ===== 5. DIBUJOS ===== */
  /* Sol y Luna: u = radio del Sol en unidades del dibujo; el cenit, arriba */
  const arco = (R, u) => { const q = v => (Math.cos(v) * R).toFixed(1) + ' ' + (Math.sin(v) * R).toFixed(1); return 'M' + q(u - .6) + 'A' + R + ' ' + R + ' 0 0 1 ' + q(u + .6) }   /* hilo de Sol: casi no se vería a escala */
  const pieza = (n, x, y, r, o) => '<image href="/static/eclipse/' + n + '.webp" x="' + (x - r) + '" y="' + (y - r) + '" width="' + 2 * r + '" height="' + 2 * r + '"' + (o ? ' opacity="' + o + '"' : '') + '/>'   /* sol, luna y corona (lado = 6,4 radios) de /static/eclipse/ */
  function dibujo(a, total, alt) {
    const R = 74, k = a.k * R, x = (a.x * R).toFixed(1), y = (a.y * R).toFixed(1)
    const luna = '<circle cx="' + x + '" cy="' + y + '" r="' + k.toFixed(1) + '" '
    return '<svg viewBox="-160 -160 320 320" role="img" aria-label="' + esc(alt) + '">' + (total
      ? pieza('corona', 0, 0, R * 3.2) + luna + 'fill="#000" stroke="#ff9ec4" stroke-width="1.2" stroke-opacity=".75"/>' + pieza('luna', x, y, k, .8)
      : '<circle r="' + (R * 1.5) + '" fill="url(#ec-hal)"/><defs><radialGradient id="ec-hal"><stop offset=".6" stop-color="#f8b85a" stop-opacity=".34"/><stop offset="1" stop-color="#f8b85a" stop-opacity="0"/></radialGradient></defs>' + pieza('sol', 0, 0, R) + luna + 'fill="#05070f"/>') +
      (!total && a.osc > .985 ? '<path d="' + arco(R, Math.atan2(-a.y, -a.x)) + '" fill="none" stroke="#ffd76a" stroke-width="3" stroke-linecap="round"/>' : '') + '</svg>'
  }
  /* los cinco momentos, con la orientación con que se verán desde el Estrecho: el mordisco entra por arriba y el último destello sale por abajo */
  function momento(i) {
    const S = '<svg viewBox="-60 -60 120 120" aria-hidden="true">', L = '<circle r="31" fill="#000"/>' + pieza('luna', 0, 0, 31, .8), cor = o => pieza('corona', 0, 0, 31 * 3.2, o)
    const aro = '<circle r="31.4" fill="none" stroke="#ffb3cc" stroke-width="1.1" opacity=".75"/>', dia = (x, y) => '<defs><radialGradient id="ec-d' + i + '"><stop offset=".1" stop-color="#fff"/><stop offset=".3" stop-color="#fff6d8" stop-opacity=".75"/><stop offset=".6" stop-color="#f8d874" stop-opacity=".22"/><stop offset="1" stop-color="#f8d874" stop-opacity="0"/></radialGradient></defs><g transform="translate(' + x + ' ' + y + ')"><circle r="19" fill="url(#ec-d' + i + ')"/><path d="M-24 0Q0 1.1 24 0Q0-1.1-24 0ZM0-24Q1.1 0 0 24Q-1.1 0 0-24Z" fill="#fff" opacity=".85"/></g>'
    if (i === 0) return S + pieza('sol', 0, 0, 30) + '<circle cx="6" cy="-24" r="32" fill="#03040b"/></svg>'
    if (i === 1) return S + cor(.3) + aro + L + [65, 79, 90, 102, 115, 124, 138, 150].map((g, n) => { const a = g * RAD, x = (31 * Math.cos(a)).toFixed(1), y = (31 * Math.sin(a)).toFixed(1), r = [1.5, 2.3, 1.7, 2.8, 1.9, 2.5, 2, 1.3][n]; return '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 2.1).toFixed(1) + '" fill="#f8d874" opacity=".28"/><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fffbe8"/>' }).join('') + '</svg>'
    if (i === 2) return S + cor(.45) + aro + L + dia(-11, 29) + '</svg>'
    if (i === 3) return S + cor(1) + aro + L + '</svg>'
    return S + cor(.45) + aro + L + dia(1, -31) + '</svg>'
  }

  /* mapa: costa de Natural Earth simplificada (dominio público), en 1/400 de grado, cada punto respecto al anterior */
  const COSTA = ['880,15680 0,-2320 -4182,0 59,12 58,22 28,7 9,10 68,22 13,12 25,-2 30,10 13,7 14,15 11,4 11,12 8,2 -3,-3 8,-2 9,2 49,30 31,12 21,4 13,9 14,5 42,28 42,38 35,49 27,47 44,55 106,185 35,98 72,150 5,24 19,44 5,6 7,32 11,13 14,2 41,-4 16,12 15,5 5,-2 16,3 16,-6 24,11 28,24 9,3 13,-3 4,7 16,-1 22,-10 11,5 -4,-9 -17,-11 -4,-12 10,-52 6,-7 11,0 0,-11 11,-29 40,-28 33,-39 32,-12 31,-29 18,-5 22,-17 16,-8 158,-35 19,1 23,12 56,8 33,12 34,6 17,7 4,-5 -8,-4 10,-12 26,-4 21,2 9,3 7,18 9,8 10,3 11,-1 33,-22 30,-4 10,-5 14,1 17,-6 20,-1 17,3 50,14 31,23 16,-3 13,11 15,31 11,13 -1,4 6,5 6,-6 -4,-24 6,-17 19,-28 -5,-10 3,-25 9,-10 11,-6 43,-7 -18,12 -30,29 -6,8 2,4 47,-42 37,-14 42,-5 18,2 10,2 22,16 8,2 78,-24 9,2 5,-3 12,5 42,-10 26,3 12,-3 10,5 38,9 10,7 21,1 19,16 30,10 3,7 48,33 58,9 13,13 15,6 11,10 8,27 26,48 14,2 12,14 26,17 8,9 14,3 30,14 5,0 4,-5 5,1 15,8 10,13 9,3 10,-7 26,-6 8,-9 26,1 15,8 5,11 15,-1 7,5 18,32 -1,12 25,-2 28,9 6,-7 12,-5 0,-14 17,-10 54,-12 35,10 29,20 32,59 5,16 37,27 25,7 15,10 9,18 17,5 27,2 42,25 15,3 20,15 43,3 20,10 25,6 24,16 8,14 25,6 15,8 29,0 24,9 35,2 41,13 34,-8 26,4 80,4 17,6 17,-3 45,6 23,-3 35,3 56,14 0,1038 -971,0 5,-7 -11,-6 6,-22 28,-44 21,-26 38,-27 48,-8 18,-8 12,-11 -6,-3 19,-11 4,1 3,-11 -3,-3 -20,-4 -13,-15 -11,-2 -14,-9 -4,-6 3,-6 -8,2 -30,-4 -11,-5 -5,-7 -2,-17 -6,-5 -41,-5 -61,-23 -26,-22 -7,-20 -19,-2 -6,-9 -14,0 -4,-16 6,-36 -4,-5 -31,-2 -12,-11 -9,-19 -4,-50 -14,-7 -11,-12 -16,-32 -1,-27 -11,11 -10,-21 -14,-6 -3,-5 1,-7 17,-23 22,-10 8,-1 3,5 8,-4 3,-4 -2,-5 -13,-8 -7,2 -33,-11 -20,-1 -15,-8 -19,9 -39,2 -18,-6 -2,-3 6,-11 -25,5 -4,8 -26,6 -8,-9 -24,2 -19,-8 -17,-14 -23,-10 -7,-20 -4,-2 -7,2 -11,-7 -40,-14 -4,-7 -7,0 -23,-32 -34,-30 -17,-52 -20,-36 2,-19 -17,-4 -19,-12 -5,-5 -4,-17 -18,-14 -5,-14 -12,-4 -4,-8 -7,-3 -15,-4 -15,4 -32,29 -14,7 -18,4 -28,-8 -20,5 -31,-4 -7,-3 -16,-34 -17,-13 -23,-5 -7,2 -9,-3 -25,14 -11,-6 -15,14 -12,6 -7,1 -22,-6 -36,5 -32,-2 -28,4 -41,-4 -34,-20 -25,0 -15,10 -14,-3 -15,6 -5,6 -26,-1 -6,-4 -21,-2 -42,11 -49,-10 -39,8 -21,-9 -46,-5 -71,5 -12,-6 -37,-52 -25,-2 -11,-18 -18,-9 -25,-6 -72,6 -37,-20 -27,-2 -18,-9 -32,-8 -16,-21 -10,-24 -15,-8 2,-7 -20,-29 -3,-31 -10,21 -23,7 -7,-12 6,-28 -4,-7 -70,-22 -7,12 -24,12 -9,-3 -33,10 -15,15 -34,25 -26,-3 -22,5 -27,36 -22,10 -10,26 -13,13 -25,44 -12,9 8,1 13,-9 3,-4 -2,-3 9,-10 8,3 13,13 -18,-1 -3,6 3,13 -4,7 -19,15 -39,5 -6,5 -5,16 -12,22 2,7 7,7 28,11 4,9 -3,17 2,9 13,10 33,-2 11,12 -18,-8 -10,0 -7,5 -25,-9 -3,-9 2,-24 -2,-5 -14,0 -11,12 -22,39 -12,10 -98,57 -27,8 -32,18 -7,9 -3,10 26,32 -31,-24 -13,0 14,-25 -6,-1 -63,22 -11,-4 17,-3 -97,-2 -14,-8 -8,-1 -13,5 6,-6 -3,-5 -15,6 -18,-1 -55,-25 -77,-47 -52,7 -3,-5 -13,5 5,-11 -9,10 -14,10 -29,13 -29,7 -45,-4 -29,8 -30,-6 -39,14 -17,3 -25,-3 -18,-14 -24,0 -20,-8 -16,-2 -9,-7 -8,3 -26,-16 -15,8 -6,-2 5,16 17,22 12,21 -4,12 16,13 6,18 -6,13 18,20 9,23 7,29 1,18 -13,26 11,39 17,4 2,9 -22,-3 -4,7 8,42 -3,23 -6,10 -14,2 -16,8 11,8 21,36 16,50 -8,69 -10,16 -23,20 -26,13 6,5 9,-3 15,-11 27,-8 1,-6 16,1 40,-9 20,5 -22,3 -29,11 -7,14 6,14 -9,6 1,10 -6,1 -8,-13 -8,-2 0,-2 9,-1 4,-6 0,-6 -3,-3 -18,2 -29,10 -20,-3 -18,-16 3,-2 -22,-8 -39,-3 -22,-8 -12,2 0,8 16,14 2,32 -27,45 7,3 36,3 15,-8 -3,8 25,5 13,14 31,19 -11,24 3,6 -10,0 -10,25 28,41 14,9 32,5 15,8 10,11 -29,-16 -34,-3 -5,-4 -27,-33 -23,-34 -16,-17 -3,-6 4,-31 -6,-9 -43,-8 -26,2 -15,-12 -33,14 -35,1 3,15 -5,17 0,9 17,16 13,33 -1,24 -5,15 6,19 16,23 13,26 4620,0',
    '611,15471 15,6 7,-7 0,-9 -24,-1 -26,13 -24,-18 -6,2 2,18 2,7 -4,3 7,7 7,-1 7,11 20,-24 17,-7',
    '642,15637 -2,-4 9,-21 -12,-4 -7,-14 -14,-7 -12,-15 -21,-12 -5,5 -12,-9 -5,-23 -13,0 -4,8 -7,4 -14,-2 -3,5 -7,2 -6,-2 -3,-5 -17,11 -2,7 6,16 -4,5 8,4 9,-2 16,3 -3,26 26,18 6,-2 8,4 4,-2 19,10 20,1 9,6 27,-7 6,-4',
    '-3182,14792 20,-2 18,10 3,-5 -10,-7 -11,-2 -20,3 0,3',
    '-293,15099 -4,-9 1,-9 5,-15 -8,8 -3,36 9,-11',
    '-3616,15547 2,1 0,-2 -3,-6 -12,-13 -3,1 3,7 13,12',
    '-3158,14796 -4,4 7,0 3,-3 -6,-1',
    '-3539,15395 5,-2 -2,-3 -3,5',
    '-3605,15553 5,-5 -1,-3 -6,-2 -3,3 5,7',
    '-3605,15566 -6,-10 4,12 2,-2',
    '-976,14072 0,-2 -3,1 3,1'], FRON = ['-2136,14339 -24,31',
    '-1177,14107 -10,19 8,6',
    '-1165,14111 -12,-4',
    '-2908,15447 -9,16 9,32 48,33 18,3',
    '-2143,14456 7,0',
    '-664,13368 17,54 -18,36 -34,23 18,24 -6,54 19,73 -30,84 -26,33 43,43 -19,6 -48,41 40,58 -84,49 -15,24 -71,31 -11,35',
    '-2842,15531 20,11 -4,20 37,44 -11,28 -26,12',
    '-2826,15646 -37,-4 -4,26 -31,10',
    '-2966,14877 -22,113 -24,33 6,18 17,14 11,37 55,48 14,51 45,8 15,17 39,-7 31,70 -62,-10 -26,40 -77,70 36,68']
  /* límite norte, línea central y límite sur cada 0,5° de longitud desde −10°, calculados con los mismos elementos */
  const LN = [36.518,36.556,36.591,36.625,36.655,36.683,36.708,36.731,36.751,36.769,36.783,36.795,36.805,36.811,36.815,36.816,36.814,36.809,36.801,36.791,36.777,36.760,36.741,36.718,36.692,36.663], LC = [35.464,35.501,35.536,35.568,35.597,35.624,35.648,35.670,35.689,35.705,35.718,35.729,35.737,35.742,35.744,35.744,35.740,35.734,35.724,35.712,35.697,35.678,35.657,35.632,35.604,35.573], LS = [34.413,34.449,34.483,34.514,34.542,34.568,34.591,34.611,34.629,34.644,34.656,34.665,34.672,34.675,34.676,34.674,34.669,34.660,34.649,34.635,34.618,34.597,34.574,34.547,34.517,34.484]
  const PASO = [['10:44',-8.572,35.563],['10:46',-6.768,35.658],['10:48',-5.057,35.717],['10:50',-3.425,35.742],['10:52',-1.866,35.739],['10:54',-0.372,35.708]]
  let anchoMapa = 0
  function mapa() {
    const caja = $('#m-svg'), W = Math.max(240, Math.round(caja.clientWidth)); if (!lugar) return
    anchoMapa = W
    const chico = W < 620, [x0, x1, y0, y1] = chico ? [-7.35, -1.75, 34.3, 38.05] : [-8.6, 0.6, 34.25, 38.15], c = Math.cos(36 * RAD), E = W / ((x1 - x0) * c), H = Math.round((y1 - y0) * E)
    const X = lo => (lo - x0) * c * E, Y = la => (y1 - la) * E, f = v => v.toFixed(1)
    const lee = s => { let x = 0, y = 0; return s.split(' ').map((p, i) => { const q = p.split(','); x += +q[0]; y += +q[1]; return (i ? 'L' : 'M') + f(X(x / 400)) + ' ' + f(Y(y / 400)) }).join('') }
    const lin = (v, r) => { const p = v.map((la, i) => f(X(-10 + i * .5)) + ' ' + f(Y(la))); return (r ? p.reverse() : p).join('L') }
    const tam = chico ? 12 : 13.5, txt = (x, y, t, a, col, z, ex) => '<text x="' + f(x) + '" y="' + f(y) + '" text-anchor="' + a + '" fill="' + col + '" font-size="' + (z || tam) + '"' + (ex || '') + '>' + esc(t) + '</text>'
    let h = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(T('altM')) + '"><g fill="#232c57" stroke="#6675b8" stroke-width="1">' + COSTA.map(s => '<path d="' + lee(s) + 'Z"/>').join('') + '</g><g fill="none" stroke="#8f98c0" stroke-width="1" stroke-dasharray="2 4">' + FRON.map(s => '<path d="' + lee(s) + '"/>').join('') + '</g>'
    h += '<path d="M' + lin(LN) + 'L' + lin(LS, 1) + 'Z" fill="#f8d874" fill-opacity=".17"/><path d="M' + lin(LN) + 'M' + lin(LS) + '" fill="none" stroke="#f8d874" stroke-width="1.6"/><path d="M' + lin(LC) + '" fill="none" stroke="#f8d874" stroke-width="2" stroke-dasharray="8 6"/>'
    const M = T('mar'), g = ' font-style="italic"', pz = chico ? [[37.65, -2.75, 0], [0, 0], [34.62, -4.75, 2], [0, 0], [36.35, -3.35, 4], [35.05, -6.72, 5]] : [[37.72, -2.75, 0], [37.62, -8.0, 1], [34.72, -4.9, 2], [34.78, -0.55, 3], [36.35, -1.35, 4], [35.05, -7.7, 5]]
    pz.forEach(p => { if (p.length === 3 && !(chico && p[2] === 5)) h += txt(X(p[1]), Y(p[0]), M[p[2]], 'middle', p[2] < 4 ? '#c3cdf0' : '#9fb4f0', chico ? 11 : 13, p[2] < 4 ? ' letter-spacing="1.5"' : g) })
    PASO.forEach(p => { if (p[0] === '10:54') return; const x = X(p[1]), y = Y(p[2]); if (x < 24 || x > W - 24 || (chico && +p[0].slice(3) % 4 === 0)) return; h += '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="3" fill="#f8d874"/>' + txt(x, y + tam + 5, p[0], 'middle', '#f8d874', chico ? 11.5 : 13) })
    CIU.forEach(q => { if (chico && !q[6]) return; const x = X(q[4]), y = Y(q[3]), n = q[IL] || q[0], s = q[5] === 'd' && x + n.length * 8 + 16 > W ? 'e' : q[5], d = Math.abs(q[3] - lugar.lat) + Math.abs(q[4] - lugar.lon) < .03 ? 15 : 7; if (x < 0 || x > W) return
      h += '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="3.2" fill="#fff" stroke="#070a17"/>' + txt(x + (s === 'd' ? d : s === 'i' ? -d : s === 'e' ? 14 : 0), y + (s === 'n' || s === 'e' ? -d : s === 's' ? tam + d - 3 : tam * .35), n, s === 'd' ? 'start' : s === 'i' || s === 'e' ? 'end' : 'middle', '#fff') })
    const px = X(lugar.lon), py = Y(lugar.lat); if (px > 0 && px < W && py > 0 && py < H) h += '<circle cx="' + f(px) + '" cy="' + f(py) + '" r="9" fill="none" stroke="#070a17" stroke-width="6"/><circle cx="' + f(px) + '" cy="' + f(py) + '" r="9" fill="none" stroke="#ff9ec4" stroke-width="3"/>'
    caja.innerHTML = h + '</svg>'
    $('.ley li:nth-child(3)').hidden = !(px > 0 && px < W && py > 0 && py < H)
  }

  /* ===== 6. RESULTADO ===== */
  const PASADO = Date.now() > Date.UTC(2027, 7, 2, 12, 45) ? 'F' : ''   /* después del eclipse (IGN: acaba a las 14:43 CEST), los textos van en pasado */
  let lugar = null, C = null, elegido = false, bor = null
  const nombre = l => l.gps ? T('tuUbi') : l.n
  function pon(l, cfg) {
    lugar = l; C = circunstancias(l.lat, l.lon); elegido = !(cfg && cfg.inicial)
    const visible = C.tipo === 'total' || C.tipo === 'parcial'
    bor = visible ? borde(l) : null
    pintaRes(visible); reloj(); mapa()
    $$('#rapidos .bt').forEach(b => b.setAttribute('aria-pressed', String(elegido && b.dataset.id === l.id)))
    if (elegido && !(cfg && cfg.enlace)) try {
      /* en la dirección solo va el nombre de un municipio elegido; con el GPS no se escribe nada */
      const u = new URL(location.href); if (l.gps) u.searchParams.delete('lugar'); else u.searchParams.set('lugar', l.id)
      history.replaceState(null, '', u)
      try { if (window.frameElement && frameElement.id === 'vc-eclipse-marco' && frameElement.dado) top.History.prototype.replaceState.call(top.history, top.history.state, '', u) } catch (e) { }
      if (l.gps) sessionStorage.removeItem('ec-lugar'); else sessionStorage.setItem('ec-lugar', l.id)
    } catch (e) { }
  }
  /* el lugar, en grande. Con la ubicación, el municipio más cercano: se busca en el navegador y no se envía */
  const sitio = l => { const x = l.gps ? l.cerca : l, s = x && x.sub && x.sub !== x.n ? x.sub : ''; return '<div class="sitio">' + (l.gps && x ? '<span>' + T('cercaT') + '</span>' : '') + '<h3>' + esc(x ? x.n : T('tuUbiT')) + '</h3>' + (s ? '<span>' + esc(s) + '</span>' : '') + '<svg class="orla" viewBox="0 0 300 20" aria-hidden="true"><path d="M0 10H112M188 10H300" stroke="#e8c67a" stroke-opacity=".55"/><path d="M112 10l6-3 6 3-6 3zM176 10l6-3 6 3-6 3z" fill="#e8c67a"/><circle cx="150" cy="10" r="8.6" fill="#f8d874" opacity=".22"/><circle cx="150" cy="10" r="6.4" fill="#f8d874"/><circle cx="150.7" cy="10.5" r="5.9" fill="#0b1025"/></svg></div>' }
  function pintaRes(visible) {
    const l = lugar, n = esc(nombre(l)), nn = '<span>' + n + '</span>', r = $('#res')
    if (!visible) { r.innerHTML = '<div class="datos" style="grid-column:1/-1">' + sitio(l) + '<span class="tipo" style="justify-self:start">' + T('nove') + '</span><p class="grande">' + T(C.tipo === 'noche' ? 'gO' : 'gN', nn) + '</p></div>'; return }
    const tot = C.total, z = zona(l, C.max), H = [['c1', C.c1], tot && ['c2', C.c2], ['mx', C.max], tot && ['c3', C.c3], ['c4', C.c4]].filter(Boolean)
    const puno = Math.round(C.alt / 10), ext = C.alt > 70 ? T('cenit') : puno >= 1 && C.alt > 0 ? T('punos', puno) : ''
    const notas = []
    const junto = bor && bor.km < 6
    notas.push('<p class="nota ro">' + T(tot ? 'segT' : junto ? 'segB' : 'segP') + '</p>')
    if (junto) notas.push('<p class="nota oj">' + T(tot ? 'borT' : 'borP', bor.km < 2 ? T('kms')[0] : T('kms')[1].replace('{0}', Math.round(bor.km)), T('dirs')[bor.dir]) + '</p>')
    else if (bor && !tot && bor.km < 300) notas.push('<p class="nota">' + T('cerca', bor.km < 20 ? Math.round(bor.km) : Math.round(bor.km / 5) * 5, T('dirs')[bor.dir]) + '</p>')
    const baj = []; if (C.alt1 < -.3) baj.push(T('bajo1')); if (C.alt < -.3) baj.push(T('bajoM')); if (C.alt4 < -.3) baj.push(T('bajo4'))
    const fraseAlt = C.alt < 0 ? '' : '<p>' + (C.alt > 75 ? T('soloAlt', Math.round(C.alt), ext) : T('mira', T('rumbo')[Math.round(C.az / 45) % 8], Math.round(C.alt), ext)) + '</p>'
    const g = tot ? T('gT' + PASADO, nn, dura(C.dur)) : T((C.osc >= .999 ? 'gC' : 'gP') + PASADO, nn, pct(C.osc))
    r.innerHTML = '<figure class="dib">' + dibujo(C.as, tot, T('altS', tot ? T('total') : pct(C.osc))) + '<figcaption>' + T(tot ? 'figT' : 'figP') + '</figcaption></figure>' +
      '<div class="datos">' + sitio(l) + '<span class="tipo' + (tot ? ' total' : '') + '" style="justify-self:start">' + T(tot ? 'total' : 'parcial') + '</span><div><p class="grande">' + g + '</p>' + (tot ? '' : '<p class="sua peq">' + T('oscP') + '</p>') + '</div>' +
      '<div><p class="sua peq">' + T('horas', n, z) + '</p><ul class="horas">' + H.map(h => '<li' + (h[0] === 'c2' || h[0] === 'c3' || (!tot && h[0] === 'mx') ? ' class="cla"' : '') + '><span>' + T(h[0]) + '</span><b>' + hora(h[1], l.tz) + '</b></li>').join('') + '</ul></div>' +
      (PASADO ? '' : (baj.length ? '<p class="nota oj">' + baj.join(' ') + '</p>' : '') + fraseAlt + notas.join('')) + '<div class="fila"><button class="bt" type="button" id="copia">' + T('copiar') + '</button><span class="peq" id="cop-msg" role="status" style="align-self:center;overflow-wrap:anywhere"></span></div></div>'
    if (elegido) $('#voz').textContent = $('#res .grande').textContent
    $('#copia').addEventListener('click', () => {
      const u = location.origin + location.pathname + '?lugar=' + (l.gps ? (l.cerca ? l.cerca.id : '') : l.id), m = $('#cop-msg')
      const mal = () => { m.textContent = T('noCopia') + u }
      try { navigator.clipboard.writeText(u).then(() => { m.textContent = T('copiado') }, mal) } catch (e) { mal() }
    })
  }

  /* ===== 7. CUENTA ATRÁS ===== */
  const MAXIMO = Date.UTC(2027, 7, 2, 10, 6, 40)               /* máximo del eclipse (NASA: 10:07:49,4 TT) */
  let rotulo = ''
  const QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches
  function reloj(ahora) {
    if (!C) return
    const t = ahora || Date.now(), n = '<span>' + esc(nombre(lugar)) + '</span>', ve = C.tipo === 'total' || C.tipo === 'parcial'
    let fin, rot = T('falta'), tx
    if (!ve) { fin = MAXIMO; tx = T('paraMax', hora(MAXIMO, 'Europe/Madrid', false), n) }
    else if (t < C.c1) { fin = C.c1; tx = T('para1', n, hora(C.c1, lugar.tz, false), zona(lugar, C.c1)) }
    else {
      rot = T('ahora')
      if (C.total && t < C.c2) { fin = C.c2; tx = T('para2', n) } else if (C.total && t < C.c3) { fin = C.c3; rot = T('totAhora'); tx = T('para3', n) }
      else if (!C.total && t < C.max) { fin = C.max; tx = T('para4', n) } else { fin = C.c4; tx = T('para5', n) }
    }
    const ya = t >= fin; if (ya) { rot = T('fin'); tx = T('finTxt') }
    $('#cuenta').classList.toggle('fin', ya)
    if (rotulo !== rot + tx) { rotulo = rot + tx; $('#c-rot').textContent = rot; $('#c-txt').innerHTML = tx; document.documentElement.classList.toggle('lar', $('#c-txt').offsetHeight > 72) }
    const nt = !elegido && t < C.c1 ? T('nota') : ''; if ($('#c-nota').textContent !== nt) $('#c-nota').textContent = nt
    if (ya) return
    const s = Math.max(0, Math.ceil((fin - t) / 1000)), v = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]
    ;['d', 'h', 'm', 's'].forEach((k, i) => { const e = $('#c-' + k), x = i ? String(v[i]).padStart(2, '0') : String(v[i]); if (e.textContent !== x) { const v0 = e.textContent; e.textContent = x; if (i > 1 && v0 !== '–' && QUIETO === false && e.animate) e.animate([{ opacity: .72, transform: 'translateY(-.05em)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' }) } })
    $('#cuenta').classList.toggle('sd', !v[0]); $('#cuenta').classList.toggle('sh', !v[0] && !v[1])   /* sin días, y sin horas: los demás números crecen */
    $('#u-d').textContent = T('d')[v[0] === 1 ? 0 : 1]; $('#u-h').textContent = T('h')[v[1] === 1 ? 0 : 1]; $('#u-m').textContent = T('m'); $('#u-s').textContent = T('s')
  }

  /* ===== 8. BUSCADOR ===== */
  function buscador() {
    const q = $('#q'), ul = $('#lista'), msg = $('#msg'); let hits = [], act = -1, turno = 0
    q.placeholder = T('ph')
    const cierra = () => { ul.hidden = true; q.setAttribute('aria-expanded', 'false'); q.removeAttribute('aria-activedescendant'); act = -1 }
    const marca = i => { act = i; [...ul.children].forEach((e, j) => { e.setAttribute('aria-selected', String(j === i)); if (j === i) e.scrollIntoView({ block: 'nearest' }) }); if (i >= 0) q.setAttribute('aria-activedescendant', 'op' + i) }
    const elige = l => { q.value = l.n; cierra(); msg.textContent = ''; pon(l); q.blur(); if (innerWidth <= 720) $('#res').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }) }
    async function busca() {
      const n = nrm(q.value), tu = ++turno; if (!n) { cierra(); return }
      let L; try { if (!LISTA) msg.textContent = T('cargando'); L = await carga(); msg.textContent = '' } catch (e) { msg.textContent = T('falloLista'); return }
      if (tu !== turno) return
      const w = n.split(' '), ini = x => x.k === n || x.al.includes(n) ? 0 : x.k.startsWith(n) || x.al.some(a => a.startsWith(n)) ? 1 : x.k.split(' ').some(p => p.startsWith(n)) ? 2 : x.k.includes(n) ? 3 : 4
      hits = L.filter(x => w.every(p => x.hay.includes(p))).map(x => [ini(x), x]).sort((a, b) => a[0] - b[0] || (b[1].es || 0) - (a[1].es || 0) || (b[1].k === nrm(b[1].sub)) - (a[1].k === nrm(a[1].sub)) || a[1].n.localeCompare(b[1].n, 'es')).slice(0, 8).map(x => x[1])
      ul.innerHTML = hits.length ? hits.map((x, i) => '<li role="option" id="op' + i + '" aria-selected="false" data-i="' + i + '"><span>' + esc(x.n) + '</span><small>' + esc(x.sub) + '</small></li>').join('') : '<li class="nada">' + T('nada') + '</li>'
      ul.hidden = false; q.setAttribute('aria-expanded', 'true'); act = -1; q.removeAttribute('aria-activedescendant')
    }
    q.addEventListener('focus', () => { carga().catch(() => { }); q.select() })
    q.addEventListener('input', busca)
    q.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (ul.hidden || !hits.length) return; e.preventDefault(); marca((act + (e.key === 'ArrowDown' ? 1 : act < 0 ? 0 : -1) + hits.length) % hits.length) }
      else if (e.key === 'Enter') { if (!ul.hidden && hits.length) { e.preventDefault(); elige(hits[Math.max(0, act)]) } }
      else if (e.key === 'Escape') cierra()
    })
    ul.addEventListener('pointerdown', e => e.preventDefault())
    ul.addEventListener('click', e => { const li = e.target.closest('[data-i]'); if (li) elige(hits[+li.dataset.i]) })
    q.addEventListener('blur', cierra)
    $('#rapidos').innerHTML = rapidos.map((l, i) => '<button class="bt" type="button" aria-pressed="false" data-id="' + l.id + '" data-i="' + i + '">' + esc(l.n) + '</button>').join('')
    $('#rapidos').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { q.value = ''; msg.textContent = ''; pon(rapidos[+b.dataset.i]) } })
    /* ubicación: solo al pulsar. Las coordenadas se usan aquí, en memoria: ni se envían, ni se guardan, ni van a la dirección */
    $('#ubi').addEventListener('click', () => {
      if (!navigator.geolocation) { msg.textContent = T('noGeo'); return }
      msg.textContent = T('buscando')
      navigator.geolocation.getCurrentPosition(async p => {
        const lat = p.coords.latitude, lon = p.coords.longitude; let cerca = null, d0 = 1e9
        try { (await carga()).forEach(x => { const a = (x.lat - lat) * 111.2, b = (x.lon - lon) * 111.2 * Math.cos(lat * RAD), d = Math.hypot(a, b); if (d < d0) { d0 = d; cerca = x } }) } catch (e) { }
        if (d0 > 150) cerca = null
        let tz = cerca && cerca.tz; if (!tz) try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone } catch (e) { }
        q.value = ''; msg.textContent = ''; pon({ gps: 1, n: '', lat, lon, tz: tz || 'UTC', cerca })
      }, () => { msg.textContent = T('noUbi') }, { timeout: 12000, maximumAge: 600000 })
    })
  }

  /* ===== 9. ARRANQUE ===== */
  VJ.cielo(); VJ.tema('eclipse'); VJ.barra(T('sub'), T('cab'), '')
  document.title = T('titulo')
  document.body.classList.remove('con-sonido')
  /* si se llegó desde la portada sin cambiar de página y luego se recargó, «atrás» cambia la dirección pero no la página: se carga */
  if (top === window) { const mia = location.pathname; addEventListener('popstate', () => { if (location.pathname !== mia) location.reload() }) }
  /* botón del sonido de la entrada: el mismo ajuste que en los juegos. Al activarlo suena el acorde de la corona */
  {
    const viejo = $('#sonido'), S = window.vcEclipseSon, TS = { es: ['Silenciar el sonido', 'Activar el sonido'], en: ['Mute the sound', 'Turn the sound on'], fr: ['Couper le son', 'Activer le son'] }[LANG]
    if (viejo) {
      const b = viejo.cloneNode(false); viejo.replaceWith(b)
      const pinta = () => { const si = S.on(), t = TS[si ? 0 : 1]; b.classList.toggle('mudo', !si); b.title = t; b.setAttribute('aria-label', t); b.removeAttribute('aria-pressed')
        b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/>' + (si ? '<path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a7.5 7.5 0 0 1 0 11"/>' : '<path d="M16 9.5l5 5M21 9.5l-5 5"/>') + '</svg>' }
      if (S) { pinta(); b.addEventListener('click', () => { S.pon(!S.on()); pinta(); if (S.on()) S.llega() }); addEventListener('storage', e => { if (e.key === 'vj-sonido') pinta() }) } else b.remove()
    }
  }
  if (LANG !== 'es') {
    const F = FIJOS[LANG]; $$('[data-t]').forEach(e => { if (F[e.dataset.t]) e.innerHTML = tipo(F[e.dataset.t]) })
    $('#p-a').textContent = F.pa; $('#p-b').textContent = F.pb
    const m = $('meta[name="description"]'); if (m) m.content = tipo(T('desc'))
  } else $$('[data-t]').forEach(e => { e.childNodes.forEach(n => { if (n.nodeType === 3) n.data = tipo(n.data) }) })
  if (PASADO) { $('[data-t=intro]').textContent = T('introF'); $('[data-t=bh]').textContent = T('bhF') }
  $('#juego').href = VJ.juegoUrl('eclipses')
  $$('#pasos li').forEach(li => li.insertAdjacentHTML('afterbegin', momento(+li.dataset.d)))
  buscador(); pon(rapidos[0], { inicial: 1 })
  setInterval(() => { if (!document.hidden) reloj() }, 1000)
  document.addEventListener('visibilitychange', () => { if (!document.hidden) reloj() })
  addEventListener('resize', () => { if (Math.round($('#m-svg').clientWidth) !== anchoMapa) mapa() })
  /* ?lugar=cadiz (o el último elegido en esta pestaña, para que no se pierda al cambiar de idioma) */
  ;(async () => {
    let p = '', enl = false; try { p = new URLSearchParams(location.search).get('lugar') || ''; enl = !!p; p = p || sessionStorage.getItem('ec-lugar') || '' } catch (e) { }
    p = slug(p.slice(0, 120)); if (!p) return
    let l = rapidos.find(x => x.id === p)
    if (!l) try { const L = await carga(); l = L.find(x => x.id === p) || L.find(x => x.corto === p) } catch (e) { }
    if (l) pon(l); else if (enl) $('#msg').textContent = T('noLugar')
  })()
  window.VCEclipse = { circunstancias, reloj, pon }

  /* ===== 10. CIELO DE LA TOTALIDAD ===== */
  const hero = $('#cuenta'), disco = $('#sn')
  let anchoCielo = 0, altoCielo = 0
  function estrellas() {
    const c = $('.est'), W = hero.clientWidth, H = hero.clientHeight; if (!W || (W === anchoCielo && Math.abs(H - altoCielo) < 90)) return
    anchoCielo = W; altoCielo = H
    let s = 2027; const r = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
    const b = disco.getBoundingClientRect(), h = hero.getBoundingClientRect(), cx = b.left + b.width / 2 - h.left, cy = b.top + b.height / 2 - h.top, R = b.width / 2, tope = $('.hor').offsetTop + $('.hor').offsetHeight * .3
    /* cerca de la corona, y junto al resplandor del horizonte, se ven menos */
    const luz = (x, y) => Math.min(1, Math.max(0, (Math.hypot((x - cx) * .8, y - cy) - R * 1.35) / (R * 1.1))) * Math.min(1, Math.max(0, (tope - y) / (H * .2)))
    const d = Math.min(devicePixelRatio || 1, 2), k = c.getContext('2d'); c.width = W * d; c.height = H * d
    if (k) { k.scale(d, d); for (let i = 0, n = Math.min(420, W * H / 3600); i < n; i++) { const x = r() * W, y = r() * H, a = luz(x, y) * (.2 + .7 * Math.pow(r(), 2)), z = .35 + Math.pow(r(), 3) * 1.05, q = r(); if (a < .04) continue; k.globalAlpha = a; k.fillStyle = q < .14 ? '#f8d874' : q < .5 ? '#b9c9ff' : '#fff'; k.beginPath(); k.arc(x, y, z, 0, 7); k.fill() } }
    let t = ''; for (let i = 0, v = 0; i < 160 && v < (W < 720 ? 11 : 22); i++) { const x = r() * W, y = r() * tope; if (luz(x, y) < .55) continue; v++; const z = (1.2 + r() * 1.3).toFixed(1); t += '<i style="left:' + (x / W * 100).toFixed(2) + '%;top:' + y.toFixed() + 'px;width:' + z + 'px;height:' + z + 'px;--t:' + (2.8 + r() * 4).toFixed(1) + 's;--l:-' + (r() * 6).toFixed(1) + 's' + (v % 5 ? '' : ';background:#ffe9b0') + '"></i>' }
    $('.tit').innerHTML = t + '<b style="--x:' + (W < 720 ? 4 : 9) + '%;--y:13%;--g:24deg;--l:-36s"></b><b style="--x:71%;--y:19%;--g:152deg;--l:-14s"></b>'
    document.documentElement.style.setProperty('--pk', Math.round(Math.max(64, b.top + scrollY - 104)) + 'px')
  }
  estrellas(); addEventListener('resize', estrellas)
  $$('#sn img').forEach(g => { if (g.complete) return; g.style.visibility = 'hidden'; const ver = () => { g.style.visibility = ''; if (!QUIETO && g.animate && !(window.ecEntrada && ecEntrada.telon)) g.animate([{ opacity: 0 }, {}], 400) }; g.addEventListener('load', ver); g.addEventListener('error', () => { g.style.display = 'none' }) })

  /* ===== 12. VERO en la colina: discreta, está ahí y habla si se la toca; completa, además saluda una vez por sesión y señala la regla de seguridad ===== */
  {
    const V = {
      es: ['Vero mira el eclipse. Pulsa para que te cuente algo', ['Aquí la Luna lo tapa entero: por eso miro sin gafas. Si asoma un trocito de Sol, ¡gafas siempre!', 'Fíjate en el horizonte: durante la totalidad parece que atardece por todos lados.', 'Estoy guardando sitio en primera fila. ¿Te vienes?']],
      en: ['Vero is watching the eclipse. Press to hear something from her', ['Here the Sun is fully covered, so no glasses. If any bit of it shows, always wear them!', 'Look at the horizon: during totality it seems like sunset in every direction.', 'I’m saving a spot in the front row. Are you coming?']],
      fr: ['Vero regarde l’éclipse. Appuyez pour qu’elle vous raconte quelque chose', ['Ici, il est entièrement caché : je regarde sans lunettes. S’il en reste un bout, toujours avec !', 'Regardez l’horizon : pendant la totalité, on dirait un coucher de soleil tout autour de vous.', 'Je garde une place au premier rang. Vous venez ?']]
    }[LANG]
    const modo = () => { try { const v = localStorage.getItem('vc-vero'); return v === 'off' || v === 'full' ? v : 'on' } catch (e) { return 'on' } }
    let b = null, g = null, s = null, i = 0, t = 0
    const calla = () => { clearTimeout(t); if (g) g.classList.remove('on') }
    const habla = () => {
      g.style.width = ''; g.textContent = tipo(V[1][i++ % V[1].length])
      /* el globo se ajusta al renglón más largo */
      const r = document.createRange(), cs = getComputedStyle(g); r.selectNodeContents(g)
      g.style.width = Math.ceil(Math.max(...[...r.getClientRects()].map(x => x.width)) + parseFloat(cs.paddingLeft) * 2 + 3) + 'px'
      g.classList.add('on'); clearTimeout(t); t = setTimeout(calla, 9000) }
    const pon = () => {
      const m = modo()
      if (m !== 'off' && !b) {
        b = document.createElement('button'); b.type = 'button'; b.className = 've en'; b.setAttribute('aria-label', V[0]); b.innerHTML = '<img src="/static/eclipse/vero.webp" width="174" height="364" alt="" decoding="async">'
        g = document.createElement('div'); g.className = 'veb'; g.setAttribute('role', 'status')
        $('.hero .hor').after(b, g); b.addEventListener('click', habla)
        document.addEventListener('click', e => { if (!b.contains(e.target) && !g.contains(e.target)) calla() })
      }
      if (m === 'full' && !s) { s = new Image(); s.className = 'ves'; s.alt = ''; s.loading = 'lazy'; s.decoding = 'async'; s.src = '/static/vero/g-senala.webp'; $('.segura .regla').append(s) }
      if (s) s.hidden = m !== 'full'
      if (m === 'off') calla()
    }
    pon()
    /* si se cambia el modo en Ajustes, se nota al momento */
    document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#vc-aj')) setTimeout(pon, 0) })
    const saluda = n => {
      let ya = 1; try { ya = sessionStorage.getItem('ec-vero') } catch (e) { }
      if (ya || modo() !== 'full' || !b) return
      if (window.ecEntrada && ecEntrada.telon || document.hidden || document.getElementById('vc-peek') || document.querySelector('#vc-vero .vv-b.on')) { if (n) setTimeout(saluda, 1500, n - 1); return }
      if (scrollY > innerHeight * .4) return
      try { sessionStorage.setItem('ec-vero', '1') } catch (e) { }
      habla()
    }
    setTimeout(saluda, 3500, 12)
  }

  /* ===== 11. ENTRADA (segunda parte; la primera, en el <head>) ===== */
  /* desde el Sol negro del centro de la pantalla: crece hasta su sitio, sube el horizonte y salen estrellas, contador y textos */
  ;(async () => {
    const E = window.ecEntrada; if (!E || !E.telon) return
    try {
      const t = E.telon, a0 = t.querySelector('.sn'), H = document.documentElement
      if (E.dir) await t.querySelector('.co').getAnimations()[0].finished
      await Promise.race([Promise.all($$('#sn img').map(g => g.decode ? g.decode().catch(() => { }) : 0)), new Promise(r => setTimeout(r, E.dir ? 500 : 900))])
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
      if (!E.telon) return
      if (scrollY > 4) return E.fin()
      const a = a0.getBoundingClientRect(), b = disco.getBoundingClientRect(), k = a.width / b.width
      const X = a.left + a.width / 2 - b.left - b.width / 2, Y = a.top + a.height / 2 - b.top - b.height / 2
      const an = (e, f, d, w, g) => { const x = e.animate(f, { duration: d, delay: w || 0, easing: g || 'ease-out', fill: 'backwards' }); E.an.push(x); if (E.espera) x.pause(); return x }
      const crece = an(disco, [{ transform: 'translate(' + X + 'px,' + Y + 'px) scale(' + k + ')' }, { transform: 'none' }], 1050, 90, 'cubic-bezier(.5,0,.15,1)')
      an($('.c2'), [{ opacity: 0 }, {}], 900, 300); an($('.cr'), [{ opacity: 0 }, {}], 700, 200)
      if (!E.espera) an($('.est'), [{ opacity: 0 }, { opacity: 1 }], 1000, 350); an($('.tit'), [{ opacity: 0 }, { opacity: 1 }], 900, 700)
      an($('.nub'), [{ opacity: 0 }, {}], 1300, 420)
      if (E.espera) an($('.cre'), [{ opacity: .3 }, {}], 1100); else if (!E.dir) { an($('.hor'), [{ transform: 'translateY(100%)' }, { transform: 'none' }], 1050, 160, 'cubic-bezier(.25,.6,.2,1)'); an($('.cre'), [{ opacity: 0, transform: 'translateY(45%)' }, {}], 1100, 260) }
      /* dentro de la portada: queda pintada en su primer fotograma, con las montañas puestas, y arranca cuando llega el relevo */
      if (E.espera) { t.remove(); E.lista = true; await E.espera; if (!E.telon) return; E.an.forEach(x => x.play()) }
      else an(t, [{ opacity: 1 }, { opacity: 0 }], 130).onfinish = () => t.remove()
      try { vcEclipseSon.llega() } catch (e) { }
      setTimeout(() => H.classList.remove('ent'), 620)
      await crece.finished; await new Promise(r => setTimeout(r, 500))
    } catch (e) { return E.fin() }
    E.fin(false)
  })()
})()
