'use client';

/**
 * ============================================================
 *  FILE : app/users/_components/Pagination.tsx
 * ============================================================
 *  WHAT  : Prev / Next pagination bar.
 *          Renders nothing when there is only one page.
 *
 *  LINKS :
 *    ← Page : app/users/page.tsx
 *             (passes page, lastPage, total + onPrev/onNext)
 *    → Backend (via page.tsx → userService.ts):
 *             GET /api/users?page=N  on each button click
 *
 *  PROPS :
 *    page      — current page number
 *    lastPage  — total number of pages
 *    total     — total number of users across all pages
 *    onPrev    — called when ← Prev is clicked
 *    onNext    — called when Next → is clicked
 * ============================================================
 */

interface Props {
  page: number;
  lastPage: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
}

export default function Pagination({ page, lastPage, total, onPrev, onNext }: Props) {
  if (lastPage <= 1) return null;

  return (
    <div className="mt-4 flex items-center justify-between bg-white rounded-xl border border-gray-100 shadow-sm px-6 py-3.5">
      <span className="text-xs text-gray-500">
        Page <span className="font-semibold text-gray-700">{page}</span> of{' '}
        <span className="font-semibold text-gray-700">{lastPage}</span>
        <span className="mx-2 text-gray-300">·</span>
        <span className="font-semibold text-blue-600">{total}</span> total users
      </span>
      <div className="flex gap-2">
        <button
          onClick={onPrev}
          disabled={page === 1}
          className="flex items-center gap-1.5 text-xs font-medium px-3.5 py-1.5 rounded-lg
                     border border-gray-200 disabled:opacity-40 hover:bg-gray-50 transition"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
          Prev
        </button>
        <button
          onClick={onNext}
          disabled={page === lastPage}
          className="flex items-center gap-1.5 text-xs font-medium px-3.5 py-1.5 rounded-lg
                     border border-gray-200 disabled:opacity-40 hover:bg-gray-50 transition"
        >
          Next
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
          </svg>
        </button>
      </div>
    </div>
  );
}
