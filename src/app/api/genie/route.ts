import { NextRequest, NextResponse } from 'next';

const FZ_BASE = 'https://fzmovies.net';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
const MP4_REGEX = /https?:\/\/[^\s"']+\.mp4[^\s"']*/gi;

async function fetchHTML(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, {
      headers: { 'user-agent': UA, 'referer': FZ_BASE + '/' },
      next: { revalidate: 60 }
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

async function searchFZMovies(query: string) {
  const html = await fetchHTML(`${FZ_BASE}/search.php?keyword=${encodeURIComponent(query)}`);
  if (!html) return [];

  const results: { title: string; url: string; year: string }[] = [];
  const linkRegex = /<a\s+href="([^"]+)"[^>]*>([^<]+)\s+\((\d{4})\)<\/a>/gi;
  let match;

  while ((match = linkRegex.exec(html)) !== null) {
    const url = match[1];
    const title = match[2].trim();
    const year = match[3];
    if (url.includes('movie-') || url.includes('download')) {
      results.push({ title, url: url.startsWith('http') ? url : FZ_BASE + url, year });
    }
  }

  const seen = new Set();
  return results.filter(r => {
    if (seen.has(r.url)) return false;
    seen.add(r.url);
    return true;
  }).slice(0, 10);
}

async function extractVideoLinks(movieUrl: string): Promise<string[]> {
  const html = await fetchHTML(movieUrl);
  if (!html) return [];

  const links = new Set<string>();
  const mp4Matches = html.match(MP4_REGEX);
  if (mp4Matches) mp4Matches.forEach(link => links.add(link));

  const downloadRegex = /href=["']([^"']*download\.php[^"']*)["']/gi;
  let match;
  while ((match = downloadRegex.exec(html)) !== null) {
    let downloadUrl = match[1];
    if (downloadUrl.startsWith('/')) downloadUrl = FZ_BASE + downloadUrl;
    const downloadHtml = await fetchHTML(downloadUrl);
    if (downloadHtml) {
      const finalMp4 = downloadHtml.match(MP4_REGEX);
      if (finalMp4) finalMp4.forEach(l => links.add(l));
    }
  }
  return [...links];
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');

  if (action === 'search') {
    const query = searchParams.get('q');
    if (!query) return NextResponse.json({ error: 'Missing query' }, { status: 400 });
    return NextResponse.json({ results: await searchFZMovies(query) });
  }

  if (action === 'video') {
    const url = searchParams.get('url');
    if (!url) return NextResponse.json({ error: 'Missing url' }, { status: 400 });
    const videoLinks = await extractVideoLinks(url);
    return NextResponse.json({ url, videoLinks, primary: videoLinks[0] || null });
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
}
