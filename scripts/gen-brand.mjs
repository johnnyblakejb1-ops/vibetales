// ============================================================
// Regenerate every VibeTales brand image from the ORIGINAL
// flame-tile mark (run once after logo changes):
//   node scripts/gen-brand.mjs
// Outputs into public/: logo.svg, icons/icon-192.png,
// icon-512.png, icon-maskable-512.png, apple-touch-icon.png,
// og-image.png.
// ============================================================
import sharp from "sharp";
import { mkdirSync, writeFileSync } from "node:fs";

const OUT = new URL("../public/", import.meta.url).pathname;

// ---------- the classic flame tile, standalone ----------
// The exact mark the site launched with: the amber→rose
// gradient rounded tile with the white flame.
function tileSVG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="512" height="512">
<defs>
  <linearGradient id="tile" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#f59e0b"/>
    <stop offset="1" stop-color="#e11d48"/>
  </linearGradient>
</defs>
<rect x="5" y="5" width="38" height="38" rx="9.5" fill="url(#tile)"/>
<g transform="translate(13.5 13.5) scale(0.875)">
  <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"
    fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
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

// maskable: the flame centered inside the safe zone, on a warm ember tile
const maskableBg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512">
  <defs>
    <radialGradient id="bg" cx="50%" cy="38%" r="75%">
      <stop offset="0%" stop-color="#3d241a"/><stop offset="100%" stop-color="#140c0a"/>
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
  <rect x="333" y="402" rx="14" width="330" height="34" fill="none" stroke="#fbbf24" stroke-opacity="0.5"/>
  <text x="351" y="425" font-family="DejaVu Sans, sans-serif" font-size="17" fill="#fbbf24" letter-spacing="3">BUILD 2050.3 - AURORA</text>
</svg>`;
const ogTile = await sharp(Buffer.from(tileSVG())).resize(190, 190).png().toBuffer();
await sharp(Buffer.from(og))
  .composite([{ input: ogTile, top: 220, left: 100 }])
  .png()
  .toFile(OUT + "og-image.png");
console.log("OK og-image.png");
console.log("done.");
