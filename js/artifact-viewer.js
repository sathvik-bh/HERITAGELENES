/**
 * HeritageLens — Artifact Spotlight Modal, Image Zoom, Fullscreen & Audio Narration
 */
window.HLArtifactViewer = (function () {
  let modalEl = null;
  let bsModal = null;
  let currentArtifact = null;
  let zoomLevel = 1;
  let currentUtterance = null;
  let isSpeaking = false;

  function stopAudio() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    isSpeaking = false;
    updateAudioBtn();
  }

  function updateAudioBtn() {
    const btn = document.getElementById('hlSpotAudioBtn');
    if (!btn) return;
    if (!('speechSynthesis' in window)) {
      btn.innerHTML = `<i data-lucide="volume-x" style="width:16px;height:16px;"></i> <span>Audio Unsupported</span>`;
      btn.disabled = true;
      return;
    }
    btn.innerHTML = isSpeaking
      ? `<i data-lucide="square" style="width:16px;height:16px;"></i> <span>Stop Narration</span>`
      : `<i data-lucide="volume-2" style="width:16px;height:16px;"></i> <span>Listen to Audio Guide</span>`;
    if (window.lucide) window.lucide.createIcons();
  }

  function ensureModal() {
    if (modalEl) return;
    const html = `
      <div class="modal fade hl-modal" id="hlArtifactModal" tabindex="-1" aria-labelledby="hlSpotTitle" aria-hidden="true">
        <div class="modal-dialog modal-xl modal-dialog-scrollable">
          <div class="modal-content">
            <div class="modal-header">
              <div>
                <div class="d-flex flex-wrap gap-2 mb-1" id="hlSpotBadges"></div>
                <h4 class="modal-title font-display mb-0" id="hlSpotTitle">Artifact</h4>
              </div>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close spotlight modal"></button>
            </div>
            <div class="modal-body">
              <div class="row g-4">
                <div class="col-lg-6">
                  <div class="position-relative rounded overflow-hidden border" style="border-color:var(--border-subtle)!important;background:#09090D;height:390px;" id="hlSpotImgContainer">
                    <img id="hlSpotImg" src="" alt="" style="width:100%;height:100%;object-fit:contain;transition:transform 0.25s ease;cursor:zoom-in;">
                    <div class="position-absolute bottom-0 end-0 p-2 d-flex gap-1" style="background:rgba(11,11,15,0.75);border-top-left-radius:8px;">
                      <button type="button" class="btn btn-sm btn-outline-light" id="hlZoomOutBtn" title="Zoom out" aria-label="Zoom out"><i data-lucide="zoom-out" style="width:15px;height:15px;"></i></button>
                      <button type="button" class="btn btn-sm btn-outline-light" id="hlZoomResetBtn" title="Reset zoom" aria-label="Reset zoom"><span id="hlZoomPct" class="small">100%</span></button>
                      <button type="button" class="btn btn-sm btn-outline-light" id="hlZoomInBtn" title="Zoom in" aria-label="Zoom in"><i data-lucide="zoom-in" style="width:15px;height:15px;"></i></button>
                      <button type="button" class="btn btn-sm btn-outline-warning" id="hlFullscreenImgBtn" title="Fullscreen image viewer" aria-label="Fullscreen image viewer"><i data-lucide="maximize-2" style="width:15px;height:15px;"></i></button>
                    </div>
                  </div>
                  <div class="row g-2 mt-2 small">
                    <div class="col-6"><div class="p-2 rounded border" style="border-color:var(--border-sandstone)!important;"><span class="text-muted d-block">Material</span><strong id="hlSpotMaterial"></strong></div></div>
                    <div class="col-6"><div class="p-2 rounded border" style="border-color:var(--border-sandstone)!important;"><span class="text-muted d-block">Region</span><strong id="hlSpotRegion"></strong></div></div>
                    <div class="col-6"><div class="p-2 rounded border" style="border-color:var(--border-sandstone)!important;"><span class="text-muted d-block">Classification</span><strong id="hlSpotType"></strong></div></div>
                    <div class="col-6"><div class="p-2 rounded border" style="border-color:var(--border-sandstone)!important;"><span class="text-muted d-block">Preserved At</span><strong id="hlSpotLoc"></strong></div></div>
                  </div>
                  <div class="d-flex flex-wrap gap-2 mt-3">
                    <button type="button" class="btn-museum-gold" id="hlSpotAudioBtn"></button>
                    <button type="button" class="btn-museum-outline" id="hlSpotBookmarkBtn"></button>
                    <a href="virtual-museum.html" class="btn-museum-outline" id="hlSpot3dLink">
                      <i data-lucide="box" style="width:16px;height:16px;"></i><span>Inspect in 3D</span>
                    </a>
                  </div>
                </div>

                <div class="col-lg-6">
                  <div class="mb-3">
                    <h6 class="text-uppercase small fw-bold" style="color:var(--hl-gold);letter-spacing:0.1em;">Historical Background</h6>
                    <p class="font-serif-narrative mb-0" id="hlSpotBackground"></p>
                  </div>
                  <div class="mb-3">
                    <h6 class="text-uppercase small fw-bold" style="color:var(--hl-gold);letter-spacing:0.1em;">Cultural Significance</h6>
                    <p class="small mb-0" id="hlSpotSignificance"></p>
                  </div>
                  <div class="mb-3">
                    <h6 class="text-uppercase small fw-bold" style="color:var(--hl-gold);letter-spacing:0.1em;">Artistic Characteristics</h6>
                    <p class="small mb-0" id="hlSpotCharacteristics"></p>
                  </div>
                  <div class="mb-3">
                    <h6 class="text-uppercase small fw-bold" style="color:var(--hl-gold);letter-spacing:0.1em;">Verified Historical Facts</h6>
                    <ul class="small mb-0 ps-3" id="hlSpotFacts"></ul>
                  </div>
                  <div class="p-3 rounded mb-3" style="background:var(--bg-secondary);border:1px solid var(--border-subtle);">
                    <div class="d-flex justify-content-between align-items-center mb-1">
                      <span class="small fw-bold text-uppercase" style="color:var(--hl-gold);">Audio Guide Transcript</span>
                      <a href="audio-guide.html" id="hlSpotFullAudioLink" class="small">Open Audio Guide &rarr;</a>
                    </div>
                    <p class="small mb-0" id="hlSpotTranscript"></p>
                  </div>
                  <div>
                    <h6 class="text-uppercase small fw-bold" style="color:var(--hl-gold);letter-spacing:0.1em;">Historical Sources</h6>
                    <ul class="small text-muted mb-0 ps-3" id="hlSpotSources"></ul>
                  </div>
                </div>
              </div>

              <hr class="my-4" style="border-color:var(--border-subtle);">
              <div>
                <h6 class="font-display mb-3">Related Heritage Exhibits</h6>
                <div class="row g-3" id="hlSpotRelated"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', html);
    modalEl = document.getElementById('hlArtifactModal');
    bsModal = new bootstrap.Modal(modalEl);

    modalEl.addEventListener('hidden.bs.modal', stopAudio);

    const img = document.getElementById('hlSpotImg');
    const applyZoom = () => {
      img.style.transform = `scale(${zoomLevel})`;
      document.getElementById('hlZoomPct').textContent = `${Math.round(zoomLevel * 100)}%`;
      img.style.cursor = zoomLevel > 1 ? 'zoom-out' : 'zoom-in';
    };

    document.getElementById('hlZoomInBtn').addEventListener('click', () => {
      zoomLevel = Math.min(2.75, +(zoomLevel + 0.35).toFixed(2));
      applyZoom();
    });
    document.getElementById('hlZoomOutBtn').addEventListener('click', () => {
      zoomLevel = Math.max(1, +(zoomLevel - 0.35).toFixed(2));
      applyZoom();
    });
    document.getElementById('hlZoomResetBtn').addEventListener('click', () => {
      zoomLevel = 1;
      applyZoom();
    });
    img.addEventListener('click', () => {
      zoomLevel = zoomLevel > 1 ? 1 : 1.75;
      applyZoom();
    });

    document.getElementById('hlFullscreenImgBtn').addEventListener('click', () => {
      const container = document.getElementById('hlSpotImgContainer');
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      } else if (container.requestFullscreen) {
        container.requestFullscreen().catch(() => {});
      }
    });

    document.getElementById('hlSpotAudioBtn').addEventListener('click', () => {
      if (!currentArtifact || !('speechSynthesis' in window)) return;
      if (isSpeaking) {
        stopAudio();
        return;
      }
      stopAudio();
      const prefs = HLStorage.getState().preferences;
      currentUtterance = new SpeechSynthesisUtterance(currentArtifact.transcript);
      currentUtterance.rate = prefs.audioRate || 1.0;
      currentUtterance.volume = prefs.audioVolume || 0.9;
      if (prefs.audioVoiceURI) {
        const match = window.speechSynthesis.getVoices().find(v => v.voiceURI === prefs.audioVoiceURI);
        if (match) currentUtterance.voice = match;
      }
      currentUtterance.onend = () => { isSpeaking = false; updateAudioBtn(); };
      currentUtterance.onerror = () => { isSpeaking = false; updateAudioBtn(); };
      isSpeaking = true;
      updateAudioBtn();
      window.speechSynthesis.speak(currentUtterance);
    });

    document.getElementById('hlSpotBookmarkBtn').addEventListener('click', () => {
      if (!currentArtifact) return;
      const res = HLStorage.toggleBookmark(currentArtifact.id);
      updateBookmarkBtn();
      window.HLUI.showToast(res.saved ? `Saved "${currentArtifact.name}" to My Collection` : `Removed "${currentArtifact.name}" from My Collection`, 'bookmark');
      document.dispatchEvent(new CustomEvent('hl:bookmarks-changed', { detail: { id: currentArtifact.id, saved: res.saved } }));
    });
  }

  function updateBookmarkBtn() {
    const btn = document.getElementById('hlSpotBookmarkBtn');
    if (!btn || !currentArtifact) return;
    const saved = HLStorage.isBookmarked(currentArtifact.id);
    btn.innerHTML = saved
      ? `<i data-lucide="bookmark-check" style="width:16px;height:16px;"></i> <span>Saved in Collection</span>`
      : `<i data-lucide="bookmark" style="width:16px;height:16px;"></i> <span>Add to My Collection</span>`;
    if (window.lucide) window.lucide.createIcons();
  }

  function open(artifactId) {
    const list = window.HL_ARTIFACTS || [];
    const art = list.find(a => a.id === artifactId);
    if (!art) return;
    ensureModal();
    stopAudio();
    currentArtifact = art;
    zoomLevel = 1;
    HLStorage.recordArtifactView(art.id);

    const esc = window.HLUI.escapeHtml;
    document.getElementById('hlSpotTitle').textContent = art.name;
    document.getElementById('hlSpotBadges').innerHTML = `
      <span class="museum-badge">${esc(art.dynasty)}</span>
      <span class="museum-badge museum-badge-bronze">${esc(art.period)}</span>
      <span class="museum-badge">${esc(art.category)}</span>
    `;
    const img = document.getElementById('hlSpotImg');
    img.src = art.image;
    img.alt = art.name;
    img.style.transform = 'scale(1)';
    document.getElementById('hlZoomPct').textContent = '100%';

    document.getElementById('hlSpotMaterial').textContent = art.material;
    document.getElementById('hlSpotRegion').textContent = art.region;
    document.getElementById('hlSpotType').textContent = art.exhibitType;
    document.getElementById('hlSpotLoc').textContent = art.currentLocation;
    document.getElementById('hlSpotBackground').textContent = art.background;
    document.getElementById('hlSpotSignificance').textContent = art.significance;
    document.getElementById('hlSpotCharacteristics').textContent = art.characteristics;
    document.getElementById('hlSpotTranscript').textContent = art.transcript;
    document.getElementById('hlSpotFullAudioLink').href = `audio-guide.html?artifact=${encodeURIComponent(art.id)}`;
    document.getElementById('hlSpot3dLink').href = `virtual-museum.html?inspect=${encodeURIComponent(art.id)}`;

    document.getElementById('hlSpotFacts').innerHTML = (art.facts || []).map(f => `<li class="mb-1">${esc(f)}</li>`).join('');
    document.getElementById('hlSpotSources').innerHTML = (art.sources || []).map(s => `<li>${esc(s)}</li>`).join('');

    const related = (art.relatedIds || []).map(id => list.find(x => x.id === id)).filter(Boolean);
    document.getElementById('hlSpotRelated').innerHTML = related.map(rel => `
      <div class="col-md-4">
        <div class="museum-card h-100 p-2 d-flex align-items-center gap-2" role="button" tabindex="0" onclick="window.HLArtifactViewer.open('${esc(rel.id)}')">
          <img src="${esc(rel.image)}" alt="${esc(rel.name)}" width="58" height="58" style="object-fit:cover;border-radius:6px;flex-shrink:0;">
          <div class="min-w-0">
            <div class="small fw-semibold text-truncate">${esc(rel.name)}</div>
            <div class="small text-muted text-truncate">${esc(rel.dynasty)}</div>
          </div>
        </div>
      </div>
    `).join('');

    updateAudioBtn();
    updateBookmarkBtn();
    if (window.lucide) window.lucide.createIcons();
    bsModal.show();
  }

  return { open, stopAudio };
})();
