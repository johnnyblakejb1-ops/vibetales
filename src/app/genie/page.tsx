'use client';

import { useState } from 'react';

// 🔥 REPLACE THIS WITH YOUR ACTUAL TMDB API KEY
const TMDB_API_KEY = '4301c536f075b57d5b811257e4acc4fd'; 
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';

type MovieResult = {
  id: number;
  title: string;
  poster_path: string;
  release_date: string;
  media_type: 'movie' | 'tv';
};

export default function Home() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<MovieResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentMovie, setCurrentMovie] = useState<MovieResult | null>(null);
  const [embedUrl, setEmbedUrl] = useState<string>('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    
    setLoading(true);
    setResults([]);
    setCurrentMovie(null);
    setEmbedUrl('');

    try {
      // Search both movies and TV shows
      const res = await fetch(
        `https://api.themoviedb.org/3/search/multi?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}&include_adult=false`
      );
      const data = await res.json();
      
      // Filter out people and keep only movies/TV shows with posters
      const filtered = (data.results || []).filter(
        (item: any) => (item.media_type === 'movie' || item.media_type === 'tv') && item.poster_path
      );
      
      setResults(filtered.slice(0, 12)); // Top 12 results
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleWatch = (movie: MovieResult) => {
    setCurrentMovie(movie);
    
    // 🔥 THE UNBLOCKABLE EMBED URL
    // We use multiembed.mov or vidsrc.to, which handle all the proxying for us.
    if (movie.media_type === 'movie') {
      setEmbedUrl(`https://multiembed.mov/?video_id=${movie.id}&tmdb=1`);
      // Alternative: `https://vidsrc.to/embed/movie/${movie.id}`
    } else {
      // For TV shows, default to Season 1, Episode 1
      setEmbedUrl(`https://multiembed.mov/?video_id=${movie.id}&tmdb=1&s=1&e=1`);
      // Alternative: `https://vidsrc.to/embed/tv/${movie.id}/1/1`
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 md:p-8">
      <h1 className="text-3xl md:text-4xl font-bold mb-6 text-center text-blue-500">
        🎬 VibeTales Stream
      </h1>
      <p className="text-center text-gray-400 mb-8 text-sm">
        Powered by TMDB & Unblockable Embed APIs (No more IP blocks!)
      </p>
      
      {/* Search Bar */}
      <form onSubmit={handleSearch} className="max-w-2xl mx-auto flex gap-2 mb-8">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search any movie or TV show..."
          className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500 text-white"
        />
        <button 
          type="submit" 
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-semibold disabled:opacity-50 transition"
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {/* Video Player Section */}
      {currentMovie && embedUrl && (
        <div className="max-w-4xl mx-auto mb-12">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold">{currentMovie.title}</h2>
            <button 
              onClick={() => { setCurrentMovie(null); setEmbedUrl(''); }}
              className="text-red-400 hover:text-red-300 text-sm font-semibold"
            >
              ✕ Close Player
            </button>
          </div>
          <div className="aspect-video bg-black rounded-lg overflow-hidden border border-gray-700 shadow-2xl">
            <iframe
              key={embedUrl}
              src={embedUrl}
              className="w-full h-full"
              allowFullScreen
              allow="autoplay; fullscreen; picture-in-picture"
            />
          </div>
          <p className="text-center text-gray-500 text-xs mt-2">
            If the video doesn't load, the embed provider might be temporarily down. Try searching for another title.
          </p>
        </div>
      )}

      {/* Results Grid */}
      <div className="max-w-6xl mx-auto">
        {loading ? (
          <div className="text-center text-xl text-gray-400 animate-pulse mt-12">Loading results...</div>
        ) : results.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {results.map((movie) => (
              <div 
                key={movie.id} 
                onClick={() => handleWatch(movie)}
                className="bg-gray-800 rounded-lg overflow-hidden cursor-pointer hover:scale-105 transition-transform duration-300 border border-gray-700 group"
              >
                <div className="relative aspect-[2/3]">
                  <img 
                    src={`${TMDB_IMAGE_BASE}${movie.poster_path}`} 
                    alt={movie.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="text-4xl">▶</span>
                  </div>
                  <div className="absolute top-2 right-2 bg-blue-600 text-xs font-bold px-2 py-1 rounded">
                    {movie.media_type === 'movie' ? 'MOVIE' : 'TV'}
                  </div>
                </div>
                <div className="p-3">
                  <h3 className="font-semibold text-sm line-clamp-2 group-hover:text-blue-400 transition-colors">
                    {movie.title || movie.name}
                  </h3>
                  <p className="text-xs text-gray-400 mt-1">
                    {(movie.release_date || 'Unknown').substring(0, 4)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          !loading && query && (
            <div className="text-center text-gray-400 mt-12">No results found. Try a different search term.</div>
          )
        )}
      </div>
    </div>
  );
}
