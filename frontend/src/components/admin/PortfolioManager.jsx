import { useEffect, useState } from 'react';
import { Upload, Trash2, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';

const CATEGORIES = ['Weddings', 'Portraits', 'Editorial', 'Commercial', 'Events'];

export default function PortfolioManager() {
  const [items, setItems] = useState([]);
  const [files, setFiles] = useState([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Weddings');
  const [location, setLocation] = useState('');
  const [tags, setTags] = useState('');
  const [featured, setFeatured] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadPortfolio = async () => {
    const { data } = await api.get('/portfolio?limit=50');
    setItems(data.items || []);
  };

  useEffect(() => {
    loadPortfolio();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!files.length) return toast.error('Select at least one image.');

    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append('images', file));
    formData.append('title', title || 'Editorial Frame');
    formData.append('category', category);
    formData.append('location', location);
    formData.append('tags', tags);
    formData.append('featured', String(featured));

    setUploading(true);
    try {
      await api.post('/portfolio', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success(`Uploaded ${files.length} image(s) to Cloudinary.`);
      setFiles([]);
      setTitle('');
      setLocation('');
      setTags('');
      setFeatured(false);
      loadPortfolio();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const toggleFeatured = async (item) => {
    await api.put(`/portfolio/${item._id}`, { featured: !item.featured });
    setItems((prev) =>
      prev.map((i) => (i._id === item._id ? { ...i, featured: !i.featured } : i))
    );
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this portfolio item permanently?')) return;
    await api.delete(`/portfolio/${id}`);
    setItems((prev) => prev.filter((i) => i._id !== id));
    toast.success('Deleted.');
  };

  return (
    <div className="space-y-8">
      {/* Multi-Image Uploader */}
      <form
        onSubmit={handleUpload}
        className="p-6 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xs space-y-4"
      >
        <h3 className="text-xl font-serif">Upload Portfolio Photos</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title (e.g., Sunset Vows)"
            className="min-h-[44px] px-3 bg-transparent border border-border-light dark:border-border-dark rounded-xs text-sm"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="min-h-[44px] px-3 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xs text-sm"
          >
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location (e.g., Udaipur)"
            className="min-h-[44px] px-3 bg-transparent border border-border-light dark:border-border-dark rounded-xs text-sm"
          />
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="Tags (comma-separated)"
            className="min-h-[44px] px-3 bg-transparent border border-border-light dark:border-border-dark rounded-xs text-sm"
          />
        </div>

        <label className="block border-2 border-dashed border-border-light dark:border-border-dark p-6 text-center cursor-pointer hover:border-gold-500 transition-colors rounded-xs">
          <Upload className="w-6 h-6 mx-auto text-gold-500 mb-2" />
          <p className="text-sm">
            {files.length
              ? `${files.length} file(s) selected`
              : 'Click or drag & drop up to 20 high-res images (JPG, PNG, WebP)'}
          </p>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={(e) => setFiles(e.target.files)}
            className="hidden"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
            />
            Feature on Home Page
          </label>
          <button
            type="submit"
            disabled={uploading}
            className="min-h-[44px] px-6 bg-ink-light text-canvas-light dark:bg-gold-500 dark:text-canvas-dark text-xs uppercase tracking-widest font-semibold rounded-xs"
          >
            {uploading ? 'Uploading...' : 'Upload to Portfolio'}
          </button>
        </div>
      </form>

      {/* Portfolio Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {items.map((item) => (
          <div
            key={item._id}
            className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xs overflow-hidden"
          >
            <img
              src={item.thumbnailUrl || item.imageUrl}
              alt={item.title}
              className="w-full aspect-square object-cover"
            />
            <div className="p-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-medium truncate">{item.title}</p>
                <p className="text-[11px] text-muted-light dark:text-muted-dark">{item.category}</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => toggleFeatured(item)}
                  title="Toggle Featured"
                  className="p-1.5 hover:bg-subtle-light dark:hover:bg-subtle-dark rounded-xs"
                >
                  <Star
                    className={`w-4 h-4 ${
                      item.featured ? 'fill-gold-500 text-gold-500' : 'text-muted-light'
                    }`}
                  />
                </button>
                <button
                  onClick={() => handleDelete(item._id)}
                  title="Delete"
                  className="p-1.5 hover:bg-red-500/10 text-red-500 rounded-xs"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}