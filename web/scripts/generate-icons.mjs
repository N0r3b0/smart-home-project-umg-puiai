// Generates PWA icons from a master image into public/icons/.
// Run: node scripts/generate-icons.mjs [masterPath]
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const outDir = resolve(root, 'public/icons');

// Slate-900 (#0f172a) background to match the app theme.
const bg = { r: 15, g: 23, b: 42, alpha: 1 };

const master = process.argv[2] ?? resolve(__dirname, 'jonkler-master.png');

/** Fit the whole mascot onto a square canvas (no cropping). */
function squareContain(size) {
  return sharp(master)
    .resize(size, size, { fit: 'contain', background: bg })
    .flatten({ background: bg })
    .png();
}

/** Maskable variant: mascot kept inside the ~80% safe zone. */
async function maskable(size) {
  const innerSize = Math.round(size * 0.8);
  const inner = await sharp(master)
    .resize(innerSize, innerSize, { fit: 'contain', background: bg })
    .png()
    .toBuffer();
  return sharp({
    create: { width: size, height: size, channels: 4, background: bg },
  })
    .composite([{ input: inner, gravity: 'center' }])
    .png();
}

async function main() {
  await mkdir(outDir, { recursive: true });

  await squareContain(192).toFile(resolve(outDir, 'pwa-192x192.png'));
  await squareContain(512).toFile(resolve(outDir, 'pwa-512x512.png'));
  await squareContain(180).toFile(resolve(outDir, 'apple-touch-icon.png'));
  await squareContain(32).toFile(resolve(outDir, 'favicon-32x32.png'));
  await (await maskable(512)).toFile(resolve(outDir, 'maskable-512x512.png'));

  console.log('Icons written to', outDir);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
