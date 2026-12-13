/**
 * HeritageLens — My Tickets Dashboard Controller
 */
document.addEventListener('DOMContentLoaded', () => {
  const esc = window.HLUI.escapeHtml;
  const searchInput = document.getElementById('ticketSearchInput');
  const filterTabs = document.getElementById('ticketFilterTabs');
  const listEl = document.getElementById('ticketsListMount');
  const ticketModalEl = document.getElementById('ticketPassModal');
  const bsModal = new bootstrap.Modal(ticketModalEl);

  let activeFilter = 'all';
  let activeModalBooking = null;

  function getTodayLocal() {
    const d = new Date();
    const off = d.getTimezoneOffset();
    return new Date(d.getTime() - off * 60000).toISOString().split('T')[0];
  }

  function classifyStatus(b) {
    if (b.status === 'cancelled') return 'cancelled';
    const today = getTodayLocal();
    return b.visitDate >= today ? 'upcoming' : 'completed';
  }

  function render() {
    const bookings = HLStorage.getState().bookings || [];
    const q = (searchInput.value || '').trim().toLowerCase();

    const filtered = bookings.filter(b => {
      const cat = classifyStatus(b);
      if (activeFilter !== 'all' && cat !== activeFilter) return false;
      if (q && !b.bookingId.toLowerCase().includes(q) && !b.visitorName.toLowerCase().includes(q)) return false;
      return true;
    });

    if (!filtered.length) {
      listEl.innerHTML = `
        <div class="text-center py-5 px-3 rounded" style="background:var(--bg-surface);border:1px solid var(--border-subtle);">
          <i data-lucide="ticket" style="width:44px;height:44px;color:var(--hl-gold);opacity:0.75;"></i>
          <h4 class="font-display mt-3 mb-2">${bookings.length ? 'No matching tickets found' : 'No Museum Passes Booked Yet'}</h4>
          <p class="small text-muted mb-3">Book a simulated timed-entry pass to generate your digital QR museum ticket.</p>
          <a href="booking.html" class="btn-museum-gold">Book Demonstration Tickets</a>
        </div>
      `;
      if (window.lucide) window.lucide.createIcons();
      return;
    }

    listEl.innerHTML = filtered.map(b => {
      const status = classifyStatus(b);
      const badgeCls = status === 'upcoming' ? 'bg-success text-white' : (status === 'cancelled' ? 'bg-danger text-white' : 'bg-secondary text-white');
      const statusLabel = status === 'upcoming' ? 'Upcoming' : (status === 'cancelled' ? 'Cancelled' : 'Completed');
      return `
        <div class="p-4 rounded mb-3" style="background:var(--bg-surface);border:1px solid var(--border-subtle);">
          <div class="row g-3 align-items-center">
            <div class="col-md-7">
              <div class="d-flex flex-wrap gap-2 align-items-center mb-2">
                <span class="badge ${badgeCls}">${statusLabel}</span>
                <strong class="font-display" style="color:var(--hl-gold);">${esc(b.bookingId)}</strong>
                <span class="small text-muted">&bull; Demo Pass</span>
              </div>
              <div class="fw-semibold mb-1">${esc(b.visitorName)} &mdash; ${b.totalVisitors} Visitor(s)</div>
              <div class="small text-muted">
                <strong>Date:</strong> ${esc(b.visitDate)} &bull; <strong>Slot:</strong> ${esc(b.slotLabel)} &bull; <strong>Demo Total:</strong> &#8377;${b.totalAmount}
              </div>
            </div>
            <div class="col-md-5 d-flex flex-wrap justify-content-md-end gap-2">
              <button type="button" class="btn-museum-gold py-2 px-3" data-open-ticket="${esc(b.bookingId)}">
                <i data-lucide="qr-code" style="width:16px;height:16px;"></i> Open Pass
              </button>
              ${status === 'upcoming' ? `
                <button type="button" class="btn btn-sm btn-outline-danger px-3" data-cancel-ticket="${esc(b.bookingId)}">
                  Cancel Booking
                </button>
              ` : ''}
            </div>
          </div>
        </div>
      `;
    }).join('');
    if (window.lucide) window.lucide.createIcons();
  }

  function openPassModal(bookingId) {
    const b = (HLStorage.getState().bookings || []).find(x => x.bookingId === bookingId);
    if (!b) return;
    activeModalBooking = b;
    const status = classifyStatus(b);
    const body = document.getElementById('ticketPassModalBody');
    body.innerHTML = `
      <div class="digital-ticket">
        <div class="row g-4 align-items-center">
          <div class="col-md-8">
            <div class="d-flex align-items-center gap-2 mb-2">
              <img src="assets/icons/heritagelens-logo.svg" alt="HeritageLens Logo" width="32" height="32">
              <div>
                <div class="font-display fw-bold" style="color:#C9A227;">HERITAGELENS DIGITAL PASS</div>
                <div class="small" style="color:#D8C3A5;">Status: ${status.toUpperCase()} &bull; Prototype Ticket</div>
              </div>
            </div>
            <hr style="border-color:rgba(201,162,39,0.3);">
            <div class="row g-2 small">
              <div class="col-6"><span style="color:#A99F8D;">Booking ID:</span><br><strong style="color:#C9A227;">${esc(b.bookingId)}</strong></div>
              <div class="col-6"><span style="color:#A99F8D;">Lead Visitor:</span><br><strong>${esc(b.visitorName)}</strong></div>
              <div class="col-6"><span style="color:#A99F8D;">Date:</span><br><strong>${esc(b.visitDate)}</strong></div>
              <div class="col-6"><span style="color:#A99F8D;">Time Slot:</span><br><strong>${esc(b.slotLabel)}</strong></div>
              <div class="col-6"><span style="color:#A99F8D;">Visitors:</span><br><strong>${b.totalVisitors}</strong></div>
              <div class="col-6"><span style="color:#A99F8D;">Demo Total:</span><br><strong>&#8377;${b.totalAmount}</strong></div>
            </div>
          </div>
          <div class="col-md-4 text-center">
            <div class="qr-frame" id="modalQrMount"></div>
          </div>
        </div>
      </div>
    `;
    const qrPayload = b.qrPayload || `HL|${b.bookingId}|${b.visitDate}|${b.slotId}|${b.totalVisitors}|${status}`;
    const qrTarget = document.getElementById('modalQrMount');
    if (window.QRCode && qrTarget) {
      new QRCode(qrTarget, {
        text: qrPayload,
        width: 140,
        height: 140,
        colorDark: '#0B0B0F',
        colorLight: '#FFFFFF',
        correctLevel: QRCode.CorrectLevel.M
      });
    }
    bsModal.show();
  }

  listEl.addEventListener('click', (e) => {
    const openBtn = e.target.closest('[data-open-ticket]');
    if (openBtn) {
      openPassModal(openBtn.dataset.openTicket);
      return;
    }
    const cancelBtn = e.target.closest('[data-cancel-ticket]');
    if (cancelBtn) {
      const id = cancelBtn.dataset.cancelTicket;
      const res = HLStorage.cancelBooking(id);
      if (res.ok) {
        if (window.HLAuth && res.booking && res.booking.manageToken) {
          window.HLAuth.cancelGuestBooking(id, res.booking.manageToken).catch(() => {});
        }
        HLUI.showToast(`Cancelled ${id} and restored ${res.booking.totalVisitors} seat(s) to slot capacity`, 'rotate-ccw');
        render();
      } else {
        HLUI.showToast(res.error, 'alert-circle');
      }
    }
  });

  filterTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tfilter]');
    if (!btn) return;
    activeFilter = btn.dataset.tfilter;
    filterTabs.querySelectorAll('[data-tfilter]').forEach(b => {
      b.classList.toggle('btn-museum-gold', b.dataset.tfilter === activeFilter);
      b.classList.toggle('btn-museum-outline', b.dataset.tfilter !== activeFilter);
    });
    render();
  });

  searchInput.addEventListener('input', render);
  document.getElementById('modalPrintPassBtn').addEventListener('click', () => window.print());
  const emailPassBtn = document.getElementById('modalEmailPassBtn');
  if (emailPassBtn && window.HLAuth) {
    emailPassBtn.addEventListener('click', async () => {
      if (!activeModalBooking) return;
      emailPassBtn.disabled = true;
      try {
        const res = await window.HLAuth.sendTicketEmail(activeModalBooking, activeModalBooking.manageToken);
        if (res.emailSent) {
          HLUI.showToast(`Ticket emailed to ${activeModalBooking.visitorEmail}`, 'mail');
        } else {
          HLUI.showToast(res.error || res.emailError || 'Domain onboarding required for Cloudflare Email Service', 'alert-circle');
        }
      } catch {
        HLUI.showToast('Unable to reach email service right now', 'alert-circle');
      } finally {
        emailPassBtn.disabled = false;
      }
    });
  }

  render();
});
