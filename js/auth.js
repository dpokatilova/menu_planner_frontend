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
      <span class="nav-user"></span>
      <button id="logout-btn" type="button">Вийти</button>
    `;
  } else {
    linksHtml += `
      <a href="login.html">Вхід</a>
      <a href="register.html">Реєстрація</a>
    `;
  }

  navContainer.innerHTML = linksHtml;

  const userBox = navContainer.querySelector('.nav-user');
  if (userBox && user) {
    userBox.textContent = `${user.name} (${user.role})`;
  }

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', logoutUser);
  }
}

document.addEventListener('DOMContentLoaded', renderNavbar);
