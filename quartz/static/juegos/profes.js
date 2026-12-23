/* Guía para profes de los Juegos interestelares: textos en los tres idiomas, tarjetas de los juegos y ficha para imprimir.
   Si cambia un juego (rondas, niveles, modo clase), hay que repasar aquí su descripción. */
;(function () {
  const { T, LANG, JUEGOS, ICO, juegoUrl, colores, esc, $, $$ } = VJ

  /* temas y sus juegos; «clase»: tiene modo clase de verdad (def.clase en su archivo); «quinto»: hecho para 5.º de Primaria */
  const TEMAS = [
    ['sol', ['sistema-solar', 'distancias']],
    ['tierra', ['fases-luna', 'eclipses', 'estaciones']],
    ['cielo', ['que-objeto', 'verdadero', 'donde-esta']],
    ['explora', ['linea-tiempo', 'orbitas', 'clasifica']],
    ['memoria', ['parejas', 'puzle']]
  ]
  const CLASE = ['que-objeto', 'verdadero', 'donde-esta', 'orbitas']
  const QUINTO = ['sistema-solar', 'fases-luna', 'linea-tiempo', 'clasifica', 'estaciones', 'eclipses']

  const TX = {
    es: {
      titulo: 'Para profes', sub: 'Los Juegos interestelares en el aula',
      h: 'Astronomía para jugar en clase',
      ent: 'Trece juegos para descubrir el cielo, seis de ellos con fotos reales hechas con telescopio. Aquí tienes qué se aprende con cada uno, cuánto dura y para qué curso puede servirte.',
      vero: '¡Hola! Soy Vero. En los juegos explico las respuestas, así que equivocarse también cuenta.',
      bImp: 'Imprimir la ficha', bJug: 'Ver los juegos', bCop: 'Copiar el enlace',
      copiado: 'Enlace copiado. Ya puedes pasárselo a otra persona.', copia: 'Copia este enlace: ',
      datos: [
        ['Gratis y sin registro', 'No hay que crear cuentas. Los juegos no piden nombres ni correos.'],
        ['Qué necesitas', 'Un navegador con internet: ordenador, tableta o móvil. Para el modo clase, proyector o pizarra digital.'],
        ['El progreso', 'Las medallas y los récords se guardan solo en el navegador con el que se juega. La web cuenta visitas con una analítica sin cookies (Umami).'],
        ['Tres idiomas', 'Español, inglés y francés. Se cambia con la bandera de arriba, también para la ficha.']
      ],
      indice: [['clase', 'Modo clase'], ['juegos', 'Los 13 juegos'], ['sesiones', 'Dos sesiones preparadas'], ['ficha', 'Ficha y soluciones']],
      clH: 'Cómo funciona el modo clase',
      clE: 'Es un concurso por equipos en una sola pantalla. Lo tienen cuatro juegos: {que-objeto}, {verdadero}, {donde-esta} y {orbitas}.',
      pasos: [
        'Abre el juego y, en «¿Cómo jugáis?», elige «Modo clase».',
        'Elige 2, 3 o 4 equipos. Cada uno tiene su zona de color en la pantalla.',
        'Sale la pregunta y cada equipo marca una respuesta en su zona. Puede cambiarla mientras no se muestre la solución. No hay reloj: el ritmo lo pones tú.',
        'Pulsa «Mostrar la solución». Se ve qué equipos han acertado, cada acierto suma un punto y Vero explica el porqué.',
        'Al terminar sale el pódium, con empates si los hay, y un repaso de la ronda.'
      ],
      pant: ['Con 2 equipos', 'Con 3 o 4 equipos'], foto: 'Pregunta',
      pantAlt: ['Pantalla con el equipo rojo a la izquierda, la pregunta en el centro y el equipo azul a la derecha', 'Pantalla con un equipo en cada esquina, rojo, azul, verde y amarillo, y la pregunta en el centro'],
      trucos: [
        '<b>Letra grande.</b> Pon el navegador a pantalla completa (F11 en muchos ordenadores): en pantallas grandes, el texto del modo clase crece.',
        '<b>Respuestas a la vista.</b> Lo que marca un equipo lo ven los demás. Si quieres evitar copias, que lo escriban antes en un papel.',
        '<b>Sonido.</b> Los juegos tienen música. Se apaga con el botón del altavoz, arriba.',
        '<b>Puntos.</b> Los de los equipos no se guardan: apúntalos si vais a seguir otro día.',
        '<b>¿Y los otros nueve juegos?</b> No tienen equipos, pero funcionan bien por parejas o saliendo a la pizarra por turnos.'
      ],
      jH: 'Los 13 juegos', jE: 'Los cursos y los tiempos son orientativos: nadie conoce a tu grupo como tú. Los seis que llevan la estrella se crearon pensando en Ciencias de la Naturaleza de 5.º de Primaria.',
      todos: 'Todos', conClase: 'Con modo clase', filtra: 'Filtrar los juegos',
      temas: { sol: 'Sistema solar y distancias', tierra: 'Tierra y Luna', cielo: 'Estrellas, nebulosas y galaxias', explora: 'Exploración espacial y cuidado del planeta', memoria: 'Memoria y atención' },
      eApr: 'Se aprende', eCurso: 'Curso', eDura: 'Dura', eModos: 'Modos', quinto: '★ Creado para 5.º de Primaria', comenta: 'Para comentar después', temasF: { sol: 'Sistema solar', tierra: 'Tierra y Luna', cielo: 'Estrellas y galaxias', explora: 'Exploración', memoria: 'Memoria' }, ver: ['Ver respuesta', 'Ocultar respuesta'], grande: ['Ver en grande', 'Cerrar'], abrir: 'Abrir el juego',
      j: {
        'sistema-solar': ['El orden de los ocho planetas desde el Sol y cómo se comparan sus tamaños.', '5.º y 6.º de Primaria', 'Unos 5 min', '«Desde el Sol» o «Por tamaño». 4 rondas, de 4 a 8 planetas.',
          '¿Qué tienen en común los cuatro planetas más cercanos al Sol?', 'Son rocosos y más pequeños que los otros cuatro, que son gigantes y no tienen un suelo firme como el nuestro.'],
        'distancias': ['Lo lejos que está cada cosa: de la Luna a otras galaxias, y qué es un año luz.', '6.º de Primaria a 2.º de ESO', 'Unos 6 min', 'Un solo nivel. 5 rondas de 4 objetos.',
          'Las Pléyades están a unos 444 años luz. ¿Las vemos como son hoy?', 'No: las vemos como eran hace unos 444 años, que es lo que ha tardado su luz en llegar.'],
        'fases-luna': ['El orden de las fases, sus nombres y por qué la Luna parece cambiar de forma.', '5.º y 6.º de Primaria', 'Unos 5 min', '«Las 4 fases» o «Las 8 fases». 4 rondas.',
          '¿Es la sombra de la Tierra la que hace las fases?', 'No. El Sol ilumina media Luna y, según dónde esté ella, vemos más o menos parte de esa mitad. La sombra de la Tierra solo la tapa en los eclipses de Luna.'],
        'eclipses': ['Qué colocación del Sol, la Tierra y la Luna da un eclipse, y por qué hay mareas.', '5.º y 6.º de Primaria', 'Unos 10 min', 'Simulador con 7 retos: 5 moviendo la Luna y 2 preguntas.',
          '¿Por qué un eclipse total de Sol solo se ve desde una franja estrecha?', 'Porque la sombra más oscura de la Luna, al llegar a la Tierra, es muy pequeña. Buen momento para recordar que nunca se mira al Sol sin gafas especiales de eclipse.'],
        'estaciones': ['La rotación (día y noche), la traslación (el año) y por qué la inclinación del eje causa las estaciones.', '5.º y 6.º de Primaria', 'Unos 10 min', 'Simulador con 7 retos: 5 moviendo la Tierra y 2 preguntas.',
          '¿Por qué en Argentina la Navidad cae en verano?', 'Porque en diciembre es el hemisferio sur el que se inclina hacia el Sol: recibe rayos más directos y tiene más horas de luz.'],
        'que-objeto': ['A distinguir en una foto una estrella, un planeta, una galaxia, una nebulosa o un cúmulo.', 'Explorador/a: 3.º a 6.º de Primaria. Observador/a: ESO', 'Unos 5 min; en modo clase, 10–15', '2 niveles, 10 preguntas. Un jugador, multijugador o modo clase.',
          '¿Cómo se distingue en una foto una galaxia de una nebulosa?', 'La galaxia suele verse ovalada, con el centro más brillante. La nebulosa es una nube de gas y polvo, de forma irregular y a menudo rojiza.'],
        'verdadero': ['Datos curiosos del cielo, y a dudar de ideas muy extendidas que son falsas.', '5.º de Primaria a 2.º de ESO', 'Unos 5 min; en modo clase, 10–15', '10 frases por ronda. Un jugador, multijugador o modo clase.',
          '¿Qué frase falsa te habrías creído? ¿Dónde lo comprobarías?', 'Sirve para hablar de fuentes fiables: las fichas del Atlas, un libro de la biblioteca, la web de la ESA o de la NASA…'],
        'donde-esta': ['Qué es una constelación, cómo se dibujan varias y qué objetos hay en ellas.', '6.º de Primaria a 2.º de ESO', 'Unos 4 min; en modo clase, unos 10', 'Una pregunta por cada objeto lejano del Atlas. Un jugador, multijugador o modo clase.',
          '¿Las estrellas de una constelación están juntas en el espacio?', 'Casi nunca. Desde aquí las vemos en la misma dirección, pero están a distancias muy distintas.'],
        'linea-tiempo': ['Los grandes momentos de la exploración espacial, del Sputnik (1957) a los robots de Marte.', '5.º y 6.º de Primaria', 'Unos 6 min', 'Fácil (4 momentos) o difícil (6). 4 rondas.',
          '¿Qué momento os parece más importante y por qué?', 'No hay una respuesta única. Un dato para pensar: entre el primer satélite y la llegada a la Luna pasaron solo 12 años.'],
        'orbitas': ['Para qué sirven los satélites y por qué unos van bajos y rápidos y otros parecen quietos.', '1.º y 2.º de ESO', 'Unos 5 min; en modo clase, 10–12', '8 preguntas. Un jugador, multijugador o modo clase.',
          '¿Por qué una antena parabólica no tiene que moverse para seguir a su satélite?', 'Porque apunta a un satélite geoestacionario: tarda un día en dar la vuelta, lo mismo que la Tierra en girar, y desde el suelo parece quieto.'],
        'clasifica': ['Los tipos de astros, los tipos de contaminación y la diferencia entre paliar el cambio climático y prevenir sus daños.', '5.º y 6.º de Primaria', 'Unos 7 min cada reto', '3 retos: «Astros», «Contaminación» y «¿Paliar o prevenir?». 4 rondas de 6 tarjetas.',
          '¿Qué podríamos cambiar en el cole para gastar menos energía y ver más estrellas?', 'Algunas ideas: apagar luces y pantallas que nadie usa, farolas que solo iluminen el suelo, venir andando o en bici.'],
        'parejas': ['A reconocer los objetos del Atlas por su foto y su nombre, ejercitando la memoria.', '3.º a 6.º de Primaria', 'De 3 a 6 min', 'Fácil, normal o difícil: 4, 6 u 8 parejas.',
          '¿Por qué unos objetos se llaman M42 y otros NGC 253?', 'Son números de catálogo. La M viene de Charles Messier, que hizo el suyo en el siglo XVIII. NGC es el Nuevo Catálogo General, de 1888.'],
        'puzle': ['A mirar con calma una foto del cielo: colores, formas y brillos.', '1.º a 6.º de Primaria', 'De 3 a 10 min', 'Tableros de 3 × 3, 4 × 4 o 5 × 5. Se elige la foto o sale al azar.',
          '¿En qué te has fijado para colocar las piezas?', 'Color, forma y brillo: las mismas pistas que se usan en astronomía para saber qué es un objeto.']
      },
      sH: 'Dos sesiones de 50 minutos', sE: 'Una propuesta para empezar. Quita, añade o cambia lo que quieras.', min: 'min',
      ses: [
        ['La Tierra, la Luna y el Sol', '5.º y 6.º de Primaria. Acaba con la ficha.', [
          [5, 'Pregunta de entrada: ¿por qué la Luna cambia de forma? Apunta las ideas sin corregirlas.'],
          [8, '{fases-luna}, con «Las 4 fases». En cada ronda sale a la pizarra una persona distinta.'],
          [12, '{eclipses}, por parejas o en la pizarra.'],
          [12, '{estaciones}, igual que el anterior.'],
          [10, 'La ficha impresa, cada cual la suya.'],
          [3, 'Volved a las ideas del principio: ¿cuáles cambiaríais?']]],
        ['Concurso por el universo', '6.º de Primaria a 2.º de ESO. En modo clase.', [
          [5, 'Haz 3 o 4 equipos. Norma: primero se habla, luego se marca.'],
          [8, 'Calentamiento con todo el grupo: {sistema-solar}, «Desde el Sol».'],
          [13, '{que-objeto} en modo clase, nivel Explorador/a.'],
          [13, '{verdadero} en modo clase. Antes de ver la solución, un equipo explica por qué lo cree.'],
          [7, 'Para comentar: ¿cómo se distingue una galaxia de una nebulosa?'],
          [4, 'Cada equipo cuenta una cosa que no sabía.']]]
      ],
      fH: 'Ficha para imprimir', fE: 'Una hoja A4 para el alumnado y otra con las soluciones. Se imprimen por separado y se leen bien en blanco y negro. Encaja con la primera sesión.',
      f1: 'Ficha del alumnado', f2: 'Soluciones', bSol: 'Imprimir las soluciones',
      fi: {
        t: 'Mi cuaderno del cielo', hola: '¡Hola! Soy Vero. ¿Me ayudas a ordenar el cielo?', casa: 'Sigue jugando en casa', dib: 'Dibuja lo que más te ha gustado', ts: 'Soluciones de la ficha', web: 'Vero Cosmos · verocosmos.com', d: ['Nombre', 'Curso', 'Fecha'],
        e1: 'Los planetas', n1: 'Los dibujos no están a escala.', p1: 'Numéralos del 1 al 8: el 1 es el más cercano al Sol. Después, colorea los cuatro planetas rocosos.',
        pl: ['Saturno', 'Venus', 'Neptuno', 'Tierra', 'Júpiter', 'Mercurio', 'Urano', 'Marte'],
        s1: 'Rocosos: Mercurio, Venus, Tierra y Marte.',
        e2: 'Las fases de la Luna', p2: 'Escribe el nombre de cada fase: luna nueva, cuarto creciente, luna llena o cuarto menguante. En la casilla, numéralas en orden empezando por la luna nueva.',
        fa: ['luna llena', 'cuarto menguante', 'luna nueva', 'cuarto creciente'], n2: 'La parte blanca es la iluminada. Así se ven desde el hemisferio norte.',
        e3: '¿Qué eclipse es?', p3: 'Escribe si es un eclipse de Sol o de Luna y en qué fase está la Luna. El dibujo no está a escala.',
        as: ['Sol', 'Luna', 'Tierra'], ecl: 'Eclipse de', fas: 'Fase', r3: [['Sol', 'luna nueva'], ['Luna', 'luna llena']], n3: 'Recuerda: nunca mires al Sol sin gafas especiales de eclipse.',
        e4: '¿Verdadero o falso?', p4: 'Rodea V o F.', v: 'V', f: 'F',
        vf: [['El Sol es una estrella.', 1, 'Es la más cercana a la Tierra.'],
          ['La Luna tiene luz propia.', 0, 'Refleja la luz del Sol.'],
          ['Cuando en España es invierno, en Argentina es verano.', 1, 'Los dos hemisferios tienen las estaciones al revés.'],
          ['La Tierra tarda 24 horas en dar una vuelta alrededor del Sol.', 0, 'Tarda 365 días y unas 6 horas. En unas 24 horas gira sobre sí misma.'],
          ['En verano hace calor porque la Tierra está más cerca del Sol.', 0, 'Es por la inclinación del eje. En julio la Tierra está en su punto más lejano.']],
        e5: 'Lo que he aprendido', p5: 'Cuenta con tus palabras algo que antes no sabías.', s5: 'Respuesta y dibujo libres. Valora que lo explique con sus palabras y que la idea sea correcta.'
      }
    },

    en: {
      titulo: 'For teachers', sub: 'The Interstellar games in the classroom',
      h: 'Astronomy games for your class',
      ent: 'Thirteen games for learning about the sky, six of them with real photos taken through a telescope. Here you can see what each one teaches, how long it takes and which ages it suits.',
      vero: 'Hi! I’m Vero. I explain the answers in the games, so getting it wrong counts too.',
      bImp: 'Print the worksheet', bJug: 'See the games', bCop: 'Copy the link',
      copiado: 'Link copied. It’s ready to share.', copia: 'Copy this link: ',
      datos: [
        ['Free, no sign-up', 'There are no accounts to create. The games never ask for names or email addresses.'],
        ['What you need', 'A browser with internet access, on a computer, tablet or phone. For classroom mode, a projector or interactive whiteboard.'],
        ['Progress', 'Medals and records are stored only in the browser used to play. The website counts visits with cookie-free analytics (Umami).'],
        ['Three languages', 'Spanish, English and French. Use the flag at the top to switch; the worksheet changes too.']
      ],
      indice: [['clase', 'Classroom mode'], ['juegos', 'The 13 games'], ['sesiones', 'Two ready-made lessons'], ['ficha', 'Worksheet and answers']],
      clH: 'How classroom mode works',
      clE: 'It’s a team quiz on a single screen. Four games have it: {que-objeto}, {verdadero}, {donde-esta} and {orbitas}.',
      pasos: [
        'Open the game and, under “How are you playing?”, choose “Classroom mode”.',
        'Choose 2, 3 or 4 teams. Each one has its own coloured area on the screen.',
        'The question appears and each team marks an answer in its area. They can change it until the solution is shown. There’s no clock: you set the pace.',
        'Press “Show the solution”. You see which teams got it right, each correct answer earns a point, and Vero explains why.',
        'At the end there’s a podium, ties included, and a review of the round.'
      ],
      pant: ['With 2 teams', 'With 3 or 4 teams'], foto: 'Question',
      pantAlt: ['Screen with the red team on the left, the question in the middle and the blue team on the right', 'Screen with one team in each corner, red, blue, green and yellow, and the question in the middle'],
      trucos: [
        '<b>Large text.</b> Put the browser in full screen (F11 on many computers): on big screens, the text in classroom mode gets larger.',
        '<b>Answers in plain sight.</b> Every team can see what the others mark. To avoid copying, have them write it on paper first.',
        '<b>Sound.</b> The games have music. Turn it off with the speaker button at the top.',
        '<b>Points.</b> Team scores aren’t saved, so jot them down if you plan to carry on another day.',
        '<b>What about the other nine games?</b> They don’t have teams, but they work well in pairs or taking turns at the board.'
      ],
      jH: 'The 13 games', jE: 'Ages and times are only a guide: nobody knows your group like you do. The six games with a star were created with 10–11-year-olds’ science lessons in mind.',
      todos: 'All', conClase: 'With classroom mode', filtra: 'Filter the games',
      temas: { sol: 'Solar system and distances', tierra: 'Earth and Moon', cielo: 'Stars, nebulae and galaxies', explora: 'Space exploration and caring for the planet', memoria: 'Memory and attention' },
      eApr: 'What it teaches', eCurso: 'Ages', eDura: 'Time', eModos: 'Modes', quinto: '★ Created for ages 10–11', comenta: 'To discuss afterwards', temasF: { sol: 'Solar system', tierra: 'Earth and Moon', cielo: 'Stars and galaxies', explora: 'Exploration', memoria: 'Memory' }, ver: ['Show answer', 'Hide answer'], grande: ['View larger', 'Close'], abrir: 'Open the game',
      j: {
        'sistema-solar': ['The order of the eight planets from the Sun, and how their sizes compare.', '10–12', 'About 5 min', '“From the Sun” or “By size”. 4 rounds, with 4 to 8 planets.',
          'What do the four planets closest to the Sun have in common?', 'They’re rocky, and smaller than the other four, which are giants without a solid surface like ours.'],
        'distancias': ['How far away things are, from the Moon to other galaxies, and what a light-year is.', '11–14', 'About 6 min', 'A single level. 5 rounds of 4 objects.',
          'The Pleiades are about 444 light-years away. Do we see them as they are today?', 'No: we see them as they were about 444 years ago, because that’s how long their light has taken to reach us.'],
        'fases-luna': ['The order of the phases, their names and why the Moon seems to change shape.', '10–12', 'About 5 min', '“The 4 phases” or “The 8 phases”. 4 rounds.',
          'Does the Earth’s shadow cause the phases?', 'No. The Sun lights up half of the Moon and, depending on where the Moon is, we see more or less of that half. The Earth’s shadow only covers it during lunar eclipses.'],
        'eclipses': ['How the Sun, Earth and Moon must line up for an eclipse, and why there are tides.', '10–12', 'About 10 min', 'A simulator with 7 challenges: 5 moving the Moon and 2 questions.',
          'Why can a total solar eclipse only be seen from a narrow strip?', 'Because the darkest part of the Moon’s shadow is very small when it reaches the Earth. A good moment to remember: never look at the Sun without special eclipse glasses.'],
        'estaciones': ['The Earth’s spin (day and night), its orbit (the year) and why its tilt causes the seasons.', '10–12', 'About 10 min', 'A simulator with 7 challenges: 5 moving the Earth and 2 questions.',
          'Why is Christmas in summer in Australia?', 'Because in December the southern hemisphere is the one tilted towards the Sun: it gets more direct rays and more hours of daylight.'],
        'que-objeto': ['Telling a star, planet, galaxy, nebula or cluster apart in a photo.', 'Explorer: 8–12. Observer: 12 and up', 'About 5 min; 10–15 in classroom mode', '2 levels, 10 questions. Single player, multiplayer or classroom mode.',
          'How can you tell a galaxy from a nebula in a photo?', 'A galaxy usually looks oval, with a brighter centre. A nebula is a cloud of gas and dust, irregular in shape and often reddish.'],
        'verdadero': ['Surprising facts about the sky, and how to question popular ideas that aren’t true.', '10–14', 'About 5 min; 10–15 in classroom mode', '10 statements per round. Single player, multiplayer or classroom mode.',
          'Which false statement would you have believed? Where would you check it?', 'A way into talking about reliable sources: the Atlas pages, a library book, the ESA or NASA websites…'],
        'donde-esta': ['What a constellation is, what several of them look like and which objects lie in them.', '11–14', 'About 4 min; about 10 in classroom mode', 'One question for each distant object in the Atlas. Single player, multiplayer or classroom mode.',
          'Are the stars of a constellation close together in space?', 'Hardly ever. From here we see them in the same direction, but they lie at very different distances.'],
        'linea-tiempo': ['The great moments of space exploration, from Sputnik (1957) to the robots on Mars.', '10–12', 'About 6 min', 'Easy (4 moments) or hard (6). 4 rounds.',
          'Which moment do you think matters most, and why?', 'There’s no single answer. Something to think about: only 12 years passed between the first satellite and the first Moon landing with people on board.'],
        'orbitas': ['What satellites are for, and why some fly low and fast while others seem to stand still.', '12–14', 'About 5 min; 10–12 in classroom mode', '8 questions. Single player, multiplayer or classroom mode.',
          'Why doesn’t a satellite dish have to move to follow its satellite?', 'Because it points at a geostationary satellite: it takes a day to go round, the same as the Earth takes to spin, so from the ground it seems to stay still.'],
        'clasifica': ['Types of celestial bodies, types of pollution, and the difference between reducing climate change and preparing for its effects.', '10–12', 'About 7 min per challenge', '3 challenges: “Celestial bodies”, “Pollution” and “Reduce or prepare?”. 4 rounds of 6 cards.',
          'What could we change at school to use less energy and see more stars?', 'A few ideas: switch off lights and screens nobody is using, choose lamps that only light the ground, walk or cycle to school.'],
        'parejas': ['Recognising the objects in the Atlas by photo and by name, while exercising memory.', '8–12', '3 to 6 min', 'Easy, normal or hard: 4, 6 or 8 pairs.',
          'Why are some objects called M42 and others NGC 253?', 'They’re catalogue numbers. The M comes from Charles Messier, who made his in the 18th century. NGC is the New General Catalogue, from 1888.'],
        'puzle': ['Looking closely at a photo of the sky: colours, shapes and brightness.', '6–12', '3 to 10 min', '3 × 3, 4 × 4 or 5 × 5 boards. Choose the photo or get a random one.',
          'What did you look at to place the pieces?', 'Colour, shape and brightness: the same clues astronomers use to work out what an object is.']
      },
      sH: 'Two 50-minute lessons', sE: 'Somewhere to start. Drop, add or change whatever you like.', min: 'min',
      ses: [
        ['The Earth, the Moon and the Sun', 'Ages 10–12. Ends with the worksheet.', [
          [5, 'Opening question: why does the Moon change shape? Write down the ideas without correcting them.'],
          [8, '{fases-luna}, with “The 4 phases”. A different person comes to the board each round.'],
          [12, '{eclipses}, in pairs or at the board.'],
          [12, '{estaciones}, the same way.'],
          [10, 'The printed worksheet, one each.'],
          [3, 'Go back to the opening ideas: which ones would you change?']]],
        ['A quiz across the universe', 'Ages 11–14. In classroom mode.', [
          [5, 'Make 3 or 4 teams. One rule: talk first, then mark.'],
          [8, 'Warm-up with the whole group: {sistema-solar}, “From the Sun”.'],
          [13, '{que-objeto} in classroom mode, Explorer level.'],
          [13, '{verdadero} in classroom mode. Before seeing the solution, one team explains its reasons.'],
          [7, 'To discuss: how can you tell a galaxy from a nebula?'],
          [4, 'Each team shares one thing it didn’t know.']]]
      ],
      fH: 'Printable worksheet', fE: 'One A4 sheet for pupils and another with the answers. They print separately and are easy to read in black and white. It goes with the first lesson.',
      f1: 'Pupil worksheet', f2: 'Answers', bSol: 'Print the answers',
      fi: {
        t: 'My sky notebook', hola: 'Hi! I’m Vero. Can you help me put the sky in order?', casa: 'Keep playing at home', dib: 'Draw the part you liked best', ts: 'Worksheet answers', web: 'Vero Cosmos · verocosmos.com', d: ['Name', 'Class', 'Date'],
        e1: 'The planets', n1: 'The drawings are not to scale.', p1: 'Number them from 1 to 8: number 1 is the closest to the Sun. Then colour in the four rocky planets.',
        pl: ['Saturn', 'Venus', 'Neptune', 'Earth', 'Jupiter', 'Mercury', 'Uranus', 'Mars'],
        s1: 'Rocky: Mercury, Venus, Earth and Mars.',
        e2: 'The phases of the Moon', p2: 'Write the name of each phase: new moon, first quarter, full moon or last quarter. In the box, number them in order, starting with the new moon.',
        fa: ['full moon', 'last quarter', 'new moon', 'first quarter'], n2: 'The white part is the lit part. This is how they look from the northern hemisphere.',
        e3: 'Which eclipse is it?', p3: 'Write whether it is a solar or a lunar eclipse, and which phase the Moon is in. The drawing is not to scale.',
        as: ['Sun', 'Moon', 'Earth'], ecl: 'Eclipse:', fas: 'Phase:', r3: [['solar', 'new moon'], ['lunar', 'full moon']], n3: 'Remember: never look at the Sun without special eclipse glasses.',
        e4: 'True or false?', p4: 'Circle T or F.', v: 'T', f: 'F',
        vf: [['The Sun is a star.', 1, 'It is the closest one to the Earth.'],
          ['The Moon makes its own light.', 0, 'It reflects light from the Sun.'],
          ['When it is winter in Britain, it is summer in Australia.', 1, 'The two hemispheres have opposite seasons.'],
          ['The Earth takes 24 hours to go around the Sun.', 0, 'It takes 365 days and about 6 hours. In about 24 hours it spins once.'],
          ['Summer is hot because the Earth is closer to the Sun.', 0, 'It is because of the tilt of its axis. In July the Earth is at its farthest point.']],
        e5: 'What I have learned', p5: 'Write about something you didn’t know before today.', s5: 'Open answer and drawing. Look for an explanation in their own words and a correct idea.'
      }
    },

    fr: {
      titulo: 'Pour les profs', sub: 'Les Jeux interstellaires en classe',
      h: 'L’astronomie en jeux, pour la classe',
      ent: 'Treize jeux pour découvrir le ciel, dont six avec de vraies photos prises au télescope. Voici ce que chacun permet d’apprendre, sa durée et l’âge auquel il convient.',
      vero: 'Bonjour ! Je suis Vero. Dans les jeux, j’explique les réponses : se tromper compte aussi.',
      bImp: 'Imprimer la fiche', bJug: 'Voir les jeux', bCop: 'Copier le lien',
      copiado: 'Lien copié. Il ne reste plus qu’à le partager.', copia: 'Copiez ce lien : ',
      datos: [
        ['Gratuit et sans inscription', 'Aucun compte à créer. Les jeux ne demandent ni nom ni adresse e-mail.'],
        ['Ce qu’il vous faut', 'Un navigateur avec internet : ordinateur, tablette ou téléphone. Pour le mode classe, un vidéoprojecteur ou un tableau numérique.'],
        ['La progression', 'Les médailles et les records restent dans le navigateur utilisé pour jouer. Le site compte ses visites avec un outil sans cookies (Umami).'],
        ['Trois langues', 'Espagnol, anglais et français. Changez de langue avec le drapeau en haut : la fiche suit aussi.']
      ],
      indice: [['clase', 'Le mode classe'], ['juegos', 'Les 13 jeux'], ['sesiones', 'Deux séances prêtes'], ['ficha', 'Fiche et corrigé']],
      clH: 'Comment fonctionne le mode classe',
      clE: 'C’est un quiz par équipes sur un seul écran. Quatre jeux le proposent : {que-objeto}, {verdadero}, {donde-esta} et {orbitas}.',
      pasos: [
        'Ouvrez le jeu et, sous « Comment jouez-vous ? », choisissez « Mode classe ».',
        'Choisissez 2, 3 ou 4 équipes. Chacune a sa zone de couleur à l’écran.',
        'La question s’affiche et chaque équipe choisit une réponse dans sa zone. Elle peut en changer tant que la solution n’est pas affichée. Pas de chronomètre : c’est vous qui donnez le rythme.',
        'Appuyez sur « Afficher la solution ». On voit quelles équipes ont trouvé, chaque bonne réponse rapporte un point et Vero explique pourquoi.',
        'À la fin, un podium s’affiche, avec les égalités éventuelles, ainsi qu’un récapitulatif de la manche.'
      ],
      pant: ['Avec 2 équipes', 'Avec 3 ou 4 équipes'], foto: 'Question',
      pantAlt: ['Écran avec l’équipe rouge à gauche, la question au centre et l’équipe bleue à droite', 'Écran avec une équipe dans chaque coin, rouge, bleue, verte et jaune, et la question au centre'],
      trucos: [
        '<b>Grands caractères.</b> Passez le navigateur en plein écran (F11 sur beaucoup d’ordinateurs) : sur un grand écran, le texte du mode classe s’agrandit.',
        '<b>Réponses visibles.</b> Chaque équipe voit ce que choisissent les autres. Pour éviter la copie, faites-les d’abord écrire sur une feuille.',
        '<b>Son.</b> Les jeux ont une musique. Coupez-la avec le bouton haut-parleur, en haut.',
        '<b>Points.</b> Ceux des équipes ne sont pas enregistrés : notez-les si vous continuez un autre jour.',
        '<b>Et les neuf autres jeux ?</b> Ils n’ont pas d’équipes, mais ils se prêtent bien au travail à deux ou au tableau, à tour de rôle.'
      ],
      jH: 'Les 13 jeux', jE: 'Les âges et les durées sont indicatifs : personne ne connaît votre groupe mieux que vous. Les six jeux marqués d’une étoile ont été créés pour les cours de sciences des 10–11 ans.',
      todos: 'Tous', conClase: 'Avec mode classe', filtra: 'Filtrer les jeux',
      temas: { sol: 'Système solaire et distances', tierra: 'Terre et Lune', cielo: 'Étoiles, nébuleuses et galaxies', explora: 'Exploration spatiale et protection de la planète', memoria: 'Mémoire et attention' },
      eApr: 'On y apprend', eCurso: 'Âge', eDura: 'Durée', eModos: 'Modes', quinto: '★ Créé pour les 10–11 ans', comenta: 'Pour en parler ensuite', temasF: { sol: 'Système solaire', tierra: 'Terre et Lune', cielo: 'Étoiles et galaxies', explora: 'Exploration', memoria: 'Mémoire' }, ver: ['Voir la réponse', 'Masquer la réponse'], grande: ['Voir en grand', 'Fermer'], abrir: 'Ouvrir le jeu',
      j: {
        'sistema-solar': ['L’ordre des huit planètes depuis le Soleil et la comparaison de leurs tailles.', '10–12 ans', 'Environ 5 min', '« Depuis le Soleil » ou « Par taille ». 4 manches, de 4 à 8 planètes.',
          'Qu’ont en commun les quatre planètes les plus proches du Soleil ?', 'Elles sont rocheuses et plus petites que les quatre autres, des géantes sans sol ferme comme le nôtre.'],
        'distancias': ['À quelle distance se trouve chaque objet, de la Lune aux autres galaxies, et ce qu’est une année-lumière.', '11–14 ans', 'Environ 6 min', 'Un seul niveau. 5 manches de 4 objets.',
          'Les Pléiades sont à environ 444 années-lumière. Les voit-on telles qu’elles sont aujourd’hui ?', 'Non : on les voit telles qu’elles étaient il y a environ 444 ans, le temps que leur lumière a mis pour arriver.'],
        'fases-luna': ['L’ordre des phases, leurs noms et pourquoi la Lune semble changer de forme.', '10–12 ans', 'Environ 5 min', '« Les 4 phases » ou « Les 8 phases ». 4 manches.',
          'Est-ce l’ombre de la Terre qui crée les phases ?', 'Non. Le Soleil éclaire la moitié de la Lune et, selon la position de celle-ci, on voit une part plus ou moins grande de cette moitié. L’ombre de la Terre ne la couvre que lors des éclipses de Lune.'],
        'eclipses': ['Comment le Soleil, la Terre et la Lune doivent s’aligner pour une éclipse, et d’où viennent les marées.', '10–12 ans', 'Environ 10 min', 'Un simulateur avec 7 défis : 5 où l’on déplace la Lune et 2 questions.',
          'Pourquoi une éclipse totale de Soleil ne se voit-elle que depuis une bande étroite ?', 'Parce que l’ombre la plus sombre de la Lune est très petite quand elle atteint la Terre. L’occasion de rappeler qu’on ne regarde jamais le Soleil sans lunettes spéciales pour éclipses.'],
        'estaciones': ['La rotation (jour et nuit), la révolution (l’année) et pourquoi l’inclinaison de l’axe crée les saisons.', '10–12 ans', 'Environ 10 min', 'Un simulateur avec 7 défis : 5 où l’on déplace la Terre et 2 questions.',
          'Pourquoi Noël tombe-t-il en été en Argentine ?', 'Parce qu’en décembre c’est l’hémisphère sud qui penche vers le Soleil : ses rayons y arrivent plus directement et les journées sont plus longues.'],
        'que-objeto': ['À distinguer sur une photo une étoile, une planète, une galaxie, une nébuleuse ou un amas.', 'Explorateur·rice : 8–12 ans. Observateur·rice : dès 12 ans', 'Environ 5 min ; 10–15 en mode classe', '2 niveaux, 10 questions. En solo, multijoueur ou mode classe.',
          'Comment distinguer une galaxie d’une nébuleuse sur une photo ?', 'Une galaxie paraît souvent ovale, avec un centre plus brillant. Une nébuleuse est un nuage de gaz et de poussière, de forme irrégulière et souvent rougeâtre.'],
        'verdadero': ['Des faits étonnants sur le ciel, et à se méfier d’idées répandues mais fausses.', '10–14 ans', 'Environ 5 min ; 10–15 en mode classe', '10 phrases par manche. En solo, multijoueur ou mode classe.',
          'Quelle phrase fausse auriez-vous crue ? Où la vérifier ?', 'De quoi parler des sources fiables : les fiches de l’Atlas, un livre de la bibliothèque, le site de l’ESA ou de la NASA…'],
        'donde-esta': ['Ce qu’est une constellation, comment on en dessine plusieurs et quels objets s’y trouvent.', '11–14 ans', 'Environ 4 min ; environ 10 en mode classe', 'Une question par objet lointain de l’Atlas. En solo, multijoueur ou mode classe.',
          'Les étoiles d’une constellation sont-elles proches les unes des autres dans l’espace ?', 'Presque jamais. Vues d’ici, elles sont dans la même direction, mais à des distances très différentes.'],
        'linea-tiempo': ['Les grands moments de l’exploration spatiale, de Spoutnik (1957) aux robots sur Mars.', '10–12 ans', 'Environ 6 min', 'Facile (4 moments) ou difficile (6). 4 manches.',
          'Quel moment vous semble le plus important, et pourquoi ?', 'Il n’y a pas de réponse unique. Une piste : il ne s’est écoulé que 12 ans entre le premier satellite et les premiers pas sur la Lune.'],
        'orbitas': ['À quoi servent les satellites, et pourquoi certains volent bas et vite tandis que d’autres semblent immobiles.', '12–14 ans', 'Environ 5 min ; 10–12 en mode classe', '8 questions. En solo, multijoueur ou mode classe.',
          'Pourquoi une antenne parabolique n’a-t-elle pas besoin de bouger pour suivre son satellite ?', 'Parce qu’elle vise un satellite géostationnaire : il fait un tour en un jour, comme la Terre sur elle-même, et depuis le sol il paraît immobile.'],
        'clasifica': ['Les types d’astres, les types de pollution, et la différence entre atténuer le changement climatique et prévenir ses effets.', '10–12 ans', 'Environ 7 min par défi', '3 défis : « Astres », « Pollution » et « Atténuer ou prévenir ? ». 4 manches de 6 cartes.',
          'Que pourrait-on changer à l’école pour consommer moins d’énergie et voir plus d’étoiles ?', 'Quelques idées : éteindre les lampes et les écrans inutilisés, choisir des lampadaires qui n’éclairent que le sol, venir à pied ou à vélo.'],
        'parejas': ['À reconnaître les objets de l’Atlas par leur photo et leur nom, en exerçant sa mémoire.', '8–12 ans', 'De 3 à 6 min', 'Facile, normal ou difficile : 4, 6 ou 8 paires.',
          'Pourquoi certains objets s’appellent-ils M42 et d’autres NGC 253 ?', 'Ce sont des numéros de catalogue. Le M vient de Charles Messier, qui a établi le sien au XVIIIe siècle. NGC désigne le Nouveau Catalogue général, de 1888.'],
        'puzle': ['À observer calmement une photo du ciel : couleurs, formes et éclats.', '6–12 ans', 'De 3 à 10 min', 'Grilles de 3 × 3, 4 × 4 ou 5 × 5. On choisit la photo ou on la laisse au hasard.',
          'Qu’avez-vous regardé pour placer les pièces ?', 'La couleur, la forme et l’éclat : les mêmes indices que l’on utilise en astronomie pour savoir ce qu’est un objet.']
      },
      sH: 'Deux séances de 50 minutes', sE: 'Une proposition pour commencer. Retirez, ajoutez ou changez ce que vous voulez.', min: 'min',
      ses: [
        ['La Terre, la Lune et le Soleil', '10–12 ans. Se termine avec la fiche.', [
          [5, 'Question de départ : pourquoi la Lune change-t-elle de forme ? Notez les idées sans les corriger.'],
          [8, '{fases-luna}, avec « Les 4 phases ». À chaque manche, une personne différente vient au tableau.'],
          [12, '{eclipses}, à deux ou au tableau.'],
          [12, '{estaciones}, de la même façon.'],
          [10, 'La fiche imprimée, une par élève.'],
          [3, 'Revenez aux idées de départ : lesquelles changeriez-vous ?']]],
        ['Un quiz à travers l’univers', '11–14 ans. En mode classe.', [
          [5, 'Formez 3 ou 4 équipes. Une règle : on discute d’abord, on répond ensuite.'],
          [8, 'Échauffement avec tout le groupe : {sistema-solar}, « Depuis le Soleil ».'],
          [13, '{que-objeto} en mode classe, niveau Explorateur·rice.'],
          [13, '{verdadero} en mode classe. Avant la solution, une équipe explique son choix.'],
          [7, 'Pour en parler : comment distinguer une galaxie d’une nébuleuse ?'],
          [4, 'Chaque équipe raconte une chose qu’elle ne savait pas.']]]
      ],
      fH: 'Fiche à imprimer', fE: 'Une feuille A4 pour les élèves et une autre avec le corrigé. Elles s’impriment séparément et restent lisibles en noir et blanc. La fiche va avec la première séance.',
      f1: 'Fiche des élèves', f2: 'Corrigé', bSol: 'Imprimer le corrigé',
      fi: {
        t: 'Mon carnet du ciel', hola: 'Bonjour ! Je suis Vero. Vous m’aidez à mettre de l’ordre dans le ciel ?', casa: 'Continuez à jouer à la maison', dib: 'Dessinez ce que vous avez préféré', ts: 'Corrigé de la fiche', web: 'Vero Cosmos · verocosmos.com', d: ['Nom', 'Classe', 'Date'],
        e1: 'Les planètes', n1: 'Les dessins ne sont pas à l’échelle.', p1: 'Numérotez-les de 1 à 8 : la numéro 1 est la plus proche du Soleil. Coloriez ensuite les quatre planètes rocheuses.',
        pl: ['Saturne', 'Vénus', 'Neptune', 'Terre', 'Jupiter', 'Mercure', 'Uranus', 'Mars'],
        s1: 'Rocheuses : Mercure, Vénus, la Terre et Mars.',
        e2: 'Les phases de la Lune', p2: 'Écrivez le nom de chaque phase : nouvelle lune, premier quartier, pleine lune ou dernier quartier. Dans la case, numérotez-les dans l’ordre, en commençant par la nouvelle lune.',
        fa: ['pleine lune', 'dernier quartier', 'nouvelle lune', 'premier quartier'], n2: 'La partie blanche est la partie éclairée. Voici comment on les voit depuis l’hémisphère nord.',
        e3: 'Quelle éclipse est-ce ?', p3: 'Écrivez s’il s’agit d’une éclipse de Soleil ou de Lune, et dans quelle phase est la Lune. Le dessin n’est pas à l’échelle.',
        as: ['Soleil', 'Lune', 'Terre'], ecl: 'Éclipse de', fas: 'Phase', r3: [['Soleil', 'nouvelle lune'], ['Lune', 'pleine lune']], n3: 'Attention : ne regardez jamais le Soleil sans lunettes spéciales pour éclipses.',
        e4: 'Vrai ou faux ?', p4: 'Entourez V ou F.', v: 'V', f: 'F',
        vf: [['Le Soleil est une étoile.', 1, 'C’est la plus proche de la Terre.'],
          ['La Lune produit sa propre lumière.', 0, 'Elle réfléchit la lumière du Soleil.'],
          ['Quand c’est l’hiver en France, c’est l’été en Argentine.', 1, 'Les deux hémisphères ont des saisons opposées.'],
          ['La Terre met 24 heures à faire le tour du Soleil.', 0, 'Elle met 365 jours et environ 6 heures. En 24 heures environ, elle tourne sur elle-même.'],
          ['Il fait chaud en été parce que la Terre est plus proche du Soleil.', 0, 'C’est à cause de l’inclinaison de son axe. En juillet, la Terre est au plus loin du Soleil.']],
        e5: 'Ce que j’ai appris', p5: 'Racontez ce que vous ne saviez pas avant aujourd’hui.', s5: 'Réponse et dessin libres. Vérifiez que l’explication est personnelle et l’idée correcte.'
      }
    }
  }
  /* en francés, espacios que no se parten antes de ? ! : ; » y después de « (como hace T() en comun.js) */
  const fr = x => typeof x === 'string' ? x.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : Array.isArray(x) ? x.map(fr) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, fr(v)])) : x
  const L = LANG === 'fr' ? fr(TX.fr) : TX[LANG] || TX.es

  const NOM = Object.fromEntries(JUEGOS.map(j => [j[0], T(j[1])]))
  const enl = s => s.replace(/\{([a-z-]+)\}/g, (m, id) => NOM[id] ? `<a href="${esc(juegoUrl(id))}">${esc(NOM[id])}</a>` : m)
  const sv = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`
  const I_IMP = sv('<path d="M7 9V3h10v6M7 18H4v-7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7h-3"/><path d="M7 14h10v7H7z"/>')
  const I_FLE = sv('<path d="M6 9l6 6 6-6"/>'), I_LUPA = sv('<path d="M9 3H3v6M15 3h6v6M9 21H3v-6M15 21h6v-6"/>'), I_X = sv('<path d="M5 5l14 14M19 5L5 19"/>')
  const I_ENL = sv('<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.700-5.600l-1.300 1.300"/><path d="M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.600l1.300-1.300"/>')

  /* esquema de la pantalla del modo clase con 2 y con 4 equipos (mismos colores y sitios que en los juegos) */
  const COL = VJ.EQ.map(e => e[1])
  const zona = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${c}" fill-opacity=".2" stroke="${c}" stroke-width="1.5"/>` +
    [0, 1, 2, 3].slice(0, h > 60 ? 4 : 3).map(i => `<rect x="${x + 6}" y="${y + 8 + i * (h - 12) / (h > 60 ? 4 : 3)}" width="${w - 12}" height="${(h - 12) / (h > 60 ? 4 : 3) - 5}" rx="3" fill="${c}" fill-opacity=".5"/>`).join('')
  const pantalla = n => `<svg viewBox="0 0 220 132" role="img" aria-label="${esc(L.pantAlt[n > 2 ? 1 : 0])}"><rect x="1" y="1" width="218" height="130" rx="9" fill="#0b1025" stroke="#5b6bb4" stroke-width="1.5"/>` +
    (n === 2 ? zona(8, 8, 52, 116, COL[0]) + zona(160, 8, 52, 116, COL[1]) : zona(8, 8, 52, 55, COL[0]) + zona(160, 8, 52, 55, COL[1]) + zona(8, 69, 52, 55, COL[2]) + zona(160, 69, 52, 55, COL[3])) +
    `<rect x="70" y="10" width="80" height="76" rx="6" fill="#05060f" stroke="#343d63"/><circle cx="110" cy="48" r="15" fill="none" stroke="#b9c9ff" stroke-width="1.3"/><ellipse cx="110" cy="48" rx="27" ry="6" transform="rotate(-18 110 48)" fill="none" stroke="#f8d874" stroke-width="1.3"/><text x="110" y="107" text-anchor="middle" font-size="13" fill="#eef1ff" font-family="Georgia,serif">${esc(L.foto)}</text></svg>`

  const tarjeta = id => { const j = L.j[id]
    return `<article class="jg" data-id="${id}" style="${colores(id)}"><header><span class="ico" aria-hidden="true">${ICO[id]}</span><h3>${esc(NOM[id])}</h3></header>
      <p><small class="ap">${esc(L.eApr)}</small>${esc(j[0])}</p>${QUINTO.includes(id) ? `<span class="sello">${esc(L.quinto)}</span>` : ''}
      <dl><dt>${esc(L.eCurso)}</dt><dd>${esc(j[1])}</dd><dt>${esc(L.eDura)}</dt><dd>${esc(j[2])}</dd><dt>${esc(L.eModos)}</dt><dd>${esc(j[3])}</dd></dl>
      <details><summary><small>${esc(L.comenta)}</small><span>${esc(j[4])}</span><b class="ver"><i>${esc(L.ver[0])}</i><i>${esc(L.ver[1])}</i>${I_FLE}</b></summary><p>${esc(j[5])}</p></details>
      <a class="bt" href="${esc(juegoUrl(id))}" aria-label="${esc(L.abrir + ': ' + NOM[id])}">${esc(L.abrir)}</a></article>` }

  /* ===== la ficha: hoja(false) para el alumnado, hoja(true) con las respuestas. Los dibujos no usan id para poder repetirse en la página ===== */
  const ORDEN = [6, 2, 8, 3, 5, 1, 7, 4]          /* puesto desde el Sol de cada nombre de fi.pl */
  const FASES = [[.5, 3], [.75, 4], [0, 1], [.25, 2]]   /* [fase, puesto empezando por la nueva], en el orden de fi.fa */
  const luna = f => { const r = 40, claro = '#fff', osc = '#3a4060'
    /* desde el hemisferio norte: en cuarto creciente se ve iluminada la derecha; en menguante, la izquierda */
    const luz = f === .5 ? `<circle r="${r}" fill="${claro}"/>` : f === .25 ? `<path d="M0 ${-r}A${r} ${r} 0 0 1 0 ${r}Z" fill="${claro}"/>` : f === .75 ? `<path d="M0 ${-r}A${r} ${r} 0 0 0 0 ${r}Z" fill="${claro}"/>` : ''
    return `<svg viewBox="-44 -44 88 88" aria-hidden="true"><circle r="${r}" fill="${osc}"/>${luz}<circle r="${r}" fill="none" stroke="#1b2140" stroke-width="2"/></svg>` }
  /* planetas en línea, para colorear; en las soluciones, los rocosos van sombreados. Mismo orden que fi.pl */
  const banda = (R, y, c) => { const m = Math.sqrt(R * R - y * y); return `M${(-m).toFixed(1)} ${y}Q0 ${y + c} ${m.toFixed(1)} ${y}` }
  const aro = (R, r) => `M${-R} 0A${R} ${R * .3} 0 0 0 ${R} 0H${r}A${r} ${r * .3} 0 0 1 ${-r} 0Z`
  const PLAN = [
    [17, `<path d="${banda(17, -9, 3)}${banda(17, -3.5, 3)}"/><g transform="rotate(-14)"><path d="${aro(29, 21.5)}" fill="#fff"/><path d="M-29 0A29 8.7 0 0 1 -16.400 -7M29 0A29 8.700 0 0 0 16.400 -7M-21.500 0A21.500 6.450 0 0 1 -16.800 -4M21.500 0A21.500 6.450 0 0 0 16.800 -4"/></g>`],
    [20, `<path d="M-18.800 -7C-10 -12 -3 -3 6 -7S16 -11 18.500 -7.500M-20 1C-12 -3 -6 6 3 2S14 -1 19.900 2M-18 9C-10 6 -5 13 3 10S12 8 17 10.500"/>`],
    [21, `<path d="${banda(21, -13, 4)}${banda(21, 13, 4)}M-20.500 -4C-13 -1 -9 -8 -1 -6.500S8 -2 20.700 -3.500M3 6.500H13M8 10H16"/><ellipse cx="-7" cy="4.500" rx="6.500" ry="3.400"/>`],
    [21, `<path d="M-14 -15.600C-9 -12 -3 -15 -4 -9S-9 -5 -7 0S-13 3 -15 -2S-20 -4 -20.500 -4.500M-9 3C-4 3 -1 7 -4 11S-7 17 -8 19.400M4 -20.600C3 -15 7 -14 6 -9S10 -4 13 -7S17 -11 17.500 -11.600M6 0C10 -3 16 0 15 5S10 14 8 12S7 6 5 5S4 1 6 0Z"/>`],
    [27, `<path d="${banda(27, -17, 3)}${banda(27, -9, 3)}${banda(27, -3, 3)}${banda(27, 14, 3)}${banda(27, 20, 3)}"/><ellipse cx="9" cy="8" rx="7" ry="4"/>`],
    [14, `<circle cx="-5" cy="-5" r="3.200"/><circle cx="5" cy="-1" r="2.200"/><circle cx="-3" cy="6" r="2.600"/><circle cx="6" cy="7.500" r="1.500"/><circle cx="4" cy="-9" r="1.500"/>`],
    [20, `<path d="${banda(20, -7, 3)}${banda(20, 6, 3)}"/><g transform="rotate(76)"><path d="M-28 0A28 6 0 0 0 28 0" /><path d="M-28 0A28 6 0 0 1 -19 -4.400M28 0A28 6 0 0 0 19 -4.400"/></g>`],
    [16, `<path d="M-10.500 -12C-7 -8.500 -4 -10.500 0 -8.500S7 -10 10.500 -12M-15.900 -1.500C-10 -3.500 -8 1 -3 .5S5 -3 9 -1S13 1.500 15.900 1M-13.500 8.500C-9 5.500 -4 9.500 1 8"/><circle cx="8" cy="7.500" r="2.800"/><circle cx="8" cy="7.500" r=".7"/><circle cx="-7" cy="4" r="1.200"/>`]]
  const planeta = (i, sol) => `<svg viewBox="-31 -31 62 62" fill="none" stroke="#1b2140" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle r="${PLAN[i][0]}" fill="${sol && ORDEN[i] < 5 ? '#d3dcf7' : '#fff'}" stroke-width="1.900"/>${PLAN[i][1]}</svg>`
  /* código QR de los juegos (versión 3, nivel L), uno por idioma: /juegos-interestelares, /en/interstellar-games y /fr/jeux-interstellaires */
  const QR = {
    es: 'M0 0h7v1h-7zM9 0h1v1h-1zM12 0h1v1h-1zM15 0h1v1h-1zM17 0h4v1h-4zM22 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h1v1h-1zM11 1h3v1h-3zM15 1h1v1h-1zM18 1h1v1h-1zM20 1h1v1h-1zM22 1h1v1h-1zM28 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM8 2h5v1h-5zM14 2h1v1h-1zM17 2h1v1h-1zM20 2h1v1h-1zM22 2h1v1h-1zM24 2h3v1h-3zM28 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM9 3h3v1h-3zM14 3h2v1h-2zM18 3h1v1h-1zM22 3h1v1h-1zM24 3h3v1h-3zM28 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM8 4h1v1h-1zM13 4h1v1h-1zM15 4h4v1h-4zM22 4h1v1h-1zM24 4h3v1h-3zM28 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h2v1h-2zM11 5h1v1h-1zM13 5h1v1h-1zM15 5h1v1h-1zM17 5h1v1h-1zM19 5h1v1h-1zM22 5h1v1h-1zM28 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h7v1h-7zM8 7h2v1h-2zM12 7h1v1h-1zM16 7h2v1h-2zM19 7h2v1h-2zM0 8h2v1h-2zM3 8h1v1h-1zM6 8h2v1h-2zM10 8h1v1h-1zM13 8h2v1h-2zM19 8h1v1h-1zM22 8h3v1h-3zM26 8h2v1h-2zM0 9h2v1h-2zM5 9h1v1h-1zM7 9h2v1h-2zM10 9h2v1h-2zM13 9h1v1h-1zM16 9h3v1h-3zM20 9h3v1h-3zM25 9h1v1h-1zM28 9h1v1h-1zM0 10h1v1h-1zM2 10h1v1h-1zM4 10h1v1h-1zM6 10h2v1h-2zM9 10h2v1h-2zM13 10h1v1h-1zM16 10h1v1h-1zM19 10h1v1h-1zM23 10h1v1h-1zM25 10h3v1h-3zM0 11h4v1h-4zM5 11h1v1h-1zM8 11h1v1h-1zM13 11h1v1h-1zM15 11h2v1h-2zM18 11h1v1h-1zM20 11h1v1h-1zM22 11h3v1h-3zM26 11h2v1h-2zM3 12h1v1h-1zM6 12h1v1h-1zM8 12h1v1h-1zM12 12h2v1h-2zM16 12h2v1h-2zM20 12h3v1h-3zM25 12h1v1h-1zM27 12h2v1h-2zM0 13h1v1h-1zM4 13h1v1h-1zM7 13h1v1h-1zM9 13h5v1h-5zM17 13h1v1h-1zM19 13h3v1h-3zM0 14h1v1h-1zM2 14h2v1h-2zM5 14h2v1h-2zM8 14h1v1h-1zM12 14h1v1h-1zM14 14h1v1h-1zM16 14h2v1h-2zM21 14h1v1h-1zM23 14h1v1h-1zM25 14h4v1h-4zM3 15h2v1h-2zM7 15h3v1h-3zM12 15h2v1h-2zM15 15h4v1h-4zM20 15h1v1h-1zM22 15h2v1h-2zM25 15h1v1h-1zM27 15h1v1h-1zM0 16h9v1h-9zM10 16h2v1h-2zM16 16h2v1h-2zM20 16h2v1h-2zM23 16h1v1h-1zM27 16h1v1h-1zM2 17h1v1h-1zM4 17h1v1h-1zM8 17h2v1h-2zM13 17h2v1h-2zM16 17h1v1h-1zM20 17h1v1h-1zM22 17h2v1h-2zM25 17h1v1h-1zM28 17h1v1h-1zM0 18h1v1h-1zM2 18h3v1h-3zM6 18h3v1h-3zM10 18h1v1h-1zM14 18h1v1h-1zM16 18h2v1h-2zM22 18h3v1h-3zM27 18h2v1h-2zM2 19h2v1h-2zM5 19h1v1h-1zM8 19h4v1h-4zM14 19h1v1h-1zM17 19h3v1h-3zM27 19h2v1h-2zM0 20h1v1h-1zM2 20h2v1h-2zM6 20h1v1h-1zM8 20h1v1h-1zM10 20h7v1h-7zM20 20h5v1h-5zM26 20h1v1h-1zM8 21h1v1h-1zM10 21h5v1h-5zM16 21h1v1h-1zM20 21h1v1h-1zM24 21h1v1h-1zM26 21h3v1h-3zM0 22h7v1h-7zM8 22h5v1h-5zM14 22h1v1h-1zM16 22h2v1h-2zM20 22h1v1h-1zM22 22h1v1h-1zM24 22h1v1h-1zM27 22h1v1h-1zM0 23h1v1h-1zM6 23h1v1h-1zM9 23h7v1h-7zM18 23h1v1h-1zM20 23h1v1h-1zM24 23h4v1h-4zM0 24h1v1h-1zM2 24h3v1h-3zM6 24h1v1h-1zM10 24h4v1h-4zM15 24h3v1h-3zM20 24h5v1h-5zM27 24h1v1h-1zM0 25h1v1h-1zM2 25h3v1h-3zM6 25h1v1h-1zM8 25h4v1h-4zM17 25h4v1h-4zM22 25h6v1h-6zM0 26h1v1h-1zM2 26h3v1h-3zM6 26h1v1h-1zM9 26h1v1h-1zM11 26h1v1h-1zM14 26h1v1h-1zM18 26h3v1h-3zM24 26h3v1h-3zM28 26h1v1h-1zM0 27h1v1h-1zM6 27h1v1h-1zM8 27h3v1h-3zM13 27h8v1h-8zM22 27h3v1h-3zM27 27h1v1h-1zM0 28h7v1h-7zM8 28h2v1h-2zM15 28h1v1h-1zM17 28h2v1h-2zM20 28h2v1h-2zM23 28h2v1h-2zM27 28h1v1h-1z',
    en: 'M0 0h7v1h-7zM8 0h3v1h-3zM12 0h7v1h-7zM20 0h1v1h-1zM22 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h3v1h-3zM13 1h2v1h-2zM17 1h1v1h-1zM19 1h1v1h-1zM22 1h1v1h-1zM28 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM8 2h1v1h-1zM10 2h2v1h-2zM14 2h2v1h-2zM17 2h2v1h-2zM20 2h1v1h-1zM22 2h1v1h-1zM24 2h3v1h-3zM28 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM8 3h2v1h-2zM11 3h1v1h-1zM13 3h2v1h-2zM16 3h1v1h-1zM18 3h2v1h-2zM22 3h1v1h-1zM24 3h3v1h-3zM28 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM13 4h1v1h-1zM15 4h2v1h-2zM18 4h1v1h-1zM22 4h1v1h-1zM24 4h3v1h-3zM28 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h1v1h-1zM11 5h2v1h-2zM14 5h1v1h-1zM19 5h1v1h-1zM22 5h1v1h-1zM28 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h7v1h-7zM9 7h1v1h-1zM12 7h1v1h-1zM15 7h1v1h-1zM17 7h4v1h-4zM0 8h2v1h-2zM4 8h3v1h-3zM11 8h1v1h-1zM14 8h2v1h-2zM17 8h1v1h-1zM20 8h1v1h-1zM23 8h1v1h-1zM25 8h4v1h-4zM0 9h2v1h-2zM3 9h1v1h-1zM5 9h1v1h-1zM7 9h1v1h-1zM9 9h2v1h-2zM12 9h1v1h-1zM14 9h5v1h-5zM22 9h7v1h-7zM0 10h5v1h-5zM6 10h2v1h-2zM11 10h2v1h-2zM14 10h2v1h-2zM18 10h1v1h-1zM20 10h3v1h-3zM24 10h1v1h-1zM28 10h1v1h-1zM1 11h1v1h-1zM3 11h2v1h-2zM7 11h1v1h-1zM10 11h2v1h-2zM14 11h2v1h-2zM17 11h1v1h-1zM19 11h1v1h-1zM24 11h2v1h-2zM27 11h2v1h-2zM2 12h1v1h-1zM6 12h1v1h-1zM8 12h1v1h-1zM10 12h1v1h-1zM12 12h1v1h-1zM17 12h5v1h-5zM27 12h1v1h-1zM0 13h3v1h-3zM5 13h1v1h-1zM8 13h2v1h-2zM13 13h6v1h-6zM22 13h7v1h-7zM3 14h2v1h-2zM6 14h2v1h-2zM9 14h1v1h-1zM13 14h4v1h-4zM18 14h1v1h-1zM23 14h4v1h-4zM28 14h1v1h-1zM4 15h1v1h-1zM7 15h2v1h-2zM12 15h1v1h-1zM14 15h2v1h-2zM17 15h4v1h-4zM23 15h1v1h-1zM27 15h2v1h-2zM0 16h1v1h-1zM2 16h1v1h-1zM4 16h1v1h-1zM6 16h6v1h-6zM16 16h2v1h-2zM20 16h2v1h-2zM23 16h1v1h-1zM27 16h1v1h-1zM0 17h1v1h-1zM4 17h2v1h-2zM9 17h2v1h-2zM12 17h7v1h-7zM20 17h6v1h-6zM27 17h2v1h-2zM2 18h3v1h-3zM6 18h3v1h-3zM11 18h2v1h-2zM15 18h1v1h-1zM17 18h1v1h-1zM20 18h3v1h-3zM26 18h1v1h-1zM28 18h1v1h-1zM2 19h4v1h-4zM7 19h1v1h-1zM10 19h2v1h-2zM14 19h1v1h-1zM16 19h4v1h-4zM27 19h2v1h-2zM0 20h3v1h-3zM4 20h1v1h-1zM6 20h3v1h-3zM12 20h1v1h-1zM16 20h2v1h-2zM19 20h7v1h-7zM28 20h1v1h-1zM8 21h3v1h-3zM14 21h5v1h-5zM20 21h1v1h-1zM24 21h1v1h-1zM28 21h1v1h-1zM0 22h7v1h-7zM9 22h1v1h-1zM14 22h3v1h-3zM18 22h3v1h-3zM22 22h1v1h-1zM24 22h3v1h-3zM28 22h1v1h-1zM0 23h1v1h-1zM6 23h1v1h-1zM8 23h2v1h-2zM12 23h1v1h-1zM14 23h1v1h-1zM16 23h2v1h-2zM19 23h2v1h-2zM24 23h1v1h-1zM27 23h2v1h-2zM0 24h1v1h-1zM2 24h3v1h-3zM6 24h1v1h-1zM8 24h2v1h-2zM11 24h2v1h-2zM16 24h2v1h-2zM19 24h7v1h-7zM27 24h2v1h-2zM0 25h1v1h-1zM2 25h3v1h-3zM6 25h1v1h-1zM9 25h2v1h-2zM12 25h5v1h-5zM21 25h1v1h-1zM28 25h1v1h-1zM0 26h1v1h-1zM2 26h3v1h-3zM6 26h1v1h-1zM10 26h3v1h-3zM14 26h2v1h-2zM17 26h5v1h-5zM25 26h4v1h-4zM0 27h1v1h-1zM6 27h1v1h-1zM8 27h3v1h-3zM14 27h2v1h-2zM17 27h1v1h-1zM20 27h1v1h-1zM23 27h3v1h-3zM27 27h2v1h-2zM0 28h7v1h-7zM8 28h1v1h-1zM17 28h1v1h-1zM20 28h2v1h-2zM23 28h2v1h-2zM27 28h1v1h-1z',
    fr: 'M0 0h7v1h-7zM10 0h1v1h-1zM12 0h1v1h-1zM14 0h1v1h-1zM16 0h4v1h-4zM22 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h1v1h-1zM10 1h1v1h-1zM13 1h1v1h-1zM15 1h1v1h-1zM17 1h1v1h-1zM20 1h1v1h-1zM22 1h1v1h-1zM28 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM12 2h1v1h-1zM14 2h1v1h-1zM20 2h1v1h-1zM22 2h1v1h-1zM24 2h3v1h-3zM28 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM8 3h3v1h-3zM12 3h6v1h-6zM19 3h1v1h-1zM22 3h1v1h-1zM24 3h3v1h-3zM28 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM9 4h1v1h-1zM14 4h1v1h-1zM16 4h1v1h-1zM18 4h3v1h-3zM22 4h1v1h-1zM24 4h3v1h-3zM28 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h2v1h-2zM11 5h2v1h-2zM14 5h4v1h-4zM20 5h1v1h-1zM22 5h1v1h-1zM28 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h7v1h-7zM9 7h3v1h-3zM15 7h2v1h-2zM18 7h3v1h-3zM0 8h5v1h-5zM6 8h4v1h-4zM11 8h1v1h-1zM13 8h3v1h-3zM17 8h1v1h-1zM19 8h1v1h-1zM21 8h1v1h-1zM23 8h1v1h-1zM25 8h1v1h-1zM27 8h1v1h-1zM2 9h1v1h-1zM5 9h1v1h-1zM7 9h2v1h-2zM10 9h1v1h-1zM12 9h1v1h-1zM16 9h1v1h-1zM19 9h6v1h-6zM28 9h1v1h-1zM0 10h2v1h-2zM3 10h2v1h-2zM6 10h1v1h-1zM8 10h1v1h-1zM10 10h1v1h-1zM14 10h2v1h-2zM17 10h2v1h-2zM20 10h2v1h-2zM23 10h1v1h-1zM0 11h1v1h-1zM2 11h4v1h-4zM8 11h1v1h-1zM12 11h1v1h-1zM14 11h3v1h-3zM18 11h2v1h-2zM22 11h2v1h-2zM25 11h1v1h-1zM27 11h1v1h-1zM0 12h1v1h-1zM6 12h2v1h-2zM9 12h2v1h-2zM12 12h7v1h-7zM25 12h2v1h-2zM0 13h1v1h-1zM2 13h1v1h-1zM4 13h1v1h-1zM8 13h2v1h-2zM13 13h1v1h-1zM16 13h9v1h-9zM28 13h1v1h-1zM0 14h1v1h-1zM2 14h1v1h-1zM6 14h7v1h-7zM14 14h2v1h-2zM17 14h1v1h-1zM22 14h1v1h-1zM25 14h2v1h-2zM3 15h3v1h-3zM7 15h5v1h-5zM16 15h1v1h-1zM19 15h2v1h-2zM22 15h1v1h-1zM24 15h1v1h-1zM27 15h1v1h-1zM2 16h1v1h-1zM4 16h4v1h-4zM11 16h4v1h-4zM17 16h1v1h-1zM19 16h1v1h-1zM23 16h1v1h-1zM25 16h2v1h-2zM0 17h1v1h-1zM3 17h3v1h-3zM7 17h1v1h-1zM9 17h2v1h-2zM12 17h2v1h-2zM16 17h4v1h-4zM22 17h3v1h-3zM26 17h1v1h-1zM28 17h1v1h-1zM0 18h1v1h-1zM2 18h1v1h-1zM4 18h1v1h-1zM6 18h2v1h-2zM9 18h2v1h-2zM14 18h5v1h-5zM20 18h2v1h-2zM23 18h2v1h-2zM26 18h1v1h-1zM0 19h1v1h-1zM2 19h4v1h-4zM7 19h1v1h-1zM11 19h2v1h-2zM15 19h1v1h-1zM18 19h2v1h-2zM22 19h3v1h-3zM27 19h1v1h-1zM0 20h1v1h-1zM2 20h1v1h-1zM4 20h5v1h-5zM13 20h2v1h-2zM17 20h1v1h-1zM20 20h5v1h-5zM26 20h3v1h-3zM8 21h1v1h-1zM10 21h2v1h-2zM16 21h1v1h-1zM18 21h3v1h-3zM24 21h5v1h-5zM0 22h7v1h-7zM8 22h2v1h-2zM15 22h2v1h-2zM19 22h2v1h-2zM22 22h1v1h-1zM24 22h3v1h-3zM0 23h1v1h-1zM6 23h1v1h-1zM9 23h1v1h-1zM14 23h3v1h-3zM19 23h2v1h-2zM24 23h1v1h-1zM27 23h2v1h-2zM0 24h1v1h-1zM2 24h3v1h-3zM6 24h1v1h-1zM8 24h2v1h-2zM12 24h3v1h-3zM17 24h1v1h-1zM20 24h5v1h-5zM26 24h1v1h-1zM28 24h1v1h-1zM0 25h1v1h-1zM2 25h3v1h-3zM6 25h1v1h-1zM8 25h1v1h-1zM10 25h2v1h-2zM13 25h1v1h-1zM19 25h2v1h-2zM25 25h4v1h-4zM0 26h1v1h-1zM2 26h3v1h-3zM6 26h1v1h-1zM8 26h2v1h-2zM12 26h1v1h-1zM15 26h1v1h-1zM19 26h9v1h-9zM0 27h1v1h-1zM6 27h1v1h-1zM8 27h1v1h-1zM11 27h2v1h-2zM14 27h2v1h-2zM20 27h1v1h-1zM22 27h1v1h-1zM25 27h1v1h-1zM27 27h1v1h-1zM0 28h7v1h-7zM8 28h3v1h-3zM13 28h2v1h-2zM16 28h2v1h-2zM19 28h1v1h-1zM23 28h4v1h-4z'
  }
  /* medio disco oscuro: el lado de la noche, el que no mira al Sol (que está a la izquierda) */
  const astro = (x, r, c, todo) => `<circle cx="${x}" cy="36" r="${r}" fill="${todo ? '#7b819c' : c}" stroke="#1b2140" stroke-width="1.2"/>${todo ? '' : `<path d="M${x} ${36 - r}A${r} ${r} 0 0 1 ${x} ${36 + r}Z" fill="#3a4060"/>`}`
  const rot = (x, t) => `<text x="${x}" y="78" text-anchor="middle" font-size="11" fill="#1b2140" font-family="system-ui,sans-serif">${esc(t)}</text>`
  const eclipse = deSol => { const F = L.fi.as, X1 = 175, X2 = 252
    let s = '<svg viewBox="0 4 300 76" aria-hidden="true">'
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; s += `<path d="M${(34 + 25 * Math.cos(a)).toFixed(1)} ${(36 + 25 * Math.sin(a)).toFixed(1)}L${(34 + 31 * Math.cos(a)).toFixed(1)} ${(36 + 31 * Math.sin(a)).toFixed(1)}" stroke="#1b2140" stroke-width="1.3" stroke-linecap="round"/>` }
    s += '<circle cx="34" cy="36" r="20" fill="#fff3c4" stroke="#1b2140" stroke-width="1.4"/>'
    /* la sombra de la Luna llega a la Tierra muy estrecha; la de la Tierra cubre la Luna entera */
    s += deSol ? `<path d="M${X1} 28.500L${X2 - 18} 34.500V37.500L${X1} 43.500Z" fill="#9aa0b8"/>` + astro(X1, 7.5, '#fff') + astro(X2, 19, '#dfe9ff') + rot(X1, F[1]) + rot(X2, F[2])
      : `<path d="M${X1} 17L296 27V45L${X1} 55Z" fill="#c9cddd"/>` + astro(X1, 19, '#dfe9ff') + astro(X2, 7.5, '#fff', true) + rot(X1, F[2]) + rot(X2, F[1])
    return s + rot(34, F[0]) + '</svg>' }

  function hoja(sol) {
    const F = L.fi, raya = r => sol ? `<span class="raya r">${esc(r)}</span>` : '<span class="raya"></span>', caja = n => `<span class="caja1${sol ? ' r' : ''}">${sol ? n : ''}</span>`
    const ej = (n, t, p, h, junto, peq) => `<div class="ej"><div class="ej-t"><i>${n}.</i>${esc(t)}${junto || peq ? ` <small>${esc(junto ? p : peq)}</small>` : ''}</div>${junto ? '' : `<div class="ej-p">${esc(p)}</div>`}${h}</div>`
    return `<div class="hoja${sol ? ' sol' : ''}">` + (sol ? `<div class="h-cab"><span class="h-t">${esc(F.ts)}</span><span class="h-web">${esc(F.web)}</span></div>`
      : `<div class="h-top"><img src="/static/vero/g-chibi.webp" alt=""><div class="h-med"><div class="h-t">${esc(F.t)}</div><p class="h-boc">${esc(F.hola)}</p>
        <div class="h-dat">${F.d.map(t => `<span>${esc(t)}<i class="raya"></i></span>`).join('')}</div></div>
        <div class="h-qr"><svg viewBox="-4 -4 37 37" shape-rendering="crispEdges" role="img" aria-label="${esc(F.casa)}"><path fill="#fff" d="M-4 -4h37v37h-37z"/><path fill="#000" d="${QR[LANG] || QR.es}"/></svg><b>${esc(F.casa)}</b><span>verocosmos.com</span></div></div>`) +
      ej(1, F.e1, F.p1, `<div class="plts">${F.pl.map((p, i) => `<div>${planeta(i, sol)}<span>${esc(p)}</span>${caja(ORDEN[i])}</div>`).join('')}</div>${sol ? `<div class="nota r">${esc(F.s1)}</div>` : ''}`, false, F.n1) +
      ej(2, F.e2, F.p2, `<div class="lunas">${FASES.map((f, i) => `<div>${luna(f[0])}<div class="l2">${caja(f[1])}${raya(F.fa[i])}</div></div>`).join('')}</div><div class="nota">${esc(F.n2)}</div>`) +
      ej(3, F.e3, F.p3, `<div class="ecl">${[true, false].map((s, i) => `<div>${eclipse(s)}<div class="l2">${esc(F.ecl)} ${raya(F.r3[i][0])}${esc(F.fas)} ${raya(F.r3[i][1])}</div></div>`).join('')}</div><div class="nota">${esc(F.n3)}</div>`) +
      ej(4, F.e4, F.p4, `<ol class="vof">${F.vf.map(([t, v, x], i) => `<li><span>${'abcde'[i]}.</span><span>${esc(t)}${sol ? `<em>${esc(x)}</em>` : ''}</span><span class="o"><span${sol ? ` class="${v ? 'si' : 'no'}"` : ''}>${F.v}</span><span${sol ? ` class="${v ? 'no' : 'si'}"` : ''}>${F.f}</span></span></li>`).join('')}</ol>`, true) +
      (sol ? ej(5, F.e5, F.s5, '') : `<div class="cierre">${ej(5, F.e5, F.p5, '<div class="lin"></div><div class="lin"></div><div class="lin"></div>')}<div class="dibujo">${esc(F.dib)}</div></div>`) + '</div>'
  }

  /* ===== página ===== */
  VJ.cielo(); VJ.tema('profes'); VJ.barra(esc(L.sub), esc(L.titulo), '')
  $('#pag').innerHTML = `<div class="env">
    <section class="hola"><div class="a"><h2>${esc(L.h)}</h2><p class="ent">${esc(L.ent)}</p></div>
      <img src="/static/vero/saluda.webp" width="160" height="334" alt="" decoding="async"><p class="b">${esc(L.vero)}</p>
      <div class="c"><div class="filab"><a class="bt fuerte" href="#juegos">${esc(L.bJug)}</a><button type="button" class="bt" data-imp="ficha">${I_IMP}${esc(L.bImp)}</button><button type="button" class="bt" id="copiar">${I_ENL}${esc(L.bCop)}</button></div><p id="copiado" role="status"></p></div></section>
    <dl class="datos4">${L.datos.map(d => `<div><dt>${esc(d[0])}</dt><dd>${esc(d[1])}</dd></div>`).join('')}</dl>
    <nav class="indice" aria-label="${esc(L.titulo)}">${L.indice.map(i => `<a href="#${i[0]}">${esc(i[1])}</a>`).join('')}</nav>

    <section class="sec" id="clase"><h2>${esc(L.clH)}</h2><p class="ent">${enl(esc(L.clE))}</p>
      <div class="dos"><div><ol class="pasos5">${L.pasos.map(p => `<li>${esc(p)}</li>`).join('')}</ol><p class="sin">${L.trucos[4]}</p></div>
      <div><div class="pantallas">${[2, 4].map((n, i) => `<figure>${pantalla(n)}<figcaption>${esc(L.pant[i])}</figcaption></figure>`).join('')}</div>
        <ul class="trucos">${L.trucos.slice(0, 4).map(t => `<li>${t}</li>`).join('')}</ul></div></div></section>

    <section class="sec" id="juegos"><h2>${esc(L.jH)}</h2><p class="ent">${esc(L.jE)}</p>
      <div class="filtro" role="group" aria-label="${esc(L.filtra)}">${[['', L.todos], ['clase', L.conClase]].concat(TEMAS.map(t => [t[0], L.temasF[t[0]]])).map(([k, t], i) => `<button type="button" data-f="${k}" aria-pressed="${!i}">${esc(t)}</button>`).join('')}</div>
      ${TEMAS.map(([k, ids]) => `<div class="tema" data-t="${k}"><h3>${esc(L.temas[k])}</h3><div class="jgs" data-n="${ids.length}">${ids.map(tarjeta).join('')}</div></div>`).join('')}</section>

    <section class="sec" id="sesiones"><h2>${esc(L.sH)}</h2><p class="ent">${esc(L.sE)}</p>
      <div class="sesiones">${L.ses.map(([t, c, p]) => `<div><h3>${esc(t)}</h3><p class="cu">${esc(c)}</p><ol class="plan">${p.map(([m, x]) => `<li><b>${m} ${L.min}</b><span>${enl(esc(x))}</span></li>`).join('')}</ol></div>`).join('')}</div></section>

    <section class="sec" id="ficha"><h2>${esc(L.fH)}</h2><p class="ent">${esc(L.fE)}</p>
      <div class="papeles">${[['ficha', L.f1, L.bImp, false], ['soluciones', L.f2, L.bSol, true]].map(([k, t, b, s]) => `<figure><figcaption><h3>${esc(t)}</h3><div class="dosb"><button type="button" class="bt${s ? '' : ' fuerte'}" data-imp="${k}">${I_IMP}${esc(b)}</button><button type="button" class="bt" data-ver="${k}" aria-label="${esc(L.grande[0] + ': ' + t)}">${I_LUPA}${esc(L.grande[0])}</button></div></figcaption><div class="papel" data-papel="${k}">${hoja(s)}</div></figure>`).join('')}</div></section>
  </div>`
  $('#imp-ficha').innerHTML = hoja(false); $('#imp-soluciones').innerHTML = hoja(true)

  /* imprimir: se marca qué hoja sale y se quita la marca al terminar */
  const H = document.documentElement
  $$('[data-imp]').forEach(b => b.onclick = () => { H.dataset.imprime = b.dataset.imp; window.print() })
  addEventListener('afterprint', () => { delete H.dataset.imprime })

  /* ver en grande: la hoja a pantalla completa, para leerla en el móvil. <dialog> se ocupa del foco y de Esc */
  const G = document.createElement('dialog'); G.id = 'grande'; G.dataset.noI18n = ''; G.setAttribute('aria-labelledby', 'g-t')
  G.innerHTML = `<div class="g-cab"><h2 id="g-t"></h2><button type="button" class="bt" id="g-imp">${I_IMP}<span></span></button><button type="button" class="bt" id="g-x" aria-label="${esc(L.grande[1])}">${I_X}</button></div><div class="g-ver" tabindex="0"><div class="papel"></div></div>`
  document.body.append(G)
  const abre = k => { const s = k === 'soluciones'
    $('#g-t').textContent = s ? L.f2 : L.f1; $('#g-imp span').textContent = s ? L.bSol : L.bImp; $('#g-imp').setAttribute('aria-label', s ? L.bSol : L.bImp)
    $('#g-imp').onclick = () => { H.dataset.imprime = k; window.print() }
    G.querySelector('.papel').innerHTML = hoja(s); G.showModal(); const v = G.querySelector('.g-ver'); v.scrollTo(0, 0); $('#g-x').focus({ preventScroll: true }) }
  $$('[data-ver]').forEach(b => b.onclick = () => abre(b.dataset.ver))
  $$('[data-papel]').forEach(p => p.onclick = () => { $(`[data-ver=${p.dataset.papel}]`).focus({ preventScroll: true }); abre(p.dataset.papel) })
  $('#g-x').onclick = () => G.close()

  /* filtro por tema o por modo clase */
  $$('.filtro button').forEach(b => b.onclick = () => {
    const f = b.dataset.f
    $$('.filtro button').forEach(x => x.setAttribute('aria-pressed', String(x === b)))
    $$('.jg').forEach(c => { c.hidden = f === 'clase' && !CLASE.includes(c.dataset.id) })
    $$('.jgs').forEach(g => { g.dataset.n = $$('.jg', g).filter(c => !c.hidden).length })
    $$('.tema').forEach(t => { t.hidden = f && f !== 'clase' ? t.dataset.t !== f : !t.querySelector('.jg:not([hidden])') })
  })

  $('#copiar').onclick = async () => {
    const u = location.origin + juegoUrl('profes')
    try { await navigator.clipboard.writeText(u); $('#copiado').textContent = L.copiado } catch (e) { $('#copiado').textContent = L.copia + u }
  }

  /* aquí se lee: la música de los juegos (que arranca con el primer toque, tecla o al volver a la pestaña) se para al momento */
  const calla = () => VJ.musica.para(true)
  addEventListener('pointerdown', calla); addEventListener('keydown', calla); document.addEventListener('visibilitychange', calla)

  /* el desplazamiento está en #pag: con el foco dentro funcionan las flechas y Av Pág desde el principio */
  const ir = location.hash.length > 1 && document.getElementById(location.hash.slice(1))
  if (ir) ir.scrollIntoView(); else $('#pag').focus({ preventScroll: true })
})()
