/* Juegos de Vero Cosmos: utilidades comunes y motor de preguntas (solo y modo clase por equipos) */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
  /* idioma: el de la web (vc-i18n.js se carga antes que este archivo). Los textos se traducen con T('texto en español', huecos…):
     primero con i18n.js de los juegos y, si no está ahí, con el diccionario de la web (nombres de objetos, curiosidades de las fichas…) */
  const LANG = (window.vcI18n && vcI18n.lang) || 'es'
  const frTypo = t => t.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0')
  const T = (es, ...a) => {
    if (es == null) return ''
    let s = es
    if (LANG !== 'es') {
      const d = (window.VJ_TR || {})[LANG] || {}, w = window.vcI18n && vcI18n.DICT && vcI18n.DICT[LANG]
      s = d[es] != null ? d[es] : (w && w[es]) ? w[es] : es
    }
    s = String(s).replace(/\{(\d)\}/g, (m, k) => a[k] != null ? a[k] : '')
    return LANG === 'fr' ? frTypo(s) : s
  }
  /* direcciones de la web en el idioma de la página (rutas.js); la ficha de un objeto, en su idioma */
  const RUTA_ES = { principal: '', atlas: 'atlas-astrofotografico', guide: 'guia-astronomica', log: 'bitacora-del-cielo', about: 'quienes-somos', eclipse: 'eclipse-2027' }
  const ruta = (k, rest) => { try { if (window.vcRutas) return vcRutas.path(k, LANG, rest) } catch (e) { } return '/' + RUTA_ES[k] + (rest ? '/' + rest : '') }
  /* direccion de un juego (o de la lista de juegos) en el idioma de la pagina */
  const juegoUrl = id => { try { if (window.vcRutas) return vcRutas.juego(id, LANG) } catch (e) { } return '/static/juegos/' + (id || 'index') + '.html' }
  const fichaUrl = o => {
    if (!o || !o.pag || LANG === 'es' || !window.vcRutas) return o && o.pag
    const w = window.vcI18n && vcI18n.DICT && vcI18n.DICT[LANG]
    return ruta('atlas', vcRutas.slug((w && w[o.n]) || o.n))
  }
  const mezcla = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]] } return a }
  const VERO = n => '/static/vero/' + n + '.webp'
  const EQ = [['Rojo', '#ff6b7a'], ['Azul', '#6fa8ff'], ['Verde', '#5fd39a'], ['Amarillo', '#f8d874']]
  /* medalla: [nombre, imagen pequeña para el texto]; medallaGrande() la pinta en la pantalla final */
  const medImg = (n, c) => `<img class="${c || 'med'}" src="/static/juegos/img/medalla-${n}.webp" alt="${T('Medalla de ' + n)}" decoding="async">`
  const MEDALLA = p => { const n = p >= .9 ? 'oro' : p >= .7 ? 'plata' : p >= .5 ? 'bronce' : null; return n ? [n, medImg(n)] : null }
  const CELEBRA = '/static/juegos/img/vero-celebra.webp'
  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches

  /* iconos de los juegos (mismo trazo que los de la Guía) */
  const sv = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'
  const ICO = {
    casa: sv('<path d="M7 8h10a4 4 0 0 1 4 4v1.5a3.5 3.5 0 0 1-6.2 2.2L14 14.5h-4l-.8 1.2A3.5 3.5 0 0 1 3 13.5V12a4 4 0 0 1 4-4z"/><path d="M7.5 11v3M6 12.5h3"/><circle cx="15.5" cy="11.5" r=".6" fill="currentColor"/><circle cx="17.5" cy="13.3" r=".6" fill="currentColor"/>'),
    'que-objeto': sv('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.3 15.3 20 20"/><path d="m10.5 7.4.9 1.9 2.1.3-1.5 1.4.4 2.1-1.9-1-1.9 1 .4-2.1-1.5-1.4 2.1-.3z"/>'),
    'verdadero': sv('<path d="m3.5 12.5 3 3 5-6.5"/><path d="m14 9 6 6m0-6-6 6"/>'),
    'donde-esta': sv('<path d="M4 18 8.5 13l4.5 2 3.5-6L20 5"/><circle cx="4" cy="18" r="1.3" fill="currentColor"/><circle cx="8.5" cy="13" r="1.3" fill="currentColor"/><circle cx="13" cy="15" r="1.3" fill="currentColor"/><circle cx="16.5" cy="9" r="1.3" fill="currentColor"/><circle cx="20" cy="5" r="1.3" fill="currentColor"/>'),
    'orbitas': sv('<circle cx="12" cy="12" r="3.3"/><ellipse cx="12" cy="12" rx="9.5" ry="4.6" transform="rotate(-24 12 12)"/><circle cx="19.6" cy="7.7" r="1.3" fill="currentColor"/>'),
    'distancias': sv('<circle cx="4.5" cy="12" r="2.2"/><circle cx="11" cy="12" r="1.5"/><circle cx="16" cy="12" r=".9" fill="currentColor"/><path d="M19 9l3 3-3 3"/>'),
    'parejas': sv('<rect x="3" y="6" width="10" height="14" rx="2"/><path d="M11 4.6A2 2 0 0 1 13 4h6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-2"/><path d="m8 10.5.7 1.4 1.5.2-1.1 1 .3 1.5L8 13.9l-1.4.7.3-1.5-1.1-1 1.5-.2z"/>'),
    'puzle': sv('<path d="M5 4h4.5a2 2 0 1 1 4 0H18v4.5a2 2 0 1 1 0 4V17h-4.5a2 2 0 1 0-4 0H5v-4.5a2 2 0 1 0 0-4z"/>'),
    'sistema-solar': sv('<circle cx="12" cy="12" r="2.6"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="9.5"/><circle cx="18" cy="12" r="1.2" fill="currentColor"/><circle cx="5.3" cy="15.3" r="1.1" fill="currentColor"/>'),
    'fases-luna': sv('<path d="M14.5 4a8 8 0 1 0 5.5 13.6A7 7 0 0 1 14.5 4z"/><circle cx="5" cy="5" r=".7" fill="currentColor"/><circle cx="19.5" cy="8" r=".6" fill="currentColor"/>'),
    'linea-tiempo': sv('<path d="M3 12h18"/><circle cx="6" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="18" cy="12" r="1.6" fill="currentColor"/><path d="M6 8V5M12 8V4M18 8V6M6 16v3M12 16v2M18 16v3"/>'),
    'clasifica': sv('<rect x="3" y="12" width="5" height="8" rx="1"/><rect x="9.5" y="12" width="5" height="8" rx="1"/><rect x="16" y="12" width="5" height="8" rx="1"/><path d="M12 3v6M9.5 6.5 12 9l2.5-2.5"/>'),
    'estaciones': sv('<circle cx="7" cy="12" r="3"/><path d="M7 5.5v1.5M7 17v1.5M1.8 12h1.5M10.7 12h1.5"/><circle cx="17.5" cy="12" r="3.6"/><path d="M16 7.5l3 9"/>'),
    'eclipses': sv('<circle cx="10" cy="12" r="6.5"/><circle cx="14.5" cy="12" r="5" fill="currentColor" opacity=".35"/>')
  }
  /* color de cada juego: tonos pastel que casan con el azul noche de la web */
  const COLOR = { 'que-objeto': ['#b48cff', '#ff9ec4'], 'verdadero': ['#5fd3c6', '#8ab4ff'], 'donde-esta': ['#f8d874', '#ff9a6b'], 'orbitas': ['#6fc3ff', '#9a8cff'],
    'distancias': ['#ff9a6b', '#ff7eb6'], 'parejas': ['#ff7eb6', '#b48cff'], 'puzle': ['#7be0a6', '#6fc3ff'], 'portada': ['#8ab4ff', '#ff9ec4'],
    'sistema-solar': ['#ffc46b', '#8ab4ff'], 'fases-luna': ['#c9cfee', '#9a8cff'], 'linea-tiempo': ['#ff9a6b', '#f8d874'], 'clasifica': ['#7be0a6', '#f8d874'], 'estaciones': ['#6fc3ff', '#7be0a6'], 'eclipses': ['#ffb3cc', '#b48cff'] }
  const colores = id => { const c = COLOR[id] || COLOR.portada; return `--a:${c[0]};--b:${c[1]}` }
  function tema(id) { const c = COLOR[id] || COLOR.portada; document.documentElement.style.setProperty('--a', c[0]); document.documentElement.style.setProperty('--b', c[1]); document.documentElement.dataset.juego = id }

  /* lluvia de estrellas al acertar (no se lanza si se ha pedido reducir el movimiento) */
  function fiesta(origen, mucho) {
    sonido(mucho ? 'fin' : 'bien')
    if (reduce) return
    const cv = document.createElement('canvas'), dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight
    cv.width = W * dpr; cv.height = H * dpr; cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:50'
    document.body.append(cv); const x = cv.getContext('2d'); x.scale(dpr, dpr)
    const cs = getComputedStyle(document.documentElement), pal = [cs.getPropertyValue('--a').trim() || '#8ab4ff', cs.getPropertyValue('--b').trim() || '#ff9ec4', '#f8d874', '#ffffff', '#b9c9ff']
    let ox = W / 2, oy = H / 3
    if (origen && origen.getBoundingClientRect) { const r = origen.getBoundingClientRect(); ox = r.left + r.width / 2; oy = r.top + r.height / 2 }
    else if (origen && isFinite(origen.x) && isFinite(origen.y)) { ox = origen.x; oy = origen.y }
    const N = mucho ? 140 : 60, P = []
    for (let i = 0; i < N; i++) { const a = Math.random() * Math.PI * 2, v = (mucho ? 5 : 3.2) + Math.random() * (mucho ? 7 : 4); P.push({ x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (mucho ? 4 : 2.5), r: 2 + Math.random() * 3.5, c: pal[i % pal.length], g: Math.random() < .5, rot: Math.random() * 6, vr: (Math.random() - .5) * .3 }) }
    const estrella = (r) => { x.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? r * .45 : r, an = k * Math.PI / 5; x.lineTo(Math.cos(an) * rr, Math.sin(an) * rr) } x.closePath(); x.fill() }
    const t0 = performance.now(), dur = mucho ? 2200 : 1400
    const paso = now => {
      const u = (now - t0) / dur; x.clearRect(0, 0, W, H)
      if (u >= 1) { cv.remove(); return }
      P.forEach(p => { p.vy += .18; p.vx *= .985; p.vy *= .985; p.x += p.vx; p.y += p.vy; p.rot += p.vr
        x.save(); x.globalAlpha = Math.max(0, 1 - u * u); x.fillStyle = p.c; x.translate(p.x, p.y); x.rotate(p.rot)
        if (p.g) { x.shadowColor = p.c; x.shadowBlur = 8; estrella(p.r * 1.6) } else { x.fillRect(-p.r / 2, -p.r, p.r, p.r * 2) } x.restore() })
      requestAnimationFrame(paso)
    }
    requestAnimationFrame(paso)
  }

  /* al fallar: lo elegido tiembla y de ahí cae un puñado de estrellitas apagadas y polvo gris, con un anillo que se deshace (suave, sin castigar) */
  function falla(origen) {
    sonido('mal')
    const els = origen ? (origen.getBoundingClientRect ? [origen] : origen.length != null ? [...origen] : []) : []
    els.forEach(e => { e.classList.remove('tiembla'); void e.offsetWidth; e.classList.add('tiembla'); setTimeout(() => e.classList.remove('tiembla'), 600) })
    if (reduce) return
    const cv = document.createElement('canvas'), dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight
    cv.width = W * dpr; cv.height = H * dpr; cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:50'
    document.body.append(cv); const x = cv.getContext('2d'); x.scale(dpr, dpr)
    const ko = getComputedStyle(document.documentElement).getPropertyValue('--ko').trim() || '#ff6b8b'
    const pal = [ko, '#8a90a8', '#5d6488', '#c3c8de', '#6b5a7a']
    let ox = W / 2, oy = H / 3
    const o0 = els[0] || origen
    if (o0 && o0.getBoundingClientRect) { const r = o0.getBoundingClientRect(); ox = r.left + r.width / 2; oy = r.top + r.height / 2 }
    else if (o0 && isFinite(o0.x) && isFinite(o0.y)) { ox = o0.x; oy = o0.y }
    const P = []
    for (let i = 0; i < 30; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.6, v = 1.5 + Math.random() * 3.2
      P.push({ x: ox + (Math.random() - .5) * 30, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 1.5 + Math.random() * 2.5, c: pal[i % pal.length], e: i % 3 === 0, rot: Math.random() * 6, vr: (Math.random() - .5) * .2,
        k: [...Array(6)].map(() => .6 + Math.random() * .5) }) }
    const estrella = r => { x.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? r * .45 : r, an = k * Math.PI / 5; x.lineTo(Math.cos(an) * rr, Math.sin(an) * rr) } x.closePath() }
    const roca = p => { x.beginPath(); p.k.forEach((f, k) => { const an = k * Math.PI / 3; x.lineTo(Math.cos(an) * p.r * f, Math.sin(an) * p.r * f) }); x.closePath() }
    const t0 = performance.now(), dur = 1100
    const paso = now => {
      const u = Math.max(0, (now - t0) / dur); x.clearRect(0, 0, W, H)   /* el primer fotograma puede llegar un instante antes que t0 */
      if (u >= 1) { cv.remove(); return }
      /* anillo que se abre y se apaga */
      if (u < .45) { const q = u / .45; x.save(); x.globalAlpha = (1 - q) * .55; x.strokeStyle = ko; x.lineWidth = 2.5 * (1 - q) + .5; x.beginPath(); x.arc(ox, oy, 14 + q * 46, 0, Math.PI * 2); x.stroke(); x.restore() }
      P.forEach(p => { p.vy += .22; p.vx *= .97; p.x += p.vx; p.y += p.vy; p.rot += p.vr
        x.save(); x.globalAlpha = Math.max(0, 1 - u) * (p.e ? .9 : .75); x.translate(p.x, p.y); x.rotate(p.rot)
        if (p.e) { x.strokeStyle = p.c; x.lineWidth = 1.2; estrella(p.r * 1.5); x.stroke() } else { x.fillStyle = p.c; roca(p); x.fill() }
        x.restore() })
      requestAnimationFrame(paso)
    }
    requestAnimationFrame(paso)
  }

  /* ===== sonidos: acierto, error y final con medalla. Se crean en el momento (sin archivos) y se pueden silenciar ===== */
  let sonOn = true; try { sonOn = localStorage.getItem('vj-sonido') !== '0' } catch (e) { }
  let actx = null, ultimoSon = 0
  const nota = (f, t, d, vol, tipo, f2) => {
    const o = actx.createOscillator(), g = actx.createGain(), lp = actx.createBiquadFilter()
    o.type = tipo || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d * .8)
    lp.type = 'lowpass'; lp.frequency.value = 3800
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(0.0001, t + d)
    o.connect(lp); lp.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + d + .05)
  }
  function sonido(tipo) {
    if (!sonOn) return
    const ahora = performance.now(); if (ahora - ultimoSon < 150) return; ultimoSon = ahora   /* varios equipos a la vez: un solo sonido */
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)()
      if (actx.state === 'suspended') actx.resume()
      const t = actx.currentTime + .01
      if (tipo === 'bien') { nota(1046.5, t, .32, .11); nota(1568, t + .09, .5, .1); nota(3136, t + .1, .25, .025) }
      else if (tipo === 'mal') { nota(392, t, .2, .1, 'triangle', 370); nota(311, t + .16, .32, .1, 'triangle', 262) }
      else if (tipo === 'fin') { [523.3, 659.3, 784, 1046.5].forEach((f, i) => nota(f, t + i * .11, i === 3 ? .8 : .3, .09)); nota(2093, t + .33, .5, .025) }
    } catch (e) { }
  }

  /* ===== música de fondo: un bucle tranquilo de «arcade espacial» (acordes, arpegio, bajo y destellos), muy bajito.
     Se hace en el momento con Web Audio (sin archivos), empieza con el primer toque o tecla (los navegadores no dejan
     que suene antes) y se para con el mismo botón que los sonidos, al cambiar de pestaña o al salir de la página ===== */
  const musica = (() => {
    const BPM = 96, CORCHEA = 60 / BPM / 2
    /* La menor · Fa · Do · Sol, en notas MIDI */
    const ACORDES = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
    const ARP = [0, 1, 2, 3, 2, 1, 3, 1]
    const hz = m => 440 * Math.pow(2, (m - 69) / 12)
    let master = null, filtro = null, reloj = 0, prox = 0, paso = 0, suena = false
    const tono = (f, t, d, vol, tipo, ataque) => {
      const o = actx.createOscillator(), g = actx.createGain()
      o.type = tipo; o.frequency.setValueAtTime(f, t)
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (ataque || .02)); g.gain.exponentialRampToValueAtTime(0.0001, t + d)
      o.connect(g); g.connect(filtro); o.start(t); o.stop(t + d + .05)
    }
    const programa = t => {
      const ac = ACORDES[Math.floor(paso / 16) % ACORDES.length], notas = ac.concat(ac[0] + 12)
      tono(hz(notas[ARP[paso % 8]] + 12), t, CORCHEA * .95, .05, 'triangle')                              /* arpegio */
      if (paso % 4 === 0) tono(hz(ac[0] - 24), t, CORCHEA * 3.8, .11, 'sine', .03)                        /* bajo */
      if (paso % 16 === 0) ac.forEach(n => tono(hz(n), t, CORCHEA * 16, .028, 'sine', 1.2))              /* acorde de fondo */
      if (Math.random() < .1) tono(hz(ac[Math.floor(Math.random() * 3)] + 36), t, .6, .018, 'sine', .005) /* destello */
    }
    const bucle = () => { while (prox < actx.currentTime + .25) { programa(prox); prox += CORCHEA; paso++ } }
    function empieza() {
      if (suena || !sonOn || document.hidden) return
      try {
        if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)()
        if (actx.state === 'suspended') actx.resume()
        filtro = actx.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 2200
        master = actx.createGain(); master.gain.setValueAtTime(0.0001, actx.currentTime); master.gain.exponentialRampToValueAtTime(.55, actx.currentTime + 2)
        filtro.connect(master); master.connect(actx.destination)
        prox = actx.currentTime + .1; suena = true; reloj = setInterval(bucle, 60); bucle()
      } catch (e) { }
    }
    function para(rapido) {
      if (!suena) return
      suena = false; clearInterval(reloj)
      try { const m = master, t = actx.currentTime; m.gain.cancelScheduledValues(t); m.gain.setValueAtTime(Math.max(.0001, m.gain.value), t); m.gain.exponentialRampToValueAtTime(.0001, t + (rapido ? .2 : .8)); setTimeout(() => { try { m.disconnect() } catch (e) { } }, 1200) } catch (e) { }
    }
    /* el primer toque o tecla de la página la pone en marcha */
    const primera = () => { empieza(); removeEventListener('pointerdown', primera); removeEventListener('keydown', primera) }
    addEventListener('pointerdown', primera); addEventListener('keydown', primera)
    document.addEventListener('visibilitychange', () => { if (document.hidden) para(true); else empieza() })
    addEventListener('pagehide', () => para(true))
    return { empieza, para }
  })()
  const ICO_SON = on => on
    ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>'
    : '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>'
  const pintaSon = b => { b.innerHTML = ICO_SON(sonOn); b.classList.toggle('mudo', !sonOn); b.setAttribute('aria-pressed', String(!sonOn)); const t = T(sonOn ? 'Silenciar la música y los sonidos' : 'Activar la música y los sonidos'); b.title = t; b.setAttribute('aria-label', t) }

  /* ordenados por temas: el universo y el sistema solar, la Tierra y la Luna, la exploración del espacio y el futuro de la Tierra; al final, los de memoria e ingenio */
  const JUEGOS = [
    ['que-objeto', '¿Qué objeto es?', 'Te enseño una foto del Atlas y adivinas qué es: ¿estrella, planeta, galaxia, nebulosa…?', ['Multijugador', 'Modo clase', '2 niveles']],
    ['verdadero', '¿Verdadero o falso?', 'Te cuento algo sobre un objeto del cielo. ¿Es verdad o me lo estoy inventando?', ['Multijugador', 'Modo clase']],
    ['donde-esta', '¿En qué constelación está?', 'Cada objeto del Atlas está en una constelación. ¿Sabes en cuál?', ['Multijugador', 'Modo clase']],
    ['sistema-solar', 'Ordena el sistema solar', 'Coloca los planetas por su distancia al Sol o por su tamaño.', ['2 modos']],
    ['distancias', 'Del más cercano al más lejano', 'Ordena los objetos según lo lejos que están de nosotros. ¡Hay sorpresas!', ['Para jugar solo/a']],
    ['estaciones', 'Día, noche y estaciones', 'Gira la Tierra y muévela alrededor del Sol para entender el día, la noche y las estaciones.', ['Simulador']],
    ['fases-luna', 'Las fases de la Luna', 'Ordena las fases de la Luna, noche tras noche.', ['2 niveles']],
    ['eclipses', 'Eclipses y mareas', 'Mueve la Luna para ver sus fases, provocar eclipses y descubrir las mareas.', ['Simulador']],
    ['orbitas', 'Satélites y órbitas', 'La Estación Espacial, el GPS, Meteosat… ¿a qué altura da vueltas cada uno?', ['Multijugador', 'Modo clase']],
    ['linea-tiempo', 'Línea del tiempo espacial', 'Del Sputnik a Perseverance: ordena los grandes momentos de la exploración del espacio.', ['2 niveles']],
    ['clasifica', '¿Dónde va cada uno?', 'Lleva cada tarjeta a su caja: astros, contaminación y cambio climático.', ['3 retos']],
    ['parejas', 'Parejas', 'Da la vuelta a las cartas y empareja cada foto con su nombre.', ['3 tamaños']],
    ['puzle', 'Puzle', 'Recompón las fotos del Atlas pieza a pieza.', ['3 tamaños']]
  ]

  /* progreso en este navegador (sin cuentas) */
  const KEY = 'vc-juegos'
  const leer = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') } catch (e) { return {} } }
  const marca = {
    get: k => leer()[k],
    /* guarda si mejora; menor=true cuando menos es mejor (movimientos, tiempo). Devuelve true si es récord */
    pon(k, v, menor) {
      const o = leer(), a = o[k]
      if (a == null || (menor ? v < a : v > a)) { o[k] = v; try { localStorage.setItem(KEY, JSON.stringify(o)) } catch (e) { } return a != null || true }
      return false
    },
    todas: leer
  }

  /* fondo: estrellas que titilan y, de vez en cuando, una estrella fugaz */
  function cielo() {
    if ($('#cielo')) return
    const c = document.createElement('div'); c.id = 'cielo'; c.setAttribute('aria-hidden', 'true')
    let s = 77; const r = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
    let h = ''
    /* las mismas estrellas que el fondo de la Guía (misma fórmula y misma semilla): al cambiar de sección no se nota el salto */
    for (let i = 0; i < 120; i++) {
      const sz = (.8 + r() * 1.5).toFixed(1), tw = r() < .45
      h += '<i' + (tw ? ' class="tw"' : '') + ' style="left:' + (r() * 100).toFixed(1) + '%;top:' + (r() * 100).toFixed(1) + '%;width:' + sz + 'px;height:' + sz + 'px;' +
        (tw ? '--t:' + (3.5 + r() * 6).toFixed(1) + 's;--dl:-' + (r() * 9).toFixed(1) + 's;--o:' + (.5 + r() * .5).toFixed(2) : 'opacity:' + (.15 + r() * .4).toFixed(2)) +
        (r() < .2 ? ';background:#ffe9c4' : '') + '"></i>'
    }
    /* estrellas que van y vienen: aparecen poco a poco, brillan y se apagan, cada una a su ritmo */
    const r2 = () => Math.random()
    for (let i = 0; i < 45; i++) {
      const sz = (1 + r2() * 1.8).toFixed(1)
      h += '<i class="vv" style="left:' + (r2() * 100).toFixed(1) + '%;top:' + (r2() * 100).toFixed(1) + '%;width:' + sz + 'px;height:' + sz + 'px;--t:' + (6 + r2() * 10).toFixed(1) + 's;--dl:-' + (r2() * 16).toFixed(1) + 's' + (r2() < .25 ? ';background:#ffe9c4' : r2() < .2 ? ';background:#c9d8ff' : '') + '"></i>'
    }
    c.innerHTML = h + '<b></b><b></b>'
    document.body.prepend(c)
    if (reduce) return
    const fs = [...c.querySelectorAll('b')]
    /* estrellas fugaces: una cada pocos segundos, en dirección y largo distintos; a veces, dos casi seguidas */
    const lanza = f => {
      f.classList.remove('va'); void f.offsetWidth
      const ang = 18 + Math.random() * 30, largo = 90 + Math.random() * 120
      f.style.left = (2 + Math.random() * 70) + '%'; f.style.top = (2 + Math.random() * 45) + '%'
      f.style.width = largo + 'px'; f.style.rotate = ang + 'deg'
      f.style.setProperty('--dx', (Math.cos(ang * Math.PI / 180) * (220 + largo)).toFixed(0) + 'px')
      f.style.setProperty('--dy', (Math.sin(ang * Math.PI / 180) * (220 + largo)).toFixed(0) + 'px')
      f.style.setProperty('--dur', (.7 + Math.random() * .7).toFixed(2) + 's')
      f.classList.add('va')
    }
    const fugaz = () => {
      lanza(fs[0]); if (Math.random() < .25) setTimeout(() => lanza(fs[1]), 350 + Math.random() * 500)
      setTimeout(fugaz, 4500 + Math.random() * 7000)
    }
    setTimeout(fugaz, 2000)
  }

  /* cabecera de la web (como en la Guía): menú de páginas, título y subtítulo; a la derecha, Vero, el idioma y el logo */
  function cabecera() {
    let c = document.getElementById('cab'); if (c) return c
    c = document.createElement('header'); c.id = 'cab'
    /* la portada de los juegos va sin flecha, como el Atlas, la Guía y la Bitácora; dentro de un juego, la flecha vuelve a la lista */
    const D = document.documentElement.dataset.juego, portada = D === 'portada' || D === 'eclipse'; if (portada) c.classList.add('sin-atras')
    const aqui = k => (D === k || (k === 'juegos' && D !== 'profes' && D !== 'eclipse')) ? ' aria-current="page"' : ''   /* sección marcada en el menú */
    c.innerHTML = '<div id="menu-wrap"><button id="menu-toggle" type="button" aria-label="Abrir menú de páginas" aria-expanded="false" aria-controls="page-menu"><span class="menu-lines" aria-hidden="true"><span class="menu-line"></span><span class="menu-line"></span><span class="menu-line"></span></span></button>' +
      '<nav id="page-menu" aria-label="' + T('Páginas de Vero Cosmos') + '"><a href="' + ruta('principal') + '"><span>Principal</span><svg class="map-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7"/><path d="M5 9v12h14V9M9 21v-7h6v7"/></svg></a><div class="pm-sec" role="presentation">Herramientas destacadas</div><a href="' + ruta('atlas') + '"><span>Atlas</span><svg class="map-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/></svg></a><a href="' + ruta('guide') + '"><span>Guía Astronómica</span><svg class="map-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg></a><div class="pm-sec" role="presentation">Ágora</div><a href="' + ruta('log') + '"><span>Bitácora del Cielo</span><svg class="map-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 8.6C10.2 7 7.9 6.4 5.8 6.7 4.3 10 3 14.2 2.2 18.4c3.6-.9 7.1-.3 9.8 1.8 2.7-2.1 6.2-2.7 9.8-1.8-.8-4.2-2.1-8.4-3.6-11.7-2.1-.3-4.4.3-6.2 1.9z"/><path d="M12 8.6v11.6"/><g stroke-width="1.15"><path d="M6.6 9.2c1.4-.1 2.8.3 4 1M13.4 10.2c1.2-.7 2.6-1.1 4-1"/><ellipse cx="8" cy="12.7" rx="1.25" ry="1.05"/><ellipse cx="8" cy="12.7" rx="2.3" ry=".58" transform="rotate(-12 8 12.7)"/><path d="M4.3 15.4c2.2-.4 4.3-.1 6.3 1M3.6 17.4c1.7-.3 3.3-.1 4.9.5"/><path d="M16.1 14.1a1.15 1.15 0 1 1-.9-2 .88.88 0 0 0 .9 2z"/><path d="m18.4 11.7.28.7.7.28-.7.28-.28.7-.28-.7-.7-.28.7-.28z"/><path d="M13.4 16.4c2-1.1 4.1-1.4 6.3-1M15.5 17.9c1.6-.6 3.2-.8 4.9-.5"/></g></svg></a><a href="' + ruta('eclipse') + '"' + aqui('eclipse') + '><span>Eclipse de 2027</span><svg class="map-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 7a5 5 0 0 1 0 10 6.6 6.6 0 0 0 0-10z" fill="currentColor"/><path d="M12 2.2v1.6M12 20.2v1.6M2.2 12h1.6M20.2 12h1.6M5.1 5.1l1.1 1.1M17.8 17.8l1.1 1.1M5.1 18.9l1.1-1.1M17.8 6.2l1.1-1.1"/></svg></a><div class="pm-sec" role="presentation">Educación</div><a href="' + juegoUrl() + '"' + aqui('juegos') + '><span>Juegos interestelares</span><svg class="map-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 8h10a4 4 0 0 1 4 4v1.5a3.5 3.5 0 0 1-6.2 2.2L14 14.5h-4l-.8 1.2A3.5 3.5 0 0 1 3 13.5V12a4 4 0 0 1 4-4z"/><path d="M7.5 11v3M6 12.5h3"/><circle cx="15.5" cy="11.5" r=".6" fill="currentColor"/><circle cx="17.5" cy="13.3" r=".6" fill="currentColor"/><path d="m12 3.2.5 1.3 1.3.5-1.3.5-.5 1.3-.5-1.3-1.3-.5 1.3-.5z"/></svg></a><a href="' + juegoUrl('profes') + '"' + aqui('profes') + '><span>Para profes</span><svg class="map-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M7 8.5h6M7 11.5h10"/></svg></a></nav></div>' +
      (portada ? '' : '<a id="atras" href="' + juegoUrl() + '" aria-label="Volver" title="Volver"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></a>') +
      '<div class="tt" data-no-i18n><h1></h1><span class="sub"></span></div><div class="der" data-no-i18n></div>' +
      '<a id="logo-btn" href="' + ruta('about') + '" aria-label="¿Quiénes somos?" title="¿Quiénes somos?"><img src="/static/logo.png" alt=""></a>'
    document.body.prepend(c)
    {
      const bs = document.createElement('button'); bs.type = 'button'; bs.id = 'sonido'; pintaSon(bs)
      bs.addEventListener('click', () => { sonOn = !sonOn; try { localStorage.setItem('vj-sonido', sonOn ? '1' : '0') } catch (e) { } pintaSon(bs); bs.classList.remove('pulso'); void bs.offsetWidth; bs.classList.add('pulso'); if (sonOn) { sonido('bien'); musica.empieza() } else musica.para() })
      c.append(bs); document.body.classList.add('con-sonido')
    }
    const t = c.querySelector('#menu-toggle'), m = c.querySelector('#page-menu')
    const pon = o => { m.classList.toggle('open', o); t.setAttribute('aria-expanded', String(o)); t.setAttribute('aria-label', o ? 'Cerrar menú de páginas' : 'Abrir menú de páginas') }
    t.addEventListener('click', () => pon(!m.classList.contains('open')))
    document.addEventListener('pointerdown', e => { if (!c.querySelector('#menu-wrap').contains(e.target)) pon(false) })
    document.addEventListener('keydown', e => { if (e.key === 'Escape') pon(false) })
    return c
  }
  /* pone el título, el subtítulo y los botones de la pantalla en la cabecera (no devuelve nada que pintar) */
  /* transiciones: al cambiar una opción (nivel, modo, equipos...) la pantalla se vuelve a pintar sin la animación de entrada
     y solo el botón elegido da un pequeño «pulso» */
  let suave = false, pulso = null
  const suavemente = sel => { suave = true; pulso = sel || null }
  const entradaPantalla = () => {
    const app = document.getElementById('app'); if (!app) return
    app.classList.toggle('quieto', suave)
    if (pulso) { const s = pulso; setTimeout(() => { const e = app.querySelector(s); if (e) { e.classList.remove('pulso'); void e.offsetWidth; e.classList.add('pulso') } }, 0) }
    suave = false; pulso = null
  }
  /* al salir hacia otra página (otro juego, la portada de juegos o la web), la página se funde antes de cambiar */
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey) return
    if (a.target === '_blank' || a.hasAttribute('download') || a.getAttribute('href').startsWith('#') || reduce) return
    let u; try { u = new URL(a.href, location.href) } catch (er) { return } if (u.origin !== location.origin) return
    e.preventDefault(); document.body.classList.add('saliendo'); setTimeout(() => { location.href = u.href }, 230)
  })
  addEventListener('pageshow', ev => { if (ev.persisted) document.body.classList.remove('saliendo') })
  /* pantalla de inicio: si la columna derecha no cabe, se quita «Cómo se juega» (el bocadillo de Vero ya lo cuenta) */
  const ajustaIntro = () => {
    /* pantalla de resultado: si la tarjeta no cabe, primero se quita «Otros juegos»; si aún no cabe, la tarjeta se desplaza (nunca se corta) */
    const fr = document.querySelector('.fin-res')
    if (fr) {
      const f2 = fr.closest('.fin2'); fr.classList.remove('apretado'); if (f2) f2.classList.remove('apretado2')
      if (fr.scrollHeight > fr.clientHeight + 1) fr.classList.add('apretado')
      /* en el móvil, si sigue sin caber, Vero celebrando se hace más pequeña para dejar sitio */
      if (f2 && fr.scrollHeight > fr.clientHeight + 1) f2.classList.add('apretado2')
    }
    const d = document.querySelector('.intro-der'); if (!d) return
    d.classList.remove('apretado')
    const hijos = [...d.children].filter(e => e.offsetParent), gap = parseFloat(getComputedStyle(d).rowGap) || 0
    const alto = hijos.reduce((s, e) => s + e.offsetHeight, 0) + gap * Math.max(0, hijos.length - 1)
    if (alto > d.clientHeight + 1) d.classList.add('apretado')
  }
  /* que ninguna pantalla de ningún juego necesite desplazarse: se prueba de menos a más recorte (cp1…cp5) hasta que cabe.
     Se vuelve a mirar cada vez que cambia lo que hay en pantalla y al cambiar el tamaño de la ventana (la portada de juegos tiene el suyo) */
  const CORTES = ['cp1', 'cp2', 'cp3', 'cp4', 'cp5']
  /* móvil (o móvil tumbado): el reparto de la pantalla lo decide comun.css en su bloque «MÓVIL» */
  const movil = () => innerWidth <= 760 || innerHeight <= 480
  /* pregunta contestada en el móvil: se prueba la foto arriba y, si al lado de la pregunta sale más grande, se pone al lado */
  const ajustaPar = () => {
    const j = document.querySelector('.juego'); if (!j) return
    j.classList.remove('par'); j.style.gridTemplateColumns = ''; if (!j.querySelector('.lado.hecho') || innerWidth > 760 || innerHeight <= 480) return
    const a = document.getElementById('app'), m = j.querySelector('.marco'), lado = () => Math.min(m.clientWidth, m.clientHeight)
    const arriba = a.scrollHeight > a.clientHeight + 1 ? 0 : lado()
    j.classList.add('par')
    /* si sobra alto entre las respuestas y la explicación, la foto se ensancha a costa de las respuestas mientras todo siga cabiendo */
    const H0 = a.scrollHeight, borde = j.getBoundingClientRect().right + 1, bien = () => a.scrollHeight <= Math.max(H0, a.clientHeight) && [...j.querySelectorAll('.preg,.frase,.op')].every(e => e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().right <= borde)
    let mejor = '', l = lado()
    if (!bien()) for (const p of [41, 38, 35]) { mejor = j.style.gridTemplateColumns = `minmax(0,${p}fr) minmax(0,${100 - p}fr)`; if (bien()) { l = lado(); break } }   /* una respuesta con una palabra muy larga no cabía a lo ancho */
    else for (const p of [47, 50, 53, 56]) { j.style.gridTemplateColumns = `minmax(0,${p}fr) minmax(0,${100 - p}fr)`; if (lado() > l + 3 && bien()) { l = lado(); mejor = j.style.gridTemplateColumns } }
    j.style.gridTemplateColumns = mejor
    if (arriba >= lado()) { j.classList.remove('par'); j.style.gridTemplateColumns = '' }
  }
  /* juegos de ordenar en el móvil: el reparto en filas y columnas que deja las tarjetas (de imagen cuadrada) más grandes. El texto de debajo ocupa
     más líneas cuanto más estrecha es la tarjeta, así que se mide con cada reparto. Y un alto mínimo, para que la explicación nunca las aplaste */
  const rejilla = (mesa, sel) => {
    const cs = [...mesa.children], n = cs.length, gp = 8, W = mesa.clientWidth
    /* seis tarjetas corregidas no caben en una fila: dos filas de tres, con el dibujo a la izquierda y la corrección a la derecha */
    const echada = mesa.classList.contains('hecho') && (n === 5 || n === 6) && W <= 500 && (innerHeight < 800 || !!mesa.closest('.cp1')); mesa.classList.toggle('echada', echada)
    if (echada) { mesa.style.gap = '6px'; mesa.style.minHeight = ''; mesa.style.gridTemplateColumns = 'repeat(3, minmax(0, 1fr))'; mesa.style.minHeight = mesa.scrollHeight + 'px'; return }
    const pon = (c, l) => { mesa.style.gridTemplateColumns = `repeat(${c}, ${l}px)`; mesa.classList.toggle('chica', l < (movil() && innerWidth > innerHeight ? 104 : 92)) }
    const pie = (c, l) => { pon(c, l); return Math.max(...cs.map(e => e.offsetHeight - e.querySelector(sel).offsetHeight)) }
    mesa.style.gap = gp + 'px'
    const c0 = n <= 4 ? (mesa.classList.contains('hecho') || W > 500 ? n : 2) : n <= 6 && W <= 500 ? 3 : n <= 6 ? n : W > 500 ? n : 4
    const r0 = Math.ceil(n / c0), l0 = Math.floor(Math.min((W - (c0 - 1) * gp) / c0, 92 - 7 * CORTES.filter(k => mesa.closest('.' + k)).length))
    mesa.style.minHeight = r0 * (l0 + pie(c0, l0)) + (r0 - 1) * gp + 'px'
    const H = mesa.clientHeight; let mejor = { c: c0, l: 0 }
    for (let c = 1; c <= n; c++) {
      const r = Math.ceil(n / c), w = Math.floor((W - (c - 1) * gp) / c); if (w < 50) break
      let l = Math.min(w, 230)
      for (let k = 0; k < 4; k++) { const q = Math.floor(Math.min(w, 230, (H - (r - 1) * gp) / r - pie(c, l))); if (q >= l) break; l = q; if (l < 50) break }
      if (l > mejor.l) mejor = { c, l }
    }
    pon(mejor.c, Math.max(50, mejor.l || l0))
  }
  /* en el modo por equipos, el centro recorta lo que no cabe en vez de desplazar la pantalla: también se mira */
  const cabe = a => { const c = movil() && a.querySelector('.escena .centro'); return a.scrollHeight <= a.clientHeight + 1 && !(c && c.scrollHeight > c.clientHeight + 1) }
  const cabePantalla = () => {
    const a = document.getElementById('app'); if (!a || ['portada', 'profes', 'eclipse'].includes(document.documentElement.dataset.juego)) return   /* la portada tiene su ajuste; las otras dos son para leer y se desplazan */
    a.classList.remove(...CORTES); ajustaPar(); if (movil() && VJ.alCaber) VJ.alCaber()
    for (const k of CORTES) { if (cabe(a)) break; a.classList.add(k); if (movil() && VJ.alCaber) VJ.alCaber() }
    if (movil()) ajustaPar()
  }
  let cabeT = 0, cabeT2 = 0
  const pideCabe = () => { if (movil()) cabePantalla(); clearTimeout(cabeT); clearTimeout(cabeT2); cabeT = setTimeout(cabePantalla, 60); cabeT2 = setTimeout(cabePantalla, 950) }   /* otra vez al acabar las animaciones de entrada */
  addEventListener('DOMContentLoaded', () => { const a = document.getElementById('app'); if (a && movil()) {
    pideCabe(); a.addEventListener('click', pideCabe)
    /* con la conexión lenta, una imagen que llega tarde (Vero en su bocadillo) estrecha el texto y añade líneas: se vuelve a mirar, una vez por fotograma */
    let pend = 0; a.addEventListener('load', e => { if (e.target.tagName === 'IMG' && !pend) pend = requestAnimationFrame(() => { pend = 0; ajustaIntro(); cabePantalla() }) }, true)
  } if (a) new MutationObserver(m => { if (m.some(x => x.type === 'childList')) pideCabe() }).observe(a, { childList: true, subtree: true }) })
  /* si la letra termina de cargar después de la primera medida, los textos cambian de tamaño: se vuelve a mirar */
  if (document.fonts) { const f = () => { if (movil()) pideCabe() }; document.fonts.ready.then(f); document.fonts.addEventListener('loadingdone', f) }
  addEventListener('resize', () => { clearTimeout(ajustaIntro.t); ajustaIntro.t = setTimeout(() => { ajustaIntro(); cabePantalla() }, 120) })
  const barra = (etq, titulo, der) => { entradaPantalla(); setTimeout(ajustaIntro, 0); setTimeout(() => { ajustaIntro(); if (movil()) cabePantalla() }, 400); const c = cabecera(); c.querySelector('h1').innerHTML = titulo; c.querySelector('.sub').innerHTML = etq || ''; c.querySelector('.der').innerHTML = der || ''; requestAnimationFrame(() => { const d = c.querySelector('.der'); c.style.setProperty('--derw', (d.offsetWidth ? d.offsetWidth + 12 : 0) + 'px') }); document.title = c.querySelector('h1').textContent + ' · Vero Cosmos'; return '' }
  /* al cambiar de idioma con la bandera, la página se vuelve a cargar ya en el idioma nuevo */
  addEventListener('vc-lang', () => location.reload())
  const volverJuegos = '<a class="btn peq volver" href="' + juegoUrl() + '">' + T('← Juegos') + '</a>'
  const vero = (cara, html, quien) => `<div class="vero"><img src="${VERO(cara)}" alt=""><div class="boca">${quien === false ? '' : `<div class="quien">${quien || 'Vero'}</div>`}${html}</div></div>`
  const tarjeta = (j, mini) => { const [id, t, d, tags] = j, m = mejorTxt(id); return `<a class="tj${mini ? ' mini' : ''}" href="${juegoUrl(id)}" style="${colores(id)}"><span class="deco" aria-hidden="true">${ICO[id]}</span><span class="ic">${ICO[id]}</span><span><h2>${T(t)}</h2>${mini ? '' : `<p>${T(d)}</p><span class="tags">${tags.map(x => `<span>${T(x)}</span>`).join('')}${m ? `<span class="m">${m}</span>` : ''}</span>`}</span></a>` }
  /* resumen de la mejor marca de cada juego para la portada */
  function mejorTxt(id) {
    const o = leer(), ks = Object.keys(o).filter(k => k.split(':')[0] === id); if (!ks.length) return ''
    if (id === 'parejas' || id === 'puzle') return T('✓ Completado')
    const best = Math.max(...ks.map(k => o[k] / (+k.split(':')[2] || 10)))
    const md = MEDALLA(best); return md ? md[1] + T('Medalla de ' + md[0]) : T('Jugado')
  }
  /* pantalla final: o = { etq, img (Vero), med (html), grande, msg, extra, repaso: [{ img, t, ok, href }], botones, id } */
  function pantallaFin(o) {
    const rep = (o.repaso || []).filter(r => r && (r.img || r.t))
    return `<div class="fin2 llena"><div class="panel fin-esc"><div class="escenario"><span class="rayos" aria-hidden="true"></span><span class="aro" aria-hidden="true"></span><img src="${o.img}" alt=""></div></div>
      <div class="panel fin-res fin"><div class="etq">${o.etq || T('Resultado')}</div>
        <div class="marcador-fin">${o.med || ''}<div class="grande">${o.grande}</div></div>
        ${o.msg ? `<p class="mut">${o.msg}</p>` : ''}${o.extra || ''}
        ${rep.length ? `<div class="repaso"><div class="etq">${T('Repaso de la ronda')}</div><div class="rgrid" style="--c:${rep.length <= 6 ? rep.length : Math.ceil(rep.length / 2)}">${rep.map((r, n) => {
          const cls = r.ok === true ? ' ok' : r.ok === false ? ' ko' : '', tag = r.href ? 'a' : 'span'
          return `<${tag} class="ri${cls}${r.img ? '' : ' txt'}"${r.href ? ` href="${esc(r.href)}" target="_blank" rel="noopener"` : ''} title="${esc(r.t || '')}">${r.img ? `<img src="${esc(r.img)}" alt="${esc(r.t || '')}" loading="lazy">` : `<span class="nom">${esc(r.t || '')}</span><span class="num">${n + 1}</span>`}${cls ? `<i>${r.ok ? '✓' : '✗'}</i>` : ''}</${tag}>`
        }).join('')}</div></div>` : ''}
        <div class="modos" style="justify-content:center">${o.botones}<a class="btn" href="${juegoUrl()}">${T('← Volver a Juegos')}</a></div>${o.sinOtros ? '' : otros(o.id)}</div></div>`
  }
  const otros = id => `<div class="etq otros-etq" style="margin-top:10px">${T('Otros juegos')}</div><div class="otros">${mezcla(JUEGOS.filter(j => j[0] !== id)).slice(0, 3).map(j => tarjeta(j, true)).join('')}</div>`
  /* pantalla de inicio de un juego: portada visual + Vero a la izquierda; opciones, pasos y botón a la derecha */
  const pasos = l => l && l.length ? `<div class="panel pasos"><div class="etq">${T('Cómo se juega')}</div><ol>${l.map(t => `<li>${T(t)}</li>`).join('')}</ol></div>` : ''
  /* con portada: la portada ocupa toda la izquierda y Vero, más grande, saluda arriba a la derecha; sin portada, Vero va a la izquierda */
  const introPantalla = o => o.vis
    ? `<div class="intro llena"><div class="panel intro-izq solo-vis"><div class="intro-vis">${o.vis}</div></div><div class="intro-der"><div class="panel intro-vero">${o.vero.replace(/<img src="[^"]*"/, '<img src="/static/juegos/img/vero-consola.webp"')}</div>${o.der}</div></div>`
    : `<div class="intro llena"><div class="panel intro-izq"><div class="intro-vis"></div>${o.vero}</div><div class="intro-der">${o.der}</div></div>`
  /* portadas: mosaico de fotos con un rótulo grande encima */
  const mosaico = (fotos, encima) => `<div class="mosaico">${fotos.slice(0, 9).map((f, i) => `<img src="${f}" alt="" style="--i:${i}" loading="lazy">`).join('')}</div>${encima ? `<div class="vis-encima">${encima}</div>` : ''}`
  const seg = s => { s = Math.round(s); return s < 60 ? s + ' s' : (s / 60 | 0) + ' min ' + String(s % 60).padStart(2, '0') + ' s' }

  /*
   * Motor de preguntas. def = {
   *   id, titulo, intro (html de Vero), niveles: {clave:{t,d}} o null, clase: true/false,
   *   ronda(nivel) -> [{ visual, enunciado, opciones:[{v,t}], ok, explica(acierto|null) -> html, montar?(raiz), revelar?(raiz) }]
   * }
   */
  function quiz(def) {
    cielo(); tema(def.id)
    const app = $('#app')
    const niv = def.niveles ? Object.keys(def.niveles) : ['unico']
    /* modo: solo (un jugador), multi (2-4 personas en la misma pantalla) o clase (equipos, letra grande para proyector) */
    const cfg = { nivel: niv[0], modo: 'solo', clase: false, equipos: 2 }
    try { const u = JSON.parse(sessionStorage.getItem('vj-cfg-' + def.id) || 'null'); if (u) { if (niv.includes(u.nivel)) cfg.nivel = u.nivel; if (def.clase && ['solo', 'multi', 'clase'].includes(u.modo)) cfg.modo = u.modo; if ([2, 3, 4].includes(u.equipos)) cfg.equipos = u.equipos } } catch (e) { }
    cfg.clase = cfg.modo !== 'solo'
    const quien = k => cfg.modo === 'clase' ? T('Equipo {0}', T(EQ[k][0])) : T('Jugador/a {0}', k + 1)
    const corto = k => cfg.modo === 'clase' ? T(EQ[k][0]) : T('J{0}', k + 1)
    const proyector = on => document.documentElement.classList.toggle('proyector', !!on)
    let st = null
    const textoModo = () => T(cfg.modo === 'clase' ? 'Para proyectar en clase: cada equipo tiene su zona de color y la letra se ve en grande. Cada equipo elige su respuesta y, al mostrar la solución, se ve quién ha acertado.' : cfg.modo === 'multi' ? 'De 2 a 4 personas en la misma pantalla: cada una tiene su zona de color con las respuestas. Todas eligen y, al mostrar la solución, se ve quién ha acertado.' : 'Respondes tú y te explico la respuesta al momento.')
    const guardaCfg = () => { try { sessionStorage.setItem('vj-cfg-' + def.id, JSON.stringify(cfg)) } catch (e) { } }
    const clave = () => def.id + ':' + cfg.nivel + ':' + (st ? st.lista.length : 10)

    function inicio() {
      st = null; proyector(false)
      const o = leer()
      const nmax = def.cuantas || 10
      app.innerHTML = barra(T('Juegos interestelares'), T(def.titulo), '') + introPantalla({ vis: def.portada ? def.portada() : '', vero: vero('saluda', T(def.intro)), der:
        (def.niveles ? `<div class="niveles">${niv.map(k => { const v = def.niveles[k], m = o[def.id + ':' + k + ':' + nmax]; return `<button class="btn nivel${cfg.nivel === k ? ' on' : ''}" data-n="${k}"><b>${T(v.t)}</b><span class="mut">${T(v.d)}</span>${m != null ? `<span class="marca">${T('Tu mejor marca: {0} de {1}', m, nmax)} ${(MEDALLA(m / nmax) || [, ''])[1]}</span>` : ''}</button>` }).join('')}</div>` :
          (o[def.id + ':unico:' + nmax] != null ? `<p class="mut" style="margin:0">${T('Tu mejor marca:')} <b style="color:var(--y)">${T('{0} de {1}', o[def.id + ':unico:' + nmax], nmax)}</b> ${(MEDALLA(o[def.id + ':unico:' + nmax] / nmax) || [, ''])[1]}</p>` : '')) +
        (def.clase ? `<div class="panel"><div class="etq" style="margin-bottom:8px">${T('¿Cómo jugáis?')}</div><div class="modos">
          ${[['solo', 'Un jugador'], ['multi', 'Multijugador'], ['clase', 'Modo clase']].map(([m, t]) => `<button class="btn${cfg.modo === m ? ' on' : ''}" data-m="${m}">${T(t)}</button>`).join('')}
          <span class="modos plegable${cfg.clase ? ' abierto' : ''}" id="plegable"><span class="mut">${T(cfg.modo === 'clase' ? 'Equipos:' : 'Jugadores:')}</span>${[2, 3, 4].map(n => `<button class="btn peq${cfg.equipos === n ? ' on' : ''}" data-e="${n}">${n}</button>`).join('')}</span></div>
          <p class="mut modos-txt">${textoModo()}</p></div>` : '') +
        pasos(def.pasos) +
        `<div class="pie"><span class="modos"><button class="btn pri empezar" id="empezar">${T('Empezar · {0} preguntas', nmax)}</button></span></div>` })
      if (def.montarPortada) def.montarPortada($('.intro-vis', app))
      /* elegir una opción solo cambia lo necesario: no se vuelve a montar la pantalla (así no saltan la portada ni las fotos) */
      const pulsa = b => { b.classList.remove('pulso'); void b.offsetWidth; b.classList.add('pulso') }
      const marcaSolo = (sel, b) => { $$(sel, app).forEach(x => x.classList.toggle('on', x === b)); pulsa(b) }
      $$('[data-n]', app).forEach(b => b.onclick = () => { cfg.nivel = b.dataset.n; guardaCfg(); marcaSolo('[data-n]', b) })
      /* el cuadro «¿Cómo jugáis?» se estira o se encoge poco a poco cuando su texto cambia de alto */
      const estira = (el, h0) => {
        clearTimeout(el._estira); el.style.transition = 'none'; el.style.height = ''
        /* el alto final se mide en una copia invisible ya plegada o desplegada del todo (el selector aún se está moviendo) */
        const cp = el.cloneNode(true); cp.removeAttribute('id'); cp.classList.add('sin-mov'); cp.style.cssText = `position:absolute;visibility:hidden;pointer-events:none;left:0;top:0;width:${el.getBoundingClientRect().width}px;height:auto`
        el.parentNode.append(cp); const h1 = cp.offsetHeight; cp.remove()
        if (reduce || Math.abs(h1 - h0) < 1) { el.style.transition = ''; el.style.overflow = ''; return }
        el.style.height = h0 + 'px'; el.style.overflow = 'hidden'; void el.offsetHeight
        el.style.transition = 'height .45s cubic-bezier(.2,.8,.2,1)'; el.style.height = h1 + 'px'
        el._estira = setTimeout(() => { el.style.height = ''; el.style.transition = ''; el.style.overflow = ''; if (movil()) cabePantalla() }, 480)
      }
      $$('[data-m]', app).forEach(b => b.onclick = () => {
        const pan = b.closest('.panel'), h0 = pan ? pan.offsetHeight : 0
        cfg.modo = b.dataset.m; cfg.clase = cfg.modo !== 'solo'; guardaCfg(); marcaSolo('[data-m]', b)
        const pl = $('#plegable', app); if (pl) { pl.classList.toggle('abierto', cfg.clase); const et = pl.querySelector('.mut'); if (et && cfg.clase) et.textContent = T(cfg.modo === 'clase' ? 'Equipos:' : 'Jugadores:') }
        const tx = $('.modos-txt', app); if (tx) { tx.textContent = textoModo(); tx.style.animation = 'none'; void tx.offsetWidth; tx.style.animation = '' }
        if (pan) estira(pan, h0)
      })
      $$('[data-e]', app).forEach(b => b.onclick = () => { cfg.equipos = +b.dataset.e; guardaCfg(); marcaSolo('[data-e]', b) })
      $('#empezar').onclick = empezar
      window.scrollTo(0, 0)
    }

    function empezar() {
      const lista = def.ronda(cfg.nivel)
      st = { i: 0, lista, aciertos: 0, puntos: Array(cfg.equipos).fill(0), ya: false, elec: Array(cfg.equipos).fill(null), hist: [] }
      proyector(cfg.modo === 'clase')
      pregunta()
    }

    const cab = () => barra(`${def.niveles ? T(def.niveles[cfg.nivel].t) + ' · ' : ''}${T('pregunta {0} de {1}', st.i + 1, st.lista.length)}`, T(def.titulo),
      (cfg.clase ? EQ.slice(0, cfg.equipos).map((e, k) => `<span class="chip"><i style="background:${e[1]}"></i><span class="nm">${corto(k)} </span><b>${st.puntos[k]}</b></span>`).join('') : `<span class="chip">${T('Aciertos')} <b>${st.aciertos}</b></span>`) +
      '<button class="btn peq" id="salir">' + T('Salir') + '</button>') + `<div class="bar"><i style="width:${st.i / st.lista.length * 100}%"></i></div>`

    function pregunta() {
      const q = st.lista[st.i]
      st.ya = false; st.elec = Array(cfg.equipos).fill(null)
      if (!cfg.clase) {
        app.innerHTML = cab() + `<div class="juego llena"><div class="marco"><div class="visual" id="vis">${q.visual}</div></div>
          <div class="lado"><p class="preg">${q.enunciado}</p><div class="ops${q.opciones.some(x => x.icono) ? ' dib' : ''}">${q.opciones.map((x, k) => `<button class="btn op${x.icono ? ' con-ico' : ''}" data-v="${esc(x.v)}"><kbd>${k + 1}</kbd>${x.icono ? `<span class="ico">${x.icono}</span>` : ''}<span>${esc(x.t)}</span></button>`).join('')}</div><div id="expl"></div></div></div>`
        /* el confeti sale del punto donde se pulsa (con el teclado, del centro del botón) */
        $$('.op', app).forEach(b => b.onclick = e => responde(b.dataset.v, e && e.detail ? { x: e.clientX, y: e.clientY } : null))
      } else {
        const zona = k => { const e = EQ[k]; return `<section class="zona z${k}${q.opciones.length <= 2 ? ' pocas' : ''}" style="--c:${e[1]}" data-z="${k}"><h3><i></i>${quien(k)}<span class="pt">${st.puntos[k]}</span><small>${T(st.puntos[k] === 1 ? '{0} punto' : '{0} puntos', st.puntos[k])}</small></h3>
          <div class="zops">${q.opciones.map((x, j) => `<button class="zop" data-v="${esc(x.v)}" aria-label="${esc(x.t)}"><span class="zl">${'ABCD'[j]}</span><span class="zt">${x.icono ? `<span class="ico">${x.icono}</span>` : ''}${esc(x.t)}</span></button>`).join('')}</div></section>` }
        app.innerHTML = cab() + `<div class="escena llena${cfg.equipos === 2 ? ' e2' : ''}">
          ${EQ.slice(0, cfg.equipos).map((e, k) => zona(k)).join('')}
          <div class="centro"><div class="marco"><div class="visual" id="vis">${q.visual}</div></div><p class="preg">${q.enunciado}</p>${q.opciones.length > 2 ? `<ol class="leyenda">${q.opciones.map((x, j) => `<li data-v="${esc(x.v)}"><b>${'ABCD'[j]}</b>${x.icono ? `<span class="ico">${x.icono}</span>` : ''}${esc(x.t)}</li>`).join('')}</ol>` : ''}
          <div class="acc"><button class="btn pri" id="sol">${T('Mostrar la solución')}</button></div><div id="expl"></div></div></div>`
        $$('.zona', app).forEach(z => {
          const k = +z.dataset.z
          $$('.zop', z).forEach(b => b.onclick = () => { if (st.ya) return; st.elec[k] = st.elec[k] === b.dataset.v ? null : b.dataset.v; $$('.zop', z).forEach(x => x.classList.toggle('on', x.dataset.v === st.elec[k])) })
        })
        $('#sol').onclick = () => responde(null)
      }
      $('#salir').onclick = () => { if (st.i === 0 && !st.ya || confirm(T('¿Salir de la partida? Se perderán los puntos de esta ronda.'))) inicio() }
      if (q.montar) q.montar($('#vis'))
      window.scrollTo(0, 0)
    }

    function responde(v, donde) {
      if (st.ya) return; st.ya = true
      const q = st.lista[st.i], bien = String(q.ok)
      let ok = null
      if (!cfg.clase) {
        ok = v === bien; if (ok) { st.aciertos++; fiesta(donde || $$('.op', app).find(b => b.dataset.v === bien)) } else { const mia = $$('.op', app).find(b => b.dataset.v === v); setTimeout(() => falla(mia || donde), 0) }
        $$('.op', app).forEach(b => { b.disabled = true; if (b.dataset.v === bien) b.classList.add('ok'); else if (b.dataset.v === v) b.classList.add('ko') })
        $('.ops', app).classList.add('hecho'); $('.lado', app).classList.add('hecho')
        $('#cab .chip b').textContent = st.aciertos
      } else {
        $('#sol').parentNode.remove(); $('.escena', app).classList.add('revelada')
        $$('.leyenda li', app).forEach(li => li.classList.toggle('ok', li.dataset.v === bien))
        $$('.zona', app).forEach(z => {
          const k = +z.dataset.z, e = st.elec[k], acierta = e === bien
          if (acierta) { st.puntos[k]++; z.classList.add('gana') }
          $$('.zop', z).forEach(b => { b.disabled = true; if (b.dataset.v === bien) b.classList.add('ok'); else if (b.dataset.v === e) b.classList.add('ko') })
          $('h3 .pt', z).textContent = st.puntos[k]
          const r = $('h3 small', z); r.className = acierta ? 'bien' : 'mal'
          r.textContent = T(acierta ? '✓ ¡Acierto! +1' : e == null ? 'Sin respuesta' : '✗ Esta vez no')
        })
        $$('#cab .chip b').forEach((b, k) => b.textContent = st.puntos[k])
        /* el confeti sale de la respuesta acertada de cada equipo que acierta */
        $$('.zona.gana', app).forEach(z => fiesta($('.zop.ok', z) || z))
        /* y los equipos que han fallado ven caer su respuesta */
        $$('.zona:not(.gana)', app).forEach(z => { const k = $('.zop.ko', z); if (k) falla(k) })
      }
      { const im = (q.visual.match(/<img[^>]*src="([^"]+)"/) || [])[1]; st.hist.push({ img: q.mini || im || '', t: q.nombre || '', href: q.ficha || null, ok: cfg.clase ? null : ok }) }
      if (q.revelar) q.revelar($('#vis'), ok)
      const cara = cfg.clase ? 'g-senala' : ok ? 'a-feliz' : 'a-triste'
      const ult = st.i + 1 >= st.lista.length
      $('#expl').innerHTML = `<div class="expl">${vero(cara, `<b class="t">${T(cfg.clase ? '¡Solución!' : ok ? '¡Muy bien! 🎉' : '¡Casi!')}</b>${q.explica(ok)}`)}
        <div class="sigue"><button class="btn pri" id="sig">${T(ult ? 'Ver el resultado' : 'Siguiente')}</button></div></div>`
      ajustaPar()
      $('#sig').onclick = () => { st.i++; st.i < st.lista.length ? pregunta() : fin() }
      try { $('#sig').focus({ preventScroll: true }) } catch (e) { }
    }

    function fin() {
      const n = st.lista.length
      const botones = '<button class="btn pri" id="otra">' + T('Otra ronda') + '</button>' + (def.niveles || def.clase ? '<button class="btn" id="vol">' + T('Cambiar de nivel o de modo') + '</button>' : '')
      if (cfg.clase) {
        const orden = EQ.slice(0, cfg.equipos).map((e, k) => ({ e, k, p: st.puntos[k] })).sort((a, b) => b.p - a.p), max = orden[0].p, gan = orden.filter(x => x.p === max)
        app.innerHTML = barra(T(cfg.modo === 'clase' ? 'Resultado de la clase' : 'Resultado'), T(def.titulo), '') + pantallaFin({
          id: def.id, img: CELEBRA, etq: T(cfg.modo === 'clase' ? 'Resultado de la clase' : 'Resultado'),
          grande: max === 0 ? T('Empate a cero') : T(gan.length > 1 ? '{0} empatan' : '{0} gana', gan.map(x => quien(x.k)).join(T(' y '))),
          extra: `<div class="podio">${orden.map((x, i) => `<span class="chip">${i < 3 ? medImg(['oro', 'plata', 'bronce'][i]) : ''} <i style="background:${x.e[1]}"></i>${quien(x.k)} <b>${x.p}</b></span>`).join('')}</div>`,
          repaso: st.hist, botones, sinOtros: true })
      } else {
        const p = st.aciertos / n, m = MEDALLA(p), rec = marca.pon(def.id + ':' + cfg.nivel + ':' + n, st.aciertos)
        app.innerHTML = barra(def.niveles ? T(def.niveles[cfg.nivel].t) : T('Resultado'), T(def.titulo), '') + pantallaFin({
          id: def.id, img: m ? CELEBRA : VERO(p >= .5 ? 'saluda' : 'g-piensa'), etq: def.niveles ? T(def.niveles[cfg.nivel].t) : T('Resultado'),
          med: m ? medImg(m[0], 'med-g') : '', grande: T('{0} de {1}', st.aciertos, n),
          msg: `${m ? T('¡{0}!', T('Medalla de ' + m[0])) : T('Sigue practicando: cada respuesta que fallas te enseña algo nuevo.')}${rec && st.aciertos ? ' ' + T('Es tu mejor marca en este juego.') : ''} ${def.consejo ? T(def.consejo(cfg.nivel, p)) : ''}`,
          repaso: st.hist, botones })
      }
      if (cfg.clase || MEDALLA(st.aciertos / n)) setTimeout(() => fiesta($('.fin .grande'), true), 250)
      $('#otra').onclick = empezar; if ($('#vol')) $('#vol').onclick = inicio
      window.scrollTo(0, 0)
    }

    document.addEventListener('keydown', e => {
      if (!st || cfg.clase || e.altKey || e.ctrlKey || e.metaKey) return
      const n = +e.key; if (n >= 1 && n <= 9) { const b = $$('.op', app)[n - 1]; if (b && !b.disabled) b.click() }
      if (e.key === 'Enter' && $('#sig') && document.activeElement !== $('#sig')) { e.preventDefault(); $('#sig').click() }
    })
    inicio()
  }

  const datos = () => fetch('/static/juegos/datos.json?v=5').then(r => r.json()).then(d => { d.forEach(o => { if (/^mini\//.test(o.foto)) o.foto = '/static/juegos/' + o.foto }); return d })
  const fallo = () => { $('#app').innerHTML = '<div class="panel">' + T('No se han podido cargar los datos del juego. Prueba a recargar la página.') + '</div>' }
  const ART = { Sol: 'el Sol', Luna: 'la Luna', Saturno: 'Saturno' }
  const nombre = o => T(ART[o.n] || o.n)

  window.VJ = { movil, rejilla, musica, T, LANG, ruta, juegoUrl, fichaUrl, sonido, falla, suavemente, introPantalla, pasos, mosaico, pantallaFin, medImg, CELEBRA, cabecera, tema, fiesta, colores, $, $$, esc, mezcla, VERO, EQ, MEDALLA, ICO, JUEGOS, marca, cielo, barra, volverJuegos, vero, tarjeta, otros, seg, quiz, datos, fallo, nombre, reduce }
})()
