'use client';

import { useState, useEffect, useRef } from 'react';

const LANGUAGE_KEY = 'bibliotheque-language';
const UPLOADS_KEY = 'bibliotheque-uploads';

// IndexedDB setup
const DB_NAME = 'BibliothequeDB';
const STORE_NAME = 'pdfs';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
  });
}

async function savePDFToDB(id: string, file: File, metadata: any): Promise<void> {
  const db = await openDB();
  const transaction = db.transaction([STORE_NAME], 'readwrite');
  const store = transaction.objectStore(STORE_NAME);
  const arrayBuffer = await file.arrayBuffer();
  const pdfData = { id, file: arrayBuffer, fileName: file.name, fileSize: file.size, mimeType: file.type, uploadDate: new Date().toISOString(), ...metadata };
  store.put(pdfData);
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

async function getAllPDFsFromDB(): Promise<any[]> {
  const db = await openDB();
  const transaction = db.transaction([STORE_NAME], 'readonly');
  const store = transaction.objectStore(STORE_NAME);
  const request = store.getAll();
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function deletePDFFromDB(id: string): Promise<void> {
  const db = await openDB();
  const transaction = db.transaction([STORE_NAME], 'readwrite');
  const store = transaction.objectStore(STORE_NAME);
  store.delete(id);
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

const translations = {
  en: {
    title: '📚 VibeTales Library',
    subtitle: 'Modern books, African stories, and your own uploads — all in one place',
    searchPlaceholder: 'Search modern books (e.g., "Mongo Beti", "Camus")...',
    search: 'Search',
    featuredSection: '🌍 Featured African Stories',
    modernBooks: '📖 Modern Books',
    myUploads: '📤 My Uploads',
    uploadButton: '📤 Upload PDF',
    download: '⬇ Download',
    read: '📖 Read Online',
    delete: '🗑 Delete',
    noUploads: 'No uploads yet. Click the button above to add your first PDF!',
    uploading: 'Uploading...',
    uploadSuccess: '✓ Upload successful!',
    fileName: 'File',
    fileSize: 'Size',
    uploadDate: 'Uploaded',
    pages: 'pages',
    confirmDelete: 'Are you sure you want to delete this book?',
    backToHome: '← Back to Library',
    tip: '💡 Upload once, read offline forever. Saves your data!',
    noResults: 'No books found. Try a different search.',
    startSearch: 'Start by searching for a book above',
    searchTip: 'Try: "Mongo Beti", "Camus", "Achebe", "children stories"',
    loading: 'Searching...',
    free: 'FREE',
    authors: 'Authors',
    published: 'Published',
    downloadHint: '💡 Download once, read offline. Saves your data!',
  },
  fr: {
    title: '📚 Bibliothèque VibeTales',
    subtitle: 'Livres modernes, histoires africaines et vos propres téléchargements — tout en un',
    searchPlaceholder: 'Rechercher des livres modernes (ex: "Mongo Beti", "Camus")...',
    search: 'Rechercher',
    featuredSection: '🌍 Contes Africains Sélectionnés',
    modernBooks: '📖 Livres Modernes',
    myUploads: '📤 Mes Téléchargements',
    uploadButton: '📤 Télécharger un PDF',
    download: '⬇ Télécharger',
    read: '📖 Lire en Ligne',
    delete: '🗑 Supprimer',
    noUploads: 'Aucun téléchargement. Cliquez sur le bouton ci-dessus pour ajouter votre premier PDF !',
    uploading: 'Téléchargement...',
    uploadSuccess: '✓ Téléchargement réussi !',
    fileName: 'Fichier',
    fileSize: 'Taille',
    uploadDate: 'Téléchargé le',
    pages: 'pages',
    confirmDelete: 'Êtes-vous sûr de vouloir supprimer ce livre ?',
    backToHome: '← Retour à la bibliothèque',
    tip: '💡 Téléchargez une fois, lisez hors ligne pour toujours. Économise vos données !',
    noResults: 'Aucun livre trouvé. Essayez une autre recherche.',
    startSearch: 'Commencez par rechercher un livre ci-dessus',
    searchTip: 'Essayez: "Mongo Beti", "Camus", "Achebe", "contes enfants"',
    loading: 'Recherche...',
    free: 'GRATUIT',
    authors: 'Auteurs',
    published: 'Publié',
    downloadHint: '💡 Téléchargez une fois, lisez hors ligne. Économise vos données !',
  },
};

type ModernBook = {
  key: string;
  title: string;
  author_names?: string[];
  cover_i?: number;
  first_publish_year?: number;
  language?: string[];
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
  pdfUrl: string | null;
  readUrl: string | null;
};

type UploadedBook = {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  uploadDate: string;
  title?: string;
};

export default function LibraryPage() {
  const [language, setLanguage] = useState<'en' | 'fr'>('fr');
  const t = translations[language];

  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<ModernBook[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedBook, setSelectedBook] = useState<BookDetails | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const [uploadedBooks, setUploadedBooks] = useState<UploadedBook[]>([]);
  const [selectedUpload, setSelectedUpload] = useState<UploadedBook | null>(null);
  const [selectedUploadUrl, setSelectedUploadUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedLang = localStorage.getItem(LANGUAGE_KEY) as 'en' | 'fr' | null;
      if (savedLang) setLanguage(savedLang);
      loadUploadedBooks();
    }
  }, []);

  const loadUploadedBooks = async () => {
    try {
      const allPDFs = await getAllPDFsFromDB();
      setUploadedBooks(allPDFs);
    } catch (err) {
      console.error('Failed to load uploads:', err);
    }
  };

  const handleLanguageChange = (newLang: 'en' | 'fr') => {
    setLanguage(newLang);
    if (typeof window !== 'undefined') localStorage.setItem(LANGUAGE_KEY, newLang);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setLoading(true);
    setResults([]);
    setSelectedBook(null);
    try {
      const res = await fetch(
        `https://openlibrary.org/search.json?q=${encodeURIComponent(searchQuery)}&limit=24&has_fulltext=true&first_publish_year=[1950 TO *]&sort=readinglog`
      );
      const data = await res.json();
      const filtered = (data.docs || []).filter((b: ModernBook) => b.cover_i);
      setResults(filtered);
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectModern = async (book: ModernBook) => {
    setLoadingDetails(true);
    setSelectedBook(null);
    try {
      const workRes = await fetch(`https://openlibrary.org${book.key}.json`);
      const workData = await workRes.json();
      let description = '';
      if (workData.description) {
        description = typeof workData.description === 'string' ? workData.description : workData.description.value || '';
      }
      let pdfUrl: string | null = null;
      let readUrl: string | null = null;
      if (book.ia && book.ia.length > 0) {
        const iaId = book.ia[0];
        pdfUrl = `https://archive.org/download/${iaId}/${iaId}.pdf`;
        readUrl = `https://archive.org/details/${iaId}`;
      }
      const coverUrl = book.cover_i ? `https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg` : 'https://placehold.co/300x400/1e40af/ffffff?text=No+Cover';
      setSelectedBook({
        title: book.title,
        authors: book.author_names || [],
        coverUrl,
        description,
        pages: book.number_of_pages_median || 0,
        year: book.first_publish_year || 0,
        pdfUrl,
        readUrl,
      });
    } catch (err) {
      console.error('Failed to load book details:', err);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleUploadClick = () => fileInputRef.current?.click();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      alert('Please upload a PDF file only.');
      return;
    }
    setUploading(true);
    setUploadSuccess(false);
    try {
      const id = `pdf-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      await savePDFToDB(id, file, { title: file.name.replace('.pdf', '') });
      await loadUploadedBooks();
      setUploadSuccess(true);
      setTimeout(() => setUploadSuccess(false), 3000);
    } catch (err) {
      console.error('Upload failed:', err);
      alert('Upload failed. Please try again.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSelectUpload = async (book: UploadedBook) => {
    try {
      const db = await openDB();
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(book.id);
      request.onsuccess = () => {
        const result = request.result;
        if (result && result.file) {
          const blob = new Blob([result.file], { type: result.mimeType });
          const url = URL.createObjectURL(blob);
          setSelectedUpload(book);
          setSelectedUploadUrl(url);
        }
      };
    } catch (err) {
      console.error('Failed to load PDF:', err);
    }
  };

  const handleDownloadUpload = () => {
    if (!selectedUpload || !selectedUploadUrl) return;
    const a = document.createElement('a');
    a.href = selectedUploadUrl;
    a.download = selectedUpload.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDeleteUpload = async (book: UploadedBook) => {
    if (!confirm(t.confirmDelete)) return;
    try {
      await deletePDFFromDB(book.id);
      await loadUploadedBooks();
      if (selectedUpload?.id === book.id) {
        setSelectedUpload(null);
        if (selectedUploadUrl) URL.revokeObjectURL(selectedUploadUrl);
        setSelectedUploadUrl(null);
      }
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const handleCloseUpload = () => {
    setSelectedUpload(null);
    if (selectedUploadUrl) {
      URL.revokeObjectURL(selectedUploadUrl);
      setSelectedUploadUrl(null);
    }
  };

  const handleCloseModern = () => setSelectedBook(null);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US');

  const ModernCard = ({ book }: { book: ModernBook }) => {
    const coverUrl = book.cover_i ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg` : 'https://placehold.co/200x300/1e40af/ffffff?text=No+Cover';
    return (
      <div onClick={() => handleSelectModern(book)} className="bg-gray-800 rounded-lg overflow-hidden border border-gray-700 group relative hover:scale-105 transition-transform duration-300 cursor-pointer">
        <div className="relative aspect-[2/3]">
          <img src={coverUrl} alt={book.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <span className="text-4xl">📖</span>
          </div>
          <div className="absolute top-2 right-2 bg-green-600 text-xs font-bold px-2 py-1 rounded">{t.free}</div>
          {book.has_fulltext && (
            <div className="absolute bottom-2 left-2 bg-black/80 text-blue-400 text-xs font-bold px-2 py-1 rounded">⬇ PDF</div>
          )}
        </div>
        <div className="p-3">
          <h3 className="font-semibold text-sm line-clamp-2 group-hover:text-blue-400 transition-colors">{book.title}</h3>
          <p className="text-xs text-gray-400 mt-1 line-clamp-1">{book.author_names?.join(', ') || 'Unknown'}</p>
          <p className="text-xs text-gray-500 mt-1">{book.first_publish_year || '?'}</p>
        </div>
      </div>
    );
  };

  const UploadCard = ({ book }: { book: UploadedBook }) => (
    <div onClick={() => handleSelectUpload(book)} className="bg-gradient-to-br from-green-900/40 to-emerald-900/40 rounded-lg overflow-hidden border-2 border-green-600/50 group relative hover:scale-105 transition-transform duration-300 cursor-pointer">
      <div className="relative aspect-[2/3] flex items-center justify-center">
        <div className="text-6xl">📄</div>
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <span className="text-4xl">📖</span>
        </div>
        <div className="absolute top-2 right-2 bg-green-600 text-xs font-bold px-2 py-1 rounded">PDF</div>
      </div>
      <div className="p-3">
        <h3 className="font-semibold text-sm line-clamp-2 group-hover:text-green-400 transition-colors">{book.title}</h3>
        <p className="text-xs text-gray-400 mt-1">{formatFileSize(book.fileSize)}</p>
        <p className="text-xs text-gray-500 mt-1">{formatDate(book.uploadDate)}</p>
      </div>
      <button onClick={(e) => { e.stopPropagation(); handleDeleteUpload(book); }} className="absolute top-2 left-2 w-8 h-8 rounded-full bg-black/70 text-white hover:bg-red-600 flex items-center justify-center text-lg transition opacity-0 group-hover:opacity-100">🗑</button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
          <h1 className="text-3xl md:text-4xl font-bold text-blue-500">{t.title}</h1>
          <div className="flex bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
            <button onClick={() => handleLanguageChange('en')} className={`px-3 py-2 text-sm font-semibold transition ${language === 'en' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}>🇬🇧 EN</button>
            <button onClick={() => handleLanguageChange('fr')} className={`px-3 py-2 text-sm font-semibold transition ${language === 'fr' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}>🇫🇷 FR</button>
          </div>
        </div>

        <p className="text-center text-gray-400 mb-6 text-sm">{t.subtitle}</p>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="max-w-2xl mx-auto flex gap-2 mb-8">
          <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder={t.searchPlaceholder} className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500 text-white" />
          <button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-semibold disabled:opacity-50 transition">{loading ? '...' : t.search}</button>
        </form>

        {/* Upload Section */}
        <div className="mb-8 text-center">
          <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="application/pdf" className="hidden" />
          <button onClick={handleUploadClick} disabled={uploading} className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 px-8 py-4 rounded-lg font-bold text-lg transition flex items-center gap-3 mx-auto">
            {uploading ? (<><span className="animate-spin">⏳</span>{t.uploading}</>) : (<><span className="text-2xl">📤</span>{t.uploadButton}</>)}
          </button>
          {uploadSuccess && <div className="mt-4 text-green-400 font-semibold animate-pulse">{t.uploadSuccess}</div>}
        </div>

        {/* Upload Reader */}
        {selectedUpload && selectedUploadUrl && (
          <div className="mb-8 bg-gray-800 rounded-lg p-6 border border-gray-700">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-2xl font-bold mb-2">{selectedUpload.title}</h2>
                <p className="text-gray-400 text-sm">{t.fileName}: {selectedUpload.fileName} • {formatFileSize(selectedUpload.fileSize)}</p>
              </div>
              <button onClick={handleCloseUpload} className="text-red-400 hover:text-red-300 text-sm font-semibold">✕ {t.backToHome}</button>
            </div>
            <div className="bg-black rounded-lg overflow-hidden mb-4" style={{ height: '70vh' }}>
              <iframe src={selectedUploadUrl} className="w-full h-full" title={selectedUpload.title} />
            </div>
            <div className="flex gap-3 flex-wrap">
              <button onClick={handleDownloadUpload} className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-semibold transition">{t.download}</button>
              <a href={selectedUploadUrl} target="_blank" rel="noopener noreferrer" className="bg-gray-700 hover:bg-gray-600 px-6 py-3 rounded-lg font-semibold transition">{t.read}</a>
              <button onClick={() => handleDeleteUpload(selectedUpload)} className="bg-red-600 hover:bg-red-700 px-6 py-3 rounded-lg font-semibold transition">{t.delete}</button>
            </div>
          </div>
        )}

        {/* Modern Book Reader */}
        {selectedBook && (
          <div className="mb-8 bg-gray-800 rounded-lg p-6 border border-gray-700">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-2xl font-bold mb-2">{selectedBook.title}</h2>
                <p className="text-gray-400">{t.authors}: {selectedBook.authors.join(', ')}</p>
              </div>
              <button onClick={handleCloseModern} className="text-red-400 hover:text-red-300 text-sm font-semibold">✕ {t.backToHome}</button>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              <div><img src={selectedBook.coverUrl} alt={selectedBook.title} className="w-full rounded-lg shadow-lg" /></div>
              <div className="md:col-span-2">
                {selectedBook.description && <p className="text-gray-300 mb-4">{selectedBook.description}</p>}
                <div className="flex flex-wrap gap-3 mb-4">
                  {selectedBook.pages > 0 && (<div className="bg-gray-700 px-4 py-2 rounded-lg"><div className="text-xs text-gray-400">{t.pages}</div><div className="font-bold">{selectedBook.pages}</div></div>)}
                  {selectedBook.year > 0 && (<div className="bg-gray-700 px-4 py-2 rounded-lg"><div className="text-xs text-gray-400">{t.published}</div><div className="font-bold">{selectedBook.year}</div></div>)}
                </div>
                <div className="bg-blue-900/30 border border-blue-700 rounded-lg p-4">
                  <p className="text-sm text-blue-300 mb-3">{t.downloadHint}</p>
                  <div className="flex flex-wrap gap-3">
                    {selectedBook.pdfUrl && (<a href={selectedBook.pdfUrl} target="_blank" rel="noopener noreferrer" className="bg-green-600 hover:bg-green-700 px-5 py-3 rounded-lg font-semibold transition">{t.download}</a>)}
                    {selectedBook.readUrl && (<a href={selectedBook.readUrl} target="_blank" rel="noopener noreferrer" className="bg-gray-700 hover:bg-gray-600 px-5 py-3 rounded-lg font-semibold transition">{t.read}</a>)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {loadingDetails && <div className="text-center text-gray-400 py-12 animate-pulse">{t.loading}</div>}

        {/* My Uploads Section */}
        {uploadedBooks.length > 0 && !selectedUpload && !selectedBook && (
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-4">{t.myUploads} ({uploadedBooks.length})</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {uploadedBooks.map((book) => (<UploadCard key={book.id} book={book} />))}
            </div>
          </section>
        )}

        {/* Modern Books Search Results */}
        {results.length > 0 && !selectedBook && !selectedUpload && (
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-4">{t.modernBooks}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {results.map((book) => (<ModernCard key={book.key} book={book} />))}
            </div>
          </section>
        )}

        {/* Empty States */}
        {!selectedBook && !selectedUpload && !loadingDetails && results.length === 0 && uploadedBooks.length === 0 && (
          <div className="text-center text-gray-400 py-12">
            <p className="text-xl mb-2">👆 {t.startSearch}</p>
            <p className="text-sm">{t.searchTip}</p>
          </div>
        )}

        {loading && <div className="text-center text-gray-400 py-12 animate-pulse">{t.loading}</div>}
      </div>
    </div>
  );
}
