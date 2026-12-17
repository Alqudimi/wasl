import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

/**
 * توليد أيقونات PWA من ملف الشعار SVG في وقت البناء.
 * الأيقونات مولدة (غير مرفوعة للمستودع) لتبقى الأصول قابلة لإعادة الإنتاج دائمًا.
 */
const scriptDir = dirname(fileURLToPath(import.meta.url));
const publicDir = join(scriptDir, '..', 'public');
const iconsDir = join(publicDir, 'icons');
const logoPath = join(publicDir, 'logo.svg');

const BLOOD_DARK = { r: 127, g: 29, b: 29, alpha: 1 }; // blood-900
const MASKABLE_SAFE_ZONE_RATIO = 0.78;

async function renderPlainIcon(size) {
  const buffer = await sharp(logoPath).resize(size, size).png().toBuffer();
  await sharp(buffer).toFile(join(iconsDir, `icon-${size}.png`));
}

async function renderMaskableIcon(size) {
  const innerSize = Math.round(size * MASKABLE_SAFE_ZONE_RATIO);
  const inner = await sharp(logoPath).resize(innerSize, innerSize).png().toBuffer();
  const offset = Math.round((size - innerSize) / 2);
  await sharp({
    create: { width: size, height: size, channels: 4, background: BLOOD_DARK },
  })
    .composite([{ input: inner, left: offset, top: offset }])
    .png()
    .toFile(join(iconsDir, `maskable-${size}.png`));
}

await mkdir(iconsDir, { recursive: true });
await renderPlainIcon(192);
await renderPlainIcon(512);
await renderMaskableIcon(512);
console.log('تم توليد أيقونات PWA (192، 512، maskable-512).');
