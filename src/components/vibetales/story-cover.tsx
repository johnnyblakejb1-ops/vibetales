// StoryCover — generated cover art for the Library. No image files,
// no downloads: palette and pattern are derived from the book's slug
// and genre, so every book the pipeline pulls in automatically gets
// a cover that matches the shelf's look. Pure SVG — renders on the
// server, in cards, in the reader, at any size.
import type { BookMeta } from "@/lib/books";

/* minimal shape — BookMeta, BookFull (lang optional) and serial/tale
   adapters all fit; year is optional for serials and classics tales */
type CoverBook = {
  slug: string;
  title: string;
  author: string;
  genre: string;
  year?: number;
  lang?: "en" | "fr";
};

function hashCode(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/* base hues per genre: [primary, secondary] — varied slightly per book */
const GENRE_HUES: Record<string, [number, number]> = {
  Romance: [348, 22],
  Fantasy: [288, 205],
  Folklore: [172, 148],
  Scary: [265, 340],
  Mystery: [255, 185],
  Adventure: [25, 200],
  Classics: [42, 155],
  Spicy: [352, 12],
  "After Dark": [335, 268],
  Thriller: [14, 268],
  Funny: [52, 88],
};

/* wrap a title into ≤3 balanced lines for the cover */
function titleLines(title: string): string[] {
  const words = title.split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > 16 && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = (cur + " " + w).trim();
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 3);
}

export function StoryCover({
  book,
  className = "",
}: {
  book: CoverBook;
  className?: string;
}) {
  const h = hashCode(book.slug);
  const [h1, h2] = GENRE_HUES[book.genre] ?? [215, 260];
  const a = h1 + (h % 16) - 8;
  const b = h2 + ((h >> 4) % 16) - 8;
  const pattern = h % 3; // 0 = rays, 1 = arcs, 2 = stars
  const lines = titleLines(book.title);
  const fs = lines.length >= 3 ? 25 : lines.length === 2 ? 29 : 33;
  const yTop = lines.length >= 3 ? 118 : lines.length === 2 ? 136 : 154;
  const star = (i: number) => {
    const sx = ((h >> (i * 3)) % 260) + 20;
    const sy = 40 + ((h >> (i * 2 + 1)) % 300);
    const r = 2 + ((h >> i) % 3);
    return `M${sx} ${sy - r}L${sx + r * 0.4} ${sy - r * 0.4}L${sx + r} ${sy}L${sx + r * 0.4} ${sy + r * 0.4}L${sx} ${sy + r}L${sx - r * 0.4} ${sy + r * 0.4}L${sx - r} ${sy}L${sx - r * 0.4} ${sy - r * 0.4}Z`;
  };

  return (
    <svg
      viewBox="0 0 300 450"
      role="img"
      aria-label={`Cover of ${book.title}`}
      className={className}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={`bg-${book.slug}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={`hsl(${a} 58% 26%)`} />
          <stop offset="100%" stopColor={`hsl(${b} 65% 14%)`} />
        </linearGradient>
        <radialGradient id={`glow-${book.slug}`} cx="50%" cy="30%" r="70%">
          <stop offset="0%" stopColor={`hsl(${a} 80% 62%)`} stopOpacity="0.55" />
          <stop offset="100%" stopColor={`hsl(${a} 80% 62%)`} stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="300" height="450" fill={`url(#bg-${book.slug})`} />
      <rect width="300" height="450" fill={`url(#glow-${book.slug})`} />

      {pattern === 0 && (
        <g stroke={`hsl(${a} 70% 60%)`} strokeOpacity="0.28" strokeWidth="1.4">
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={i} x1="150" y1="150" x2={150 + 320 * Math.cos((i * Math.PI) / 6)} y2={150 + 320 * Math.sin((i * Math.PI) / 6)} />
          ))}
          <circle cx="150" cy="150" r="52" fill={`hsl(${b} 60% 45%)`} fillOpacity="0.5" stroke="none" />
        </g>
      )}
      {pattern === 1 && (
        <g fill="none" stroke={`hsl(${a} 72% 62%)`} strokeOpacity="0.3" strokeWidth="1.6">
          {Array.from({ length: 6 }).map((_, i) => (
            <circle key={i} cx="150" cy="168" r={34 + i * 26} />
          ))}
        </g>
      )}
      {pattern === 2 && (
        <g fill={`hsl(${a} 75% 68%)`} fillOpacity="0.5">
          {Array.from({ length: 14 }).map((_, i) => (
            <path key={i} d={star(i)} />
          ))}
        </g>
      )}

      {/* spine */}
      <rect x="0" y="0" width="10" height="450" fill={`hsl(${b} 60% 30%)`} fillOpacity="0.9" />
      <rect x="10" y="0" width="2.5" height="450" fill="#000" fillOpacity="0.35" />

      {/* genre + year */}
      <text x="26" y="46" fontSize="12.5" fontWeight="700" letterSpacing="2.4" fill={`hsl(${a} 85% 74%)`}>
        {book.genre.toUpperCase()}
      </text>
      {book.year !== undefined && (
        <text x="274" y="46" fontSize="12.5" fontWeight="600" textAnchor="end" fill={`hsl(${a} 60% 72%)`} fillOpacity="0.9">
          {book.year}
        </text>
      )}
      {book.lang === "fr" && (
        <text x="26" y="64" fontSize="10.5" fontWeight="600" letterSpacing="1.6" fill={`hsl(${a} 70% 78%)`} fillOpacity="0.85">
          EN FRANÇAIS
        </text>
      )}

      {/* title */}
      {lines.map((ln, i) => (
        <text
          key={i}
          x="150"
          y={yTop + i * (fs + 7)}
          textAnchor="middle"
          fontSize={fs}
          fontWeight="800"
          fill="#fff"
          fillOpacity="0.96"
          style={{ paintOrder: "stroke" }}
        >
          {ln}
        </text>
      ))}

      {/* author + footer */}
      <text x="150" y="330" textAnchor="middle" fontSize="15" fontWeight="600" fill={`hsl(${a} 85% 80%)`}>
        {book.author}
      </text>
      <line x1="70" y1="394" x2="230" y2="394" stroke="#fff" strokeOpacity="0.28" strokeWidth="1" />
      <text x="150" y="416" textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="2.6" fill="#fff" fillOpacity="0.72">
        VIBETALES · FREE
      </text>
    </svg>
  );
}
