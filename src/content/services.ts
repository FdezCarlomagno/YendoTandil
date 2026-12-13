/** Servicios de Yendo!. Editables sin tocar componentes. */
export interface Service {
  code: string;
  title: string;
  text: string;
  tags: string[];
}

export const PROCESS = [
  {
    n: '01',
    title: 'Nos contás',
    text: 'Adónde querés ir (o si todavía no sabés), cuándo, con quién y cuánto querés gastar. Una charla por WhatsApp alcanza.',
  },
  {
    n: '02',
    title: 'Diseñamos tu viaje',
    text: 'Armamos una propuesta a tu medida: ruta, tiempos, alojamientos y presupuesto. La ajustamos con vos hasta que cierre.',
  },
  {
    n: '03',
    title: 'Reservamos todo',
    text: 'Vuelos, hoteles, traslados, asistencia y entradas. Te pasamos cada voucher ordenado y te explicamos la letra chica.',
  },
  {
    n: '04',
    title: 'Te acompañamos',
    text: 'Antes, durante y después. Si algo no sale como estaba previsto, estamos del otro lado para resolverlo.',
  },
];

export const SERVICES: Service[] = [
  {
    code: 'VLO',
    title: 'Vuelos',
    text: 'Comparamos tarifas, escalas y equipaje para que pagues lo justo y llegues descansado.',
    tags: ['Nacionales', 'Internacionales', 'Multidestino'],
  },
  {
    code: 'ALJ',
    title: 'Alojamiento',
    text: 'Hoteles y departamentos elegidos por ubicación y servicio, no solo por las fotos.',
    tags: ['Hoteles', 'Departamentos', 'Resorts'],
  },
  {
    code: 'TRS',
    title: 'Traslados y trenes',
    text: 'Aeropuerto, hotel, trenes entre ciudades y autos de alquiler, coordinados con tus horarios.',
    tags: ['Transfers', 'Trenes', 'Autos'],
  },
  {
    code: 'ASV',
    title: 'Asistencia al viajero',
    text: 'La cobertura que pide cada destino, con el alcance que realmente necesitás.',
    tags: ['Médica', 'Equipaje', 'Cancelación'],
  },
  {
    code: 'EXC',
    title: 'Excursiones y entradas',
    text: 'Museos, parques y tours reservados con fecha y hora, para no hacer filas ni quedarte afuera.',
    tags: ['Museos', 'Parques', 'Tours'],
  },
  {
    code: 'CRB',
    title: 'All inclusive en el Caribe',
    text: 'Te decimos qué incluye y qué no cada resort antes de que pagues. Sin sorpresas al llegar.',
    tags: ['Punta Cana', 'Cancún', 'Aruba'],
  },
  {
    code: 'EUR',
    title: 'Europa a medida',
    text: 'Itinerarios por ciudades con tiempos reales: cuántas noches, cómo moverte y qué reservar antes.',
    tags: ['Italia', 'España', 'Portugal'],
  },
  {
    code: 'USA',
    title: 'Disney y Estados Unidos',
    text: 'Parques, Florida y Nueva York, con el orden de días que conviene y las entradas resueltas.',
    tags: ['Orlando', 'Miami', 'Nueva York'],
  },
  {
    code: 'FAM',
    title: 'Familias y grupos',
    text: 'Viajes con chicos, abuelos o amigos, pensados para que todos lo disfruten.',
    tags: ['Familia', 'Amigos', 'Egresados'],
  },
  {
    code: 'LDM',
    title: 'Lunas de miel',
    text: 'Ese viaje que se recuerda toda la vida, con los detalles cuidados de punta a punta.',
    tags: ['Parejas', 'Aniversarios'],
  },
  {
    code: 'FER',
    title: 'Escapadas de feriados',
    text: 'Aprovechamos los fines de semana largos con propuestas cortas y bien armadas.',
    tags: ['Argentina', 'Brasil', 'Uruguay'],
  },
  {
    code: 'DOC',
    title: 'Documentación y requisitos',
    text: 'Pasaporte, visas y requisitos de cada país: te decimos qué hace falta y con cuánto tiempo.',
    tags: ['Pasaporte', 'Visas', 'Requisitos'],
  },
];
