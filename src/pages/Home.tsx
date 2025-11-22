import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';
import Layout from '@/components/Layout';
import PostCard from '@/components/PostCard';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { useTheme } from '@/contexts/ThemeContext';
import { 
  Loader2, 
  CalendarIcon, 
  RefreshCw, 
  BookOpen, 
  Star, 
  Users, 
  TrendingUp,
  ArrowRight,
  Heart,
  Clock,
  Award,
  Zap,
  Eye,
  FileText,
  PenTool,
  Target,
  Flame
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';

interface Post {
  id: string;
  title: string;
  thumbnail_url: string | null;
  genre: string;
  created_at: string;
  profiles: {
    full_name: string | null;
  };
}

interface Stats {
  totalPosts: number;
  totalAuthors: number;
  totalGenres: number;
  newThisMonth: number;
}

export default function Home() {
  const { theme } = useTheme();
  const [posts, setPosts] = useState<Post[]>([]);
  const [featuredPosts, setFeaturedPosts] = useState<Post[]>([]);
  const [stats, setStats] = useState<Stats>({ totalPosts: 0, totalAuthors: 0, totalGenres: 0, newThisMonth: 0 });
  const [loading, setLoading] = useState(true);
  const [genreFilter, setGenreFilter] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [dateFilter, setDateFilter] = useState<Date | undefined>(undefined);

  useEffect(() => {
    fetchPosts();
    fetchFeaturedPosts();
    fetchStats();
  }, [genreFilter, sortOrder, dateFilter]);

  const fetchPosts = async () => {
    setLoading(true);
    let query = supabase
      .from('posts')
      .select('*, profiles(full_name)');

    if (genreFilter !== 'all') {
      query = query.eq('genre', genreFilter as Database['public']['Enums']['post_genre']);
    }

    if (dateFilter) {
      const startDate = new Date(dateFilter);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(dateFilter);
      endDate.setHours(23, 59, 59, 999);
      
      query = query
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString());
    }

    query = query.order('created_at', { ascending: sortOrder === 'oldest' }).limit(9);

    const { data, error } = await query;

    if (!error && data) {
      setPosts(data);
    }
    setLoading(false);
  };

  const fetchFeaturedPosts = async () => {
    const { data, error } = await supabase
      .from('posts')
      .select('*, profiles(full_name)')
      .order('created_at', { ascending: false })
      .limit(6);

    if (!error && data) {
      setFeaturedPosts(data);
    }
  };

  const fetchStats = async () => {
    const { data: posts } = await supabase.from('posts').select('id, author_id, genre, created_at');
    const { data: authors } = await supabase.from('profiles').select('id');
    
    if (posts && authors) {
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      const newThisMonth = posts.filter(post => {
        const postDate = new Date(post.created_at);
        return postDate.getMonth() === currentMonth && postDate.getFullYear() === currentYear;
      }).length;

      const uniqueGenres = [...new Set(posts.map(post => post.genre))];
      
      setStats({
        totalPosts: posts.length,
        totalAuthors: authors.length,
        totalGenres: uniqueGenres.length,
        newThisMonth
      });
    }
  };

  const clearDateFilter = () => {
    setDateFilter(undefined);
  };

  const genreLabels: Record<string, string> = {
    romance: 'Romantis',
    folklore: 'Folklore', 
    horror: 'Horor',
    fantasy: 'Fantasi',
    teen: 'Remaja'
  };

  const genreColors: Record<string, string> = {
    romance: 'bg-blue-400',
    folklore: 'bg-blue-300',
    horror: 'bg-blue-600', 
    fantasy: 'bg-blue-500',
    teen: 'bg-blue-700'
  };

  const isDark = theme === 'dark';

  return (
    <Layout>
      {/* Hero Section */}
      <section className={cn(
        "relative overflow-hidden py-24",
        isDark ? "bg-gray-900" : "bg-blue-50"
      )}>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-6xl mx-auto text-center">
            <div className="flex items-center justify-center gap-3 mb-8">
              <Badge className={cn(
                "px-6 py-3 text-sm font-semibold shadow-lg border-2",
                isDark 
                  ? "bg-blue-600 text-white border-blue-400" 
                  : "bg-blue-500 text-white border-blue-200"
              )}>
                <Flame className="w-4 h-4 mr-2" />
                Platform Cerita Digital Terbaik
              </Badge>
            </div>
            <h1 className={cn(
              "text-6xl md:text-8xl font-bold mb-6 leading-none tracking-tight",
              isDark ? "text-white" : "text-gray-800"
            )}>
              BSTATION
              <br />
              <span className={cn(
                isDark ? "text-blue-400" : "text-blue-500"
              )}>STORIES</span>
            </h1>
            <p className={cn(
              "text-xl md:text-2xl mb-12 max-w-4xl mx-auto leading-relaxed font-medium",
              isDark ? "text-gray-300" : "text-gray-700"
            )}>
              Temukan cerita menakjubkan dari berbagai genre. 
              <br />
              Platform digital untuk penulis dan pembaca modern.
            </p>
            <div className="flex flex-col md:flex-row gap-6 justify-center">
              <Button size="lg" className={cn(
                "font-semibold text-lg px-12 py-6 transition-all duration-300 transform hover:scale-105 border-2 shadow-xl",
                isDark 
                  ? "bg-blue-600 hover:bg-blue-700 text-white border-blue-400" 
                  : "bg-blue-500 hover:bg-blue-600 text-white border-blue-300"
              )} asChild>
                <Link to="/all-posts" className="flex items-center gap-3">
                  <Target className="w-6 h-6" />
                  Jelajahi Cerita
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className={cn(
                "font-semibold text-lg px-12 py-6 transition-all duration-300 transform hover:scale-105 border-2 shadow-xl",
                isDark 
                  ? "bg-gray-800 hover:bg-gray-700 text-blue-300 border-gray-600" 
                  : "bg-white hover:bg-blue-50 text-blue-600 border-blue-300"
              )} asChild>
                <Link to="/create-post" className="flex items-center gap-3">
                  <PenTool className="w-6 h-6" />
                  Tulis Cerita
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className={cn(
        "py-16 border-b",
        isDark 
          ? "bg-gray-800 border-gray-700" 
          : "bg-white border-gray-200"
      )}>
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-6xl mx-auto">
            <div className="text-center">
              <div className={cn(
                "flex items-center justify-center w-20 h-20 rounded-2xl shadow-lg mx-auto mb-4",
                isDark 
                  ? "bg-blue-600" 
                  : "bg-blue-400"
              )}>
                <BookOpen className="w-10 h-10 text-white" />
              </div>
              <div className={cn(
                "text-4xl font-bold mb-2",
                isDark ? "text-white" : "text-gray-800"
              )}>{stats.totalPosts.toLocaleString('id-ID')}</div>
              <div className={cn(
                "font-medium",
                isDark ? "text-gray-400" : "text-gray-600"
              )}>Cerita Diterbitkan</div>
            </div>
            <div className="text-center">
              <div className={cn(
                "flex items-center justify-center w-20 h-20 rounded-2xl shadow-lg mx-auto mb-4",
                isDark 
                  ? "bg-blue-700" 
                  : "bg-blue-500"
              )}>
                <Users className="w-10 h-10 text-white" />
              </div>
              <div className={cn(
                "text-4xl font-bold mb-2",
                isDark ? "text-white" : "text-gray-800"
              )}>{stats.totalAuthors.toLocaleString('id-ID')}</div>
              <div className={cn(
                "font-medium",
                isDark ? "text-gray-400" : "text-gray-600"
              )}>Penulis Aktif</div>
            </div>
            <div className="text-center">
              <div className={cn(
                "flex items-center justify-center w-20 h-20 rounded-2xl shadow-lg mx-auto mb-4",
                isDark 
                  ? "bg-blue-500" 
                  : "bg-blue-300"
              )}>
                <Award className="w-10 h-10 text-white" />
              </div>
              <div className={cn(
                "text-4xl font-bold mb-2",
                isDark ? "text-white" : "text-gray-800"
              )}>{stats.totalGenres}</div>
              <div className={cn(
                "font-medium",
                isDark ? "text-gray-400" : "text-gray-600"
              )}>Genre Tersedia</div>
            </div>
            <div className="text-center">
              <div className={cn(
                "flex items-center justify-center w-20 h-20 rounded-2xl shadow-lg mx-auto mb-4",
                isDark 
                  ? "bg-blue-800" 
                  : "bg-blue-600"
              )}>
                <TrendingUp className="w-10 h-10 text-white" />
              </div>
              <div className={cn(
                "text-4xl font-bold mb-2",
                isDark ? "text-white" : "text-gray-800"
              )}>{stats.newThisMonth}</div>
              <div className={cn(
                "font-medium",
                isDark ? "text-gray-400" : "text-gray-600"
              )}>Baru Bulan Ini</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Stories Carousel */}
      {featuredPosts.length > 0 && (
        <section className={cn(
          "py-16",
          isDark ? "bg-gray-900" : "bg-blue-50"
        )}>
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <Badge className={cn(
                "px-6 py-3 mb-6 font-semibold text-lg shadow-lg border-2",
                isDark 
                  ? "bg-blue-600 text-white border-blue-400" 
                  : "bg-blue-500 text-white border-blue-200"
              )}>
                <Star className="w-5 h-5 mr-2" />
                Cerita Unggulan Minggu Ini
              </Badge>
              <h2 className={cn(
                "text-4xl md:text-5xl font-bold mb-4",
                isDark ? "text-white" : "text-gray-800"
              )}>Pilihan Terbaik</h2>
              <p className={cn(
                "text-xl max-w-3xl mx-auto font-medium",
                isDark ? "text-gray-400" : "text-gray-600"
              )}>
                Koleksi cerita terbaik yang dipilih secara khusus untuk Anda
              </p>
            </div>
            
            <Carousel className="max-w-6xl mx-auto">
              <CarouselContent className="-ml-4">
                {featuredPosts.map((post, index) => (
                  <CarouselItem key={post.id} className="pl-4 md:basis-1/2 lg:basis-1/3">
                    <Card className={cn(
                      "border-2 shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer overflow-hidden transform hover:-translate-y-2",
                      isDark 
                        ? "border-gray-700 bg-gray-800" 
                        : "border-blue-200 bg-white"
                    )} onClick={() => window.location.href = `/post/${post.id}`}>
                      <div className={cn(
                        "aspect-video overflow-hidden relative",
                        isDark 
                          ? "bg-gray-700" 
                          : "bg-blue-100"
                      )}>
                        {post.thumbnail_url ? (
                          <img
                            src={post.thumbnail_url}
                            alt={post.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className={cn(
                            "w-full h-full flex items-center justify-center",
                            isDark 
                              ? "bg-gray-700" 
                              : "bg-blue-200"
                          )}>
                            <FileText className={cn(
                              "w-16 h-16",
                              isDark ? "text-gray-500" : "text-blue-400"
                            )} />
                          </div>
                        )}
                        <Badge className={cn(
                          `absolute top-4 left-4 ${genreColors[post.genre]} text-white border-2 shadow-md px-3 py-1 font-medium`,
                          isDark ? "border-gray-800" : "border-white"
                        )}>
                          {genreLabels[post.genre]}
                        </Badge>
                      </div>
                      <CardContent className={cn(
                        "p-6",
                        isDark ? "bg-gray-800" : "bg-white"
                      )}>
                        <h3 className={cn(
                          "font-bold text-xl line-clamp-2 mb-4 transition-colors",
                          isDark 
                            ? "text-white group-hover:text-blue-400" 
                            : "text-gray-800 group-hover:text-blue-600"
                        )}>
                          {post.title}
                        </h3>
                        <div className={cn(
                          "flex items-center justify-between text-sm",
                          isDark ? "text-gray-400" : "text-gray-600"
                        )}>
                          <span>{post.profiles.full_name || 'Anonim'}</span>
                          <span>{format(new Date(post.created_at), 'dd MMM', { locale: id })}</span>
                        </div>
                      </CardContent>
                    </Card>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className={cn(
                "text-white border-2 -left-16",
                isDark 
                  ? "bg-blue-600 border-gray-600" 
                  : "bg-blue-500 border-blue-200"
              )} />
              <CarouselNext className={cn(
                "text-white border-2 -right-16",
                isDark 
                  ? "bg-blue-600 border-gray-600" 
                  : "bg-blue-500 border-blue-200"
              )} />
            </Carousel>
          </div>
        </section>
      )}

      {/* Features Section */}
      <section className={cn(
        "py-20",
        isDark ? "bg-gray-800" : "bg-white"
      )}>
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className={cn(
              "px-6 py-3 mb-6 font-semibold text-lg shadow-lg border-2",
              isDark 
                ? "bg-blue-600 text-white border-blue-400" 
                : "bg-blue-500 text-white border-blue-200"
            )}>
              <Zap className="w-5 h-5 mr-2" />
              Mengapa Memilih Kami?
            </Badge>
            <h2 className={cn(
              "text-4xl md:text-5xl font-bold mb-4",
              isDark ? "text-white" : "text-gray-800"
            )}>Keunggulan Platform</h2>
            <p className={cn(
              "text-xl max-w-3xl mx-auto font-medium",
              isDark ? "text-gray-400" : "text-gray-600"
            )}>
              Platform cerita digital terlengkap untuk menulis dan membaca
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <Card className={cn(
              "p-8 hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 border-2 shadow-lg",
              isDark 
                ? "border-gray-700 bg-gray-800" 
                : "border-blue-200 bg-white"
            )}>
              <div className={cn(
                "flex items-center justify-center w-20 h-20 rounded-2xl shadow-md mx-auto mb-6",
                isDark 
                  ? "bg-blue-600" 
                  : "bg-blue-400"
              )}>
                <Heart className="w-10 h-10 text-white" />
              </div>
              <h3 className={cn(
                "font-bold text-2xl mb-4",
                isDark ? "text-white" : "text-gray-800"
              )}>Cinta Cerita</h3>
              <p className={cn(
                "font-medium",
                isDark ? "text-gray-400" : "text-gray-600"
              )}>
                Koleksi ribuan cerita dari berbagai genre yang akan memanjakan imajinasi Anda
              </p>
            </Card>
            
            <Card className={cn(
              "p-8 hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 border-2 shadow-lg",
              isDark 
                ? "border-gray-700 bg-gray-800" 
                : "border-blue-200 bg-white"
            )}>
              <div className={cn(
                "flex items-center justify-center w-20 h-20 rounded-2xl shadow-md mx-auto mb-6",
                isDark 
                  ? "bg-blue-700" 
                  : "bg-blue-500"
              )}>
                <Clock className="w-10 h-10 text-white" />
              </div>
              <h3 className={cn(
                "font-bold text-2xl mb-4",
                isDark ? "text-white" : "text-gray-800"
              )}>Update Berkala</h3>
              <p className={cn(
                "font-medium",
                isDark ? "text-gray-400" : "text-gray-600"
              )}>
                Cerita baru ditambahkan setiap hari dari penulis berbakat seluruh Indonesia
              </p>
            </Card>
            
            <Card className={cn(
              "p-8 hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 border-2 shadow-lg",
              isDark 
                ? "border-gray-700 bg-gray-800" 
                : "border-blue-200 bg-white"
            )}>
              <div className={cn(
                "flex items-center justify-center w-20 h-20 rounded-2xl shadow-md mx-auto mb-6",
                isDark 
                  ? "bg-blue-500" 
                  : "bg-blue-300"
              )}>
                <Users className="w-10 h-10 text-white" />
              </div>
              <h3 className={cn(
                "font-bold text-2xl mb-4",
                isDark ? "text-white" : "text-gray-800"
              )}>Komunitas Aktif</h3>
              <p className={cn(
                "font-medium",
                isDark ? "text-gray-400" : "text-gray-600"
              )}>
                Bergabung dengan ribuan pembaca dan penulis yang berbagi passion yang sama
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Recent Stories Section */}
      <section className={cn(
        "py-16 border-b",
        isDark 
          ? "bg-gray-900 border-gray-700" 
          : "bg-blue-50 border-blue-200"
      )}>
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-12">
            <div>
              <Badge className={cn(
                "px-6 py-3 mb-6 font-semibold text-lg shadow-lg border-2",
                isDark 
                  ? "bg-blue-600 text-white border-blue-400" 
                  : "bg-blue-500 text-white border-blue-200"
              )}>
                <Clock className="w-5 h-5 mr-2" />
                Terbaru
              </Badge>
              <h2 className={cn(
                "text-4xl md:text-5xl font-bold mb-4",
                isDark ? "text-white" : "text-gray-800"
              )}>Cerita Terkini</h2>
              <p className={cn(
                "text-xl font-medium",
                isDark ? "text-gray-400" : "text-gray-600"
              )}>
                Karya terbaru dari komunitas penulis kami
              </p>
            </div>
            <div className="mt-6 md:mt-0">
              <Button variant="outline" className={cn(
                "font-semibold text-lg px-8 py-4 shadow-lg transition-all duration-300 transform hover:scale-105 border-2",
                isDark 
                  ? "bg-blue-600 text-white border-gray-600" 
                  : "bg-blue-500 text-white border-blue-200"
              )} asChild>
                <Link to="/all-posts" className="flex items-center gap-3">
                  Lihat Semua
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-4 mb-12 items-center justify-between">
            <div className="flex gap-4 flex-wrap">
              <Select value={genreFilter} onValueChange={setGenreFilter}>
                <SelectTrigger className={cn(
                  "w-[200px] font-medium border-2",
                  isDark 
                    ? "bg-gray-800 border-gray-600 text-white" 
                    : "bg-white border-blue-200"
                )}>
                  <SelectValue placeholder="Filter berdasarkan genre" />
                </SelectTrigger>
                <SelectContent className={cn(
                  "border-2",
                  isDark 
                    ? "bg-gray-800 border-gray-600" 
                    : "bg-white border-blue-200"
                )}>
                  <SelectItem value="all">Semua Genre</SelectItem>
                  <SelectItem value="romance">Romantis</SelectItem>
                  <SelectItem value="folklore">Folklore</SelectItem>
                  <SelectItem value="horror">Horor</SelectItem>
                  <SelectItem value="fantasy">Fantasi</SelectItem>
                  <SelectItem value="teen">Remaja</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortOrder} onValueChange={(v) => setSortOrder(v as 'newest' | 'oldest')}>
                <SelectTrigger className={cn(
                  "w-[200px] font-medium border-2",
                  isDark 
                    ? "bg-gray-800 border-gray-600 text-white" 
                    : "bg-white border-blue-200"
                )}>
                  <SelectValue placeholder="Urutkan berdasarkan" />
                </SelectTrigger>
                <SelectContent className={cn(
                  "border-2",
                  isDark 
                    ? "bg-gray-800 border-gray-600" 
                    : "bg-white border-blue-200"
                )}>
                  <SelectItem value="newest">Terbaru</SelectItem>
                  <SelectItem value="oldest">Terlama</SelectItem>
                </SelectContent>
              </Select>

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-[250px] text-left font-medium border-2",
                      isDark 
                        ? "bg-gray-800 border-gray-600 text-white" 
                        : "bg-white border-blue-200",
                      !dateFilter && (isDark ? "text-gray-500" : "text-gray-500")
                    )}
                  >
                    <CalendarIcon className="mr-3 h-5 w-5" />
                    {dateFilter ? (
                      format(dateFilter, "PPP", { locale: id })
                    ) : (
                      <span>Pilih tanggal</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className={cn(
                  "w-auto p-0 border-2",
                  isDark 
                    ? "bg-gray-800 border-gray-600" 
                    : "bg-white border-blue-200"
                )} align="start">
                  <Calendar
                    mode="single"
                    selected={dateFilter}
                    onSelect={setDateFilter}
                    initialFocus
                    locale={id}
                  />
                </PopoverContent>
              </Popover>

              {dateFilter && (
                <Button variant="ghost" onClick={clearDateFilter} className={cn(
                  "font-medium",
                  isDark 
                    ? "text-blue-400 hover:bg-gray-700" 
                    : "text-blue-600 hover:bg-blue-50"
                )}>
                  Hapus Tanggal
                </Button>
              )}
            </div>

            <Button variant="outline" onClick={fetchPosts} className={cn(
              "font-semibold text-lg px-8 py-4 shadow-lg transition-all duration-300 transform hover:scale-105 border-2",
              isDark 
                ? "bg-blue-600 text-white border-gray-600" 
                : "bg-blue-500 text-white border-blue-200"
            )}>
              <RefreshCw className="h-5 w-5 mr-2" />
              Segarkan
            </Button>
          </div>

          {loading ? (
            <div className="flex justify-center items-center min-h-[400px]">
              <Loader2 className={cn(
                "h-16 w-16 animate-spin",
                isDark ? "text-blue-400" : "text-blue-500"
              )} />
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-20">
              <FileText className={cn(
                "w-20 h-20 mx-auto mb-6",
                isDark ? "text-gray-600" : "text-blue-400"
              )} />
              <p className={cn(
                "text-3xl font-bold mb-4",
                isDark ? "text-white" : "text-gray-800"
              )}>Tidak ada cerita ditemukan</p>
              <p className={cn(
                "text-xl mb-8 font-medium",
                isDark ? "text-gray-400" : "text-gray-600"
              )}>Coba ubah filter atau jadilah yang pertama membuat cerita!</p>
              <Button className={cn(
                "font-semibold text-lg px-12 py-6 shadow-lg transition-all duration-300 transform hover:scale-105 border-2",
                isDark 
                  ? "bg-blue-600 hover:bg-blue-700 text-white border-gray-600" 
                  : "bg-blue-500 hover:bg-blue-600 text-white border-blue-200"
              )} asChild>
                <Link to="/create-post">
                  <PenTool className="w-6 h-6 mr-3" />
                  Tulis Cerita Pertama
                </Link>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {posts.map((post) => (
                <div key={post.id} className={cn(
                  "border-2 shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 group",
                  isDark 
                    ? "border-gray-700 bg-gray-800" 
                    : "border-blue-200 bg-white"
                )}>
                  <PostCard
                    id={post.id}
                    title={post.title}
                    thumbnail={post.thumbnail_url}
                    genre={post.genre}
                    authorName={post.profiles.full_name || 'Anonim'}
                    createdAt={post.created_at}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className={cn(
        "py-20",
        isDark 
          ? "bg-gray-800 text-white" 
          : "bg-blue-500 text-white"
      )}>
        <div className="container mx-auto px-4 text-center">
          <Badge className={cn(
            "px-8 py-4 mb-8 font-bold text-xl shadow-lg border-2",
            isDark 
              ? "bg-gray-800 text-blue-400 border-gray-600" 
              : "bg-white text-blue-600 border-blue-200"
          )}>
            <Flame className="w-6 h-6 mr-3" />
            Bergabung Sekarang
          </Badge>
          <h2 className="text-4xl md:text-6xl font-bold mb-8">Mulai Perjalanan Menulis Anda</h2>
          <p className="text-2xl mb-12 max-w-3xl mx-auto opacity-90 font-medium">
            Jadilah bagian dari komunitas penulis dan pembaca yang terus berkembang
          </p>
          <div className="flex flex-col md:flex-row gap-8 justify-center">
            <Button size="lg" className={cn(
              "font-bold text-xl px-16 py-8 shadow-xl transition-all duration-300 transform hover:scale-105 border-2",
              isDark 
                ? "bg-gray-800 text-blue-400 border-gray-600 hover:bg-gray-700" 
                : "bg-white text-blue-600 border-blue-200 hover:bg-blue-50"
            )} asChild>
              <Link to="/create-post" className="flex items-center gap-4">
                <PenTool className="w-8 h-8" />
                Mulai Menulis
              </Link>
            </Button>
            <Button size="lg" variant="outline" className={cn(
              "font-bold text-xl px-16 py-8 transition-all duration-300 transform hover:scale-105 border-2",
              isDark 
                ? "bg-transparent text-white border-gray-600 hover:bg-gray-800" 
                : "bg-transparent text-white border-white hover:bg-white"
            )} asChild>
              <Link to="/all-posts" className="flex items-center gap-4">
                <Eye className="w-8 h-8" />
                Jelajahi Cerita
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </Layout>
  );
}
