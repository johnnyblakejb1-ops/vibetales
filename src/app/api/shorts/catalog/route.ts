// /api/shorts/catalog — the full-catalog browser behind /shorts.
// ?trope=<slug>&page=N  → one trope shelf page (48 cards, 1:1 with upstream
//                         pagination, so the visitor can page through
//                         everything — thousands of dramas).
// no trope             → merged "All" shelf (trending + new + a wide spread
//                         of trope shelves, page 2 included) plus the trope
//                         list for the filter chips.
import { NextRequest, NextResponse } from "next/server";
import { shortsNewCards, shortsTropeCards, shortsTropes, shortsTrending, type TaggedCard } from "@/lib/shorts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PAGE_SIZE = 48;

/** Run promise factories in small batches — upstreams choke on big bursts. */
async function inBatches<T>(tasks: (() => Promise<T>)[], size: number): Promise<T[]> {
  const out: T[] = [];
  for (let i = 0; i < tasks.length; i += size) {
    const chunk = tasks.slice(i, i + size);
    out.push(...(await Promise.all(chunk.map((f) => f()))));
  }
  return out;
}

/** A group can be a plain card list or a {label, items} shelf. */
function cardsOf(group: unknown): TaggedCard[] {
  if (!group) return [];
  if (Array.isArray(group)) return group as TaggedCard[];
  const items = (group as { items?: unknown }).items;
  return Array.isArray(items) ? (items as TaggedCard[]) : [];
}

export async function GET(req: NextRequest) {
  const trope = (req.nextUrl.searchParams.get("trope") ?? "").trim().slice(0, 60);
  const page = Math.min(Math.max(1, Number(req.nextUrl.searchParams.get("page") ?? "1") || 1), 400);

  try {
    if (trope) {
      const shelf = await shortsTropeCards(trope, page);
      if (!shelf) return NextResponse.json({ ok: true, items: [], hasMore: false, label: trope });
      const hasMore = shelf.items.length >= PAGE_SIZE;
      return NextResponse.json({
        ok: true,
        label: shelf.label,
        page,
        items: shelf.items,
        hasMore,
      });
    }

    // "All" shelf — merged pool, cached upstream calls, sliced locally.
    // A wide spread of trope shelves (plus page 2 of the most popular
    // ones) so browsing "All" reaches deep into the thousands of titles.
    const [trending, fresh, tropes] = await Promise.all([shortsTrending(), shortsNewCards(), shortsTropes()]);
    const shelfTasks: (() => Promise<unknown>)[] = [
      ...tropes.slice(0, 16).map((t) => () => shortsTropeCards(t.slug, 1)),
      ...tropes.slice(0, 6).map((t) => () => shortsTropeCards(t.slug, 2)),
    ];
    const spread = await inBatches(shelfTasks, 5);

    const pool: TaggedCard[] = [];
    const seen = new Set<string>();
    for (const group of [fresh, trending, ...spread]) {
      for (const c of cardsOf(group)) {
        if (!c?.slug || seen.has(c.slug)) continue;
        seen.add(c.slug);
        pool.push(c);
      }
    }
    const start = (page - 1) * PAGE_SIZE;
    const items = pool.slice(start, start + PAGE_SIZE);
    return NextResponse.json({
      ok: true,
      label: "All dramas",
      page,
      items,
      hasMore: start + PAGE_SIZE < pool.length,
      tropes,
    });
  } catch (err) {
    console.error("shorts catalog error:", err);
    return NextResponse.json({ ok: false, error: "Upstream hiccup — try again." }, { status: 502 });
  }
}
