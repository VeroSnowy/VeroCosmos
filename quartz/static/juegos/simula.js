/* Juegos de Vero Cosmos: motor de los simuladores (día y estaciones, eclipses y mareas).
   VJ.simulador(def) con def = {
     id, titulo, intro, pasos, portada: () => html,
     montar(zona, info, avisa) -> pinta el simulador en «zona» (izquierda) y los datos en «info»; llama a avisa(estado) cada vez que cambie algo
     retos: [{ t (texto del reto), cumple: estado => bool, bien (lo que explica Vero al conseguirlo) }
             o { t, quiz: [opciones], ok (índice), bien }]
   } */
;(function () {
  const { $, $$, esc, vero, barra, MEDALLA, marca, T } = VJ
  VJ.simulador = function (def) {
    VJ.cielo(); VJ.tema(def.id)
    const app = $('#app'), N = def.retos.length
    let st = null
    function inicio() {
      st = null
      const m = marca.get(def.id + ':unico:' + N)
      app.innerHTML = barra(T('Juegos interestelares'), T(def.titulo), '') + VJ.introPantalla({ vis: def.portada ? def.portada() : '', vero: vero('saluda', T(def.intro)), der:
        (m != null ? `<div class="panel"><div class="etq">${T('Tu mejor marca')}</div><p style="margin:6px 0 0;font:400 26px var(--serif);color:#fff">${T('{0} de {1}', m, N)} ${(MEDALLA(m / N) || [, ''])[1]}</p></div>` : '') +
        VJ.pasos(def.pasos) + `<div class="pie"><span class="modos"><button class="btn pri empezar" id="empezar">${T('Empezar · {0} retos', N)}</button></span></div>` })
      $('#empezar').onclick = empezar
    }
    function empezar() {
      st = { i: 0, ok: 0, hist: [], hecho: false, est: null }
      app.innerHTML = barra(T('Reto {0} de {1}', 1, N), T(def.titulo), `<span class="chip">${T('Retos')} <b id="nok">0</b></span><button class="btn peq" id="salir">${T('Salir')}</button>`) +
        `<div class="bar"><i id="prog" style="width:0%"></i></div>
        <div class="sim llena"><div class="panel sim-zona" id="zona"></div><div class="sim-lado"><div class="panel sim-info" id="info"></div><div class="panel sim-reto" id="reto"></div></div></div>`
      $('#salir').onclick = () => { if (confirm(T('¿Salir de la partida?'))) inicio() }
      def.montar($('#zona'), $('#info'), e => { st.est = e; st.mov = true; comprueba() })
      reto()
      /* en el móvil, los rótulos del dibujo miden siempre lo mismo en la pantalla, sea cual sea su tamaño */
      const mu = $('#zona svg.mundo'), mide = () => { const k = mu.getScreenCTM(); if (k && k.a) { mu.style.setProperty('--u', (1 / k.a).toFixed(3)); mu.classList.toggle('mini', k.a < .66) } }
      if (mu && window.ResizeObserver) { new ResizeObserver(mide).observe(mu); mide() }
    }
    function reto() {
      const r = def.retos[st.i]; st.hecho = false; st.fallo = false; st.mov = false   /* hay que mover algo después de leer el reto */
      /* en el móvil, las preguntas no necesitan el simulador (se oculta) y al acertar se oculta el panel de datos para que quepa la explicación */
      const sim = $('.sim'); sim.classList.toggle('quiz', !!r.quiz); sim.classList.remove('exito')
      $('#cab .sub').textContent = T('Reto {0} de {1}', st.i + 1, N); $('#prog').style.width = (st.i / N * 100) + '%'
      $('#reto').innerHTML = `<div class="etq">${T('Reto {0} de {1}', st.i + 1, N)}</div>${vero('g-piensa', `<p class="rt">${T(r.t)}</p>`, false)}` +
        (r.quiz ? `<div class="sim-ops">${r.quiz.map((o, k) => `<button class="btn op" data-k="${k}"><kbd>${k + 1}</kbd><span>${esc(T(o))}</span></button>`).join('')}</div>` : '') + '<div id="rexpl"></div>'
      if (r.quiz) $$('#reto .op').forEach(b => b.onclick = e => respuesta(+b.dataset.k, b, e))
      else comprueba()
    }
    function comprueba() {
      if (!st || st.hecho) return
      const r = def.retos[st.i]; if (r.quiz || !st.est || !st.mov) return
      if (r.cumple(st.est)) exito(true, $('#reto .rt'))
    }
    function respuesta(k, b, e) {
      if (st.hecho) return
      const r = def.retos[st.i]
      if (k === r.ok) { $$('#reto .op').forEach(x => { x.disabled = true; if (+x.dataset.k === r.ok) x.classList.add('ok') }); exito(!st.fallo, e && e.detail ? { x: e.clientX, y: e.clientY } : b) }
      else { st.fallo = true; b.classList.add('ko'); b.disabled = true; VJ.falla(b) }
    }
    function exito(cuenta, desde) {
      st.hecho = true; if (cuenta) st.ok++; $('#nok').textContent = st.ok; $('.sim').classList.add('exito')
      const r = def.retos[st.i]; st.hist.push({ t: T(r.t), ok: cuenta })
      VJ.fiesta(desde)
      const ult = st.i + 1 >= N
      $('#rexpl').innerHTML = `<div class="expl">${vero('a-feliz', `<b class="t">${T(cuenta ? '¡Conseguido! 🎉' : '¡Ahora sí!')}</b><p>${T(r.bien)}</p>${r.mas ? r.mas() : ''}`)}<div class="sigue"><button class="btn pri" id="sig">${T(ult ? 'Ver el resultado' : 'Siguiente reto')}</button></div></div>`
      $('#reto .vero') && $('#reto > .vero').remove()
      $('#sig').onclick = () => { st.i++; st.i < N ? reto() : fin() }
      try { $('#sig').focus({ preventScroll: true }) } catch (er) { }
    }
    function fin() {
      const p = st.ok / N, m = MEDALLA(p); marca.pon(def.id + ':unico:' + N, st.ok)
      app.innerHTML = barra(T('Resultado'), T(def.titulo), '') + VJ.pantallaFin({
        id: def.id, img: m ? VJ.CELEBRA : VJ.VERO(p >= .5 ? 'saluda' : 'g-piensa'), etq: T('Retos superados a la primera'),
        med: m ? VJ.medImg(m[0], 'med-g') : '', grande: T('{0} de {1}', st.ok, N),
        msg: m ? T('¡{0}!', T('Medalla de ' + m[0])) : T('Sigue practicando: cada respuesta que fallas te enseña algo nuevo.'),
        repaso: st.hist, botones: '<button class="btn pri" id="otra">' + T('Otra partida') + '</button>' })
      $('#otra').onclick = empezar
      if (m) setTimeout(() => VJ.fiesta($('.fin .grande'), true), 250)
    }
    document.addEventListener('keydown', e => { if (!st || st.hecho) return; const n = +e.key, b = n && $$('#reto .op')[n - 1]; if (b && !b.disabled) b.click() })
    inicio()
  }
})()
