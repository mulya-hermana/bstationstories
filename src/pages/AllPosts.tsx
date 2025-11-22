import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';
import Layout from '@/components/Layout';
import PostCard from '@/components/PostCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Search, Filter, BookOpen, Calendar } from 'lucide-react';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { id as dateLocale } from 'date-fns/locale';
import { cn } from '@/lib/utils';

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

interface CategoryCount {
  genre: string;
  count: number;
}

export default function AllPosts() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [categoryCounts, setCategoryCounts] = useState<CategoryCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [genreFilter, setGenreFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'title'>('newest');
  const [monthFilter, setMonthFilter] = useState<string>('all');
  const [yearFilter, setYearFilter] = useState<string>('all');

  useEffect(() => {
    fetchPosts();
    fetchCategoryCounts();
  }, [searchTerm, genreFilter, sortBy, monthFilter, yearFilter]);

  const fetchPosts = async () => {
    setLoading(true);
    let query = supabase
      .from('posts')
      .select('*, profiles(full_name)');

    if (searchTerm) {
      query = query.ilike('title', `%${searchTerm}%`);
    }

    if (genreFilter !== 'all') {
      query = query.eq('genre', genreFilter as Database['public']['Enums']['post_genre']);
    }

    if (monthFilter !== 'all' && yearFilter !== 'all') {
      const startDate = `${yearFilter}-${monthFilter}-01`;
      const endDate = `${yearFilter}-${monthFilter}-31`;
      query = query.gte('created_at', startDate).lte('created_at', endDate);
    } else if (monthFilter !== 'all') {
      query = query.gte('created_at', `${new Date().getFullYear()}-${monthFilter}-01`);
    } else if (yearFilter !== 'all') {
      query = query.gte('created_at', `${yearFilter}-01-01`).lte('created_at', `${yearFilter}-12-31`);
    }

    if (sortBy === 'newest') {
      query = query.order('created_at', { ascending: false });
    } else if (sortBy === 'oldest') {
      query = query.order('created_at', { ascending: true });
    } else if (sortBy === 'title') {
      query = query.order('title', { ascending: true });
    }

    const { data, error } = await query;

    if (!error && data) {
      setPosts(data);
    }
    setLoading(false);
  };

  const fetchCategoryCounts = async () => {
    const { data, error } = await supabase
      .from('posts')
      .select('genre');

    if (!error && data) {
      const counts = data.reduce((acc: Record<string, number>, post) => {
        acc[post.genre] = (acc[post.genre] || 0) + 1;
        return acc;
      }, {});

      const categoryData: CategoryCount[] = Object.entries(counts).map(([genre, count]) => ({
        genre,
        count
      }));

      setCategoryCounts(categoryData);
    }
  };

  const getTotalPosts = () => {
    return categoryCounts.reduce((total, cat) => total + cat.count, 0);
  };

  const getMonthOptions = () => {
    return [
      { value: '01', label: 'Januari' },
      { value: '02', label: 'Februari' },
      { value: '03', label: 'Maret' },
      { value: '04', label: 'April' },
      { value: '05', label: 'Mei' },
      { value: '06', label: 'Juni' },
      { value: '07', label: 'Juli' },
      { value: '08', label: 'Agustus' },
      { value: '09', label: 'September' },
      { value: '10', label: 'Oktober' },
      { value: '11', label: 'November' },
      { value: '12', label: 'Desember' },
    ];
  };

  const getYearOptions = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = currentYear; i >= 2020; i--) {
      years.push({ value: i.toString(), label: i.toString() });
    }
    return years;
  };

  const genreLabels: Record<string, string> = {
    romance: 'Romantis',
    folklore: 'Folklore',
    horror: 'Horor',
    fantasy: 'Fantasi',
    teen: 'Remaja',
  };

  const genreColors: Record<string, string> = {
    romance: 'bg-pink-500',
    folklore: 'bg-green-500',
    horror: 'bg-red-500',
    fantasy: 'bg-purple-500',
    teen: 'bg-blue-500',
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4 flex items-center gap-3">
            <BookOpen className="h-10 w-10 text-primary" />
            Semua Cerita
          </h1>
          <p className="text-xl text-muted-foreground">
            Jelajahi {getTotalPosts()} cerita dari berbagai genre
          </p>
        </div>

        {/* Category Statistics */}
        <div className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Statistik Kategori
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-sm">
                    Semua: {getTotalPosts()}
                  </Badge>
                </div>
                {categoryCounts.map((category) => (
                  <div key={category.genre} className="flex items-center gap-2">
                    <Badge className={`${genreColors[category.genre]} text-white`}>
                      {genreLabels[category.genre]}: {category.count}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-wrap gap-4 items-center">
                <div className="flex-1 min-w-[200px]">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Cari judul cerita..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                
                <Select value={genreFilter} onValueChange={setGenreFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter genre" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Genre</SelectItem>
                    <SelectItem value="romance">Romantis</SelectItem>
                    <SelectItem value="folklore">Folklore</SelectItem>
                    <SelectItem value="horror">Horor</SelectItem>
                    <SelectItem value="fantasy">Fantasi</SelectItem>
                    <SelectItem value="teen">Remaja</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={monthFilter} onValueChange={setMonthFilter}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Bulan" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Bulan</SelectItem>
                    {getMonthOptions().map((month) => (
                      <SelectItem key={month.value} value={month.value}>
                        {month.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={yearFilter} onValueChange={setYearFilter}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue placeholder="Tahun" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Tahun</SelectItem>
                    {getYearOptions().map((year) => (
                      <SelectItem key={year.value} value={year.value}>
                        {year.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={sortBy} onValueChange={(value) => setSortBy(value as 'newest' | 'oldest' | 'title')}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Urutkan" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Terbaru</SelectItem>
                    <SelectItem value="oldest">Terlama</SelectItem>
                    <SelectItem value="title">Judul (A-Z)</SelectItem>
                  </SelectContent>
                </Select>

                <Button variant="outline" onClick={fetchPosts}>
                  Refresh
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Posts Grid */}
        {loading ? (
          <div className="flex justify-center items-center min-h-[400px]">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20">
            <BookOpen className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <p className="text-2xl text-muted-foreground">Tidak ada cerita ditemukan</p>
            <p className="text-muted-foreground mt-2">Coba ubah filter atau kata kunci pencarian</p>
          </div>
        ) : (
          <>
            <div className="mb-4 text-sm text-muted-foreground">
              Menampilkan {posts.length} cerita
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  id={post.id}
                  title={post.title}
                  thumbnail={post.thumbnail_url}
                  genre={post.genre}
                  authorName={post.profiles.full_name || 'Anonim'}
                  createdAt={post.created_at}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
