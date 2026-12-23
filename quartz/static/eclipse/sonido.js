/* Sonido de la entrada al eclipse de 2027. Se crea en el momento con Web Audio (sin archivos) y usa el mismo ajuste que los
   juegos: localStorage['vj-sonido'] === '0' es silencio. Si el navegador no deja sonar (nadie ha tocado la página), no suena nada.
   vcEclipseSon.prepara() dentro del clic · escena(m) puesta de sol, Luna y totalidad · llega() corona que crece y contador · para() */
(() => {
  let c = null, sal = null, rev = null, vivo = 0
  const on = () => { try { return localStorage.getItem('vj-sonido') !== '0' } catch (e) { return true } }
  const pon = v => { try { localStorage.setItem('vj-sonido', v ? '1' : '0') } catch (e) { } if (!v) para() }
  const hz = m => 440 * Math.pow(2, (m - 69) / 12)

  /* salida: volumen general, compresor suave y una sala grande hecha con ruido que se apaga */
  function monta(x) {
    c = x; sal = c.createGain(); sal.gain.value = .8
    const k = c.createDynamicsCompressor(); k.threshold.value = -16; k.ratio.value = 4; k.attack.value = .006; k.release.value = .25
    const n = Math.round(c.sampleRate * 2.6), b = c.createBuffer(2, n, c.sampleRate)
    for (let q = 0; q < 2; q++) { const d = b.getChannelData(q); let y = 0; for (let i = 0; i < n; i++) { const u = i / n; y += (Math.random() * 2 - 1 - y) * (.55 - .45 * u); d[i] = y * Math.pow(1 - u, 2.6) } }
    rev = c.createConvolver(); rev.buffer = b
    const h = c.createGain(); h.gain.value = .5; rev.connect(h); h.connect(sal); sal.connect(k); k.connect(c.destination)
  }
  const env = (p, t, d, v, a, r) => { p.setValueAtTime(.0001, t); p.linearRampToValueAtTime(v, t + a); p.setValueAtTime(v, Math.max(t + a, t + d - r)); p.exponentialRampToValueAtTime(.0001, t + d) }
  const sale = (n, pan, eco) => { let u = n; if (pan && c.createStereoPanner) { u = c.createStereoPanner(); u.pan.value = Math.max(-1, Math.min(1, pan)); n.connect(u) } u.connect(sal); if (eco) { const g = c.createGain(); g.gain.value = eco; u.connect(g); g.connect(rev) } }
  const osc = (tipo, f, t, d) => { const o = c.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(t + d + .05); return o }

  /* acorde de fondo: dos voces algo desafinadas por nota, con un filtro que se abre o se cierra */
  function acorde(notas, t, d, v, a, r, f0, f1, tf) {
    const lp = c.createBiquadFilter(), g = c.createGain(); lp.type = 'lowpass'; lp.Q.value = .4
    lp.frequency.setValueAtTime(f0, t); lp.frequency.exponentialRampToValueAtTime(f1, t + tf); env(g.gain, t, d, v, a, r)
    notas.forEach((m, i) => [-5, 5].forEach(x => { const o = osc(i < 2 ? 'triangle' : 'sawtooth', hz(m), t, d), w = c.createGain(); o.detune.value = x + i; w.gain.value = i < 2 ? .5 : .16; o.connect(w); w.connect(lp) }))
    lp.connect(g); sale(g, 0, .7)
  }
  /* campanilla de cristal */
  function campana(m, t, v, d, pan) { [[1, 1], [2.01, .32], [3.98, .12]].forEach(([k, w]) => { const g = c.createGain(), o = osc('sine', hz(m) * k, t, d / Math.sqrt(k)); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v * w, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + d / Math.sqrt(k)); o.connect(g); sale(g, pan, .9) }) }
  /* aire: ruido filtrado que barre de f0 a f1 */
  let ruidoB = null
  function aire(t, d, v, f0, f1, q, pan, a, eco) {
    if (!ruidoB || ruidoB.sampleRate !== c.sampleRate) { ruidoB = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const x = ruidoB.getChannelData(0); for (let i = 0; i < x.length; i++)x[i] = Math.random() * 2 - 1 }
    const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = ruidoB; s.loop = true
    b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); env(g.gain, t, d, v, a, d - a)
    s.connect(b); b.connect(g); sale(g, pan, eco || .3); s.start(t, Math.random()); s.stop(t + d + .05)
  }
  /* golpe grave que se siente más que se oye */
  function grave(t, f0, f1, d, v, a) { const o = osc('sine', f0, t, d), g = c.createGain(); o.frequency.exponentialRampToValueAtTime(f1, t + d * .7); env(g.gain, t, d, v, a, d - a); o.connect(g); sale(g, 0, .15) }
  /* grillos: en un eclipse de verdad, al oscurecer, empiezan a cantar */
  function grillos(t, d, v) { [[4350, -.6, 0], [4700, .55, .23]].forEach(([f, pan, x]) => { const g = c.createGain(), o = osc('sine', f, t, d); g.gain.setValueAtTime(0, t); for (let k = t + x; k < t + d - .2; k += .46) { const w = v * Math.min(1, (k - t) / .8 + .2) * Math.min(1, (t + d - k) / 1.2); for (let i = 0; i < 4; i++) { const y = k + i * .042; g.gain.setValueAtTime(0, y); g.gain.linearRampToValueAtTime(w, y + .012); g.gain.linearRampToValueAtTime(0, y + .032) } } o.connect(g); sale(g, pan, .25) }) }

  /* m, en segundos: luna, gema (anillo de diamante), corona, perlas [t], fugaz (0 = no hay), cartas [{t, pan}], fin */
  function pinta(m, t) {
    acorde([41, 48, 57, 64, 67], t, m.gema + .35, .1, .45, .55, 900, 2100, m.luna)                 /* atardecer: fa mayor, cálido */
    ;[81, 79, 76, 72].forEach((n, i) => campana(n, t + .06 + i * m.luna * .26, .034, 1.5, -.25 + i * .16))   /* el Sol baja */
    aire(t, m.fin, .05, 420, 260, .7, 0, m.gema * .9, .4)
    grave(t + m.luna, 98, 49, m.gema - m.luna + .1, .16, .4)                                        /* la Luna muerde */
    aire(t + m.gema - .75, .78, .06, 500, 5200, 1.1, .15, .7, .5)
    if (m.fugaz) { const o = osc('sine', 3300, t + m.fugaz, .55), g = c.createGain(); o.frequency.exponentialRampToValueAtTime(1300, t + m.fugaz + .5); env(g.gain, t + m.fugaz, .55, .014, .08, .45); o.connect(g); sale(g, -.45, .9) }
    m.perlas.forEach((p, i) => campana([88, 91, 93, 96, 98][i * 3 % 5], t + p, .018, .5, -.35 + i * .05))
    ;[81, 88, 95].forEach((n, i) => campana(n, t + m.gema + i * .035, .075 - i * .017, 2.1, -.2))    /* anillo de diamante */
    grave(t + m.corona, 72, 34, 1.35, .42, .03)                                                     /* totalidad */
    acorde([33, 45, 52, 59, 60, 64], t + m.corona, m.fin - m.corona + 1.3, .13, .5, 1.25, 260, 2300, .9)
    grillos(t + m.gema + .1, m.fin - m.gema, .008)
    m.cartas.forEach((k, i) => { aire(t + k.t, .6, .05, 1700, 240, 1.3, k.pan, .26, .5); if (i % 2) campana([84, 88, 91, 95][i % 4] + 12, t + k.t + .3, .008, .6, k.pan * .5) })
  }
  function pintaLlega(t) {
    acorde([36, 43, 52, 59, 62, 67], t, 5.6, .14, .9, 3.6, 420, 2600, 1.3)                           /* se abre en do mayor */
    aire(t, 1.5, .035, 300, 1500, .8, 0, 1, .6); aire(t + .6, 4.6, .022, 380, 260, .7, 0, .8, .3)
    grave(t + .1, 52, 65, 2.4, .13, .7)
    ;[79, 84, 88, 91].forEach((n, i) => campana(n, t + .95 + i * .11, .036 - i * .004, 2.4, -.24 + i * .16))  /* contador */
    grillos(t + .2, 5.2, .007)
  }

  function prepara() {
    if (!on()) return false
    try { if (!c) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; monta(new A()) } if (c.state === 'suspended') c.resume().catch(() => { }) } catch (e) { return false }
    return true
  }
  /* solo suena si el navegador ya lo permite: nada de sonidos que saltan tarde */
  function suena(f) {
    if (!prepara()) return
    const yo = ++vivo, t0 = performance.now(), x = c
    const va = () => { if (yo !== vivo || x !== c || document.hidden) return; if (c.state === 'running') { try { f(c.currentTime + .02) } catch (e) { } } else if (performance.now() - t0 < 160) setTimeout(va, 20); else para() }
    va()
  }
  function para() {
    vivo++; if (!c) return; const x = c, s = sal; c = sal = rev = null
    try { s.gain.setTargetAtTime(0, x.currentTime, .07) } catch (e) { } setTimeout(() => { try { x.close() } catch (e) { } }, 450)
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) para() })
  window.vcEclipseSon = {
    on, pon, prepara, para, escena: m => suena(t => pinta(m, t)), llega: () => suena(pintaLlega),
    /* para comprobarlo sin altavoces */
    prueba(ctx, f, m) { const a = [c, sal, rev]; monta(ctx); f === 'llega' ? pintaLlega(0.02) : pinta(m, .02); [c, sal, rev] = a }
  }
})()
