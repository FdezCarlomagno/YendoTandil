/** "12 meses, 12 destinos": el post de Yendo! con más vistas, convertido en herramienta. */
export interface Month {
  month: string;
  short: string;
  destination: string;
  places: string;
  why: string;
}

export const CALENDAR: Month[] = [
  { month: 'Enero', short: 'Ene', destination: 'República Dominicana', places: 'Punta Cana, Bayahíbe, Puerto Plata y Samaná', why: 'Buen clima, playas paradisíacas y comienzo del avistaje de ballenas en Samaná.' },
  { month: 'Febrero', short: 'Feb', destination: 'México', places: 'Cancún, Riviera Maya, Isla Mujeres y Cozumel', why: 'Temporada seca, temperaturas agradables y, generalmente, menos sargazo.' },
  { month: 'Marzo', short: 'Mar', destination: 'Centro-sur de Brasil', places: 'Río de Janeiro y Búzios', why: 'Final del verano: playas, paseos y ciudad combinada con descanso.' },
  { month: 'Abril', short: 'Abr', destination: 'Florida, Estados Unidos', places: 'Miami, Orlando y los Cayos', why: 'Clima agradable y menos humedad, ideal para playas, parques y excursiones.' },
  { month: 'Mayo', short: 'May', destination: 'España y Portugal', places: 'Madrid, Andalucía, Lisboa, Oporto y Algarve', why: 'Primavera, temperaturas agradables y días largos para recorrer.' },
  { month: 'Junio', short: 'Jun', destination: 'Italia', places: 'Roma, Florencia, Venecia y Costa Amalfitana', why: 'Días largos y clima cálido, antes del pico turístico del verano.' },
  { month: 'Julio', short: 'Jul', destination: 'Nordeste de Brasil', places: 'Porto de Galinhas, Maragogi, Maceió y Natal', why: 'Aguas cálidas y playas increíbles. Conviene elegir bien zona y fechas por las lluvias.' },
  { month: 'Agosto', short: 'Ago', destination: 'Aruba', places: 'Palm Beach, Eagle Beach y Oranjestad', why: 'Clima cálido, pocas lluvias y bajo riesgo de huracanes.' },
  { month: 'Septiembre', short: 'Sep', destination: 'Grecia y Croacia', places: 'Islas griegas, Atenas, Dubrovnik y Split', why: 'Mar todavía cálido, menos turistas y temperaturas agradables.' },
  { month: 'Octubre', short: 'Oct', destination: 'Europa Central', places: 'Praga y Budapest, entre otras', why: 'Arquitectura, historia y paisajes de otoño, lejos del movimiento del verano.' },
  { month: 'Noviembre', short: 'Nov', destination: 'Caribe', places: 'Jamaica, Panamá y Colombia', why: 'Playas, islas y ciudades coloniales. Panamá y Cartagena entran en temporada seca.' },
  { month: 'Diciembre', short: 'Dic', destination: 'Nueva York', places: 'Rockefeller Center, mercados navideños y Manhattan iluminada', why: 'La magia de las fiestas en la ciudad que nunca duerme.' },
];
