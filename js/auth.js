<<<<<<< HEAD
function getCurrentUser() {
  const token = localStorage.getItem('access_token');
  if (!token) return null;

  const payload = parseJwt(token);
  if (!payload) return null;

  return {
    username: localStorage.getItem('username') || payload.username || 'Користувач',
    role: localStorage.getItem('user_role') || payload.role || 'user',
  };
}

function saveSession(data, fallbackUsername = '') {
  localStorage.setItem('access_token', data.access);
  if (data.refresh) {
    localStorage.setItem('refresh_token', data.refresh);
  }

  const payload = parseJwt(data.access);
  const username = data.user?.username || payload?.username || fallbackUsername;
  const role = data.user?.role || payload?.role || 'user';

  localStorage.setItem('username', username);
  localStorage.setItem('user_role', role);
}

function logoutUser() {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('username');
  localStorage.removeItem('user_role');
  window.location.href = 'login.html';
}

function requireAuth() {
  if (!getCurrentUser()) {
    window.location.href = 'login.html';
  }
}

function renderNavbar() {
  const navContainer = document.getElementById('navbar');
  if (!navContainer) return;

  const user = getCurrentUser();

  let linksHtml = `<a href="index.html">Каталог рецептів</a>`;

  if (user) {
    linksHtml += `
      <a href="menu.html">Меню на тиждень</a>
      <a href="ai.html">АІ-підбір</a>
      <a href="my-recipes.html">Мої рецепти</a>
    `;

    if (user.role === 'moderator' || user.role === 'admin') {
      linksHtml += `<a href="http://127.0.0.1:8000/admin/" target="_blank">Адмін-панель</a>`;
    }

    linksHtml += `
      <span class="nav-user">${user.username} (${user.role})</span>
      <button id="logout-btn" type="button">Вийти</button>
    `;
  } else {
    linksHtml += `
      <a href="login.html">Вхід</a>
      <a href="register.html">Реєстрація</a>
    `;
  }

  navContainer.innerHTML = linksHtml;

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', logoutUser);
  }
}

document.addEventListener('DOMContentLoaded', renderNavbar);
=======
function getCurrentUser() {
  const token = localStorage.getItem('access_token');
  if (!token) return null;

  return {
    name: localStorage.getItem('user_name') || 'Користувач',
    role: localStorage.getItem('user_role') || 'user',
  };
}

async function saveSession(data, fallbackName = '') {
  localStorage.setItem('access_token', data.access);
  if (data.refresh) {
    localStorage.setItem('refresh_token', data.refresh);
  }

  let userName = fallbackName;
  let userRole = 'user';

  try {
    const meRes = await apiFetch(AUTH_ENDPOINTS.ME);
    if (meRes.ok) {
      const meData = await meRes.json();
      userName = meData.name || meData.username || fallbackName;
      userRole = meData.role || 'user';
    }
  } catch {
    // Якщо /auth/me/ тимчасово не відповів, залишаємо fallback-значення
  }

  localStorage.setItem('user_name', userName);
  localStorage.setItem('user_role', userRole);
}

function logoutUser() {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('user_name');
  localStorage.removeItem('user_role');
  window.location.href = 'login.html';
}

function requireAuth() {
  if (!getCurrentUser()) {
    window.location.href = 'login.html';
  }
}

function renderNavbar() {
  const navContainer = document.getElementById('navbar');
  if (!navContainer) return;

  const user = getCurrentUser();

  let linksHtml = `<a href="index.html">Каталог рецептів</a>`;

  if (user) {
    linksHtml += `
      <a href="menu.html">Меню на тиждень</a>
      <a href="ai.html">АІ-підбір</a>
      <a href="my-recipes.html">Мої рецепти</a>
    `;

    if (user.role === 'moderator' || user.role === 'admin') {
      linksHtml += `<a href="http://127.0.0.1:8000/admin/" target="_blank">Адмін-панель</a>`;
    }

    linksHtml += `
      <span class="nav-user">${user.name} (${user.role})</span>
      <button id="logout-btn" type="button">Вийти</button>
    `;
  } else {
    linksHtml += `
      <a href="login.html">Вхід</a>
      <a href="register.html">Реєстрація</a>
    `;
  }

  navContainer.innerHTML = linksHtml;

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', logoutUser);
  }
}

document.addEventListener('DOMContentLoaded', renderNavbar);
>>>>>>> 4b61ec3 (Fix refresh endpoint and fetch user role from /auth/me/)
