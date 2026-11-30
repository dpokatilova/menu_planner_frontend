<<<<<<< HEAD
function showError(message) {
  const box = document.getElementById('error-box');
  box.textContent = message;
  box.hidden = false;
}

const loginForm = document.getElementById('login-form');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;

    try {
      const res = await apiFetch(AUTH_ENDPOINTS.LOGIN, {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        showError(data.detail || 'Невірний username або пароль');
        return;
      }

      saveSession(data, username);
      window.location.href = 'index.html';
    } catch {
      showError('Помилка з’єднання з сервером');
    }
  });
}

const registerForm = document.getElementById('register-form');
if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;

    try {
      const regRes = await apiFetch(AUTH_ENDPOINTS.REGISTER, {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });

      const regData = await regRes.json();
      if (!regRes.ok) {
        const messages = Object.values(regData).flat().join(' ');
        showError(messages || 'Помилка реєстрації');
        return;
      }

      if (regData.access) {
        saveSession(regData, username);
        window.location.href = 'index.html';
      } else {
        const loginRes = await apiFetch(AUTH_ENDPOINTS.LOGIN, {
          method: 'POST',
          body: JSON.stringify({ username, password }),
        });
        const loginData = await loginRes.json();
        saveSession(loginData, username);
        window.location.href = 'index.html';
      }
    } catch {
      showError('Помилка з’єднання з сервером');
    }
  });
}
=======
function showError(message) {
  const box = document.getElementById('error-box');
  box.textContent = message;
  box.hidden = false;
}

const loginForm = document.getElementById('login-form');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;

    try {
      const res = await apiFetch(AUTH_ENDPOINTS.LOGIN, {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        showError(data.detail || 'Невірний username або пароль');
        return;
      }

      saveSession(data, username);
      window.location.href = 'index.html';
    } catch {
      showError('Помилка з’єднання з сервером');
    }
  });
}

const registerForm = document.getElementById('register-form');
if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;

    try {
      const regRes = await apiFetch(AUTH_ENDPOINTS.REGISTER, {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });

      const regData = await regRes.json();
      if (!regRes.ok) {
        const messages = Object.values(regData).flat().join(' ');
        showError(messages || 'Помилка реєстрації');
        return;
      }

      if (regData.access) {
        saveSession(regData, username);
        window.location.href = 'index.html';
      } else {
        const loginRes = await apiFetch(AUTH_ENDPOINTS.LOGIN, {
          method: 'POST',
          body: JSON.stringify({ username, password }),
        });
        const loginData = await loginRes.json();
        saveSession(loginData, username);
        window.location.href = 'index.html';
      }
    } catch {
      showError('Помилка з’єднання з сервером');
    }
  });
}
>>>>>>> 4b61ec3 (Fix refresh endpoint and fetch user role from /auth/me/)
