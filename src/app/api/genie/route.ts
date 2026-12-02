export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const action = url.searchParams.get('action');
    const category = url.searchParams.get('category') || 'home';
    const movieUrl = url.searchParams.get('url');

    const DOMAINS = ['https://fzmovies.host', 'https://fzmovies.ng', 'https://fzm.in'];
    const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
    const MP4_REGEX = /https?:\/\/[^\s"']+\.mp4[^\s"']*/gi;

    async function fetchHTML(targetUrl: string, referer: string): Promise<string | null> {
      try {
        const res = await fetch(targetUrl, {
          headers: { 'user-agent': UA, 'referer': referer },
          signal: AbortSignal.timeout(10000)
        });
        if (res.ok) return await res.text();
      } catch (e) {
        return null;
      }
      return null;
    }

    // 🔥 NEW: Fetch Latest/Trending Movies instead of broken Google Search
    if (action === 'browse') {
      let html = null;
      let usedDomain = '';
      
      // Determine which page to fetch based on category
      let pagePath = '/';
      if (category === 'bollywood') pagePath = '/bollywood/';
      if (category === 'hollywood') pagePath = '/hollywood/';
      if (category === 'dubbed') pagePath = '/dubbed/';

      for (const base of DOMAINS) {
        const targetUrl = `${base}${pagePath}`;
        html = await fetchHTML(targetUrl, base + '/');
        if (html) {
          usedDomain = base;
          break;
        }
      }

      if (!html) {
        return new Response(JSON.stringify({ error: 'Could not reach FZMovies.' }), { status: 500 });
      }

      const results: { title: string; url: string; year: string }[] = [];
      const seen = new Set<string>();
      
      // 🔥 TARGET THE ACTUAL SERVER-SIDE RENDERED LINKS
      // Matches: <a href=".../movie-....htm">Movie Title</a>
      const linkRegex = /<a\s+href=["']([^"']*\/movie-[^"']*\.htm)["'][^>]*>([^<]+)<\/a>/gi;
      let match;

      while ((match = linkRegex.exec(html)) !== null) {
        const linkUrl = match[1];
        let title = match[2].trim();
        
        // Clean up the title (remove things like "BluRay", "WEB-DL" if they are in the link text)
        title = title.replace(/\s*(BluRay|WEB-DL|WEBRip|DVDRip|HDRip)\s*$/i, '').trim();
        
        if (seen.has(linkUrl) || title.length < 3) continue;
        
        // Try to extract year from title, default to "Latest"
        const yearMatch = title.match(/\b(20\d{2}|19\d{2})\b/);
        const year = yearMatch ? yearMatch[0] : 'Latest';
        
        seen.add(linkUrl);
        results.push({
          title,
          url: linkUrl.startsWith('http') ? linkUrl : usedDomain + linkUrl,
          year
        });
        
        if (results.length >= 20) break; // Cap at 20 latest movies
      }
      
      if (results.length === 0) {
        return new Response(JSON.stringify({ error: 'Connected, but no movie links found on this page.' }), { status: 200 });
      }

      return new Response(JSON.stringify({ results, category }), { status: 200 });
    }

    // 🔥 VIDEO EXTRACTION (Remains the same, this part works!)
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
    return new Response(JSON.stringify({ error: `CRASH: ${error.message}` }), { status: 500 });
  }
}
