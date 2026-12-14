// Genera favicons, íconos PWA y la imagen Open Graph a partir de assets-src/.
// Uso: node scripts/generate-icons.mjs  (volver a correrlo cuando llegue el logo oficial)
import sharp from 'sharp';
import { readFile, writeFile, copyFile } from 'node:fs/promises';

// Fuentes: assets-src/logo.svg (logo vectorizado, texto blanco) y assets-src/mark.svg (favicon: el avión).
const LOGO_NAVY = '#001044';
const INK = '#0E1B3D';
const logoWhite = (await readFile('assets-src/logo.svg', 'utf8')).replace(/^<!--.*?-->\n/s, '');
const logoInk = logoWhite.replace('fill="#FFFFFF"', `fill="${INK}"`);
await writeFile('public/logo-white.svg', logoWhite);
await writeFile('public/logo.svg', logoInk);

const mark = await readFile('assets-src/mark.svg');
const png = (size) => sharp(mark, { density: 512 }).resize(size, size).png({ compressionLevel: 9 });
await copyFile('assets-src/mark.svg', 'public/favicon.svg');

// Íconos de app: logo completo sobre el azul del logo (como la foto de perfil de Instagram)
const appIcon = async (size, ratio) => {
  const w = Math.round(size * ratio);
  const logo = await sharp(Buffer.from(logoWhite), { density: 600 }).resize(w).png().toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: LOGO_NAVY } })
    .composite([{ input: logo, gravity: 'center' }])
    .png({ compressionLevel: 9 });
};
await (await appIcon(180, 0.82)).toFile('public/apple-touch-icon.png');
await (await appIcon(192, 0.82)).toFile('public/icon-192.png');
await (await appIcon(512, 0.82)).toFile('public/icon-512.png');
await (await appIcon(512, 0.64)).toFile('public/icon-maskable-512.png');

// favicon.ico con un PNG de 32px adentro (formato ICO con PNG embebido)
const p32 = await png(32).toBuffer();
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(1, 4);
header.writeUInt8(32, 6);
header.writeUInt8(32, 7);
header.writeUInt16LE(1, 10);
header.writeUInt16LE(32, 12);
header.writeUInt32LE(p32.length, 14);
header.writeUInt32LE(22, 18);
await writeFile('public/favicon.ico', Buffer.concat([header, p32]));

const logoInner = logoInk.replace(/<svg[^>]*>/, '').replace('</svg>', '');
const og = Buffer.from(
  (await readFile('assets-src/og.svg', 'utf8')).replace(
    '<!--LOGO-->',
    `<svg x="80" y="70" width="260" height="104" viewBox="96 240 780 312">${logoInner}</svg>`,
  ),
);
await sharp(og, { density: 144 }).resize(1200, 630).jpeg({ quality: 86, mozjpeg: true }).toFile('public/og.jpg');
console.log('Íconos y OG generados en public/');
