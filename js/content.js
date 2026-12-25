/* ANA QUEST · Textos y temas. Cada interés cambia objetos, personajes y problemas. */
(function (root) {
  'use strict';
  const AQ = (root.AQ = root.AQ || {});
  // g: grupos (plural, singular, género) · t: objetos (plural)
  AQ.THEMES = {
    animales: { name: 'Animales', g: ['refugios', 'refugio', 'm'], t: 'cachorros', w: ['El guarda del refugio', 'lleva la cuenta de los cachorros'], shop: 'collares' },
    fantasia: { name: 'Fantasía', g: ['cofres', 'cofre', 'm'], t: 'cristales', w: ['La maga del faro', 'cuenta los cristales'], shop: 'amuletos' },
    musica: { name: 'Música', g: ['conciertos', 'concierto', 'm'], t: 'canciones', w: ['La batería del grupo', 'prepara la gira'], shop: 'púas de guitarra' },
    deportes: { name: 'Deportes', g: ['equipos', 'equipo', 'm'], t: 'jugadoras', w: ['La entrenadora', 'organiza el torneo'], shop: 'muñequeras' },
    moda: { name: 'Moda', g: ['chaquetas', 'chaqueta', 'f'], t: 'botones', w: ['El diseñador', 'termina la colección'], shop: 'parches bordados' },
    naturaleza: { name: 'Naturaleza', g: ['ramas', 'rama', 'f'], t: 'hojas', w: ['La botánica', 'dibuja un árbol recién descubierto'], shop: 'semillas raras' },
    misterios: { name: 'Misterios', g: ['pasillos', 'pasillo', 'm'], t: 'llaves', w: ['La detective', 'registra la mansión'], shop: 'lupas de bolsillo' },
    videojuegos: { name: 'Videojuegos', g: ['niveles', 'nivel', 'm'], t: 'gemas', w: ['La programadora', 'diseña su primer juego'], shop: 'fichas de recreativa' },
    cocina: { name: 'Cocina', g: ['bandejas', 'bandeja', 'f'], t: 'galletas', w: ['El pastelero', 'hornea para la feria'], shop: 'moldes' },
    espacio: { name: 'Espacio', g: ['sistemas', 'sistema', 'm'], t: 'planetas', w: ['La astronauta', 'completa su mapa estelar'], shop: 'parches de misión' }
  };
  AQ.SHOP = [
    { k: 'bufanda', name: 'Bufanda de viaje', p: 40 }, { k: 'flores', name: 'Corona de flores', p: 50 }, { k: 'collar', name: 'Collar de agua', p: 60 },
    { k: 'gafas', name: 'Gafas de lectura', p: 70 }, { k: 'gorro', name: 'Sombrero estrellado', p: 90 }, { k: 'auriculares', name: 'Auriculares', p: 90 },
    { k: 'capa', name: 'Capa de medianoche', p: 120 }, { k: 'corona', name: 'Corona de lumbre', p: 160 }, { k: 'alas', name: 'Alas de cristal', p: 200 }
  ];
  // Logros: premian estrategia, comprensión, curiosidad y volver a intentarlo; nunca rapidez ni rachas de días.
  AQ.ACH = [
    { k: 'primera', name: 'Primera luz', d: 'Encender el primer farol.', f: (s, c) => c.lit >= 1 },
    { k: 'diez', name: 'Diez faroles', d: 'Encender diez faroles.', f: (s, c) => c.lit >= 10 },
    { k: 'veinte', name: 'Media Numeria', d: 'Encender dieciocho faroles.', f: (s, c) => c.lit >= 18 },
    { k: 'todas', name: 'Numeria encendida', d: 'Encender los 36 faroles.', f: (s, c) => c.lit >= 36 },
    { k: 'firme', name: 'Luz firme', d: 'Dominar una multiplicación: recordarla en varios días distintos.', f: (s, c) => c.mastered >= 1 },
    { k: 'firme10', name: 'Diez luces firmes', d: 'Dominar diez multiplicaciones.', f: (s, c) => c.mastered >= 10 },
    { k: 'truco', name: 'Tengo un truco', d: 'Resolver algo con una estrategia aprendida en una pista.', f: (s) => Object.values(s.learn.strat).some((x) => x.ok) },
    { k: 'trucos4', name: 'Caja de trucos', d: 'Usar con éxito cuatro estrategias diferentes.', f: (s) => Object.values(s.learn.strat).filter((x) => x.ok).length >= 4 },
    { k: 'volver', name: 'Otra oportunidad', d: 'Acertar algo que un día se resistió.', f: (s) => Object.values(s.learn.facts).some((f) => f.bad >= 2 && f.days.length >= 2) },
    { k: 'pista', name: 'Pedir pistas es de sabias', d: 'Usar una pista y seguir adelante.', f: (s) => Object.values(s.learn.facts).some((f) => f.hinted) },
    { k: 'lab', name: 'Manos a la obra', d: 'Probar cuatro herramientas del laboratorio.', f: (s) => Object.keys(s.game.lab).length >= 4 },
    { k: 'curiosa', name: 'Exploradora', d: 'Jugar a ocho minijuegos distintos.', f: (s) => Object.keys(s.game.plays).length >= 8 },
    { k: 'quince', name: 'Los quince', d: 'Jugar a todos los minijuegos.', f: (s) => Object.keys(s.game.plays).length >= 15 },
    { k: 'espejo', name: 'Dos caras, un farol', d: 'Girar una matriz en el laboratorio.', f: (s) => !!s.game.lab.girar },
    { k: 'nivel5', name: 'Farera experta', d: 'Llegar al nivel 5.', f: (s) => AQ.level(s.game.xp) >= 5 }
  ];
  AQ.TALES = [
    'Antes, cada número de Numeria tenía su farol. Una noche de niebla se apagaron, y nadie recordaba cómo encenderlos.',
    'Dicen que el farol de 3 × 7 y el de 7 × 3 son el mismo, visto desde dos caminos distintos.',
    'En la isla hay un loro que solo cuenta de cinco en cinco. Siempre acaba en cinco o en cero.',
    'La farera del castillo nunca aprendió la tabla del nueve de memoria. Hacía diez grupos y quitaba uno.',
    'Los dragones cuentan escamas doblando: dos, cuatro, ocho… Por eso les gusta tanto la tabla del ocho.',
    'La niebla no se come los números. Solo los tapa. Al volver a pasar, el camino se ve mejor.',
    'En el valle, una respuesta equivocada se llama «sendero lateral». Casi todos llevan a algún sitio interesante.',
    'Hay un reloj en el castillo que no tiene agujas. Quien lo mira recuerda que pensar no tiene prisa.'
  ];
  AQ.STORIES = [
    { t: 'El mapa mojado', a: (c) => `${c.w} encuentra un mapa mojado por la lluvia. Solo se leen dos números.`, ch: ['Seguir el río', 'Subir a la torre'], b: ['El agua lleva hasta una puerta con un cartel.', 'Desde arriba se ve una puerta con un cartel.'], z: 'La puerta se abre. Detrás hay un farol encendido y una nota: «Quien entiende el mapa ya ha llegado».' },
    { t: 'La noche del apagón', a: (c) => `Se va la luz justo cuando ${c.wl} ${c.wd}. Hay que contarlo todo a oscuras.`, ch: ['Encender una vela', 'Escuchar en silencio'], b: ['La vela dibuja sombras ordenadas en grupos iguales.', 'Los sonidos llegan en grupos iguales.'], z: 'Vuelve la luz y la cuenta coincide. Nadie entiende cómo lo has hecho sin ver.' },
    { t: 'El mercado de medianoche', a: (c) => `En el mercado de medianoche, ${c.wl} necesita ayuda con un encargo enorme.`, ch: ['Hablar con la vendedora', 'Mirar detrás del puesto'], b: ['«Lo tengo todo en grupos iguales», dice ella.', 'Detrás está todo guardado en grupos iguales.'], z: 'El encargo sale perfecto. Te guardan un sitio para la próxima noche.' },
    { t: 'La carta sin firma', a: (c) => `${c.w} recibe una carta sin firma con un reto dentro.`, ch: ['Leerla en voz alta', 'Buscar pistas en el sobre'], b: ['Al leerla, el reto cobra sentido.', 'En el sobre hay un dibujo con grupos.'], z: 'La tinta cambia y aparece la firma: era de tu propia mascota.' }
  ];
  // Al despejar la niebla de un mundo se cuenta su final.
  AQ.ENDINGS = [
    'La niebla se levanta del bosque. Entre los árboles aparece un camino que nadie recordaba, y las setas vuelven a brillar por la noche.',
    'El mar se queda claro hasta el fondo. El barco perdido encuentra la isla guiándose por tus faroles.',
    'El valle respira. Los dragones vuelven a volar bajo, porque ya ven dónde posarse.',
    'Se encienden todas las ventanas del castillo. La farera te entrega la llave de la torre: «Ahora la luz también es tuya».'
  ];
  // Retos para hacer lejos de la pantalla. Son opcionales y no se registran.
  AQ.OFF = [
    (a, b) => `Haz ${a} montones de ${b} garbanzos o botones. Cuéntalos de ${b} en ${b}.`,
    (a, b) => `Dibuja ${a} filas de ${b} puntos y gira la hoja. ¿Qué multiplicación ves ahora?`,
    (a, b) => `Enseña a alguien de casa tu truco para ${a} × ${b}.`,
    (a, b) => `Da ${a} palmadas contando de ${b} en ${b}. ¿En qué número acabas?`,
    (a, b) => `Busca en casa algo que venga en grupos iguales: huevos, yogures, baldosas. ¿Qué multiplicación es?`,
    (a, b) => `Inventa un problema con ${a} × ${b} para alguien de casa. Que lo resuelva sin prisa.`
  ];
  AQ.GOOD = ['Eso es.', 'Lo tienes.', 'Encaja.', 'Así es.', 'Justo.'];
  AQ.level = (xp) => Math.floor(Math.sqrt(Math.max(0, xp) / 60)) + 1;
  AQ.levelXp = (l) => 60 * (l - 1) * (l - 1);
  if (typeof module !== 'undefined') module.exports = AQ;
})(typeof window !== 'undefined' ? window : globalThis);
