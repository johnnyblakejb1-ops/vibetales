import { NextRequest, NextResponse } from 'next';

const DOMAINS = ['https://fzmovies.host', 'https://fzmovies.ng', 'https://fzm.in'];
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
const MP4_REGEX = /https?:\/\/[^\s"']+\.mp4[^\s"']*/gi;

async function fetchHTML(url: string): Promise<string | null> {
  for (const base of DOMAINS) {
    try {
      const targetUrl = url.startsWith('http') ? url : `${base}${url}`;
      const res = await fetch(targetUrl, {
        headers: { 'user-agent': UA, 'referer': base + '/' },
        next: { revalidate: 60 }
      });
      
      // If it's a 403 (Cloudflare block) or 404, skip to next domain
      if (res.status === 403 || res.status === 404) continue;
      if (res.ok) return await res.text();
    } catch (e) {
      continue; 
    }
  }
  return null;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    if (action === 'search') {
      const query = searchParams.get('q');
      if (!query) return NextResponse.json({ error: 'Missing query' }, { status: 400 });
      
      const searchUrl = `${DOMAINS[0]}/search.php?keyword=${encodeURIComponent(query)}`;
      console.log('Attempting to fetch:', searchUrl); // Shows up in Vercel logs
      
      const html = await fetchHTML(searchUrl);
      
      if (!html) {
        return NextResponse.json({ 
          results: [], 
          error: 'Could not reach FZMovies. The domains might be blocking Vercel IPs (403 Forbidden) or are down.' 
        });
      }

      const results: { title: string; url: string; year: string }[] = [];
      const linkRegex = /<a\s+href="([^"]+)"[^>]*>([^<]+)\s+\((\d{4})\)<\/a>/gi;
      let match;
      const seen = new Set<string>();
      
      while ((match = linkRegex.exec(html)) !== null) {
        const url = match[1];
        const title = match[2].trim();
        const year = match[3];
        if ((url.includes('movie-') || url.includes('download')) && !seen.has(url)) {
          seen.add(url);
          results.push({ 
            title, 
            url: url.startsWith('http') ? url : DOMAINS[0] + url, 
            year 
          });
        }
      }
      
      if (results.length === 0) {
        return NextResponse.json({ results: [], error: 'No results found. The HTML structure may have changed.' });
      }
      
      return NextResponse.json({ results: results.slice(0, 10) });
    }

    if (action === 'video') {
      const url = searchParams.get('url');
      if (!url) return NextResponse.json({ error: 'Missing url' }, { status: 400 });
      
      const html = await fetchHTML(url);
      if (!html) return NextResponse.json({ url, videoLinks: [], error: 'Could not fetch movie page.' });

      const links = new Set<string>();
      const mp4Matches = html.match(MP4_REGEX);
      if (mp4Matches) mp4Matches.forEach(link => links.add(link));

      const downloadRegex = /href=["']([^"']*download\.php[^"']*)["']/gi;
      let match;
      while ((match = downloadRegex.exec(html)) !== null) {
        let downloadUrl = match[1];
        if (downloadUrl.startsWith('/')) downloadUrl = DOMAINS[0] + downloadUrl;
        const downloadHtml = await fetchHTML(downloadUrl);
        if (downloadHtml) {
          const finalMp4 = downloadHtml.match(MP4_REGEX);
          if (finalMp4) finalMp4.forEach(l => links.add(l));
        }
      }
      
      const videoLinks = [...links];
      return NextResponse.json({ url, videoLinks, primary: videoLinks[0] || null });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    
  } catch (error: any) {
    // THIS IS THE MAGIC: It catches ANY crash and shows it on your screen
    console.error('API CRASHED:', error);
    return NextResponse.json({ 
      error: `API Crashed: ${error.message || 'Unknown error'}` 
    });
  }
}
