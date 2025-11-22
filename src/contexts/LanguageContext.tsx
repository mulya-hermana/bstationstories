import { createContext, useContext, useState, useEffect } from 'react';

type Language = 'id' | 'ms';

interface Translations {
  [key: string]: {
    [key in Language]: string;
  };
}

const translations: Translations = {
  // Navigation
  'nav.stories': { id: 'Cerita', ms: 'Cerita' },
  'nav.createStory': { id: 'Buat Cerita', ms: 'Buat Cerita' },
  'nav.profile': { id: 'Profil', ms: 'Profil' },
  'nav.signOut': { id: 'Keluar', ms: 'Keluar' },
  'nav.signIn': { id: 'Masuk', ms: 'Masuk' },
  
  // Home page
  'home.title': { id: 'Temukan Cerita Menakjubkan', ms: 'Temui Cerita Hebat' },
  'home.subtitle': { id: 'Jelajahi koleksi kisah menarik kami di berbagai genre', ms: 'Terokai koleksi cerita menarik kami merentas pelbagai genre' },
  'home.filterGenre': { id: 'Filter berdasarkan genre', ms: 'Tapis mengikut genre' },
  'home.allGenres': { id: 'Semua Genre', ms: 'Semua Genre' },
  'home.romance': { id: 'Romantis', ms: 'Romantis' },
  'home.folklore': { id: 'Folklore', ms: 'Folklore' },
  'home.horror': { id: 'Horor', ms: 'Horor' },
  'home.fantasy': { id: 'Fantasi', ms: 'Fantasi' },
  'home.teen': { id: 'Remaja', ms: 'Remaja' },
  'home.sortBy': { id: 'Urutkan berdasarkan', ms: 'Isih mengikut' },
  'home.newestFirst': { id: 'Terbaru', ms: 'Terbaru' },
  'home.oldestFirst': { id: 'Terlama', ms: 'Terlama' },
  'home.refresh': { id: 'Segarkan', ms: 'Segarkan Semula' },
  'home.noStories': { id: 'Tidak ada cerita ditemukan', ms: 'Tiada cerita dijumpai' },
  'home.beFirst': { id: 'Jadilah yang pertama membuat satu!', ms: 'Jadilah yang pertama membuat satu!' },
  'home.anonymous': { id: 'Anonim', ms: 'Anonim' },
  
  // Footer
  'footer.copyright': { id: 'Hak Cipta © 2025 Bstation Story. Semua hak dilindungi.', ms: 'Hak Cipta © 2025 Bstation Story. Hak cipta terpelihara.' },
  
  // Genre labels
  'genre.romance': { id: 'Romantis', ms: 'Romantis' },
  'genre.folklore': { id: 'Folklore', ms: 'Folklore' },
  'genre.horror': { id: 'Horor', ms: 'Horor' },
  'genre.fantasy': { id: 'Fantasi', ms: 'Fantasi' },
  'genre.teen': { id: 'Remaja', ms: 'Remaja' },
  
  // Auth
  'auth.signIn': { id: 'Masuk', ms: 'Masuk' },
  'auth.signUp': { id: 'Daftar', ms: 'Daftar' },
  'auth.email': { id: 'Email', ms: 'Email' },
  'auth.password': { id: 'Password', ms: 'Kata Laluan' },
  'auth.confirmPassword': { id: 'Konfirmasi Password', ms: 'Sahkan Kata Laluan' },
  'auth.fullName': { id: 'Nama Lengkap', ms: 'Nama Penuh' },
  'auth.alreadyHaveAccount': { id: 'Sudah punya akun? Masuk', ms: 'Sudah ada akaun? Masuk' },
  'auth.dontHaveAccount': { id: 'Belum punya akun? Daftar', ms: 'Belum ada akaun? Daftar' },
  
  // Common
  'loading': { id: 'Memuat...', ms: 'Memuatkan...' },
  'error': { id: 'Terjadi kesalahan', ms: 'Berlaku ralat' },
  'success': { id: 'Berhasil', ms: 'Berjaya' },
  'cancel': { id: 'Batal', ms: 'Batal' },
  'save': { id: 'Simpan', ms: 'Simpan' },
  'edit': { id: 'Edit', ms: 'Edit' },
  'delete': { id: 'Hapus', ms: 'Padam' },
  'close': { id: 'Tutup', ms: 'Tutup' },
  'search': { id: 'Cari', ms: 'Cari' },
  'filter': { id: 'Filter', ms: 'Tapis' },
  'sort': { id: 'Urutkan', ms: 'Isih' },
  
  // Language names
  'lang.indonesian': { id: 'Bahasa Indonesia', ms: 'Bahasa Indonesia' },
  'lang.malay': { id: 'Bahasa Melayu', ms: 'Bahasa Melayu' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('language');
    return (saved as Language) || 'id';
  });

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const t = (key: string): string => {
    return translations[key]?.[language] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
