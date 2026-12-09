/**
 * HeritageLens — Achievement Badges Renderer
 */
window.HLAchievements = {
  renderBadges(containerId) {
    const mount = document.getElementById(containerId);
    if (!mount || !window.HL_CONFIG) return;
    const esc = window.HLUI.escapeHtml;
    const state = HLStorage.getState();
    const unlocked = new Set(state.unlockedBadges || []);

    mount.innerHTML = (window.HL_CONFIG.badges || []).map(b => {
      const isUnlocked = unlocked.has(b.id);
      return `
        <div class="col-md-6 col-lg-4">
          <div class="p-3 rounded h-100 d-flex align-items-start gap-3" style="background:var(--bg-surface);border:1px solid ${isUnlocked ? 'var(--hl-gold)' : 'var(--border-sandstone)'};opacity:${isUnlocked ? 1 : 0.62};">
            <div class="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style="width:44px;height:44px;background:${isUnlocked ? 'var(--hl-gold)' : 'var(--bg-secondary)'};color:${isUnlocked ? '#0B0B0F' : 'var(--text-muted)'};">
              <i data-lucide="${esc(b.icon)}" style="width:20px;height:20px;"></i>
            </div>
            <div>
              <div class="d-flex align-items-center gap-2 mb-1">
                <strong class="font-display small">${esc(b.title)}</strong>
                <span class="badge ${isUnlocked ? 'bg-warning text-dark' : 'bg-secondary'}">${isUnlocked ? 'Unlocked' : 'Locked'}</span>
              </div>
              <p class="small text-muted mb-1">${esc(b.description)}</p>
              <div class="small" style="color:var(--hl-gold);">${esc(b.requirementText)}</div>
            </div>
          </div>
        </div>
      `;
    }).join('');
    if (window.lucide) window.lucide.createIcons();
  }
};
