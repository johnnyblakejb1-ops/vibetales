// ============================================================
// /shorts/[slug]/opengraph-image — THE SHARE POSTCARD.
//
// When a VibeTales drama link lands in WhatsApp, Facebook,
// Instagram, X or Telegram, their crawler fetches THIS route and
// shows it as the link preview:
//   · the drama's own cover art as a 1200×630 postcard
//   · the VibeTales flame dead-center, with a soft glow
//   · the site link pinned in the footer bar
// Tap the card anywhere and the link opens straight on the drama.
//
// The cover is fetched from upstream server-side — the visitor and
// the social platforms only ever see the finished card.
// ============================================================
import { readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { shortsDetail } from "@/lib/shorts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const alt = "Watch this short drama free on VibeTales";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

const SITE_LINK = "vibetales-vibe-tales.vercel.app";
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

// The flame tile — inlined so the card never depends on a second fetch.
const FLAME_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="512" height="512">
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
const flameUri = `data:image/svg+xml;base64,${Buffer.from(FLAME_SVG).toString("base64")}`;

// The 2050 display voice for the title + brand, pre-instanced at weight 700
// (satori speaks TTF/OTF, not WOFF2). Falls back to the built-in Noto Sans
// when the file is missing — the card still renders, just not as bold.
function loadDisplayFont(): { name: string; data: Buffer; weight: number; style: "normal" } | null {
  try {
    const data = readFileSync(path.join(process.cwd(), "src/fonts/unbounded-700.ttf"));
    return { name: "Display", data, weight: 700, style: "normal" };
  } catch {
    return null;
  }
}

function toDataUri(bytes: ArrayBuffer): string {
  const buf = Buffer.from(bytes);
  return `data:image/jpeg;base64,${buf.toString("base64")}`;
}

// Upstream covers are WebP and satori's rasterizer can't decode WebP —
// transcode to JPEG first (sharp ships with Next). On the unlikely event
// sharp is unavailable, hand through whatever came (png/jpg still work).
async function coverToDataUri(bytes: ArrayBuffer): Promise<string | null> {
  try {
    const { default: sharp } = await import("sharp");
    const jpeg = await sharp(Buffer.from(bytes)).jpeg({ quality: 84 }).toBuffer();
    return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
  } catch {
    try {
      return toDataUri(bytes);
    } catch {
      return null;
    }
  }
}

export default async function SharePostcard({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const drama = await shortsDetail(slug).catch(() => null);

  // Pull the real upstream cover URL back out of the signed relay path and
  // fetch it server-side — crawlers never touch dramamango.
  let coverUri: string | null = null;
  if (drama?.cover?.startsWith("/api/shorts/img?u=")) {
    try {
      const u = drama.cover.split("u=")[1]!.split("&")[0]!;
      const upstream = Buffer.from(u, "base64url").toString("utf8");
      const res = await fetch(upstream, {
        headers: { "user-agent": UA, referer: "https://dramamango.com/" },
        signal: AbortSignal.timeout(9000),
        cache: "no-store",
      });
      if (res.ok) coverUri = await coverToDataUri(await res.arrayBuffer());
    } catch {
      // cover is a bonus, not a requirement — the gradient card carries it
    }
  }

  const title = drama?.title
    ? drama.title.length > 84
      ? `${drama.title.slice(0, 81).trimEnd()}…`
      : drama.title
    : null;
  const eps = drama?.total ?? 0;

  const fonts = loadDisplayFont();
  // satori takes a single family name — no CSS fallback lists
  const displayFont = fonts ? "Display" : "Noto Sans";

  // satori emits an uncompressed PNG (~1.4MB) — transcode to a lean JPEG so
  // chat crawlers (WhatsApp is picky about preview size) fetch it happily,
  // and let the CDN cache each card for a day.
  const card = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: "#0a0a18",
          overflow: "hidden",
        }}
      >
        {/* the drama's own cover fills the card */}
        {coverUri ? (
          // eslint-disable-next-line jsx-a11y/alt-text
          <img
            src={coverUri}
            width={1200}
            height={630}
            style={{ position: "absolute", inset: 0, objectFit: "cover" }}
          />
        ) : null}
        {/* cinematic scrim so the center + footer always read */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            background:
              "linear-gradient(180deg, rgba(3,1,10,0.80) 0%, rgba(3,1,10,0.22) 42%, rgba(3,1,10,0.94) 100%)",
          }}
        />

        {/* center stage — the flame, the title, the badge row */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 88,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 22,
          }}
        >
          <img
            src={flameUri}
            width={132}
            height={132}
            style={{
              borderRadius: 30,
              boxShadow: "0 0 72px rgba(244,63,94,0.60), 0 0 22px rgba(245,158,11,0.35)",
            }}
          />
          {title ? (
            <div
              style={{
                fontSize: 46,
                fontWeight: 700,
                lineHeight: 1.2,
                color: "#ffffff",
                textAlign: "center",
                maxWidth: 950,
                fontFamily: displayFont,
              }}
            >
              {title}
            </div>
          ) : null}
          <div style={{ display: "flex", gap: 12 }}>
            <div
              style={{
                display: "flex",
                borderRadius: 999,
                border: "1px solid rgba(255,255,255,0.30)",
                background: "rgba(0,0,0,0.35)",
                padding: "9px 20px",
                fontSize: 20,
                color: "rgba(255,255,255,0.92)",
              }}
            >
              Short Drama
            </div>
            <div
              style={{
                display: "flex",
                borderRadius: 999,
                border: "1px solid rgba(232,121,249,0.45)",
                background: "rgba(120,20,90,0.30)",
                padding: "9px 20px",
                fontSize: 20,
                fontWeight: 700,
                color: "#f5d0fe",
              }}
            >
              {eps > 0 ? `${eps} bite-sized episodes · free` : "Watch free"}
            </div>
          </div>
        </div>

        {/* footer bar — the link travels with the card */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 88,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 42px",
            background: "rgba(2,0,10,0.78)",
            borderTop: "1px solid rgba(255,255,255,0.14)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <img src={flameUri} width={46} height={46} style={{ borderRadius: 11 }} />
            <span
              style={{
                fontSize: 28,
                fontWeight: 700,
                color: "#ffffff",
                fontFamily: displayFont,
              }}
            >
              VibeTales
            </span>
          </div>
          <span style={{ fontSize: 23, fontWeight: 600, color: "#e879f9" }}>
            {SITE_LINK}
          </span>
        </div>
      </div>
    ),
    { ...size, fonts: fonts ? [fonts] : undefined },
  );
  const png = Buffer.from(await card.arrayBuffer());
  const { default: sharp } = await import("sharp");
  const jpeg = await sharp(png).jpeg({ quality: 88 }).toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: {
      "content-type": "image/jpeg",
      "cache-control": "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
