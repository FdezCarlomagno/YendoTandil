/**
 * Variante B del hero: globo de puntos que gira hacia el destino de cada sección.
 * Arranca grande en el hero y, al bajar, se acomoda como mini-mapa abajo a la derecha.
 *
 * - Siempre se pinta primero un globo estático en Canvas 2D (instantáneo, sin Three.js).
 * - Three.js se carga diferido solo si el dispositivo lo banca (WebGL, memoria, CPU, sin ahorro de datos
 *   ni movimiento reducido). Si no, queda el globo 2D y se redibuja al cambiar de parada.
 */
import { gsap, reducedMotion } from '../motion';
import { track } from '../analytics';
import { STOPS } from '../../data/stops';
import { landDots, drawStaticGlobe } from './globe-dots';

function capable() {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (reducedMotion) return false;
  if (nav.connection?.saveData) return false;
  if (nav.deviceMemory && nav.deviceMemory < 4) return false;
  if (nav.hardwareConcurrency && nav.hardwareConcurrency < 4) return false;
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export function initGlobe() {
  const slot = document.querySelector<HTMLElement>('[data-globe-slot]');
  const stage = document.querySelector<HTMLElement>('[data-globe-stage]');
  if (!slot || !stage) return;
  const canvas = stage.querySelector<HTMLCanvasElement>('[data-globe-canvas]')!;
  const label = stage.querySelector<HTMLElement>('[data-globe-label]')!;
  const city = stage.querySelector<HTMLElement>('[data-globe-city]')!;
  const hero = document.getElementById('inicio')!;
  stage.hidden = false;

  const dots = landDots();
  let api: ReturnType<typeof import('./globe-webgl').createGlobe> | null = null;
  let current = 'inicio';
  let size = 0;
  let geom = { L: 0, T: 0, dockX: 0, dockY: 0, dockScale: 0.3, from: 0, span: 1 };

  const setX = gsap.quickSetter(stage, 'x', 'px');
  const setY = gsap.quickSetter(stage, 'y', 'px');
  const setSX = gsap.quickSetter(stage, 'scaleX');
  const setSY = gsap.quickSetter(stage, 'scaleY');
  const setScale = (v: number) => (setSX(v), setSY(v));

  function layout() {
    const r = slot!.getBoundingClientRect();
    size = Math.round(r.width);
    stage!.style.width = stage!.style.height = `${size}px`;
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const mobile = vw < 768;
    const dockSize = mobile ? 92 : 148;
    const gutter = mobile ? 14 : 28;
    geom = {
      L: r.left,
      T: r.top + window.scrollY,
      dockScale: dockSize / size,
      dockX: vw - gutter - dockSize,
      dockY: vh - dockSize - (mobile ? 64 : 76) - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--banner-offset')) || 0),
      // Desktop: el globo está al lado del título y se acomoda durante los primeros 3/4 del hero.
      // Mobile: está debajo del texto, así que primero se deja ver entero y recién empieza a achicarse
      // cuando el scroll ya tapó el 40% de arriba del globo.
      from: mobile ? r.top + window.scrollY + size * 0.4 : 0,
      span: mobile ? vh * 0.5 : hero.offsetHeight * 0.75,
    };
  }

  let dockedP = -1;
  function position() {
    const p = gsap.utils.clamp(0, 1, (window.scrollY - geom.from) / geom.span);
    const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    const ax = geom.L;
    const ay = geom.T - window.scrollY;
    setX(ax + (geom.dockX - ax) * e);
    setY(ay + (geom.dockY - ay) * e);
    setScale(1 + (geom.dockScale - 1) * e);
    const docked = p > 0.97 ? 1 : 0;
    if (docked !== dockedP) {
      dockedP = docked;
      gsap.to(label, { opacity: docked, y: docked ? 0 : -6, scale: 1 / geom.dockScale, duration: 0.35 });
      api?.setSpin(!docked);
    }
  }

  // 1) Globo estático inmediato
  layout();
  drawStaticGlobe(canvas, dots);
  position();
  gsap.from(stage, { opacity: 0, duration: 0.8, delay: 0.2 });

  window.addEventListener('scroll', position, { passive: true });
  let rt: number | undefined;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = window.setTimeout(() => {
      layout();
      if (api) api.setSize(size);
      else drawStaticGlobe(canvas, dots, ...staticCenter(current));
      position();
    }, 150);
  });

  function staticCenter(id: string): [number, number] {
    const s = STOPS.find((x) => x.id === id);
    return s && id !== 'inicio' ? [Math.max(-35, Math.min(45, s.lat)), s.lng] : [-12, -52];
  }

  window.addEventListener('yendo:stop', (e) => {
    const id = (e as CustomEvent<string>).detail;
    if (id === current) return;
    current = id;
    const s = STOPS.find((x) => x.id === id);
    if (!s) return;
    city.textContent = s.city;
    if (api) {
      api.lookAt(s.lat, s.lng);
      api.showStop(s.code);
    } else {
      drawStaticGlobe(canvas, dots, ...staticCenter(id));
    }
  });

  /** Girar el globo arrastrando. Con touch solo en horizontal (touch-action: pan-y), así se sigue
   *  pudiendo scrollear la página en vertical por encima del globo. */
  function enableDrag(el: HTMLCanvasElement) {
    el.classList.add('is-draggable');
    let last: { x: number; y: number } | null = null;
    let moved = false;
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || !api) return;
      last = { x: e.clientX, y: e.clientY };
      moved = false;
      el.setPointerCapture(e.pointerId);
      el.classList.add('is-dragging');
      api.grab();
    });
    el.addEventListener('pointermove', (e) => {
      if (!last || !api) return;
      // Radianes por píxel según el tamaño en pantalla (el globo acoplado es más chico)
      const k = Math.PI / el.getBoundingClientRect().width;
      api.dragBy((e.clientX - last.x) * k, e.pointerType === 'touch' ? 0 : (e.clientY - last.y) * k);
      last = { x: e.clientX, y: e.clientY };
      moved = true;
    });
    const end = () => {
      if (!last || !api) return;
      last = null;
      el.classList.remove('is-dragging');
      api.release();
      if (moved) track('globe_dragged', { stop: current });
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  }

  // 2) Three.js diferido, solo si el dispositivo lo banca
  if (!capable()) return;
  const load = () =>
    import('./globe-webgl').then(({ createGlobe }) => {
      // El contexto 2D ya tomó el canvas: se reemplaza por uno nuevo para WebGL.
      const fresh = canvas.cloneNode() as HTMLCanvasElement;
      canvas.replaceWith(fresh);
      api = createGlobe(fresh, dots);
      api.setSize(size);
      enableDrag(fresh);
      api.setSpin(dockedP !== 1);
      const s = STOPS.find((x) => x.id === current);
      if (s && current !== 'inicio') {
        api.lookAt(s.lat, s.lng, 0.01);
        api.showStop(s.code);
      }
    });
  // Se sube a 3D con la primera interacción (o a los 6 s): el globo 2D ya está a la vista,
  // así la carga de Three.js no compite con el arranque de la página.
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    ['pointerdown', 'scroll', 'keydown', 'touchstart'].forEach((ev) => window.removeEventListener(ev, start));
    if ('requestIdleCallback' in window) (window as any).requestIdleCallback(load, { timeout: 1500 });
    else setTimeout(load, 200);
  };
  ['pointerdown', 'scroll', 'keydown', 'touchstart'].forEach((ev) => window.addEventListener(ev, start, { passive: true, once: true }));
  setTimeout(start, 6000);
}
