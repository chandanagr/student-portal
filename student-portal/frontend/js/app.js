/**
 * Student Service Portal — Frontend JavaScript
 * Handles: SPA routing, API calls, form validation, dynamic rendering
 */

// ─── Configuration ─────────────────────────────────────────────────────────
const API_BASE = 'http://localhost:3000/api';

// ─── DOM Ready ──────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  routeToPage(getCurrentPage());
});

// ─── Navigation & Routing ───────────────────────────────────────────────────

/**
 * Returns the current page from URL hash or defaults to 'home'
 */
function getCurrentPage() {
  return location.hash.replace('#', '') || 'home';
}

/**
 * Activates the correct page and marks nav link as active
 */
function routeToPage(pageId) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

  // Show target page
  const target = document.getElementById('page-' + pageId);
  if (target) {
    target.classList.add('active');
  } else {
    document.getElementById('page-home').classList.add('active');
    pageId = 'home';
  }

  // Update nav active state
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.classList.toggle('active', a.dataset.page === pageId);
  });

  // Run page-specific initializers
  if (pageId === 'admin') initAdminPage();

  // Close mobile menu
  document.querySelector('.nav-links').classList.remove('open');

  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'instant' });
}

/**
 * Setup navigation click handlers and hash change listener
 */
function initNav() {
  // Nav link clicks
  document.querySelectorAll('.nav-links a[data-page]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const page = link.dataset.page;
      location.hash = page;
    });
  });

  // Logo click
  document.querySelector('.nav-logo').addEventListener('click', (e) => {
    e.preventDefault();
    location.hash = 'home';
  });

  // Hamburger toggle
  document.querySelector('.hamburger').addEventListener('click', () => {
    document.querySelector('.nav-links').classList.toggle('open');
  });

  // Hash change (back/forward)
  window.addEventListener('hashchange', () => {
    routeToPage(getCurrentPage());
  });
}

/**
 * Navigate to a page programmatically
 */
function navigateTo(page) {
  location.hash = page;
}

// ─── Contact Form (POST) ────────────────────────────────────────────────────

const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Validate form
    if (!validateContactForm()) return;

    const name    = document.getElementById('cf-name').value.trim();
    const email   = document.getElementById('cf-email').value.trim();
    const message = document.getElementById('cf-message').value.trim();

    // Show loading state on button
    const btn = contactForm.querySelector('button[type="submit"]');
    const originalHTML = btn.innerHTML;
    btn.innerHTML = '<span class="loader"></span> Submitting…';
    btn.disabled = true;

    try {
      const response = await fetch(`${API_BASE}/data`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message })
      });

      const result = await response.json();

      if (result.success) {
        showToast('✅ Message submitted successfully!', 'success');
        contactForm.reset();
        // Re-set defaults
        document.getElementById('cf-name').value  = 'Chandana';
        document.getElementById('cf-email').value = 'chandana@gmail.com';
      } else {
        showToast('❌ ' + (result.error || 'Submission failed.'), 'error');
      }
    } catch (err) {
      showToast('❌ Could not reach the server. Is it running?', 'error');
      console.error('POST error:', err);
    } finally {
      btn.innerHTML = originalHTML;
      btn.disabled = false;
    }
  });
}

/**
 * Validate contact form fields; show inline errors
 */
function validateContactForm() {
  let valid = true;

  const name    = document.getElementById('cf-name');
  const email   = document.getElementById('cf-email');
  const message = document.getElementById('cf-message');

  // Name
  if (!name.value.trim()) {
    setFieldError(name, 'Name is required.');
    valid = false;
  } else {
    clearFieldError(name);
  }

  // Email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email.value.trim()) {
    setFieldError(email, 'Email is required.');
    valid = false;
  } else if (!emailRegex.test(email.value.trim())) {
    setFieldError(email, 'Please enter a valid email address.');
    valid = false;
  } else {
    clearFieldError(email);
  }

  // Message
  if (!message.value.trim()) {
    setFieldError(message, 'Message cannot be empty.');
    valid = false;
  } else if (message.value.trim().length < 10) {
    setFieldError(message, 'Message must be at least 10 characters.');
    valid = false;
  } else {
    clearFieldError(message);
  }

  return valid;
}

function setFieldError(input, msg) {
  input.classList.add('invalid');
  const errEl = document.getElementById(input.id + '-err');
  if (errEl) { errEl.textContent = msg; errEl.classList.add('show'); }
}

function clearFieldError(input) {
  input.classList.remove('invalid');
  const errEl = document.getElementById(input.id + '-err');
  if (errEl) errEl.classList.remove('show');
}

// Clear errors on input
['cf-name', 'cf-email', 'cf-message'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('input', () => clearFieldError(el));
});

// ─── Admin Page (GET) ───────────────────────────────────────────────────────

/**
 * Fetch submissions from backend and render them in the table
 */
async function initAdminPage() {
  const tbody     = document.getElementById('admin-tbody');
  const countEl   = document.getElementById('submission-count');
  const refreshBtn = document.getElementById('refresh-btn');

  if (!tbody) return;

  async function loadData() {
    tbody.innerHTML = `<tr><td colspan="5" class="no-data"><span>⏳</span>Loading submissions…</td></tr>`;
    try {
      const response = await fetch(`${API_BASE}/data`);
      const result   = await response.json();

      if (!result.success) throw new Error(result.error);

      const submissions = result.data;
      countEl.textContent = `${submissions.length} record${submissions.length !== 1 ? 's' : ''}`;

      if (submissions.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="no-data"><span>📭</span>No submissions yet.</td></tr>`;
        return;
      }

      // Render rows (most recent first)
      tbody.innerHTML = [...submissions].reverse().map(row => `
        <tr>
          <td>#${row.id}</td>
          <td>${escapeHTML(row.name)}</td>
          <td>${escapeHTML(row.email)}</td>
          <td>${escapeHTML(row.message)}</td>
          <td>${formatDate(row.timestamp)}</td>
        </tr>
      `).join('');

    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="5" class="no-data"><span>⚠️</span>Failed to load data. Is the server running?</td></tr>`;
      console.error('GET error:', err);
    }
  }

  // Load on page open
  loadData();

  // Refresh button
  if (refreshBtn) {
    refreshBtn.addEventListener('click', loadData);
  }
}

// ─── Login ──────────────────────────────────────────────────────────────────

const loginForm = document.getElementById('login-form');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const username = document.getElementById('login-user').value.trim();
    const password = document.getElementById('login-pass').value;
    const errorEl  = document.getElementById('login-error');
    const btn      = loginForm.querySelector('button[type="submit"]');
    const original = btn.innerHTML;

    errorEl.classList.remove('show');
    btn.innerHTML = '<span class="loader"></span> Signing in…';
    btn.disabled = true;

    try {
      const response = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      const result = await response.json();

      if (result.success) {
        showToast('✅ Login successful! Welcome.', 'success');
        setTimeout(() => navigateTo('admin'), 600);
      } else {
        errorEl.textContent = result.message || 'Invalid credentials.';
        errorEl.classList.add('show');
      }
    } catch (err) {
      errorEl.textContent = 'Cannot connect to server. Is it running?';
      errorEl.classList.add('show');
    } finally {
      btn.innerHTML = original;
      btn.disabled = false;
    }
  });
}

// ─── Helpers ────────────────────────────────────────────────────────────────

/**
 * Show a toast notification
 */
function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = `toast ${type} show`;
  setTimeout(() => toast.classList.remove('show'), 3800);
}

/**
 * Escape HTML to prevent XSS in dynamically rendered content
 */
function escapeHTML(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Format ISO timestamp to readable date
 */
function formatDate(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  } catch { return iso; }
}
