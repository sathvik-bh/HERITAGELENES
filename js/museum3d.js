/**
 * HeritageLens — Interactive Three.js 3D Virtual Museum + 3D Artifact Viewer + 2D Fallback
 */
document.addEventListener('DOMContentLoaded', () => {
  const esc = window.HLUI.escapeHtml;
  const rooms = window.HLMuseumRooms || [];
  const artifacts = window.HL_ARTIFACTS || [];

  const shell3d = document.getElementById('museum3dShell');
  const fallback2d = document.getElementById('museum2dFallback');
  const canvas = document.getElementById('museum3dCanvas');
  const minimapCanvas = document.getElementById('museumMinimapCanvas');
  const roomSelect = document.getElementById('museumRoomSelect');
  const quickBtnsEl = document.getElementById('museumRoomQuickBtns');
  const currentRoomLabel = document.getElementById('museumCurrentRoom');
  const promptBanner = document.getElementById('museumPromptBanner');
  const promptTitle = document.getElementById('museumPromptTitle');
  const promptInspectBtn = document.getElementById('museumPromptInspectBtn');
  const infoDrawer = document.getElementById('museumInfoDrawer');
  const tourBtn = document.getElementById('museumGuidedTourBtn');
  const perfBtn = document.getElementById('museumPerfToggleBtn');
  const fallbackToggleBtn = document.getElementById('museumFallbackToggleBtn');
  const backTo3dBtn = document.getElementById('backTo3dBtn');
  const compatNotice = document.getElementById('webglCompatNotice');

  // Populate room dropdown & quick-jump pills
  roomSelect.innerHTML = rooms.map(r => `<option value="${esc(r.id)}">${esc(r.name)}</option>`).join('');
  if (quickBtnsEl) {
    quickBtnsEl.innerHTML = rooms.map(r => `
      <button type="button" class="btn btn-sm btn-outline-secondary py-0 px-2" style="font-size:0.75rem;color:#F5F0E6;border-color:rgba(201,162,39,0.35);" data-jump-room="${esc(r.id)}">${esc(r.short)}</button>
    `).join('');
  }

  // Place ALL 35 artifacts cleanly across the 5 exhibition rooms
  const hallExhibits = [];
  const roomSlots = [
    [-4.6, -4.6], [4.6, -4.6],
    [-4.6, -1.5], [4.6, -1.5],
    [-4.6, 1.6],  [4.6, 1.6],
    [-4.6, 4.6],  [4.6, 4.6],
    [0, -4.8],    [0, 4.8]
  ];
  rooms.filter(r => r.id !== 'lobby').forEach(room => {
    const items = artifacts.filter(a => a.virtualRoom === room.id);
    items.forEach((art, idx) => {
      const [ox, oz] = roomSlots[idx % roomSlots.length];
      hallExhibits.push({
        artifact: art,
        room,
        x: room.x + ox,
        z: room.z + oz
      });
    });
  });

  // 2D Accessible Virtual Exhibition Renderer (works everywhere)
  function render2DFallback(filterRoom = 'all') {
    const mount = document.getElementById('fallback2dGrid');
    const tabs = document.getElementById('fallbackRoomTabs');
    tabs.innerHTML = `
      <button type="button" class="btn ${filterRoom === 'all' ? 'btn-museum-gold' : 'btn-museum-outline'} py-1 px-3" data-r2d="all">All Rooms (${hallExhibits.length})</button>
      ${rooms.filter(r => r.id !== 'lobby').map(r => `
        <button type="button" class="btn ${filterRoom === r.id ? 'btn-museum-gold' : 'btn-museum-outline'} py-1 px-3" data-r2d="${esc(r.id)}">${esc(r.short)}</button>
      `).join('')}
    `;
    const list = hallExhibits.filter(ex => filterRoom === 'all' || ex.room.id === filterRoom);
    mount.innerHTML = list.map(ex => `
      <div class="col-md-6 col-lg-4">
        <div class="museum-card h-100 d-flex flex-column">
          <div class="museum-card-img-wrap">
            <img src="${esc(ex.artifact.image)}" alt="${esc(ex.artifact.name)}" loading="lazy">
            <span class="museum-badge position-absolute top-0 start-0 m-2" style="background:rgba(11,11,15,0.85);">${esc(ex.room.name)}</span>
          </div>
          <div class="p-3 d-flex flex-column flex-grow-1">
            <div class="small fw-semibold mb-1" style="color:var(--hl-gold);">${esc(ex.artifact.dynasty)} &bull; ${esc(ex.artifact.period)}</div>
            <h3 class="h6 font-display mb-2">${esc(ex.artifact.name)}</h3>
            <p class="small text-muted flex-grow-1 mb-3">${esc(ex.artifact.shortDesc)}</p>
            <div class="d-flex gap-2">
              <button type="button" class="btn-museum-gold py-1 px-3 flex-grow-1" onclick="window.HLArtifactViewer.open('${esc(ex.artifact.id)}')">Inspect</button>
              <button type="button" class="btn-museum-outline py-1 px-2" data-open-3d-obj="${esc(ex.artifact.id)}" title="3D Model Preview">3D</button>
            </div>
          </div>
        </div>
      </div>
    `).join('');
  }

  document.getElementById('fallbackRoomTabs').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-r2d]');
    if (btn) render2DFallback(btn.dataset.r2d);
  });

  function switchTo2D(reasonMsg) {
    shell3d.classList.add('d-none');
    fallback2d.classList.remove('d-none');
    if (reasonMsg && compatNotice) {
      compatNotice.textContent = reasonMsg;
      compatNotice.classList.remove('d-none');
    }
    render2DFallback('all');
  }

  function switchTo3D() {
    fallback2d.classList.add('d-none');
    shell3d.classList.remove('d-none');
    if (typeof resize3D === 'function') resize3D();
  }

  fallbackToggleBtn.addEventListener('click', () => switchTo2D('Switched to accessible 2D Virtual Exhibition Gallery view.'));
  backTo3dBtn.addEventListener('click', () => {
    if (webglAvailable) switchTo3D();
  });

  // WebGL Support Check
  function hasWebGL() {
    try {
      const c = document.createElement('canvas');
      return !!(window.THREE && window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch {
      return false;
    }
  }

  const webglAvailable = hasWebGL();
  HLStorage.record3DMuseumVisit();

  // Separate 3D Artifact Viewer Modal (Educational Reconstructions)
  const viewerModalEl = document.getElementById('artifact3dModal');
  const bsViewerModal = new bootstrap.Modal(viewerModalEl);
  let objScene, objCamera, objRenderer, objGroup, objAutoRotate = true, objRaf = null;
  let objLightKey = null;
  let pendingObjArtifact = null;

  function render3DObjectInModal() {
    if (!pendingObjArtifact || !webglAvailable) return;
    const vCanvas = document.getElementById('viewer3dCanvas');
    const w = vCanvas.clientWidth || 680;
    const h = vCanvas.clientHeight || 360;

    if (!objRenderer) {
      try {
        objScene = new THREE.Scene();
        objCamera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
        objCamera.position.set(0, 1.1, 4.2);
        objRenderer = new THREE.WebGLRenderer({ canvas: vCanvas, antialias: true, alpha: true });
        objRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
        objRenderer.setSize(w, h, false);

        objScene.add(new THREE.AmbientLight(0xffffff, 0.85));
        objLightKey = new THREE.DirectionalLight(0xffe7b3, 1.25);
        objLightKey.position.set(4, 6, 5);
        objScene.add(objLightKey);
        const rimLight = new THREE.DirectionalLight(0xc9a227, 0.55);
        rimLight.position.set(-4, 2, -4);
        objScene.add(rimLight);

        let dragging = false, px = 0, py = 0;
        vCanvas.addEventListener('pointerdown', (e) => { dragging = true; px = e.clientX; py = e.clientY; });
        window.addEventListener('pointerup', () => { dragging = false; });
        window.addEventListener('pointermove', (e) => {
          if (!dragging || !objGroup) return;
          objGroup.rotation.y += (e.clientX - px) * 0.01;
          objGroup.rotation.x = Math.max(-0.8, Math.min(0.8, objGroup.rotation.x + (e.clientY - py) * 0.01));
          px = e.clientX; py = e.clientY;
        });
        vCanvas.addEventListener('wheel', (e) => {
          e.preventDefault();
          objCamera.position.z = Math.max(2.2, Math.min(7.5, objCamera.position.z + e.deltaY * 0.003));
        }, { passive: false });

        if (typeof ResizeObserver !== 'undefined') {
          new ResizeObserver(() => {
            if (!objRenderer || !objCamera) return;
            const nw = vCanvas.clientWidth || 680;
            const nh = vCanvas.clientHeight || 360;
            objCamera.aspect = nw / nh;
            objCamera.updateProjectionMatrix();
            objRenderer.setSize(nw, nh, false);
          }).observe(vCanvas);
        }
      } catch (err) {
        console.warn('3D object viewer initialization failed:', err);
        return;
      }
    } else {
      objCamera.aspect = w / h;
      objCamera.updateProjectionMatrix();
      objRenderer.setSize(w, h, false);
    }

    if (objGroup) objScene.remove(objGroup);
    objGroup = window.HLMuseumBuilder.createReconstructionMesh(THREE, pendingObjArtifact.modelType);
    objScene.add(objGroup);

    if (objRaf) cancelAnimationFrame(objRaf);
    const tickObj = () => {
      if (objAutoRotate && objGroup) objGroup.rotation.y += 0.008;
      objRenderer.render(objScene, objCamera);
      objRaf = requestAnimationFrame(tickObj);
    };
    tickObj();
  }

  viewerModalEl.addEventListener('shown.bs.modal', render3DObjectInModal);
  viewerModalEl.addEventListener('hidden.bs.modal', () => {
    if (objRaf) cancelAnimationFrame(objRaf);
  });

  function open3DObjectModal(artifactId) {
    const art = artifacts.find(a => a.id === artifactId);
    if (!art || !webglAvailable) {
      if (art && window.HLArtifactViewer) window.HLArtifactViewer.open(art.id);
      return;
    }
    pendingObjArtifact = art;
    document.getElementById('viewer3dTitle').textContent = `${art.name} — 3D Digital Reconstruction`;
    document.getElementById('viewer3dSubtitle').textContent = `${art.dynasty} • ${art.period} • Simplified Procedural Educational Model`;
    bsViewerModal.show();
  }

  document.getElementById('viewer3dAutoBtn').addEventListener('click', () => { objAutoRotate = !objAutoRotate; });
  document.getElementById('viewer3dResetBtn').addEventListener('click', () => {
    if (objGroup) objGroup.rotation.set(0, 0, 0);
    if (objCamera) objCamera.position.set(0, 1.1, 4.2);
  });
  document.getElementById('viewer3dZoomIn').addEventListener('click', () => {
    if (objCamera) objCamera.position.z = Math.max(2.2, objCamera.position.z - 0.5);
  });
  document.getElementById('viewer3dZoomOut').addEventListener('click', () => {
    if (objCamera) objCamera.position.z = Math.min(7.5, objCamera.position.z + 0.5);
  });
  document.getElementById('viewer3dLightRange').addEventListener('input', (e) => {
    if (objLightKey) objLightKey.intensity = Number(e.target.value);
  });
  document.getElementById('viewer3dFullBtn').addEventListener('click', () => {
    const el = document.getElementById('viewer3dCanvas');
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
  });

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-open-3d-obj]');
    if (btn) open3DObjectModal(btn.dataset.open3dObj);
  });

  if (!webglAvailable) {
    switchTo2D('WebGL is unavailable on this browser/device. Displaying the accessible 2D Virtual Exhibition Hall instead.');
    return;
  }

  // =========================================================================
  // MAIN 3D VIRTUAL MUSEUM ENGINE (Three.js)
  // =========================================================================
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  } catch (err) {
    console.warn('WebGLRenderer init failed, switching to 2D:', err);
    switchTo2D('WebGL context could not be initialized on this graphics driver. Switched to 2D Virtual Exhibition view.');
    return;
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x16161f);
  scene.fog = new THREE.Fog(0x16161f, 26, 78);

  const camera = new THREE.PerspectiveCamera(62, (canvas.clientWidth || 1280) / (canvas.clientHeight || 720), 0.1, 110);
  const player = { x: 0, z: 20, yaw: 0, pitch: 0 };

  let ecoMode = HLStorage.getState().preferences.tourQuality === 'eco';
  renderer.setPixelRatio(ecoMode ? 1 : Math.min(window.devicePixelRatio, 1.5));

  function resize3D() {
    if (!canvas || shell3d.classList.contains('d-none')) return;
    const w = canvas.parentElement.clientWidth || window.innerWidth;
    const h = canvas.parentElement.clientHeight || (window.innerHeight - 68);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  resize3D();
  window.addEventListener('resize', resize3D);
  document.addEventListener('fullscreenchange', resize3D);
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(resize3D).observe(shell3d);
  }

  // Balanced Museum Lighting
  scene.add(new THREE.AmbientLight(0xfff5e0, 0.58));
  const hemi = new THREE.HemisphereLight(0xfff2d6, 0x3b2d22, 0.36);
  scene.add(hemi);

  const dirLight = new THREE.DirectionalLight(0xffe9c2, 0.42);
  dirLight.position.set(12, 18, 10);
  scene.add(dirLight);

  // Procedural Sandstone / Marble Tile Floor Texture
  const floorCanvas = document.createElement('canvas');
  floorCanvas.width = 256; floorCanvas.height = 256;
  const fCtx = floorCanvas.getContext('2d');
  fCtx.fillStyle = '#a89070';
  fCtx.fillRect(0, 0, 256, 256);
  fCtx.fillStyle = '#9c8363';
  fCtx.fillRect(0, 0, 128, 128);
  fCtx.fillRect(128, 128, 128, 128);
  fCtx.strokeStyle = 'rgba(58, 42, 24, 0.45)';
  fCtx.lineWidth = 4;
  fCtx.strokeRect(2, 2, 252, 252);
  fCtx.beginPath();
  fCtx.moveTo(128, 0); fCtx.lineTo(128, 256);
  fCtx.moveTo(0, 128); fCtx.lineTo(256, 128);
  fCtx.stroke();

  const floorTex = new THREE.CanvasTexture(floorCanvas);
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(22, 28);

  const floorMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(76, 92),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.86, metalness: 0.04 })
  );
  floorMesh.rotation.x = -Math.PI / 2;
  scene.add(floorMesh);

  // Ceiling Canopy
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(76, 92),
    new THREE.MeshStandardMaterial({ color: 0x1e1d28, roughness: 0.85 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 7.2;
  scene.add(ceiling);

  // Architectural Walls & Gold Trim helper
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x2b2623, roughness: 0.75 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xc9a227, metalness: 0.65, roughness: 0.3 });
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0xd8c3a5, roughness: 0.5 });

  function addWall(x, z, w, d, h = 7.2) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    wall.position.set(x, h / 2, z);
    scene.add(wall);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.05, 0.16, d + 0.05), trimMat);
    trim.position.set(x, 0.12, z);
    scene.add(trim);
  }

  // Outer Museum Perimeter Walls
  addWall(0, 28, 66, 0.6);
  addWall(0, -46, 66, 0.6);
  addWall(-33, -9, 0.6, 74);
  addWall(33, -9, 0.6, 74);

  // Overhead Directional Room Signboards
  function makeSignTexture(title, sub) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 140;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#14141d';
    ctx.fillRect(0, 0, 512, 140);
    ctx.strokeStyle = '#C9A227';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 500, 128);
    ctx.fillStyle = '#C9A227';
    ctx.font = 'bold 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 256, 62);
    ctx.fillStyle = '#F5F0E6';
    ctx.font = '18px sans-serif';
    ctx.fillText(sub, 256, 102);
    return new THREE.CanvasTexture(c);
  }

  rooms.forEach(room => {
    [[-6.8, -6.5], [6.8, -6.5], [-6.8, 6.5], [6.8, 6.5]].forEach(([px, pz]) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 7.2, 14), pillarMat);
      col.position.set(room.x + px, 3.6, room.z + pz);
      scene.add(col);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.25, 0.9), trimMat);
      cap.position.set(room.x + px, 6.9, room.z + pz);
      scene.add(cap);
    });

    const signMesh = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 1.3, 0.14),
      new THREE.MeshBasicMaterial({ map: makeSignTexture(room.name, room.short + ' Gallery') })
    );
    signMesh.position.set(room.x, 4.9, room.z - 6.5);
    scene.add(signMesh);

    const pLight = new THREE.PointLight(0xffe4b8, 0.55, 22);
    pLight.position.set(room.x, 5.8, room.z);
    scene.add(pLight);
  });

  // Lobby Rotunda Centerpiece (visible immediately on entering Virtual Museum)
  const lobbyRotunda = new THREE.Group();
  lobbyRotunda.position.set(0, 0, 13.5);
  const rotBase = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.7, 0.35, 32), pillarMat);
  rotBase.position.y = 0.175;
  const rotPlinth = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.3, 1.0, 24), wallMat);
  rotPlinth.position.y = 0.85;
  const rotTrim = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.22, 0.08, 24), trimMat);
  rotTrim.position.y = 1.36;
  const lobbySculpt = window.HLMuseumBuilder.createReconstructionMesh(THREE, 'pillarCapital');
  lobbySculpt.scale.set(0.62, 0.62, 0.62);
  lobbySculpt.position.y = 2.25;
  lobbyRotunda.add(rotBase, rotPlinth, rotTrim, lobbySculpt);
  scene.add(lobbyRotunda);

  // Build Interactive Artifact Pedestals with Glass Cases & Real Photo Boards
  const texLoader = new THREE.TextureLoader();
  const pedestalMeshes = [];
  const exhibitObjects = [];

  hallExhibits.forEach((ex, i) => {
    const group = new THREE.Group();
    group.position.set(ex.x, 0, ex.z);

    const base = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.22, 1.85), pillarMat);
    base.position.y = 0.11;
    const ped = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.1, 1.15), wallMat);
    ped.position.y = 0.77;
    const goldRing = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.08, 1.22), trimMat);
    goldRing.position.y = 1.33;

    const glassCase = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 1.16, 1.12),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.14,
        roughness: 0.1,
        depthWrite: false
      })
    );
    glassCase.renderOrder = 2;
    glassCase.position.y = 1.94;

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.92, 0.06),
      new THREE.MeshBasicMaterial({ color: 0x1a1a23 })
    );
    texLoader.load(ex.artifact.image, (photoTex) => {
      frame.material.color.setHex(0xffffff);
      frame.material.map = photoTex;
      frame.material.needsUpdate = true;
      if (photoTex.image && photoTex.image.width && photoTex.image.height) {
        const aspect = photoTex.image.width / photoTex.image.height;
        if (aspect >= 1) {
          frame.scale.set(1, Math.max(0.45, 1 / aspect), 1);
        } else {
          frame.scale.set(Math.max(0.45, aspect), 1, 1);
        }
      }
    });
    frame.position.y = 1.94;

    const glowRing = new THREE.Mesh(
      new THREE.RingGeometry(1.18, 1.35, 32),
      new THREE.MeshBasicMaterial({ color: 0xc9a227, side: THREE.DoubleSide, transparent: true, opacity: 0.35 })
    );
    glowRing.rotation.x = -Math.PI / 2;
    glowRing.position.y = 0.03;

    const hitBox = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 2.8, 1.75),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitBox.position.y = 1.4;
    hitBox.userData = { exhibitIndex: i };

    group.add(base, ped, goldRing, glassCase, frame, glowRing, hitBox);
    scene.add(group);
    pedestalMeshes.push(hitBox);
    exhibitObjects.push({ ...ex, group, frame, glowRing });
  });

  // Controls State (WASD, Arrows, Mouse Drag Look, Touch D-Pad)
  const keys = {};
  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.body.classList.contains('modal-open')) {
      return;
    }
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k) && !shell3d.classList.contains('d-none')) {
      e.preventDefault();
    }
    keys[k] = true;
    if (k === 'e' && nearestExhibit) {
      openExhibitDrawer(nearestExhibit);
    }
  });
  window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

  // Mouse & Touch Camera Controls:
  // - Moving mouse over the 3D canvas rotates camera naturally (no button hold required)
  // - Supports Pointer Lock when clicking empty canvas for seamless 360° FPS turning (Esc to release)
  // - Touch drag rotates smoothly on mobile/tablet
  let isTouchDragging = false, lastX = null, lastY = null, dragDist = 0, pointerEdgeTurn = 0;

  canvas.addEventListener('pointerdown', (e) => {
    lastX = e.clientX;
    lastY = e.clientY;
    dragDist = 0;
    if (e.pointerType !== 'mouse') {
      isTouchDragging = true;
    }
  });

  window.addEventListener('pointerup', (e) => {
    if (e.target === canvas && dragDist < 6) {
      const hit = handleCanvasClick(e);
      if (!hit && e.pointerType === 'mouse' && canvas.requestPointerLock && document.pointerLockElement !== canvas) {
        try { canvas.requestPointerLock(); } catch {}
      }
    }
    isTouchDragging = false;
  });

  canvas.addEventListener('pointerleave', () => {
    lastX = null;
    lastY = null;
    pointerEdgeTurn = 0;
  });

  window.addEventListener('pointermove', (e) => {
    // Pause free mouse-look when drawer or modal is open or when cursor is over HUD/drawer
    const modalOpen = document.body.classList.contains('modal-open');
    if (modalOpen) return;

    if (document.pointerLockElement === canvas) {
      player.yaw -= (e.movementX || 0) * 0.0028;
      player.pitch = Math.max(-0.55, Math.min(0.55, player.pitch - (e.movementY || 0) * 0.0022));
      return;
    }

    if (e.pointerType === 'mouse') {
      if (e.target !== canvas) {
        lastX = null;
        lastY = null;
        pointerEdgeTurn = 0;
        return;
      }
      if (lastX === null || lastY === null) {
        lastX = e.clientX;
        lastY = e.clientY;
        return;
      }
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      dragDist += Math.hypot(dx, dy);
      player.yaw -= dx * 0.0038;
      player.pitch = Math.max(-0.5, Math.min(0.5, player.pitch - dy * 0.0028));
      lastX = e.clientX;
      lastY = e.clientY;

      // Gentle edge-pan when cursor rests near far left/right 10% of viewport so 360° turn never gets stuck
      const rect = canvas.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / (rect.width || 1);
      if (relX < 0.08) pointerEdgeTurn = 0.85;
      else if (relX > 0.92) pointerEdgeTurn = -0.85;
      else pointerEdgeTurn = 0;
    } else if (isTouchDragging) {
      const dx = e.clientX - (lastX ?? e.clientX);
      const dy = e.clientY - (lastY ?? e.clientY);
      dragDist += Math.hypot(dx, dy);
      player.yaw -= dx * 0.0045;
      player.pitch = Math.max(-0.5, Math.min(0.5, player.pitch - dy * 0.003));
      lastX = e.clientX;
      lastY = e.clientY;
    }
  });

  // Touch D-pad bindings
  let touchMove = { f: 0, s: 0, turn: 0 };
  document.querySelectorAll('[data-touch-dir]').forEach(btn => {
    const dir = btn.dataset.touchDir;
    const setDir = (on) => {
      if (dir === 'fwd') touchMove.f = on ? 1 : 0;
      if (dir === 'back') touchMove.f = on ? -1 : 0;
      if (dir === 'left') touchMove.turn = on ? 1 : 0;
      if (dir === 'right') touchMove.turn = on ? -1 : 0;
    };
    btn.addEventListener('pointerdown', (e) => { e.preventDefault(); setDir(true); });
    btn.addEventListener('pointerup', () => setDir(false));
    btn.addEventListener('pointerleave', () => setDir(false));
  });

  // Raycast Click Inspection
  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2();
  function handleCanvasClick(e) {
    const rect = canvas.getBoundingClientRect();
    pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);
    const hits = raycaster.intersectObjects(pedestalMeshes);
    if (hits.length) {
      const idx = hits[0].object.userData.exhibitIndex;
      openExhibitDrawer(exhibitObjects[idx]);
      return true;
    }
    return false;
  }

  let nearestExhibit = null;
  let guidedActive = false;
  let guidedIndex = 0;
  let guidedTimer = 0;

  function openExhibitDrawer(ex) {
    if (!ex) return;
    if (document.pointerLockElement && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch {}
    }
    const art = ex.artifact;
    HLStorage.recordArtifactView(art.id);
    const saved = HLStorage.isBookmarked(art.id);
    infoDrawer.classList.remove('d-none');
    infoDrawer.innerHTML = `
      <div class="d-flex justify-content-between align-items-start mb-2">
        <span class="museum-badge">${esc(ex.room.name)}</span>
        <button type="button" class="btn-close btn-close-white" id="closeDrawerBtn" aria-label="Close exhibit details"></button>
      </div>
      <img src="${esc(art.image)}" alt="${esc(art.name)}" class="w-100 rounded mb-3" style="height:190px;object-fit:cover;border:1px solid rgba(201,162,39,0.4);">
      <div class="small fw-semibold mb-1" style="color:#C9A227;">${esc(art.dynasty)} &bull; ${esc(art.period)}</div>
      <h4 class="font-display text-white h5 mb-2">${esc(art.name)}</h4>
      <p class="small mb-3" style="color:#D8C3A5;">${esc(art.background)}</p>
      <div class="d-grid gap-2">
        <button type="button" class="btn-museum-gold py-2" id="drawerAudioBtn"><i data-lucide="volume-2" style="width:16px;height:16px;"></i> Listen to Audio Guide</button>
        <button type="button" class="btn-museum-outline py-2" style="color:#F5F0E6;" id="drawer3dObjBtn"><i data-lucide="box" style="width:16px;height:16px;"></i> 3D Object Reconstruction</button>
        <button type="button" class="btn-museum-outline py-2" style="color:#F5F0E6;" id="drawerBookmarkBtn">${saved ? 'Saved in My Collection' : 'Bookmark Exhibit'}</button>
        <button type="button" class="btn btn-sm btn-outline-light" onclick="window.HLArtifactViewer.open('${esc(art.id)}')">Open Full Spotlight Details</button>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons();

    document.getElementById('closeDrawerBtn').addEventListener('click', () => infoDrawer.classList.add('d-none'));
    document.getElementById('drawer3dObjBtn').addEventListener('click', () => open3DObjectModal(art.id));
    document.getElementById('drawerBookmarkBtn').addEventListener('click', () => {
      const res = HLStorage.toggleBookmark(art.id);
      document.getElementById('drawerBookmarkBtn').textContent = res.saved ? 'Saved in My Collection' : 'Bookmark Exhibit';
      HLUI.showToast(res.saved ? 'Bookmarked exhibit' : 'Removed from collection', 'bookmark');
    });
    document.getElementById('drawerAudioBtn').addEventListener('click', () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(new SpeechSynthesisUtterance(art.transcript));
        HLUI.showToast('Playing exhibit audio narration', 'volume-2');
      } else {
        HLUI.showToast('Web Speech audio unsupported in this browser', 'volume-x');
      }
    });
  }

  promptInspectBtn.addEventListener('click', () => {
    if (nearestExhibit) openExhibitDrawer(nearestExhibit);
  });

  function teleportToRoom(roomId) {
    const r = rooms.find(x => x.id === roomId);
    if (!r) return;
    player.x = r.x;
    player.z = r.z + 6;
    player.yaw = 0;
    player.pitch = 0;
    roomSelect.value = r.id;
    currentRoomLabel.textContent = r.name;
  }

  roomSelect.addEventListener('change', () => {
    guidedActive = false;
    tourBtn.textContent = 'Guided Tour';
    teleportToRoom(roomSelect.value);
  });

  if (quickBtnsEl) {
    quickBtnsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-jump-room]');
      if (!btn) return;
      guidedActive = false;
      tourBtn.textContent = 'Guided Tour';
      teleportToRoom(btn.dataset.jumpRoom);
    });
  }

  document.getElementById('museumResetCamBtn').addEventListener('click', () => {
    guidedActive = false;
    tourBtn.textContent = 'Guided Tour';
    teleportToRoom('lobby');
  });

  document.getElementById('museumFullBtn').addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else if (shell3d.requestFullscreen) shell3d.requestFullscreen().catch(() => {});
  });

  perfBtn.addEventListener('click', () => {
    ecoMode = !ecoMode;
    HLStorage.updatePreferences({ tourQuality: ecoMode ? 'eco' : 'high' });
    renderer.setPixelRatio(ecoMode ? 1 : Math.min(window.devicePixelRatio, 1.5));
    perfBtn.textContent = ecoMode ? 'Mode: Eco' : 'Mode: High';
    HLUI.showToast(`3D Performance set to ${ecoMode ? 'Eco' : 'High Quality'}`, 'cpu');
  });

  tourBtn.addEventListener('click', () => {
    guidedActive = !guidedActive;
    guidedIndex = 0;
    guidedTimer = 0;
    tourBtn.textContent = guidedActive ? 'Stop Tour' : 'Guided Tour';
    if (guidedActive) {
      HLUI.showToast('Guided Tour started — gliding across museum halls', 'navigation');
    }
  });

  // Minimap Renderer
  function drawMinimap() {
    if (!minimapCanvas) return;
    const ctx = minimapCanvas.getContext('2d');
    const w = minimapCanvas.width, h = minimapCanvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0d0d13';
    ctx.fillRect(0, 0, w, h);

    const mapX = x => ((x + 33) / 66) * w;
    const mapY = z => ((z + 46) / 74) * h;

    rooms.forEach(r => {
      const rx = mapX(r.x), ry = mapY(r.z);
      ctx.fillStyle = 'rgba(201, 162, 39, 0.16)';
      ctx.strokeStyle = 'rgba(201, 162, 39, 0.5)';
      ctx.fillRect(rx - 20, ry - 15, 40, 30);
      ctx.strokeRect(rx - 20, ry - 15, 40, 30);
    });

    ctx.fillStyle = '#D8C3A5';
    exhibitObjects.forEach(ex => {
      ctx.fillRect(mapX(ex.x) - 1.5, mapY(ex.z) - 1.5, 3, 3);
    });

    const px = mapX(player.x), py = mapY(player.z);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-player.yaw);
    ctx.fillStyle = '#C9A227';
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(4.5, 5);
    ctx.lineTo(-4.5, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Deep-link parameter (?room=... or ?inspect=...)
  const params = new URLSearchParams(window.location.search);
  if (params.get('room')) teleportToRoom(params.get('room'));
  if (params.get('inspect')) {
    const match = exhibitObjects.find(ex => ex.artifact.id === params.get('inspect'));
    if (match) {
      player.x = match.x;
      player.z = match.z + 3.4;
      setTimeout(() => openExhibitDrawer(match), 250);
    } else {
      setTimeout(() => open3DObjectModal(params.get('inspect')), 250);
    }
  }

  function resolveCollisions() {
    // Keep visitor outside central lobby rotunda plinth
    const dxR = player.x - 0;
    const dzR = player.z - 13.5;
    const distR = Math.hypot(dxR, dzR);
    const minRotunda = 2.9;
    if (distR < minRotunda && distR > 0.001) {
      player.x = (dxR / distR) * minRotunda;
      player.z = 13.5 + (dzR / distR) * minRotunda;
    }
    // Keep visitor outside exhibit pedestals
    const minPed = 1.35;
    for (let i = 0; i < exhibitObjects.length; i++) {
      const ex = exhibitObjects[i];
      const dx = player.x - ex.x;
      const dz = player.z - ex.z;
      const d = Math.hypot(dx, dz);
      if (d < minPed && d > 0.001) {
        player.x = ex.x + (dx / d) * minPed;
        player.z = ex.z + (dz / d) * minPed;
      }
    }
  }

  // Animation Loop
  let prevTime = performance.now();
  function animate(now) {
    requestAnimationFrame(animate);
    if (document.hidden || shell3d.classList.contains('d-none')) {
      prevTime = now;
      return;
    }
    const dt = Math.min(0.05, (now - prevTime) / 1000);
    prevTime = now;

    lobbySculpt.rotation.y += 0.45 * dt;

    if (guidedActive && exhibitObjects.length) {
      const target = exhibitObjects[guidedIndex];
      const tx = target.x;
      const tz = target.z + 3.2;
      player.x += (tx - player.x) * 1.8 * dt;
      player.z += (tz - player.z) * 1.8 * dt;
      player.yaw += (0 - player.yaw) * 2.5 * dt;
      guidedTimer += dt;
      if (guidedTimer > 5.0) {
        guidedTimer = 0;
        guidedIndex = (guidedIndex + 1) % exhibitObjects.length;
      }
    } else {
      const speed = 7.5 * dt;
      const turnSpeed = 1.9 * dt;
      if (keys['q']) player.yaw += turnSpeed;
      if (touchMove.turn) player.yaw += touchMove.turn * turnSpeed;
      if (pointerEdgeTurn) player.yaw += pointerEdgeTurn * dt;

      let fwd = (keys['w'] || keys['arrowup'] ? 1 : 0) - (keys['s'] || keys['arrowdown'] ? 1 : 0) + touchMove.f;
      let strafe = (keys['d'] || keys['arrowright'] ? 1 : 0) - (keys['a'] || keys['arrowleft'] ? 1 : 0);

      if (fwd !== 0 || strafe !== 0) {
        const nx = player.x + (-Math.sin(player.yaw) * fwd + Math.cos(player.yaw) * strafe) * speed;
        const nz = player.z + (-Math.cos(player.yaw) * fwd - Math.sin(player.yaw) * strafe) * speed;
        player.x = Math.max(-30, Math.min(30, nx));
        player.z = Math.max(-43, Math.min(25, nz));
        resolveCollisions();
      }
    }

    camera.position.set(player.x, 1.72, player.z);
    camera.rotation.order = 'YXZ';
    camera.rotation.y = player.yaw;
    camera.rotation.x = player.pitch;

    let bestRoom = rooms[0], bestDist = Infinity;
    rooms.forEach(r => {
      const d = Math.hypot(player.x - r.x, player.z - r.z);
      if (d < bestDist) { bestDist = d; bestRoom = r; }
    });
    currentRoomLabel.textContent = bestRoom.name;

    let closest = null, closestD = 4.2;
    exhibitObjects.forEach(ex => {
      ex.frame.rotation.y = Math.sin(now * 0.0008) * 0.14;
      const d = Math.hypot(player.x - ex.x, player.z - ex.z);
      const isNear = d < 4.2;
      ex.glowRing.material.opacity = isNear ? 0.9 : 0.3;
      if (d < closestD) {
        closestD = d;
        closest = ex;
      }
    });

    nearestExhibit = closest;
    if (nearestExhibit) {
      promptBanner.classList.remove('d-none');
      promptTitle.textContent = nearestExhibit.artifact.name;
    } else {
      promptBanner.classList.add('d-none');
    }

    drawMinimap();
    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
});
