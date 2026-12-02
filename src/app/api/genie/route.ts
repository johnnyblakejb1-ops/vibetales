export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const action = url.searchParams.get('action');
    const category = url.searchParams.get('category') || 'home';
    const movieUrl = url.searchParams.get('url');

    const DOMAINS = ['https://fzmovies.host', 'https://fzmovies.ng', 'https://fzm.in'];
    const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
    const MP4_REGEX = /https?:\/\/[^\s"']+\.mp4[^\s"']*/gi;

    async function fetchHTML(targetUrl: string, referer: string) {
      try {
        const res = await fetch(targetUrl, {
          headers: { 'user-agent': UA, 'referer': referer },
          signal: AbortSignal.timeout(10000)
        });
        const text = await res.text();
        return { status: res.status, text: res.ok ? text : null };
      } catch (e: any) {
        return { status: 0, error: e.message, text: null };
      }
    }

    if (action === 'browse') {
      let pagePath = '/';
      if (category === 'bollywood') pagePath = '/bollywood/';
      if (category === 'hollywood') pagePath = '/hollywood/';
      if (category === 'dubbed') pagePath = '/dubbed/';

      let fetchResult = null;
      let usedDomain = '';
      
      for (const base of DOMAINS) {
        const targetUrl = `${base}${pagePath}`;
        fetchResult = await fetchHTML(targetUrl, base + '/');
        if (fetchResult.text) {
          usedDomain = base;
          break;
        }
      }

      if (!fetchResult || !fetchResult.text) {
        return new Response(JSON.stringify({ 
          error: `Could not reach FZMovies. Status: ${fetchResult?.status || 'Timeout/Blocked'}. Vercel is likely blocked by Cloudflare.` 
        }), { status: 500 });
      }

      const html = fetchResult.text;
      const results: { title: string; url: string; year: string }[] = [];
      const seen = new Set<string>();
      
      const linkRegex = /<a\s+href=["']([^"']*\/movie-[^"']*\.htm)["'][^>]*>([^<]+)<\/a>/gi;
      let match;

      while ((match = linkRegex.exec(html)) !== null) {
        const linkUrl = match[1];
        let title = match[2].trim();
        title = title.replace(/\s*(BluRay|WEB-DL|WEBRip|DVDRip|HDRip)\s*$/i, '').trim();
        
        if (seen.has(linkUrl) || title.length < 3) continue;
        
        const yearMatch = title.match(/\b(20\d{2}|19\d{2})\b/);
        const year = yearMatch ? yearMatch[0] : 'Latest';
        
        seen.add(linkUrl);
        results.push({ title, url: linkUrl.startsWith('http') ? linkUrl : usedDomain + linkUrl, year });
        if (results.length >= 20) break;
      }
      
      // 🔥 SMOKING GUN: If no links found, return the first 500 chars of HTML
      if (results.length === 0) {
        const debugHtml = html.substring(0, 500).replace(/\n/g, ' ');
        return new Response(JSON.stringify({ 
          error: 'Connected, but no movie links found.',
          debugHtml: debugHtml 
        }), { status: 200 });
      }

      return new Response(JSON.stringify({ results, category }), { status: 200 });
    }

    if (action === 'video') {
      if (!movieUrl) return new Response(JSON.stringify({ error: 'Missing url' }), { status: 400 });
      
      const htmlResult = await fetchHTML(movieUrl, DOMAINS[0] + '/');
      if (!htmlResult || !htmlResult.text) {
        return new Response(JSON.stringify({ url: movieUrl, videoLinks: [], error: 'Could not fetch movie page.' }), { status: 500 });
      }
      const html = htmlResult.text;

      const links = new Set<string>();
      const mp4Matches = html.match(MP4_REGEX);
      if (mp4Matches) mp4Matches.forEach(link => links.add(link));

      const downloadRegex = /href=["']([^"']*download\.php[^"']*)["']/gi;
      let match;
      while ((match = downloadRegex.exec(html)) !== null) {
        let downloadUrl = match[1];
        if (downloadUrl.startsWith('/')) downloadUrl = DOMAINS[0] + downloadUrl;
        const downloadHtmlResult = await fetchHTML(downloadUrl, DOMAINS[0] + '/');
        if (downloadHtmlResult && downloadHtmlResult.text) {
          const finalMp4 = downloadHtmlResult.text.match(MP4_REGEX);
          if (finalMp4) finalMp4.forEach(l => links.add(l));
        }
      }
      
      const videoLinks = [...links];
      return new Response(JSON.stringify({ url: movieUrl, videoLinks, primary: videoLinks[0] || null }), { status: 200 });
    }

    return new Response(JSON.stringify({ error: 'Invalid action' }), { status: 400 });
    
  } catch (error: any) {
    console.error("GENIE API CRASH:", error);
    return new Response(JSON.stringify({ error: `Server Crash: ${error.message}` }), { status: 500 });
  }
}
