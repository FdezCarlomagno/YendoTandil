/**
 * Datos de Yendo! en un solo lugar. Todo lo marcado TODO-CONTENT lo tiene que confirmar Yendo.
 */
export const SITE = {
  name: 'Yendo!',
  legalName: 'Yendo! Gestión de Viajes', // TODO-CONTENT: razón social
  url: 'https://yendotandil.vercel.app',
  locale: 'es_AR',
  lang: 'es-AR',
  title: 'Yendo! · Viajes a medida desde Tandil',
  description:
    'Diseñamos tu viaje a medida desde Tandil a cualquier parte del mundo: vuelos, alojamiento, traslados y asistencia. Te contamos lo que otros no te dicen y te acompañamos antes, durante y después.',
  tagline: 'No vendemos viajes, vendemos experiencias.',
  phone: '+5492494606652',
  phoneDisplay: '+54 9 249 460-6652',
  email: '', // TODO-CONTENT: email de contacto
  legajo: '', // TODO-CONTENT: legajo EVT del Ministerio de Turismo (o el del operador con el que trabajan)
  address: {
    locality: 'Tandil',
    region: 'Buenos Aires',
    country: 'AR',
    postalCode: '7000',
    street: '', // TODO-CONTENT: dirección si atienden al público
  },
  geo: { lat: -37.3217, lng: -59.1332 },
  social: {
    instagram: 'https://www.instagram.com/yendotandil/',
    threads: 'https://www.threads.com/@yendotandil',
  },
  stats: {
    followers: '10K',
    // TODO-CONTENT: cantidad real de viajes organizados / años de experiencia
    countries: 15,
  },
} as const;

export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${SITE.phone.replace(/\D/g, '')}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export const DEFAULT_WA_MESSAGE = '¡Hola Yendo! Estoy pensando en un viaje y quería consultarles.';
