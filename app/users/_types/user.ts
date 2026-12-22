/**
 * ============================================================
 *  FILE : app/users/_types/user.ts
 * ============================================================
 *  WHAT  : TypeScript interfaces that match the JSON shape
 *          returned by the Laravel API.
 *
 *  LINKS :
 *    ← Backend  : app/Models/User.php
 *                 (the PHP model whose JSON this mirrors)
 *    → Service  : app/users/_services/userService.ts
 *                 (imports these types for fetch return values)
 *    → Components:
 *        app/users/_components/UserTable.tsx   (uses User)
 *        app/users/_components/UserForm.tsx    (uses UserFormValues)
 *    → Page     : app/users/page.tsx
 *                 (uses all types for state)
 *
 *  DATA FLOW :
 *    MySQL → Laravel API (JSON) → userService.ts → page.tsx → components
 * ============================================================
 */

// ── One user row from the database ───────────────────────────
export interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
  updated_at: string;
}

// ── Paginated list (Laravel paginate() wraps data in this) ───
export interface PaginatedUsers {
  data: User[];        // the actual array of users
  current_page: number;
  last_page: number;
  total: number;
  per_page: number;
}

// ── Standard API response wrapper from Laravel ───────────────
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

// ── Values controlled by the create / edit form ──────────────
export interface UserFormValues {
  name: string;
  email: string;
  password: string;
}

// ── Default empty form state ─────────────────────────────────
export const emptyForm: UserFormValues = {
  name: '',
  email: '',
  password: '',
};
