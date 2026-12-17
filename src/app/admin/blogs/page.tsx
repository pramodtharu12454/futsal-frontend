'use client';

import { BookOpen, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';

import { AdminPageHeader, AdminSectionCard } from '@/components/admin-shell';
import { StatePanel } from '@/components/ui';
import { apiFetch } from '@/lib/api';
import { formatDate } from '@/lib/format';
import type { BlogPost } from '@/lib/types';

export default function AdminBlogsPage() {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Club News');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function loadBlogs() {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ blogs: BlogPost[] }>('/blogs');
      setBlogs(res.blogs || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load blog posts');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBlogs();
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await apiFetch<{ blog: BlogPost }>('/blogs', {
        method: 'POST',
        body: {
          title: title.trim(),
          category: category.trim() || 'Club News',
          summary: summary.trim(),
          content: content.trim(),
          imageUrl: imageUrl.trim(),
        },
      });
      setBlogs((prev) => [res.blog, ...prev]);
      setTitle('');
      setSummary('');
      setContent('');
      setImageUrl('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to publish blog post');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await apiFetch(`/blogs/${id}`, { method: 'DELETE' });
      setBlogs((prev) => prev.filter((item) => (item._id || item.id) !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete blog post');
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Content"
        title="Blog Posts"
        description="Publish club news, training tips, and tournament updates to the homepage."
      />

      {error && <StatePanel type="error" title="Blog error" message={error} />}

      <AdminSectionCard title="Publish New Article" description="Add a new blog post visible to all visitors.">
        <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="blog-title">
              Title
            </label>
            <input
              id="blog-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. 5 Warm-Up Drills Before Kickoff"
              className="field"
            />
          </div>
          <div>
            <label className="field-label" htmlFor="blog-category">
              Category
            </label>
            <input
              id="blog-category"
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Club News, Training Tips..."
              className="field"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="blog-image">
              Cover Image URL (optional)
            </label>
            <input
              id="blog-image"
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="field"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="blog-summary">
              Short Summary
            </label>
            <input
              id="blog-summary"
              type="text"
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="One-sentence preview shown on the blog card"
              className="field"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="blog-content">
              Full Article Content
            </label>
            <textarea
              id="blog-content"
              rows={4}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write the full article..."
              className="field"
            />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" disabled={submitting} className="btn-primary">
              <Plus size={16} />
              {submitting ? 'Publishing...' : 'Publish Blog Post'}
            </button>
          </div>
        </form>
      </AdminSectionCard>

      <AdminSectionCard title={`Published Articles (${blogs.length})`}>
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-20 animate-pulse rounded-2xl bg-slate-100" />
            ))}
          </div>
        ) : blogs.length === 0 ? (
          <StatePanel type="empty" title="No blog posts yet" />
        ) : (
          <div className="space-y-3">
            {blogs.map((post) => {
              const id = post._id || post.id || '';
              return (
                <div
                  key={id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                      <BookOpen size={18} />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-slate-900">{post.title}</p>
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          {post.category}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">{post.summary}</p>
                      {post.createdAt && (
                        <p className="mt-1 text-[11px] text-slate-400">
                          {formatDate(post.createdAt.slice(0, 10))}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(id)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </AdminSectionCard>
    </div>
  );
}
