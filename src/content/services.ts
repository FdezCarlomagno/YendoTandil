/** Servicios de Yendo!. Editables sin tocar componentes.
 *  Dos grupos de 6 (regla de 7±2): lo que gestionamos y los viajes que armamos. */
import type { IconName } from '../components/ui/Icon.astro';

export interface Service {
  icon: IconName;
  title: string;
  text: string;
  featured?: string;
}

export interface TripType {
  icon: IconName;
  title: string;
  hint: string;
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
  { icon: 'plane', title: 'Vuelos', text: 'Tarifas, escalas y equipaje comparados para que pagues lo justo.' },
  { icon: 'bed', title: 'Alojamiento', text: 'Hoteles y departamentos elegidos por ubicación, no por las fotos.' },
  { icon: 'train', title: 'Traslados y trenes', text: 'Aeropuerto, trenes y autos coordinados con tus horarios.' },
  {
    icon: 'shield',
    title: 'Asistencia al viajero',
    text: 'La gestionamos con tu viaje y la recomendamos siempre: salud, equipaje y cancelación.',
    featured: 'Recomendada',
  },
  { icon: 'ticket', title: 'Excursiones y entradas', text: 'Museos, parques y tours con fecha y hora, sin filas.' },
  { icon: 'passport', title: 'Documentación', text: 'Pasaporte, visas y requisitos de cada país, con tiempo.' },
];

export const TRIP_TYPES: TripType[] = [
  { icon: 'palm', title: 'All inclusive', hint: 'Caribe sin letra chica' },
  { icon: 'landmark', title: 'Europa a medida', hint: 'Italia, España, Portugal' },
  { icon: 'castle', title: 'Disney y EE.UU.', hint: 'Orlando, Miami, Nueva York' },
  { icon: 'users', title: 'Familias y grupos', hint: 'Chicos, abuelos, amigos' },
  { icon: 'heart', title: 'Lunas de miel', hint: 'Parejas y aniversarios' },
  { icon: 'calendar', title: 'Escapadas de feriados', hint: 'Argentina, Brasil, Uruguay' },
];
