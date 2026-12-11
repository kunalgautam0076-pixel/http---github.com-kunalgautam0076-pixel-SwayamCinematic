import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Heart, MessageSquare, Download, Lock, Send, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import BlurImage from '../components/common/BlurImage';

export default function ClientGalleryPage() {
  const { slug } = useParams();
  const [pin, setPin] = useState('');
  const [gallery, setGallery] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const [activeCommentPhoto, setActiveCommentPhoto] = useState(null);
  const [commentText, setCommentText] = useState('');

  const handleVerify = async (e) => {
    e.preventDefault();
    setVerifying(true);
    try {
      const { data } = await api.post(`/client-galleries/${slug}/verify`, { pin });
      setGallery(data.gallery);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid PIN.');
    } finally {
      setVerifying(false);
    }
  };

  const toggleFavorite = async (photoId) => {
    try {
      const { data } = await api.patch(`/client-galleries/${slug}/favorite`, { photoId });
      setGallery((prev) => ({
        ...prev,
        photos: prev.photos.map((p) =>
          p._id === photoId ? { ...p, isFavorite: data.isFavorite } : p
        ),
      }));
    } catch {
      toast.error('Could not update favorite.');
    }
  };

  const handleAddComment = async (photoId) => {
    if (!commentText.trim()) return;
    try {
      const { data } = await api.post(`/client-galleries/${slug}/comment`, {
        photoId,
        author: gallery.clientName,
        text: commentText,
      });
      setGallery((prev) => ({
        ...prev,
        photos: prev.photos.map((p) => (p._id === photoId ? { ...p, comments: data.comments } : p)),
      }));
      setCommentText('');
      toast.success('Retouching note saved.');
    } catch {
      toast.error('Could not save comment.');
    }
  };

  const handleSubmitSelection = async () => {
    try {
      const { data } = await api.post(`/client-galleries/${slug}/submit-selection`);
      setGallery((prev) => ({ ...prev, selectionSubmitted: true }));
      toast.success(data.message);
    } catch {
      toast.error('Failed to submit selection.');
    }
  };

  if (!gallery) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center">
        <Lock className="w-8 h-8 text-gold-500 mx-auto mb-4" />
        <h1 className="text-3xl font-serif mb-2">Private Gallery Access</h1>
        <p className="text-xs uppercase tracking-widest text-muted-light dark:text-muted-dark mb-6">
          Album: {slug}
        </p>
        <form onSubmit={handleVerify} className="space-y-4">
          <input
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Enter 4-digit Access PIN"
            required
            className="w-full min-h-[48px] px-4 text-center tracking-[0.3em] bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xs"
          />
          <button
            type="submit"
            disabled={verifying}
            className="min-h-[48px] w-full bg-ink-light text-canvas-light dark:bg-gold-500 dark:text-canvas-dark text-xs uppercase tracking-widest font-semibold"
          >
            {verifying ? 'Unlocking...' : 'Unlock Proof Gallery'}
          </button>
        </form>
      </div>
    );
  }

  const favoriteCount = gallery.photos.filter((p) => p.isFavorite).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-border-light dark:border-border-dark mb-10">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-gold-600 dark:text-gold-400">
            Client Proofing • {gallery.clientName}
          </p>
          <h1 className="text-3xl sm:text-5xl mt-1">{gallery.title}</h1>
          <p className="text-sm text-muted-light dark:text-muted-dark mt-2">
            {favoriteCount} of {gallery.photos.length} frames marked for retouching
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          {gallery.downloadUnlocked ? (
            <a
              href={`${import.meta.env.VITE_API_URL || '/api'}/client-galleries/${slug}/download-zip`}
              className="min-h-[44px] px-5 bg-gold-500 text-canvas-dark text-xs uppercase tracking-widest font-semibold flex items-center gap-2 rounded-xs"
            >
              <Download className="w-4 h-4" /> Download All (ZIP)
            </a>
          ) : (
            <span className="min-h-[44px] px-4 border border-border-light dark:border-border-dark text-xs uppercase tracking-widest flex items-center gap-2 text-muted-light dark:text-muted-dark">
              <Lock className="w-3.5 h-3.5" /> Watermarked Proofs
            </span>
          )}

          <button
            type="button"
            disabled={gallery.selectionSubmitted}
            onClick={handleSubmitSelection}
            className="min-h-[44px] px-5 bg-ink-light text-canvas-light dark:bg-surface-dark dark:border dark:border-gold-500 text-xs uppercase tracking-widest font-semibold flex items-center gap-2 rounded-xs disabled:opacity-60"
          >
            <CheckCircle className="w-4 h-4" />
            {gallery.selectionSubmitted ? 'Selection Submitted' : 'Submit Final Selection'}
          </button>
        </div>
      </div>

      {/* Proof Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {gallery.photos.map((photo) => (
          <div
            key={photo._id}
            className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xs overflow-hidden"
          >
            <div className="aspect-[4/3] w-full overflow-hidden">
              <BlurImage
                src={photo.displayUrl}
                alt={photo.filename}
                protectedMode={!gallery.downloadUnlocked}
              />
            </div>

            <div className="p-4 flex items-center justify-between">
              <span className="text-xs text-muted-light dark:text-muted-dark truncate">
                {photo.filename}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleFavorite(photo._id)}
                  aria-label="Favorite photo"
                  className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-subtle-light dark:hover:bg-subtle-dark"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      photo.isFavorite ? 'fill-red-500 text-red-500' : 'text-muted-light'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveCommentPhoto(activeCommentPhoto === photo._id ? null : photo._id)
                  }
                  aria-label="Toggle notes"
                  className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-subtle-light dark:hover:bg-subtle-dark relative"
                >
                  <MessageSquare className="w-4 h-4" />
                  {photo.comments?.length > 0 && (
                    <span className="absolute top-1 right-1 w-2 h-2 bg-gold-500 rounded-full" />
                  )}
                </button>
                {gallery.downloadUnlocked && photo.downloadUrl && (
                  <a
                    href={photo.downloadUrl}
                    download={photo.filename}
                    target="_blank"
                    rel="noreferrer"
                    className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-subtle-light dark:hover:bg-subtle-dark text-gold-500"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>

            {activeCommentPhoto === photo._id && (
              <div className="px-4 pb-4 pt-2 border-t border-border-light dark:border-border-dark space-y-3">
                {photo.comments?.map((c, i) => (
                  <p key={i} className="text-xs bg-subtle-light dark:bg-subtle-dark p-2 rounded-xs">
                    <strong>{c.author}:</strong> {c.text}
                  </p>
                ))}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Add retouching note..."
                    className="flex-1 text-xs px-3 py-2 bg-transparent border border-border-light dark:border-border-dark rounded-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddComment(photo._id)}
                    className="px-3 bg-gold-500 text-canvas-dark rounded-xs"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}