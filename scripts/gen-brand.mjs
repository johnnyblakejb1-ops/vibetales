// ============================================================
// Regenerate every VibeTales brand image from the VibeMark 3.0
// flame (run once after logo changes): node scripts/gen-brand.mjs
// Outputs into public/: logo.svg, icons/icon-192.png,
// icon-512.png, icon-maskable-512.png, apple-touch-icon.png,
// og-image.png.
// ============================================================
import sharp from "sharp";
import { mkdirSync, writeFileSync } from "node:fs";

const OUT = new URL("../public/", import.meta.url).pathname;

// ---------- the 2050 flame, standalone ----------
function flameSVG({ withRing = true } = {}) {
  const ring = withRing
    ? `<g>
         <path d="M24 3.2 42 13.6v20.8L24 44.8 6 34.4V13.6Z" fill="none" stroke="url(#ring)" stroke-width="1.3" stroke-dasharray="42 152" stroke-linecap="round" opacity="0.95"/>
         <path d="M24 3.2 42 13.6v20.8L24 44.8 6 34.4V13.6Z" fill="none" stroke="url(#ring)" stroke-width="0.9" stroke-dasharray="14 180" stroke-linecap="round" opacity="0.7" transform="rotate(150 24 24)"/>
         <circle cx="24" cy="3.2" r="1.3" fill="#67e8f9" opacity="0.9"/>
       </g>`
    : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="512" height="512">
  <defs>
    <linearGradient id="skin" x1="14%" y1="8%" x2="86%" y2="96%">
      <stop offset="0%" stop-color="#a78bfa"/><stop offset="42%" stop-color="#e879f9"/>
      <stop offset="74%" stop-color="#d946ef"/><stop offset="100%" stop-color="#7c3aed"/>
    </linearGradient>
    <linearGradient id="core" x1="30%" y1="20%" x2="70%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/><stop offset="40%" stop-color="#e0faff"/><stop offset="100%" stop-color="#22d3ee"/>
    </linearGradient>
    <linearGradient id="ring" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#67e8f9" stop-opacity="0.95"/><stop offset="50%" stop-color="#e879f9" stop-opacity="0.6"/>
      <stop offset="100%" stop-color="#8b5cf6" stop-opacity="0.95"/>
    </linearGradient>
    <linearGradient id="sheen" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.85"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
  </defs>
  ${ring}
  <path d="M24 6.6c-1 4.9-6.5 8-7.8 13.4a10.4 10.4 0 1 0 15.8 0C30.7 16.4 28.2 14 26.7 11c-.7 2.3-1.7 3.7-3 4.5 1-3.5.6-6.4-.7-8.9Z" fill="url(#skin)"/>
  <path d="M24.1 17.6c-.5 2.7-3.5 4.5-4.2 7.4a5.8 5.8 0 1 0 8.9 0c-.7-2.1-2-3.3-2.9-5-.4 1.3-1 2.1-1.9 2.6.5-2 .4-3.6.1-5Z" fill="url(#core)"/>
  <path d="M19.6 13.2c-1.7 2.3-3.1 4.4-3.4 6.8a.55.55 0 0 0 1 .4c1.6-2.2 3-4.5 3.4-6.6a.6.6 0 0 0-1-.6Z" fill="url(#sheen)" opacity="0.7"/>
</svg>`;
}

async function renderIcon(px, out) {
  await sharp(Buffer.from(flameSVG({ withRing: px >= 512 })))
    .resize(px, px)
    .png()
    .toFile(out);
  console.log("✓", out);
}

mkdirSync(OUT + "icons", { recursive: true });

// logo.svg — the ringed mark
writeFileSync(OUT + "logo.svg", flameSVG({ withRing: true }));
console.log("✓ logo.svg");

// app icons
await renderIcon(192, OUT + "icons/icon-192.png");
await renderIcon(512, OUT + "icons/icon-512.png");
await renderIcon(180, OUT + "icons/apple-touch-icon.png");

// maskable: flame centered inside the safe zone, on a deep-space tile
const maskableBg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512">
  <defs>
    <radialGradient id="bg" cx="50%" cy="38%" r="75%">
      <stop offset="0%" stop-color="#241a3d"/><stop offset="100%" stop-color="#0c0a14"/>
    </radialGradient>
  </defs>
  <rect width="512" height="512" fill="url(#bg)"/>
</svg>`;
const flameMid = await sharp(Buffer.from(flameSVG({ withRing: true }))).resize(340, 340).png().toBuffer();
await sharp(Buffer.from(maskableBg))
  .composite([{ input: flameMid, top: 86, left: 86 }])
  .png()
  .toFile(OUT + "icons/icon-maskable-512.png");
console.log("✓ icon-maskable-512.png");

// og-image — 1200x630 broadcast card with the mark
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <radialGradient id="a" cx="18%" cy="12%" r="65%">
      <stop offset="0%" stop-color="#3b2465"/><stop offset="100%" stop-color="#0c0a14" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="b" cx="88%" cy="90%" r="60%">
      <stop offset="0%" stop-color="#0e3a46"/><stop offset="100%" stop-color="#0c0a14" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#0c0a14"/>
  <rect width="1200" height="630" fill="url(#a)"/>
  <rect width="1200" height="630" fill="url(#b)"/>
  <g opacity="0.14" stroke="#ffffff" stroke-width="1">
    ${Array.from({ length: 13 }, (_, i) => `<line x1="${i * 100}" y1="0" x2="${i * 100}" y2="630"/>`).join("")}
    ${Array.from({ length: 7 }, (_, i) => `<line x1="0" y1="${i * 100}" x2="1200" y2="${i * 100}"/>`).join("")}
  </g>
</svg>`;
const ogFlame = await sharp(Buffer.from(flameSVG({ withRing: true }))).resize(230, 230).png().toBuffer();
await sharp(Buffer.from(og))
  .composite([{ input: ogFlame, top: 200, left: 485 }])
  .png()
  .toFile(OUT + "og-image.png");
console.log("✓ og-image.png");
console.log("done.");
