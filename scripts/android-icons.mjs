// Genera los iconos y la pantalla de arranque de Android a partir de public/favicon.svg.
// Uso: npm run icons:android  (los PNG resultantes se versionan en android/).
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const SRC = 'public/favicon.svg';
const BG = '#fff6e0';
const RES = 'android/app/src/main/res';
const DENSITIES = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };

/** El T-Rex de `size` px centrado en un lienzo de `canvas` px (fondo transparente o de color). */
async function centered(canvas, size, background) {
  const icon = await sharp(SRC, { density: 300 }).resize(size, size).png().toBuffer();
  const off = Math.round((canvas - size) / 2);
  return sharp({
    create: {
      width: canvas,
      height: canvas,
      channels: 4,
      background: background ?? { r: 0, g: 0, b: 0, alpha: 0 },
    },
  }).composite([{ input: icon, left: off, top: off }]);
}

function circleMask(size) {
  return Buffer.from(
    `<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}"/></svg>`,
  );
}

for (const [d, k] of Object.entries(DENSITIES)) {
  const dir = join(RES, `mipmap-${d}`);
  // Icono clásico (Android < 8): 48 dp.
  const legacy = Math.round(48 * k);
  await (await centered(legacy, Math.round(legacy * 0.8), BG)).png().toFile(join(dir, 'ic_launcher.png'));
  const round = await (await centered(legacy, Math.round(legacy * 0.72), BG)).png().toBuffer();
  await sharp(round)
    .composite([{ input: circleMask(legacy), blend: 'dest-in' }])
    .png()
    .toFile(join(dir, 'ic_launcher_round.png'));
  // Icono adaptativo (Android 8+): capa de 108 dp con el dibujo dentro de la zona segura (~66 dp).
  const fg = Math.round(108 * k);
  await (await centered(fg, Math.round(fg * 0.58))).png().toFile(join(dir, 'ic_launcher_foreground.png'));
}

// Pantallas de arranque: mismas dimensiones que las generadas por Capacitor.
for (const dir of readdirSync(RES).filter((n) => n.startsWith('drawable'))) {
  const file = join(RES, dir, 'splash.png');
  let meta;
  try {
    meta = await sharp(file).metadata();
  } catch {
    continue;
  }
  const { width, height } = meta;
  const size = Math.round(Math.min(width, height) * 0.4);
  const icon = await sharp(SRC, { density: 300 }).resize(size, size).png().toBuffer();
  const out = await sharp({ create: { width, height, channels: 3, background: BG } })
    .composite([{ input: icon, gravity: 'center' }])
    .png()
    .toBuffer();
  await sharp(out).toFile(file);
}

console.log('Iconos y pantallas de arranque de Android generados.');
