const TOKEN_KEY = 'techvault_jwt_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  health: () => request('/api/health'),
  getCategories: () => request('/api/categories'),
  getProducts: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '' && v !== 'all') qs.set(k, v);
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request(`/api/products${suffix}`);
  },
  getProduct: (id) => request(`/api/products/${id}`),
  addReview: (id, body) => request(`/api/products/${id}/reviews`, { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  resetPassword: (body) => request('/api/auth/reset-password', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/api/auth/me'),
  updateProfile: (body) => request('/api/auth/profile', { method: 'PUT', body: JSON.stringify(body) }),
  getCart: () => request('/api/cart'),
  addToCart: (body) => request('/api/cart/add', { method: 'POST', body: JSON.stringify(body) }),
  updateCart: (body) => request('/api/cart/update', { method: 'PUT', body: JSON.stringify(body) }),
  removeFromCart: (id) => request(`/api/cart/remove/${id}`, { method: 'DELETE' }),
  getWishlist: () => request('/api/wishlist'),
  toggleWishlist: (productId) => request('/api/wishlist/toggle', { method: 'POST', body: JSON.stringify({ productId }) }),
  checkout: (body) => request('/api/orders/checkout', { method: 'POST', body: JSON.stringify(body) }),
  getMyOrders: () => request('/api/orders/my-orders'),
  cancelOrder: (id) => request(`/api/orders/${id}/cancel`, { method: 'PUT' }),
  adminCreateProduct: (body) => request('/api/products', { method: 'POST', body: JSON.stringify(body) }),
  adminUpdateProduct: (id, body) => request(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  adminDeleteProduct: (id) => request(`/api/products/${id}`, { method: 'DELETE' }),
  adminGetOrders: () => request('/api/admin/orders'),
  adminUpdateOrderStatus: (id, status) =>
    request(`/api/admin/orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  adminGetStats: () => request('/api/admin/stats')
};
