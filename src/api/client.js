const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export function getToken() {
  return localStorage.getItem('rent_customer_token') || '';
}

export function setToken(token) {
  if (token) {
    localStorage.setItem('rent_customer_token', token);
  } else {
    localStorage.removeItem('rent_customer_token');
  }
}

export async function apiRequest(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : {};

  if (!response.ok) {
    const error = new Error(data.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return data;
}
