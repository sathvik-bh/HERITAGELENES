/**
 * HeritageLens — 6-Step Simulated Museum Ticket Booking Engine
 */
document.addEventListener('DOMContentLoaded', () => {
  const esc = window.HLUI.escapeHtml;
  const cfg = window.HL_CONFIG;

  let currentStep = 1;
  const state = {
    visitDate: '',
    slotId: '',
    slotLabel: '',
    quantities: { adult: 1, student: 0, child: 0, senior: 0 },
    visitorName: '',
    visitorEmail: '',
    visitorPhone: '',
    confirmedBooking: null
  };

  // Helper: local today YYYY-MM-DD
  function toLocalISODate(d) {
    const off = d.getTimezoneOffset();
    const local = new Date(d.getTime() - off * 60000);
    return local.toISOString().split('T')[0];
  }

  function getNextOpenDate() {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    while (d.getDay() === cfg.openingHours.closedDayIndex) {
      d.setDate(d.getDate() + 1);
    }
    return toLocalISODate(d);
  }

  const todayStr = toLocalISODate(new Date());
  state.visitDate = getNextOpenDate();

  const dateInput = document.getElementById('bookingDateInput');
  const dateStatus = document.getElementById('bookingDateStatus');
  const slotsGrid = document.getElementById('bookingSlotsGrid');
  const categoriesBody = document.getElementById('bookingCategoriesList');
  const totalCountEl = document.getElementById('bookingTotalCount');
  const totalAmountEl = document.getElementById('bookingTotalAmount');
  const formEl = document.getElementById('visitorInfoForm');

  dateInput.min = todayStr;
  dateInput.value = state.visitDate;

  // Prefill visitor fields if signed in
  const loggedUser = window.HLAuth ? window.HLAuth.getUser() : null;
  if (loggedUser) {
    const nEl = document.getElementById('visNameInput');
    const eEl = document.getElementById('visEmailInput');
    const pEl = document.getElementById('visPhoneInput');
    if (nEl && !nEl.value) nEl.value = loggedUser.fullName || '';
    if (eEl && !eEl.value) eEl.value = loggedUser.email || '';
    if (pEl && !pEl.value && loggedUser.phone) pEl.value = loggedUser.phone;
  }

  function isClosedDay(dateStr) {
    if (!dateStr) return true;
    const parts = dateStr.split('-').map(Number);
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    return d.getDay() === cfg.openingHours.closedDayIndex;
  }

  function validateDateDisplay() {
    const val = dateInput.value;
    if (!val || val < todayStr) {
      dateStatus.className = 'alert alert-danger mt-3 mb-0 small';
      dateStatus.textContent = 'Past dates cannot be selected. Please choose today or an upcoming open day.';
      return false;
    }
    if (isClosedDay(val)) {
      dateStatus.className = 'alert alert-warning mt-3 mb-0 small';
      dateStatus.textContent = `Simulated Closure: The museum is closed on Mondays (${cfg.openingHours.closedDayLabel}). Please select Tuesday–Sunday.`;
      return false;
    }
    dateStatus.className = 'alert alert-success mt-3 mb-0 small';
    dateStatus.textContent = `Available Demonstration Visit Day (${val}) — Open ${cfg.openingHours.hours}.`;
    return true;
  }

  function renderSlots() {
    const d = state.visitDate;
    slotsGrid.innerHTML = cfg.timeSlots.map(slot => {
      const rem = HLStorage.getSlotRemaining(d, slot.id);
      const isFull = rem <= 0;
      const isSel = state.slotId === slot.id && !isFull;
      return `
        <div class="col-md-6">
          <div class="slot-card ${isFull ? 'is-full' : ''} ${isSel ? 'is-selected' : ''}" data-slot-id="${esc(slot.id)}" role="button" tabindex="${isFull ? -1 : 0}" aria-disabled="${isFull}">
            <div class="d-flex justify-content-between align-items-center mb-1">
              <strong class="font-display">${esc(slot.label)}</strong>
              <span class="museum-badge ${isFull ? 'bg-danger text-white border-0' : ''}">${isFull ? 'Full' : `${rem} seats left`}</span>
            </div>
            <div class="small text-muted">Simulated capacity: ${rem} / ${slot.capacity} available</div>
          </div>
        </div>
      `;
    }).join('');
  }

  function getTotals() {
    let visitors = 0;
    let amount = 0;
    cfg.ticketCategories.forEach(cat => {
      const q = state.quantities[cat.id] || 0;
      visitors += q;
      amount += q * cat.price;
    });
    return { visitors, amount };
  }

  function renderCategories() {
    const rem = state.slotId ? HLStorage.getSlotRemaining(state.visitDate, state.slotId) : cfg.maxVisitorsPerBooking;
    const maxAllowed = Math.min(cfg.maxVisitorsPerBooking, rem);
    const { visitors, amount } = getTotals();

    categoriesBody.innerHTML = cfg.ticketCategories.map(cat => {
      const qty = state.quantities[cat.id] || 0;
      return `
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 p-3 rounded border" style="background:var(--bg-secondary);border-color:var(--border-subtle)!important;">
          <div>
            <div class="fw-semibold">${esc(cat.label)} &mdash; <span style="color:var(--hl-gold);">&#8377;${cat.price}</span></div>
            <div class="small text-muted">${esc(cat.note)}</div>
          </div>
          <div class="d-flex align-items-center gap-2">
            <button type="button" class="btn btn-sm btn-outline-secondary px-3" data-qty-cat="${esc(cat.id)}" data-delta="-1" aria-label="Decrease ${esc(cat.label)} tickets">-</button>
            <span class="fw-bold px-2" style="min-width:28px;text-align:center;" id="qty-${esc(cat.id)}">${qty}</span>
            <button type="button" class="btn btn-sm btn-outline-warning px-3" data-qty-cat="${esc(cat.id)}" data-delta="1" aria-label="Increase ${esc(cat.label)} tickets">+</button>
          </div>
        </div>
      `;
    }).join('');

    totalCountEl.textContent = `${visitors} / ${maxAllowed} max`;
    totalAmountEl.textContent = `₹${amount}`;
  }

  function syncStepUI() {
    document.querySelectorAll('.booking-step-pane').forEach(pane => {
      pane.classList.toggle('d-none', Number(pane.dataset.step) !== currentStep);
    });
    document.querySelectorAll('.booking-step-pill').forEach(pill => {
      const s = Number(pill.dataset.stepPill);
      pill.classList.toggle('is-active', s === currentStep);
      pill.classList.toggle('is-done', s < currentStep);
    });
    if (currentStep === 2) renderSlots();
    if (currentStep === 3) renderCategories();
    if (currentStep === 4) {
      const { visitors } = getTotals();
      document.getElementById('visSummaryDate').value = state.visitDate;
      document.getElementById('visSummarySlot').value = state.slotLabel;
      document.getElementById('visSummaryCount').value = `${visitors} Visitor(s)`;
    }
    if (currentStep === 5) renderReview();
    if (currentStep === 6) renderTicket();
  }

  function renderReview() {
    const { visitors, amount } = getTotals();
    const lines = cfg.ticketCategories
      .filter(c => state.quantities[c.id] > 0)
      .map(c => `<li>${esc(c.label)}: ${state.quantities[c.id]} &times; &#8377;${c.price} = <strong>&#8377;${state.quantities[c.id] * c.price}</strong></li>`)
      .join('');

    document.getElementById('bookingReviewBox').innerHTML = `
      <div class="row g-4">
        <div class="col-md-6">
          <h6 class="text-uppercase small fw-bold" style="color:var(--hl-gold);">Visitor Details</h6>
          <p class="small mb-1"><strong>Name:</strong> ${esc(state.visitorName)}</p>
          <p class="small mb-1"><strong>Email:</strong> ${esc(state.visitorEmail)}</p>
          <p class="small mb-0"><strong>Phone:</strong> ${esc(state.visitorPhone)}</p>
        </div>
        <div class="col-md-6">
          <h6 class="text-uppercase small fw-bold" style="color:var(--hl-gold);">Visit Schedule</h6>
          <p class="small mb-1"><strong>Date:</strong> ${esc(state.visitDate)}</p>
          <p class="small mb-1"><strong>Time Slot:</strong> ${esc(state.slotLabel)}</p>
          <p class="small mb-0"><strong>Total Visitors:</strong> ${visitors}</p>
        </div>
        <div class="col-12">
          <h6 class="text-uppercase small fw-bold" style="color:var(--hl-gold);">Ticket Breakdown</h6>
          <ul class="small ps-3 mb-2">${lines}</ul>
          <div class="fs-5 font-display fw-bold" style="color:var(--hl-gold);">Simulated Total: &#8377;${amount}</div>
          <div class="small text-muted mt-1">Demonstration Mode: No real payment is collected or processed.</div>
        </div>
      </div>
    `;
  }

  function renderTicket() {
    const b = state.confirmedBooking;
    if (!b) return;
    const mount = document.getElementById('bookingTicketMount');
    mount.innerHTML = `
      <div class="digital-ticket">
        <div class="row g-4 align-items-center">
          <div class="col-md-8">
            <div class="d-flex align-items-center gap-2 mb-2">
              <img src="assets/icons/heritagelens-logo.svg" alt="HeritageLens Logo" width="32" height="32">
              <div>
                <div class="font-display fw-bold" style="color:#C9A227;letter-spacing:0.1em;">HERITAGELENS DIGITAL PASS</div>
                <div class="small" style="color:#D8C3A5;">Simulated Demonstration Admission Ticket</div>
              </div>
            </div>
            <hr style="border-color:rgba(201,162,39,0.3);">
            <div class="row g-2 small">
              <div class="col-sm-6"><span style="color:#A99F8D;">Booking ID:</span><br><strong class="fs-6" style="color:#C9A227;">${esc(b.bookingId)}</strong></div>
              <div class="col-sm-6"><span style="color:#A99F8D;">Lead Visitor:</span><br><strong>${esc(b.visitorName)}</strong></div>
              <div class="col-sm-6"><span style="color:#A99F8D;">Visit Date:</span><br><strong>${esc(b.visitDate)}</strong></div>
              <div class="col-sm-6"><span style="color:#A99F8D;">Timed Entry Slot:</span><br><strong>${esc(b.slotLabel)}</strong></div>
              <div class="col-sm-6"><span style="color:#A99F8D;">Visitors:</span><br><strong>${b.totalVisitors} Guest(s)</strong></div>
              <div class="col-sm-6"><span style="color:#A99F8D;">Demo Amount:</span><br><strong>&#8377;${b.totalAmount} (Demo)</strong></div>
            </div>
            <div class="small mt-3" style="color:#D8C3A5;">
              <strong>Guidelines:</strong> Arrive 15 mins prior to slot. Flash photography prohibited near manuscripts &amp; paintings. Demonstration pass only.
            </div>
          </div>
          <div class="col-md-4 text-center">
            <div class="qr-frame" id="bookingQrMount" aria-label="QR code for booking ${esc(b.bookingId)}"></div>
            <div class="small mt-2" style="color:#D8C3A5;">Scan at Demo Entry Gate</div>
          </div>
        </div>
      </div>
    `;

    // QR Code uses server-verified payload when available, otherwise compact local pass metadata
    const qrPayload = b.qrPayload || `HL|${b.bookingId}|${b.visitDate}|${b.slotId}|${b.totalVisitors}`;
    const qrTarget = document.getElementById('bookingQrMount');
    if (window.QRCode && qrTarget) {
      new QRCode(qrTarget, {
        text: qrPayload,
        width: 148,
        height: 148,
        colorDark: '#0B0B0F',
        colorLight: '#FFFFFF',
        correctLevel: QRCode.CorrectLevel.M
      });
    } else if (qrTarget) {
      qrTarget.textContent = b.bookingId;
    }
  }

  // Event Wiring
  dateInput.addEventListener('change', () => {
    state.visitDate = dateInput.value;
    state.slotId = '';
    state.slotLabel = '';
    validateDateDisplay();
  });

  document.getElementById('step1NextBtn').addEventListener('click', () => {
    if (!validateDateDisplay()) {
      HLUI.showToast('Please select a valid open museum date (Tuesday–Sunday)', 'alert-circle');
      return;
    }
    state.visitDate = dateInput.value;
    currentStep = 2;
    syncStepUI();
  });

  slotsGrid.addEventListener('click', (e) => {
    const card = e.target.closest('[data-slot-id]');
    if (!card || card.classList.contains('is-full')) return;
    const slotId = card.dataset.slotId;
    const slot = cfg.timeSlots.find(s => s.id === slotId);
    state.slotId = slotId;
    state.slotLabel = slot ? slot.label : '';
    renderSlots();
  });

  document.getElementById('step2NextBtn').addEventListener('click', () => {
    if (!state.slotId) {
      HLUI.showToast('Please select an available time slot', 'clock');
      return;
    }
    const rem = HLStorage.getSlotRemaining(state.visitDate, state.slotId);
    if (rem <= 0) {
      HLUI.showToast('This slot is full. Choose another slot.', 'alert-circle');
      return;
    }
    // Cap existing quantities if remaining is lower
    const { visitors } = getTotals();
    if (visitors > rem) {
      state.quantities = { adult: Math.min(1, rem), student: 0, child: 0, senior: 0 };
    }
    currentStep = 3;
    syncStepUI();
  });

  categoriesBody.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-qty-cat]');
    if (!btn) return;
    const catId = btn.dataset.qtyCat;
    const delta = Number(btn.dataset.delta);
    const rem = HLStorage.getSlotRemaining(state.visitDate, state.slotId);
    const maxAllowed = Math.min(cfg.maxVisitorsPerBooking, rem);
    const { visitors } = getTotals();
    const cur = state.quantities[catId] || 0;

    if (delta > 0 && visitors >= maxAllowed) {
      HLUI.showToast(`Maximum ${maxAllowed} visitors allowed for this slot`, 'info');
      return;
    }
    if (delta < 0 && cur <= 0) return;

    state.quantities[catId] = cur + delta;
    renderCategories();
  });

  document.getElementById('step3NextBtn').addEventListener('click', () => {
    const { visitors } = getTotals();
    if (visitors <= 0) {
      HLUI.showToast('Select at least 1 ticket to proceed', 'ticket');
      return;
    }
    currentStep = 4;
    syncStepUI();
  });

  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('visNameInput');
    const emailInput = document.getElementById('visEmailInput');
    const phoneInput = document.getElementById('visPhoneInput');
    const errBox = document.getElementById('visFormError');

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const rawPhone = phoneInput.value.replace(/[\s\-+]/g, '');
    const normalizedPhone = rawPhone.startsWith('91') && rawPhone.length === 12 ? rawPhone.slice(2) : rawPhone;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const indianPhoneRegex = /^[6-9]\d{9}$/;

    const errors = [];
    if (name.length < 2) errors.push('Enter a valid full name (at least 2 characters).');
    if (!emailRegex.test(email)) errors.push('Enter a valid email address.');
    if (!indianPhoneRegex.test(normalizedPhone)) errors.push('Enter a valid 10-digit Indian mobile number (starting with 6–9).');

    if (errors.length) {
      errBox.textContent = errors.join(' ');
      errBox.classList.remove('d-none');
      return;
    }
    errBox.classList.add('d-none');
    state.visitorName = name;
    state.visitorEmail = email;
    state.visitorPhone = `+91 ${normalizedPhone}`;
    currentStep = 5;
    syncStepUI();
  });

  document.getElementById('confirmBookingBtn').addEventListener('click', async () => {
    const termsChk = document.getElementById('bookingTermsCheck');
    if (!termsChk.checked) {
      HLUI.showToast('Please acknowledge the demonstration terms before confirming', 'alert-circle');
      return;
    }
    const confirmBtn = document.getElementById('confirmBookingBtn');
    const { visitors, amount } = getTotals();
    const randCode = Math.floor(1000 + Math.random() * 9000);
    const datePart = state.visitDate.replace(/-/g, '');
    let bookingObj = {
      bookingId: `HL-${datePart}-${randCode}`,
      createdAt: new Date().toISOString(),
      visitDate: state.visitDate,
      slotId: state.slotId,
      slotLabel: state.slotLabel,
      quantities: { ...state.quantities },
      totalVisitors: visitors,
      totalAmount: amount,
      visitorName: state.visitorName,
      visitorEmail: state.visitorEmail,
      visitorPhone: state.visitorPhone,
      status: 'confirmed'
    };

    if (confirmBtn) confirmBtn.disabled = true;
    try {
      // Try Cloudflare Worker guest/authenticated booking endpoint first when available
      if (window.HLAuth && typeof window.HLAuth.createGuestBooking === 'function') {
        const apiRes = await window.HLAuth.createGuestBooking({
          visitDate: state.visitDate,
          slotId: state.slotId,
          quantities: { ...state.quantities },
          visitorName: state.visitorName,
          visitorEmail: state.visitorEmail,
          visitorPhone: state.visitorPhone
        });
        if (apiRes.ok && apiRes.booking) {
          bookingObj = {
            ...apiRes.booking,
            manageToken: apiRes.manageToken || null,
            syncedBackend: true
          };
        } else if (apiRes.status === 400 || apiRes.status === 409) {
          HLUI.showToast(apiRes.error || 'Booking validation failed.', 'alert-circle');
          return;
        }
      }

      const res = HLStorage.createBooking(bookingObj);
      if (!res.ok) {
        HLUI.showToast(res.error, 'alert-circle');
        return;
      }
      state.confirmedBooking = res.booking;
      currentStep = 6;
      syncStepUI();
      HLUI.showToast(`Confirmed Digital Ticket ${res.booking.bookingId}`, 'check-circle');

      // Attempt optional confirmation email via Cloudflare Worker + Email Service
      if (window.HLAuth) {
        const emailBanner = document.getElementById('bookingEmailStatusBanner');
        if (emailBanner) {
          emailBanner.className = 'alert alert-info small mb-4 no-print';
          emailBanner.textContent = `Sending confirmation email to ${res.booking.visitorEmail}...`;
          emailBanner.classList.remove('d-none');
          window.HLAuth.sendTicketEmail(res.booking, res.booking.manageToken).then(mailRes => {
            if (mailRes.emailSent) {
              emailBanner.className = 'alert alert-success small mb-4 no-print';
              emailBanner.textContent = `Confirmation email delivered to ${res.booking.visitorEmail} via ${mailRes.provider}.`;
            } else {
              emailBanner.className = 'alert alert-warning small mb-4 no-print';
              emailBanner.textContent = mailRes.emailError || 'Confirmation pass saved locally in My Tickets (email delivery requires domain onboarding).';
            }
          }).catch(() => {
            emailBanner.className = 'alert alert-warning small mb-4 no-print';
            emailBanner.textContent = 'Email service unavailable right now. Your digital pass is saved locally in My Tickets.';
          });
        }
      }
    } finally {
      if (confirmBtn) confirmBtn.disabled = false;
    }
  });

  document.querySelectorAll('[data-prev-step]').forEach(btn => {
    btn.addEventListener('click', () => {
      currentStep = Number(btn.dataset.prevStep);
      syncStepUI();
    });
  });

  document.getElementById('printTicketBtn').addEventListener('click', () => window.print());

  validateDateDisplay();
  syncStepUI();
});
