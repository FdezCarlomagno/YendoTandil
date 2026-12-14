/**
 * Motor de scroll y animaciones de entrada.
 * - Lenis para scroll suave (solo si no se pidió reducir movimiento).
 * - GSAP ScrollTrigger sincronizado con Lenis.
 * - [data-reveal] aparece al entrar en pantalla (en lotes, sin layout thrashing).
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

/** Fin de una entrada: el CSS deja de aplicar el estado inicial y se borran los estilos inline de GSAP. */
export function settle(targets: Element | Element[] | NodeListOf<Element>) {
  const els = targets instanceof Element ? [targets] : [...targets];
  els.forEach((el) => el.classList.add('is-in'));
  gsap.set(els, { clearProps: 'opacity,transform' });
}

let lenis: Lenis | null = null;

if (!reducedMotion) {
  lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 4), anchors: false });
  (window as any).__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis!.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

/** Desplazamiento a anclas internas respetando la altura del navbar. */
function navOffset() {
  return -(parseFloat(getComputedStyle(root).getPropertyValue('--nav-h')) * 16 || 68) - 8;
}
document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
  if (!a || a.getAttribute('href') === '#') return;
  const target = document.querySelector<HTMLElement>(a.getAttribute('href')!);
  if (!target) return;
  e.preventDefault();
  if (lenis) lenis.scrollTo(target, { offset: navOffset(), duration: 1.3 });
  else target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  history.replaceState(null, '', a.getAttribute('href'));
  target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
});

/** Reveals */
if (!reducedMotion) {
  // El estado inicial (opacity 0, y 28) lo pone el CSS; GSAP lo lee y anima hasta el final.
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%',
    once: true,
    onEnter: (els) =>
      gsap.to(els, {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: 'expo.out',
        stagger: 0.08,
        overwrite: true,
        onComplete: () => settle(els),
      }),
  });
}

root.classList.add('motion-ready');

// Recalcular cuando cargan fuentes e imágenes (cambian alturas).
window.addEventListener('load', () => ScrollTrigger.refresh());

export { gsap, ScrollTrigger, lenis };
