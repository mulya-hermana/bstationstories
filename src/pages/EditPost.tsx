import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';
import Layout from '@/components/Layout';
import RichTextEditor from '@/components/RichTextEditor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Loader2, Upload, Calendar, Clock } from 'lucide-react';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { id as dateLocale } from 'date-fns/locale';
import { cn } from '@/lib/utils';

interface Post {
  id: string;
  title: string;
  content: string;
  thumbnail_url: string | null;
  genre: string;
  author_id: string;
  created_at: string;
}

export default function EditPost() {
  const { user, userRole } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [genre, setGenre] = useState('');
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [existingThumbnail, setExistingThumbnail] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [publishDate, setPublishDate] = useState<Date>(new Date());
  const [publishNow, setPublishNow] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || userRole !== 'admin') {
      navigate('/');
      toast.error('Anda harus admin untuk mengedit postingan');
      return;
    }
    
    if (id) {
      fetchPost();
    }
  }, [user, userRole, navigate, id]);

  const fetchPost = async () => {
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .eq('id', id)
      .single();

    if (!error && data) {
      setTitle(data.title);
      setContent(data.content);
      setGenre(data.genre);
      setExistingThumbnail(data.thumbnail_url);
      setPublishDate(new Date(data.created_at));
    } else {
      toast.error('Postingan tidak ditemukan');
      navigate('/');
    }
    setLoading(false);
  };

  const uploadImage = async (file: File): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError, data } = await supabase.storage
      .from('post-images')
      .upload(filePath, file);

    if (uploadError) {
      throw uploadError;
    }

    const { data: { publicUrl } } = supabase.storage
      .from('post-images')
      .getPublicUrl(filePath);

    return publicUrl;
  };

  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setThumbnail(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setThumbnailPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title || !content || !genre) {
      toast.error('Mohon isi semua field');
      return;
    }

    setSaving(true);

    try {
      let thumbnailUrl = existingThumbnail;
      if (thumbnail) {
        thumbnailUrl = await uploadImage(thumbnail);
      }

      // Update post with new created_at date
      const updateData: {
        title: string;
        content: string;
        genre: Database['public']['Enums']['post_genre'];
        thumbnail_url: string | null;
        updated_at: string;
        created_at?: string;
      } = {
        title,
        content,
        genre: genre as Database['public']['Enums']['post_genre'],
        thumbnail_url: thumbnailUrl,
        updated_at: new Date().toISOString(),
      };

      // Add created_at update only if date was changed
      if (!publishNow) {
        updateData.created_at = publishDate.toISOString();
      }

      const { data: post, error: postError } = await supabase
        .from('posts')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (postError) throw postError;

      toast.success('Cerita berhasil diperbarui!');
      navigate(`/post/${post.id}`);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Gagal memperbarui cerita';
      toast.error(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  if (!user || userRole !== 'admin') {
    return null;
  }

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center min-h-[60vh]">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl">Edit Cerita</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Judul</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Masukkan judul cerita Anda"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="genre">Genre</Label>
                <Select value={genre} onValueChange={setGenre} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih genre" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="romance">Romantis</SelectItem>
                    <SelectItem value="folklore">Folklore</SelectItem>
                    <SelectItem value="horror">Horor</SelectItem>
                    <SelectItem value="fantasy">Fantasi</SelectItem>
                    <SelectItem value="teen">Remaja</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="thumbnail">Thumbnail (Gambar Sampul)</Label>
                <div className="flex items-center gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById('thumbnail')?.click()}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Ganti Thumbnail
                  </Button>
                  <input
                    id="thumbnail"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleThumbnailChange}
                  />
                  {(thumbnailPreview || existingThumbnail) && (
                    <img
                      src={thumbnailPreview || existingThumbnail || ''}
                      alt="Pratinjau thumbnail"
                      className="h-20 w-32 object-cover rounded-lg"
                    />
                  )}
                </div>
              </div>

              {/* Tanggal Publish Section */}
              <div className="space-y-4 p-4 border rounded-lg bg-gray-50 dark:bg-gray-800">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="publishNow"
                    checked={publishNow}
                    onChange={(e) => setPublishNow(e.target.checked)}
                    className="rounded border-gray-300"
                  />
                  <Label htmlFor="publishNow" className="flex items-center gap-2 cursor-pointer">
                    <Clock className="h-4 w-4" />
                    Gunakan tanggal publish saat ini
                  </Label>
                </div>

                {!publishNow && (
                  <div className="space-y-2">
                    <Label>Atur Tanggal Publish</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !publishDate && "text-muted-foreground"
                          )}
                        >
                          <Calendar className="mr-2 h-4 w-4" />
                          {publishDate ? (
                            format(publishDate, "PPP", { locale: dateLocale })
                          ) : (
                            <span>Pilih tanggal publish</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <CalendarComponent
                          mode="single"
                          selected={publishDate}
                          onSelect={setPublishDate}
                          initialFocus
                          locale={dateLocale}
                        />
                      </PopoverContent>
                    </Popover>
                    <p className="text-sm text-muted-foreground">
                      Catatan: Mengubah tanggal publish akan mempengaruhi urutan cerita
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label>Konten</Label>
                <RichTextEditor
                  content={content}
                  onChange={setContent}
                  onImageAdd={uploadImage}
                />
              </div>

              <div className="flex gap-4">
                <Button type="submit" disabled={saving} className="flex-1">
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Memperbarui...
                    </>
                  ) : (
                    'Perbarui Cerita'
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(`/post/${id}`)}
                >
                  Batal
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
