import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Sent when the stored tokens are gone, so AuthContext signs the user out; detail.expired is false when
// another tab or the user ended the session
export const SESSION_ENDED = 'pathprism:session-ended';

function clearTokens() {
  localStorage.removeItem('token');
  localStorage.removeItem('refresh_token');
}

let refreshing = null; // the refresh this tab is waiting on

// Get a new access token, one refresh at a time across all tabs. A refresh token works once, so two
// refreshes with the same one would look like a stolen token and end the session everywhere
function refreshTokens(failedToken) {
  if (!refreshing) {
    const run = async () => {
      // Another tab, or an earlier refresh in this one, may already have replaced the token that failed
      const current = localStorage.getItem('token');
      if (current && current !== failedToken) return;
      const refreshToken = localStorage.getItem('refresh_token');
      if (!refreshToken) throw new Error('No refresh token');
      let data;
      try {
        ({ data } = await axios.post(`${API_BASE_URL}/api/auth/refresh`, { refresh_token: refreshToken }));
      } catch (error) {
        // Refused: clear it before the lock is released, so a tab waiting on it doesn't send it again
        if (error.response?.status === 401) clearTokens();
        throw error;
      }
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('refresh_token', data.refresh_token);
    };
    // Web Locks are missing outside secure contexts; one tab still works without them
    const done = navigator.locks ? navigator.locks.request('pathprism-token-refresh', run) : run();
    refreshing = done.finally(() => { refreshing = null; });
  }
  return refreshing;
}

// Add JWT token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    config._sentToken = token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// On a 401, refresh the access token and retry the request once
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config;

    // A 401 from Google sign-in means the Google account couldn't be verified, not an expired session,
    // so the sign-in form shows its own error
    if (error.response?.status !== 401 || !request || request._retry || request.url === '/api/auth/google') {
      return Promise.reject(error);
    }
    request._retry = true;

    try {
      await refreshTokens(request._sentToken);
    } catch (refreshError) {
      // Only a refused refresh token ends the session: a network error or a server that is down keeps it
      // for the next try. Signing out clears the session itself, so it needs no notice
      if (!localStorage.getItem('refresh_token') && request.url !== '/api/auth/logout') {
        clearTokens();
        window.dispatchEvent(new CustomEvent(SESSION_ENDED, { detail: { expired: refreshError.response?.status === 401 } }));
      }
      // Pass on the refresh's own error (server down, no connection); without a refresh token, the 401
      return Promise.reject(refreshError.isAxiosError ? refreshError : error);
    }
    // The request interceptor adds the new token
    return api(request);
  }
);

export const authApi = {
  googleLogin: (token) => api.post('/api/auth/google', { token }),
  getProfile: () => api.get('/api/auth/me'),
  logout: () => api.post('/api/auth/logout'),
};

export const quizApi = {
  getQuestions: () => api.get('/api/quiz/questions'),
  submitQuiz: (data) => api.post('/api/quiz/submit', data),
  getLatestResult: () => api.get('/api/quiz/latest'),
  browseMatches: (quizResultId, params) => api.get(`/api/quiz/${quizResultId}/matches`, { params }),
};

export const careerApi = {
  listCareers: (params) => api.get('/api/careers', { params }),
  listFields: () => api.get('/api/careers/fields'),
  getCareer: (id) => api.get(`/api/careers/${id}`),
  analyzeSkillGap: (id, data) => api.post(`/api/careers/${id}/analyze`, data),
};

export const roadmapApi = {
  generateRoadmap: (data) => api.post('/api/roadmaps/generate', data),
  getRoadmap: (id) => api.get(`/api/roadmaps/${id}`),
  listRoadmaps: () => api.get('/api/roadmaps/'),
  getProgress: (progressId) => api.get(`/api/roadmaps/progress/${progressId}`),
};

export const referenceApi = {
  getPersonalityTypes: () => api.get('/api/personality-types'),
  getSkills: () => api.get('/api/skills'),
};

export const feedbackApi = {
  save: (data) => api.put('/api/feedback', data),
  get: (kind, targetId, timeframe) => api.get(`/api/feedback/${kind}/${targetId}`, { params: { timeframe } }),
};

// A message that is safe to show to users for a failed request.
export function errorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error?.response) return 'Could not reach the server. Check your connection and try again.';
  if (error.response.status === 429) return 'Too many requests. Please wait a minute and try again.';
  const detail = error.response.data?.detail;
  return typeof detail === 'string' ? detail : fallback;
}

export default api;
