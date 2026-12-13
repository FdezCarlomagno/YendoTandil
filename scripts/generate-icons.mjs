// Genera favicons, íconos PWA y la imagen Open Graph a partir de assets-src/.
// Uso: node scripts/generate-icons.mjs  (volver a correrlo cuando llegue el logo oficial)
import sharp from 'sharp';
import { readFile, writeFile, copyFile } from 'node:fs/promises';

const mark = await readFile('assets-src/mark.svg');
const png = (size, pad = 0) =>
  sharp(mark, { density: 512 })
    .resize(size - pad * 2, size - pad * 2)
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: '#0E1B3D' })
    .png({ compressionLevel: 9 });

await copyFile('assets-src/mark.svg', 'public/favicon.svg');
await png(180, 14).toFile('public/apple-touch-icon.png');
await png(192).toFile('public/icon-192.png');
await png(512).toFile('public/icon-512.png');
await png(512, 64).toFile('public/icon-maskable-512.png');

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

const og = await readFile('assets-src/og.svg');
await sharp(og, { density: 144 }).resize(1200, 630).jpeg({ quality: 86, mozjpeg: true }).toFile('public/og.jpg');
console.log('Íconos y OG generados en public/');
