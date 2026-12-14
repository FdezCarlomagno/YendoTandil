/**
 * Testimonios. TODO-CONTENT: cargar testimonios reales (con permiso de cada viajero).
 * Mientras la lista esté vacía, la sección muestra las historias destacadas reales de Instagram
 * y no se inventa ninguna reseña.
 *
 * Para video: poner el .mp4 vertical (720×1280, < 4 MB) y su póster .jpg en public/testimonios/.
 */
export interface Testimonial {
  name: string;
  trip: string;
  year: number;
  quote: string;
  video?: string;
  poster?: string;
}

export const TESTIMONIALS: Testimonial[] = [];

/** Historias destacadas reales de @yendotandil. */
export const HIGHLIGHTS = [
  { label: 'Viajeros', year: '2026', href: 'https://www.instagram.com/stories/highlights/17913131112273159/' },
  { label: 'Viajeros', year: '2025', href: 'https://www.instagram.com/stories/highlights/18061585822931992/' },
  { label: 'Viajeros', year: '2024', href: 'https://www.instagram.com/stories/highlights/18052047037728751/' },
  { label: 'Family', year: '', href: 'https://www.instagram.com/stories/highlights/17988696680579434/' },
];

/** Reels elegidos para la franja de Instagram. */
/**
 * Reels de la franja de Instagram.
 * `cover` y `clip` son opcionales: rutas dentro de /public (ej. '/reels/all-inclusive.jpg' y '/reels/all-inclusive.mp4').
 * - cover: portada vertical 9:16, JPG o WebP de ~720px de alto.
 * - clip: 4 a 6 segundos del reel, MP4 H.264 sin audio, ~720px de alto, idealmente menos de 1 MB.
 * Sin esos archivos la card se ve de color, como hasta ahora.
 */
export type Reel = {
  title: string;
  stat: string;
  href: string;
  tone: 'ink' | 'sunset' | 'paper' | 'sun' | 'mate';
  cover?: string;
  clip?: string;
};

export const REELS: Reel[] = [
  { title: 'Lo que no te cuentan del all inclusive', stat: '1.398 me gusta', href: 'https://www.instagram.com/yendotandil/reel/DJUJxwHgn2O/', tone: 'ink' },
  { title: '12 meses, 12 destinos', stat: '22,6 mil vistas', href: 'https://www.instagram.com/yendotandil/reel/DgbIBV_v67E/', tone: 'sunset' },
  { title: 'Europa 15 días: ¿cuánto sale?', stat: '9,4 mil vistas', href: 'https://www.instagram.com/yendotandil/reel/DdKxeYcAbCh/', tone: 'paper' },
  { title: 'Imprevistos en el aeropuerto', stat: 'Contanos el tuyo', href: 'https://www.instagram.com/yendotandil/reel/DgWEkj7gs1X/', tone: 'sun' },
  { title: 'Las mejores playas del mundo', stat: 'Ranking de viajeros', href: 'https://www.instagram.com/yendotandil/p/DgTba9aI4tC/', tone: 'mate' },
];
