export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const action = url.searchParams.get('action');
    const query = url.searchParams.get('q');
    const movieUrl = url.searchParams.get('url');

    // 🔥 REAL FZMOVIES DOMAINS
    const DOMAINS = ['https://fzmovies.host', 'https://fzmovies.ng', 'https://fzm.in'];
    const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
    const MP4_REGEX = /https?:\/\/[^\s"']+\.mp4[^\s"']*/gi;

    // Helper function to fetch with timeout
    async function fetchHTML(targetUrl: string, referer: string): Promise<string | null> {
      try {
        const res = await fetch(targetUrl, {
          headers: { 'user-agent': UA, 'referer': referer },
          signal: AbortSignal.timeout(10000) // 10 second timeout to prevent hanging
        });
        if (res.ok) return await res.text();
      } catch (e) {
        return null;
      }
      return null;
    }

    if (action === 'search') {
      if (!query) return new Response(JSON.stringify({ error: 'Missing query' }), { status: 400 });
      
      let html = null;
      // Try each active domain until one works
      for (const base of DOMAINS) {
        const targetUrl = `${base}/search.php?keyword=${encodeURIComponent(query)}`;
        html = await fetchHTML(targetUrl, base + '/');
        if (html) break;
      }

      if (!html) {
        return new Response(JSON.stringify({ 
          error: 'Could not reach FZMovies. Vercel IP is likely blocked by their firewall (403 Forbidden). If you see this, we will activate Cloudflare Workers!' 
        }), { status: 500 });
      }

      const results: { title: string; url: string; year: string }[] = [];
      const linkRegex = /<a\s+href="([^"]+)"[^>]*>([^<]+)\s+\((\d{4})\)<\/a>/gi;
      let match;
      const seen = new Set<string>();
      
      while ((match = linkRegex.exec(html)) !== null) {
        const linkUrl = match[1];
        const title = match[2].trim();
        const year = match[3];
        if ((linkUrl.includes('movie-') || linkUrl.includes('download')) && !seen.has(linkUrl)) {
          seen.add(linkUrl);
          results.push({ 
            title, 
            url: linkUrl.startsWith('http') ? linkUrl : DOMAINS[0] + linkUrl, 
            year 
          });
        }
      }
      
      if (results.length === 0) {
        return new Response(JSON.stringify({ error: 'Connected to FZMovies, but found 0 results. The HTML structure might have changed.' }), { status: 200 });
      }

      return new Response(JSON.stringify({ results: results.slice(0, 10) }), { status: 200 });
    }

    if (action === 'video') {
      if (!movieUrl) return new Response(JSON.stringify({ error: 'Missing url' }), { status: 400 });
      
      const html = await fetchHTML(movieUrl, DOMAINS[0] + '/');
      if (!html) return new Response(JSON.stringify({ url: movieUrl, videoLinks: [], error: 'Could not fetch movie page.' }), { status: 500 });

      const links = new Set<string>();
      const mp4Matches = html.match(MP4_REGEX);
      if (mp4Matches) mp4Matches.forEach(link => links.add(link));

      const downloadRegex = /href=["']([^"']*download\.php[^"']*)["']/gi;
      let match;
      while ((match = downloadRegex.exec(html)) !== null) {
        let downloadUrl = match[1];
        if (downloadUrl.startsWith('/')) downloadUrl = DOMAINS[0] + downloadUrl;
        const downloadHtml = await fetchHTML(downloadUrl, DOMAINS[0] + '/');
        if (downloadHtml) {
          const finalMp4 = downloadHtml.match(MP4_REGEX);
          if (finalMp4) finalMp4.forEach(l => links.add(l));
        }
      }
      
      const videoLinks = [...links];
      return new Response(JSON.stringify({ url: movieUrl, videoLinks, primary: videoLinks[0] || null }), { status: 200 });
    }

    return new Response(JSON.stringify({ error: 'Invalid action' }), { status: 400 });
    
  } catch (error: any) {
    // Ultimate safety net
    return new Response(JSON.stringify({ error: `CRASH: ${error.message}` }), { status: 500 });
  }
}
