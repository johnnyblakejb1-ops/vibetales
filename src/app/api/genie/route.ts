import { NextRequest, NextResponse } from 'next';

export async function GET(request: NextRequest) {
  try {
    const action = request.nextUrl.searchParams.get('action');
    const query = request.nextUrl.searchParams.get('q');

    if (action === 'search') {
      if (!query) {
        return NextResponse.json({ error: 'Missing query' }, { status: 400 });
      }
      
      // 🔥 THIS IS A MOCK RESPONSE TO TEST IF THE ROUTE WORKS AT ALL
      return NextResponse.json({ 
        results: [
          { title: `Test Result for: ${query}`, url: 'https://example.com/movie-1', year: '2024' },
          { title: 'Another Test Movie', url: 'https://example.com/movie-2', year: '2023' }
        ],
        debug: '✅ API Route is working perfectly!'
      });
    }

    if (action === 'video') {
      return NextResponse.json({ 
        url: 'test', 
        videoLinks: ['https://test.com/video.mp4'], 
        primary: 'https://test.com/video.mp4' 
      });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    
  } catch (error: any) {
    console.error('API CRASHED:', error);
    return NextResponse.json({ error: `CRASH: ${error.message}` }, { status: 500 });
  }
}
