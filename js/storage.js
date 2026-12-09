/**
 * HeritageLens — Centralized Versioned LocalStorage Service
 * Handles visitor preferences, theme, bookmarks, recently viewed,
 * simulated bookings, slot capacities, quiz scores, and achievements.
 */
window.HLStorage = (function () {
  const STORAGE_KEY = 'heritagelens_state_v1';
  const SCHEMA_VERSION = 1;

  function getDefaultState() {
    return {
      version: SCHEMA_VERSION,
      preferences: {
        theme: 'dark',
        audioRate: 1.0,
        audioVolume: 0.9,
        audioVoiceURI: '',
        tourQuality: 'high'
      },
      bookmarks: [],        // Array of artifact IDs
      recentlyViewed: [],   // Array of artifact IDs (most recent first, max 12)
      viewedArtifacts: [],  // Unique artifact IDs inspected
      visited3DMuseum: false,
      bookings: [],         // Array of booking objects
      slotUsage: {},        // Map: `${date}_${slotId}` -> bookedCount
      quizHistory: [],      // Array of quiz session results
      unlockedBadges: []    // Array of badge IDs
    };
  }

  function sanitizeState(raw) {
    const def = getDefaultState();
    if (!raw || typeof raw !== 'object') return def;
    return {
      version: SCHEMA_VERSION,
      preferences: {
        theme: raw.preferences && raw.preferences.theme === 'light' ? 'light' : 'dark',
        audioRate: raw.preferences && typeof raw.preferences.audioRate === 'number' ? raw.preferences.audioRate : 1.0,
        audioVolume: raw.preferences && typeof raw.preferences.audioVolume === 'number' ? raw.preferences.audioVolume : 0.9,
        audioVoiceURI: raw.preferences && typeof raw.preferences.audioVoiceURI === 'string' ? raw.preferences.audioVoiceURI : '',
        tourQuality: raw.preferences && raw.preferences.tourQuality === 'eco' ? 'eco' : 'high'
      },
      bookmarks: Array.isArray(raw.bookmarks) ? raw.bookmarks.filter(x => typeof x === 'string') : [],
      recentlyViewed: Array.isArray(raw.recentlyViewed) ? raw.recentlyViewed.filter(x => typeof x === 'string') : [],
      viewedArtifacts: Array.isArray(raw.viewedArtifacts) ? raw.viewedArtifacts.filter(x => typeof x === 'string') : [],
      visited3DMuseum: Boolean(raw.visited3DMuseum),
      bookings: Array.isArray(raw.bookings) ? raw.bookings : [],
      slotUsage: raw.slotUsage && typeof raw.slotUsage === 'object' && !Array.isArray(raw.slotUsage) ? raw.slotUsage : {},
      quizHistory: Array.isArray(raw.quizHistory) ? raw.quizHistory : [],
      unlockedBadges: Array.isArray(raw.unlockedBadges) ? raw.unlockedBadges.filter(x => typeof x === 'string') : []
    };
  }

  function load() {
    try {
      const rawText = localStorage.getItem(STORAGE_KEY);
      if (!rawText) return getDefaultState();
      const parsed = JSON.parse(rawText);
      return sanitizeState(parsed);
    } catch (err) {
      console.warn('HeritageLens storage reset due to corrupted data:', err);
      return getDefaultState();
    }
  }

  function save(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (err) {
      console.error('Failed to persist HeritageLens state:', err);
      return false;
    }
  }

  function evaluateAchievements(state) {
    const unlocked = new Set(state.unlockedBadges || []);
    if (state.viewedArtifacts.length >= 5) unlocked.add('heritage-explorer');
    if (state.bookmarks.length >= 3) unlocked.add('artifact-collector');
    if (state.bookings.some(b => b.status !== 'cancelled') || state.visited3DMuseum) {
      unlocked.add('museum-enthusiast');
    }
    if (state.quizHistory.some(q => q.percentage >= 70)) unlocked.add('history-scholar');
    if (state.quizHistory.some(q =>
      q.percentage >= 80 &&
      ['Karnataka History', 'Hoysala Empire', 'Vijayanagara Empire'].includes(q.category)
    )) {
      unlocked.add('karnataka-expert');
    }
    if (state.quizHistory.length >= 3) unlocked.add('dynasty-master');

    const prevCount = state.unlockedBadges.length;
    state.unlockedBadges = Array.from(unlocked);
    return state.unlockedBadges.length > prevCount ? state.unlockedBadges : null;
  }

  return {
    getState: load,

    updatePreferences(patch) {
      const state = load();
      state.preferences = { ...state.preferences, ...patch };
      save(state);
      return state.preferences;
    },

    getTheme() {
      return load().preferences.theme;
    },

    setTheme(theme) {
      return this.updatePreferences({ theme: theme === 'light' ? 'light' : 'dark' });
    },

    toggleBookmark(artifactId) {
      const state = load();
      const idx = state.bookmarks.indexOf(artifactId);
      let saved = false;
      if (idx >= 0) {
        state.bookmarks.splice(idx, 1);
      } else {
        state.bookmarks.unshift(artifactId);
        saved = true;
      }
      evaluateAchievements(state);
      save(state);
      return { saved, bookmarks: state.bookmarks };
    },

    isBookmarked(artifactId) {
      return load().bookmarks.includes(artifactId);
    },

    recordArtifactView(artifactId) {
      const state = load();
      state.recentlyViewed = [artifactId, ...state.recentlyViewed.filter(id => id !== artifactId)].slice(0, 12);
      if (!state.viewedArtifacts.includes(artifactId)) {
        state.viewedArtifacts.push(artifactId);
      }
      evaluateAchievements(state);
      save(state);
    },

    record3DMuseumVisit() {
      const state = load();
      if (!state.visited3DMuseum) {
        state.visited3DMuseum = true;
        evaluateAchievements(state);
        save(state);
      }
    },

    getSlotRemaining(dateStr, slotId) {
      const state = load();
      const slotDef = (window.HL_CONFIG && window.HL_CONFIG.timeSlots || []).find(s => s.id === slotId);
      const cap = slotDef ? slotDef.capacity : 40;
      const used = Number(state.slotUsage[`${dateStr}_${slotId}`] || 0);
      return Math.max(0, cap - used);
    },

    createBooking(bookingData) {
      const state = load();
      const slotKey = `${bookingData.visitDate}_${bookingData.slotId}`;
      const slotDef = (window.HL_CONFIG && window.HL_CONFIG.timeSlots || []).find(s => s.id === bookingData.slotId);
      const cap = slotDef ? slotDef.capacity : 40;
      const used = Number(state.slotUsage[slotKey] || 0);

      if (used + bookingData.totalVisitors > cap) {
        return { ok: false, error: 'Insufficient remaining capacity for this time slot.' };
      }

      state.slotUsage[slotKey] = used + bookingData.totalVisitors;
      state.bookings.unshift(bookingData);
      evaluateAchievements(state);
      save(state);
      return { ok: true, booking: bookingData };
    },

    cancelBooking(bookingId) {
      const state = load();
      const booking = state.bookings.find(b => b.bookingId === bookingId);
      if (!booking || booking.status === 'cancelled') {
        return { ok: false, error: 'Booking not eligible for cancellation.' };
      }
      const today = new Date().toISOString().split('T')[0];
      if (booking.visitDate < today) {
        return { ok: false, error: 'Past bookings cannot be cancelled.' };
      }

      booking.status = 'cancelled';
      booking.cancelledAt = new Date().toISOString();

      const slotKey = `${booking.visitDate}_${booking.slotId}`;
      const currentUsed = Number(state.slotUsage[slotKey] || 0);
      state.slotUsage[slotKey] = Math.max(0, currentUsed - Number(booking.totalVisitors || 0));

      save(state);
      return { ok: true, booking };
    },

    recordQuizResult(result) {
      const state = load();
      state.quizHistory.unshift(result);
      state.quizHistory = state.quizHistory.slice(0, 30);
      evaluateAchievements(state);
      save(state);
      return state;
    },

    resetAll() {
      const def = getDefaultState();
      save(def);
      return def;
    }
  };
})();
