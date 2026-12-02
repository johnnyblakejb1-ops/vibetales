export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const action = url.searchParams.get('action');
    const query = url.searchParams.get('q');
    const movieUrl = url.searchParams.get('url');
    const debug = url.searchParams.get('debug') === 'true';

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
      let usedDomain = '';
      for (const base of DOMAINS) {
        const targetUrl = `${base}/search.php?keyword=${encodeURIComponent(query)}`;
        html = await fetchHTML(targetUrl, base + '/');
        if (html) {
          usedDomain = base;
          break;
        }
      }

      if (!html) {
        return new Response(JSON.stringify({ 
          error: 'Could not reach FZMovies. Vercel IP is likely blocked.' 
        }), { status: 500 });
      }

      // 🔥 DEBUG MODE: Return a sample of the raw HTML
      if (debug) {
        const sample = html.substring(0, 3000);
        return new Response(JSON.stringify({ 
          debug: true,
          domain: usedDomain,
          htmlLength: html.length,
          sample: sample,
          message: 'Here is the first 3000 characters of the HTML. Look for patterns that indicate movie links.'
        }), { status: 200 });
      }

      const results: { title: string; url: string; year: string }[] = [];
      const seen = new Set<string>();
      
      // 🔥 ULTRA-FLEXIBLE PARSER: Try multiple strategies to find movie links
      
      // Strategy 1: Look for links with common movie site URL patterns
      const patterns = [
        /<a\s+[^>]*href=["']([^"']*(?:\/movie\/|\/watch\/|\/play\/|\/stream\/|\/film\/|\/video\/)[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi,
        /<a\s+[^>]*href=["']([^"']*(?:movie|film|video|watch|play|stream)[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi,
        /<a\s+[^>]*href=["']([^"']*\/\d+[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi, // Numeric IDs
      ];
      
      for (const pattern of patterns) {
        let match;
        while ((match = pattern.exec(html)) !== null) {
          const linkUrl = match[1];
          const innerHtml = match[2];
          
          if (seen.has(linkUrl)) continue;
          
          let title = "Unknown Title";
          let year = "Unknown";
          
          // Try to extract title from alt text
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
            // Strip HTML tags and look for plain text
            const textContent = innerHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
            const yearMatch = textContent.match(/\((\d{4})\)/);
            if (yearMatch) {
              year = yearMatch[1];
              title = textContent.replace(/\s*\(\d{4}\)\s*$/, '').trim();
            } else {
              title = textContent || "Unknown Title";
            }
          }
          
          if (title !== "Unknown Title" && title.length > 2 && !title.includes('Download') && !title.includes('Watch')) {
            seen.add(linkUrl);
            results.push({
              title,
              url: linkUrl.startsWith('http') ? linkUrl : usedDomain + linkUrl,
              year
            });
          }
          
          if (results.length >= 12) break;
        }
        if (results.length >= 12) break;
      }
      
      if (results.length === 0) {
        // 🔥 FALLBACK: If all strategies fail, return debug info
        const sample = html.substring(0, 2000);
        return new Response(JSON.stringify({ 
          error: 'Connected to FZMovies, but could not find any movie links. Add &debug=true to the URL to see the raw HTML.',
          debug: sample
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
