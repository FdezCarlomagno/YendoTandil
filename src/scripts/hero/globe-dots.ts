import { LAND_MASK, LAND_STEP, LAND_W, LAND_H } from '../../data/land-mask';

const DEG = Math.PI / 180;

/** Puntos sobre tierra firme, repartidos parejo (menos puntos cerca de los polos). */
export function landDots(spacingDeg = 1.6): Float32Array {
  const bytes = Uint8Array.from(atob(LAND_MASK), (c) => c.charCodeAt(0));
  const isLand = (lat: number, lng: number) => {
    const r = Math.min(LAND_H - 1, Math.floor((90 - lat) / LAND_STEP));
    const c = Math.min(LAND_W - 1, Math.floor((lng + 180) / LAND_STEP));
    const i = r * LAND_W + c;
    return (bytes[i >> 3] >> (i & 7)) & 1;
  };
  const out: number[] = [];
  for (let lat = -58; lat <= 82; lat += spacingDeg) {
    const n = Math.max(1, Math.round((360 / spacingDeg) * Math.cos(lat * DEG)));
    for (let k = 0; k < n; k++) {
      const lng = -180 + (k + 0.5) * (360 / n);
      if (isLand(lat, lng)) out.push(lat, lng);
    }
  }
  return new Float32Array(out);
}

/** lat/lng → punto en la esfera unitaria (y hacia arriba, lng 0 mirando a +z). */
export function toXYZ(lat: number, lng: number, r = 1): [number, number, number] {
  const phi = lat * DEG;
  const lam = lng * DEG;
  return [r * Math.cos(phi) * Math.sin(lam), r * Math.sin(phi), r * Math.cos(phi) * Math.cos(lam)];
}

/**
 * Globo estático en Canvas 2D: placeholder instantáneo mientras carga Three.js
 * y versión definitiva en dispositivos sin WebGL, con poca memoria o con movimiento reducido.
 */
export function drawStaticGlobe(canvas: HTMLCanvasElement, dots: Float32Array, centerLat = -12, centerLng = -52) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const size = canvas.clientWidth;
  if (!size) return;
  canvas.width = canvas.height = Math.round(size * dpr);
  const ctx = canvas.getContext('2d')!;
  ctx.scale(dpr, dpr);
  const R = size / 2;
  const c0 = Math.cos(centerLat * DEG);
  const s0 = Math.sin(centerLat * DEG);
  ctx.fillStyle = '#0e1b3d';
  for (let i = 0; i < dots.length; i += 2) {
    const lat = dots[i] * DEG;
    const dl = (dots[i + 1] - centerLng) * DEG;
    const cosc = s0 * Math.sin(lat) + c0 * Math.cos(lat) * Math.cos(dl);
    if (cosc < 0) continue;
    const x = R + R * 0.9 * Math.cos(lat) * Math.sin(dl);
    const y = R - R * 0.9 * (c0 * Math.sin(lat) - s0 * Math.cos(lat) * Math.cos(dl));
    ctx.globalAlpha = 0.25 + 0.6 * cosc;
    ctx.beginPath();
    ctx.arc(x, y, 1.15 + cosc * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Tandil
  const tl = -37.32 * DEG;
  const td = (-59.13 - centerLng) * DEG;
  const tx = R + R * 0.9 * Math.cos(tl) * Math.sin(td);
  const ty = R - R * 0.9 * (c0 * Math.sin(tl) - s0 * Math.cos(tl) * Math.cos(td));
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#ff5a36';
  ctx.beginPath();
  ctx.arc(tx, ty, 5, 0, Math.PI * 2);
  ctx.fill();
}
