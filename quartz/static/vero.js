/* Vero Andromedasis (Vero): personaje de Vero Cosmos. Icono junto al selector de idioma en toda la web.
   Primera visita: el icono brilla en amarillo y da botes. Primera pulsacion: se presenta y se elige el modo.
   Modos (localStorage "vc-vero"): off = desactivada · on = discreta (icono, fichas y algun consejo en la guia) · full = completa (consejos a menudo).
   Al pulsar el icono: un consejo y el "dato del dia". */
(function () {
  'use strict'
  if (window.vcVero) return
  /* las imágenes de Vero están junto a este archivo (sirve también desde subcarpetas como /static/juegos/) */
  var BASE = (function () { try { var c = document.currentScript; if (c && c.src) return c.src.replace(/[^/]*$/, '') + 'vero/' } catch (e) { } return 'vero/' })(), KEY = 'vc-vero', GLOW = 'vc-vero-glow', SEEN = 'vc-vero-seen', TIPDAY = 'vc-vero-tipday', IGN = 'vc-vero-ign', LAST = 'vc-vero-last', SHOWN = 'vc-vero-shown', VISITS = 'vc-vero-visits'
  var TIPS = [
    'Si no sabes por dónde empezar, prueba «Lugar para observar»: calcula lo oscuro que es tu cielo.',
    'Deja que tus ojos se acostumbren a la oscuridad unos 20 minutos antes de observar.',
    'Las luces rojas molestan menos a la vista que las blancas cuando observas de noche.',
    'Abre cualquier ficha del atlas para ver sus datos y dónde encontrar el objeto en el cielo.',
    '¿Sabías que en la web hay juegos? Busca «Juegos interestelares» en el menú de arriba a la izquierda.'
  ]
  var CTX = {
    inicio: ['Empieza por el Atlas para ver las fotos del cielo, o por la Guía si nunca has observado.', 'Si te pierdes, el menú de arriba a la izquierda te lleva a cualquier sección.', 'En la columna «Educación» tienes los Juegos interestelares: aprende el cielo jugando con mis fotos.', 'Cuando termino de procesar fotos, me relajo con los Juegos interestelares. ¿Me ganas en el Puzle?'],
    atlas: ['Arrastra para girar el cielo y pulsa cualquier objeto para abrir su ficha.', 'Usa el buscador de arriba si ya sabes qué objeto quieres ver.', 'Todas las fotos del Atlas salen también en los Juegos interestelares: ¿las reconocerías sin su nombre?', 'Anoche me quedé hasta tarde jugando a «¿Qué objeto es?»… ¡y eso que las fotos las hice yo!'],
    guia: ['Antes de salir a observar, mira en «Lugar para observar» qué tal estará tu cielo esta noche.', 'Con Luna llena el cielo se aclara: es buena noche para planetas y para la propia Luna.', 'Si eres profe, los Juegos interestelares tienen un modo clase para jugar por equipos con el proyector.', 'Entre noche y noche de observación, juego a «Satélites y órbitas» para no olvidar a qué altura va cada uno.'],
    lugar: ['Busca un sitio y te calculo la contaminación lumínica, el relieve y el tiempo de esa noche.', 'La «Valoración de la noche» resume en una nota las nubes, la Luna, la oscuridad del cielo, el viento y la humedad.', 'Si esta noche está nublado, siempre puedes practicar con los Juegos interestelares.'],
    ficha: ['Mira «Mejores días y horas para observarlo»: te dice cuándo se ve mejor desde tu ubicación.', 'Cambia entre el modelo 3D y la foto con los botones de encima de la imagen.', 'Muchos objetos del Atlas salen en los Juegos interestelares: ¿sabrías reconocerlos en «¿Qué objeto es?»?'],
    quien: ['Esta web la hace Vero Snowy, estudiante de Física. ¡Gracias por pasarte!', 'Los Juegos interestelares los pensé para aprender el cielo jugando, en casa o en clase.'],
    juegos: ['Si fallas una pregunta, lee mi explicación: así la próxima vez la aciertas seguro.', 'En «¿Qué objeto es?» empieza por Explorador/a y, cuando saques la medalla de oro, pasa a Observador/a.', 'En el modo clase la letra se ve en grande: perfecto para el proyector o la pizarra digital.', 'En el Puzle, empieza por las piezas con más detalle: las que son casi todo cielo negro puedes dejarlas para el final.', 'Al terminar, toca las miniaturas del repaso para abrir la ficha completa de cada objeto.', 'Las distancias engañan: la Luna está a unos 384.000 km, pero las Pléyades están a 444 años luz.', '¡Yo también juego! En «Del más cercano al más lejano» todavía me lío con las nebulosas…', 'Cuando gano una medalla de oro, lo celebro con un bailecito. ¡A por la tuya!', 'Estoy practicando el Puzle 5 × 5 con la foto de Saturno… ¡cuánto cielo negro!', 'En modo clase, ¡que gane el mejor equipo! Yo siempre voy con el amarillo.', 'Antes de salir a observar, juego una ronda de «¿En qué constelación está?» para ubicarme en el cielo.', 'En Parejas intento no pasar de 10 intentos… aunque a veces la Luna y Saturno me la juegan.', 'En «Día, noche y estaciones», pulsa «Animar»: verás a la Tierra dar la vuelta al Sol en unos segundos.', 'Para provocar un eclipse en «Eclipses y mareas», el Sol, la Tierra y la Luna tienen que quedar en línea recta.', 'Los planetas de los juegos son los mismos modelos 3D que verás en las fichas del Atlas.', 'En «Las fases de la Luna» fíjate en el lado iluminado: si es el derecho, la Luna está creciendo.', 'He hecho una línea del tiempo con los grandes momentos del espacio: ¿sabías que Pedro Duque fue el primer astronauta español?'],
    eclipse: ['Compra tus gafas de eclipse con tiempo y comprueba que lleven la norma ISO 12312-2.', 'Escribe tu municipio y te digo a qué hora empieza y cuánto Sol tapará la Luna.', 'Yo ya estoy practicando con el juego «Eclipses y mareas»: allí la Luna la mueves tú.'],
    bitacora: ['Pulsa cualquier evento para ver cuándo y cómo verlo desde tu casa.', 'Cuando se acerque un evento del cielo, te avisaré un par de días antes.', '¿Esperando al próximo evento del cielo? Mientras tanto, échate una partida en los Juegos interestelares.']
  }
  /* poses de Vero que acompanan los consejos del modo completa, segun la seccion */
  var PICS = { eclipse: ['telescopio', 'senala', 'consola'], inicio: ['consola', 'saluda', 'chibi'], atlas: ['consola', 'senala', 'chibi'], guia: ['consola', 'telescopio', 'piensa'], lugar: ['consola', 'piensa', 'telescopio'], ficha: ['consola', 'senala', 'piensa'], quien: ['consola', 'saluda', 'chibi'], bitacora: ['consola', 'telescopio', 'senala'], juegos: ['consola', 'senala', 'consola', 'chibi', 'piensa'] }
  /* bordes por los que se asoma en el modo completa (b = abajo, l = izquierda, r = derecha) */
  var SIDES = { eclipse: ['l', 'r'], inicio: ['b', 'l', 'r'], quien: ['b', 'l', 'r'], atlas: ['l', 'r'], guia: ['l', 'r'], lugar: ['l', 'r'], ficha: ['l', 'r'], bitacora: ['l', 'r'], juegos: ['b', 'l', 'r'] }
  var FACTS = [
    'La Nebulosa de Orión (M42) se ve a simple vista como la «estrella» borrosa del centro de la Espada de Orión.',
    'Un día en Venus dura más que su año: gira sobre sí misma en unos 243 días terrestres y orbita al Sol en unos 225.',
    'La Luna se aleja de la Tierra unos 3,8 centímetros cada año.',
    'Saturno es menos denso que el agua: si hubiera una piscina lo bastante grande, flotaría.',
    'La galaxia de Andrómeda se acerca a la nuestra a unos 110 km/s, aunque el choque no llegará hasta dentro de miles de millones de años.',
    'La luz del Sol tarda unos 8 minutos y 20 segundos en llegar a la Tierra.',
    'Las Pléyades (M45) son un cúmulo joven: se formaron hace unos 100 millones de años, cuando ya había dinosaurios.',
    'La luz que ves hoy de Andrómeda salió hace unos 2,5 millones de años.',
    'Júpiter es el planeta que más rápido gira: un día allí dura menos de 10 horas.',
    'La Gran Mancha Roja de Júpiter es una tormenta más grande que la Tierra que se observa desde hace más de 150 años.',
    'El planeta más caliente no es Mercurio, sino Venus: su densa atmósfera hace que la superficie supere los 460 °C.',
    'Venus gira al revés que casi todos los planetas: allí el Sol sale por el oeste.',
    'Después de la Luna, Venus es el objeto natural más brillante del cielo nocturno.',
    'En Marte está el Monte Olimpo, uno de los volcanes más altos del Sistema Solar: unas dos veces y media la altura del Everest.',
    'Los atardeceres en Marte son de color azulado.',
    'Un día en Marte dura casi lo mismo que en la Tierra: unas 24 horas y 40 minutos.',
    'Marte tiene dos lunas pequeñas y de forma irregular: Fobos y Deimos.',
    'Neptuno fue el primer planeta descubierto gracias a las matemáticas: se calculó dónde debía estar antes de verlo por el telescopio, en 1846.',
    'Un año en Neptuno dura unos 165 años terrestres.',
    'Urano gira tumbado: su eje está inclinado unos 98 grados.',
    'Titán, la mayor luna de Saturno, tiene lagos y mares de metano líquido.',
    'Los anillos de Saturno miden cientos de miles de kilómetros de lado a lado, pero en muchas zonas apenas tienen unos diez metros de grosor.',
    'Ganímedes, una luna de Júpiter, es más grande que el planeta Mercurio.',
    'Bajo el hielo de Europa, una luna de Júpiter, probablemente hay un océano de agua líquida.',
    'Galileo descubrió en 1610 las cuatro lunas mayores de Júpiter; hoy se pueden ver con unos simples prismáticos.',
    'Plutón es más pequeño que nuestra Luna y, desde 2006, se considera un planeta enano.',
    'La palabra «planeta» viene del griego y significa «errante», porque se movían entre las estrellas fijas.',
    'El Sol contiene más del 99 % de toda la masa del Sistema Solar.',
    'Dentro del Sol cabrían más de un millón de Tierras.',
    'El Sol es una estrella enana amarilla de unos 4600 millones de años.',
    'El Sol tarda unos 230 millones de años en dar una vuelta completa al centro de la Vía Láctea.',
    'En el centro de la Vía Láctea hay un agujero negro, Sagitario A*, con unos 4 millones de veces la masa del Sol.',
    'La Vía Láctea tiene entre 100 000 y 400 000 millones de estrellas.',
    'La estrella más cercana al Sol es Próxima Centauri, a unos 4,2 años luz.',
    'Un año luz es la distancia que recorre la luz en un año: unos 9,46 billones de kilómetros.',
    'La luz de la Luna tarda algo más de un segundo en llegar a la Tierra.',
    'Sirio es la estrella más brillante del cielo nocturno y está a unos 8,6 años luz.',
    'La Estrella Polar no es de las más brillantes: ni siquiera está entre las 40 primeras. Es famosa porque casi no se mueve en el cielo.',
    'Betelgeuse, el hombro de Orión, es tan grande que, puesta en el lugar del Sol, llegaría más allá de la órbita de Marte.',
    'El color de una estrella indica su temperatura: las azuladas son mucho más calientes que las rojizas.',
    'Las estrellas no titilan en el espacio: el centelleo lo produce la turbulencia de nuestra atmósfera.',
    'Los planetas suelen titilar menos que las estrellas porque no los vemos como un punto, sino como un disco diminuto.',
    'Bajo un cielo realmente oscuro se pueden ver a simple vista unas 2000 o 3000 estrellas a la vez.',
    'En una ciudad con mucha contaminación lumínica, a menudo solo se ven unas decenas de estrellas.',
    'La galaxia de Andrómeda (M31) es uno de los objetos más lejanos que se pueden ver a simple vista.',
    'La Nebulosa de Orión es una guardería de estrellas situada a unos 1340 años luz.',
    'La Nebulosa del Cangrejo (M1) es lo que queda de una supernova que se vio desde la Tierra en el año 1054.',
    'El Gran Cúmulo de Hércules (M13) reúne cientos de miles de estrellas a unos 22 000 años luz.',
    'La primera imagen de un agujero negro se publicó en 2019: el de la galaxia M87.',
    'La Luna siempre nos enseña la misma cara porque tarda lo mismo en girar sobre sí misma que en dar la vuelta a la Tierra.',
    'En la Luna pesarías unas seis veces menos que en la Tierra.',
    'Las huellas de los astronautas en la Luna pueden durar millones de años: allí no hay viento ni lluvia que las borre.',
    'La Luna llena brilla unas 400 000 veces menos que el Sol.',
    'Hay eclipses totales de Sol porque el Sol es unas 400 veces más grande que la Luna, pero también está unas 400 veces más lejos.',
    'La Tierra no está más cerca del Sol en verano: el momento de máxima cercanía llega a principios de enero.',
    'Las estaciones se deben a la inclinación del eje de la Tierra, de unos 23,4 grados.',
    'Las estrellas fugaces son granos de polvo, muchos del tamaño de un grano de arena, que se queman al entrar en la atmósfera.',
    'Las Perseidas son restos del cometa Swift-Tuttle, y las Leónidas, del cometa Tempel-Tuttle.',
    'Las Gemínidas no vienen de un cometa, como casi todas las lluvias, sino de un asteroide: 3200 Faetón.',
    'El cometa Halley se acerca al Sol cada 76 años, más o menos; volverá hacia 2061.',
    'La Estación Espacial Internacional da una vuelta a la Tierra cada hora y media, y a menudo se ve a simple vista.',
    'El telescopio espacial Hubble se lanzó en 1990 y orbita a unos 540 km de altura.',
    'La Voyager 1, lanzada en 1977, es el objeto hecho por humanos más lejano: su señal tarda más de 22 horas en llegar.',
    'En el espacio no hay sonido: no hay aire por el que puedan viajar las ondas.'
  ]
  var CSS = '' +
    '#vc-vero{position:fixed;top:12px;right:64px;z-index:18;font:400 16px/1.4 "Iowan Old Style","Palatino Linotype",Georgia,serif}' +
    '#vc-vero.vv-flex{position:static;top:auto;right:auto;flex:none}' +
    'body.lugar-on #vc-vero{z-index:100004}' +
    '#vc-vero .vv-i{position:relative;display:block;width:40px;height:40px;padding:0;border:1px solid #232846;border-radius:10px;background:#0e1226ef;cursor:pointer;overflow:visible;transition:border-color .18s,background .18s}' +
    '#vc-vero .vv-i:hover,#vc-vero .vv-i:focus-visible{border-color:#5b6bb4;background:#141a3a;outline:none}' +
    '#vc-vero .vv-i img{display:block;width:100%;height:100%;border-radius:9px;object-fit:cover;pointer-events:none}' +
    '#vc-vero .vv-i.hi{border-color:#f8d874;animation:vvb 1.4s ease-in-out infinite,vvg 1.4s ease-in-out infinite}' +
    '#vc-vero .vv-p{position:absolute;right:-3px;top:-3px;width:11px;height:11px;border-radius:50%;background:#f8d874;box-shadow:0 0 8px #f8d874}' +
    '#vc-vero .vv-p[hidden]{display:none}' +
    '#vc-vero .vv-b{position:fixed;top:60px;right:12px;width:min(310px,calc(100vw - 24px));padding:12px 16px;border:1.5px solid #5b6bb4;border-radius:16px;background:#0b1025;color:#e8edff;box-shadow:0 12px 30px #02030acc;display:none}' +
    '#vc-vero .vv-b.on{display:block;animation:vvin .3s both}' +
    /* Vero asomando por el borde (modo completa) y consejo en grande */
    '#vc-peek{position:fixed;z-index:100006;padding:0;border:0;background:none;cursor:pointer;outline:none;transition:transform .7s cubic-bezier(.2,1.25,.4,1);--w:150px;--h:102px}' +
    /* por abajo, por la derecha o por la izquierda (en los laterales la imagen va girada hacia ese borde) */
    '#vc-peek.s-b{bottom:0;width:var(--w);height:var(--h);transform:translateY(105%)}' +
    '#vc-peek.s-b.on{transform:translateY(24%)}#vc-peek.s-b.on:hover,#vc-peek.s-b.on:focus-visible{transform:translateY(10%)}' +
    '#vc-peek.s-r,#vc-peek.s-l{width:var(--h);height:var(--w)}' +
    '#vc-peek.s-r{right:0;transform:translateX(105%)}#vc-peek.s-r.on{transform:translateX(24%)}#vc-peek.s-r.on:hover,#vc-peek.s-r.on:focus-visible{transform:translateX(10%)}' +
    '#vc-peek.s-l{left:0;transform:translateX(-105%)}#vc-peek.s-l.on{transform:translateX(-24%)}#vc-peek.s-l.on:hover,#vc-peek.s-l.on:focus-visible{transform:translateX(-10%)}' +
    '#vc-peek.s-r img,#vc-peek.s-l img{position:absolute;left:calc((var(--h) - var(--w)) / 2);top:calc((var(--w) - var(--h)) / 2)}' +
    '#vc-peek.s-r img{transform:rotate(-90deg)}#vc-peek.s-l img{transform:rotate(90deg)}' +
    '#vc-peek img{display:block;width:var(--w);height:var(--h);filter:drop-shadow(0 0 8px #f8d874aa) drop-shadow(0 0 20px #8ab4ff66);animation:vpk 2.4s ease-in-out infinite}' +
    '#vc-peek.s-b .pk-s{right:6px;top:-6px}#vc-peek.s-r .pk-s{left:-6px;top:6px}#vc-peek.s-l .pk-s{right:-6px;top:6px}' +
    '#vc-peek .pk-s{position:absolute;z-index:1;color:#f8d874;font-size:22px;text-shadow:0 0 10px #f8d874;animation:vps 1.6s ease-in-out infinite}' +
    '@keyframes vpk{50%{filter:drop-shadow(0 0 14px #f8d874dd) drop-shadow(0 0 30px #8ab4ff99)}}' +
    '@keyframes vps{50%{transform:scale(1.35) rotate(20deg);opacity:.7}}' +
    '@media(max-width:520px){#vc-peek{--w:120px;--h:82px}}' +
    '#vc-big{position:fixed;inset:0;z-index:100010;display:flex;align-items:flex-start;justify-content:flex-start;overflow:auto;padding:16px;font:400 17px/1.5 "Iowan Old Style","Palatino Linotype",Georgia,serif;color:#e8edff}' +
    '#vc-big .vb-bd{position:fixed;inset:0;background:radial-gradient(ellipse at 50% 40%,#1a2160ee,#03051096 75%),#030510d9;animation:vifade .35s both}' +
    '#vc-big.out .vb-bd,#vc-big.out .vb-in{animation:viout .4s both}' +
    '#vc-big .vb-in{position:relative;display:flex;align-items:center;justify-content:center;gap:clamp(12px,3vw,40px);max-width:900px;margin:auto}' +
    '#vc-big .vb-img{display:block;height:min(66vh,560px);max-width:40vw;width:auto;object-fit:contain;filter:drop-shadow(0 16px 44px #000a) drop-shadow(0 0 30px #5b6bb455)}' +
    '#vc-big .vb-card{width:min(400px,100%);padding:22px 24px;border:1.5px solid #5b6bb4;border-radius:20px;background:#0b1025f2;box-shadow:0 18px 50px #000b;animation:viup .5s .25s both}' +
    '#vc-big .vv-n{font-size:12.5px;letter-spacing:.12em;text-transform:uppercase;color:#f8d874;margin-bottom:4px}' +
    '#vc-big .vb-t{margin:0 0 16px;font-size:21px;line-height:1.4;color:#fff}' +
    '#vc-big .vb-ok{font:inherit;font-size:16px;padding:9px 22px;border-radius:999px;cursor:pointer;color:#1a1500;background:#f8d874;border:1.5px solid #f8d874;font-weight:600}' +
    '#vc-big .vb-ok:hover,#vc-big .vb-ok:focus-visible{background:#ffe59a;outline:none}' +
    '#vc-big .vb-bt{display:flex;flex-wrap:wrap;align-items:center;gap:10px}' +
    '#vc-big .vb-lk{font-size:16px;padding:8px 18px;border-radius:999px;color:#eef1ff;border:1.5px solid #5b6bb4;text-decoration:none}' +
    '#vc-big .vb-lk:hover,#vc-big .vb-lk:focus-visible{border-color:#b9c9ff;background:#1a2040;outline:none}' +
    '#vc-vero .vv-lk{display:inline-block;margin-top:8px;color:#f8d874;text-decoration:none;font-weight:600}' +
    '#vc-vero .vv-lk[hidden]{display:none}' +
    '#vc-vero .vv-lk:hover,#vc-vero .vv-lk:focus-visible{text-decoration:underline;outline:none}' +
    '@media(max-width:700px){#vc-big{align-items:flex-start;overflow:auto;padding:max(16px,env(safe-area-inset-top)) 12px max(40px,calc(env(safe-area-inset-bottom) + 24px))}#vc-big .vb-in{flex-direction:column;justify-content:flex-start;max-height:none;gap:8px;margin:0 auto 40px;width:100%}#vc-big .vb-img{height:min(34vh,300px);max-width:70vw}}' +
    '#vc-vero .vv-b:before{content:"";position:absolute;top:-8px;right:var(--vv-ax,40px);width:14px;height:14px;background:#0b1025;border:1.5px solid #5b6bb4;border-bottom:0;border-right:0;transform:rotate(45deg)}' +
    '#vc-vero .vv-n,#vc-vero-intro .vv-n{font-size:12.5px;letter-spacing:.12em;text-transform:uppercase;color:#f8d874;margin-bottom:2px}' +
    '#vc-vero .vv-d{margin-top:10px;padding-top:8px;border-top:1px solid #232a4f}' +
    '#vc-vero .vv-x{position:absolute;right:6px;top:2px;width:30px;height:30px;border:0;background:none;color:#8f98c0;font-size:20px;cursor:pointer}' +
    '#vc-vero .vv-h{display:block;margin-top:10px;padding:0;border:0;background:none;color:#8f98c0;font:inherit;font-size:13px;text-decoration:underline;cursor:pointer}' +
    '@keyframes vvin{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}' +
    '@keyframes vvb{0%,100%{transform:translateY(0)}18%{transform:translateY(-10px)}36%{transform:translateY(0)}52%{transform:translateY(-5px)}68%{transform:translateY(0)}}' +
    '@keyframes vvg{0%,100%{box-shadow:0 0 6px 1px #f8d87480,0 0 0 0 #f8d87466}50%{box-shadow:0 0 20px 6px #f8d874e0,0 0 0 10px #f8d87400}}' +
    '@media(max-width:480px){#vc-vero .vv-i{width:36px;height:36px}}' +
    /* presentacion */
    '#vc-vero-intro{position:fixed;inset:0;z-index:100010;display:flex;align-items:flex-start;justify-content:flex-start;overflow:auto;padding:16px;font:400 17px/1.5 "Iowan Old Style","Palatino Linotype",Georgia,serif;color:#e8edff}' +
    '#vc-vero-intro .vi-bd{position:fixed;inset:0;background:radial-gradient(ellipse at 50% 40%,#1a2160ee,#03051096 75%),#030510d9;animation:vifade .45s both}' +
    '#vc-vero-intro.out .vi-bd,#vc-vero-intro.out .vi-in{animation:viout .5s both}' +
    /* centrado seguro: margin:auto centra si cabe y, si no cabe, empieza arriba y se desplaza (nunca se corta) */
    '#vc-vero-intro .vi-in{position:relative;display:flex;align-items:center;justify-content:center;gap:clamp(12px,3vw,44px);max-width:960px;margin:auto}' +
    '#vc-vero-intro .vi-img{display:block;height:min(74vh,640px);max-width:44vw;width:auto;object-fit:contain;filter:drop-shadow(0 16px 44px #000a) drop-shadow(0 0 30px #5b6bb455)}' +
    '#vc-vero-intro .vi-card{position:relative;width:min(440px,100%);padding:22px 24px;border:1.5px solid #5b6bb4;border-radius:20px;background:#0b1025f2;box-shadow:0 18px 50px #000b;animation:viup .6s .35s both}' +
    '#vc-vero-intro .vi-h{margin:0 0 8px;font-weight:500;font-size:clamp(24px,3.4vw,32px);line-height:1.2;color:#fff}' +
    '#vc-vero-intro .vi-card p{margin:0 0 9px;color:#cfd6ff}' +
    '#vc-vero-intro .vi-card p.vi-q{margin-top:14px;color:#fff;font-weight:600}' +
    '#vc-vero-intro .vi-card p.vi-s{margin:12px 0 0;font-size:14px;color:#8f98c0}' +
    '#vc-vero-intro .vi-btns{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}' +
    '#vc-vero-intro .vi-btns button{font:inherit;font-size:16px;padding:9px 20px;border-radius:999px;cursor:pointer;transition:background .18s,border-color .18s}' +
    '#vc-vero-intro .vi-yes{color:#1a1500;background:#f8d874;border:1.5px solid #f8d874;font-weight:600}' +
    '#vc-vero-intro .vi-yes:hover,#vc-vero-intro .vi-yes:focus-visible{background:#ffe59a;outline:none}' +
    '#vc-vero-intro .vi-no{color:#cfd6ff;background:transparent;border:1.5px solid #5b6bb4}' +
    '#vc-vero-intro .vi-no:hover,#vc-vero-intro .vi-no:focus-visible{border-color:#8ab4ff;color:#fff;outline:none}' +
    '#vc-vero-intro .vi-line{opacity:0;animation:viup .5s both}' +
    '#vc-vero-intro .vi-mini{display:none}' +
    '#vc-vero-intro .vi-bye{animation:vibye .6s cubic-bezier(.2,1.3,.4,1) both}' +
    '@keyframes vibye{from{opacity:0;transform:translateY(14px) scale(.85) rotate(-6deg)}to{opacity:1;transform:none}}' +
    '#vc-vero-intro .vi-ms{display:flex;flex-direction:column;gap:8px;margin:10px 0 4px}' +
    '#vc-vero-intro .vi-m{display:block;width:100%;text-align:left;padding:10px 14px;border:1.5px solid #343d63;border-radius:12px;background:#0e1430;color:#cfd6ff;font:inherit;cursor:pointer;transition:border-color .18s,background .18s}' +
    '#vc-vero-intro .vi-m b{display:block;font-size:17px;font-weight:600;color:#fff}' +
    '#vc-vero-intro .vi-m span{display:block;font-size:14.5px;color:#a9b3d9}' +
    '#vc-vero-intro .vi-m:hover,#vc-vero-intro .vi-m:focus-visible{border-color:#8ab4ff;outline:none}' +
    '#vc-vero-intro .vi-m[aria-checked="true"]{border-color:#f8d874;background:#1a1f45;box-shadow:0 0 0 1px #f8d87455}' +
    '#vc-vero-intro .vi-acts{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:8px}' +
    '#vc-vero-intro .vi-later{font:inherit;font-size:16px;padding:9px 20px;border-radius:999px;cursor:pointer;color:#cfd6ff;background:transparent;border:1.5px solid #5b6bb4;transition:border-color .18s,color .18s}' +
    '#vc-vero-intro .vi-later:hover,#vc-vero-intro .vi-later:focus-visible{border-color:#8ab4ff;color:#fff;outline:none}' +
    '#vc-vero-intro .vi-go{margin-top:0;font:inherit;font-size:16px;padding:9px 22px;border-radius:999px;cursor:pointer;color:#1a1500;background:#f8d874;border:1.5px solid #f8d874;font-weight:600}' +
    '#vc-vero-intro .vi-go:disabled{opacity:.4;cursor:default}' +
    '#vc-vero-intro .vi-go:not(:disabled):hover,#vc-vero-intro .vi-go:focus-visible{background:#ffe59a;outline:none}' +
    '#vc-vero-intro .vi-in{transition:gap .5s}' +
    '#vc-vero-intro .vi-img{transition:height .5s cubic-bezier(.2,.8,.2,1),max-width .5s cubic-bezier(.2,.8,.2,1)}' +
    '#vc-vero-intro .vi-pv{flex:0 0 0px;width:0;opacity:0;overflow:hidden;transition:flex-basis .55s cubic-bezier(.2,.8,.2,1),opacity .4s .15s}' +
    '#vc-vero-intro .vi-in.pv{max-width:1240px}' +
    '#vc-vero-intro .vi-in.pv .vi-pv{flex-basis:330px;width:330px;opacity:1}' +
    '#vc-vero-intro .vi-in.pv .vi-img{height:min(62vh,560px);max-width:26vw}' +
    '#vc-vero-intro .vp{width:330px}' +
    '#vc-vero-intro .vp-scr{position:relative;height:214px;border:1.5px solid #343d63;border-radius:14px;background:radial-gradient(ellipse at 50% 30%,#141c44,#070a19);overflow:hidden}' +
    '#vc-vero-intro .vp-bar{display:flex;gap:6px;align-items:center;padding:8px 10px;border-bottom:1px solid #1d2448}' +
    '#vc-vero-intro .vp-bar i{display:block;width:18px;height:18px;border-radius:5px;background:#1a2040}' +
    '#vc-vero-intro .vp-bar .vp-sp{flex:1;background:none}' +
    '#vc-vero-intro .vp-bar .vp-fl{background:linear-gradient(#c60b1e 25%,#ffc400 25% 75%,#c60b1e 75%)}' +
    '#vc-vero-intro .vp-bar .vp-ic{background:#0e1226 url(' + 'vero/icono.webp) center/cover;border:1px solid #5b6bb4;transition:opacity .3s}' +
    '#vc-vero-intro .vp-body{padding:6px 14px}' +
    '#vc-vero-intro .vp-l{height:7px;border-radius:4px;background:#232a4f;margin:7px 0}' +
    '#vc-vero-intro .vp-l.w1{width:60%}#vc-vero-intro .vp-l.w2{width:85%}#vc-vero-intro .vp-l.w3{width:45%;background:#343d63}#vc-vero-intro .vp-l.w4{width:70%;margin:0;background:#3a4580}' +
    '#vc-vero-intro .vp-card{border:1px solid #232a4f;border-radius:8px;padding:4px 10px 8px;margin-top:8px}' +
    '#vc-vero-intro .vp-tc{display:flex;gap:7px;align-items:center;margin-top:6px;padding-top:6px;border-top:1px dashed #343d63;opacity:0;transition:opacity .4s}' +
    '#vc-vero-intro .vp-tc i{flex:none;width:16px;height:16px;border-radius:50%;border:1px solid #5b6bb4;background:#0b1025 url(' + 'vero/a-feliz.webp) center/cover}' +
    '#vc-vero-intro .vp-bb{position:absolute;width:118px;height:36px;border:1.5px solid #5b6bb4;border-radius:10px;background:#0b1025;opacity:0;transform:scale(.6)}' +
    '#vc-vero-intro .vp-bb:before,#vc-vero-intro .vp-bb:after{content:"";position:absolute;left:10px;height:5px;border-radius:3px;background:#3a4580}' +
    '#vc-vero-intro .vp-bb:before{top:9px;right:12px}#vc-vero-intro .vp-bb:after{top:20px;right:40px;background:#f8d87499}' +
    '#vc-vero-intro .vp-bb.b1{top:40px;right:14px;transform-origin:85% 0}#vc-vero-intro .vp-bb.b2{left:12px;bottom:18px;transform-origin:0 100%}#vc-vero-intro .vp-bb.b3{right:20px;bottom:52px;transform-origin:100% 100%}' +
    '#vc-vero-intro .vp-pic{display:none;position:absolute;left:3px;bottom:0;width:30px;height:46px;background:center bottom/contain no-repeat;filter:drop-shadow(0 2px 4px #000a)}' +
    '#vc-vero-intro .vp.m-full .vp-bb{width:136px;height:48px}' +
    '#vc-vero-intro .vp.m-full .vp-bb:before,#vc-vero-intro .vp.m-full .vp-bb:after{left:38px}' +
    '#vc-vero-intro .vp.m-full .vp-bb:before{top:14px}#vc-vero-intro .vp.m-full .vp-bb:after{top:26px}' +
    '#vc-vero-intro .vp.m-full .vp-pic{display:block}' +
    '#vc-vero-intro .vp-pk{display:none;position:absolute;left:44%;bottom:0;width:62px;height:42px;background:url(' + 'vero/p-asoma.webp) center top/contain no-repeat;filter:drop-shadow(0 0 6px #f8d874aa);transform:translateY(100%)}' +
    '#vc-vero-intro .vp.m-full .vp-pk{display:block;animation:vppk 3.2s .6s ease-in-out infinite}' +
    '@keyframes vppk{0%,12%{transform:translateY(100%)}26%,70%{transform:translateY(28%)}84%,100%{transform:translateY(100%)}}' +
    '#vc-vero-intro .vp-new{position:absolute;left:12px;top:44px;padding:2px 9px;border:1px dashed #f8d874;border-radius:999px;font-size:11.5px;color:#f8d874;background:#0b1025;opacity:0}' +
    '#vc-vero-intro .vp-cap{margin:10px 2px 0;font-size:14.5px;line-height:1.45;color:#cfd6ff;min-height:4.4em}' +
    '#vc-vero-intro .vp.m-off .vp-ic{opacity:0}' +
    '#vc-vero-intro .vp.m-on .vp-tc,#vc-vero-intro .vp.m-full .vp-tc{opacity:1}' +
    '#vc-vero-intro .vp.m-on .b1{animation:vpb1 6s 1s infinite}' +
    '#vc-vero-intro .vp.m-full .vp-ic{animation:vvb 1.4s ease-in-out infinite,vvg 1.4s ease-in-out infinite}' +
    '#vc-vero-intro .vp.m-full .b1{animation:vpb 3.2s .2s infinite}#vc-vero-intro .vp.m-full .b2{animation:vpb 3.2s 1.2s infinite}#vc-vero-intro .vp.m-full .b3{animation:vpb 3.2s 2.2s infinite}' +
    '#vc-vero-intro .vp.m-full .vp-new{opacity:1;animation:vpnew 2s ease-in-out infinite}' +
    '@keyframes vpb{0%{opacity:0;transform:scale(.6)}10%,58%{opacity:1;transform:none}72%,100%{opacity:0;transform:scale(.92)}}' +
    '@keyframes vpb1{0%,18%{opacity:0;transform:scale(.6)}28%,58%{opacity:1;transform:none}68%,100%{opacity:0;transform:scale(.92)}}' +
    '@keyframes vpnew{50%{box-shadow:0 0 12px #f8d87488}}' +
    '@media(max-width:1100px){#vc-vero-intro .vi-in.pv .vi-img{display:none}}' +
    '#vc-vero-intro .vi-sp{position:fixed;z-index:100011;pointer-events:none;color:#f8d874;font-size:20px;text-shadow:0 0 8px #f8d874}' +
    '@keyframes vifade{from{opacity:0}to{opacity:1}}' +
    '@keyframes viup{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}' +
    '@keyframes viout{to{opacity:0}}' +
    '@media(max-width:700px){#vc-vero-intro{align-items:flex-start;overflow:auto;overscroll-behavior:contain;padding:max(14px,env(safe-area-inset-top)) 12px max(40px,calc(env(safe-area-inset-bottom) + 24px))}#vc-vero-intro .vi-in{flex-direction:column;justify-content:flex-start;max-height:none;gap:6px;margin:0 auto 40px;width:100%}#vc-vero-intro .vi-img{display:none}#vc-vero-intro .vi-mini{display:block;float:right;width:auto;height:150px;margin:0 -8px 6px 6px;filter:drop-shadow(0 8px 20px #000a) drop-shadow(0 0 16px #5b6bb455)}#vc-vero-intro .vi-card{margin-top:4px}#vc-vero-intro .vi-card{padding:18px 18px}#vc-vero-intro .vi-h{font-size:24px}#vc-vero-intro .vi-pv,#vc-vero-intro .vi-in.pv .vi-pv{flex:none;width:100%;max-width:440px;transition:opacity .4s}#vc-vero-intro .vi-pv{height:0}#vc-vero-intro .vi-in.pv .vi-pv{height:auto}#vc-vero-intro .vp{width:100%}}' +
    '@media(prefers-reduced-motion:reduce){#vc-vero *,#vc-vero-intro *,#vc-big *,#vc-peek,#vc-peek *{animation:none!important;transition:none!important}#vc-vero .vv-i.hi{box-shadow:0 0 16px 5px #f8d874e0}#vc-vero-intro .vi-line{opacity:1}}'

  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v) } catch (e) { return null } }
  function dayN() { var d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) }
  function reduced() { try { return matchMedia('(prefers-reduced-motion: reduce)').matches } catch (e) { return false } }
  var W = null, tries = 0
  /* cuenta las visitas a la web (una por sesion del navegador) */
  try { if (!sessionStorage.getItem('vc-vero-ses')) { sessionStorage.setItem('vc-vero-ses', '1'); ls(VISITS, String((+ls(VISITS) || 0) + 1)) } } catch (e) { }

  function mount() {
    if (ls(KEY) === 'off' || document.getElementById('vc-vero')) return
    var lg = document.querySelector('.vc-lang')
    if (!lg) { if (tries++ < 30) setTimeout(mount, 300); return }
    if (!document.getElementById('vc-vero-css')) { var st = document.createElement('style'); st.id = 'vc-vero-css'; st.textContent = CSS; document.head.append(st) }
    var w = W = document.createElement('div'); w.id = 'vc-vero'
    w.innerHTML = '<button type="button" class="vv-i" aria-label="Vero: un consejo y el dato del día"><span class="vv-p" hidden></span><img alt="" src="' + BASE + 'icono.webp" decoding="async"></button>' +
      '<div class="vv-b" role="dialog" aria-label="Vero"><button type="button" class="vv-x" aria-label="Cerrar">×</button><div class="vv-n">Vero</div><div class="vv-t"></div><a class="vv-lk" target="_blank" rel="noopener noreferrer" hidden></a><div class="vv-d"><div class="vv-n">Dato del día</div><div class="vv-f"></div></div><button type="button" class="vv-h">Desactivar a Vero</button></div>'
    var flex = lg.parentNode && lg.parentNode.classList && lg.parentNode.classList.contains('tools')
    if (flex) { w.classList.add('vv-flex'); lg.parentNode.insertBefore(w, lg) } else document.body.append(w)
    document.body.classList.add('vero-on')
    var b = w.querySelector('.vv-b'), t = w.querySelector('.vv-t'), f = w.querySelector('.vv-f'), ic = w.querySelector('.vv-i'), pt = w.querySelector('.vv-p')
    var day = dayN()
    /* aviso temporal (promo.js): un sorteo, una novedad... */
    function promo() { return window.vcPromo && window.vcPromo.pendiente() ? window.vcPromo : null }
    var lk = w.querySelector('.vv-lk')
    /* el enlace guarda a que aviso apunta (al marcarlo como visto, el siguiente pasa a ser el actual) */
    lk.addEventListener('click', function (e) {
      if (lk._go) { e.preventDefault(); b.classList.remove('on'); lk._go(); return }
      if (lk._url) lk.href = lk._url
    })
    pt.hidden = !(ls(KEY) && ls(KEY) !== 'off' && (String(day) !== ls(SEEN) || promo()))
    var dd = w.querySelector('.vv-d')

    /* el icono se coloca a la izquierda del selector de idioma */
    function place() {
      if (!flex) { var r = lg.getBoundingClientRect(); w.style.right = (r.width ? Math.round(document.documentElement.clientWidth - r.left + 8) : 64) + 'px' }
      var ir = ic.getBoundingClientRect()
      /* el bocadillo se abre debajo del icono (sin salirse de la ventana) y la flecha apunta a el */
      var cw = document.documentElement.clientWidth, bw = b.offsetWidth || Math.min(310, cw - 24), cx = ir.left + ir.width / 2
      var R = Math.max(12, Math.min(cw - bw - 12, Math.round(cw - cx - 40)))
      b.style.right = R + 'px'; b.style.top = Math.round(ir.bottom + 10) + 'px'
      b.style.setProperty('--vv-ax', Math.max(14, Math.min(bw - 28, Math.round(cw - cx - R - 7))) + 'px')
    }
    place(); addEventListener('resize', place)
    /* el selector se mueve sin cambiar la ventana (p. ej. al abrirse el panel lateral del atlas): se sigue su contenedor */
    if (window.ResizeObserver && !flex) new ResizeObserver(function () { place() }).observe(lg.offsetParent || document.body)
    document.addEventListener('transitionend', function () { place() }, true)
    new MutationObserver(place).observe(document.body, { attributes: true, attributeFilter: ['class'] })
    /* en "Quienes somos" el selector se desvanece al desplazar: el icono lo sigue */
    function sync() { w.style.opacity = lg.style.opacity || ''; w.style.pointerEvents = lg.style.opacity === '0' ? 'none' : '' }
    new MutationObserver(sync).observe(lg, { attributes: true, attributeFilter: ['style'] }); sync()

    /* primera visita: brillo y botes en amarillo, solo esa vez */
    if (!ls(GLOW)) { ls(GLOW, '1'); ic.classList.add('hi'); setTimeout(function () { ic.classList.remove('hi') }, 16000) }

    var ti = Math.floor(Math.random() * TIPS.length), clicks = 0, ct = 0
    function open() {
      place()
      var pr = promo()
      t.textContent = pr ? pr.texto : TIPS[ti++ % TIPS.length]
      lk.hidden = !pr
      if (pr) {
        lk.textContent = pr.boton; lk.insertAdjacentHTML('beforeend', '<span aria-hidden="true"> →</span>')
        lk._go = pr.go; lk._url = lk.href = pr.url()
        if (lk._go) lk.removeAttribute('target'); else lk.target = '_blank'
        pr.visto()
      }
      f.textContent = FACTS[((day % FACTS.length) + FACTS.length) % FACTS.length]
      dd.hidden = false; delete b.dataset.auto; clearTimeout(hideT)
      b.classList.add('on'); pt.hidden = true; ls(SEEN, String(day))
    }

    /* ---------- consejos por su cuenta: a menudo en "completa"; en "discreta", uno al dia en la guia ---------- */
    function ctx() {
      var p = location.pathname, c = document.body.classList
      if (document.documentElement.dataset.juego === 'eclipse') return 'eclipse'
      if (/\/juegos\//.test(p) || document.documentElement.dataset.juego) return 'juegos'
      if (/ficha\.html/.test(p)) return 'ficha'
      if (/quienes-somos/.test(p)) return 'quien'
      if (c.contains('lugar-on')) return 'lugar'
      if (c.contains('principal-page')) return 'inicio'
      if (c.contains('guide-page')) return 'guia'
      if (c.contains('log-page')) return 'bitacora'
      return 'atlas'
    }
    var hideT = 0, autoT = 0, every = 0, lastAuto = 0, mute = 0, lastCtx = ctx()
    function busy() { return document.getElementById('vc-vero-intro') || document.getElementById('vc-aj') || document.getElementById('vc-big') || pk || (b.classList.contains('on') && b.dataset.auto !== '1') }
    /* si se la ignora, cada vez espera mas para volver a asomarse: 3, 6, 12, 24, 48 min... (maximo 1 h). Al pulsarla, vuelve a empezar */
    /* el tiempo cuenta para toda la web (se guarda en el navegador) y desde que acaba la ultima aparicion, no desde que empieza */
    /* primera visita a la web: como antes, puede volver a salir al cambiar de seccion (45 s como minimo).
       Desde la segunda visita, el tiempo es el mismo para toda la web (2 min, o mas si se la ignora: 4, 8, 16... hasta 1 h) */
    function waitFull(kind) {
      var n = +ls(IGN) || 0
      if (!n && (+ls(VISITS) || 1) <= 1) return kind === 'ctx' ? 45000 : 120000
      return Math.min(120000 * Math.pow(2, n), 3600000)
    }
    function endInt() { ls(LAST, String(Date.now())) }
    /* registro de consejos ya mostrados: primero los que aun no ha dicho; si ya los dijo todos, el que dijo hace mas tiempo */
    function pickTip(c) {
      var l = CTX[c] || TIPS, seen = []
      try { seen = JSON.parse(ls(SHOWN) || '[]') || [] } catch (e) { seen = [] }
      var fresh = l.filter(function (x) { return seen.indexOf(x) < 0 }), tip
      if (fresh.length) tip = fresh[Math.floor(Math.random() * fresh.length)]
      else tip = l.slice().sort(function (a, b) { return seen.indexOf(a) - seen.indexOf(b) })[0]
      seen = seen.filter(function (x) { return x !== tip }); seen.push(tip)
      ls(SHOWN, JSON.stringify(seen.slice(-60)))
      return tip
    }
    function auto(kind) {
      var m = ls(KEY); if (!m || m === 'off' || !W || busy() || Date.now() < mute) return
      var c = ctx()
      lastAuto = Date.now()
      if (m === 'full') {
        if (Date.now() - (+ls(LAST) || 0) < waitFull(kind)) return
        var pr = promo()
        endInt(); peek(c, pr ? pr.texto : pickTip(c), pr); return
      }
      t.textContent = pickTip(c); lk.hidden = true; dd.hidden = true; b.dataset.auto = '1'; b.classList.add('on'); place()
      clearTimeout(hideT); hideT = setTimeout(function () { if (b.dataset.auto === '1') { b.classList.remove('on'); endInt() } }, 12000)
    }

    /* modo completa: Vero se asoma por el borde inferior, resplandeciendo; si se pulsa, se abre en grande con el consejo */
    var pk = null, pkT = 0, PKS = 'vc-vero-pk'
    /* la asomada se guarda en la sesion: si se cambia de pagina, la nueva la vuelve a poner donde estaba */
    function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v) } catch (e) { return null } }
    function sideOk(c, sd) { return (SIDES[c] || ['l', 'r']).indexOf(sd) >= 0 }
    function pkPlace(el, side, pos) {
      var vw = document.documentElement.clientWidth, vh = window.innerHeight, wpk = vw < 520 ? 120 : 150
      el.className = 's-' + side; el.style.left = ''; el.style.top = ''
      if (side === 'b') el.style.left = Math.round(Math.max(12, Math.min(vw - wpk - 12, pos != null ? pos : vw * (.12 + Math.random() * .58)))) + 'px'
      else el.style.top = Math.round(Math.max(70, Math.min(vh - wpk - 20, pos != null ? pos : vh * (.22 + Math.random() * .4)))) + 'px'
    }
    function pkIn(el, still) {
      /* still: aparece ya asomada (viene de otra pagina), sin volver a deslizarse */
      if (still) el.style.transition = 'none'
      requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('on'); if (still) requestAnimationFrame(function () { requestAnimationFrame(function () { el.style.transition = '' }) }) }) })
    }
    function pkTimer(el) {
      clearTimeout(pkT); pkT = setTimeout(function () { if (pk === el) ls(IGN, String((+ls(IGN) || 0) + 1)); hidePeek() }, Math.max(0, el._until - Date.now()))
    }
    function pkSave(el) {
      var m = /s-(\w)/.exec(el.className), sd = m ? m[1] : 'r'
      ss(PKS, JSON.stringify({ tip: el._tip, pr: !!el._pr, side: sd, pos: parseInt(sd === 'b' ? el.style.left : el.style.top, 10) || 0, until: el._until }))
    }
    function peek(c, tip, pr, keep) {
      if (pk || document.getElementById('vc-big')) return
      var el = pk = document.createElement('button'); el.type = 'button'; el.id = 'vc-peek'; el.setAttribute('aria-label', 'Vero tiene un consejo para ti')
      el.innerHTML = '<span class="pk-s" aria-hidden="true">✦</span><img alt="" src="' + BASE + 'p-asoma.webp" decoding="async">'
      /* por donde se asoma: abajo solo donde no tapa nada importante; en el resto, por los laterales */
      var sides = SIDES[c] || ['l', 'r'], still = !!(keep && sideOk(c, keep.side))
      if (still) pkPlace(el, keep.side, keep.pos); else pkPlace(el, sides[Math.floor(Math.random() * sides.length)])
      el._c = c; el._tip = tip; el._pr = pr; el._until = Date.now() + (keep ? Math.max(6000, keep.until - Date.now()) : 15000)
      document.body.append(el)
      var im = el.querySelector('img'), shown = false
      var show = function () { if (shown || pk !== el) return; shown = true; pkIn(el, still) }
      if (im.complete && im.naturalWidth) show(); else { im.onload = show; im.onerror = function () { hidePeek() } }
      pkTimer(el); pkSave(el)
      el.addEventListener('click', function () {
        /* si se ha cambiado de seccion, el consejo y la pose son los de donde se esta ahora */
        var c2 = ctx(), t2 = el._pr ? el._tip : (c2 === el._c ? el._tip : pickTip(c2))
        var ps = PICS[c2] || ['saluda'], pose = ps[Math.floor(Math.random() * ps.length)]
        var r = im.getBoundingClientRect(); clearTimeout(pkT); ls(IGN, '0'); ss(PKS, null); pk = null; el.remove()
        bigOpen(t2, BASE + (pose === 'saluda' ? 'saluda' : 'g-' + pose) + '.webp', r, el._pr)
      })
      /* precarga las poses de esta seccion para que el consejo grande salga al momento */
      ;(PICS[c] || ['saluda']).forEach(function (q) { new Image().src = BASE + (q === 'saluda' ? 'saluda' : 'g-' + q) + '.webp' })
    }
    /* al cambiar de seccion sigue asomada; si estaba por abajo y ahi estorba, se pasa a un lateral */
    function peekMove(c) {
      var el = pk; if (!el) return
      el._until = Math.max(el._until, Date.now() + 6000); pkTimer(el)
      var m = /s-(\w)/.exec(el.className)
      if (m && sideOk(c, m[1])) { pkSave(el); return }
      el.classList.remove('on')
      setTimeout(function () {
        if (pk !== el) return
        var al = SIDES[c] || ['l', 'r']; pkPlace(el, al[Math.floor(Math.random() * al.length)]); pkIn(el, false); pkSave(el)
      }, reduced() ? 0 : 500)
    }
    function hidePeek() {
      clearTimeout(pkT); ss(PKS, null); if (!pk) return
      endInt()
      var el = pk; pk = null; el.classList.remove('on'); setTimeout(function () { el.remove() }, reduced() ? 0 : 700)
    }
    /* viene de otra pagina con Vero asomada: se vuelve a poner (salvo en una ficha abierta encima, donde ya se ve la de debajo) */
    function peekRestore() {
      if (ls(KEY) !== 'full') { ss(PKS, null); return }
      var sv = null; try { sv = JSON.parse(ss(PKS) || 'null') } catch (e) { }
      if (!sv || !(sv.until > Date.now() + 1000)) { ss(PKS, null); return }
      try { if (window.parent !== window && window.parent.document.getElementById('vc-peek')) return } catch (e) { }
      if (busy()) return
      var c = ctx(), pr = sv.pr ? window.vcPromo || null : null
      peek(c, sv.pr && !pr ? pickTip(c) : sv.tip, pr, sv)
    }
    function bigOpen(tip, src, from, pr) {
      var o = document.createElement('div'); o.id = 'vc-big'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Vero')
      o.innerHTML = '<div class="vb-bd"></div><div class="vb-in"><img class="vb-img" alt="" src="' + src + '"><div class="vb-card"><div class="vv-n">Vero</div><p class="vb-t"></p><div class="vb-bt"><button type="button" class="vb-ok">¡Gracias, Vero!</button></div></div></div>'
      o.querySelector('.vb-t').textContent = tip
      if (pr) {
        var a = document.createElement('a'); a.className = 'vb-lk'; a.rel = 'noopener noreferrer'
        a.textContent = pr.boton; a.insertAdjacentHTML('beforeend', '<span aria-hidden="true"> →</span>')
        var go = pr.go, u0 = a.href = pr.url()
        if (go) a.addEventListener('click', function (e) { e.preventDefault(); close(); go() })
        else { a.target = '_blank'; a.addEventListener('click', function () { a.href = u0 }) }
        o.querySelector('.vb-bt').append(a); pr.visto()
      }
      document.body.append(o)
      var img = o.querySelector('.vb-img')
      var pop = function () {
        if (reduced() || !img.animate || !from) return
        var r = img.getBoundingClientRect(), fx = from.left + from.width / 2 - (r.left + r.width / 2), fy = from.top + from.height / 2 - (r.top + r.height / 2)
        img.animate([{ transform: 'translate(' + fx + 'px,' + fy + 'px) scale(.2)', opacity: .2 }, { transform: 'translate(' + fx * .08 + 'px,' + fy * .08 + 'px) scale(1.05)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 750, easing: 'cubic-bezier(.22,.9,.3,1)' })
      }
      if (img.complete && img.naturalWidth) pop(); else img.onload = pop
      var closed = false
      function close() {
        if (closed) return; closed = true; document.removeEventListener('keydown', key, true); endInt()
        o.classList.add('out'); setTimeout(function () { o.remove() }, reduced() ? 0 : 400)
      }
      function key(e) { if (e.key === 'Escape') { e.stopPropagation(); close() } }
      document.addEventListener('keydown', key, true)
      o.querySelector('.vb-ok').addEventListener('click', close)
      o.querySelector('.vb-bd').addEventListener('click', close)
      var fine = false; try { fine = matchMedia('(hover: hover) and (pointer: fine)').matches } catch (e) { }
    if (fine) setTimeout(function () { try { o.querySelector('.vb-ok').focus({ preventScroll: true }) } catch (e) { } }, reduced() ? 30 : 700)
    }
    function guideTip() {
      /* en «discreta», un consejo al día en la guía y otro en los juegos */
      var c0 = ctx(), K = c0 === 'juegos' ? TIPDAY + '-juegos' : TIPDAY
      if (ls(KEY) !== 'on' || (c0 !== 'guia' && c0 !== 'juegos') || ls(K) === String(day)) return
      clearTimeout(autoT); autoT = setTimeout(function () { if (ctx() === c0 && ls(K) !== String(day)) { ls(K, String(day)); auto() } }, 10000)
    }
    function schedule() {
      clearTimeout(autoT); clearInterval(every)
      if (ls(KEY) === 'full') {
        /* el primer intento espera a que se cierre lo que haya abierto (Ajustes, la presentacion...) y deja 3 s de margen */
        var first = function (late) {
          if (busy()) { autoT = setTimeout(function () { first(true) }, 1500); return }
          if (late) { autoT = setTimeout(function () { auto('ctx') }, 3000); return }
          auto('ctx')
        }
        autoT = setTimeout(first, 7000)
        every = setInterval(function () { auto('periodic') }, 30000)
      } else guideTip()
    }
    schedule()
    peekRestore()
    new MutationObserver(function () {
      var c = ctx(); if (c === lastCtx) return; lastCtx = c
      if (b.dataset.auto === '1') b.classList.remove('on')
      if (pk) { peekMove(c); return }
      if (ls(KEY) === 'full') { clearTimeout(autoT); autoT = setTimeout(function () { auto('ctx') }, 2500) } else guideTip()
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] })
    b.addEventListener('pointerenter', function () { delete b.dataset.auto })
    b.addEventListener('focusin', function () { delete b.dataset.auto })
    W.schedule = schedule
    ic.addEventListener('click', function () {
      ic.classList.remove('hi')
      if (!ls(KEY)) { intro(ic); return }
      clearTimeout(ct); clicks++; ct = setTimeout(function () { clicks = 0 }, 1500)
      if (clicks >= 5) { clicks = 0; place(); lk.hidden = true; t.textContent = '¡Eh, que me despeinas!'; f.textContent = FACTS[(day + 3) % FACTS.length]; b.classList.add('on'); return }
      if (b.classList.contains('on')) b.classList.remove('on'); else open()
    })
    w.querySelector('.vv-x').addEventListener('click', function () { if (b.dataset.auto) { mute = Date.now() + 120000; endInt() } b.classList.remove('on') })
    w.querySelector('.vv-h').addEventListener('click', function () {
      ls(KEY, 'off')
      t.textContent = 'Vero desactivada. Podrás volver a activarla en Ajustes, dentro del menú.'
      w.querySelector('.vv-d').hidden = true; w.querySelector('.vv-h').hidden = true
      setTimeout(off, 2600)
    })
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') b.classList.remove('on') })
  }

  function off() { if (W) { W.remove(); W = null } document.body.classList.remove('vero-on') }
  /* cambio de modo (desde la presentacion o desde Ajustes) */
  function setMode(m) {
    ls(KEY, m === 'off' || m === 'full' ? m : 'on')
    /* al elegir Completa a mano (aunque ya lo estuviera), se empieza de cero: sin esperas acumuladas, para que se asome pronto */
    if (m === 'full') { ls(IGN, '0'); ls(LAST, '0') }
    if (m === 'off') { off(); return }
    if (!W) { tries = 0; mount() } else if (W.schedule) W.schedule()
  }

  /* presentacion: Vero sale del icono, grande, se presenta y se elige el modo (con vista previa animada) */
  var MODES = [
    ['off', 'Desactivada', 'No aparezco en ningún sitio.', 'La web tal cual, sin mí. Podrás activarme cuando quieras desde Ajustes.'],
    ['on', 'Discreta', 'En mi icono y en las fichas; casi no molesto.', 'Mi icono junto al idioma, datos curiosos en las fichas y, de vez en cuando, un consejo en la guía. Si se acerca un evento del cielo, un sorteo o una promoción, te avisaré en mi icono.'],
    ['full', 'Completa', '¡Me asomaré de vez en cuando! Púlsame si quieres un consejo.', 'Aparezco a menudo con consejos por toda la web, te aviso de eventos del cielo, sorteos y promociones, y aquí llegará todo lo nuevo que prepare.']
  ]
  function intro(ic) {
    if (document.getElementById('vc-vero-intro')) return
    var o = document.createElement('div'); o.id = 'vc-vero-intro'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Vero')
    o.innerHTML = '<div class="vi-bd"></div><div class="vi-in"><img class="vi-img" alt="" src="' + BASE + 'saluda.webp" decoding="async"><div class="vi-card">' +
      '<img class="vi-mini" alt="" src="' + BASE + 'saluda.webp" decoding="async"><div class="vv-n">Vero</div><h2 class="vi-h vi-line" style="animation-delay:.5s">¡Hola! Soy Vero Andromedasis</h2>' +
      '<p class="vi-line" style="animation-delay:.8s">Me flipa el cielo, así que te acompaño por la web con consejos para empezar a observar, un dato curioso cada día y avisos de eventos del cielo, sorteos y promociones.</p>' +
      '<p class="vi-q vi-line" style="animation-delay:1.1s">Vivo en este icono, junto al idioma, y tú decides cuánto te acompaño:</p>' +
      '<div class="vi-ms vi-line" role="radiogroup" aria-label="Modo de Vero" style="animation-delay:1.3s">' + MODES.map(function (m) { return '<button type="button" class="vi-m" role="radio" aria-checked="false" data-m="' + m[0] + '"><b>' + m[1] + '</b><span>' + m[2] + '</span></button>' }).join('') + '</div>' +
      '<div class="vi-acts vi-line" style="animation-delay:1.5s"><button type="button" class="vi-go" disabled>Elegir este modo</button><button type="button" class="vi-later">Ahora no</button></div>' +
      '<p class="vi-s vi-line" style="animation-delay:1.7s">Podrás cambiar tu decisión cuando quieras en Ajustes, dentro del menú.</p></div>' +
      '<div class="vi-pv" aria-hidden="true"><div class="vp"><div class="vp-scr"><div class="vp-bar"><i></i><i class="vp-sp"></i><i class="vp-ic"></i><i class="vp-fl"></i><i></i></div>' +
      '<div class="vp-body"><div class="vp-l w1"></div><div class="vp-l w2"></div><div class="vp-card"><div class="vp-l w3"></div><div class="vp-l w2"></div><div class="vp-tc"><i></i><div class="vp-l w4"></div></div></div></div>' +
      '<div class="vp-bb b1"><i class="vp-pic" style="background-image:url(' + BASE + 'p-saluda.webp)"></i></div><div class="vp-bb b2"><i class="vp-pic" style="background-image:url(' + BASE + 'p-telescopio.webp)"></i></div><div class="vp-bb b3"><i class="vp-pic" style="background-image:url(' + BASE + 'p-senala.webp)"></i></div><div class="vp-new">Próximamente, más cosas</div><i class="vp-pk"></i></div><p class="vp-cap"></p></div></div></div>'
    document.body.append(o)
    /* en movil Vero va dentro del cartel (la imagen grande se oculta) para que nunca quede cortada */
    var img = o.querySelector(window.innerWidth <= 700 ? '.vi-mini' : '.vi-img'), card = o.querySelector('.vi-card'), inn = o.querySelector('.vi-in'), go = o.querySelector('.vi-go'), vp = o.querySelector('.vp'), cap = o.querySelector('.vp-cap'), done = false, sel = null
    function sparks() {
      if (reduced()) return
      var ir = ic.getBoundingClientRect(), cx = ir.left + ir.width / 2, cy = ir.top + ir.height / 2
      for (var i = 0; i < 14; i++) {
        var s = document.createElement('div'); s.className = 'vi-sp'; s.textContent = i % 3 ? '✦' : '✧'; s.style.left = cx + 'px'; s.style.top = cy + 'px'; o.append(s)
        var a = Math.random() * Math.PI * 2, r = 60 + Math.random() * 190
        var an = s.animate ? s.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 }, { transform: 'translate(calc(-50% + ' + Math.cos(a) * r + 'px),calc(-50% + ' + Math.sin(a) * r + 'px)) scale(1.1)', opacity: 0 }], { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.2,.8,.3,1)', delay: Math.random() * 150 }) : null
        if (an) an.onfinish = (function (el) { return function () { el.remove() } })(s); else s.remove()
      }
    }
    function pop() {
      if (reduced() || !img.animate) return
      var ir = ic.getBoundingClientRect(), r = img.getBoundingClientRect()
      var fx = ir.left + ir.width / 2 - (r.left + r.width / 2), fy = ir.top + ir.height / 2 - (r.top + r.height / 2)
      img.animate([
        { transform: 'translate(' + fx + 'px,' + fy + 'px) scale(.06) rotate(-24deg)', opacity: 0 },
        { transform: 'translate(' + fx * .1 + 'px,' + fy * .1 + 'px) scale(1.08) rotate(4deg)', opacity: 1, offset: .72 },
        { transform: 'none', opacity: 1 }
      ], { duration: 900, easing: 'cubic-bezier(.22,.9,.3,1)' })
    }
    if (img.complete) { pop() } else { img.style.opacity = '0'; img.addEventListener('load', function () { img.style.opacity = ''; pop() }); img.addEventListener('error', function () { img.style.display = 'none' }) }
    sparks()
    /* al elegir un modo, Vero y el cartel se apartan a la izquierda y a la derecha se ve como queda */
    o.querySelector('.vi-ms').addEventListener('click', function (e) {
      var bt = e.target.closest('.vi-m'); if (!bt || done) return
      sel = bt.dataset.m
      ;[].forEach.call(o.querySelectorAll('.vi-m'), function (x) { x.setAttribute('aria-checked', String(x === bt)) })
      vp.className = 'vp m-' + sel
      MODES.forEach(function (m) { if (m[0] === sel) cap.textContent = m[3] })
      inn.classList.add('pv'); go.disabled = false
      /* en movil la vista previa queda debajo: se acerca para que se vea */
      if (window.innerWidth <= 700) setTimeout(function () { try { o.querySelector('.vi-pv').scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'nearest' }) } catch (e) { } }, 420)
    })
    function close(cb) {
      if (done) return; done = true
      o.classList.add('out'); setTimeout(function () { o.remove(); if (cb) cb() }, reduced() ? 0 : 500)
    }
    function say(text) {
      inn.classList.remove('pv')
      /* en movil Vero va dentro del cartel: vuelve a salir (saludando) en la despedida */
      card.innerHTML = '<img class="vi-mini vi-bye" alt="" src="' + BASE + 'saluda.webp"><div class="vv-n">Vero</div><p class="vi-h" style="font-size:22px;margin:6px 0 0"></p><div style="clear:both"></div>'
      card.querySelector('.vi-h').textContent = text
      o.scrollTop = 0
    }
    go.addEventListener('click', function () {
      if (done || !sel) return
      var m = sel
      ls(KEY, m)
      if (m === 'off') { say('Entendido, no te molestaré más. Podrás volver a activarme en Ajustes, dentro del menú.'); setTimeout(function () { close(function () { setMode('off') }) }, 2800); return }
      say(m === 'full' ? '¡Genial! Prepárate, que tengo mucho que contarte.' : '¡Genial! Estaré por aquí, sin molestar.'); sparks()
      setTimeout(function () { close(function () { setMode(m) }) }, 1800)
    })
    /* «Ahora no»: se cierra sin decidir; se puede elegir luego en Ajustes o volviendo a pulsar el icono */
    o.querySelector('.vi-later').addEventListener('click', function () { close() })
    /* cerrar sin decidir: la presentacion volvera a salir la proxima vez */
    o.querySelector('.vi-bd').addEventListener('click', function () { if (!ls(KEY)) close() })
    var onKey = function (e) { if (e.key === 'Escape' && !done && !ls(KEY)) { document.removeEventListener('keydown', onKey, true); close() } }
    document.addEventListener('keydown', onKey, true)
    /* el foco solo con raton y teclado: en moviles tactiles algunos navegadores (Samsung Internet) desplazan la ventana al enfocar y la presentacion se ve cortada por arriba */
    o.scrollTop = 0; setTimeout(function () { o.scrollTop = 0 }, 60)
    var fine = false; try { fine = matchMedia('(hover: hover) and (pointer: fine)').matches } catch (e) { }
    if (fine) setTimeout(function () { var f = o.querySelector('.vi-m'); try { f.focus({ preventScroll: true }) } catch (e) { } o.scrollTop = 0 }, reduced() ? 50 : 1700)
  }

  window.vcVero = { mount: function () { tries = 0; mount() }, off: off, mode: setMode }
  function start() { (window.requestIdleCallback || function (fn) { setTimeout(fn, 1200) })(mount) }
  if (document.readyState === 'complete') start(); else addEventListener('load', start)
})()
