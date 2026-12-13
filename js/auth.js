/**
 * HeritageLens — Optional Visitor Account, Guest Booking & Transactional Email Client
 * Connects to Cloudflare Worker (heritagelens-api) backed by D1 & Email Service.
 * All public museum pages and LocalStorage features operate normally without sign-in or backend access.
 */
window.HLAuth = (function () {
  const AUTH_KEY = 'heritagelens_auth_v1';
  const API_OVERRIDE_KEY = 'heritagelens_api_override';

  function isLocalHost() {
    const h = (window.location.hostname || '').toLowerCase();
    return h === 'localhost' || h === '127.0.0.1' || h === '[::1]';
  }

  function getApiBase() {
    const cfg = window.HL_CONFIG || {};
    try {
      const params = new URLSearchParams(window.location.search);
      const apiParam = params.get('api');
      if (apiParam === 'local' && isLocalHost()) {
        localStorage.setItem(API_OVERRIDE_KEY, cfg.localApiBaseUrl || 'http://127.0.0.1:8787');
      } else if (apiParam === 'remote') {
        localStorage.removeItem(API_OVERRIDE_KEY);
      }
      const override = localStorage.getItem(API_OVERRIDE_KEY);
      if (override && /^https?:\/\//i.test(override)) {
        return override.replace(/\/+$/, '');
      }
    } catch {}
    if (isLocalHost() && cfg.useLocalWorker && cfg.localApiBaseUrl) {
      return cfg.localApiBaseUrl.replace(/\/+$/, '');
    }
    return (cfg.apiBaseUrl || 'https://heritagelens-api.heritagelens-bh.workers.dev').replace(/\/+$/, '');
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

  async function apiFetch(path, options = {}) {
    if (window.location.protocol === 'file:') {
      return {
        ok: false,
        status: 0,
        offline: true,
        error: 'Cloudflare Worker API requests require serving HeritageLens over http://localhost or https:// (not file://).'
      };
    }

    const sess = loadSession();
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (sess && sess.token && !headers.Authorization) {
      headers.Authorization = `Bearer ${sess.token}`;
    }

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutMs = options.timeoutMs || 6500;
    const timer = controller ? window.setTimeout(() => controller.abort(), timeoutMs) : null;

    try {
      const fetchOpts = { ...options, headers };
      delete fetchOpts.timeoutMs;
      if (controller) fetchOpts.signal = controller.signal;

      const res = await fetch(`${getApiBase()}${path}`, fetchOpts);
      const data = await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
      return { status: res.status, ...data };
    } catch (err) {
      const isTimeout = err && err.name === 'AbortError';
      return {
        ok: false,
        status: 0,
        offline: true,
        error: isTimeout
          ? 'Timed out reaching the Cloudflare Worker API. Public browsing and local ticket passes continue to work.'
          : 'Unable to reach Cloudflare Worker API right now. Public browsing and local ticket passes remain available.'
      };
    } finally {
      if (timer) window.clearTimeout(timer);
    }
  }

  return {
    getApiBase,
    getSession: loadSession,
    getUser() {
      const s = loadSession();
      return s ? s.user : null;
    },
    isLoggedIn() {
      return Boolean(loadSession());
    },
    async checkHealth() {
      return apiFetch('/api/health', { method: 'GET', timeoutMs: 4000 });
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
        await apiFetch('/api/auth/logout', { method: 'POST', timeoutMs: 3000 });
      } catch {}
      clearSession();
    },
    async createGuestBooking(payload) {
      const health = await apiFetch('/api/health', { method: 'GET', timeoutMs: 2500 });
      const caps = Array.isArray(health.capabilities) ? health.capabilities : [];
      if (!health.ok || !caps.includes('guest-bookings')) {
        return { ok: false, fallbackOnly: true, status: health.status || 0 };
      }
      return apiFetch('/api/bookings', {
        method: 'POST',
        timeoutMs: 4500,
        body: JSON.stringify(payload)
      });
    },
    async lookupGuestBooking(bookingId, manageToken) {
      const headers = {};
      if (manageToken) headers['X-Booking-Token'] = manageToken;
      return apiFetch('/api/bookings/lookup', {
        method: 'POST',
        timeoutMs: 4500,
        headers,
        body: JSON.stringify({ bookingId })
      });
    },
    async cancelGuestBooking(bookingId, manageToken) {
      const headers = {};
      if (manageToken) headers['X-Booking-Token'] = manageToken;
      return apiFetch('/api/bookings/cancel', {
        method: 'POST',
        timeoutMs: 4500,
        headers,
        body: JSON.stringify({ bookingId })
      });
    },
    async sendTicketEmail(booking, manageToken) {
      const headers = {};
      if (manageToken) headers['X-Booking-Token'] = manageToken;
      return apiFetch('/api/bookings/send-ticket', {
        method: 'POST',
        timeoutMs: 5000,
        headers,
        body: JSON.stringify(booking)
      });
    }
  };
})();
