'use client';

import { useState, useEffect } from 'react';

const LANGUAGE_KEY = 'bibliotheque-language';
const LIBRARY_KEY = 'bibliotheque-library';

const translations = {
  en: {
    title: '📚 VibeTales Library',
    subtitle: 'Modern books & African stories — download once, read offline forever',
    searchPlaceholder: 'Search modern books...',
    search: 'Search',
    featuredAfrican: '🌍 Featured African Stories',
    modernBooks: '📖 Modern Books',
    myLibrary: '📖 My Library',
    downloadPdf: '⬇ Download PDF',
    readOnline: '📖 Read Online',
    noDownload: '❌ No Download Available',
    pages: 'pages',
    language: 'Language',
    published: 'Published',
    addToLibrary: 'Add to My Library',
    removeFromLibrary: 'Remove from Library',
    backToHome: '← Back to Home',
    noResults: 'No books found. Try a different search.',
    emptyLibrary: 'Your library is empty. Start adding books!',
    loading: 'Searching...',
    free: 'FREE',
    authors: 'Authors',
    downloadHint: '💡 Download once, read offline. Saves your data!',
    startReading: 'Start by searching for a book above',
    tip1: 'Try: "Mongo Beti", "Camus", "children stories french"',
  },
  fr: {
    title: '📚 Bibliothèque VibeTales',
    subtitle: 'Livres modernes & histoires africaines — téléchargez une fois, lisez hors ligne',
    searchPlaceholder: 'Rechercher des livres modernes...',
    search: 'Rechercher',
    featuredAfrican: '🌍 Contes Africains Sélectionnés',
    modernBooks: '📖 Livres Modernes',
    myLibrary: '📖 Ma Bibliothèque',
    downloadPdf: '⬇ Télécharger PDF',
    readOnline: '📖 Lire en Ligne',
    noDownload: '❌ Pas de Téléchargement',
    pages: 'pages',
    language: 'Langue',
    published: 'Publié',
    addToLibrary: 'Ajouter à ma bibliothèque',
    removeFromLibrary: 'Retirer de ma bibliothèque',
    backToHome: '← Retour à l\'accueil',
    noResults: 'Aucun livre trouvé. Essayez une autre recherche.',
    emptyLibrary: 'Votre bibliothèque est vide. Commencez à ajouter des livres !',
    loading: 'Recherche...',
    free: 'GRATUIT',
    authors: 'Auteurs',
    downloadHint: '💡 Téléchargez une fois, lisez hors ligne. Économise vos données !',
    startReading: 'Commencez par rechercher un livre ci-dessus',
    tip1: 'Essayez: "Mongo Beti", "Camus", "contes enfants français"',
  },
};

// 🔥 CURATED AFRICAN STORIES (Creative Commons, Modern, Colorful)
// These are hand-picked modern African stories. Add more by pasting URLs from africanstorybook.org
const curatedAfricanStories = [
  {
    id: 'african-1',
    title: 'Pourquoi les moustiques bourdonnent',
    titleEn: 'Why Mosquitoes Buzz',
    author: 'African Storybook',
    cover: 'https://www.africanstorybook.org/sites/default/files/styles/storybook_cover/public/0022_0.jpg',
    pdfUrl: 'https://www.africanstorybook.org/reader?story=22',
    language: 'fr',
    pages: 12,
    year: 2015,
    description: 'Un conte africain traditionnel sur l\'origine des moustiques.',
    descriptionEn: 'A traditional African tale about the origin of mosquitoes.',
    ageRange: '5-8 ans',
  },
  {
    id: 'african-2',
    title: 'La petite fille et l\'hippopotame',
    titleEn: 'The Little Girl and the Hippo',
    author: 'African Storybook',
    cover: 'https://www.africanstorybook.org/sites/default/files/styles/storybook_cover/public/0091_0.jpg',
    pdfUrl: 'https://www.africanstorybook.org/reader?story=91',
    language: 'fr',
    pages: 16,
    year: 2016,
    description: 'Une histoire d\'amitié entre une petite fille et un hippopotame.',
    descriptionEn: 'A story of friendship between a little girl and a hippopotamus.',
    ageRange: '6-10 ans',
  },
  {
    id: 'african-3',
    title: 'L\'arbre à palabres',
    titleEn: 'The Palaver Tree',
    author: 'African Storybook',
    cover: 'https://www.africanstorybook.org/sites/default/files/styles/storybook_cover/public/0156_0.jpg',
    pdfUrl: 'https://www.africanstorybook.org/reader?story=156',
    language: 'fr',
    pages: 14,
    year: 2017,
    description: 'Un conte sur la sagesse traditionnelle africaine.',
    descriptionEn: 'A tale about traditional African wisdom.',
    ageRange: '8-12 ans',
  },
  {
    id: 'african-4',
    title: 'Le lièvre et la tortue',
    titleEn: 'The Hare and the Tortoise',
    author: 'African Storybook',
    cover: 'https://www.africanstorybook.org/sites/default/files/styles/storybook_cover/public/0045_0.jpg',
    pdfUrl: 'https://www.africanstorybook.org/reader?story=45',
    language: 'fr',
    pages: 10,
    year: 2014,
    description: 'La version africaine du célèbre conte.',
    descriptionEn: 'The African version of the famous tale.',
    ageRange: '4-7 ans',
  },
  {
    id: 'african-5',
    title: 'L\'enfant et la rivière',
    titleEn: 'The Child and the River',
    author: 'African Storybook',
    cover: 'https://www.africanstorybook.org/sites/default/files/styles/storybook_cover/public/0234_0.jpg',
    pdfUrl: 'https://www.africanstorybook.org/reader?story=234',
    language: 'fr',
    pages: 18,
    year: 2018,
    description: 'Une aventure le long d\'une rivière africaine.',
    descriptionEn: 'An adventure along an African river.',
    ageRange: '7-11 ans',
  },
  {
    id: 'african-6',
    title: 'Le lion généreux',
    titleEn: 'The Generous Lion',
    author: 'African Storybook',
    cover: 'https://www.africanstorybook.org/sites/default/files/styles/storybook_cover/public/0178_0.jpg',
    pdfUrl: 'https://www.africanstorybook.org/reader?story=178',
    language: 'fr',
    pages: 12,
    year: 2016,
    description: 'Un lion apprend la valeur du partage.',
    descriptionEn: 'A lion learns the value of sharing.',
    ageRange: '5-9 ans',
  },
];

type ModernBook = {
  key: string;
  title: string;
  author_names?: string[];
  cover_i?: number;
  first_publish_year?: number;
  language?: string[];
  subject?: string[];
  number_of_pages_median?: number;
  has_fulltext?: boolean;
  ia?: string[];
};

type BookDetails = {
  title: string;
  authors: string[];
  coverUrl: string;
  description: string;
  pages: number;
  year: number;
  languages: string[];
  pdfUrl: string | null;
  readUrl: string | null;
  isCurated?: boolean;
  descriptionFr?: string;
  descriptionEn?: string;
  ageRange?: string;
};

function getLibrary(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(LIBRARY_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveLibrary(list: string[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(LIBRARY_KEY, JSON.stringify(list));
}

export default function LibraryPage() {
  const [language, setLanguage] = useState<'en' | 'fr'>('fr');
  const t = translations[language];

  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<ModernBook[]>([]);
  const [loading, setLoading] = useState(false);
  const [showMyLibrary, setShowMyLibrary] = useState(false);
  const [library, setLibrary] = useState<string[]>([]);
  const [selectedBook, setSelectedBook] = useState<BookDetails | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedLang = localStorage.getItem(LANGUAGE_KEY) as 'en' | 'fr' | null;
      if (savedLang) setLanguage(savedLang);
      setLibrary(getLibrary());
    }
  }, []);

  const handleLanguageChange = (newLang: 'en' | 'fr') => {
    setLanguage(newLang);
    if (typeof window !== 'undefined') {
      localStorage.setItem(LANGUAGE_KEY, newLang);
    }
  };

  // 🔥 SEARCH MODERN BOOKS ONLY (filtered to exclude old junk)
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setLoading(true);
    setResults([]);
    setSelectedBook(null);
    setShowMyLibrary(false);

    try {
      // 🔥 CRITICAL FILTERS: Only modern books (after 1950), with covers, downloadable
      const res = await fetch(
        `https://openlibrary.org/search.json?q=${encodeURIComponent(searchQuery)}&limit=24&has_fulltext=true&first_publish_year=[1950 TO *]&sort=readinglog`
      );
      const data = await res.json();
      // Additional client-side filter: only books with covers
      const filtered = (data.docs || []).filter((b: ModernBook) => b.cover_i);
      setResults(filtered);
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setLoading(false);
    }
  };

  // 🔥 HANDLE CURATED AFRICAN STORY
  const handleSelectCurated = (story: typeof curatedAfricanStories[0]) => {
    setSelectedBook({
      title: language === 'fr' ? story.title : story.titleEn,
      authors: [story.author],
      coverUrl: story.cover,
      description: language === 'fr' ? story.description : story.descriptionEn,
      descriptionFr: story.description,
      descriptionEn: story.descriptionEn,
      pages: story.pages,
      year: story.year,
      languages: [story.language],
      pdfUrl: story.pdfUrl,
      readUrl: story.pdfUrl,
      isCurated: true,
      ageRange: story.ageRange,
    });
  };

  // 🔥 HANDLE MODERN BOOK FROM OPEN LIBRARY
  const handleSelectModern = async (book: ModernBook) => {
    setLoadingDetails(true);
    setSelectedBook(null);

    try {
      const workRes = await fetch(`https://openlibrary.org${book.key}.json`);
      const workData = await workRes.json();

      let description = '';
      if (workData.description) {
        description = typeof workData.description === 'string'
          ? workData.description
          : workData.description.value || '';
      }

      let pdfUrl: string | null = null;
      let readUrl: string | null = null;

      if (book.ia && book.ia.length > 0) {
        const iaId = book.ia[0];
        pdfUrl = `https://archive.org/download/${iaId}/${iaId}.pdf`;
        readUrl = `https://archive.org/details/${iaId}`;
      }

      const coverUrl = book.cover_i
        ? `https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg`
        : 'https://placehold.co/300x400/1e40af/ffffff?text=No+Cover';

      setSelectedBook({
        title: book.title,
        authors: book.author_names || [],
        coverUrl,
        description,
        pages: book.number_of_pages_median || 0,
        year: book.first_publish_year || 0,
        languages: book.language || [],
        pdfUrl,
        readUrl,
      });
    } catch (err) {
      console.error('Failed to load book details:', err);
    } finally {
      setLoadingDetails(false);
    }
  };

  const isInLibrary = (id: string) => library.includes(id);

  const toggleLibrary = (id: string) => {
    const newLibrary = isInLibrary(id)
      ? library.filter((k) => k !== id)
      : [...library, id];
    setLibrary(newLibrary);
    saveLibrary(newLibrary);
  };

  // 🔥 CURATED AFRICAN STORY CARD (Colorful, Modern)
  const CuratedCard = ({ story }: { story: typeof curatedAfricanStories[0] }) => {
    const inLib = isInLibrary(story.id);
    const title = language === 'fr' ? story.title : story.titleEn;

    return (
      <div className="bg-gradient-to-br from-orange-900/40 to-amber-900/40 rounded-lg overflow-hidden border-2 border-amber-600/50 group relative hover:scale-105 transition-transform duration-300">
        <div
          onClick={() => handleSelectCurated(story)}
          className="relative aspect-[2/3] cursor-pointer"
        >
          <img
            src={story.cover}
            alt={title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <span className="text-4xl">📖</span>
          </div>
          <div className="absolute top-2 right-2 bg-green-600 text-xs font-bold px-2 py-1 rounded">
            {t.free}
          </div>
          <div className="absolute bottom-2 left-2 bg-amber-600 text-xs font-bold px-2 py-1 rounded">
            🌍 {story.ageRange}
          </div>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleLibrary(story.id);
          }}
          className={`absolute top-2 left-2 w-8 h-8 rounded-full flex items-center justify-center text-lg transition ${
            inLib ? 'bg-red-600 text-white' : 'bg-black/70 text-white hover:bg-red-600'
          }`}
        >
          {inLib ? '♥' : '♡'}
        </button>

        <div className="p-3">
          <h3 className="font-semibold text-sm line-clamp-2 group-hover:text-amber-400 transition-colors">
            {title}
          </h3>
          <p className="text-xs text-amber-300 mt-1">{story.author}</p>
          <p className="text-xs text-gray-400 mt-1">
            {story.pages} {t.pages} • {story.language.toUpperCase()}
          </p>
        </div>
      </div>
    );
  };

  // 🔥 MODERN BOOK CARD
  const ModernCard = ({ book }: { book: ModernBook }) => {
    const inLib = isInLibrary(book.key);
    const coverUrl = book.cover_i
      ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
      : 'https://placehold.co/200x300/1e40af/ffffff?text=No+Cover';

    return (
      <div className="bg-gray-800 rounded-lg overflow-hidden border border-gray-700 group relative hover:scale-105 transition-transform duration-300">
        <div
          onClick={() => handleSelectModern(book)}
          className="relative aspect-[2/3] cursor-pointer"
        >
          <img
            src={coverUrl}
            alt={book.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <span className="text-4xl">📖</span>
          </div>
          <div className="absolute top-2 right-2 bg-green-600 text-xs font-bold px-2 py-1 rounded">
            {t.free}
          </div>
          {book.has_fulltext && (
            <div className="absolute bottom-2 left-2 bg-black/80 text-blue-400 text-xs font-bold px-2 py-1 rounded">
              ⬇ PDF
            </div>
          )}
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleLibrary(book.key);
          }}
          className={`absolute top-2 left-2 w-8 h-8 rounded-full flex items-center justify-center text-lg transition ${
            inLib ? 'bg-red-600 text-white' : 'bg-black/70 text-white hover:bg-red-600'
          }`}
        >
          {inLib ? '♥' : '♡'}
        </button>

        <div className="p-3">
          <h3 className="font-semibold text-sm line-clamp-2 group-hover:text-blue-400 transition-colors">
            {book.title}
          </h3>
          <p className="text-xs text-gray-400 mt-1 line-clamp-1">
            {book.author_names?.join(', ') || 'Unknown'}
          </p>
          <p className="text-xs text-gray-500 mt-1">{book.first_publish_year || '?'}</p>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
          <h1
            onClick={() => {
              setShowMyLibrary(false);
              setSelectedBook(null);
              setResults([]);
              setSearchQuery('');
            }}
            className="text-3xl md:text-4xl font-bold text-blue-500 cursor-pointer hover:text-blue-400 transition"
          >
            {t.title}
          </h1>

          <div className="flex gap-2 items-center flex-wrap justify-center">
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
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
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

        <p className="text-center text-gray-400 mb-6 text-sm">{t.subtitle}</p>

        {/* My Library Button */}
        {library.length > 0 && !selectedBook && (
          <button
            onClick={() => setShowMyLibrary(!showMyLibrary)}
            className={`mb-6 px-5 py-2 rounded-full font-semibold transition flex items-center gap-2 ${
              showMyLibrary
                ? 'bg-red-600 text-white'
                : 'bg-gray-800 text-red-400 border border-red-600 hover:bg-red-600 hover:text-white'
            }`}
          >
            {t.myLibrary} ({library.length})
          </button>
        )}

        {/* Book Details View */}
        {selectedBook && (
          <div className="mb-8 bg-gray-800 rounded-lg p-6 border border-gray-700">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-2xl font-bold mb-2">{selectedBook.title}</h2>
                <p className="text-gray-400">
                  {t.authors}: {selectedBook.authors.join(', ')}
                </p>
              </div>
              <button
                onClick={() => setSelectedBook(null)}
                className="text-red-400 hover:text-red-300 text-sm font-semibold"
              >
                ✕ {t.backToHome}
              </button>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <img
                  src={selectedBook.coverUrl}
                  alt={selectedBook.title}
                  className="w-full rounded-lg shadow-lg"
                />
              </div>
              <div className="md:col-span-2">
                <p className="text-gray-300 mb-4">{selectedBook.description}</p>

                <div className="flex flex-wrap gap-3 mb-4">
                  {selectedBook.pages > 0 && (
                    <div className="bg-gray-700 px-4 py-2 rounded-lg">
                      <div className="text-xs text-gray-400">{t.pages}</div>
                      <div className="font-bold">{selectedBook.pages}</div>
                    </div>
                  )}
                  {selectedBook.year > 0 && (
                    <div className="bg-gray-700 px-4 py-2 rounded-lg">
                      <div className="text-xs text-gray-400">{t.published}</div>
                      <div className="font-bold">{selectedBook.year}</div>
                    </div>
                  )}
                  {selectedBook.ageRange && (
                    <div className="bg-amber-700 px-4 py-2 rounded-lg">
                      <div className="text-xs text-amber-200">Âge / Age</div>
                      <div className="font-bold">{selectedBook.ageRange}</div>
                    </div>
                  )}
                </div>

                {/* Download Section */}
                <div className="bg-blue-900/30 border border-blue-700 rounded-lg p-4 mb-4">
                  <p className="text-sm text-blue-300 mb-3">{t.downloadHint}</p>
                  <div className="flex flex-wrap gap-3">
                    {selectedBook.pdfUrl && (
                      <a
                        href={selectedBook.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-green-600 hover:bg-green-700 px-5 py-3 rounded-lg font-semibold transition flex items-center gap-2"
                      >
                        {t.downloadPdf}
                      </a>
                    )}
                    {selectedBook.readUrl && (
                      <a
                        href={selectedBook.readUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-gray-700 hover:bg-gray-600 px-5 py-3 rounded-lg font-semibold transition flex items-center gap-2"
                      >
                        {t.readOnline}
                      </a>
                    )}
                    {!selectedBook.pdfUrl && !selectedBook.readUrl && (
                      <div className="text-yellow-400 text-sm">{t.noDownload}</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {loadingDetails && (
          <div className="text-center text-gray-400 py-12 animate-pulse">{t.loading}</div>
        )}

        {/* My Library View */}
        {showMyLibrary && !selectedBook && (
          <div>
            <button
              onClick={() => setShowMyLibrary(false)}
              className="text-blue-400 hover:text-blue-300 text-sm font-semibold mb-4"
            >
              {t.backToHome}
            </button>
            <h2 className="text-2xl font-bold mb-4">{t.myLibrary}</h2>
            {library.length === 0 ? (
              <div className="text-center text-gray-400 py-12">{t.emptyLibrary}</div>
            ) : (
              <div className="text-center text-gray-400 py-12">
                <p>{library.length} books saved. Click any to view details.</p>
              </div>
            )}
          </div>
        )}

        {/* Main Content: Curated + Search */}
        {!showMyLibrary && !selectedBook && !loadingDetails && (
          <>
            {/* 🔥 FEATURED AFRICAN STORIES (Colorful, Modern, Culturally Relevant) */}
            <section className="mb-12">
              <h2 className="text-2xl font-bold mb-4">{t.featuredAfrican}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {curatedAfricanStories.map((story) => (
                  <CuratedCard key={story.id} story={story} />
                ))}
              </div>
            </section>

            {/* Modern Books Search Results */}
            {results.length > 0 && (
              <section className="mb-12">
                <h2 className="text-2xl font-bold mb-4">{t.modernBooks}</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {results.map((book) => (
                    <ModernCard key={book.key} book={book} />
                  ))}
                </div>
              </section>
            )}

            {/* Empty State */}
            {results.length === 0 && !loading && (
              <div className="text-center text-gray-400 py-12">
                <p className="text-xl mb-2">👆 {t.startReading}</p>
                <p className="text-sm">{t.tip1}</p>
              </div>
            )}

            {loading && (
              <div className="text-center text-gray-400 py-12 animate-pulse">{t.loading}</div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
