const BASE = import.meta.env.VITE_API_URL;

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
  if (!res.ok) throw new Error(data.message || data.error || 'Request failed');
  return data;
};

export const api = {
  get:   (path)        => req(path),
  post:  (path, body)  => req(path, { method: 'POST',  body: JSON.stringify(body) }),
  patch: (path, body)  => req(path, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),
};
