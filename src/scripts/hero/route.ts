/**
 * Variante A del hero: una ruta dibujada que sale de Tandil y recorre toda la página.
 * Un avioncito la sigue con el scroll y estampa el sello de cada destino al pasar.
 *
 * Rendimiento: el camino se muestrea una sola vez (al cargar o al cambiar el tamaño);
 * en cada frame solo se mueve el avión con transform y se actualiza un stroke-dashoffset.
 */
import { gsap, ScrollTrigger, reducedMotion } from '../motion';
import { STOPS } from '../../data/stops';

const SAMPLES = 1400;

interface Sample {
  len: number;
  x: number;
  y: number;
  a: number;
}

export function initRoute() {
  const main = document.querySelector<HTMLElement>('main');
  const layer = document.querySelector<HTMLElement>('[data-route-layer]');
  if (!main || !layer) return;
  layer.hidden = false;

  const svg = layer.querySelector<SVGSVGElement>('svg')!;
  const base = svg.querySelector<SVGPathElement>('[data-route-base]')!;
  const trail = svg.querySelector<SVGPathElement>('[data-route-trail]')!;
  const plane = layer.querySelector<HTMLElement>('[data-route-plane]')!;
  const stampsRoot = layer.querySelector<HTMLElement>('[data-route-stamps]')!;

  let samples: Sample[] = [];
  let total = 0;
  let stopLens: { id: string; len: number; el: HTMLElement; shown: boolean }[] = [];
  const shownIds = new Set<string>();
  let current = 0;

  const setPlaneX = gsap.quickSetter(plane, 'x', 'px');
  const setPlaneY = gsap.quickSetter(plane, 'y', 'px');
  const setPlaneR = gsap.quickSetter(plane, 'rotation', 'deg');

  function build() {
    const W = main!.clientWidth;
    const H = main!.scrollHeight;
    const mobile = W < 768;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('width', String(W));
    svg.setAttribute('height', String(H));

    const mainTop = main!.getBoundingClientRect().top + window.scrollY;
    const sections = [...main!.querySelectorAll<HTMLElement>('[data-stop]')];
    // La línea baja pegada al borde (en el margen, fuera del texto) y solo cruza de lado
    // en el espacio vacío entre secciones.
    const margin = Math.max(0, (W - 82 * 16) / 2);
    const probe = main!.querySelector<HTMLElement>('.container-y');
    const gutter = (probe && parseFloat(getComputedStyle(probe).paddingLeft)) || (mobile ? 18 : 48);
    const edgeL = margin + Math.max(8, gutter * 0.42);
    const edgeR = W - edgeL;
    const docTop = (el: HTMLElement) => el.getBoundingClientRect().top + window.scrollY - mainTop;

    // Punto de partida: el ticket del hero (o el borde derecho en mobile).
    const ticket = document.querySelector<HTMLElement>('[data-ticket]');
    const points: { x: number; y: number }[] = [];
    if (ticket && ticket.offsetParent && !mobile) {
      const r = ticket.getBoundingClientRect();
      points.push({ x: r.left + r.width * 0.5, y: r.bottom + window.scrollY - mainTop - 10 });
    } else {
      const hero = sections[0];
      points.push({ x: edgeR, y: hero ? hero.offsetHeight * 0.9 : 400 });
    }

    stampsRoot.replaceChildren();
    const stopPoints: { idx: number; section: HTMLElement }[] = [];
    const rest = sections.slice(1);
    rest.forEach((section, i) => {
      const cs = getComputedStyle(section);
      const top = docTop(section);
      const bottom = top + section.offsetHeight;
      const side = i % 2 === 0 ? edgeL : edgeR;
      points.push({ x: side, y: top + parseFloat(cs.paddingTop) * 0.5 });
      stopPoints.push({ idx: points.length - 1, section });
      if (i < rest.length - 1) points.push({ x: side, y: bottom - parseFloat(cs.paddingBottom) * 0.5 });
    });
    const last = points[points.length - 1];
    points.push({ x: last.x, y: Math.min(H - 40, last.y + window.innerHeight * 0.9) });

    // Curvas en S entre puntos: la y siempre crece, así la búsqueda por altura es directa.
    let d = `M${points[0].x},${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      const p0 = points[i - 1];
      const p1 = points[i];
      const dy = p1.y - p0.y;
      d += ` C${p0.x},${p0.y + dy * 0.55} ${p1.x},${p1.y - dy * 0.55} ${p1.x},${p1.y}`;
    }
    base.setAttribute('d', d);
    trail.setAttribute('d', d);
    total = trail.getTotalLength();
    trail.style.strokeDasharray = `${total}`;

    samples = [];
    for (let i = 0; i <= SAMPLES; i++) {
      const len = (total * i) / SAMPLES;
      const p = trail.getPointAtLength(len);
      const q = trail.getPointAtLength(Math.min(total, len + 4));
      samples.push({ len, x: p.x, y: p.y, a: (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI });
    }

    // Sellos de cada parada.
    stopLens = stopPoints.map(({ idx, section }) => {
      const stop = STOPS.find((s) => s.id === section.dataset.stop);
      const p = points[idx];
      const el = document.createElement('div');
      el.className = `stamp ${mobile ? 'is-sm' : ''} route-stamp`;
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = `<span>${stop?.city ?? ''}</span><small>${stop?.code ?? ''}</small>`;
      const size = mobile ? 64 : 120;
      const left = p.x < W / 2 ? p.x + (mobile ? 6 : 18) : p.x - size - (mobile ? 6 : 18);
      el.style.cssText = `position:absolute;left:${left}px;top:${p.y - size * 0.5}px`;
      stampsRoot.appendChild(el);
      const id = `${section.dataset.stop}-${idx}`;
      const visible = reducedMotion || shownIds.has(id);
      gsap.set(el, { scale: visible ? 1 : 0, rotation: gsap.utils.random(-16, 16), opacity: visible ? 0.92 : 0 });
      return { id, len: lengthAtY(p.y), el, shown: visible };
    });

    update(true);
  }

  function lengthAtY(y: number) {
    let lo = 0;
    let hi = samples.length - 1;
    if (!samples.length) return 0;
    if (y <= samples[0].y) return 0;
    if (y >= samples[hi].y) return total;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (samples[mid].y < y) lo = mid;
      else hi = mid;
    }
    const a = samples[lo];
    const b = samples[hi];
    const t = (y - a.y) / (b.y - a.y || 1);
    return a.len + (b.len - a.len) * t;
  }

  function sampleAt(len: number) {
    const i = Math.min(SAMPLES - 1, Math.max(0, Math.floor((len / total) * SAMPLES)));
    const a = samples[i];
    const b = samples[i + 1] ?? a;
    const t = (len - a.len) / (b.len - a.len || 1);
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, a: b.a };
  }

  let lastDash = -1;
  function update(force = false) {
    if (!samples.length) return;
    const mainTop = main!.getBoundingClientRect().top;
    const targetY = -mainTop + window.innerHeight * 0.58;
    const target = reducedMotion ? total : lengthAtY(targetY);
    if (!force && target === current) return;
    current = force ? target : current + (target - current) * 0.18;
    if (Math.abs(target - current) < 0.5) current = target;

    const p = sampleAt(current);
    setPlaneX(p.x);
    setPlaneY(p.y);
    setPlaneR(p.a);

    const dash = Math.round(total - current);
    if (force || Math.abs(dash - lastDash) >= 2) {
      trail.style.strokeDashoffset = String(dash);
      lastDash = dash;
    }

    for (const s of stopLens) {
      if (!s.shown && current >= s.len - 4) {
        s.shown = true;
        shownIds.add(s.id);
        gsap.to(s.el, { scale: 1, opacity: 0.92, duration: 0.55, ease: 'back.out(2.2)' });
      }
    }
  }

  build();
  if (!reducedMotion) gsap.ticker.add(() => update());
  else plane.hidden = true;

  let t: number | undefined;
  const ro = new ResizeObserver(() => {
    clearTimeout(t);
    t = window.setTimeout(() => {
      build();
      ScrollTrigger.refresh();
    }, 180);
  });
  ro.observe(main);
}
