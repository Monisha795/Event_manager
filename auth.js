/**
 * auth.js
 * Handles the password gate for EventFlow AI.
 */

export const Auth = {
  isLoggedIn: () => {
    // Check if logged in AND that we haven't manually locked it
    return localStorage.getItem('eventflow_logged_in') === 'true';
  },

  forceLogout: () => {
    localStorage.removeItem('eventflow_logged_in');
    window.location.reload();
  },

  check: async (password) => {
    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const data = await response.json();
      
      if (data.success) {
        localStorage.setItem('eventflow_logged_in', 'true');
        return { success: true };
      }
      return { success: false, error: data.error || 'Invalid password' };
    } catch (error) {
      console.error('Auth check failed:', error);
      return { success: false, error: 'Connection to server failed' };
    }
  },

  logout: () => {
    localStorage.removeItem('eventflow_logged_in');
    window.location.reload();
  },

  init: () => {
    if (Auth.isLoggedIn()) return;

    // Create login overlay
    const overlay = document.createElement('div');
    overlay.id = 'auth-overlay';
    overlay.className = 'auth-overlay';
    overlay.innerHTML = `
      <div class="auth-card">
        <div class="auth-brand">
          <div class="brand-icon">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
            </svg>
          </div>
          <span class="auth-title">EventFlow<span class="auth-ai">AI</span></span>
        </div>
        <p class="auth-subtitle">Private Event Planner Assistant</p>
        <div class="auth-input-group">
          <input type="password" id="auth-password" placeholder="Enter password" autocomplete="current-password">
          <button id="auth-submit">Unlock</button>
        </div>
        <p id="auth-error" class="auth-error hidden"></p>
      </div>
    `;
    document.body.appendChild(overlay);

    const input = document.getElementById('auth-password');
    const submit = document.getElementById('auth-submit');
    const errorEl = document.getElementById('auth-error');

    const handleLogin = async () => {
      const password = input.value;
      if (!password) return;

      submit.disabled = true;
      submit.textContent = 'Checking...';
      
      const result = await Auth.check(password);
      
      if (result.success) {
        overlay.classList.add('fade-out');
        setTimeout(() => {
          overlay.remove();
          // Notify app to start
          window.dispatchEvent(new CustomEvent('auth-success'));
        }, 500);
      } else {
        errorEl.textContent = result.error;
        errorEl.classList.remove('hidden');
        submit.disabled = false;
        submit.textContent = 'Unlock';
        input.value = '';
        input.focus();
      }
    };

    submit.addEventListener('click', handleLogin);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleLogin();
    });

    input.focus();
  }
};
