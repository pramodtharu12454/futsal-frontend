'use client';

import { ArrowRight, BookOpen, Calendar, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';

import { SectionHeading } from '@/components/ui';
import { apiFetch } from '@/lib/api';
import { formatDate } from '@/lib/format';
import type { BlogPost } from '@/lib/types';

export function BlogSection() {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [selected, setSelected] = useState<BlogPost | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<{ blogs: BlogPost[] }>('/blogs')
      .then((res) => {
        if (active) setBlogs(res.blogs || []);
      })
      .catch(() => {
        if (active) setBlogs([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="blog" className="mt-16 scroll-mt-24">
      <SectionHeading
        eyebrow="Club Journal"
        title="Latest Blog & News"
        description="Training tips, tournament updates, and gear guides from Sajilo Futsal."
      />

      {loading ? (
        <div className="grid gap-5 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-2xl border border-slate-200/80 bg-white/70"
            />
          ))}
        </div>
      ) : blogs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white/70 p-8 text-center">
          <p className="text-sm font-bold text-slate-700">No blog posts yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Check back soon for club news and futsal tips.
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {(showAll ? blogs : blogs.slice(0, 3)).map((post, idx) => {
            const key = post._id || post.id || `${post.title}-${idx}`;
            return (
              <article
                key={key}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md"
              >
                {post.imageUrl ? (
                  <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                    <img
                      src={post.imageUrl}
                      alt={post.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-slate-950/75 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-emerald-300 backdrop-blur-sm">
                      {post.category || 'Club News'}
                    </span>
                  </div>
                ) : (
                  <div className="flex h-32 items-center justify-center bg-emerald-50 text-emerald-600">
                    <BookOpen size={28} />
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-400">
                      {post.createdAt && (
                        <span className="flex items-center gap-1">
                          <Calendar size={12} />
                          {formatDate(post.createdAt.slice(0, 10))}
                        </span>
                      )}
                      {post.authorName && (
                        <span className="flex items-center gap-1">
                          <User size={12} />
                          {post.authorName}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 line-clamp-2 text-base font-black text-slate-900">
                      {post.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600">
                      {post.summary}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelected(post)}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-900"
                  >
                    Read article <ArrowRight size={14} />
                  </button>
                </div>
              </article>
            );
          })}
          </div>
          {blogs.length > 3 && (
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
              >
                {showAll ? 'Show Less' : `Show More Blogs (${blogs.length})`}
              </button>
            </div>
          )}
        </>
      )}

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {selected.imageUrl && (
              <div className="relative h-52 w-full shrink-0 bg-slate-100">
                <img
                  src={selected.imageUrl}
                  alt={selected.title}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close article"
                  className="absolute right-3 top-3 rounded-full bg-slate-950/70 p-2 text-white backdrop-blur-sm hover:bg-slate-950"
                >
                  <X size={18} />
                </button>
              </div>
            )}
            <div className="overflow-y-auto p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                  {selected.category || 'Club News'}
                </span>
                {!selected.imageUrl && (
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    aria-label="Close article"
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
              <h3 className="mt-3 text-xl font-black text-slate-900">{selected.title}</h3>
              <p className="mt-1 text-xs text-slate-400">
                {selected.authorName || 'Sajilo Futsal Admin'}
                {selected.createdAt ? ` · ${formatDate(selected.createdAt.slice(0, 10))}` : ''}
              </p>
              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {selected.content}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
