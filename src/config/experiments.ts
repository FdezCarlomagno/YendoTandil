/**
 * KILLSWITCH del hero.
 *
 *  'route' → todos ven la ruta dibujada (SVG + GSAP).
 *  'globe' → todos ven el globo 3D (Three.js, se carga diferido).
 *  'ab'    → A/B test: lo decide el feature flag `hero-variant` de PostHog
 *            (valores 'route' | 'globe'). Sin PostHog o sin consentimiento,
 *            se asigna 50/50 y queda fijo en la pestaña.
 *
 * Para apagar el experimento, cambiar esta línea y hacer deploy.
 */
export type HeroVariant = 'route' | 'globe';
export const HERO_MODE: HeroVariant | 'ab' = 'ab';

export const HERO_FLAG_KEY = 'hero-variant';
