/**
 * API client for HRMS Lite backend.
 * Uses VITE_API_BASE in production, or proxy in dev.
 */
const getBaseUrl = () => {
  if (import.meta.env.VITE_API_BASE) {
    return import.meta.env.VITE_API_BASE.replace(/\/$/, '');
  }
  return '';
};

const base = getBaseUrl();

async function request(path, options = {}) {
  const url = `${base}${path}`;
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  const res = await fetch(url, { ...options, headers });
  const contentType = res.headers.get('content-type');
  const hasJson = contentType && contentType.includes('application/json');
  const data = hasJson ? await res.json().catch(() => ({})) : {};
  if (!res.ok) {
    const message = data.message || (data.error && (typeof data.error === 'string' ? data.error : data.error.detail)) || 'Request failed';
    const err = new Error(message);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  if (data.success && 'data' in data) return data.data;
  return data;
}

export const api = {
  employees: {
    list: () => request('/api/employees/'),
    create: (body) => request('/api/employees/', { method: 'POST', body: JSON.stringify(body) }),
    get: (id) => request(`/api/employees/${id}/`),
    delete: (id) => request(`/api/employees/${id}/`, { method: 'DELETE' }),
  },
  attendance: {
    list: (params = {}) => {
      const q = new URLSearchParams(params).toString();
      return request(`/api/attendance/${q ? `?${q}` : ''}`);
    },
    byEmployee: (employeeId, date) => {
      const q = date ? `?date=${date}` : '';
      return request(`/api/attendance/by-employee/${encodeURIComponent(employeeId)}${q}`);
    },
    create: (body) => request('/api/attendance/', { method: 'POST', body: JSON.stringify(body) }),
    delete: (id) => request(`/api/attendance/${id}/`, { method: 'DELETE' }),
  },
};
