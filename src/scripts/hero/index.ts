/**
 * Arranque del hero: lee la variante asignada en <html data-hero> (ver Base.astro)
 * y carga solo el código de esa variante.
 */
import { gsap, ScrollTrigger, reducedMotion, settle } from '../motion';
import type { HeroVariant } from '../../config/experiments';

export const heroVariant = (document.documentElement.dataset.hero as HeroVariant) || 'route';
(window as any).__heroVariant = heroVariant;

// Entrada del hero. El estado inicial lo pinta el CSS desde el primer frame (global.css):
// acá solo se anima hacia el final, así el contenido nunca aparece y "salta" antes de animarse.
// El h1 nunca arranca invisible (es el LCP): solo se desplaza.
if (!reducedMotion) {
  const tl = gsap.timeline({ defaults: { ease: 'expo.out', duration: 1.1 } });
  const done = (sel: string) => () => settle(document.querySelectorAll(sel));
  tl.to('[data-hero-title]', { y: 0, onComplete: done('[data-hero-title]') }, 0)
    .to('[data-hero-in]', { opacity: 1, y: 0, stagger: 0.08, onComplete: done('[data-hero-in]') }, 0.1)
    .to('[data-ticket]', { opacity: 1, y: 0, rotation: 0, duration: 1.3, onComplete: done('[data-ticket]') }, 0.15)
    .to(
      '[data-hero-stamp]',
      { opacity: 1, scale: 1, rotation: 0, duration: 0.6, ease: 'back.out(2)', onComplete: done('[data-hero-stamp]') },
      0.75,
    );
  // El tilt 3D del ticket arranca cuando terminó la entrada (si no, las dos animaciones se pisan).
  if (heroVariant === 'route') tl.eventCallback('onComplete', () => import('./tilt').then((m) => m.initTicketTilt()));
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
