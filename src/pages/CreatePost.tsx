import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { id } from 'date-fns/locale';
import { cn } from '@/lib/utils';

export default function CreatePost() {
  const { user, userRole } = useAuth();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [genre, setGenre] = useState('');
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [publishDate, setPublishDate] = useState<Date>(new Date());
  const [publishNow, setPublishNow] = useState(true);

  useEffect(() => {
    if (!user || userRole !== 'admin') {
      navigate('/');
      toast.error('Anda harus admin untuk membuat postingan');
    }
  }, [user, userRole, navigate]);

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
      let thumbnailUrl = null;
      if (thumbnail) {
        thumbnailUrl = await uploadImage(thumbnail);
      }

      const { data: post, error: postError } = await supabase
        .from('posts')
        .insert([{
          title,
          content,
          genre: genre as Database['public']['Enums']['post_genre'],
          thumbnail_url: thumbnailUrl,
          author_id: user!.id,
          published_at: publishNow ? new Date().toISOString() : publishDate.toISOString(),
        }])
        .select()
        .single();

      if (postError) throw postError;

      toast.success('Cerita berhasil dipublikasikan!');
      navigate(`/post/${post.id}`);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Gagal mempublikasikan cerita';
      toast.error(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  if (!user || userRole !== 'admin') {
    return null;
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl">Buat Cerita Baru</CardTitle>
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
                    Upload Thumbnail
                  </Button>
                  <input
                    id="thumbnail"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleThumbnailChange}
                  />
                  {thumbnailPreview && (
                    <img
                      src={thumbnailPreview}
                      alt="Pratinjau thumbnail"
                      className="h-20 w-32 object-cover rounded-lg"
                    />
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Tanggal Publikasi</Label>
                <div className="flex items-center gap-4">
                  <div className="flex items-center space-x-2">
                    <input
                      type="radio"
                      id="publish-now"
                      name="publish-option"
                      checked={publishNow}
                      onChange={() => setPublishNow(true)}
                      className="text-primary"
                    />
                    <Label htmlFor="publish-now" className="text-sm font-medium">
                      Publikasikan Sekarang
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="radio"
                      id="publish-later"
                      name="publish-option"
                      checked={!publishNow}
                      onChange={() => setPublishNow(false)}
                      className="text-primary"
                    />
                    <Label htmlFor="publish-later" className="text-sm font-medium">
                      Jadwalkan Tanggal
                    </Label>
                  </div>
                  {!publishNow && (
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          type="button"
                          variant="outline"
                          className={cn(
                            "w-[240px] justify-start text-left font-normal",
                            !publishDate && "text-muted-foreground"
                          )}
                        >
                          <Calendar className="mr-2 h-4 w-4" />
                          {publishDate ? (
                            format(publishDate, "PPP", { locale: id })
                          ) : (
                            <span>Pilih tanggal</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <CalendarComponent
                          mode="single"
                          selected={publishDate}
                          onSelect={setPublishDate}
                          initialFocus
                          locale={id}
                        />
                      </PopoverContent>
                    </Popover>
                  )}
                </div>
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
                      Mempublikasikan...
                    </>
                  ) : (
                    'Publikasikan Cerita'
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/')}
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
