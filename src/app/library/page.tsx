'use client';

import { useState, useEffect, useRef } from 'react';

const LANGUAGE_KEY = 'bibliotheque-language';
const UPLOADS_KEY = 'bibliotheque-uploads';

// IndexedDB setup for storing PDFs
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
  const pdfData = {
    id,
    file: arrayBuffer,
    fileName: file.name,
    fileSize: file.size,
    mimeType: file.type,
    uploadDate: new Date().toISOString(),
    ...metadata,
  };
  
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
    subtitle: 'Upload your PDFs, read offline forever. No broken links, no old junk.',
    uploadButton: '📤 Upload PDF',
    myLibrary: '📖 My Library',
    download: '⬇ Download',
    read: '📖 Read Online',
    delete: '🗑 Delete',
    noBooks: 'Your library is empty. Upload your first PDF!',
    uploadHint: 'Click the button above to upload a PDF from your device',
    uploading: 'Uploading...',
    uploadSuccess: '✓ Upload successful!',
    fileName: 'File',
    fileSize: 'Size',
    uploadDate: 'Uploaded',
    pages: 'pages',
    confirmDelete: 'Are you sure you want to delete this book?',
    backToHome: '← Back to Library',
    tip: '💡 Upload once, read offline forever. Saves your data!',
  },
  fr: {
    title: '📚 Bibliothèque VibeTales',
    subtitle: 'Téléchargez vos PDF, lisez hors ligne pour toujours. Pas de liens cassés, pas de vieux livres.',
    uploadButton: '📤 Télécharger un PDF',
    myLibrary: '📖 Ma Bibliothèque',
    download: '⬇ Télécharger',
    read: '📖 Lire en Ligne',
    delete: '🗑 Supprimer',
    noBooks: 'Votre bibliothèque est vide. Téléchargez votre premier PDF !',
    uploadHint: 'Cliquez sur le bouton ci-dessus pour télécharger un PDF depuis votre appareil',
    uploading: 'Téléchargement...',
    uploadSuccess: '✓ Téléchargement réussi !',
    fileName: 'Fichier',
    fileSize: 'Taille',
    uploadDate: 'Téléchargé le',
    pages: 'pages',
    confirmDelete: 'Êtes-vous sûr de vouloir supprimer ce livre ?',
    backToHome: '← Retour à la bibliothèque',
    tip: '💡 Téléchargez une fois, lisez hors ligne pour toujours. Économise vos données !',
  },
};

type UploadedBook = {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  uploadDate: string;
  title?: string;
  author?: string;
};

export default function LibraryPage() {
  const [language, setLanguage] = useState<'en' | 'fr'>('fr');
  const t = translations[language];
  
  const [books, setBooks] = useState<UploadedBook[]>([]);
  const [selectedBook, setSelectedBook] = useState<UploadedBook | null>(null);
  const [selectedBookUrl, setSelectedBookUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedLang = localStorage.getItem(LANGUAGE_KEY) as 'en' | 'fr' | null;
      if (savedLang) setLanguage(savedLang);
      loadBooks();
    }
  }, []);

  const loadBooks = async () => {
    try {
      const allPDFs = await getAllPDFsFromDB();
      setBooks(allPDFs);
    } catch (err) {
      console.error('Failed to load books:', err);
    }
  };

  const handleLanguageChange = (newLang: 'en' | 'fr') => {
    setLanguage(newLang);
    if (typeof window !== 'undefined') {
      localStorage.setItem(LANGUAGE_KEY, newLang);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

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
      const metadata = {
        title: file.name.replace('.pdf', ''),
        author: 'Unknown',
      };

      await savePDFToDB(id, file, metadata);
      await loadBooks();
      
      setUploadSuccess(true);
      setTimeout(() => setUploadSuccess(false), 3000);
    } catch (err) {
      console.error('Upload failed:', err);
      alert('Upload failed. Please try again.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSelectBook = async (book: UploadedBook) => {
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
          setSelectedBook(book);
          setSelectedBookUrl(url);
        }
      };
    } catch (err) {
      console.error('Failed to load PDF:', err);
    }
  };

  const handleDownload = () => {
    if (!selectedBook || !selectedBookUrl) return;
    
    const a = document.createElement('a');
    a.href = selectedBookUrl;
    a.download = selectedBook.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDelete = async (book: UploadedBook) => {
    if (!confirm(t.confirmDelete)) return;

    try {
      await deletePDFFromDB(book.id);
      await loadBooks();
      if (selectedBook?.id === book.id) {
        setSelectedBook(null);
        setSelectedBookUrl(null);
      }
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const handleClose = () => {
    setSelectedBook(null);
    if (selectedBookUrl) {
      URL.revokeObjectURL(selectedBookUrl);
      setSelectedBookUrl(null);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US');
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
          <h1 className="text-3xl md:text-4xl font-bold text-blue-500">
            {t.title}
          </h1>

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
        </div>

        <p className="text-center text-gray-400 mb-6 text-sm">{t.subtitle}</p>

        {/* Upload Section */}
        <div className="mb-8 text-center">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="application/pdf"
            className="hidden"
          />
          
          <button
            onClick={handleUploadClick}
            disabled={uploading}
            className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 px-8 py-4 rounded-lg font-bold text-lg transition flex items-center gap-3 mx-auto"
          >
            {uploading ? (
              <>
                <span className="animate-spin">⏳</span>
                {t.uploading}
              </>
            ) : (
              <>
                <span className="text-2xl">📤</span>
                {t.uploadButton}
              </>
            )}
          </button>

          {uploadSuccess && (
            <div className="mt-4 text-green-400 font-semibold animate-pulse">
              {t.uploadSuccess}
            </div>
          )}

          <p className="text-sm text-gray-500 mt-3">{t.uploadHint}</p>
        </div>

        {/* Book Reader View */}
        {selectedBook && selectedBookUrl && (
          <div className="mb-8 bg-gray-800 rounded-lg p-6 border border-gray-700">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-2xl font-bold mb-2">{selectedBook.title}</h2>
                <p className="text-gray-400 text-sm">
                  {t.fileName}: {selectedBook.fileName} • {formatFileSize(selectedBook.fileSize)}
                </p>
              </div>
              <button
                onClick={handleClose}
                className="text-red-400 hover:text-red-300 text-sm font-semibold"
              >
                ✕ {t.backToHome}
              </button>
            </div>

            {/* PDF Viewer */}
            <div className="bg-black rounded-lg overflow-hidden mb-4" style={{ height: '70vh' }}>
              <iframe
                src={selectedBookUrl}
                className="w-full h-full"
                title={selectedBook.title}
              />
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 flex-wrap">
              <button
                onClick={handleDownload}
                className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-semibold transition flex items-center gap-2"
              >
                {t.download}
              </button>
              <a
                href={selectedBookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-gray-700 hover:bg-gray-600 px-6 py-3 rounded-lg font-semibold transition flex items-center gap-2"
              >
                {t.read}
              </a>
              <button
                onClick={() => handleDelete(selectedBook)}
                className="bg-red-600 hover:bg-red-700 px-6 py-3 rounded-lg font-semibold transition flex items-center gap-2"
              >
                {t.delete}
              </button>
            </div>
          </div>
        )}

        {/* Library Grid */}
        {!selectedBook && (
          <div>
            <h2 className="text-2xl font-bold mb-4">{t.myLibrary} ({books.length})</h2>
            
            {books.length === 0 ? (
              <div className="text-center text-gray-400 py-12">
                <p className="text-xl mb-2">📚 {t.noBooks}</p>
                <p className="text-sm">{t.tip}</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {books.map((book) => (
                  <div
                    key={book.id}
                    className="bg-gray-800 rounded-lg overflow-hidden border border-gray-700 group relative hover:scale-105 transition-transform duration-300 cursor-pointer"
                    onClick={() => handleSelectBook(book)}
                  >
                    <div className="relative aspect-[2/3] bg-gradient-to-br from-blue-900 to-purple-900 flex items-center justify-center">
                      <div className="text-6xl">📄</div>
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="text-4xl">📖</span>
                      </div>
                      <div className="absolute top-2 right-2 bg-green-600 text-xs font-bold px-2 py-1 rounded">
                        PDF
                      </div>
                    </div>

                    <div className="p-3">
                      <h3 className="font-semibold text-sm line-clamp-2 group-hover:text-blue-400 transition-colors">
                        {book.title}
                      </h3>
                      <p className="text-xs text-gray-400 mt-1">
                        {formatFileSize(book.fileSize)}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatDate(book.uploadDate)}
                      </p>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(book);
                      }}
                      className="absolute top-2 left-2 w-8 h-8 rounded-full bg-black/70 text-white hover:bg-red-600 flex items-center justify-center text-lg transition opacity-0 group-hover:opacity-100"
                      title={t.delete}
                    >
                      🗑
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
