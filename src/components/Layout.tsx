import { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';
import { PenSquare, LogOut, User, Moon, Sun } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { user, userRole, signOut } = useAuth();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center group">
              <img 
                src="/logo.svg" 
                alt="Bstation Story" 
                className="h-8 w-auto transition-transform group-hover:scale-110"
              />
            </Link>
            
            <nav className="flex items-center gap-4">
              <Link to="/">
                <Button variant="ghost">Beranda</Button>
              </Link>
              <Link to="/all-posts">
                <Button variant="ghost">Semua Cerita</Button>
              </Link>
              
              {user && userRole === 'admin' && (
                <Link to="/create">
                  <Button className="gap-2">
                    <PenSquare className="h-4 w-4" />
                    Buat Cerita
                  </Button>
                </Link>
              )}
              
              {/* Theme Toggle */}
              <Button variant="ghost" size="icon" onClick={toggleTheme}>
                {theme === 'light' ? (
                  <Moon className="h-4 w-4" />
                ) : (
                  <Sun className="h-4 w-4" />
                )}
              </Button>
              
              {user ? (
                <>
                  <Link to="/profile">
                    <Button variant="ghost" className="gap-2">
                      <User className="h-4 w-4" />
                      Profil
                    </Button>
                  </Link>
                  <Button variant="outline" onClick={handleSignOut} className="gap-2">
                    <LogOut className="h-4 w-4" />
                    Keluar
                  </Button>
                </>
              ) : (
                <Link to="/auth">
                  <Button>Masuk</Button>
                </Link>
              )}
            </nav>
          </div>
        </div>
      </header>
      
      <main>{children}</main>
      
      <footer className="border-t border-border mt-20 py-8 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="font-semibold mb-3">Bstation Story</h3>
              <p className="text-sm text-muted-foreground mb-2">
                Platform cerita digital terbaik untuk berbagi imajinasi Anda
              </p>
              <div className="flex space-x-4">
                <Link to="#" className="text-sm text-muted-foreground hover:text-foreground">
                  Tentang
                </Link>
                <Link to="#" className="text-sm text-muted-foreground hover:text-foreground">
                  Karir
                </Link>
              </div>
            </div>
            
            <div>
              <h3 className="font-semibold mb-3">Kategori</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link to="/all-posts?genre=romance" className="text-muted-foreground hover:text-foreground">
                    Cerita Romantis
                  </Link>
                </li>
                <li>
                  <Link to="/all-posts?genre=folklore" className="text-muted-foreground hover:text-foreground">
                    Cerita Rakyat
                  </Link>
                </li>
                <li>
                  <Link to="/all-posts?genre=horror" className="text-muted-foreground hover:text-foreground">
                    Cerita Horor
                  </Link>
                </li>
                <li>
                  <Link to="/all-posts?genre=fantasy" className="text-muted-foreground hover:text-foreground">
                    Cerita Fantasi
                  </Link>
                </li>
                <li>
                  <Link to="/all-posts?genre=teen" className="text-muted-foreground hover:text-foreground">
                    Cerita Remaja
                  </Link>
                </li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-3">Bantuan</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link to="#" className="text-muted-foreground hover:text-foreground">
                    Panduan Pengguna
                  </Link>
                </li>
                <li>
                  <Link to="#" className="text-muted-foreground hover:text-foreground">
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link to="#" className="text-muted-foreground hover:text-foreground">
                    Hubungi Kami
                  </Link>
                </li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-3">Ikuti Kami</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link to="#" className="text-muted-foreground hover:text-foreground">
                    Facebook
                  </Link>
                </li>
                <li>
                  <Link to="#" className="text-muted-foreground hover:text-foreground">
                    Twitter
                  </Link>
                </li>
                <li>
                  <Link to="#" className="text-muted-foreground hover:text-foreground">
                    Instagram
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-border pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; 2025 Bstation Story. Semua hak dilindungi.</p>
            <p className="mt-2">
              Dibuat dengan ❤️ untuk para penulis dan pembaca cerita
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
