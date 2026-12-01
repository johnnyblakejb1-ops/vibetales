export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const action = url.searchParams.get('action');
    const query = url.searchParams.get('q');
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

    if (action === 'search') {
      if (!query) return new Response(JSON.stringify({ error: 'Missing query' }), { status: 400 });
      
      let html = null;
      for (const base of DOMAINS) {
        const targetUrl = `${base}/search.php?keyword=${encodeURIComponent(query)}`;
        html = await fetchHTML(targetUrl, base + '/');
        if (html) break;
      }

      if (!html) {
        return new Response(JSON.stringify({ 
          error: 'Could not reach FZMovies. Vercel IP is likely blocked. We may need Cloudflare Workers!' 
        }), { status: 500 });
      }

      const results: { title: string; url: string; year: string }[] = [];
      const seen = new Set<string>();
      
      // 🔥 ADAPTIVE PARSER: Looks for the link, then tries multiple ways to get the title/year
      const linkRegex = /<a\s+[^>]*href=["']([^"']*(?:movie-|download)[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
      let match;

      while ((match = linkRegex.exec(html)) !== null) {
        const linkUrl = match[1];
        const innerHtml = match[2];
        
        if (seen.has(linkUrl)) continue;
        
        let title = "Unknown Title";
        let year = "Unknown";
        
        // Strategy 1: Look for alt text in an image (very common on movie sites)
        const altMatch = /<img\s+[^>]*alt=["']([^"']+)["']/i.exec(innerHtml);
        if (altMatch) {
          const altText = altMatch[1];
          const yearMatch = altText.match(/\((\d{4})\)/);
          if (yearMatch) {
            year = yearMatch[1];
            title = altText.replace(/\s*\(\d{4}\)\s*$/, '').trim();
          } else {
            title = altText;
          }
        } else {
          // Strategy 2: Strip HTML tags and look for plain text with a year
          const textContent = innerHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
          const yearMatch = textContent.match(/\((\d{4})\)/);
          if (yearMatch) {
            year = yearMatch[1];
            title = textContent.replace(/\s*\(\d{4}\)\s*$/, '').trim();
          } else {
            title = textContent || "Unknown Title";
          }
        }
        
        // Only add if we found a decent title
        if (title !== "Unknown Title" && title.length > 2) {
          seen.add(linkUrl);
          results.push({
            title,
            url: linkUrl.startsWith('http') ? linkUrl : DOMAINS[0] + linkUrl,
            year
          });
        }
        
        if (results.length >= 12) break; // Cap at 12 results
      }
      
      if (results.length === 0) {
        return new Response(JSON.stringify({ 
          error: 'Connected to FZMovies, but the HTML structure changed drastically. No recognizable movie links found.' 
        }), { status: 200 });
      }

      return new Response(JSON.stringify({ results }), { status: 200 });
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
    return new Response(JSON.stringify({ error: `CRASH: ${error.message}` }), { status: 500 });
  }
}
