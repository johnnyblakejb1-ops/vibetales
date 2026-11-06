// ============================================================
// Regenerate every VibeTales brand image from the ORIGINAL
// bolt-tile mark (run once after logo changes):
//   node scripts/gen-brand.mjs
// Outputs into public/: logo.svg, icons/icon-192.png,
// icon-512.png, icon-maskable-512.png, apple-touch-icon.png,
// og-image.png.
// ============================================================
import sharp from "sharp";
import { mkdirSync, writeFileSync } from "node:fs";

const OUT = new URL("../public/", import.meta.url).pathname;

// ---------- the classic bolt tile, standalone ----------
// The exact mark the site launched with: a dark rounded tile,
// a white rim and the white Z-bolt with its breathing glow.
function tileSVG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 30" width="512" height="512">
<defs>
  <style type="text/css">
    .z-breathe { animation: breathe 2.5s ease-in-out infinite; }
    @keyframes breathe { 0%, 100% { opacity: 0.7; } 50% { opacity: 1; } }
  </style>
</defs>
<g>
  <path fill="#2D2D2D" stroke="#FFFFFF" stroke-width="0.75" stroke-miterlimit="10" d="M24.51,28.51H5.49c-2.21,0-4-1.79-4-4V5.49c0-2.21,1.79-4,4-4h19.03c2.21,0,4,1.79,4,4v19.03C28.51,26.72,26.72,28.51,24.51,28.51z"/>
  <g class="z-breathe">
    <path fill="#FFFFFF" d="M15.47,7.1l-1.3,1.85c-0.2,0.29-0.54,0.47-0.9,0.47h-7.1V7.09C6.16,7.1,15.47,7.1,15.47,7.1z"/>
    <polygon fill="#FFFFFF" points="24.3,7.1 13.14,22.91 5.7,22.91 16.86,7.1"/>
    <path fill="#FFFFFF" d="M14.53,22.91l1.31-1.86c0.2-0.29,0.54-0.47,0.9-0.47h7.09v2.33H14.53z"/>
  </g>
</g>
</svg>`;
}

async function renderIcon(px, out) {
  await sharp(Buffer.from(tileSVG()))
    .resize(px, px)
    .png()
    .toFile(out);
  console.log("OK", out);
}

mkdirSync(OUT + "icons", { recursive: true });

// logo.svg — the classic mark, restored
writeFileSync(OUT + "logo.svg", tileSVG());
console.log("OK logo.svg");

// app icons
await renderIcon(192, OUT + "icons/icon-192.png");
await renderIcon(512, OUT + "icons/icon-512.png");
await renderIcon(180, OUT + "icons/apple-touch-icon.png");

// maskable: the bolt centered inside the safe zone, on a deep-space tile
const maskableBg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512">
  <defs>
    <radialGradient id="bg" cx="50%" cy="38%" r="75%">
      <stop offset="0%" stop-color="#241a3d"/><stop offset="100%" stop-color="#0c0a14"/>
    </radialGradient>
  </defs>
  <rect width="512" height="512" fill="url(#bg)"/>
</svg>`;
const tileMid = await sharp(Buffer.from(tileSVG())).resize(300, 300).png().toBuffer();
await sharp(Buffer.from(maskableBg))
  .composite([{ input: tileMid, top: 106, left: 106 }])
  .png()
  .toFile(OUT + "icons/icon-maskable-512.png");
console.log("OK icon-maskable-512.png");

// og-image — 1200x630 aurora broadcast card with the classic mark
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <radialGradient id="a" cx="18%" cy="12%" r="65%">
      <stop offset="0%" stop-color="#3b2465"/><stop offset="100%" stop-color="#0c0a14" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="b" cx="88%" cy="90%" r="60%">
      <stop offset="0%" stop-color="#0e3a46"/><stop offset="100%" stop-color="#0c0a14" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#a78bfa"/><stop offset="50%" stop-color="#e879f9"/><stop offset="100%" stop-color="#67e8f9"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="#0c0a14"/>
  <rect width="1200" height="630" fill="url(#a)"/>
  <rect width="1200" height="630" fill="url(#b)"/>
  <g opacity="0.14" stroke="#ffffff" stroke-width="1">
    ${Array.from({ length: 13 }, (_, i) => `<line x1="${i * 100}" y1="0" x2="${i * 100}" y2="630"/>`).join("")}
    ${Array.from({ length: 7 }, (_, i) => `<line x1="0" y1="${i * 100}" x2="1200" y2="${i * 100}"/>`).join("")}
  </g>
  <text x="330" y="300" font-family="DejaVu Sans, sans-serif" font-weight="bold" font-size="92" fill="#ffffff" letter-spacing="4">VIBETALES</text>
  <text x="333" y="352" font-family="DejaVu Sans, sans-serif" font-size="30" fill="#8a94a8">Stories you can't stop reading</text>
  <rect x="333" y="402" rx="14" width="330" height="34" fill="none" stroke="#67e8f9" stroke-opacity="0.5"/>
  <text x="351" y="425" font-family="DejaVu Sans, sans-serif" font-size="17" fill="#67e8f9" letter-spacing="3">BUILD 2050.2 - AURORA</text>
</svg>`;
const ogTile = await sharp(Buffer.from(tileSVG())).resize(190, 190).png().toBuffer();
await sharp(Buffer.from(og))
  .composite([{ input: ogTile, top: 220, left: 100 }])
  .png()
  .toFile(OUT + "og-image.png");
console.log("OK og-image.png");
console.log("done.");
