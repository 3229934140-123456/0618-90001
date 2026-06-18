const API_BASE = '/api';

interface ApiOptions {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
  token?: string;
}

export async function apiFetch<T>(
  endpoint: string,
  options: ApiOptions = {}
): Promise<{ success: boolean; data?: T; error?: string; message?: string }> {
  const { method = 'GET', body, headers = {}, token } = options;

  const defaultHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...headers,
  };

  if (token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`;
  }

  const config: RequestInit = {
    method,
    headers: defaultHeaders,
  };

  if (body && method !== 'GET') {
    config.body = JSON.stringify(body);
  }

  try {
    const res = await fetch(`${API_BASE}${endpoint}`, config);
    const data = await res.json();
    return data;
  } catch (error) {
    return {
      success: false,
      error: '网络请求失败',
    };
  }
}

export const authApi = {
  login: (email: string, password: string) =>
    apiFetch('/auth/login', {
      method: 'POST',
      body: { email, password },
    }),

  register: (data: {
    name: string;
    email: string;
    password: string;
    role: string;
    company?: string;
  }) =>
    apiFetch('/auth/register', {
      method: 'POST',
      body: data,
    }),

  getMe: (token: string) =>
    apiFetch('/auth/me', {
      token,
    }),
};

export const resourceApi = {
  list: (params?: { type?: string; status?: string }) => {
    let url = '/resources';
    if (params) {
      const query = new URLSearchParams(params as Record<string, string>).toString();
      if (query) url += `?${query}`;
    }
    return apiFetch(url);
  },

  get: (id: number) => apiFetch(`/resources/${id}`),

  create: (data: unknown, token: string) =>
    apiFetch('/resources', {
      method: 'POST',
      body: data,
      token,
    }),

  update: (id: number, data: unknown, token: string) =>
    apiFetch(`/resources/${id}`, {
      method: 'PUT',
      body: data,
      token,
    }),

  delete: (id: number, token: string) =>
    apiFetch(`/resources/${id}`, {
      method: 'DELETE',
      token,
    }),
};

export const bookingApi = {
  list: (token: string) =>
    apiFetch('/bookings', { token }),

  get: (id: number, token: string) =>
    apiFetch(`/bookings/${id}`, { token }),

  create: (data: unknown, token: string) =>
    apiFetch('/bookings', {
      method: 'POST',
      body: data,
      token,
    }),

  pay: (id: number, token: string) =>
    apiFetch(`/bookings/${id}/pay`, {
      method: 'PUT',
      token,
    }),

  cancel: (id: number, token: string) =>
    apiFetch(`/bookings/${id}/cancel`, {
      method: 'PUT',
      token,
    }),
};

export const accessApi = {
  getQRCode: (bookingId: number, token: string) =>
    apiFetch(`/access/${bookingId}/qrcode`, { token }),

  verify: (qrCodeData: string) =>
    apiFetch('/access/verify', {
      method: 'POST',
      body: { qrCodeData },
    }),
};

export const visitorApi = {
  list: (token: string) =>
    apiFetch('/visitors', { token }),

  register: (data: unknown) =>
    apiFetch('/visitors/register', {
      method: 'POST',
      body: data,
    }),

  getHosts: () => apiFetch('/visitors/hosts/list'),

  checkin: (id: number, token: string) =>
    apiFetch(`/visitors/${id}/checkin`, {
      method: 'PUT',
      token,
    }),

  checkout: (id: number, token: string) =>
    apiFetch(`/visitors/${id}/checkout`, {
      method: 'PUT',
      token,
    }),
};

export const reportApi = {
  getFullReport: (token: string) =>
    apiFetch('/reports/full-report', { token }),

  getOverview: (token: string) =>
    apiFetch('/reports/overview', { token }),

  getRevenueByType: (token: string) =>
    apiFetch('/reports/revenue-by-type', { token }),

  getOccupancyByResource: (token: string) =>
    apiFetch('/reports/occupancy-by-resource', { token }),

  getMonthlyTrend: (token: string) =>
    apiFetch('/reports/monthly-trend', { token }),
};

export const communityApi = {
  list: (params?: { type?: string }) => {
    let url = '/community/posts';
    if (params?.type) {
      url += `?type=${params.type}`;
    }
    return apiFetch(url);
  },

  get: (id: number) => apiFetch(`/community/posts/${id}`),

  create: (data: unknown, token: string) =>
    apiFetch('/community/posts', {
      method: 'POST',
      body: data,
      token,
    }),

  like: (id: number) =>
    apiFetch(`/community/posts/${id}/like`, {
      method: 'PUT',
    }),
};
