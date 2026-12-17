'use client';

import { Trash2, Upload } from 'lucide-react';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';

import { AdminPageHeader, AdminSectionCard } from '@/components/admin-shell';
import { StatePanel } from '@/components/ui';
import { apiFetch } from '@/lib/api';
import type { GalleryPhoto } from '@/lib/types';

export default function AdminGalleryPage() {
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Match Day');
  const [imageUrl, setImageUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function loadPhotos() {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ photos: GalleryPhoto[] }>('/gallery');
      setPhotos(res.photos || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load gallery');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPhotos();
  }, []);

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setError('Please choose an image smaller than 3 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleUpload(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!imageUrl.trim()) {
      setError('Please upload an image file or paste an image URL.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<{ photo: GalleryPhoto }>('/gallery', {
        method: 'POST',
        body: {
          title: title.trim(),
          category: category.trim() || 'Match Day',
          imageUrl: imageUrl.trim(),
        },
      });
      setPhotos((prev) => [res.photo, ...prev]);
      setTitle('');
      setImageUrl('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload photo');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await apiFetch(`/gallery/${id}`, { method: 'DELETE' });
      setPhotos((prev) => prev.filter((item) => (item._id || item.id) !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete photo');
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Media"
        title="Club Gallery"
        description="Upload match day photos, facility shots, and tournament highlights."
      />

      {error && <StatePanel type="error" title="Gallery error" message={error} />}

      <AdminSectionCard title="Upload Photo" description="Choose an image file from your device or paste an image URL.">
        <form onSubmit={handleUpload} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="photo-title">
              Photo Title / Caption
            </label>
            <input
              id="photo-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Friday Night 5v5"
              className="field"
            />
          </div>
          <div>
            <label className="field-label" htmlFor="photo-category">
              Category
            </label>
            <input
              id="photo-category"
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Match Day, Facilities, Tournaments"
              className="field"
            />
          </div>
          <div>
            <label className="field-label" htmlFor="photo-file">
              Upload Image File
            </label>
            <input
              id="photo-file"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="field"
            />
          </div>
          <div>
            <label className="field-label" htmlFor="photo-url">
              Or Image URL
            </label>
            <input
              id="photo-url"
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="field"
            />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" disabled={submitting} className="btn-primary">
              <Upload size={16} />
              {submitting ? 'Uploading...' : 'Add Photo to Gallery'}
            </button>
          </div>
        </form>
      </AdminSectionCard>

      <AdminSectionCard title={`Gallery Photos (${photos.length})`}>
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-44 animate-pulse rounded-2xl bg-slate-100" />
            ))}
          </div>
        ) : photos.length === 0 ? (
          <StatePanel type="empty" title="No photos uploaded yet" />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {photos.map((photo) => {
              const id = photo._id || photo.id || '';
              return (
                <div
                  key={id}
                  className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm"
                >
                  <img
                    src={photo.imageUrl}
                    alt={photo.title}
                    className="h-40 w-full object-cover"
                  />
                  <div className="flex items-center justify-between gap-2 p-3">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900">{photo.title}</p>
                      <p className="text-[11px] text-slate-400">{photo.category}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(id)}
                      aria-label="Delete photo"
                      className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </AdminSectionCard>
    </div>
  );
}
