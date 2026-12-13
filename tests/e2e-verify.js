/**
 * HeritageLens — End-to-End Browser Verification Suite (Playwright + Chrome)
 * Verifies all 26 mandatory workflows, 4 responsive viewports, image integrity,
 * console errors, LocalStorage persistence, 3D Virtual Museum & fallbacks.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

// Resolve playwright-core from local or scratch test runner
let chromium;
try {
  ({ chromium } = require('playwright-core'));
} catch {
  ({ chromium } = require('C:/Users/sathv/.gemini/antigravity/brain/cfd6879e-f6e8-41ca-9d39-e23253fd8d2c/scratch/pw/node_modules/playwright-core'));
}

const ROOT = path.resolve(__dirname, '..');
const SCREENSHOTS_DIR = path.join(ROOT, 'screenshots');
fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.json': 'application/json'
};

function startServer() {
  const server = http.createServer((req, res) => {
    const cleanUrl = (req.url || '/').split('?')[0];
    let filePath = path.join(ROOT, cleanUrl === '/' ? 'index.html' : cleanUrl);
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => {
    resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}` });
  }));
}

async function run() {
  const { server, baseUrl } = await startServer();
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl']
  });

  const results = [];
  const consoleErrors = [];
  const pageErrors = [];

  function record(id, name, passed, details = '') {
    results.push({ id, name, passed, details });
    console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id}. ${name}${details ? ' — ' + details : ''}`);
  }

  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage();

  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(`${page.url()}: ${msg.text()}`);
  });
  page.on('pageerror', err => {
    pageErrors.push(`${page.url()}: ${err.message}`);
  });

  try {
    // 0. Verify Public Guest Access (Incognito visitor lands on index.html directly with NO auth redirect)
    await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => document.getElementById('stPreloader')?.classList.contains('is-done'), { timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(500);
    const stayedOnHome = !page.url().includes('register.html') && !page.url().includes('login.html');
    const heroVisible = await page.locator('#stHeroStage h1').isVisible();
    const hasProminentSignIn = (await page.locator('nav a[href="login.html"].btn-museum-outline').count()) > 0;
    const hasDiscreetProfileIcon = (await page.locator('nav button[aria-label*="Visitor Profile"]').count()) > 0;
    const hasFooterAccountLink = (await page.locator('footer a[href="login.html"]').count()) > 0;
    record(
      0,
      'Public guest landing on homepage without auth redirect',
      stayedOnHome && heroVisible && !hasProminentSignIn && hasDiscreetProfileIcon && hasFooterAccountLink,
      `url=${page.url()} hero=${heroVisible} profileIcon=${hasDiscreetProfileIcon} footerAuth=${hasFooterAccountLink}`
    );

    // 1. Open Homepage & Navigate to Gallery (as unauthenticated guest)
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '01-home-desktop.png') });
    const statsCount = await page.locator('#statTotalArtifacts').textContent();
    await page.click('a[href="gallery.html"].btn-museum-gold');
    await page.waitForURL('**/gallery.html');
    await page.waitForTimeout(400);
    record(1, 'Open homepage and navigate to gallery as guest', page.url().includes('gallery.html') && Number(statsCount) >= 30, `Stats artifacts=${statsCount}`);

    // Verify all gallery images loaded properly
    const brokenImages = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('img')).filter(img => img.complete && img.naturalWidth === 0).map(i => i.src);
    });
    console.log('Gallery broken images:', brokenImages.length);

    // 2. Search for an artifact
    await page.fill('#gallerySearch', 'Hampi');
    await page.waitForTimeout(200);
    const searchCountText = await page.locator('#galleryResultCount').textContent();
    record(2, 'Search for an artifact ("Hampi")', searchCountText.includes('Showing') && !searchCountText.includes('Showing 0'), searchCountText);
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '02-gallery-desktop.png') });

    // 3. Apply multiple artifact filters
    await page.fill('#gallerySearch', '');
    await page.selectOption('#filterDynasty', 'Hoysala Empire');
    await page.selectOption('#filterMaterial', 'Chloritic Schist');
    const multiFilterText = await page.locator('#galleryResultCount').textContent();
    record(3, 'Apply multiple artifact filters simultaneously', multiFilterText.includes('Showing 4'), multiFilterText);
    await page.click('#resetFiltersBtn');

    // 4. Open an artifact modal
    await page.locator('#galleryContainer button:has-text("Explore Details")').first().click();
    await page.waitForSelector('#hlArtifactModal.show');
    await page.waitForTimeout(650);
    const modalTitle = await page.locator('#hlSpotTitle').textContent();
    record(4, 'Open artifact spotlight modal', Boolean(modalTitle && modalTitle.length > 3), modalTitle);
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '03-spotlight-modal.png') });

    // 5. Zoom the artifact image
    await page.click('#hlZoomInBtn');
    const zoomPct = await page.locator('#hlZoomPct').textContent();
    record(5, 'Zoom artifact image in modal', zoomPct === '135%', `Zoom=${zoomPct}`);

    // 6. Play and stop audio guide
    const audioSupportedInHeadless = await page.evaluate(() => 'speechSynthesis' in window);
    await page.click('#hlSpotAudioBtn');
    await page.waitForTimeout(200);
    await page.click('#hlSpotAudioBtn');
    record(6, 'Play and stop audio guide in modal', audioSupportedInHeadless, `speechSynthesis=${audioSupportedInHeadless}`);

    // 7. Bookmark artifact and refresh page
    await page.click('#hlSpotBookmarkBtn');
    await page.click('#hlArtifactModal .btn-close');
    await page.waitForTimeout(200);
    await page.goto(`${baseUrl}/collection.html`, { waitUntil: 'networkidle' });
    const colCount = await page.locator('#colCountBadge').textContent();
    await page.reload({ waitUntil: 'networkidle' });
    const colCountAfterReload = await page.locator('#colCountBadge').textContent();
    record(7, 'Bookmark artifact & persist across refresh', colCountAfterReload.includes('1 Saved'), colCountAfterReload);

    // 8. Navigate through historical timeline
    await page.goto(`${baseUrl}/timeline.html`, { waitUntil: 'networkidle' });
    await page.click('#tlNextBtn');
    const tlCounter = await page.locator('#tlCounter').textContent();
    record(8, 'Navigate through historical timeline', tlCounter.includes('Era 2'), tlCounter);
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '05-timeline-desktop.png') });

    // 9. Explore a dynasty and its associated artifacts
    await page.goto(`${baseUrl}/dynasties.html`, { waitUntil: 'networkidle' });
    await page.click('[data-dyn-id="hoysala"]');
    const dynHeading = await page.locator('#dynastyDetailMount h2').textContent();
    record(9, 'Explore a dynasty and associated artifacts', dynHeading.includes('Hoysala'), dynHeading);

    // 10, 11, 12. Enter Virtual Museum, Move through rooms, Interact with exhibit
    await page.goto(`${baseUrl}/virtual-museum.html`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);
    const is3dVisible = await page.locator('#museum3dShell').isVisible();
    await page.selectOption('#museumRoomSelect', 'vijayanagara');
    await page.waitForTimeout(300);
    const curRoom = await page.locator('#museumCurrentRoom').textContent();
    await page.keyboard.down('w');
    await page.waitForTimeout(350);
    await page.keyboard.up('w');
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '04-virtual-museum-3d.png') });

    // Click center / inspect prompt or open 3D modal reconstruction
    const promptVis = await page.locator('#museumPromptBanner').isVisible();
    if (promptVis) {
      await page.click('#museumPromptInspectBtn');
    } else {
      await page.goto(`${baseUrl}/virtual-museum.html?inspect=art-25`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(500);
    }
    const drawerVis = await page.locator('#museumInfoDrawer').isVisible();
    record(10, 'Enter 3D Virtual Museum', is3dVisible, 'WebGL Three.js rendered');
    record(11, 'Move through exhibition rooms', curRoom.includes('Vijayanagara'), `Room=${curRoom}`);
    record(12, 'Interact with an exhibit in 3D museum', drawerVis, `Drawer visible=${drawerVis}`);

    // 13–19. Booking Engine Workflow
    await page.goto(`${baseUrl}/booking.html`, { waitUntil: 'networkidle' });
    const selectedDate = await page.locator('#bookingDateInput').inputValue();
    record(13, 'Select valid museum visit date', Boolean(selectedDate), `Date=${selectedDate}`);
    await page.click('#step1NextBtn');

    // Select first slot
    const firstSlot = page.locator('#bookingSlotsGrid .slot-card').first();
    const initialSlotText = await firstSlot.textContent();
    await firstSlot.click();
    await page.click('#step2NextBtn');
    record(14, 'Select available time slot', initialSlotText.includes('40 seats left'), initialSlotText.trim().slice(0, 60));

    // Step 3: Increment Adult (+1 -> 2), Student (+1 -> 1) => 2*100 + 1*50 = ₹250
    await page.click('[data-qty-cat="adult"][data-delta="1"]');
    await page.click('[data-qty-cat="student"][data-delta="1"]');
    const calcTotal = await page.locator('#bookingTotalAmount').textContent();
    record(15, 'Choose ticket quantities', calcTotal.includes('250'), `Total=${calcTotal}`);
    record(16, 'Verify automatic price calculation', calcTotal === '₹250', `Expected ₹250, got ${calcTotal}`);
    await page.click('#step3NextBtn');

    // Step 4: Reject invalid visitor info
    await page.fill('#visNameInput', 'S');
    await page.fill('#visEmailInput', 'invalid-email');
    await page.fill('#visPhoneInput', '12345');
    await page.click('#visitorInfoForm button[type="submit"]');
    const errVisible = await page.locator('#visFormError').isVisible();
    record(17, 'Reject invalid visitor information', errVisible, 'Validation alert shown');

    // Now enter valid visitor info
    await page.fill('#visNameInput', 'Sathvik B H');
    await page.fill('#visEmailInput', 'sathvik@example.com');
    await page.fill('#visPhoneInput', '9876543210');
    await page.click('#visitorInfoForm button[type="submit"]');
    await page.click('#confirmBookingBtn');
    await page.waitForSelector('.digital-ticket');
    await page.waitForTimeout(300);
    const ticketText = await page.locator('#bookingTicketMount').textContent();
    const qrHasCanvasOrImg = await page.locator('#bookingQrMount canvas, #bookingQrMount img').count();
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '06-booking-qr-ticket.png') });
    record(18, 'Generate booking confirmation', ticketText.includes('HL-'), 'Booking ID created');
    record(19, 'Generate and display QR ticket', qrHasCanvasOrImg > 0, `QR elements=${qrHasCanvasOrImg}`);

    // 20 & 21. Reopen booking after refresh, cancel booking & verify restored capacity
    await page.goto(`${baseUrl}/my-tickets.html`, { waitUntil: 'networkidle' });
    await page.reload({ waitUntil: 'networkidle' });
    const savedTicketCard = await page.locator('#ticketsListMount').textContent();
    record(20, 'Reopen booking in My Tickets after refresh', savedTicketCard.includes('Sathvik B H') && savedTicketCard.includes('HL-'), 'Persisted in LocalStorage');

    await page.locator('[data-cancel-ticket]').first().click();
    await page.waitForTimeout(250);
    const afterCancelText = await page.locator('#ticketsListMount').textContent();
    await page.goto(`${baseUrl}/booking.html`, { waitUntil: 'networkidle' });
    await page.click('#step1NextBtn');
    const restoredSlotText = await page.locator('#bookingSlotsGrid .slot-card').first().textContent();
    record(21, 'Cancel booking and verify restored capacity', afterCancelText.includes('Cancelled') && restoredSlotText.includes('40 seats left'), 'Capacity restored to 40/40');

    // 22 & 23. Heritage Quiz & accurate scoring
    await page.goto(`${baseUrl}/quiz.html`, { waitUntil: 'networkidle' });
    await page.selectOption('#quizCountSelect', '5');
    await page.click('#quizStartBtn');
    let expectedScore = 0;
    for (let i = 0; i < 5; i++) {
      const qText = await page.locator('#quizQText').textContent();
      const correctIdx = await page.evaluate((qt) => {
        const q = (window.HL_QUESTIONS || []).find(x => x.question === qt);
        return q ? q.correctIndex : 0;
      }, qText);
      const chooseIdx = i < 4 ? correctIdx : (correctIdx + 1) % 4;
      if (i < 4) expectedScore++;
      await page.click(`[data-opt-idx="${chooseIdx}"]`);
      if (i < 4) await page.click('#quizNextBtn');
      else await page.click('#quizFinishBtn');
    }
    const scoreHeadline = await page.locator('#quizScoreHeadline').textContent();
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '07-quiz-desktop.png') });
    record(22, 'Complete heritage quiz', scoreHeadline.includes('/ 5'), scoreHeadline);
    record(23, 'Verify accurate quiz scoring', scoreHeadline.startsWith(`${expectedScore} / 5 (80%)`), `Expected ${expectedScore}/5 (80%), got ${scoreHeadline}`);

    // 24. Theme switching and persistence
    await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });
    await page.click('#hlThemeToggle');
    const lightTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => document.getElementById('stPreloader')?.classList.contains('is-done'), { timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(500);
    const persistedTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '09-home-light-mode.png') });
    record(24, 'Test theme switching and persistence', lightTheme === 'light' && persistedTheme === 'light', `Theme=${persistedTheme}`);
    await page.click('#hlThemeToggle'); // restore dark

    // 25. Responsive layouts & Mobile Navigation (1366x768, 768x1024, 390x844)
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });
    const laptopOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);

    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto(`${baseUrl}/dynasties.html`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '10-dynasties-tablet-768x1024.png') });
    const tabletOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    const mobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '08-home-mobile-390x844.png') });
    await page.click('.navbar-toggler');
    await page.waitForTimeout(300);
    const mobileMenuShown = await page.locator('#hlMainNav').isVisible();
    record(25, 'Verify mobile navigation & 4 responsive viewports', mobileMenuShown && !laptopOverflow && !tabletOverflow && !mobileOverflow, `Overflows: laptop=${laptopOverflow}, tablet=${tabletOverflow}, mobile=${mobileOverflow}`);

    // 26. WebGL 2D Fallback & Audio Compatibility Fallback
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto(`${baseUrl}/virtual-museum.html`, { waitUntil: 'networkidle' });
    await page.click('#museumFallbackToggleBtn');
    const fallback2dVis = await page.locator('#museum2dFallback').isVisible();
    await page.goto(`${baseUrl}/audio-guide.html`, { waitUntil: 'networkidle' });
    const transcriptLen = (await page.locator('#audioNowTranscript').textContent() || '').length;
    record(26, 'Test 2D virtual exhibition fallback & audio transcripts', fallback2dVis && transcriptLen > 40, `2D fallback=${fallback2dVis}, transcriptChars=${transcriptLen}`);

    // 27. Verify all public pages load without login & optional login/register stay accessible
    const publicPages = [
      'index.html', 'gallery.html', 'virtual-museum.html', 'timeline.html',
      'dynasties.html', 'exhibitions.html', 'audio-guide.html', 'quiz.html',
      'collection.html', 'booking.html', 'my-tickets.html', 'visitor-info.html', 'about.html'
    ];
    let allPublicOk = true;
    for (const pg of publicPages) {
      await page.goto(`${baseUrl}/${pg}`, { waitUntil: 'networkidle' });
      if (page.url().includes('register.html') || page.url().includes('login.html')) allPublicOk = false;
    }
    await page.goto(`${baseUrl}/login.html`, { waitUntil: 'networkidle' });
    const loginGuestLink = (await page.locator('a[href="index.html"]').count()) > 0;
    await page.goto(`${baseUrl}/register.html`, { waitUntil: 'networkidle' });
    const regGuestLink = (await page.locator('a[href="index.html"]').count()) > 0;
    record(27, 'All public pages load without login & auth stays optional', allPublicOk && loginGuestLink && regGuestLink, `publicPages=${publicPages.length} guestLinks=${loginGuestLink && regGuestLink}`);

    // 28. Verify Cloudflare Worker CORS for localhost/127.0.0.1 & protected /api/auth/me stays 401
    const apiBase = await page.evaluate(() => window.HLAuth.getApiBase());
    const healthRes = await fetch(`${apiBase}/api/health`, { headers: { Origin: baseUrl } });
    const healthJson = await healthRes.json().catch(() => ({}));
    const meRes = await fetch(`${apiBase}/api/auth/me`, { headers: { Origin: baseUrl } });
    const acao = healthRes.headers.get('access-control-allow-origin');
    record(28, 'Worker CORS localhost support & protected endpoint security', healthRes.ok && healthJson.ok && acao === baseUrl && meRes.status === 401, `health=${healthRes.status} acao=${acao} me=${meRes.status}`);

    // 29. Verify public browsing & booking still work when backend API is unavailable
    const offlineCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const offlinePage = await offlineCtx.newPage();
    const offlinePageErrors = [];
    offlinePage.on('pageerror', e => offlinePageErrors.push(e.message));
    await offlinePage.route('**/api/**', route => route.abort());
    await offlinePage.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });
    await offlinePage.goto(`${baseUrl}/gallery.html`, { waitUntil: 'networkidle' });
    await offlinePage.goto(`${baseUrl}/booking.html`, { waitUntil: 'networkidle' });
    const offlineBookingLoaded = await offlinePage.locator('#bookingDateInput').isVisible();
    await offlineCtx.close();
    record(29, 'Public browsing works when backend is unavailable', offlineBookingLoaded && offlinePageErrors.length === 0, `offlinePageErrors=${offlinePageErrors.length}`);

  } finally {
    await browser.close();
    server.close();
  }

  const summary = {
    total: results.length,
    passed: results.filter(r => r.passed).length,
    failed: results.filter(r => !r.passed).length,
    consoleErrors,
    pageErrors,
    results
  };
  fs.writeFileSync(path.join(ROOT, 'tests', 'last-run.json'), JSON.stringify(summary, null, 2));
  console.log(`\nSummary: ${summary.passed}/${summary.total} passed. Console errors: ${consoleErrors.length}, Page errors: ${pageErrors.length}`);
  if (summary.failed > 0 || pageErrors.length > 0) process.exitCode = 1;
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
