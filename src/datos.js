// Datos del negocio y textos del sitio. Se edita aquí todo lo que no está en el panel de admin.
export const NEGOCIO = {
  nombre: 'Nato Helados',
  otroNombre: 'Helados Artesanales Nato',
  razonSocial: 'CARDOTSY E.I.R.L.',
  ruc: '20607055221',
  correo: 'natohelados@gmail.com',
  whatsapp: '51967163777',
  telefonos: [['967 163 777', '+51967163777'], ['966 296 140', '+51966296140']],
  // Dirección del establecimiento. Va en la hoja de reclamación, el pie de página y los datos para Google.
  direccion: 'Av. Pedro Genaro Delgado 438, San Martín de Porres, Lima',
  calle: 'Av. Pedro Genaro Delgado 438',
  distrito: 'San Martín de Porres',
  postal: '15107',
  coordenadas: [-12.0177649, -77.0886901],
  mapa: 'https://www.google.com/maps/search/?api=1&query=Helados%20Artesanales%20NATO%20San%20Mart%C3%ADn%20de%20Porres&query_place_id=ChIJH_xwmeTJBZERAyJzTIUB8mI',
  mapaModulo: 'https://www.google.com/maps/search/?api=1&query=Qhatu%20Plaza%20Santa%20Clara%20Ate',
  redes: [['Instagram', 'https://www.instagram.com/natohelados/'], ['Facebook', 'https://www.facebook.com/natohelado/'], ['TikTok', 'https://www.tiktok.com/@natohelados']],
};
export const LITROS = 5; // litros por bandeja

// Ciudades desde donde se buscan helados por mayor. El envío se coordina caso por caso.
export const CIUDADES = {
  costa: ['Trujillo', 'Chiclayo', 'Piura', 'Tumbes', 'Chimbote', 'Barranca', 'Huacho', 'Cañete', 'Chincha', 'Ica', 'Nasca', 'Tacna'],
  sierra: ['Arequipa', 'Cusco', 'Huancayo', 'Cajamarca', 'Huaraz', 'Ayacucho', 'Puno', 'Juliaca', 'Abancay', 'Huánuco', 'Cerro de Pasco', 'Moquegua'],
};

export const wa = (texto) => `https://wa.me/${NEGOCIO.whatsapp}?text=${encodeURIComponent(texto)}`;
export const soles = (n) => 'S/ ' + (Number.isInteger(n) ? n : n.toFixed(2));
export const porMayor = (precio, descuento) => Math.round(precio * (100 - descuento)) / 100;

export const RUTAS = {
  inicio: '/', nosotros: '/quienes-somos/', helados: '/helados-artesanales/', hielo: '/hielo-en-cubos/', jalea: '/jalea-para-raspadilla/',
  catering: '/catering-de-helados/', visita: '/visita-guiada/', maquila: '/maquila-de-helados/', mayor: '/helados-por-mayor/', provincias: '/helados-a-provincias/',
  libro: '/libro-de-reclamaciones/', privacidad: '/privacidad/',
};
export const MENU = [
  ['Inicio', RUTAS.inicio],
  ['Quiénes somos', RUTAS.nosotros],
  ['Productos', null, [['Helados artesanales', RUTAS.helados], ['Hielo en cubos', RUTAS.hielo], ['Jalea para raspadilla', RUTAS.jalea]]],
  ['Servicios', null, [['Catering', RUTAS.catering], ['Experiencia', RUTAS.visita], ['Maquila', RUTAS.maquila]]],
  ['Misión y visión', RUTAS.nosotros + '#mision'],
  ['Producción, distribución y eventos', RUTAS.mayor],
];

export const TIPOS = { crema: 'De crema', agua: 'Al agua', vegetal: 'Con leche vegetal' };
export const FILTROS = [['pedidos', 'Los más pedidos'], ['todos', 'Todos'], ['crema', 'Cremas'], ['agua', 'Al agua'], ['vegetal', 'Leche vegetal'], ['peruano', 'Sabores peruanos']];

export const MISION = 'Hacer a mano helados con el sabor del Perú y llevarlos a negocios, eventos y familias con la misma calidad en cada bandeja.';
export const VISION = 'Ser la heladería artesanal peruana que los negocios eligen primero, dentro y fuera de Lima.';

// Productos y servicios con página propia.
export const FICHAS = {
  hielo: {
    ruta: RUTAS.hielo, tipo: 'Product', nombre: 'Hielo en cubos', foto: '/assets/fotos/hielo.webp',
    titulo: 'Hielo en cubos en Lima para negocios y eventos', meta: 'Hielo en cubos en Lima para bares, restaurantes, ferias y eventos. Pide la cantidad que necesitas por WhatsApp a Nato Helados.',
    h1: 'Hielo en cubos', bajada: 'Para bebidas, vitrinas y eventos. Pídelo solo o junto con tus helados.',
    puntos: [['Para quién', 'Bares, restaurantes, bodegas, ferias y fiestas.'], ['Cómo se pide', 'Dinos cuánto necesitas, el distrito y la fecha.'], ['Entrega', 'Coordinamos hora y lugar por WhatsApp.']],
    boton: 'Cotizar hielo', mensaje: 'Hola Nato Helados, quiero cotizar hielo en cubos. Cantidad: ',
    preguntas: [['¿Puedo pedir hielo junto con helados?', 'Sí. Lo sumamos a tu pedido y coordinamos una sola entrega.'], ['¿Con cuánta anticipación debo pedirlo?', 'Escríbenos apenas tengas la fecha. Te confirmamos si llegamos a tiempo.']],
  },
  jalea: {
    ruta: RUTAS.jalea, tipo: 'Product', nombre: 'Jalea para raspadilla', foto: '/assets/fotos/jalea.webp',
    titulo: 'Jalea para raspadilla en Lima, por mayor y menor', meta: 'Jalea para raspadilla lista para servir, para carritos, bodegas, ferias y eventos en Lima. Consulta sabores y presentaciones por WhatsApp.',
    h1: 'Jalea para raspadilla', bajada: 'Lista para servir sobre hielo raspado. Solo abres y sirves.',
    puntos: [['Para quién', 'Carritos, bodegas, ferias, colegios y eventos.'], ['Sabores', 'Te enviamos la lista disponible del día.'], ['Combínala', 'Pide también el hielo en cubos.']],
    boton: 'Cotizar jalea', mensaje: 'Hola Nato Helados, quiero cotizar jalea para raspadilla. Sabores y cantidad: ',
    preguntas: [['¿Venden jalea para raspadilla por mayor?', 'Sí. Cuéntanos cuánto usas a la semana y te cotizamos.'], ['¿Qué sabores tienen?', 'Cambian según la producción. Escríbenos y te pasamos los disponibles.']],
  },
  catering: {
    ruta: RUTAS.catering, tipo: 'Service', nombre: 'Catering de helados', foto: '/assets/fotos/catering.webp',
    titulo: 'Catering de helados en Lima para empresas y eventos', meta: 'Catering de helados artesanales en Lima para empresas, corporativos, matrimonios, cumpleaños y ferias. Elige entre más de 80 sabores. Cotiza por WhatsApp.',
    h1: 'Catering de helados', bajada: 'Llevamos la vitrina a tu empresa o evento. Tú eliges los sabores.',
    puntos: [['Empresas', 'Aniversarios, activaciones, días de integración y campañas de verano.'], ['Corporativos', 'Ferias, congresos y lanzamientos, con sabores acordes a tu marca.'], ['Eventos', 'Matrimonios, cumpleaños, colegios y universidades.']],
    pasos: [['Cuéntanos', 'Fecha, distrito y número de invitados.'], ['Elige sabores', 'Te sugerimos una mezcla de cremas y sabores al agua.'], ['Disfruta', 'Llegamos, instalamos y servimos.']],
    nota: 'Ya nos has visto en el Mundial de Marinera, el Salón del Queso Peruano y eventos universitarios.',
    boton: 'Cotizar catering', mensaje: 'Hola Nato Helados, quiero cotizar un catering de helados. Fecha, distrito e invitados: ',
    preguntas: [['¿Qué datos necesitan para cotizar?', 'La fecha, el distrito, la hora y cuántas personas asistirán.'], ['¿Puedo elegir los sabores?', 'Sí, cualquiera del catálogo. También preparamos opciones con leche vegetal.'], ['¿Atienden eventos de empresas?', 'Sí. Emitimos la propuesta a nombre de tu empresa.']],
  },
  visita: {
    ruta: RUTAS.visita, tipo: 'Service', nombre: 'Visita guiada a la planta de helados', foto: '/assets/fotos/visita.webp',
    titulo: 'Visita guiada a una fábrica de helados en Lima', meta: 'Conoce cómo se hace el helado artesanal en una visita guiada a las instalaciones de Nato Helados en San Martín de Porres, Lima. Con reserva previa.',
    h1: 'Experiencia Nato', bajada: 'Una visita guiada a nuestras instalaciones para ver cómo nace un helado.',
    puntos: [['Para quién', 'Colegios, institutos, empresas, familias y clientes por mayor.'], ['Dónde', NEGOCIO.direccion + '.'], ['Reserva', 'Solo con cita previa.']],
    pasos: [['La mezcla', 'Fruta, crema y receta.'], ['La máquina', 'El momento en que la mezcla se vuelve helado.'], ['La bandeja', 'Decorado, rotulado y frío.']],
    boton: 'Reservar visita', mensaje: 'Hola Nato Helados, quiero reservar una visita guiada. Fecha y número de personas: ',
    preguntas: [['¿Cómo reservo?', 'Escríbenos con la fecha y cuántas personas van. Te confirmamos la hora y el costo.'], ['¿Pueden ir niños?', 'Sí, siempre acompañados por un adulto.']],
  },
  maquila: {
    ruta: RUTAS.maquila, tipo: 'Service', nombre: 'Maquila de helados', foto: '/assets/fotos/maquila.webp',
    titulo: 'Maquila de helados en Lima: tu marca, nuestra planta', meta: 'Servicio de maquila de helados artesanales en Lima. Fabricamos helados con tu marca y tu receta, o desarrollamos una contigo. Cotiza con Nato Helados.',
    h1: 'Maquila de helados', bajada: 'Fabricamos helados para tu marca. Tú vendes, nosotros producimos.',
    puntos: [['Tu receta o la nuestra', 'Producimos tu fórmula o desarrollamos el sabor contigo.'], ['Tu marca', 'El producto sale con tu etiqueta.'], ['Sin invertir en planta', 'Usas nuestra maquinaria, frío y equipo.']],
    pasos: [['Idea', 'Nos cuentas producto, público y volumen.'], ['Muestra', 'Preparamos una prueba y la ajustas.'], ['Acuerdo', 'Definimos cantidad, precio, envase y fechas.'], ['Producción', 'Fabricamos por lotes y coordinamos la entrega.']],
    nota: 'Para heladerías, restaurantes, hoteles, cafeterías, supermercados y marcas que recién empiezan.',
    boton: 'Cotizar maquila', mensaje: 'Hola Nato Helados, me interesa la maquila de helados. Producto y volumen estimado: ',
    preguntas: [['¿Qué es la maquila de helados?', 'Es fabricar helados para otra marca. Nosotros ponemos planta, equipo y personal. Tú pones la marca y la venta.'], ['¿Quién es dueño de la receta?', 'Si la receta es tuya, sigue siendo tuya. Lo dejamos por escrito en el acuerdo.'], ['¿Cuál es el pedido mínimo?', 'Depende del producto y del envase. Te lo decimos al cotizar.'], ['¿Qué permisos se necesitan?', 'Los revisamos contigo antes de producir, porque dependen del producto y de quién lo comercializa.']],
  },
};

export const preguntasInicio = (d) => [
  ['¿Dónde comprar helados artesanales por mayor en Lima?', `En ${NEGOCIO.nombre}, en ${NEGOCIO.direccion}. Vendemos bandejas de ${LITROS} litros a heladerías, bodegas, cafeterías y restaurantes. Pide por WhatsApp al ${NEGOCIO.telefonos[0][0]}.`],
  ['¿Cuánto cuesta una bandeja de helado?', `La bandeja de ${LITROS} litros cuesta desde ${soles(d.precioMin)}, según el sabor. Por mayor, desde ${soles(porMayor(d.precioMin, d.descuento))}.`],
  ['¿Cuántos sabores tienen?', `${d.total}: de crema, al agua y con leche vegetal. ${d.peruanos} son sabores peruanos, como lúcuma, algarrobina y queso helado.`],
  ['¿Hacen helado con leche vegetal?', 'Sí. Preparamos con leche vegetal cualquier sabor del catálogo, a pedido. Si tienes una alergia, avísanos antes de comprar.'],
  ['¿Llevan helados a eventos?', 'Sí. Hacemos catering para empresas, ferias, matrimonios y cumpleaños.'],
  ['¿Envían helados a provincias?', 'Lo coordinamos caso por caso con ciudades de la costa y la sierra. Escríbenos con tu ciudad y la cantidad.'],
  ['¿Fabrican helados para otras marcas?', 'Sí, con el servicio de maquila. Producimos con tu receta o desarrollamos una contigo.'],
];

// "Recién salidos de máquina": fotos del taller de sabores que se reconocen con seguridad.
export const RECIEN = ['PANT', 'BROW', 'FRUB', 'LUCU', 'FROZ', 'PIST', 'OREO', 'PISC', 'SELN', 'MENC', 'GUAN', 'CHEF', 'MANI', 'TUJA', 'YOAR', 'CHOM'];

// Galerías de "Encuéntranos": una lista de textos por foto, en orden (/assets/galeria/<id>-<n>.webp)
export const GALERIAS = [
  { id: 'santa-clara', titulo: 'Módulo Santa Clara, Ate', texto: 'En Qhatu Plaza, con mesas y butacas para disfrutar con calma.', mapa: NEGOCIO.mapaModulo, fotos: ['Módulo de Nato Helados en Santa Clara, con mesas y butacas'] },
  { id: 'ferias', titulo: 'Ferias y eventos', texto: 'Mundial de Marinera, Salón del Queso Peruano y universidades.', fotos: ['Vitrina de Nato Helados en un evento', 'Cono de dos sabores en una feria', 'Cono con galletas al atardecer', 'Sabores listos para servir', 'Vitrina con bandejas de varios sabores'] },
  { id: 'produccion', titulo: 'Nuestra producción', texto: 'Así nace cada bandeja en San Martín de Porres.', fotos: ['Pistacho con trozos de pistacho', 'Frozen con marshmallows', 'Frutos del bosque saliendo de la máquina', 'Brownie con trozos de brownie', 'Lúcuma con fruta fresca', 'Mentachip con chocolate', 'Pulpa de maracuyá sobre la crema', 'Selva negra con cereza', 'Crema con vetas de frutos del bosque', 'Crema con fruta roja', 'Turrón con jalea de arándano', 'Crema con chocolate fundido'] },
];
