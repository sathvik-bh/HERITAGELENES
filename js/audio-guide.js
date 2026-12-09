/**
 * HeritageLens — Interactive Web Speech API Audio Guide
 */
document.addEventListener('DOMContentLoaded', () => {
  const esc = window.HLUI.escapeHtml;
  const artifacts = window.HL_ARTIFACTS || [];
  const speechSupported = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

  const compatAlert = document.getElementById('audioCompatAlert');
  const catalogList = document.getElementById('audioCatalogList');
  const searchInput = document.getElementById('audioSearchInput');

  const nowImg = document.getElementById('audioNowImg');
  const nowTitle = document.getElementById('audioNowTitle');
  const nowMeta = document.getElementById('audioNowMeta');
  const nowTranscript = document.getElementById('audioNowTranscript');
  const statusBadge = document.getElementById('audioStatusBadge');

  const playBtn = document.getElementById('audioPlayBtn');
  const pauseBtn = document.getElementById('audioPauseBtn');
  const resumeBtn = document.getElementById('audioResumeBtn');
  const stopBtn = document.getElementById('audioStopBtn');
  const rateSlider = document.getElementById('audioRateSlider');
  const rateVal = document.getElementById('audioRateVal');
  const volSlider = document.getElementById('audioVolSlider');
  const volVal = document.getElementById('audioVolVal');
  const voiceSelect = document.getElementById('audioVoiceSelect');

  const prefs = HLStorage.getState().preferences;
  rateSlider.value = prefs.audioRate || 1.0;
  rateVal.textContent = `${Number(rateSlider.value).toFixed(2)}x`;
  volSlider.value = prefs.audioVolume != null ? prefs.audioVolume : 0.9;
  volVal.textContent = `${Math.round(Number(volSlider.value) * 100)}%`;

  const params = new URLSearchParams(window.location.search);
  let selectedId = params.get('artifact') || (artifacts[0] && artifacts[0].id);
  let activeArtifact = artifacts.find(a => a.id === selectedId) || artifacts[0];
  let voices = [];

  if (!speechSupported) {
    compatAlert.classList.remove('d-none');
    [playBtn, pauseBtn, resumeBtn, stopBtn, rateSlider, volSlider, voiceSelect].forEach(el => {
      if (el) el.disabled = true;
    });
    statusBadge.textContent = 'Speech API Unavailable — Transcript Mode';
  }

  function populateVoices() {
    if (!speechSupported) return;
    voices = window.speechSynthesis.getVoices();
    voiceSelect.innerHTML = '<option value="">Default Browser Voice</option>';
    const englishVoices = voices.filter(v => v.lang.toLowerCase().startsWith('en') || v.lang.toLowerCase().startsWith('kn'));
    const listToShow = englishVoices.length ? englishVoices : voices;
    listToShow.forEach(v => {
      const opt = document.createElement('option');
      opt.value = v.voiceURI;
      opt.textContent = `${v.name} (${v.lang})`;
      if (prefs.audioVoiceURI && v.voiceURI === prefs.audioVoiceURI) opt.selected = true;
      voiceSelect.appendChild(opt);
    });
  }

  if (speechSupported) {
    populateVoices();
    window.speechSynthesis.onvoiceschanged = populateVoices;
  }

  function updatePlayerView() {
    if (!activeArtifact) return;
    nowImg.src = activeArtifact.image;
    nowImg.alt = activeArtifact.name;
    nowTitle.textContent = activeArtifact.name;
    nowMeta.textContent = `${activeArtifact.dynasty} • ${activeArtifact.period} • ${activeArtifact.region}`;
    nowTranscript.textContent = activeArtifact.transcript;
  }

  function renderCatalog() {
    const q = (searchInput.value || '').trim().toLowerCase();
    const list = artifacts.filter(a => {
      if (!q) return true;
      return `${a.name} ${a.dynasty} ${a.category} ${a.region}`.toLowerCase().includes(q);
    });

    if (!list.length) {
      catalogList.innerHTML = '<div class="p-4 text-center text-muted small">No audio guides match your search query.</div>';
      return;
    }

    catalogList.innerHTML = list.map(a => `
      <button type="button" class="w-100 text-start p-3 rounded d-flex align-items-center gap-3 border ${a.id === activeArtifact.id ? 'border-warning' : ''}"
        style="background:${a.id === activeArtifact.id ? 'var(--hl-gold-muted)' : 'var(--bg-surface)'};border-color:${a.id === activeArtifact.id ? 'var(--hl-gold)' : 'var(--border-subtle)'}!important;color:var(--text-primary);"
        data-audio-id="${esc(a.id)}">
        <img src="${esc(a.image)}" alt="${esc(a.name)}" width="54" height="54" style="object-fit:cover;border-radius:6px;flex-shrink:0;">
        <div class="min-w-0 flex-grow-1">
          <div class="small fw-semibold text-truncate">${esc(a.name)}</div>
          <div class="small text-muted text-truncate">${esc(a.dynasty)} &bull; ${esc(a.period)}</div>
        </div>
        <i data-lucide="play-circle" style="width:20px;height:20px;color:var(--hl-gold);flex-shrink:0;"></i>
      </button>
    `).join('');
    if (window.lucide) window.lucide.createIcons();
  }

  function stopNarration() {
    if (speechSupported) {
      window.speechSynthesis.cancel();
      statusBadge.textContent = 'Stopped';
    }
  }

  function playNarration() {
    if (!speechSupported || !activeArtifact) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(activeArtifact.transcript);
    utt.rate = Number(rateSlider.value);
    utt.volume = Number(volSlider.value);
    const chosenURI = voiceSelect.value;
    if (chosenURI) {
      const match = voices.find(v => v.voiceURI === chosenURI);
      if (match) utt.voice = match;
    }
    utt.onstart = () => { statusBadge.textContent = 'Playing Narration'; };
    utt.onpause = () => { statusBadge.textContent = 'Paused'; };
    utt.onresume = () => { statusBadge.textContent = 'Playing Narration'; };
    utt.onend = () => { statusBadge.textContent = 'Completed'; };
    utt.onerror = () => { statusBadge.textContent = 'Playback Interrupted'; };
    window.speechSynthesis.speak(utt);
  }

  playBtn.addEventListener('click', playNarration);
  pauseBtn.addEventListener('click', () => {
    if (speechSupported && window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      statusBadge.textContent = 'Paused';
    }
  });
  resumeBtn.addEventListener('click', () => {
    if (speechSupported && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      statusBadge.textContent = 'Playing Narration';
    }
  });
  stopBtn.addEventListener('click', stopNarration);

  rateSlider.addEventListener('input', () => {
    const val = Number(rateSlider.value);
    rateVal.textContent = `${val.toFixed(2)}x`;
    HLStorage.updatePreferences({ audioRate: val });
  });

  volSlider.addEventListener('input', () => {
    const val = Number(volSlider.value);
    volVal.textContent = `${Math.round(val * 100)}%`;
    HLStorage.updatePreferences({ audioVolume: val });
  });

  voiceSelect.addEventListener('change', () => {
    HLStorage.updatePreferences({ audioVoiceURI: voiceSelect.value });
  });

  searchInput.addEventListener('input', renderCatalog);

  catalogList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-audio-id]');
    if (!btn) return;
    stopNarration();
    activeArtifact = artifacts.find(a => a.id === btn.dataset.audioId) || activeArtifact;
    updatePlayerView();
    renderCatalog();
  });

  window.addEventListener('beforeunload', stopNarration);

  updatePlayerView();
  renderCatalog();
});
