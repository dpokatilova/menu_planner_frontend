const API_BASE_URL = 'http://127.0.0.1:8000/api';

const AUTH_ENDPOINTS = {
  LOGIN: '/auth/login/',
  REGISTER: '/auth/register/',
  REFRESH: '/auth/refresh/',
  LOGOUT: '/auth/logout/',
  ME: '/auth/me/',
};

function parseJwt(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(window.atob(base64));
  } catch {
    return null;
  }
}

async function apiFetch(endpoint, options = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;
  const accessToken = localStorage.getItem('access_token');

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  let response = await fetch(url, { ...options, headers });

  if (
    response.status === 401 &&
    !options._retry &&
    !endpoint.includes(AUTH_ENDPOINTS.LOGIN) &&
    !endpoint.includes(AUTH_ENDPOINTS.REFRESH)
  ) {
    const refreshToken = localStorage.getItem('refresh_token');

    if (refreshToken) {
      try {
        const refreshRes = await fetch(`${API_BASE_URL}${AUTH_ENDPOINTS.REFRESH}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh: refreshToken }),
        });

        if (!refreshRes.ok) throw new Error('Refresh failed');

        const data = await refreshRes.json();
        localStorage.setItem('access_token', data.access);
        if (data.refresh) {
          localStorage.setItem('refresh_token', data.refresh);
        }

        return apiFetch(endpoint, { ...options, _retry: true });
      } catch {
        logoutUser();
        throw new Error('Сесія закінчилася. Увійдіть знову.');
      }
    } else {
      logoutUser();
    }
  }

  return response;
}
