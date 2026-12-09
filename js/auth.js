/**
 * HeritageLens — Visitor Authentication & Transactional Email Client
 * Connects to Cloudflare Worker (heritagelens-api) backed by D1 & Email Service.
 */
window.HLAuth = (function () {
  const AUTH_KEY = 'heritagelens_auth_v1';

  function getApiBase() {
    return (window.HL_CONFIG && window.HL_CONFIG.apiBaseUrl) || 'https://heritagelens-api.heritagelens-bh.workers.dev';
  }

  function loadSession() {
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.token || !parsed.user) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  function saveSession(token, user) {
    try {
      localStorage.setItem(AUTH_KEY, JSON.stringify({ token, user, savedAt: Date.now() }));
    } catch (e) {
      console.error('Failed to store auth session:', e);
    }
  }

  function clearSession() {
    localStorage.removeItem(AUTH_KEY);
  }

  // Enforce Register-first gate on all museum pages (supports both .html and Cloudflare Pretty URLs)
  (function enforceAuthGate() {
    const rawPage = (window.location.pathname.split('/').pop() || 'index').toLowerCase().replace(/\.html$/, '');
    if (rawPage === 'login' || rawPage === 'register') return;
    if (!loadSession()) {
      window.location.replace('register.html');
    }
  })();

  async function apiFetch(path, options = {}) {
    const sess = loadSession();
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (sess && sess.token) headers.Authorization = `Bearer ${sess.token}`;
    const res = await fetch(`${getApiBase()}${path}`, { ...options, headers });
    const data = await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
    return { status: res.status, ...data };
  }

  return {
    getSession: loadSession,
    getUser() {
      const s = loadSession();
      return s ? s.user : null;
    },
    isLoggedIn() {
      return Boolean(loadSession());
    },
    async checkHealth() {
      return apiFetch('/api/health', { method: 'GET' });
    },
    async register({ fullName, email, phone, password }) {
      const res = await apiFetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ fullName, email, phone, password })
      });
      if (res.ok && res.token && res.user) {
        saveSession(res.token, res.user);
      }
      return res;
    },
    async verifyOtp({ email, otp }) {
      const res = await apiFetch('/api/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ email, otp })
      });
      if (res.ok && res.token && res.user) {
        saveSession(res.token, res.user);
      }
      return res;
    },
    async resendOtp(email) {
      return apiFetch('/api/auth/resend-otp', {
        method: 'POST',
        body: JSON.stringify({ email })
      });
    },
    async login({ email, password }) {
      const res = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      if (res.ok && res.token && res.user) {
        saveSession(res.token, res.user);
      }
      return res;
    },
    async refreshMe() {
      const sess = loadSession();
      if (!sess) return null;
      const res = await apiFetch('/api/auth/me', { method: 'GET' });
      if (res.ok && res.user) {
        saveSession(sess.token, res.user);
        return res.user;
      }
      if (res.status === 401) clearSession();
      return null;
    },
    async logout() {
      try {
        await apiFetch('/api/auth/logout', { method: 'POST' });
      } catch {}
      clearSession();
    },
    async sendTicketEmail(booking) {
      return apiFetch('/api/bookings/send-ticket', {
        method: 'POST',
        body: JSON.stringify(booking)
      });
    }
  };
})();
