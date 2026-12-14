/**
 * Tilt 3D del boarding pass del hero: se inclina hacia el mouse y un brillo sigue al puntero.
 * Solo con mouse (pointer: fine) y sin movimiento reducido. Se activa después de la entrada del hero
 * para no pelearse con esa animación.
 */
import { gsap, reducedMotion } from '../motion';

const MAX = 9; // grados de inclinación máxima

export function initTicketTilt() {
  if (reducedMotion || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const area = document.querySelector<HTMLElement>('[data-variant="route"]');
  const ticket = area?.querySelector<HTMLElement>('[data-ticket]');
  const glare = ticket?.querySelector<HTMLElement>('[data-ticket-glare]');
  const stamp = area?.querySelector<HTMLElement>('[data-hero-stamp]');
  if (!area || !ticket || !glare) return;

  gsap.set(ticket, { transformPerspective: 900, transformOrigin: '50% 50%' });
  const rx = gsap.quickTo(ticket, 'rotationX', { duration: 0.6, ease: 'power3.out' });
  const ry = gsap.quickTo(ticket, 'rotationY', { duration: 0.6, ease: 'power3.out' });
  const sx = stamp ? gsap.quickTo(stamp, 'x', { duration: 0.8, ease: 'power3.out' }) : null;
  const sy = stamp ? gsap.quickTo(stamp, 'y', { duration: 0.8, ease: 'power3.out' }) : null;

  area.addEventListener('pointerenter', () => gsap.to(glare, { opacity: 1, duration: 0.4 }));
  area.addEventListener('pointermove', (e) => {
    const r = ticket.getBoundingClientRect();
    // -1..1 desde el centro del ticket
    const nx = gsap.utils.clamp(-1, 1, ((e.clientX - r.left) / r.width) * 2 - 1);
    const ny = gsap.utils.clamp(-1, 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    ry(nx * MAX);
    rx(-ny * MAX);
    // El sello "flota" por encima: se corre un poco más, como si estuviera más cerca
    sx?.(nx * 10);
    sy?.(ny * 10);
    glare.style.setProperty('--gx', `${((nx + 1) / 2) * 100}%`);
    glare.style.setProperty('--gy', `${((ny + 1) / 2) * 100}%`);
  });
  area.addEventListener('pointerleave', () => {
    rx(0);
    ry(0);
    sx?.(0);
    sy?.(0);
    gsap.to(glare, { opacity: 0, duration: 0.5 });
  });
}
