'use client';

import { useState, useEffect } from 'react';

type MovieResult = { title: string; url: string; year: string };

export default function Home() {
  const [activeCategory, setActiveCategory] = useState('home');
  const [results, setResults] = useState<MovieResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [videoLinks, setVideoLinks] = useState<string[]>([]);
  const [currentVideo, setCurrentVideo] = useState<string | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);

  // 🔥 Fetch movies when category changes
   useEffect(() => {
    const fetchMovies = async () => {
      setLoading(true);
      setResults([]);
      setCurrentVideo(null);
      setVideoError(null);
      try {
       // Inside fetchMovies:
const res = await fetch(`https://falling-firefly-eb22.johnnyblakejb1.workers.dev?action=browse&category=${activeCategory}`);
        const data = await res.json();
        if (data.error) {
          let errorMsg = data.error;
          // 🔥 SHOW THE SMOKING GUN
          if (data.debugHtml) {
            errorMsg += `\n\n[DEBUG HTML]: ${data.debugHtml}`;
          }
          setVideoError(errorMsg);
        } else {
          setResults(data.results || []);
        }
      } catch (err) {
        setVideoError('Failed to load movies. Check console for details.');
      } finally {
        setLoading(false);
      }
    };
    fetchMovies();
  }, [activeCategory]);

  const handleGetVideo = async (url: string) => {
    setExtracting(true);
    setVideoLinks([]);
    setCurrentVideo(null);
    setVideoError(null);

    try {
      // Inside handleGetVideo:
const res = await fetch(`https://falling-firefly-eb22.johnnyblakejb1.workers.dev?action=video&url=${encodeURIComponent(url)}`);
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
      setVideoError('Failed to extract video.');
    } finally {
      setExtracting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 md:p-8">
      <h1 className="text-3xl md:text-4xl font-bold mb-6 text-center text-blue-500">🧞‍♂️ Genie Dancer</h1>
      
      {/* 🔥 Category Tabs */}
      <div className="flex flex-wrap justify-center gap-2 mb-8">
        {['home', 'hollywood', 'bollywood', 'dubbed'].map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-lg font-semibold capitalize transition ${
              activeCategory === cat 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            {cat === 'home' ? '🔥 Latest' : cat}
          </button>
        ))}
      </div>

      {videoError && !loading && (
        <div className="max-w-2xl mx-auto bg-red-900/50 border border-red-700 rounded-lg p-4 mb-8 text-red-200 text-center">
          {videoError}
        </div>
      )}

      {loading ? (
        <div className="text-center text-xl text-gray-400 animate-pulse">🧞‍♂️ Genie is gathering the latest movies...</div>
      ) : (
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold mb-4 capitalize">
            {activeCategory === 'home' ? 'Latest Releases' : `${activeCategory} Movies`}
          </h2>
          <div className="grid gap-3">
            {results.map((r, i) => (
              <div key={i} className="bg-gray-800 p-4 rounded-lg flex justify-between items-center hover:bg-gray-700 transition border border-gray-700">
                <div>
                  <div className="font-semibold text-lg">{r.title}</div>
                  <div className="text-sm text-blue-400">{r.year}</div>
                </div>
                <button
                  onClick={() => handleGetVideo(r.url)}
                  disabled={extracting}
                  className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-50 transition whitespace-nowrap"
                >
                  {extracting ? 'Extracting...' : '▶ Get Video'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Video Player Section */}
      {currentVideo && (
        <div className="max-w-4xl mx-auto mt-8">
          <h2 className="text-2xl font-bold mb-4">Now Playing</h2>
          <div className="aspect-video bg-black rounded-lg overflow-hidden mb-4 border border-gray-700">
            <video 
              key={currentVideo}
              src={currentVideo} 
              controls 
              className="w-full h-full"
              onError={() => setVideoError('Video blocked by CORS. Try another link below, or use Cloudflare Workers (Cheat Code #2).')}
            />
          </div>
          
          {videoLinks.length > 1 && (
            <div className="flex gap-2 flex-wrap items-center">
              <span className="text-sm text-gray-400">Try Another Link:</span>
              {videoLinks.map((link, idx) => (
                <button
                  key={idx}
                  onClick={() => { setCurrentVideo(link); setVideoError(null); }}
                  className={`px-3 py-1 rounded text-xs transition ${
                    currentVideo === link ? 'bg-blue-600 text-white' : 'bg-gray-700 hover:bg-gray-600 text-gray-200'
                  }`}
                >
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
