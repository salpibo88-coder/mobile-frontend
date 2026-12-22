/**
 * ============================================================
 *  FILE  : app/users/_services/userService.ts
 *  WHAT  : Every fetch() call to the Laravel backend lives here.
 *
 *  LINKED TO:
 *    app/Routes/api.php                    ← the URLs
 *    app/Controllers/Api/UserController.php ← handles them
 *    app/users/_types/user.ts              ← return types
 *
 *  FUNCTION → ROUTE MAP:
 *    getUsers(page)          GET  /api/users?page=N
 *    searchUsers(q, page)    GET  /api/users/search?q=...&page=N
 *    createUser(values)      POST /api/users
 *    updateUser(id, values)  PUT  /api/users/{id}
 *    deleteUser(id)          DELETE /api/users/{id}
 * ============================================================
 */

import type { ApiResponse, PaginatedUsers, User, UserFormValues } from '../_types/user';

const BASE = 'http://localhost:8000/api';

const HEADERS = {
  'Content-Type': 'application/json',
  Accept:         'application/json',
};

// ── Extract a readable error message from a failed response ──
async function extractError(res: Response): Promise<string> {
  try {
    const json = await res.json();
    if (json.errors) return Object.values(json.errors).flat().join(' ');
    return json.message ?? `HTTP ${res.status}`;
  } catch {
    return `HTTP ${res.status}`;
  }
}

// ── GET /api/users?page=N ─────────────────────────────────────
// Returns all users paginated (10 per page)
export async function getUsers(page = 1): Promise<ApiResponse<PaginatedUsers>> {
  const res = await fetch(`${BASE}/users?page=${page}`, { headers: HEADERS });
  if (!res.ok) throw await extractError(res);
  return res.json();
}

// ── GET /api/users/search?q=keyword&page=N ───────────────────
// Search by name or email — returns same paginated shape
export async function searchUsers(
  q: string,
  page = 1,
): Promise<ApiResponse<PaginatedUsers>> {
  const params = new URLSearchParams({ q, page: String(page) });
  const res = await fetch(`${BASE}/users/search?${params}`, { headers: HEADERS });
  if (!res.ok) throw await extractError(res);
  return res.json();
}

// ── POST /api/users ───────────────────────────────────────────
// Creates a new user row in MySQL
export async function createUser(values: UserFormValues): Promise<ApiResponse<User>> {
  const res = await fetch(`${BASE}/users`, {
    method:  'POST',
    headers: HEADERS,
    body:    JSON.stringify(values),
  });
  if (!res.ok) throw await extractError(res);
  return res.json();
}

// ── PUT /api/users/{id} ───────────────────────────────────────
// Updates an existing user (only sends changed fields)
export async function updateUser(
  id: number,
  values: Partial<UserFormValues>,
): Promise<ApiResponse<User>> {
  const res = await fetch(`${BASE}/users/${id}`, {
    method:  'PUT',
    headers: HEADERS,
    body:    JSON.stringify(values),
  });
  if (!res.ok) throw await extractError(res);
  return res.json();
}

// ── DELETE /api/users/{id} ────────────────────────────────────
// Permanently deletes the user row from MySQL
export async function deleteUser(id: number): Promise<void> {
  const res = await fetch(`${BASE}/users/${id}`, {
    method:  'DELETE',
    headers: HEADERS,
  });
  if (!res.ok) throw await extractError(res);
}
