/**
 * Arranque del hero: lee la variante asignada en <html data-hero> (ver Base.astro)
 * y carga solo el código de esa variante.
 */
import { gsap, ScrollTrigger, reducedMotion } from '../motion';
import type { HeroVariant } from '../../config/experiments';

export const heroVariant = (document.documentElement.dataset.hero as HeroVariant) || 'route';
(window as any).__heroVariant = heroVariant;

// Entrada del hero. El h1 nunca arranca invisible (es el LCP): solo se desplaza.
if (!reducedMotion) {
  const tl = gsap.timeline({ defaults: { ease: 'expo.out', duration: 1.1 } });
  tl.from('[data-hero-title]', { y: 24 }, 0)
    .from('[data-hero-in]', { opacity: 0, y: 18, stagger: 0.08 }, 0.1)
    .from('[data-ticket]', { opacity: 0, y: 40, rotation: 4, duration: 1.3 }, 0.15)
    .from('[data-hero-stamp]', { opacity: 0, scale: 1.6, rotation: 40, duration: 0.6, ease: 'back.out(2)' }, 0.75);
}

// Parada activa según la sección en pantalla: la usan la ruta y el globo.
document.querySelectorAll<HTMLElement>('[data-stop]').forEach((section) => {
  ScrollTrigger.create({
    trigger: section,
    start: 'top 55%',
    end: 'bottom 55%',
    onToggle: (self) => {
      if (self.isActive) window.dispatchEvent(new CustomEvent('yendo:stop', { detail: section.dataset.stop }));
    },
  });
});

// La capa del viaje no hace falta para el primer pintado: arranca cuando el hilo principal se libera.
const whenIdle = (cb: () => void) =>
  'requestIdleCallback' in window ? (window as any).requestIdleCallback(cb, { timeout: 1200 }) : setTimeout(cb, 300);
whenIdle(() => {
  if (heroVariant === 'globe') import('./globe').then((m) => m.initGlobe());
  else import('./route').then((m) => m.initRoute());
});
