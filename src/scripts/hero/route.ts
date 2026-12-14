/**
 * Variante A del hero: una ruta dibujada que sale de Tandil y recorre toda la página.
 * Un avioncito la sigue con el scroll y estampa el sello de cada destino al pasar.
 *
 * Rendimiento: el camino se muestrea una sola vez (al cargar o al cambiar el tamaño);
 * en cada frame solo se mueve el avión con transform y se actualiza un stroke-dashoffset.
 */
import { gsap, ScrollTrigger, reducedMotion } from '../motion';
import { STOPS } from '../../data/stops';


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
  const planeLayer = document.querySelector<HTMLElement>('[data-route-plane-layer]');
  if (planeLayer) planeLayer.hidden = false;

  const svg = layer.querySelector<SVGSVGElement>('svg')!;
  const base = svg.querySelector<SVGPathElement>('[data-route-base]')!;
  const trail = svg.querySelector<SVGPathElement>('[data-route-trail]')!;
  const plane = document.querySelector<HTMLElement>('[data-route-plane]')!;
  const stampsRoot = layer.querySelector<HTMLElement>('[data-route-stamps]')!;

  let samples: Sample[] = [];
  let total = 0;
  let stopLens: { id: string; len: number; el: HTMLElement; shown: boolean }[] = [];
  const shownIds = new Set<string>();
  let current = 0;
  let mainDocTop = 0;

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
    // Zigzag de vuelo real: cruza la página de un lado al otro en cada sección, por detrás
    // del contenido. Los giros caen en el espacio libre de arriba de cada sección.
    const margin = Math.max(0, (W - 82 * 16) / 2);
    const probe = main!.querySelector<HTMLElement>('.container-y');
    const gutter = (probe && parseFloat(getComputedStyle(probe).paddingLeft)) || (mobile ? 18 : 48);
    const inner = W - margin * 2 - gutter * 2;
    const edgeL = margin + gutter + inner * (mobile ? 0.04 : 0.06);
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
      const side = i % 2 === 0 ? edgeL : edgeR;
      points.push({ x: side, y: docTop(section) + parseFloat(cs.paddingTop) * 0.5 });
      stopPoints.push({ idx: points.length - 1, section });
    });
    const last = points[points.length - 1];
    const lastSection = rest[rest.length - 1];
    const endY = lastSection ? docTop(lastSection) + lastSection.offsetHeight - 40 : H - 40;
    points.push({ x: last.x === edgeL ? edgeR : edgeL, y: Math.min(H - 40, Math.max(last.y + 200, endY)) });

    // Curvas en S entre puntos: la y siempre crece, así la búsqueda por altura es directa.
    // Se muestrean analíticamente (sin getPointAtLength, que es caro en caminos largos).
    let d = `M${points[0].x},${points[0].y}`;
    samples = [{ len: 0, x: points[0].x, y: points[0].y, a: 90 }];
    let acc = 0;
    for (let i = 1; i < points.length; i++) {
      const p0 = points[i - 1];
      const p1 = points[i];
      const dy = p1.y - p0.y;
      const c1 = { x: p0.x, y: p0.y + dy * 0.55 };
      const c2 = { x: p1.x, y: p1.y - dy * 0.55 };
      d += ` C${c1.x},${c1.y} ${c2.x},${c2.y} ${p1.x},${p1.y}`;
      const steps = Math.max(8, Math.ceil((Math.abs(dy) + Math.abs(p1.x - p0.x)) / 24));
      let px = p0.x;
      let py = p0.y;
      for (let k = 1; k <= steps; k++) {
        const t = k / steps;
        const u = 1 - t;
        const x = u * u * u * p0.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * p1.x;
        const y = u * u * u * p0.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * p1.y;
        acc += Math.hypot(x - px, y - py);
        samples.push({ len: acc, x, y, a: (Math.atan2(y - py, x - px) * 180) / Math.PI });
        px = x;
        py = y;
      }
    }
    total = acc;
    base.setAttribute('d', d);
    trail.setAttribute('d', d);
    // pathLength hace que el trazo use nuestra medida, así coincide con el avión.
    trail.setAttribute('pathLength', String(total));
    trail.style.strokeDasharray = `${total}`;
    mainDocTop = mainTop;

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
      el.style.setProperty('--chars', String(Math.max(...(stop?.city ?? '').split(' ').map((w) => w.length))));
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
    let lo = 0;
    let hi = samples.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (samples[mid].len < len) lo = mid;
      else hi = mid;
    }
    const a = samples[lo];
    const b = samples[hi];
    const t = (len - a.len) / (b.len - a.len || 1);
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, a: b.a };
  }

  let lastDash = -1;
  function update(force = false) {
    if (!samples.length) return;
    const targetY = window.scrollY - mainDocTop + window.innerHeight * 0.58;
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

  // Reconstruir solo si cambia el tamaño real de la página (el primer aviso del observer se ignora).
  let t: number | undefined;
  let lastW = main.clientWidth;
  let lastH = main.scrollHeight;
  const ro = new ResizeObserver(() => {
    const w = main.clientWidth;
    const h = main.scrollHeight;
    if (Math.abs(w - lastW) < 2 && Math.abs(h - lastH) < 24) return;
    lastW = w;
    lastH = h;
    clearTimeout(t);
    t = window.setTimeout(() => {
      build();
      ScrollTrigger.refresh();
    }, 200);
  });
  ro.observe(main);
}
