/* Juegos de Vero Cosmos: motor común de los juegos de ordenar (sistema solar, fases de la Luna, línea del tiempo).
   VJ.ordenar(def) con def = {
     id, titulo, intro (html de Vero), pasos: [...], portada: () => html, niveles: { clave: { t, d } } o null, n (rondas),
     ronda(nivel, i) -> { preg (html), izq, der (rótulos de la regla), fijo (id que va siempre primero, opcional),
                          items: [{ id, cara (html cuadrado: svg o img), nombre, dato (se ve al comprobar) }] en el ORDEN CORRECTO,
                          explica: (bien, total) -> html extra (opcional) }
   } */
;(function () {
  const { $, $$, esc, mezcla, vero, barra, MEDALLA, marca, T } = VJ
  VJ.ordenar = function (def) {
    VJ.cielo(); VJ.tema(def.id)
    const app = $('#app'), niv = def.niveles ? Object.keys(def.niveles) : ['unico'], N = def.n || 4
    let nivel = niv[0], st = null, tamActual = null
    addEventListener('resize', () => { if (tamActual) tamActual() })   /* un solo aviso de cambio de tamaño para toda la partida */
    try { const g = sessionStorage.getItem('vj-ord-' + def.id); if (niv.includes(g)) nivel = g } catch (e) { }
    const clave = () => def.id + ':' + nivel + ':' + N

    function inicio() {
      st = null
      const nivHtml = def.niveles ? `<div class="niveles">${niv.map(k => { const v = def.niveles[k], m = marca.get(def.id + ':' + k + ':' + N); return `<button class="btn nivel${k === nivel ? ' on' : ''}" data-n="${k}"><b>${T(v.t)}</b><span class="mut">${T(v.d)}</span>${m != null ? `<span class="marca">${T('Tu mejor marca: {0} de {1}', m, N)} ${(MEDALLA(m / N) || [, ''])[1]}</span>` : ''}</button>` }).join('')}</div>` :
        (marca.get(clave()) != null ? `<div class="panel"><div class="etq">${T('Tu mejor marca')}</div><p style="margin:6px 0 0;font:400 26px var(--serif);color:#fff">${T('{0} de {1}', marca.get(clave()), N)} ${(MEDALLA(marca.get(clave()) / N) || [, ''])[1]}</p></div>` : '')
      app.innerHTML = barra(T('Juegos interestelares'), T(def.titulo), '') + VJ.introPantalla({ vis: def.portada ? def.portada() : '', vero: vero('saluda', T(def.intro)), der:
        nivHtml + VJ.pasos(def.pasos) +
        `<div class="pie"><span class="modos"><button class="btn pri empezar" id="empezar">${T('Empezar · {0} rondas', N)}</button></span></div>` })
      $$('[data-n]', app).forEach(b => b.onclick = () => { nivel = b.dataset.n; try { sessionStorage.setItem('vj-ord-' + def.id, nivel) } catch (e) { } $$('[data-n]', app).forEach(x => x.classList.toggle('on', x === b)); b.classList.remove('pulso'); void b.offsetWidth; b.classList.add('pulso') })
      $('#empezar').onclick = empezar
    }
    function empezar() { st = { i: 0, ok: 0, hist: [] }; ronda() }

    function ronda() {
      const R = def.ronda(nivel, st.i), bueno = R.items.map(o => o.id), fijo = R.fijo || null
      /* desordenadas (sin que salgan ya bien puestas); la fija, siempre la primera */
      let orden; do { orden = mezcla(bueno.filter(x => x !== fijo)); if (fijo) orden.unshift(fijo) } while (orden.every((x, i) => x === bueno[i]) && bueno.length > 1)
      const item = id => R.items.find(x => x.id === id)
      app.innerHTML = barra(T('Ronda {0} de {1}', st.i + 1, N), T(def.titulo), `<span class="chip">${T('Aciertos')} <b>${st.ok}</b></span><button class="btn peq" id="salir">${T('Salir')}</button>`) +
        `<div class="bar"><i style="width:${st.i / N * 100}%"></i></div>
        <p class="preg">${R.preg}</p>
        ${R.izq ? `<div class="regla"><span>${esc(R.izq)}</span><i></i><span>${esc(R.der || '')}</span></div>` : ''}
        <div class="mesa-o llena" id="mesa" role="list" aria-label="${esc(T('Objetos para ordenar'))}">${orden.map(id => { const o = item(id); return `<div class="oc${id === fijo ? ' fijo' : ''}" role="listitem"${id === fijo ? '' : ' tabindex="0"'} data-id="${o.id}" aria-label="${esc(id === fijo ? o.nombre : T('{0}. Usa las flechas para moverlo.', o.nombre))}"><span class="cara">${o.cara}</span><span class="nm">${esc(o.nombre)}${o.quien ? `<small>(${esc(o.quien)})</small>` : ''}</span><span class="dato">${o.dato || ''}</span><span class="num"></span>${id === fijo ? '<span class="asa" aria-hidden="true">🔒</span>' : '<span class="asa" aria-hidden="true">⠿</span>'}</div>` }).join('')}</div>
        <div class="sigue"><button class="btn pri" id="comp">${T('Comprobar')}</button></div><div id="expl"></div>`
      const mesa = $('#mesa'), carta = id => mesa.querySelector(`[data-id="${CSS.escape(id)}"]`)
      const numera = () => orden.forEach((id, i) => { carta(id).querySelector('.num').textContent = i + 1 })
      /* cambio de orden con animación (FLIP): cada tarjeta se desliza desde donde estaba */
      const mueve = (nuevo, quieta) => {
        const cs = [...mesa.children], antes = new Map(cs.map(c => [c, c.getBoundingClientRect()]))
        orden = nuevo; orden.forEach((id, i) => { carta(id).style.order = i }); numera()
        cs.forEach(c => { if (c === quieta) return; const a = antes.get(c), b = c.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top
          if (dx || dy) c.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: VJ.reduce ? 0 : 280, easing: 'cubic-bezier(.2,.8,.2,1)' }) })
      }
      orden.forEach((id, i) => { carta(id).style.order = i }); numera()
      /* tamaño: el reparto de filas y columnas que deja las tarjetas (cuadradas) más grandes en el hueco */
      const tam = () => {
        if (!mesa.isConnected) return
        if (VJ.movil()) { VJ.rejilla(mesa, '.cara'); return }
        mesa.style.minHeight = ''
        const n = orden.length, W = mesa.clientWidth, H = mesa.clientHeight, gp = W < 500 ? 8 : 12
        /* lo que ocupa el texto bajo la imagen: el de la tarjeta con más texto (al comprobar, unas tienen más líneas que otras) */
        const pie = Math.max(40, ...[...mesa.children].map(c => c.offsetHeight - c.querySelector('.cara').offsetHeight))
        let mejor = { c: n, l: 0 }
        for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c), l = Math.floor(Math.min((W - (c - 1) * gp) / c, (H - (r - 1) * gp) / r - pie)); if (l > mejor.l) mejor = { c, l } }
        let l = Math.max(56, Math.min(230, mejor.l))
        mesa.style.gap = gp + 'px'; mesa.style.gridTemplateColumns = `repeat(${mejor.c}, ${l}px)`
        /* si el texto de alguna tarjeta ocupa más líneas de lo previsto, se encogen un poco hasta que quepan todas */
        for (let k = 0; k < 25 && l > 56 && mesa.scrollHeight > mesa.clientHeight + 1; k++) { l -= 6; mesa.style.gridTemplateColumns = `repeat(${mejor.c}, ${l}px)` }
      }
      tam(); requestAnimationFrame(tam); tamActual = VJ.alCaber = tam
      if (window.ResizeObserver) new ResizeObserver(() => tam()).observe(mesa)
      const desde = fijo ? 1 : 0
      /* arrastrar: la tarjeta sigue al dedo o al ratón y, al pasar por otro hueco, las demás se apartan */
      let ar = null
      const sitio = c => { const m = mesa.getBoundingClientRect(); return [m.left + c.offsetLeft, m.top + c.offsetTop] }
      mesa.addEventListener('pointerdown', e => {
        const c = e.target.closest('.oc'); if (!c || c.classList.contains('fijo') || st.hecho || e.button > 0) return
        const [x, y] = sitio(c); ar = { c, gx: e.clientX - x, gy: e.clientY - y, x0: e.clientX, y0: e.clientY, mov: false }
        try { c.setPointerCapture(e.pointerId) } catch (er) { }
      })
      mesa.addEventListener('pointermove', e => {
        if (!ar) return
        if (!ar.mov && Math.hypot(e.clientX - ar.x0, e.clientY - ar.y0) < 6) return
        if (!ar.mov) { ar.mov = true; ar.c.classList.add('arrastra') }
        let k = desde, d = 1e9
        orden.forEach((id, i) => { if (i < desde) return; const c = carta(id), [x, y] = sitio(c), dd = Math.hypot(e.clientX - x - c.offsetWidth / 2, e.clientY - y - c.offsetHeight / 2); if (dd < d) { d = dd; k = i } })
        const i = orden.indexOf(ar.c.dataset.id)
        if (k !== i) { const nn = orden.slice(); nn.splice(i, 1); nn.splice(k, 0, ar.c.dataset.id); mueve(nn, ar.c) }
        const [x, y] = sitio(ar.c); ar.c.style.transform = `translate(${e.clientX - ar.gx - x}px,${e.clientY - ar.gy - y}px)`
      })
      const suelta = () => {
        if (!ar) return
        const c = ar.c, mov = ar.mov; ar = null; if (!mov) return
        c.classList.remove('arrastra'); const t = c.style.transform; c.style.transform = ''
        if (t && !VJ.reduce) c.animate([{ transform: t }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' })
      }
      mesa.addEventListener('pointerup', suelta); mesa.addEventListener('pointercancel', suelta)
      mesa.addEventListener('keydown', e => {
        const c = e.target.closest('.oc'); if (!c || c.classList.contains('fijo') || st.hecho) return
        const dir = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]; if (!dir) return
        e.preventDefault()
        const i = orden.indexOf(c.dataset.id), k = Math.max(desde, Math.min(orden.length - 1, i + dir)); if (k === i) return
        const nn = orden.slice(); nn.splice(i, 1); nn.splice(k, 0, c.dataset.id); mueve(nn); c.focus()
      })
      $('#salir').onclick = () => { if (confirm(T('¿Salir de la partida?'))) inicio() }
      $('#comp').onclick = () => {
        st.hecho = true
        let bien = 0; const malos = []
        orden.forEach((id, i) => { const c = carta(id), r = bueno.indexOf(id), ok = i === r; c.classList.add(ok ? 'bien' : 'mal'); c.removeAttribute('tabindex'); if (ok) bien++; else malos.push(id), c.insertAdjacentHTML('beforeend', `<span class="era">${T('Era el {0}.º', r + 1).replace(/ (\S+)$/, '\u00a0$1')}</span>`) })
        mesa.classList.add('hecho'); requestAnimationFrame(tam)
        const todo = bien === orden.length
        if (todo) { st.ok++; VJ.fiesta($('#comp')) } else { const malas = [...mesa.querySelectorAll('.mal')]; VJ.falla(malas.length ? malas : $('#comp')) }
        st.hist.push({ t: T('Ronda {0} de {1}', st.i + 1, N), ok: todo })
        $('#cab .chip b').textContent = st.ok
        $('#comp').parentNode.remove()
        const puestas = fijo ? orden.length - 1 : orden.length, bienSin = fijo ? bien - 1 : bien
        $('#expl').innerHTML = `<div class="expl">${vero(todo ? 'a-feliz' : 'a-triste', `<b class="t">${todo ? T('¡Perfecto! 🎉') : bienSin > 0 ? T('Has colocado bien {0} de {1}', bienSin, puestas) : T('¡Uy! Esta vez no')}</b>
          <p>${T('El orden era: {0}.', R.items.map(o => `<b>${esc(o.nombre)}</b>${o.breve ? `<span class="solo-movil"> (${esc(String(o.breve))})</span>` : ''}`).join(' → '))}</p>${R.explica ? R.explica(todo, bienSin, malos) : ''}`)}
          <div class="sigue"><button class="btn pri" id="sig">${T(st.i + 1 < N ? 'Siguiente' : 'Ver el resultado')}</button></div></div>`
        $('#sig').onclick = () => { st.i++; st.hecho = false; st.i < N ? ronda() : fin() }
        try { $('#sig').focus({ preventScroll: true }) } catch (e) { }
        requestAnimationFrame(tam)
      }
      window.scrollTo(0, 0)
    }

    function fin() {
      const p = st.ok / N, m = MEDALLA(p); marca.pon(clave(), st.ok)
      app.innerHTML = barra(def.niveles ? T(def.niveles[nivel].t) : T('Resultado'), T(def.titulo), '') + VJ.pantallaFin({
        id: def.id, img: m ? VJ.CELEBRA : VJ.VERO(p >= .5 ? 'saluda' : 'g-piensa'), etq: T('Rondas perfectas'),
        med: m ? VJ.medImg(m[0], 'med-g') : '', grande: T('{0} de {1}', st.ok, N),
        msg: m ? T('¡{0}!', T('Medalla de ' + m[0])) : T(def.animo || 'Sigue practicando: cada respuesta que fallas te enseña algo nuevo.'),
        repaso: st.hist, botones: '<button class="btn pri" id="otra">' + T('Otra partida') + '</button>' + (def.niveles ? '<button class="btn" id="vol">' + T('Cambiar de nivel o de modo') + '</button>' : '') })
      $('#otra').onclick = empezar; if ($('#vol')) $('#vol').onclick = inicio
      if (m) setTimeout(() => VJ.fiesta($('.fin .grande'), true), 250)
    }
    inicio()
  }
})()
