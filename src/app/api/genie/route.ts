// src/app/api/genie/route.ts
export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const action = url.searchParams.get('action');
    const query = url.searchParams.get('q');

    if (action === 'search') {
      if (!query) {
        return new Response(JSON.stringify({ error: 'Missing query' }), { 
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        });
      }
      
      // 🔥 MOCK RESPONSE TO PROVE THE ROUTE WORKS
      return new Response(JSON.stringify({ 
        results: [
          { title: `✅ SUCCESS! Test Result for: ${query}`, url: 'https://example.com/movie-1', year: '2024' },
          { title: 'Another Test Movie', url: 'https://example.com/movie-2', year: '2023' }
        ],
        debug: 'The Genie Dancer API is alive and working!'
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    if (action === 'video') {
      return new Response(JSON.stringify({ 
        url: 'test', 
        videoLinks: ['https://test.com/video.mp4'], 
        primary: 'https://test.com/video.mp4' 
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({ error: 'Invalid action' }), { 
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
    
  } catch (error: any) {
    console.error('API CRASHED:', error);
    return new Response(JSON.stringify({ error: `CRASH: ${error.message}` }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
