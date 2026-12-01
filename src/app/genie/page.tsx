'use client';
import { useState } from 'react';

type SearchResult = { title: string; url: string; year: string };

export default function GenieDancerPage() {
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

    const res = await fetch(`/api/genie?action=search&q=${encodeURIComponent(query)}`);
    const data = await res.json();
    setResults(data.results || []);
    setLoading(false);
  };

  const handleGetVideo = async (url: string) => {
    setExtracting(true);
    setVideoLinks([]);
    setCurrentVideo(null);
    setVideoError(null);

    const res = await fetch(`/api/genie?action=video&url=${encodeURIComponent(url)}`);
    const data = await res.json();

    if (data.videoLinks && data.videoLinks.length > 0) {
      setVideoLinks(data.videoLinks);
      setCurrentVideo(data.videoLinks[0]);
    } else {
      setVideoError('Genie Dancer could not find a video link.');
    }
    setExtracting(false);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-4xl font-bold mb-8 text-center text-blue-500">🧞‍♂️ Genie Dancer</h1>

      <form onSubmit={handleSearch} className="flex gap-2 mb-8">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search FZMovies (e.g., Matrix)..."
          className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500"
        />
        <button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-semibold disabled:opacity-50">
          {loading ? 'Dancing...' : 'Search'}
        </button>
      </form>

      {results.length > 0 && (
        <div className="space-y-2 mb-8">
          {results.map((r, i) => (
            <div key={i} className="bg-gray-800 p-4 rounded-lg flex justify-between items-center">
              <div>
                <div className="font-semibold text-lg">{r.title}</div>
                <div className="text-sm text-gray-400">{r.year}</div>
              </div>
              <button onClick={() => handleGetVideo(r.url)} disabled={extracting} className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-50">
                {extracting ? 'Extracting...' : 'Get Video'}
              </button>
            </div>
          ))}
        </div>
      )}

      {currentVideo && (
        <div className="mt-8">
          <h2 className="text-2xl font-bold mb-4">Now Playing</h2>
          <div className="aspect-video bg-black rounded-lg overflow-hidden mb-4">
            <video src={currentVideo} controls className="w-full h-full" onError={() => setVideoError('Video blocked by CORS. Try another link or use Cloudflare Workers.')} />
          </div>
          {videoError && <div className="bg-red-900/50 border border-red-700 rounded-lg p-4 mb-4 text-red-200">{videoError}</div>}
          {videoLinks.length > 1 && (
            <div className="flex gap-2 flex-wrap">
              <span className="text-sm text-gray-400 self-center">Try Another:</span>
              {videoLinks.map((link, idx) => (
                <button key={idx} onClick={() => { setCurrentVideo(link); setVideoError(null); }} className={`px-3 py-1 rounded text-xs ${currentVideo === link ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}`}>
                  Link {idx + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
