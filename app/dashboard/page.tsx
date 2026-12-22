'use client';

/**
 * ============================================================
 *  FILE  : app/dashboard/page.tsx
 *  WHAT  : Dashboard — manage content cards (title + body + image).
 *          Each card is stored in MySQL and served via Laravel API.
 *          Flutter mobile reads GET /api/contents → shows cards.
 *          When you change the image here → Flutter reflects it.
 * ============================================================
 */

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import SidebarLayout from '../_components/SidebarLayout';

const API = 'http://localhost:8000/api';

// ── Types ─────────────────────────────────────────────────────
interface Content {
  id: number;
  title: string;
  body: string;
  image_path: string | null;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
}

interface FormState {
  title: string;
  body: string;
  is_active: boolean;
  image: File | null;
  preview: string | null;
}

const emptyForm: FormState = {
  title: '', body: '', is_active: true, image: null, preview: null,
};

// ── Main Page ─────────────────────────────────────────────────
export default function DashboardPage() {
  const [contents,   setContents]   = useState<Content[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');
  const [form,       setForm]       = useState<FormState>(emptyForm);
  const [editId,     setEditId]     = useState<number | null>(null);
  const [showForm,   setShowForm]   = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // ── Fetch ──────────────────────────────────────────────────
  async function fetchContents() {
    setLoading(true);
    setError('');
    try {
      const res  = await fetch(`${API}/contents`, { headers: { Accept: 'application/json' } });
      const json = await res.json();
      setContents(json.data ?? []);
    } catch {
      setError('Cannot reach backend. Make sure Laravel is running on port 8000.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchContents(); }, []);

  // ── Image preview ──────────────────────────────────────────
  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;
    const preview = URL.createObjectURL(file);
    setForm(f => ({ ...f, image: file, preview }));
  }

  // ── Submit (create or update) ──────────────────────────────
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('title',     form.title);
      fd.append('body',      form.body);
      fd.append('is_active', form.is_active ? '1' : '0');
      if (form.image) fd.append('image', form.image);

      const url    = editId ? `${API}/contents/${editId}` : `${API}/contents`;
      const res    = await fetch(url, { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
      const json   = await res.json();

      if (!res.ok) {
        const msg = json.errors
          ? Object.values(json.errors).flat().join(' ')
          : json.message ?? 'Save failed';
        setError(msg as string);
        return;
      }
      cancelForm();
      fetchContents();
    } catch {
      setError('Network error.');
    } finally {
      setSubmitting(false);
    }
  }

  // ── Delete ─────────────────────────────────────────────────
  async function handleDelete(id: number) {
    if (!confirm('Delete this content?')) return;
    await fetch(`${API}/contents/${id}`, { method: 'DELETE', headers: { Accept: 'application/json' } });
    fetchContents();
  }

  // ── Open / close form ──────────────────────────────────────
  function openCreate() {
    setEditId(null); setForm(emptyForm); setShowForm(true); setError('');
  }
  function openEdit(c: Content) {
    setEditId(c.id);
    setForm({ title: c.title, body: c.body, is_active: c.is_active, image: null, preview: c.image_url });
    setShowForm(true); setError('');
  }
  function cancelForm() {
    setShowForm(false); setEditId(null); setForm(emptyForm); setError('');
  }

  // ── Render ─────────────────────────────────────────────────
  return (
    <SidebarLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">

        {/* ── Page title ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Content Dashboard</h1>
            <p className="text-gray-500 text-sm mt-1">
              Manage content cards — <span className="font-semibold text-blue-600">title + body + image</span>.
              Flutter mobile reads <code className="bg-gray-100 px-1 rounded text-xs">GET /api/contents</code> to display them.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm px-4 py-2.5 text-center min-w-[72px]">
              <p className="text-2xl font-bold text-blue-600">{contents.length}</p>
              <p className="text-xs text-gray-400">Cards</p>
            </div>
            <button
              onClick={openCreate}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-semibold px-5 py-3 rounded-xl shadow-md transition"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              Add Content
            </button>
          </div>
        </div>

        {/* ── Flutter info banner ── */}
        <div className="flex items-start gap-3 bg-indigo-50 border border-indigo-200 rounded-2xl px-5 py-4 mb-6">
          <svg className="w-5 h-5 text-indigo-500 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 8.25h3m-3 3h3m-3 3h3M6.75 21h10.5" />
          </svg>
          <div>
            <p className="text-indigo-800 font-semibold text-sm">Flutter Mobile Integration</p>
            <p className="text-indigo-600 text-xs mt-0.5">
              Your Flutter app calls <code className="bg-indigo-100 px-1 rounded">GET http://localhost:8000/api/contents</code>.
              Each item has <code className="bg-indigo-100 px-1 rounded">image_url</code> — a full public URL Flutter uses to load the image.
              Change the image here → save → Flutter reflects it on next refresh.
            </p>
          </div>
        </div>

        {/* ── Error banner ── */}
        {error && (
          <div className="mb-6 flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-5 py-4">
            <svg className="w-5 h-5 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════
            FORM — Create / Edit
        ═══════════════════════════════════════════════════ */}
        {showForm && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 mb-7 overflow-hidden">

            {/* Title bar */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-5 flex items-center gap-3">
              <div className="bg-white/20 rounded-xl p-2">
                {editId ? (
                  <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 3.487a2.25 2.25 0 113.182 3.182L7.5 19.213l-4.5 1.5 1.5-4.5L16.862 3.487z" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                )}
              </div>
              <div>
                <h2 className="text-white font-bold text-lg">{editId ? 'Edit Content' : 'Create New Content'}</h2>
                <p className="text-blue-100 text-xs mt-0.5">
                  {editId ? 'Update title, body or replace image — Flutter reflects changes instantly.' : 'Add a new content card that will appear on Flutter mobile.'}
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="px-8 py-7">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Left col — text fields */}
                <div className="flex flex-col gap-5">

                  {/* Title */}
                  <div className="flex flex-col gap-1.5">
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      <svg className="w-3.5 h-3.5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12" />
                      </svg>
                      Title
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Welcome to our app"
                      value={form.title}
                      onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                      required
                      className="border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:bg-white transition"
                    />
                    <span className="text-[11px] text-gray-400">Stored in <code className="bg-gray-100 px-1 rounded">contents.title</code></span>
                  </div>

                  {/* Body */}
                  <div className="flex flex-col gap-1.5">
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      <svg className="w-3.5 h-3.5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25h7.5" />
                      </svg>
                      Body Text
                    </label>
                    <textarea
                      placeholder="Describe the content shown on mobile…"
                      value={form.body}
                      onChange={e => setForm(f => ({ ...f, body: e.target.value }))}
                      required
                      rows={5}
                      className="border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:bg-white transition resize-none"
                    />
                    <span className="text-[11px] text-gray-400">Stored in <code className="bg-gray-100 px-1 rounded">contents.body</code></span>
                  </div>

                  {/* Active toggle */}
                  <div className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
                    <div>
                      <p className="text-sm font-semibold text-gray-700">Show on Flutter</p>
                      <p className="text-xs text-gray-400 mt-0.5">If off, Flutter will not display this card</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setForm(f => ({ ...f, is_active: !f.is_active }))}
                      className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${form.is_active ? 'bg-blue-600' : 'bg-gray-300'}`}
                    >
                      <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${form.is_active ? 'translate-x-6' : 'translate-x-0'}`} />
                    </button>
                  </div>
                </div>

                {/* Right col — image upload */}
                <div className="flex flex-col gap-1.5">
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    <svg className="w-3.5 h-3.5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                    </svg>
                    Image
                    <span className="text-gray-400 font-normal text-[10px] ml-1">— shown on Flutter mobile</span>
                  </label>

                  {/* Preview area */}
                  <div
                    onClick={() => fileRef.current?.click()}
                    className="relative flex-1 min-h-[200px] border-2 border-dashed border-gray-200 rounded-2xl overflow-hidden cursor-pointer hover:border-blue-400 transition group bg-gray-50"
                  >
                    {form.preview ? (
                      <>
                        <Image
                          src={form.preview}
                          alt="preview"
                          fill
                          className="object-cover"
                          unoptimized
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                          <span className="text-white text-sm font-semibold">Click to change</span>
                        </div>
                      </>
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-gray-400">
                        <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                        </svg>
                        <div className="text-center">
                          <p className="text-sm font-medium text-gray-600">Click to upload image</p>
                          <p className="text-xs text-gray-400 mt-0.5">PNG, JPG, GIF, WEBP · max 4 MB</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                  <span className="text-[11px] text-gray-400">
                    Stored in <code className="bg-gray-100 px-1 rounded">storage/app/public/contents/</code> → served as <code className="bg-gray-100 px-1 rounded">image_url</code>
                  </span>
                </div>
              </div>

              {/* Divider + buttons */}
              <div className="border-t border-gray-100 mt-6 pt-5 flex items-center gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 text-white text-sm font-semibold px-6 py-2.5 rounded-xl shadow transition"
                >
                  {submitting ? (
                    <>
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                      Saving…
                    </>
                  ) : editId ? (
                    <><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>Update Content</>
                  ) : (
                    <><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>Create Content</>
                  )}
                </button>
                <button type="button" onClick={cancelForm} className="text-sm font-semibold text-gray-500 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 px-6 py-2.5 rounded-xl transition">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════
            TABLE — Content list
        ═══════════════════════════════════════════════════ */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">

          {/* Table header bar */}
          <div className="bg-gradient-to-r from-slate-800 to-slate-700 px-6 py-4 flex items-center gap-3">
            <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
            </svg>
            <div>
              <h3 className="text-white font-semibold text-sm">Contents Table</h3>
              <p className="text-slate-400 text-xs">MySQL · <code className="text-slate-300">my_backend_db.contents</code> · Flutter reads <code className="text-slate-300">GET /api/contents</code></p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-gray-100">
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider w-14">#ID</th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider w-24">Image</th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Title</th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Body</th>
                  <th className="px-5 py-3.5 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider w-20">Status</th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider w-32">Created</th>
                  <th className="px-5 py-3.5 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider w-28">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">

                {/* Loading */}
                {loading && (
                  <tr><td colSpan={7} className="text-center py-16">
                    <div className="flex flex-col items-center gap-3">
                      <svg className="w-8 h-8 text-blue-400 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                      </svg>
                      <span className="text-sm text-gray-400">Loading from MySQL…</span>
                    </div>
                  </td></tr>
                )}

                {/* Empty */}
                {!loading && contents.length === 0 && (
                  <tr><td colSpan={7} className="text-center py-16">
                    <div className="flex flex-col items-center gap-3">
                      <div className="bg-gray-100 rounded-full p-4">
                        <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5z" />
                        </svg>
                      </div>
                      <p className="text-gray-600 font-medium text-sm">No content yet</p>
                      <p className="text-gray-400 text-xs">Click <span className="text-blue-600 font-semibold">+ Add Content</span> to create the first card.</p>
                    </div>
                  </td></tr>
                )}

                {/* Rows */}
                {!loading && contents.map((c, i) => (
                  <tr key={c.id} className={`transition-colors ${i % 2 === 0 ? 'bg-white' : 'bg-slate-50/40'} hover:bg-blue-50/50`}>

                    {/* ID */}
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center bg-slate-100 text-slate-500 font-mono text-xs font-semibold px-2 py-1 rounded-lg">#{c.id}</span>
                    </td>

                    {/* Image thumbnail */}
                    <td className="px-5 py-4">
                      {c.image_url ? (
                        <div className="relative w-16 h-12 rounded-xl overflow-hidden border border-gray-200 shadow-sm">
                          <Image src={c.image_url} alt={c.title} fill className="object-cover" unoptimized />
                        </div>
                      ) : (
                        <div className="w-16 h-12 rounded-xl bg-gray-100 border border-gray-200 flex items-center justify-center">
                          <svg className="w-5 h-5 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5z" />
                          </svg>
                        </div>
                      )}
                    </td>

                    {/* Title */}
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-800 text-sm">{c.title}</p>
                    </td>

                    {/* Body (truncated) */}
                    <td className="px-5 py-4 max-w-[200px]">
                      <p className="text-gray-500 text-xs line-clamp-2">{c.body}</p>
                    </td>

                    {/* Status badge */}
                    <td className="px-5 py-4 text-center">
                      <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${c.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${c.is_active ? 'bg-green-500' : 'bg-gray-400'}`} />
                        {c.is_active ? 'Active' : 'Hidden'}
                      </span>
                    </td>

                    {/* Created At */}
                    <td className="px-5 py-4">
                      <p className="text-gray-700 text-xs font-medium">
                        {new Date(c.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </p>
                      <p className="text-gray-400 text-xs mt-0.5">
                        {new Date(c.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => openEdit(c)}
                          className="flex items-center gap-1 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition">
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16.862 3.487a2.25 2.25 0 113.182 3.182L7.5 19.213l-4.5 1.5 1.5-4.5L16.862 3.487z" /></svg>
                          Edit
                        </button>
                        <button onClick={() => handleDelete(c.id)}
                          className="flex items-center gap-1 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition">
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
                          Del
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Flutter API info ── */}
        <div className="mt-6 bg-white rounded-2xl shadow border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-slate-800 to-slate-700 px-6 py-3 flex items-center gap-2">
            <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" />
            </svg>
            <p className="text-white text-sm font-semibold">Flutter Integration — use these endpoints</p>
          </div>
          <div className="divide-y divide-gray-50">
            {[
              { method: 'GET',    url: '/api/contents',      desc: 'Fetch all content cards (Flutter polls this)' },
              { method: 'GET',    url: '/api/contents/{id}', desc: 'Get a single content card' },
            ].map(r => (
              <div key={r.url} className="flex items-center gap-4 px-6 py-3 hover:bg-gray-50 transition">
                <span className={`text-[11px] font-bold px-2.5 py-1 rounded-lg min-w-[48px] text-center ${r.method === 'GET' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>{r.method}</span>
                <code className="text-sm font-mono text-gray-700 flex-1">{r.url}</code>
                <span className="text-xs text-gray-400">{r.desc}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </SidebarLayout>
  );
}
