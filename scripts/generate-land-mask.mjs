// Genera una máscara de tierra/mar (1.5° por celda) para el globo de puntos.
// Fuente: Natural Earth 1:110m (dominio público) vía world-atlas. Uso: node scripts/generate-land-mask.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { feature } from 'topojson-client';

const STEP = 1.5;
const W = 360 / STEP;
const H = 180 / STEP;
const topo = JSON.parse(await readFile('node_modules/world-atlas/land-110m.json', 'utf8'));
const land = feature(topo, topo.objects.land);
const polys = land.features.flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates));

const inRing = (x, y, ring) => {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
const isLand = (lng, lat) => polys.some((p) => inRing(lng, lat, p[0]) && !p.slice(1).some((h) => inRing(lng, lat, h)));

const bytes = new Uint8Array(Math.ceil((W * H) / 8));
let count = 0;
for (let r = 0; r < H; r++) {
  const lat = 90 - (r + 0.5) * STEP;
  for (let c = 0; c < W; c++) {
    const lng = -180 + (c + 0.5) * STEP;
    if (isLand(lng, lat)) {
      const i = r * W + c;
      bytes[i >> 3] |= 1 << (i & 7);
      count++;
    }
  }
}
const b64 = Buffer.from(bytes).toString('base64');
await writeFile(
  'src/data/land-mask.ts',
  `// Generado por scripts/generate-land-mask.mjs — Natural Earth 1:110m (dominio público).\n` +
    `export const LAND_STEP = ${STEP};\nexport const LAND_W = ${W};\nexport const LAND_H = ${H};\n` +
    `export const LAND_MASK = '${b64}';\n`,
);
console.log(`celdas de tierra: ${count} / ${W * H}, ${b64.length} bytes base64`);
