/**
 * HeritageLens Authentication & Transactional Email Worker
 * Backed by Cloudflare D1 (SQLite) & Cloudflare Email Service (send_email binding)
 */

const PBKDF2_ITERATIONS = 100000;
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const OTP_TTL_MS = 15 * 60 * 1000;

function corsHeaders(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allowed = (env.ALLOWED_ORIGINS || 'https://heritagelens.pages.dev,http://127.0.0.1,http://localhost')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

  let allowOrigin = 'https://heritagelens.pages.dev';
  if (origin && allowed.some(prefix => origin === prefix || origin.startsWith(prefix + ':') || (origin.endsWith('.heritagelens.pages.dev') && origin.startsWith('https://')))) {
    allowOrigin = origin;
  }

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Vary': 'Origin'
  };
}

function jsonResponse(request, env, data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...corsHeaders(request, env)
    }
  });
}

function bytesToHex(bytes) {
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex) {
  const arr = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    arr[i / 2] = parseInt(hex.slice(i, i + 2), 16);
  }
  return arr;
}

function timingSafeEqualHex(aHex, bHex) {
  if (typeof aHex !== 'string' || typeof bHex !== 'string' || aHex.length !== bHex.length) {
    return false;
  }
  const a = hexToBytes(aHex);
  const b = hexToBytes(bHex);
  if (crypto.subtle && typeof crypto.subtle.timingSafeEqual === 'function') {
    return crypto.subtle.timingSafeEqual(a, b);
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

async function sha256Hex(input) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return bytesToHex(new Uint8Array(buf));
}

async function hashPassword(password, saltHex) {
  const keyMat = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: hexToBytes(saltHex),
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256'
    },
    keyMat,
    256
  );
  return bytesToHex(new Uint8Array(bits));
}

function generateSixDigitOtp() {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(100000 + (arr[0] % 900000));
}

function generateSessionToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function sendTransactionalEmail(env, { to, subject, html, text, kind }) {
  const logId = crypto.randomUUID();
  const now = new Date().toISOString();
  const senderEmail = (env.SENDER_EMAIL || '').trim();
  const senderName = (env.SENDER_NAME || 'HeritageLens Museum').trim();

  // 1. Native Cloudflare Email Service binding (requires onboarded sending domain + SENDER_EMAIL var)
  if (env.EMAIL && senderEmail) {
    try {
      const result = await env.EMAIL.send({
        to,
        from: { email: senderEmail, name: senderName },
        subject,
        html,
        text
      });
      await env.DB.prepare(
        'INSERT INTO email_logs (id, to_email, subject, kind, status, provider, error_msg, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      ).bind(logId, to, subject, kind, 'sent', 'cloudflare-email-service', result?.messageId || null, now).run();

      console.log(JSON.stringify({ event: 'email_sent', provider: 'cloudflare-email-service', kind, messageId: result?.messageId }));
      return { sent: true, provider: 'cloudflare-email-service', messageId: result?.messageId || null };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(JSON.stringify({ event: 'email_failed', provider: 'cloudflare-email-service', kind, error: msg }));
      await env.DB.prepare(
        'INSERT INTO email_logs (id, to_email, subject, kind, status, provider, error_msg, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      ).bind(logId, to, subject, kind, 'failed', 'cloudflare-email-service', msg, now).run();
      return { sent: false, provider: 'cloudflare-email-service', error: msg };
    }
  }

  // 2. Optional Google Apps Script free Gmail relay webhook (no custom domain needed)
  if (env.GMAIL_WEBHOOK_URL) {
    try {
      const res = await fetch(env.GMAIL_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to, subject, html, text, senderName })
      });
      if (!res.ok) throw new Error(`Gmail webhook HTTP ${res.status}`);
      await env.DB.prepare(
        'INSERT INTO email_logs (id, to_email, subject, kind, status, provider, error_msg, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      ).bind(logId, to, subject, kind, 'sent', 'gmail-webhook', null, now).run();
      return { sent: true, provider: 'gmail-webhook', messageId: logId };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      await env.DB.prepare(
        'INSERT INTO email_logs (id, to_email, subject, kind, status, provider, error_msg, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      ).bind(logId, to, subject, kind, 'failed', 'gmail-webhook', msg, now).run();
      return { sent: false, provider: 'gmail-webhook', error: msg };
    }
  }

  // 3. Optional Brevo free transactional relay secret (no custom domain required)
  if (env.BREVO_API_KEY && senderEmail) {
    try {
      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': env.BREVO_API_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          sender: { name: senderName, email: senderEmail },
          to: [{ email: to }],
          subject,
          htmlContent: html,
          textContent: text
        })
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.message || `Brevo HTTP ${res.status}`);
      await env.DB.prepare(
        'INSERT INTO email_logs (id, to_email, subject, kind, status, provider, error_msg, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      ).bind(logId, to, subject, kind, 'sent', 'brevo', body.messageId || null, now).run();
      return { sent: true, provider: 'brevo', messageId: body.messageId || null };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      await env.DB.prepare(
        'INSERT INTO email_logs (id, to_email, subject, kind, status, provider, error_msg, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      ).bind(logId, to, subject, kind, 'failed', 'brevo', msg, now).run();
      return { sent: false, provider: 'brevo', error: msg };
    }
  }

  // 3. Domain / Sender not yet onboarded on Cloudflare Email Service
  const reason = 'Cloudflare Email Service requires onboarding a custom sending domain in Cloudflare Dashboard (Compute & AI -> Email Service -> Onboard Domain) and setting SENDER_EMAIL on heritagelens-api.';
  await env.DB.prepare(
    'INSERT INTO email_logs (id, to_email, subject, kind, status, provider, error_msg, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).bind(logId, to, subject, kind, 'unconfigured', 'cloudflare-email-service', reason, now).run();
  console.log(JSON.stringify({ event: 'email_unconfigured', kind, reason }));
  return { sent: false, provider: 'cloudflare-email-service', setupRequired: true, error: reason };
}

function buildOtpEmail(name, otp) {
  const safeName = escapeHtml(name);
  const html = `
    <div style="font-family:Georgia,serif;background:#0B0B0F;color:#F5F0E6;padding:32px;border-radius:12px;border:1px solid #C9A227;max-width:560px;margin:auto;">
      <div style="color:#C9A227;font-size:13px;letter-spacing:2px;text-transform:uppercase;margin-bottom:8px;">HeritageLens Regional Museum</div>
      <h2 style="margin:0 0 16px;color:#F5F0E6;">Verify Your Visitor Account</h2>
      <p style="color:#D8C3A5;line-height:1.6;">Namaste ${safeName},</p>
      <p style="color:#D8C3A5;line-height:1.6;">Use the 6-digit verification code below to activate your HeritageLens account. This code expires in 15 minutes.</p>
      <div style="background:#191922;border:1px solid #C9A227;border-radius:8px;padding:18px;text-align:center;font-size:30px;font-weight:bold;letter-spacing:8px;color:#C9A227;margin:20px 0;">
        ${otp}
      </div>
      <p style="color:#A99F8D;font-size:12px;margin-top:20px;">If you did not request this account, you may ignore this email.</p>
    </div>
  `;
  const text = `Namaste ${name},\n\nYour HeritageLens verification code is: ${otp}\n\nThis code expires in 15 minutes.`;
  return { subject: 'HeritageLens — Verify Your Email Address', html, text };
}

function buildTicketEmail(booking) {
  const html = `
    <div style="font-family:Georgia,serif;background:#0B0B0F;color:#F5F0E6;padding:32px;border-radius:12px;border:2px solid #C9A227;max-width:580px;margin:auto;">
      <div style="color:#C9A227;font-size:12px;letter-spacing:2px;text-transform:uppercase;margin-bottom:6px;">HeritageLens Digital Pass</div>
      <h2 style="margin:0 0 14px;color:#F5F0E6;">Museum Entry Confirmation</h2>
      <p style="color:#D8C3A5;">Namaste ${escapeHtml(booking.visitorName)}, your demonstration timed-entry reservation is confirmed.</p>
      <table style="width:100%;border-collapse:collapse;margin:18px 0;background:#16161E;border:1px solid #C9A227;">
        <tr><td style="padding:10px;color:#A99F8D;">Booking ID</td><td style="padding:10px;color:#C9A227;font-weight:bold;">${escapeHtml(booking.bookingId)}</td></tr>
        <tr><td style="padding:10px;color:#A99F8D;">Visit Date</td><td style="padding:10px;color:#F5F0E6;">${escapeHtml(booking.visitDate)}</td></tr>
        <tr><td style="padding:10px;color:#A99F8D;">Timed Slot</td><td style="padding:10px;color:#F5F0E6;">${escapeHtml(booking.slotLabel)}</td></tr>
        <tr><td style="padding:10px;color:#A99F8D;">Visitors</td><td style="padding:10px;color:#F5F0E6;">${escapeHtml(String(booking.totalVisitors))} Guest(s)</td></tr>
        <tr><td style="padding:10px;color:#A99F8D;">Demo Total</td><td style="padding:10px;color:#F5F0E6;">INR ${escapeHtml(String(booking.totalAmount))} (Demo)</td></tr>
      </table>
      <p style="color:#A99F8D;font-size:12px;">Note: HeritageLens is a university case study prototype. Open My Tickets on heritagelens.pages.dev to view your QR pass.</p>
    </div>
  `;
  const text = `HeritageLens Digital Pass Confirmed\nBooking ID: ${booking.bookingId}\nVisitor: ${booking.visitorName}\nDate: ${booking.visitDate}\nSlot: ${booking.slotLabel}\nVisitors: ${booking.totalVisitors}\nDemo Total: INR ${booking.totalAmount}`;
  return { subject: `HeritageLens Pass Confirmed — ${booking.bookingId}`, html, text };
}

async function getAuthenticatedUser(request, env) {
  const auth = request.headers.get('Authorization') || '';
  if (!auth.startsWith('Bearer ')) return null;
  const rawToken = auth.slice(7).trim();
  if (!rawToken) return null;

  const tokenHash = await sha256Hex(rawToken);
  const nowMs = Date.now();
  const row = await env.DB.prepare(
    `SELECT u.id, u.full_name, u.email, u.phone, u.is_verified, u.created_at, s.expires_at
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > ?`
  ).bind(tokenHash, nowMs).first();

  return row || null;
}

async function createSession(env, userId) {
  const rawToken = generateSessionToken();
  const tokenHash = await sha256Hex(rawToken);
  const expiresAt = Date.now() + SESSION_TTL_MS;
  await env.DB.prepare(
    'INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)'
  ).bind(tokenHash, userId, expiresAt, new Date().toISOString()).run();
  return { token: rawToken, expiresAt };
}

async function readJsonBody(request) {
  const len = Number(request.headers.get('content-length') || 0);
  if (len > 65536) throw new Error('Payload too large');
  return await request.json();
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request, env) });
    }

    const url = new URL(request.url);
    const path = url.pathname;
    console.log(JSON.stringify({ event: 'request', method: request.method, path }));

    try {
      if (request.method === 'GET' && path === '/api/health') {
        const senderConfigured = Boolean(env.SENDER_EMAIL && env.SENDER_EMAIL.trim());
        const emailMode = env.EMAIL && senderConfigured ? 'cloudflare-email-service' : (env.GMAIL_WEBHOOK_URL ? 'gmail-webhook' : (env.BREVO_API_KEY && senderConfigured ? 'brevo' : 'domain-onboarding-required'));
        return jsonResponse(request, env, {
          ok: true,
          service: 'heritagelens-api',
          database: 'd1-connected',
          emailConfigured: senderConfigured || Boolean(env.GMAIL_WEBHOOK_URL),
          emailMode
        });
      }

      if (request.method === 'POST' && path === '/api/auth/register') {
        const body = await readJsonBody(request);
        const fullName = String(body.fullName || '').trim();
        const email = String(body.email || '').trim().toLowerCase();
        const phone = String(body.phone || '').trim();
        const password = String(body.password || '');

        if (fullName.length < 2) return jsonResponse(request, env, { ok: false, error: 'Full name must be at least 2 characters.' }, 400);
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return jsonResponse(request, env, { ok: false, error: 'Enter a valid email address.' }, 400);
        if (password.length < 8) return jsonResponse(request, env, { ok: false, error: 'Password must be at least 8 characters.' }, 400);

        const existing = await env.DB.prepare('SELECT id, is_verified FROM users WHERE email = ?').bind(email).first();
        if (existing && existing.is_verified === 1) {
          return jsonResponse(request, env, { ok: false, error: 'An account with this email is already registered. Please log in.' }, 409);
        }

        const saltBytes = new Uint8Array(16);
        crypto.getRandomValues(saltBytes);
        const saltHex = bytesToHex(saltBytes);
        const passwordHash = await hashPassword(password, saltHex);
        const otp = generateSixDigitOtp();
        const otpExpires = Date.now() + OTP_TTL_MS;
        const now = new Date().toISOString();

        if (existing) {
          await env.DB.prepare(
            'UPDATE users SET full_name = ?, phone = ?, password_hash = ?, salt = ?, otp_code = ?, otp_expires_at = ? WHERE id = ?'
          ).bind(fullName, phone, passwordHash, saltHex, otp, otpExpires, existing.id).run();
        } else {
          await env.DB.prepare(
            'INSERT INTO users (id, full_name, email, phone, password_hash, salt, is_verified, otp_code, otp_expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, ?)'
          ).bind(crypto.randomUUID(), fullName, email, phone, passwordHash, saltHex, otp, otpExpires, now).run();
        }

        const mail = buildOtpEmail(fullName, otp);
        const mailRes = await sendTransactionalEmail(env, { to: email, ...mail, kind: 'register-otp' });

        if (!mailRes.sent && mailRes.setupRequired) {
          // Activate D1 account when email provider domain isn't onboarded yet so user isn't locked out,
          // while honestly reporting emailSent: false so UI prompts domain onboarding.
          await env.DB.prepare('UPDATE users SET is_verified = 1, otp_code = NULL, otp_expires_at = NULL WHERE email = ?').bind(email).run();
          const savedUser = await env.DB.prepare('SELECT id, full_name, email, phone FROM users WHERE email = ?').bind(email).first();
          const sess = await createSession(env, savedUser.id);
          return jsonResponse(request, env, {
            ok: true,
            requiresOtp: false,
            token: sess.token,
            user: { id: savedUser.id, fullName: savedUser.full_name, email: savedUser.email, phone: savedUser.phone || '', isVerified: true },
            emailSent: false,
            emailProvider: mailRes.provider,
            emailError: mailRes.error || null,
            setupRequired: true,
            message: 'Account saved in Cloudflare D1 and signed in. Real email sending requires onboarding a domain in Cloudflare Email Service + setting SENDER_EMAIL.'
          }, 201);
        }

        return jsonResponse(request, env, {
          ok: true,
          requiresOtp: true,
          email,
          emailSent: mailRes.sent,
          emailProvider: mailRes.provider,
          emailError: mailRes.error || null,
          setupRequired: Boolean(mailRes.setupRequired),
          message: mailRes.sent
            ? `Verification code sent to ${email}. Enter the 6-digit code to activate your account.`
            : `Account created in D1, but sending verification email failed (${mailRes.error || 'unknown error'}).`
        }, 201);
      }

      if (request.method === 'POST' && path === '/api/auth/verify-otp') {
        const body = await readJsonBody(request);
        const email = String(body.email || '').trim().toLowerCase();
        const otp = String(body.otp || '').trim();

        const user = await env.DB.prepare(
          'SELECT id, full_name, email, phone, is_verified, otp_code, otp_expires_at FROM users WHERE email = ?'
        ).bind(email).first();

        if (!user) return jsonResponse(request, env, { ok: false, error: 'Account not found.' }, 404);
        if (user.is_verified === 1) {
          const sess = await createSession(env, user.id);
          return jsonResponse(request, env, {
            ok: true,
            token: sess.token,
            user: { id: user.id, fullName: user.full_name, email: user.email, phone: user.phone || '', isVerified: true }
          });
        }
        if (!user.otp_code || !user.otp_expires_at || Date.now() > user.otp_expires_at) {
          return jsonResponse(request, env, { ok: false, error: 'Verification code expired. Please request a new code.' }, 400);
        }
        if (!timingSafeEqualHex(await sha256Hex(otp), await sha256Hex(user.otp_code))) {
          return jsonResponse(request, env, { ok: false, error: 'Invalid verification code.' }, 400);
        }

        await env.DB.prepare('UPDATE users SET is_verified = 1, otp_code = NULL, otp_expires_at = NULL WHERE id = ?').bind(user.id).run();
        const sess = await createSession(env, user.id);

        // Send Welcome Email
        await sendTransactionalEmail(env, {
          to: user.email,
          subject: 'Welcome to HeritageLens Regional Museum',
          html: `<div style="font-family:Georgia,serif;background:#0B0B0F;color:#F5F0E6;padding:28px;border-radius:10px;border:1px solid #C9A227;max-width:560px;margin:auto;"><h2 style="color:#C9A227;">Welcome, ${escapeHtml(user.full_name)}!</h2><p style="color:#D8C3A5;">Your HeritageLens visitor account is now verified and active. Explore Karnataka &amp; Indian artifacts, tour our 3D Virtual Museum, and receive digital ticket confirmations by email.</p></div>`,
          text: `Welcome to HeritageLens, ${user.full_name}! Your account is verified and active.`,
          kind: 'welcome'
        });

        return jsonResponse(request, env, {
          ok: true,
          token: sess.token,
          user: { id: user.id, fullName: user.full_name, email: user.email, phone: user.phone || '', isVerified: true }
        });
      }

      if (request.method === 'POST' && path === '/api/auth/resend-otp') {
        const body = await readJsonBody(request);
        const email = String(body.email || '').trim().toLowerCase();
        const user = await env.DB.prepare('SELECT id, full_name, is_verified FROM users WHERE email = ?').bind(email).first();
        if (!user) return jsonResponse(request, env, { ok: false, error: 'No account found for this email.' }, 404);
        if (user.is_verified === 1) return jsonResponse(request, env, { ok: false, error: 'Account is already verified.' }, 400);

        const otp = generateSixDigitOtp();
        await env.DB.prepare('UPDATE users SET otp_code = ?, otp_expires_at = ? WHERE id = ?').bind(otp, Date.now() + OTP_TTL_MS, user.id).run();
        const mailRes = await sendTransactionalEmail(env, { to: email, ...buildOtpEmail(user.full_name, otp), kind: 'resend-otp' });
        return jsonResponse(request, env, { ok: true, emailSent: mailRes.sent, emailError: mailRes.error || null, setupRequired: Boolean(mailRes.setupRequired) });
      }

      if (request.method === 'POST' && path === '/api/auth/login') {
        const body = await readJsonBody(request);
        const email = String(body.email || '').trim().toLowerCase();
        const password = String(body.password || '');

        const user = await env.DB.prepare(
          'SELECT id, full_name, email, phone, password_hash, salt, is_verified FROM users WHERE email = ?'
        ).bind(email).first();

        if (!user) return jsonResponse(request, env, { ok: false, error: 'Invalid email or password.' }, 401);
        const candidateHash = await hashPassword(password, user.salt);
        if (!timingSafeEqualHex(candidateHash, user.password_hash)) {
          return jsonResponse(request, env, { ok: false, error: 'Invalid email or password.' }, 401);
        }

        if (user.is_verified !== 1) {
          return jsonResponse(request, env, {
            ok: false,
            needsVerification: true,
            email: user.email,
            error: 'Please verify your email address with the 6-digit code first.'
          }, 403);
        }

        const sess = await createSession(env, user.id);
        return jsonResponse(request, env, {
          ok: true,
          token: sess.token,
          user: { id: user.id, fullName: user.full_name, email: user.email, phone: user.phone || '', isVerified: true }
        });
      }

      if (request.method === 'GET' && path === '/api/auth/me') {
        const user = await getAuthenticatedUser(request, env);
        if (!user) return jsonResponse(request, env, { ok: false, error: 'Unauthorized' }, 401);
        return jsonResponse(request, env, {
          ok: true,
          user: { id: user.id, fullName: user.full_name, email: user.email, phone: user.phone || '', isVerified: Boolean(user.is_verified) }
        });
      }

      if (request.method === 'POST' && path === '/api/auth/logout') {
        const auth = request.headers.get('Authorization') || '';
        if (auth.startsWith('Bearer ')) {
          const tokenHash = await sha256Hex(auth.slice(7).trim());
          await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(tokenHash).run();
        }
        return jsonResponse(request, env, { ok: true });
      }

      if (request.method === 'POST' && path === '/api/bookings/send-ticket') {
        const body = await readJsonBody(request);
        const toEmail = String(body.visitorEmail || '').trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(toEmail)) {
          return jsonResponse(request, env, { ok: false, error: 'Valid recipient email required.' }, 400);
        }
        if (!body.bookingId || !body.visitDate || !body.slotLabel) {
          return jsonResponse(request, env, { ok: false, error: 'Incomplete booking summary.' }, 400);
        }
        const mail = buildTicketEmail(body);
        const mailRes = await sendTransactionalEmail(env, { to: toEmail, ...mail, kind: 'booking-ticket' });
        return jsonResponse(request, env, {
          ok: true,
          emailSent: mailRes.sent,
          provider: mailRes.provider,
          emailError: mailRes.error || null,
          setupRequired: Boolean(mailRes.setupRequired)
        });
      }

      return jsonResponse(request, env, { ok: false, error: 'Route not found' }, 404);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(JSON.stringify({ event: 'unhandled_error', path, error: msg }));
      return jsonResponse(request, env, { ok: false, error: msg }, 500);
    }
  }
};
