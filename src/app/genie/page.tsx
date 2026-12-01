'use client';

import { useState } from 'react';

type SearchResult = { title: string; url: string; year: string };

export default function Home() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [videoLinks, setVideoLinks] = useState<string[]>([]);
  const [currentVideo, setCurrentVideo] = useState<string | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);

    const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    
    setLoading(true);
    setResults([]);
    setVideoLinks([]);
    setCurrentVideo(null);
    setVideoError(null);

    try {
      const res = await fetch(`/api/genie?action=search&q=${encodeURIComponent(query)}`);
      
      // 🔥 NEW: Check if the response is actually OK before parsing JSON
      if (!res.ok) {
        const errorText = await res.text(); // Read the raw HTML or error message
        throw new Error(`Server returned ${res.status}: ${errorText}`);
      }
      
      const data = await res.json();
      
      if (data.error) {
        setVideoError(data.error);
      } else {
        setResults(data.results || []);
        if ((data.results || []).length === 0) {
          setVideoError('No results found. Try a different movie name.');
        }
      }
    } catch (err: any) {
      console.error('Search failed:', err);
      // 🔥 NEW: Show the exact error on the screen
      setVideoError(err.message || 'Search failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  const handleGetVideo = async (url: string) => {
    setExtracting(true);
    setVideoLinks([]);
    setCurrentVideo(null);
    setVideoError(null);

    try {
      // 🔥 FIXED: Pointing to the correct /api/genie route
      const res = await fetch(`/api/genie?action=video&url=${encodeURIComponent(url)}`);
      const data = await res.json();
      
      if (data.error) {
        setVideoError(data.error);
      } else if (data.videoLinks && data.videoLinks.length > 0) {
        setVideoLinks(data.videoLinks);
        setCurrentVideo(data.videoLinks[0]);
      } else {
        setVideoError('Genie Dancer could not find a video link for this movie.');
      }
    } catch (err) {
      console.error('Video extraction failed:', err);
      setVideoError('Failed to extract video. The site might be blocking us.');
    } finally {
      setExtracting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <h1 className="text-4xl font-bold mb-8 text-center text-blue-500">🧞‍♂️ Genie Dancer</h1>
      <p className="text-center text-gray-400 mb-8">Cheat Code #1: Direct Video Playback</p>

      <form onSubmit={handleSearch} className="max-w-2xl mx-auto flex gap-2 mb-8">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search FZMovies (e.g., Matrix, Moana)..."
          className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500 text-white"
        />
        <button 
          type="submit" 
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-semibold disabled:opacity-50 transition"
        >
          {loading ? 'Dancing...' : 'Search'}
        </button>
      </form>

      {videoError && !loading && (
        <div className="max-w-2xl mx-auto bg-red-900/50 border border-red-700 rounded-lg p-4 mb-8 text-red-200 text-center">
          {videoError}
        </div>
      )}

      {results.length > 0 && (
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold mb-4">Results</h2>
          <div className="space-y-2">
            {results.map((r, i) => (
              <div key={i} className="bg-gray-800 p-4 rounded-lg flex justify-between items-center hover:bg-gray-700 transition">
                <div>
                  <div className="font-semibold text-lg">{r.title}</div>
                  <div className="text-sm text-gray-400">{r.year}</div>
                </div>
                <button
                  onClick={() => handleGetVideo(r.url)}
                  disabled={extracting}
                  className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-50 transition"
                >
                  {extracting ? 'Extracting...' : 'Get Video'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {currentVideo && (
        <div className="max-w-4xl mx-auto mt-8">
          <h2 className="text-2xl font-bold mb-4">Now Playing (Direct)</h2>
          <div className="aspect-video bg-black rounded-lg overflow-hidden mb-4 border border-gray-700">
            <video 
              key={currentVideo}
              src={currentVideo} 
              controls 
              className="w-full h-full"
              onError={() => setVideoError('Video blocked by CORS or dead link. Try another link below, or use Cloudflare Workers (Cheat Code #2).')}
            />
          </div>
          
          {videoLinks.length > 1 && (
            <div className="flex gap-2 flex-wrap items-center">
              <span className="text-sm text-gray-400">Try Another Link:</span>
              {videoLinks.map((link, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setCurrentVideo(link);
                    setVideoError(null);
                  }}
                  className={`px-3 py-1 rounded text-xs transition ${
                    currentVideo === link 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-700 hover:bg-gray-600 text-gray-200'
                  }`}
                >
                  Link {idx + 1}
                </button>
              ))}
            </div>
          )}

          <details className="mt-4">
            <summary className="text-sm text-gray-400 cursor-pointer hover:text-gray-300">
              Show Video URL (for debugging)
            </summary>
            <div className="mt-2 p-3 bg-gray-800 rounded text-xs break-all text-gray-300">
              {currentVideo}
            </div>
          </details>
        </div>
      )}
    </div>
  );
}
