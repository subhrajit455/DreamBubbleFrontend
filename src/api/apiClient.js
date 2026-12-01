// Centralized API client for Dream Bubbles
// In development: uses relative /api to route through Vite proxy
// In production (Cloudflare): calls live Render backend directly
const PROD_API = 'https://dream-bubbles-restaurant-b.onrender.com/api';
const API_BASE = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? '/api' : PROD_API);

const getAuthToken = () => {
  const savedAuth = localStorage.getItem('dream_bubbles_auth');
  if (!savedAuth) return null;
  try {
    const parsed = JSON.parse(savedAuth);
    return parsed?.token || null;
  } catch (_) {
    return null;
  }
};

const inFlightGets = new Map();

async function executeFetch(url, options, headers) {
  let res;
  try {
    res = await fetch(url, { credentials: 'omit', ...options, headers });
  } catch (networkErr) {
    const err = new Error(
      `Network connection failed: ${networkErr.message}. If running locally, please ensure the backend server is running on port 5000.`
    );
    err.status = 0;
    throw err;
  }

  // Defensively read as text first to handle empty, HTML, or proxy 500 error bodies
  const rawText = await res.text();
  let data;
  try {
    data = rawText ? JSON.parse(rawText) : {};
  } catch (_parseErr) {
    const preview = rawText.trim().slice(0, 160);
    const isProxyOrServerDown =
      res.status >= 500 || preview.includes('ECONNREFUSED') || !preview;
    const fallbackMsg = isProxyOrServerDown
      ? `Server is not responding (HTTP ${res.status}). Please ensure the backend server is running on port 5000 (e.g. 'npm run backend' or 'node backend/src/server.js').`
      : `Server returned an invalid response (${res.status}): ${preview || res.statusText || 'Empty body'}`;

    const err = new Error(fallbackMsg);
    err.status = res.status;
    err.rawResponse = rawText;
    throw err;
  }

  if (!res.ok) {
    const err = new Error(data.message || `API request failed with status ${res.status}`);
    err.status = res.status;
    err.errors = data.errors || null;
    err.data = data;
    throw err;
  }
  return data;
}

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const method = (options.method || 'GET').toUpperCase();

  // Attach token if present
  const token = getAuthToken();
  const authHeader = token ? { Authorization: `Bearer ${token}` } : {};
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...authHeader,
    ...options.headers,
  };

  // Deduplicate simultaneous identical GET requests (e.g. React StrictMode double mount)
  // without caching errors or retrying failed requests.
  if (method === 'GET' && !options.signal) {
    const dedupeKey = `${url}|${token || ''}`;
    if (inFlightGets.has(dedupeKey)) {
      return inFlightGets.get(dedupeKey);
    }

    const promise = executeFetch(url, options, headers)
      .catch((err) => {
        console.error(`API Error on [GET] ${endpoint}:`, err);
        throw err;
      })
      .finally(() => {
        inFlightGets.delete(dedupeKey);
      });

    inFlightGets.set(dedupeKey, promise);
    return promise;
  }

  try {
    return await executeFetch(url, options, headers);
  } catch (err) {
    console.error(`API Error on [${method}] ${endpoint}:`, err);
    throw err;
  }
}

const toQuery = (params = {}) => {
  const sp = new URLSearchParams();
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      sp.append(k, String(v));
    }
  });
  const qs = sp.toString();
  return qs ? `?${qs}` : '';
};

export const api = {
  // Auth
  login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  getMe: () => request('/auth/me'),
  uploadProfileAvatar: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return request('/auth/avatar', { method: 'POST', body: formData });
  },
  deleteProfileAvatar: () => request('/auth/avatar', { method: 'DELETE' }),

  // Outlets
  getOutlets: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/outlets${qs ? `?${qs}` : ''}`);
  },
  getNearbyOutlets: (lat, lng, maxDistance) => {
    const params = new URLSearchParams({ lat, lng });
    if (maxDistance) params.append('maxDistance', maxDistance);
    return request(`/outlets/nearby?${params.toString()}`);
  },
  getOutlet: (id) => request(`/outlets/${id}`),
  createOutlet: (data) => request('/outlets', { method: 'POST', body: JSON.stringify(data) }),
  updateOutlet: (id, data) => request(`/outlets/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteOutlet: (id) => request(`/outlets/${id}`, { method: 'DELETE' }),
  resolveOutletMapLink: (mapsUrl, city = '') =>
    request('/admin/outlets/resolve-map-link', {
      method: 'POST',
      body: JSON.stringify({ mapsUrl, city }),
    }),

  // Categories (Public + Admin)
  getCategories: () => request('/categories'),
  getAdminCategories: () => request('/admin/categories'),
  createAdminCategory: (data) => request('/admin/categories', { method: 'POST', body: JSON.stringify(data) }),
  updateAdminCategory: (id, data) => request(`/admin/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  reorderAdminCategories: (orderedIds) =>
    request('/admin/categories/reorder', { method: 'PUT', body: JSON.stringify({ orderedIds }) }),
  deleteAdminCategory: (id, reassignToCategoryId = null) =>
    request(`/admin/categories/${id}`, {
      method: 'DELETE',
      body: reassignToCategoryId ? JSON.stringify({ reassignToCategoryId }) : undefined,
    }),
  createCategory: (data) => request('/admin/categories', { method: 'POST', body: JSON.stringify(data) }),
  updateCategory: (id, data) => request(`/admin/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCategory: (id) => request(`/admin/categories/${id}`, { method: 'DELETE' }),

  // Products (Public + Admin)
  getProducts: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/products${qs ? `?${qs}` : ''}`);
  },
  getBestsellerProduct: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/products/bestseller${qs ? `?${qs}` : ''}`);
  },
  getProduct: (id) => request(`/products/${id}`),
  getAdminProducts: () => request('/admin/products'),
  createAdminProduct: (data) => request('/admin/products', { method: 'POST', body: JSON.stringify(data) }),
  updateAdminProduct: (id, data) => request(`/admin/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteAdminProduct: (id) => request(`/admin/products/${id}`, { method: 'DELETE' }),
  createProduct: (data) => request('/admin/products', { method: 'POST', body: JSON.stringify(data) }),
  updateProduct: (id, data) => request(`/admin/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteProduct: (id) => request(`/admin/products/${id}`, { method: 'DELETE' }),

  // Inventory
  getInventory: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/inventory${qs ? `?${qs}` : ''}`);
  },
  updateInventoryItem: (id, data) => request(`/inventory/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  batchUpdateInventory: (updates) => request('/inventory/batch-update', { method: 'POST', body: JSON.stringify({ updates }) }),
  syncInventory: () => request('/inventory/sync', { method: 'POST' }),

  // Orders
  getOrders: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/orders${qs ? `?${qs}` : ''}`);
  },
  getOrder: (id) => request(`/orders/${id}`),
  createOrder: (data) => request('/orders', { method: 'POST', body: JSON.stringify(data) }),
  updateOrderStatus: (id, status) => request(`/orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  deleteOrder: (id) => request(`/orders/${id}`, { method: 'DELETE' }),

  // Admin Image Uploads (VaisBucket proxy)
  uploadImage: (file, { folder = 'menu-items', onProgress } = {}) =>
    new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);

      xhr.open('POST', `${API_BASE}/admin/uploads`);

      const token = getAuthToken();
      if (token) {
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      }

      if (typeof onProgress === 'function' && xhr.upload) {
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const pct = Math.min(100, Math.round((event.loaded / event.total) * 100));
            onProgress(pct);
          }
        };
      }

      xhr.onload = () => {
        let data = {};
        try {
          data = xhr.responseText ? JSON.parse(xhr.responseText) : {};
        } catch (_) {}

        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(data);
        } else {
          reject(new Error(data.message || `Upload failed with status ${xhr.status}`));
        }
      };

      xhr.onerror = () => reject(new Error('Network error while uploading image.'));
      xhr.ontimeout = () => reject(new Error('Image upload timed out.'));
      xhr.timeout = 35000;

      xhr.send(formData);
    }),
  deleteUploadedImage: (fileId) =>
    request(`/admin/uploads/${encodeURIComponent(fileId)}`, { method: 'DELETE' }),

  // User Profile Avatar (VaisBucket)
  uploadProfileAvatar: (file) =>
    new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      const formData = new FormData();
      formData.append('file', file);

      xhr.open('POST', `${API_BASE}/auth/avatar`);
      const token = getAuthToken();
      if (token) {
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      }

      xhr.onload = () => {
        let data = {};
        try {
          data = xhr.responseText ? JSON.parse(xhr.responseText) : {};
        } catch (_) {}

        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(data);
        } else {
          reject(new Error(data.message || `Upload failed with status ${xhr.status}`));
        }
      };

      xhr.onerror = () => reject(new Error('Network error while uploading profile picture.'));
      xhr.ontimeout = () => reject(new Error('Profile picture upload timed out.'));
      xhr.timeout = 35000;

      xhr.send(formData);
    }),
  deleteProfileAvatar: () => request('/auth/avatar', { method: 'DELETE' }),

  // Analytics
  getDashboardStats: () => request('/analytics/dashboard'),

  // Admin Outlet Manager Logins
  getAdminOutletUsers: (params = {}) => request(`/admin/outlet-users${toQuery(params)}`),
  createAdminOutletUser: (data) =>
    request('/admin/outlet-users', { method: 'POST', body: JSON.stringify(data) }),
  updateAdminOutletUser: (id, data) =>
    request(`/admin/outlet-users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteAdminOutletUser: (id) =>
    request(`/admin/outlet-users/${id}`, { method: 'DELETE' }),

  // Scoped Outlet Portal
  getOutletDashboard: (params = {}) => request(`/outlet/dashboard${toQuery(params)}`),
  getOutletOrders: (params = {}) => request(`/outlet/orders${toQuery(params)}`),
  createOutletOrder: (data, params = {}) =>
    request(`/outlet/orders${toQuery(params)}`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateOutletOrderStatus: (id, status, params = {}) =>
    request(`/outlet/orders/${id}/status${toQuery(params)}`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    }),
  getOutletInventory: (params = {}) => request(`/outlet/inventory${toQuery(params)}`),
  updateOutletInventoryItem: (id, data, params = {}) =>
    request(`/outlet/inventory/${id}${toQuery(params)}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  batchUpdateOutletInventory: (updates, params = {}) =>
    request(`/outlet/inventory/batch-update${toQuery(params)}`, {
      method: 'POST',
      body: JSON.stringify({ updates }),
    }),
  syncOutletInventory: (params = {}) =>
    request(`/outlet/inventory/sync${toQuery(params)}`, { method: 'POST' }),
  getOutletMenu: (params = {}) => request(`/outlet/menu${toQuery(params)}`),
  toggleOutletMenuAvailability: (productId, available, params = {}) =>
    request(`/outlet/menu/${productId}/availability${toQuery(params)}`, {
      method: 'PUT',
      body: JSON.stringify({ available }),
    }),
  getOutletProfile: (params = {}) => request(`/outlet/profile${toQuery(params)}`),
  updateOutletProfile: (data, params = {}) =>
    request(`/outlet/profile${toQuery(params)}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};

export default api;
