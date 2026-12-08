const BASE = import.meta.env.VITE_API_URL;

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const req = async (path, options = {}) => {
  const token = localStorage.getItem('sp_token');
  const res = await fetch(`${BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) {
    const message = Array.isArray(data.message) ? data.message.join(', ') : data.message;
    throw new ApiError(message || data.error || 'Request failed', res.status);
  }
  return data;
};

export const api = {
  get:   (path)        => req(path),
  post:  (path, body)  => req(path, { method: 'POST',  body: JSON.stringify(body) }),
  patch: (path, body)  => req(path, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),
};
