'use client';

import { useState, useEffect } from 'react';

const TMDB_API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY || '';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';
const TMDB_BACKDROP_BASE = 'https://image.tmdb.org/t/p/original';

// 🔥 WATCHLIST + LANGUAGE STORAGE
const WATCHLIST_KEY = 'vibetales-watchlist';
const LANGUAGE_KEY = 'vibetales-language';

// 🔥 TRANSLATIONS (EN + FR)
const translations = {
  en: {
    searchPlaceholder: 'Search movies or TV shows...',
    search: 'Search',
    watchNow: '▶ Watch Now',
    trending: '🔥 TRENDING THIS WEEK',
    trendingRow: '🔥 Trending This Week',
    popularMovies: '🎬 Popular Movies',
    topRated: '⭐ Top Rated',
    popularTV: '📺 Popular TV Shows',
    browseGenre: '🎭 Browse by Genre',
    myWatchlist: '♥ My Watchlist',
    backToHome: '← Back to Home',
    backToSeasons: '← Back to Seasons',
    selectSeason: 'Select a Season',
    season: 'Season',
    episodes: 'episodes',
    close: '✕ Close',
    loading: 'Loading...',
    loadingEpisodes: 'Loading episodes...',
    noResults: 'No results found.',
    emptyWatchlist: 'Your watchlist is empty. Click the ♡ on any movie to add it!',
    resultsFor: 'Results for',
    movies: 'Movies',
    addToWatchlist: 'Add to Watchlist',
    removeFromWatchlist: 'Remove from Watchlist',
    movie: 'MOVIE',
    tv: 'TV',
  },
  fr: {
    searchPlaceholder: 'Rechercher des films ou séries...',
    search: 'Rechercher',
    watchNow: '▶ Regarder',
    trending: '🔥 TENDANCES DE LA SEMAINE',
    trendingRow: '🔥 Tendances de la semaine',
    popularMovies: '🎬 Films populaires',
    topRated: '⭐ Les mieux notés',
    popularTV: '📺 Séries populaires',
    browseGenre: '🎭 Parcourir par genre',
    myWatchlist: '♥ Ma Liste',
    backToHome: '← Retour à l\'accueil',
    backToSeasons: '← Retour aux saisons',
    selectSeason: 'Sélectionner une saison',
    season: 'Saison',
    episodes: 'épisodes',
    close: '✕ Fermer',
    loading: 'Chargement...',
    loadingEpisodes: 'Chargement des épisodes...',
    noResults: 'Aucun résultat trouvé.',
    emptyWatchlist: 'Votre liste est vide. Cliquez sur ♡ pour ajouter un film !',
    resultsFor: 'Résultats pour',
    movies: 'Films',
    addToWatchlist: 'Ajouter à ma liste',
    removeFromWatchlist: 'Retirer de ma liste',
    movie: 'FILM',
    tv: 'SÉRIE',
  },
};

type WatchlistItem = {
  id: number;
  title?: string;
  name?: string;
  poster_path: string;
  media_type: 'movie' | 'tv';
  release_date?: string;
  first_air_date?: string;
};

function getWatchlist(): WatchlistItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(WATCHLIST_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveWatchlist(list: WatchlistItem[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(WATCHLIST_KEY, JSON.stringify(list));
}

type MediaItem = {
  id: number;
  title?: string;
  name?: string;
  poster_path: string;
  backdrop_path?: string;
  release_date?: string;
  first_air_date?: string;
  media_type?: 'movie' | 'tv';
  vote_average?: number;
};

type Genre = { id: number; name: string };
type Season = { id: number; season_number: number; name: string; episode_count: number };
type Episode = { id: number; episode_number: number; name: string; overview: string };
type TVDetails = { id: number; name: string; seasons: Season[] };

export default function Home() {
  // 🔥 LANGUAGE STATE
  const [language, setLanguage] = useState<'en' | 'fr'>('en');
  const t = translations[language];
  const tmdbLang = language === 'fr' ? 'fr-FR' : 'en-US';

  // Homepage state
  const [trending, setTrending] = useState<MediaItem[]>([]);
  const [popularMovies, setPopularMovies] = useState<MediaItem[]>([]);
  const [topRated, setTopRated] = useState<MediaItem[]>([]);
  const [popularTV, setPopularTV] = useState<MediaItem[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [genreMovies, setGenreMovies] = useState<MediaItem[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);

  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [showWatchlist, setShowWatchlist] = useState(false);

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [isSearchMode, setIsSearchMode] = useState(false);

  const [currentMovie, setCurrentMovie] = useState<MediaItem | null>(null);
  const [embedUrl, setEmbedUrl] = useState<string>('');

  const [tvDetails, setTvDetails] = useState<TVDetails | null>(null);
  const [selectedSeason, setSelectedSeason] = useState<number | null>(null);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [loadingEpisodes, setLoadingEpisodes] = useState(false);

  // 🔥 LOAD LANGUAGE PREFERENCE + WATCHLIST + HOMEPAGE
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedLang = localStorage.getItem(LANGUAGE_KEY) as 'en' | 'fr' | null;
      if (savedLang) setLanguage(savedLang);
    }
    setWatchlist(getWatchlist());

    const loadHomepage = async (lang: string) => {
      try {
        const [trendingRes, popularRes, topRatedRes, tvRes, genresRes] = await Promise.all([
          fetch(`https://api.themoviedb.org/3/trending/all/week?api_key=${TMDB_API_KEY}&language=${lang}`),
          fetch(`https://api.themoviedb.org/3/movie/popular?api_key=${TMDB_API_KEY}&language=${lang}`),
          fetch(`https://api.themoviedb.org/3/movie/top_rated?api_key=${TMDB_API_KEY}&language=${lang}`),
          fetch(`https://api.themoviedb.org/3/tv/popular?api_key=${TMDB_API_KEY}&language=${lang}`),
          fetch(`https://api.themoviedb.org/3/genre/movie/list?api_key=${TMDB_API_KEY}&language=${lang}`),
        ]);

        const [trendingData, popularData, topRatedData, tvData, genresData] = await Promise.all([
          trendingRes.json(),
          popularRes.json(),
          topRatedRes.json(),
          tvRes.json(),
          genresRes.json(),
        ]);

        setTrending(trendingData.results || []);
        setPopularMovies(popularData.results || []);
        setTopRated(topRatedData.results || []);
        setPopularTV(tvData.results || []);
        setGenres(genresData.genres || []);
      } catch (err) {
        console.error('Failed to load homepage:', err);
      }
    };

    loadHomepage(tmdbLang);
  }, []);

  // 🔥 LANGUAGE SWITCHER
  const handleLanguageChange = async (newLang: 'en' | 'fr') => {
    setLanguage(newLang);
    if (typeof window !== 'undefined') {
      localStorage.setItem(LANGUAGE_KEY, newLang);
    }
    // Reload homepage content in new language
    const lang = newLang === 'fr' ? 'fr-FR' : 'en-US';
    try {
      const [trendingRes, popularRes, topRatedRes, tvRes, genresRes] = await Promise.all([
        fetch(`https://api.themoviedb.org/3/trending/all/week?api_key=${TMDB_API_KEY}&language=${lang}`),
        fetch(`https://api.themoviedb.org/3/movie/popular?api_key=${TMDB_API_KEY}&language=${lang}`),
        fetch(`https://api.themoviedb.org/3/movie/top_rated?api_key=${TMDB_API_KEY}&language=${lang}`),
        fetch(`https://api.themoviedb.org/3/tv/popular?api_key=${TMDB_API_KEY}&language=${lang}`),
        fetch(`https://api.themoviedb.org/3/genre/movie/list?api_key=${TMDB_API_KEY}&language=${lang}`),
      ]);

      const [trendingData, popularData, topRatedData, tvData, genresData] = await Promise.all([
        trendingRes.json(),
        popularRes.json(),
        topRatedRes.json(),
        tvRes.json(),
        genresRes.json(),
      ]);

      setTrending(trendingData.results || []);
      setPopularMovies(popularData.results || []);
      setTopRated(topRatedData.results || []);
      setPopularTV(tvData.results || []);
      setGenres(genresData.genres || []);
    } catch (err) {
      console.error('Failed to reload in new language:', err);
    }
  };

  const isInWatchlist = (id: number) => watchlist.some((item) => item.id === id);

  const toggleWatchlist = (item: MediaItem) => {
    const newItem: WatchlistItem = {
      id: item.id,
      title: item.title,
      name: item.name,
      poster_path: item.poster_path,
      media_type: item.media_type || 'movie',
      release_date: item.release_date,
      first_air_date: item.first_air_date,
    };

    const newList = isInWatchlist(item.id)
      ? watchlist.filter((w) => w.id !== item.id)
      : [newItem, ...watchlist];

    setWatchlist(newList);
    saveWatchlist(newList);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setIsSearchMode(true);
    setShowWatchlist(false);
    setResults([]);
    setCurrentMovie(null);
    setEmbedUrl('');
    setTvDetails(null);
    setSelectedSeason(null);
    setEpisodes([]);

    try {
      const res = await fetch(
        `https://api.themoviedb.org/3/search/multi?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}&include_adult=false&language=${tmdbLang}`
      );
      const data = await res.json();
      const filtered = (data.results || []).filter(
        (item: any) => (item.media_type === 'movie' || item.media_type === 'tv') && item.poster_path
      );
      setResults(filtered.slice(0, 18));
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenreClick = async (genreId: number) => {
    setSelectedGenre(genreId);
    setIsSearchMode(true);
    setShowWatchlist(false);
    setQuery('');
    setResults([]);
    setCurrentMovie(null);
    setEmbedUrl('');
    setTvDetails(null);

    try {
      const res = await fetch(
        `https://api.themoviedb.org/3/discover/movie?api_key=${TMDB_API_KEY}&with_genres=${genreId}&sort_by=popularity.desc&language=${tmdbLang}`
      );
      const data = await res.json();
      setGenreMovies(data.results || []);
    } catch (err) {
      console.error('Failed to load genre:', err);
    }
  };

  const handleBackToHome = () => {
    setIsSearchMode(false);
    setShowWatchlist(false);
    setSelectedGenre(null);
    setGenreMovies([]);
    setResults([]);
    setQuery('');
    setCurrentMovie(null);
    setEmbedUrl('');
    setTvDetails(null);
    setSelectedSeason(null);
    setEpisodes([]);
  };

  const handleSelectResult = async (item: MediaItem) => {
    if (item.media_type === 'movie') {
      setCurrentMovie(item);
      // 🔥 Try to use embed with language hint
      setEmbedUrl(`https://multiembed.mov/?video_id=${item.id}&tmdb=1`);
      setTvDetails(null);
    } else {
      try {
        const res = await fetch(`https://api.themoviedb.org/3/tv/${item.id}?api_key=${TMDB_API_KEY}&language=${tmdbLang}`);
        const data = await res.json();
        setTvDetails({
          id: data.id,
          name: data.name,
          seasons: data.seasons.filter((s: Season) => s.season_number > 0),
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
        `https://api.themoviedb.org/3/tv/${tvDetails.id}/season/${seasonNumber}?api_key=${TMDB_API_KEY}&language=${tmdbLang}`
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

  const MovieCard = ({ item }: { item: MediaItem }) => {
    const inList = isInWatchlist(item.id);
    return (
      <div className="bg-gray-800 rounded-lg overflow-hidden border border-gray-700 group relative">
        <div
          onClick={() => handleSelectResult(item)}
          className="relative aspect-[2/3] cursor-pointer"
        >
          <img
            src={`${TMDB_IMAGE_BASE}${item.poster_path}`}
            alt={item.title || item.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <span className="text-4xl">▶</span>
          </div>
          <div className="absolute top-2 right-2 bg-blue-600 text-xs font-bold px-2 py-1 rounded">
            {item.media_type === 'tv' ? t.tv : t.movie}
          </div>
          {item.vote_average && item.vote_average > 0 && (
            <div className="absolute bottom-2 left-2 bg-black/80 text-yellow-400 text-xs font-bold px-2 py-1 rounded flex items-center gap-1">
              ★ {item.vote_average.toFixed(1)}
            </div>
          )}
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWatchlist(item);
          }}
          className={`absolute top-2 left-2 w-8 h-8 rounded-full flex items-center justify-center text-lg transition ${
            inList ? 'bg-red-600 text-white' : 'bg-black/70 text-white hover:bg-red-600'
          }`}
          title={inList ? t.removeFromWatchlist : t.addToWatchlist}
        >
          {inList ? '♥' : '♡'}
        </button>

        <div className="p-3">
          <h3 className="font-semibold text-sm line-clamp-2 group-hover:text-blue-400 transition-colors">
            {item.title || item.name}
          </h3>
          <p className="text-xs text-gray-400 mt-1">
            {(item.release_date || item.first_air_date || 'Unknown').substring(0, 4)}
          </p>
        </div>
      </div>
    );
  };

  const MovieRow = ({ title, items }: { title: string; items: MediaItem[] }) => (
    <section className="mb-10">
      <h2 className="text-xl md:text-2xl font-bold mb-4 text-gray-100">{title}</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {items.slice(0, 12).map((item) => (
          <MovieCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* 🔥 HEADER WITH LANGUAGE TOGGLE */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
          <h1
            onClick={handleBackToHome}
            className="text-3xl md:text-4xl font-bold text-blue-500 cursor-pointer hover:text-blue-400 transition"
          >
            🎬 VibeTales Stream
          </h1>

          <div className="flex gap-2 items-center flex-wrap justify-center">
            {/* 🔥 LANGUAGE TOGGLE */}
            <div className="flex bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
              <button
                onClick={() => handleLanguageChange('en')}
                className={`px-3 py-2 text-sm font-semibold transition ${
                  language === 'en' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                🇬🇧 EN
              </button>
              <button
                onClick={() => handleLanguageChange('fr')}
                className={`px-3 py-2 text-sm font-semibold transition ${
                  language === 'fr' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                🇫🇷 FR
              </button>
            </div>

            <form onSubmit={handleSearch} className="flex gap-2">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-48 md:w-80 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500 text-white"
              />
              <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded-lg font-semibold disabled:opacity-50 transition"
              >
                {loading ? '...' : t.search}
              </button>
            </form>
          </div>
        </div>

        {!isSearchMode && !tvDetails && !embedUrl && watchlist.length > 0 && (
          <button
            onClick={() => setShowWatchlist(!showWatchlist)}
            className={`mb-6 px-5 py-2 rounded-full font-semibold transition flex items-center gap-2 ${
              showWatchlist
                ? 'bg-red-600 text-white'
                : 'bg-gray-800 text-red-400 border border-red-600 hover:bg-red-600 hover:text-white'
            }`}
          >
            {t.myWatchlist} ({watchlist.length})
          </button>
        )}

        {/* Video Player */}
        {embedUrl && (
          <div className="mb-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl md:text-2xl font-bold">
                {currentMovie?.title || currentMovie?.name || tvDetails?.name}
                {selectedSeason && ` - ${t.season} ${selectedSeason}`}
              </h2>
              <button onClick={handleClose} className="text-red-400 hover:text-red-300 text-sm font-semibold">
                {t.close}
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
            {language === 'fr' && (
              <p className="text-xs text-yellow-400 mt-2 text-center">
                💡 Astuce: Certains films ont l'audio français. Cherchez les boutons de langue dans le lecteur.
              </p>
            )}
          </div>
        )}

        {/* TV Show Season Browser */}
        {tvDetails && !embedUrl && (
          <div className="mb-8 bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h2 className="text-2xl font-bold mb-4">{tvDetails.name}</h2>

            {!selectedSeason ? (
              <div>
                <h3 className="text-lg font-semibold mb-3 text-gray-300">{t.selectSeason}</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                  {tvDetails.seasons.map((season) => (
                    <button
                      key={season.id}
                      onClick={() => handleSelectSeason(season.season_number)}
                      className="bg-gray-700 hover:bg-gray-600 p-4 rounded-lg border border-gray-600 transition text-left"
                    >
                      <div className="font-semibold text-blue-400">
                        {t.season} {season.season_number}
                      </div>
                      <div className="text-sm text-gray-400 mt-1">
                        {season.episode_count} {t.episodes}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <button
                  onClick={() => {
                    setSelectedSeason(null);
                    setEpisodes([]);
                  }}
                  className="text-blue-400 hover:text-blue-300 text-sm font-semibold mb-4"
                >
                  {t.backToSeasons}
                </button>
                <h3 className="text-lg font-semibold mb-3 text-gray-300">
                  {t.season} {selectedSeason}
                </h3>

                {loadingEpisodes ? (
                  <div className="text-center text-gray-400 py-8">{t.loadingEpisodes}</div>
                ) : (
                  <div className="space-y-2 max-h-[500px] overflow-y-auto">
                    {episodes.map((episode) => (
                      <button
                        key={episode.id}
                        onClick={() => handlePlayEpisode(episode.episode_number)}
                        className="w-full bg-gray-700 hover:bg-gray-600 p-4 rounded-lg border border-gray-600 transition text-left flex justify-between items-center"
                      >
                        <div className="flex-1">
                          <div className="font-semibold">
                            E{episode.episode_number}: {episode.name}
                          </div>
                          {episode.overview && (
                            <div className="text-sm text-gray-400 mt-1 line-clamp-2">{episode.overview}</div>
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

        {/* Watchlist View */}
        {showWatchlist && !tvDetails && !embedUrl && (
          <div className="mb-10">
            <button onClick={() => setShowWatchlist(false)} className="text-blue-400 hover:text-blue-300 text-sm font-semibold mb-4">
              {t.backToHome}
            </button>
            <h2 className="text-2xl font-bold mb-4">{t.myWatchlist}</h2>
            {watchlist.length === 0 ? (
              <div className="text-center text-gray-400 py-12">{t.emptyWatchlist}</div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {watchlist.map((item) => (
                  <MovieCard key={item.id} item={item as MediaItem} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Search Mode */}
        {isSearchMode && !tvDetails && !embedUrl && !showWatchlist && (
          <div>
            <button onClick={handleBackToHome} className="text-blue-400 hover:text-blue-300 text-sm font-semibold mb-4">
              {t.backToHome}
            </button>

            {selectedGenre && (
              <h2 className="text-2xl font-bold mb-4">
                {genres.find((g) => g.id === selectedGenre)?.name} {t.movies}
              </h2>
            )}

            {query && (
              <h2 className="text-2xl font-bold mb-4">
                {loading ? t.loading : `${t.resultsFor} "${query}"`}
              </h2>
            )}

            {loading ? (
              <div className="text-center text-gray-400 py-12">{t.loading}</div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {(query ? results : genreMovies).map((item) => (
                  <MovieCard key={item.id} item={item} />
                ))}
              </div>
            )}

            {(query ? results : genreMovies).length === 0 && !loading && (
              <div className="text-center text-gray-400 py-12">{t.noResults}</div>
            )}
          </div>
        )}

        {/* Homepage */}
        {!isSearchMode && !tvDetails && !embedUrl && !showWatchlist && (
          <>
            {trending[0]?.backdrop_path && (
              <div className="relative h-[40vh] md:h-[60vh] rounded-xl overflow-hidden mb-10">
                <img
                  src={`${TMDB_BACKDROP_BASE}${trending[0].backdrop_path}`}
                  alt={trending[0].title || trending[0].name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/60 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
                  <div className="text-sm text-blue-400 font-semibold mb-2">{t.trending}</div>
                  <h2 className="text-3xl md:text-5xl font-bold mb-3">
                    {trending[0].title || trending[0].name}
                  </h2>
                  <button
                    onClick={() => handleSelectResult(trending[0])}
                    className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-semibold transition inline-flex items-center gap-2"
                  >
                    {t.watchNow}
                  </button>
                </div>
              </div>
            )}

            <section className="mb-10">
              <h2 className="text-xl md:text-2xl font-bold mb-4 text-gray-100">{t.browseGenre}</h2>
              <div className="flex flex-wrap gap-2">
                {genres.slice(0, 18).map((genre) => (
                  <button
                    key={genre.id}
                    onClick={() => handleGenreClick(genre.id)}
                    className="bg-gray-800 hover:bg-blue-600 border border-gray-700 hover:border-blue-500 px-4 py-2 rounded-full text-sm font-medium transition"
                  >
                    {genre.name}
                  </button>
                ))}
              </div>
            </section>

            <MovieRow title={t.trendingRow} items={trending} />
            <MovieRow title={t.popularMovies} items={popularMovies} />
            <MovieRow title={t.topRated} items={topRated} />
            <MovieRow title={t.popularTV} items={popularTV} />
          </>
        )}
      </div>
    </div>
  );
}
