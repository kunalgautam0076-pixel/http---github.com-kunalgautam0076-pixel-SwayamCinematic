import { useEffect, useState } from 'react';
import { Lock, Unlock, Upload, Heart } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';

export default function GalleryManager() {
  const [galleries, setGalleries] = useState([]);
  const [form, setForm] = useState({
    title: '',
    clientName: '',
    clientEmail: '',
    pin: '',
    expiresAt: '',
  });
  const [uploadingId, setUploadingId] = useState(null);

  const loadGalleries = async () => {
    const { data } = await api.get('/client-galleries/admin/all');
    setGalleries(data.galleries || []);
  };

  useEffect(() => {
    loadGalleries();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/client-galleries/admin', form);
      toast.success('Private client gallery created & email sent!');
      setForm({ title: '', clientName: '', clientEmail: '', pin: '', expiresAt: '' });
      loadGalleries();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create gallery.');
    }
  };

  const handleUploadProofs = async (galleryId, fileList) => {
    if (!fileList?.length) return;
    const formData = new FormData();
    Array.from(fileList).forEach((f) => formData.append('images', f));
    setUploadingId(galleryId);
    try {
      await api.post(`/client-galleries/admin/${galleryId}/photos`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Proofs uploaded with automatic watermarking.');
      loadGalleries();
    } catch {
      toast.error('Upload failed.');
    } finally {
      setUploadingId(null);
    }
  };

  const handleToggleDownload = async (id) => {
    const { data } = await api.patch(`/client-galleries/admin/${id}/toggle-download`);
    setGalleries((prev) =>
      prev.map((g) => (g._id === id ? { ...g, downloadUnlocked: data.downloadUnlocked } : g))
    );
    toast.success(data.downloadUnlocked ? 'High-res downloads unlocked!' : 'Downloads locked.');
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleCreate}
        className="p-6 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xs space-y-4"
      >
        <h3 className="text-xl font-serif">Create Private Client Gallery</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <input
            required
            placeholder="Album Title (e.g., Priya & Kabir Wedding)"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="min-h-[44px] px-3 bg-transparent border border-border-light dark:border-border-dark rounded-xs text-sm"
          />
          <input
            required
            placeholder="Client Name"
            value={form.clientName}
            onChange={(e) => setForm({ ...form, clientName: e.target.value })}
            className="min-h-[44px] px-3 bg-transparent border border-border-light dark:border-border-dark rounded-xs text-sm"
          />
          <input
            required
            type="email"
            placeholder="Client Email"
            value={form.clientEmail}
            onChange={(e) => setForm({ ...form, clientEmail: e.target.value })}
            className="min-h-[44px] px-3 bg-transparent border border-border-light dark:border-border-dark rounded-xs text-sm"
          />
          <input
            required
            placeholder="Access PIN (e.g., 4829)"
            value={form.pin}
            onChange={(e) => setForm({ ...form, pin: e.target.value })}
            className="min-h-[44px] px-3 bg-transparent border border-border-light dark:border-border-dark rounded-xs text-sm"
          />
          <input
            type="date"
            value={form.expiresAt}
            onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
            className="min-h-[44px] px-3 bg-transparent border border-border-light dark:border-border-dark rounded-xs text-sm"
          />
          <button
            type="submit"
            className="min-h-[44px] bg-ink-light text-canvas-light dark:bg-gold-500 dark:text-canvas-dark text-xs uppercase tracking-widest font-semibold rounded-xs"
          >
            Create Gallery
          </button>
        </div>
      </form>

      {/* Galleries List */}
      <div className="space-y-4">
        {galleries.map((g) => {
          const favCount = g.photos?.filter((p) => p.isFavorite).length || 0;
          return (
            <div
              key={g._id}
              className="p-5 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div>
                <h4 className="text-lg font-serif">{g.title}</h4>
                <p className="text-xs text-muted-light dark:text-muted-dark">
                  {g.clientName} ({g.clientEmail}) • Slug: <code>/gallery/{g.slug}</code>
                </p>
                <div className="flex items-center gap-4 mt-2 text-xs">
                  <span>{g.photos?.length || 0} photos</span>
                  <span className="inline-flex items-center gap-1 text-red-500">
                    <Heart className="w-3.5 h-3.5 fill-red-500" /> {favCount} favorited
                  </span>
                  {g.selectionSubmitted && (
                    <span className="text-green-600 dark:text-green-400 font-medium">
                      ✓ Selection Submitted
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="min-h-[40px] px-4 border border-border-light dark:border-border-dark text-xs uppercase tracking-widest flex items-center gap-2 cursor-pointer hover:border-gold-500 rounded-xs">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingId === g._id ? 'Uploading...' : 'Add Photos'}
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleUploadProofs(g._id, e.target.files)}
                  />
                </label>

                <button
                  onClick={() => handleToggleDownload(g._id)}
                  className={`min-h-[40px] px-4 text-xs uppercase tracking-widest flex items-center gap-2 rounded-xs font-medium ${
                    g.downloadUnlocked
                      ? 'bg-green-600/15 text-green-600 dark:text-green-400 border border-green-600/40'
                      : 'bg-subtle-light dark:bg-subtle-dark text-muted-light dark:text-muted-dark'
                  }`}
                >
                  {g.downloadUnlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                  {g.downloadUnlocked ? 'Downloads Unlocked' : 'Lock / Proof Mode'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}