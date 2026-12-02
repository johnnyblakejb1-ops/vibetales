'use client';

import { useState } from 'react';

const TMDB_API_KEY = '4301c536f075b57d5b811257e4acc4fd'; // 🔥 REPLACE WITH YOUR ACTUAL KEY
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';

type SearchResult = {
  id: number;
  title?: string;
  name?: string;
  poster_path: string;
  release_date?: string;
  first_air_date?: string;
  media_type: 'movie' | 'tv';
};

type Season = {
  id: number;
  season_number: number;
  name: string;
  episode_count: number;
  poster_path: string | null;
};

type Episode = {
  id: number;
  episode_number: number;
  name: string;
  overview: string;
  still_path: string | null;
};

type TVDetails = {
  id: number;
  name: string;
  seasons: Season[];
};

export default function Home() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Movie player state
  const [currentMovie, setCurrentMovie] = useState<SearchResult | null>(null);
  const [embedUrl, setEmbedUrl] = useState<string>('');
  
  // TV show browser state
  const [tvDetails, setTvDetails] = useState<TVDetails | null>(null);
  const [selectedSeason, setSelectedSeason] = useState<number | null>(null);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [loadingEpisodes, setLoadingEpisodes] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    
    setLoading(true);
    setResults([]);
    setCurrentMovie(null);
    setEmbedUrl('');
    setTvDetails(null);
    setSelectedSeason(null);
    setEpisodes([]);

    try {
      const res = await fetch(
        `https://api.themoviedb.org/3/search/multi?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}&include_adult=false`
      );
      const data = await res.json();
      
      const filtered = (data.results || []).filter(
        (item: any) => (item.media_type === 'movie' || item.media_type === 'tv') && item.poster_path
      );
      
      setResults(filtered.slice(0, 12));
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectResult = async (item: SearchResult) => {
    if (item.media_type === 'movie') {
      // For movies, just play directly
      setCurrentMovie(item);
      setEmbedUrl(`https://multiembed.mov/?video_id=${item.id}&tmdb=1`);
      setTvDetails(null);
    } else {
      // For TV shows, fetch season details
      try {
        const res = await fetch(
          `https://api.themoviedb.org/3/tv/${item.id}?api_key=${TMDB_API_KEY}`
        );
        const data = await res.json();
        
        setTvDetails({
          id: data.id,
          name: data.name,
          seasons: data.seasons.filter((s: Season) => s.season_number > 0) // Filter out specials
        });
        setCurrentMovie(null);
        setEmbedUrl('');
        setSelectedSeason(null);
        setEpisodes([]);
      } catch (err) {
        console.error('Failed to fetch TV details:', err);
      }
    }
  };

  const handleSelectSeason = async (seasonNumber: number) => {
    if (!tvDetails) return;
    
    setSelectedSeason(seasonNumber);
    setLoadingEpisodes(true);
    setEpisodes([]);

    try {
      const res = await fetch(
        `https://api.themoviedb.org/3/tv/${tvDetails.id}/season/${seasonNumber}?api_key=${TMDB_API_KEY}`
      );
      const data = await res.json();
      setEpisodes(data.episodes || []);
    } catch (err) {
      console.error('Failed to fetch episodes:', err);
    } finally {
      setLoadingEpisodes(false);
    }
  };

  const handlePlayEpisode = (episodeNumber: number) => {
    if (!tvDetails || !selectedSeason) return;
    setEmbedUrl(`https://multiembed.mov/?video_id=${tvDetails.id}&tmdb=1&s=${selectedSeason}&e=${episodeNumber}`);
  };

  const handleClose = () => {
    setCurrentMovie(null);
    setEmbedUrl('');
    setTvDetails(null);
    setSelectedSeason(null);
    setEpisodes([]);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 md:p-8">
      <h1 className="text-3xl md:text-4xl font-bold mb-6 text-center text-blue-500">
        🎬 VibeTales Stream
      </h1>
      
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
      {embedUrl && (
        <div className="max-w-4xl mx-auto mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl md:text-2xl font-bold">
              {currentMovie?.title || currentMovie?.name || tvDetails?.name}
              {selectedSeason && ` - S${selectedSeason}`}
            </h2>
            <button 
              onClick={handleClose}
              className="text-red-400 hover:text-red-300 text-sm font-semibold"
            >
              ✕ Close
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
        </div>
      )}

      {/* TV Show Season Browser */}
      {tvDetails && !embedUrl && (
        <div className="max-w-4xl mx-auto mb-8">
          <h2 className="text-2xl font-bold mb-4">{tvDetails.name}</h2>
          
          {!selectedSeason ? (
            // Show seasons
            <div>
              <h3 className="text-lg font-semibold mb-3 text-gray-300">Select a Season</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {tvDetails.seasons.map((season) => (
                  <button
                    key={season.id}
                    onClick={() => handleSelectSeason(season.season_number)}
                    className="bg-gray-800 hover:bg-gray-700 p-4 rounded-lg border border-gray-700 transition text-left"
                  >
                    <div className="font-semibold text-blue-400">Season {season.season_number}</div>
                    <div className="text-sm text-gray-400 mt-1">{season.episode_count} episodes</div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            // Show episodes
            <div>
              <button
                onClick={() => { setSelectedSeason(null); setEpisodes([]); }}
                className="text-blue-400 hover:text-blue-300 text-sm font-semibold mb-4"
              >
                ← Back to Seasons
              </button>
              <h3 className="text-lg font-semibold mb-3 text-gray-300">Season {selectedSeason} Episodes</h3>
              
              {loadingEpisodes ? (
                <div className="text-center text-gray-400 py-8">Loading episodes...</div>
              ) : (
                <div className="space-y-2">
                  {episodes.map((episode) => (
                    <button
                      key={episode.id}
                      onClick={() => handlePlayEpisode(episode.episode_number)}
                      className="w-full bg-gray-800 hover:bg-gray-700 p-4 rounded-lg border border-gray-700 transition text-left flex justify-between items-center"
                    >
                      <div className="flex-1">
                        <div className="font-semibold">
                          Episode {episode.episode_number}: {episode.name}
                        </div>
                        {episode.overview && (
                          <div className="text-sm text-gray-400 mt-1 line-clamp-2">
                            {episode.overview}
                          </div>
                        )}
                      </div>
                      <div className="text-blue-400 text-2xl ml-4">▶</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Search Results Grid */}
      <div className="max-w-6xl mx-auto">
        {loading ? (
          <div className="text-center text-xl text-gray-400 animate-pulse mt-12">Loading results...</div>
        ) : results.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {results.map((item) => (
              <div 
                key={item.id} 
                onClick={() => handleSelectResult(item)}
                className="bg-gray-800 rounded-lg overflow-hidden cursor-pointer hover:scale-105 transition-transform duration-300 border border-gray-700 group"
              >
                <div className="relative aspect-[2/3]">
                  <img 
                    src={`${TMDB_IMAGE_BASE}${item.poster_path}`} 
                    alt={item.title || item.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="text-4xl">▶</span>
                  </div>
                  <div className="absolute top-2 right-2 bg-blue-600 text-xs font-bold px-2 py-1 rounded">
                    {item.media_type === 'movie' ? 'MOVIE' : 'TV'}
                  </div>
                </div>
                <div className="p-3">
                  <h3 className="font-semibold text-sm line-clamp-2 group-hover:text-blue-400 transition-colors">
                    {item.title || item.name}
                  </h3>
                  <p className="text-xs text-gray-400 mt-1">
                    {(item.release_date || item.first_air_date || 'Unknown').substring(0, 4)}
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
