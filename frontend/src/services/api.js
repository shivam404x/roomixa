import axios from 'axios';

function resolveBackendEndpoints() {
  const rawBase = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
  const rawApi = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
  const rawSocket = (import.meta.env.VITE_SOCKET_URL || '').trim().replace(/\/+$/, '');

  if (rawBase) {
    const cleanSocket = rawBase.replace(/\/api$/, '');
    return {
      apiUrl: rawBase.endsWith('/api') ? rawBase : `${cleanSocket}/api`,
      socketUrl: rawSocket || cleanSocket,
    };
  }

  if (rawApi) {
    const inferredSocket = rawApi.startsWith('http') ? rawApi.replace(/\/api$/, '') : '';
    return {
      apiUrl: rawApi,
      socketUrl: rawSocket || inferredSocket,
    };
  }

  return {
    apiUrl: '/api',
    socketUrl: rawSocket || '',
  };
}

export const { apiUrl: API_URL, socketUrl: SOCKET_ORIGIN } = resolveBackendEndpoints();

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('flatmate_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || '';
    if (status === 401 && !url.includes('/auth/login') && !url.includes('/auth/otp')) {
      localStorage.removeItem('flatmate_token');
    }
    return Promise.reject(error);
  }
);

export function resolveMediaUrl(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  return SOCKET_ORIGIN ? `${SOCKET_ORIGIN}${url}` : url;
}

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  google: (payload) =>
    api.post('/auth/google', typeof payload === 'string' ? { credential: payload } : payload),
  facebook: (accessToken) => api.post('/auth/facebook', { accessToken }),
  requestOtp: (phone) => api.post('/auth/otp/request', { phone }),
  verifyOtp: (phone, otp) => api.post('/auth/otp/verify', { phone, otp }),
  me: () => api.get('/auth/me'),
  verifyEmail: (token) => api.post('/auth/verify-email', { token }),
  resendVerification: () => api.post('/auth/resend-verification'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  changePassword: (data) => api.post('/auth/change-password', data),
  logout: () => api.post('/auth/logout'),
};

export const userApi = {
  updateProfile: (data) => api.put('/users/profile', data),
  updateGpsLocation: (data) => api.put('/users/location', data),
  requestVerification: (payload) =>
    api.post(
      '/users/verification-request',
      typeof payload === 'string' ? { verificationNote: payload } : payload
    ),
  getProfile: (id) => api.get(`/users/${id}`),
  toggleSave: (id) => api.post(`/users/save/${id}`),
  getSaved: () => api.get('/users/saved'),
  toggleSaveProperty: (id) => api.post(`/users/save-property/${id}`),
  getSavedProperties: () => api.get('/users/saved-properties'),
  blockUser: (id) => api.post(`/users/block/${id}`),
  unblockUser: (id) => api.delete(`/users/block/${id}`),
  getBlocked: () => api.get('/users/blocked'),
  deleteRoommatePost: () => api.delete('/users/me/roommate-post'),
  deleteAccount: (confirm = 'DELETE') => api.delete('/users/me', { data: { confirm } }),
};

export const matchApi = {
  locations: (params) => api.get('/matches/locations', { params }),
  discover: (params) => api.get('/matches/discover', { params }),
  dashboard: (params) => api.get('/matches/dashboard', { params }),
};

export const societyApi = {
  list: (params) => api.get('/societies', { params }),
  nearby: (params) => api.get('/societies/nearby', { params }),
  details: (idOrKey, params) =>
    api.get(`/societies/${encodeURIComponent(idOrKey)}`, { params }),
  submit: (data) => api.post('/societies', data),
};

export const alertApi = {
  listSavedSearches: () => api.get('/alerts/saved-searches'),
  createSavedSearch: (data) => api.post('/alerts/saved-searches', data),
  toggleSavedSearch: (id) => api.patch(`/alerts/saved-searches/${id}`),
  deleteSavedSearch: (id) => api.delete(`/alerts/saved-searches/${id}`),
  listNotifications: () => api.get('/alerts/notifications'),
  markNotificationsRead: (id) => api.patch('/alerts/notifications/read', id ? { id } : {}),
};

export const connectionApi = {
  list: () => api.get('/connections'),
  send: (recipientId, introMessage) =>
    api.post('/connections', { recipientId, introMessage }),
  respond: (id, action) => api.patch(`/connections/${id}`, { action }),
  remove: (id) => api.delete(`/connections/${id}`),
};

export const propertyApi = {
  list: (params) => api.get('/properties', { params }),
  mine: () => api.get('/properties/mine'),
  getById: (id) => api.get(`/properties/${id}`),
  create: (data) => api.post('/properties', data),
  update: (id, data) => api.put(`/properties/${id}`, data),
  renew: (id, days = 30) => api.post(`/properties/${id}/renew`, { days }),
  enquire: (id, note = '') => api.post(`/properties/${id}/enquire`, { note }),
  updateWorkflow: (id, data) => api.patch(`/properties/${id}/workflow`, data),
  remove: (id) => api.delete(`/properties/${id}`),
};

export const messageApi = {
  getConversations: () => api.get('/messages/conversations'),
  startConversation: (participantId, propertyId) =>
    api.post('/messages/conversations', { participantId, propertyId }),
  getMessages: (conversationId) =>
    api.get(`/messages/conversations/${conversationId}/messages`),
  sendMessage: (conversationId, payload) =>
    api.post(`/messages/conversations/${conversationId}/messages`, payload),
};

export const reportApi = {
  create: (data) => api.post('/reports', data),
};

export const uploadApi = {
  uploadSingle: (file) => {
    const form = new FormData();
    form.append('image', file);
    return api.post('/uploads/single', form);
  },
  uploadMultiple: (files) => {
    const form = new FormData();
    files.forEach((f) => form.append('images', f));
    return api.post('/uploads/multiple', form);
  },
};

export const adminApi = {
  stats: () => api.get('/admin/stats'),
  reports: (status) => api.get('/admin/reports', { params: { status } }),
  moderateReport: (id, data) => api.patch(`/admin/reports/${id}`, data),
  users: (params) => api.get('/admin/users', { params }),
  moderateUser: (id, data) => api.patch(`/admin/users/${id}`, data),
  properties: (status) => api.get('/admin/properties', { params: { status } }),
  moderateProperty: (id, data) => api.patch(`/admin/properties/${id}`, data),
  societies: (verificationStatus) =>
    api.get('/admin/societies', { params: { verificationStatus } }),
  moderateSociety: (id, data) => api.patch(`/admin/societies/${id}`, data),
  verifications: (status) => api.get('/admin/verifications', { params: { status } }),
  reviewVerification: (id, data) => api.patch(`/admin/verifications/${id}`, data),
  logs: () => api.get('/admin/logs'),
};
