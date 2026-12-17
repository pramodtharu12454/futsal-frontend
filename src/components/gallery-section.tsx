'use client';

import { Camera, X } from 'lucide-react';
import { useEffect, useState } from 'react';

import { SectionHeading } from '@/components/ui';
import { apiFetch } from '@/lib/api';
import type { GalleryPhoto } from '@/lib/types';

export function GallerySection() {
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [activePhoto, setActivePhoto] = useState<GalleryPhoto | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<{ photos: GalleryPhoto[] }>('/gallery')
      .then((res) => {
        if (active) setPhotos(res.photos || []);
      })
      .catch(() => {
        if (active) setPhotos([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="gallery" className="mt-16 scroll-mt-24">
      <SectionHeading
        eyebrow="Match Moments"
        title="Club Gallery"
        description="Highlights from our 5-a-side & 7-a-side courts, night games, and tournaments."
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-52 animate-pulse rounded-2xl border border-slate-200/80 bg-white/70"
            />
          ))}
        </div>
      ) : photos.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white/70 p-8 text-center">
          <Camera size={24} className="mx-auto text-slate-400" />
          <p className="mt-2 text-sm font-bold text-slate-700">No photos in gallery yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Admin-uploaded match photos will appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {(showAll ? photos : photos.slice(0, 4)).map((photo, idx) => {
            const key = photo._id || photo.id || `${photo.title}-${idx}`;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActivePhoto(photo)}
                className="group relative h-56 overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <img
                  src={photo.imageUrl}
                  alt={photo.title}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent p-4 text-white">
                  <span className="inline-block rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                    {photo.category || 'Match Day'}
                  </span>
                  <p className="mt-1 truncate text-sm font-bold">{photo.title}</p>
                </div>
              </button>
            );
          })}
          </div>
          {photos.length > 4 && (
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
              >
                {showAll ? 'Show Less' : `Show More Photos (${photos.length})`}
              </button>
            </div>
          )}
        </>
      )}

      {activePhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          onClick={() => setActivePhoto(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
        >
          <div
            className="relative max-h-[88vh] w-full max-w-3xl overflow-hidden rounded-3xl bg-slate-950 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActivePhoto(null)}
              aria-label="Close photo"
              className="absolute right-3 top-3 z-10 rounded-full bg-slate-950/70 p-2 text-white hover:bg-slate-900"
            >
              <X size={20} />
            </button>
            <img
              src={activePhoto.imageUrl}
              alt={activePhoto.title}
              className="max-h-[76vh] w-full object-contain"
            />
            <div className="border-t border-white/10 px-5 py-3 text-white">
              <p className="text-sm font-bold">{activePhoto.title}</p>
              <p className="text-xs text-emerald-300">{activePhoto.category}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
