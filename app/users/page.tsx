'use client';

/**
 * ============================================================
 *  FILE  : app/users/page.tsx
 *  WHAT  : User Management page — holds all state and wires
 *          together every component and service call.
 *
 *  COMPONENTS USED:
 *    _components/UserForm.tsx      create / edit form
 *    _components/UserTable.tsx     data table with Edit+Delete
 *    _components/Pagination.tsx    prev / next buttons
 *
 *  SERVICES USED (all fetch to Laravel backend):
 *    getUsers(page)              GET  /api/users
 *    searchUsers(q, page)        GET  /api/users/search?q=...
 *    createUser(values)          POST /api/users
 *    updateUser(id, values)      PUT  /api/users/{id}
 *    deleteUser(id)              DELETE /api/users/{id}
 * ============================================================
 */

import { useEffect, useRef, useState } from 'react';

import type { User, UserFormValues } from './_types/user';
import SidebarLayout from '../_components/SidebarLayout';
import Navbar from '../_components/Navbar';
import { emptyForm } from './_types/user';
import {
  getUsers,
  searchUsers,
  createUser,
  updateUser,
  deleteUser,
} from './_services/userService';
import UserForm       from './_components/UserForm';
import UserTable      from './_components/UserTable';
import Pagination     from './_components/Pagination';

export default function UsersPage() {

  // ── Data state ───────────────────────────────────────────
  const [users,     setUsers]     = useState<User[]>([]);
  const [total,     setTotal]     = useState(0);
  const [page,      setPage]      = useState(1);
  const [lastPage,  setLastPage]  = useState(1);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState('');

  // ── Search state ─────────────────────────────────────────
  const [query,     setQuery]     = useState('');
  const [searching, setSearching] = useState(false);
  const searchRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Form state ───────────────────────────────────────────
  const [showForm,   setShowForm]   = useState(false);
  const [editId,     setEditId]     = useState<number | null>(null);
  const [form,       setForm]       = useState<UserFormValues>(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  // ── Fetch all users ──────────────────────────────────────
  async function fetchUsers(pageNum = 1) {
    setLoading(true);
    setError('');
    try {
      const res = await getUsers(pageNum);
      setUsers(res.data.data);
      setTotal(res.data.total);
      setLastPage(res.data.last_page);
      setPage(pageNum);
    } catch (err) {
      setError(typeof err === 'string' ? err : 'Cannot reach backend. Is Laravel running on port 8000?');
    } finally {
      setLoading(false);
    }
  }

  // ── Search users ─────────────────────────────────────────
  async function fetchSearch(q: string, pageNum = 1) {
    setSearching(true);
    setError('');
    try {
      const res = await searchUsers(q, pageNum);
      setUsers(res.data.data);
      setTotal(res.data.total);
      setLastPage(res.data.last_page);
      setPage(pageNum);
    } catch (err) {
      setError(typeof err === 'string' ? err : 'Search failed.');
    } finally {
      setSearching(false);
      setLoading(false);
    }
  }

  // ── On mount — load first page ───────────────────────────
  useEffect(() => { fetchUsers(1); }, []);

  // ── Debounce search input (300 ms) ───────────────────────
  function handleSearch(value: string) {
    setQuery(value);
    setLoading(true);
    if (searchRef.current) clearTimeout(searchRef.current);
    searchRef.current = setTimeout(() => {
      if (value.trim() === '') {
        fetchUsers(1);
      } else {
        fetchSearch(value.trim(), 1);
      }
    }, 300);
  }

  // ── Pagination — respects current search query ───────────
  function goToPage(pageNum: number) {
    if (query.trim()) {
      fetchSearch(query.trim(), pageNum);
    } else {
      fetchUsers(pageNum);
    }
  }

  // ── Create or Update ─────────────────────────────────────
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      if (editId) {
        const payload: Partial<UserFormValues> = { name: form.name, email: form.email };
        if (form.password) payload.password = form.password;
        await updateUser(editId, payload);
      } else {
        await createUser(form);
      }
      setForm(emptyForm);
      setEditId(null);
      setShowForm(false);
      // Refresh — keep current search context
      query.trim() ? fetchSearch(query.trim(), page) : fetchUsers(page);
    } catch (err) {
      setError(typeof err === 'string' ? err : 'Save failed.');
    } finally {
      setSubmitting(false);
    }
  }

  // ── Delete ───────────────────────────────────────────────
  async function handleDelete(id: number) {
    if (!confirm('Delete this user?')) return;
    try {
      await deleteUser(id);
      query.trim() ? fetchSearch(query.trim(), page) : fetchUsers(page);
    } catch (err) {
      setError(typeof err === 'string' ? err : 'Delete failed.');
    }
  }

  // ── Open / close form ────────────────────────────────────
  function openCreate() { setEditId(null); setForm(emptyForm); setShowForm(true); setError(''); }
  function openEdit(user: User) { setEditId(user.id); setForm({ name: user.name, email: user.email, password: '' }); setShowForm(true); setError(''); }
  function cancelForm() { setShowForm(false); setEditId(null); setForm(emptyForm); setError(''); }

  // ── Render ───────────────────────────────────────────────
  return (
    <SidebarLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">

        {/* ── Navbar with switcher ── */}
        <Navbar active="users" />


        {/* ── Page title ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
            <p className="text-gray-500 text-sm mt-1">
              Data stored in <span className="font-semibold text-blue-600">MySQL (XAMPP)</span> via Laravel REST API
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm px-4 py-2.5 text-center min-w-[80px]">
              <p className="text-2xl font-bold text-blue-600">{total}</p>
              <p className="text-xs text-gray-400">
                {query.trim() ? 'Results' : 'Total Users'}
              </p>
            </div>
            <button
              onClick={openCreate}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-semibold px-5 py-3 rounded-xl shadow-md transition"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              Add User
            </button>
          </div>
        </div>

        {/* ── Search bar ── */}
        <div className="bg-white rounded-2xl shadow border border-gray-100 px-6 py-4 mb-6">
          <div className="flex items-center gap-3">
            {/* Search icon */}
            <div className="bg-blue-50 rounded-xl p-2.5">
              <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803 7.5 7.5 0 0015.803 15.803z" />
              </svg>
            </div>
            <div className="flex-1">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                Search Users
              </label>
              <input
                type="text"
                value={query}
                onChange={e => handleSearch(e.target.value)}
                placeholder="Type a name or email…  →  hits GET /api/users/search?q=..."
                className="w-full text-sm text-gray-800 placeholder-gray-400 border border-gray-200 rounded-xl px-4 py-2.5 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:bg-white transition"
              />
            </div>
            {/* Clear button */}
            {query && (
              <button
                onClick={() => { setQuery(''); fetchUsers(1); }}
                className="text-xs text-gray-500 hover:text-gray-800 bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded-lg transition"
              >
                Clear
              </button>
            )}
            {/* Searching spinner */}
            {searching && (
              <svg className="w-5 h-5 text-blue-400 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
            )}
          </div>

          {/* Search result note */}
          {query.trim() && !searching && (
            <p className="text-xs text-gray-400 mt-2 ml-14">
              Showing <span className="font-semibold text-blue-600">{total}</span> result{total !== 1 ? 's' : ''} for &ldquo;<span className="font-semibold text-gray-600">{query}</span>&rdquo;
            </p>
          )}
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

        {/* ── Create / Edit form ── */}
        {showForm && (
          <UserForm
            form={form}
            editId={editId}
            submitting={submitting}
            onChange={setForm}
            onSubmit={handleSubmit}
            onCancel={cancelForm}
          />
        )}

        {/* ── Table ── */}
        <UserTable
          users={users}
          loading={loading}
          onEdit={openEdit}
          onDelete={handleDelete}
        />

        {/* ── Pagination ── */}
        <Pagination
          page={page}
          lastPage={lastPage}
          total={total}
          onPrev={() => goToPage(page - 1)}
          onNext={() => goToPage(page + 1)}
        />

      </div>
    </SidebarLayout>
  );
}
