'use client';

/**
 * ============================================================
 *  FILE : app/users/_components/UserForm.tsx
 * ============================================================
 *  WHAT  : Create / Edit form component.
 *          Shown above the table when the user clicks
 *          "+ Add User" or "Edit".
 *
 *  LINKS :
 *    ← Types : app/users/_types/user.ts       (UserFormValues)
 *    ← Page  : app/users/page.tsx
 *              (passes form state + event handlers as props)
 *    → Backend (via page.tsx → userService.ts):
 *              POST /api/users    on create
 *              PUT  /api/users/id on edit
 *
 *  PROPS :
 *    form       — current field values { name, email, password }
 *    editId     — null = create mode | number = edit mode
 *    submitting — true while waiting for the API response
 *    onChange   — called on every keystroke to update state
 *    onSubmit   — called when the form is submitted
 *    onCancel   — called when Cancel is clicked
 * ============================================================
 */

import type { UserFormValues } from '../_types/user';

interface Props {
  form: UserFormValues;
  editId: number | null;
  submitting: boolean;
  onChange: (values: UserFormValues) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
}

export default function UserForm({ form, editId, submitting, onChange, onSubmit, onCancel }: Props) {
  const isEdit = editId !== null;

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 mb-7 overflow-hidden">

      {/* ── Title bar ── */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-5">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 rounded-xl p-2">
            {isEdit ? (
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 3.487a2.25 2.25 0 113.182 3.182L7.5 19.213l-4.5 1.5 1.5-4.5L16.862 3.487z" />
              </svg>
            ) : (
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3M13 7a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
            )}
          </div>
          <div>
            <h2 className="text-white font-bold text-lg leading-tight">
              {isEdit ? 'Edit User' : 'Create New User'}
            </h2>
            <p className="text-blue-100 text-xs mt-0.5">
              {isEdit
                ? 'Update the details below and save your changes.'
                : 'Fill in the details below — data will be saved to MySQL.'}
            </p>
          </div>
        </div>
      </div>

      {/* ── Fields ── */}
      <form onSubmit={onSubmit} className="px-8 py-7">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">

          {/* Name */}
          <div className="flex flex-col gap-1.5">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">
              <svg className="w-3.5 h-3.5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
              </svg>
              Full Name
            </label>
            <input
              type="text"
              placeholder="e.g. John Doe"
              value={form.name}
              onChange={e => onChange({ ...form, name: e.target.value })}
              required
              className="border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 text-sm
                         placeholder-gray-400 focus:outline-none focus:ring-2
                         focus:ring-blue-400 focus:bg-white transition"
            />
            <span className="text-[11px] text-gray-400">
              Stored in the <code className="bg-gray-100 px-1 rounded">users.name</code> column.
            </span>
          </div>

          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">
              <svg className="w-3.5 h-3.5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25H4.5a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5H4.5a2.25 2.25 0 00-2.25 2.25m19.5 0l-9.75 6.75L2.25 6.75" />
              </svg>
              Email Address
            </label>
            <input
              type="email"
              placeholder="e.g. john@example.com"
              value={form.email}
              onChange={e => onChange({ ...form, email: e.target.value })}
              required
              className="border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 text-sm
                         placeholder-gray-400 focus:outline-none focus:ring-2
                         focus:ring-blue-400 focus:bg-white transition"
            />
            <span className="text-[11px] text-gray-400">
              Stored in <code className="bg-gray-100 px-1 rounded">users.email</code> — must be unique.
            </span>
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">
              <svg className="w-3.5 h-3.5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V7.5a4.5 4.5 0 10-9 0v3M5.25 10.5h13.5A1.5 1.5 0 0120.25 12v7.5A1.5 1.5 0 0118.75 21H5.25a1.5 1.5 0 01-1.5-1.5V12a1.5 1.5 0 011.5-1.5z" />
              </svg>
              Password
              {isEdit && (
                <span className="ml-1 text-[10px] font-normal text-amber-600 bg-amber-50 border border-amber-200 rounded px-1.5 py-0.5">
                  optional on edit
                </span>
              )}
            </label>
            <input
              type="password"
              placeholder={isEdit ? 'Leave blank to keep current' : 'Min. 6 characters'}
              value={form.password}
              onChange={e => onChange({ ...form, password: e.target.value })}
              required={!isEdit}
              className="border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 text-sm
                         placeholder-gray-400 focus:outline-none focus:ring-2
                         focus:ring-blue-400 focus:bg-white transition"
            />
            <span className="text-[11px] text-gray-400">
              Stored as a bcrypt hash in <code className="bg-gray-100 px-1 rounded">users.password</code>.
            </span>
          </div>
        </div>

        {/* ── Divider ── */}
        <div className="border-t border-gray-100 my-6" />

        {/* ── Buttons ── */}
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600
                       hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50
                       text-white text-sm font-semibold px-6 py-2.5 rounded-xl shadow transition"
          >
            {submitting ? (
              <>
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Saving…
              </>
            ) : isEdit ? (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
                Update User
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                Create User
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="text-sm font-semibold text-gray-500 hover:text-gray-700
                       bg-gray-100 hover:bg-gray-200 px-6 py-2.5 rounded-xl transition"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
