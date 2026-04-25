// Redirect to dashboard if already logged in
if (localStorage.getItem('token')) {
  window.location.href = '/pages/dashboard.html';
}

const loginForm    = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const authError    = document.getElementById('auth-error');
const regError     = document.getElementById('reg-error');

document.getElementById('show-register').addEventListener('click', e => {
  e.preventDefault();
  loginForm.classList.add('hidden');
  registerForm.classList.remove('hidden');
});
document.getElementById('show-login').addEventListener('click', e => {
  e.preventDefault();
  registerForm.classList.add('hidden');
  loginForm.classList.remove('hidden');
});

function showError(el, msg) {
  el.textContent = msg;
  el.classList.remove('hidden');
}

// ── Login ──────────────────────────────────────────────────────────────────
loginForm.addEventListener('submit', async e => {
  e.preventDefault();
  authError.classList.add('hidden');
  const btn = document.getElementById('login-btn');
  btn.innerHTML = '<span class="spinner"></span>';
  btn.disabled = true;

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email:    document.getElementById('login-email').value,
        password: document.getElementById('login-password').value,
      }),
    });
    const data = await res.json();
    if (!data.success) { showError(authError, data.message); return; }

    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.data));
    window.location.href = '/pages/dashboard.html';
  } catch {
    showError(authError, 'Network error. Is the server running?');
  } finally {
    btn.innerHTML = 'Sign in';
    btn.disabled = false;
  }
});

// ── Register ───────────────────────────────────────────────────────────────
registerForm.addEventListener('submit', async e => {
  e.preventDefault();
  regError.classList.add('hidden');
  const btn = document.getElementById('register-btn');
  btn.innerHTML = '<span class="spinner"></span>';
  btn.disabled = true;

  try {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name:     document.getElementById('reg-name').value,
        email:    document.getElementById('reg-email').value,
        password: document.getElementById('reg-password').value,
        role:     document.getElementById('reg-role').value,
      }),
    });
    const data = await res.json();
    if (!data.success) { showError(regError, data.message); return; }

    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.data));
    window.location.href = '/pages/dashboard.html';
  } catch {
    showError(regError, 'Network error.');
  } finally {
    btn.innerHTML = 'Create account';
    btn.disabled = false;
  }
});
