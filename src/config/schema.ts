/** Datos estructurados (schema.org) para Google. */
import { SITE } from './site';
import { FAQ } from '../content/faq';
import { SERVICES, TRIP_TYPES } from '../content/services';

export function agencySchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    '@id': `${SITE.url}/#agencia`,
    name: SITE.name,
    legalName: SITE.legalName,
    description: SITE.description,
    slogan: SITE.tagline,
    url: SITE.url,
    logo: `${SITE.url}/icon-512.png`,
    image: `${SITE.url}/og.jpg`,
    telephone: SITE.phone,
    ...(SITE.email ? { email: SITE.email } : {}),
    address: {
      '@type': 'PostalAddress',
      ...(SITE.address.street ? { streetAddress: SITE.address.street } : {}),
      addressLocality: SITE.address.locality,
      addressRegion: SITE.address.region,
      postalCode: SITE.address.postalCode,
      addressCountry: SITE.address.country,
    },
    geo: { '@type': 'GeoCoordinates', latitude: SITE.geo.lat, longitude: SITE.geo.lng },
    areaServed: [{ '@type': 'Country', name: 'Argentina' }],
    knowsLanguage: 'es',
    sameAs: [SITE.social.instagram, SITE.social.threads],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: SITE.phone,
      contactType: 'customer service',
      availableLanguage: 'Spanish',
      areaServed: 'AR',
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Servicios de viaje a medida',
      itemListElement: [...SERVICES.map((s) => ({ title: s.title, text: s.text })), ...TRIP_TYPES.map((t) => ({ title: t.title, text: t.hint }))].map((s) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: s.title, description: s.text },
      })),
    },
  };
}

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE.url}/#web`,
    url: SITE.url,
    name: SITE.name,
    inLanguage: SITE.lang,
    publisher: { '@id': `${SITE.url}/#agencia` },
  };
}

export function faqSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}
