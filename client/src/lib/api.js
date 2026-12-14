const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function readCookie(name) {
  if (typeof document === 'undefined') return '';
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : '';
}

async function ensureCsrfToken() {
  const existing = readCookie('cv_csrf_token');
  if (existing) return existing;

  const res = await fetch('/api/admin/auth/csrf', {
    method: 'GET',
    credentials: 'include'
  });
  const json = await res.json().catch(() => null);
  return json?.data?.csrfToken || readCookie('cv_csrf_token');
}

export async function apiRequest(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const headers = new Headers(options.headers || {});
  const isFormData = options.body instanceof FormData;

  if (!isFormData && options.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (MUTATING_METHODS.has(method) && path.startsWith('/api/admin')) {
    const csrfToken = await ensureCsrfToken();
    if (csrfToken) {
      headers.set('X-CSRF-Token', csrfToken);
    }
  }

  const response = await fetch(path, {
    ...options,
    method,
    headers,
    credentials: 'include',
    body:
      !isFormData && options.body && typeof options.body !== 'string'
        ? JSON.stringify(options.body)
        : options.body
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok || (payload && payload.ok === false)) {
    const message =
      payload?.error?.message || `Request failed with status ${response.status}`;
    const err = new Error(message);
    err.status = response.status;
    err.details = payload?.error?.details;
    throw err;
  }

  return payload?.data ?? payload;
}
