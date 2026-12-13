/**
 * Paradas del viaje que acompaña el scroll. Cada sección con `data-stop="<id>"`
 * tiene un destino: la ruta (variante A) estampa su sello y el globo (variante B) gira hacia él.
 */
export interface Stop {
  id: string;
  city: string;
  code: string;
  lat: number;
  lng: number;
}

export const STOPS: Stop[] = [
  { id: 'inicio', city: 'Tandil', code: 'TDL', lat: -37.32, lng: -59.13 },
  { id: 'como-trabajamos', city: 'Roma', code: 'FCO', lat: 41.9, lng: 12.5 },
  { id: 'servicios', city: 'Cancún', code: 'CUN', lat: 21.16, lng: -86.85 },
  { id: 'lo-que-no-te-cuentan', city: 'Punta Cana', code: 'PUJ', lat: 18.58, lng: -68.4 },
  { id: 'cuando-viajar', city: 'Nueva York', code: 'JFK', lat: 40.71, lng: -74.0 },
  { id: 'viajeros', city: 'Florencia', code: 'FLR', lat: 43.77, lng: 11.25 },
  { id: 'nosotros', city: 'Tandil', code: 'TDL', lat: -37.32, lng: -59.13 },
  { id: 'cotizar', city: 'Atenas', code: 'ATH', lat: 37.98, lng: 23.73 },
  { id: 'preguntas', city: 'Río de Janeiro', code: 'GIG', lat: -22.9, lng: -43.2 },
];

export const HOME = STOPS[0];
